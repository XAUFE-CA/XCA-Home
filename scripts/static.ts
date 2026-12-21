import { createHash } from "node:crypto";
import { lstatSync } from "node:fs";
import { join } from "node:path";
import edgeone from "../edgeone.json" with { type: "json" };

const root = edgeone.outputDirectory;
// Nuxt 会更新 dist 链接，但会保留同名普通目录，不能处理其中的旧产物。
if (!lstatSync(root).isSymbolicLink())
  throw new Error(`${root} 应为 nuxt generate 创建的静态产物链接`);

const locales = new Map([
  ["index.html", "zh-CN"],
  ["en/index.html", "en"],
]);

for (const name of ["robots.txt", "sitemap.xml", "theme.js"]) {
  const file = Bun.file(join(root, name));
  if (!(await file.exists()) || !file.size)
    throw new Error(`${join(root, name)}: 静态文件缺失或为空`);
}

// 只提取 Nuxt 的配置脚本，保留原位置和同步执行顺序，不改动 JSON 载荷。
const bootstrap =
  /<script(?:\s+type=["']text\/javascript["'])?\s*>\s*(window\.__NUXT__=\{\};window\.__NUXT__\.config=[^<]+)<\/script>/;
const written = new Set<string>();
for (const path of new Bun.Glob("**/*.html").scanSync(root)) {
  const name = path.replaceAll("\\", "/");
  const file = Bun.file(join(root, name));
  const html = await file.text();
  const match = bootstrap.exec(html);
  let result = html;
  if (match) {
    const code = match[1]!;
    const hash = createHash("sha256").update(code).digest("hex");
    const src = `/_nuxt/config.${hash}.js`;
    if (!written.has(src)) {
      await Bun.write(join(root, src), code);
      written.add(src);
    }
    result = html.replace(match[0], `<script src="${src}"></script>`);
  }

  let lang: string | null = null;
  result = new HTMLRewriter()
    .on('link[rel="modulepreload"]', {
      element(el) {
        el.setAttribute("media", "(scripting: enabled)");
      },
    })
    .on("html", {
      element(el) {
        lang = el.getAttribute("lang");
      },
    })
    .on("script:not([src])", {
      element(el) {
        if (el.getAttribute("type")?.toLowerCase() !== "application/json") {
          throw new Error(`${name}: 存在 CSP 不允许的内联脚本`);
        }
      },
    })
    .transform(result);

  if (locales.has(name)) {
    if (lang !== locales.get(name))
      throw new Error(`${name}: 页面语言应为 ${locales.get(name)}`);
    locales.delete(name);
  }
  if (result !== html) await Bun.write(file, result);
}

if (locales.size)
  throw new Error(`未生成页面：${[...locales.keys()].join(", ")}`);
