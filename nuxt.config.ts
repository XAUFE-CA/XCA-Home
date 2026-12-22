import { globSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PurgeCSS } from "purgecss";

const themeScript = fileURLToPath(
  new URL("./public/theme.js", import.meta.url),
).replaceAll("\\", "/");
const brandDir = fileURLToPath(
  new URL("./public/brand/", import.meta.url),
).replaceAll("\\", "/");
const styleSources = ["app/**/*.vue", "app/assets/home.css"];

export default defineNuxtConfig({
  compatibilityDate: "2026-11-01",
  devtools: { enabled: false },
  telemetry: false,
  css: ["@neoverse-ui/tailwind/index.css", "~/assets/home.css"],
  features: { inlineStyles: true },
  experimental: {
    appManifest: false,
    entryImportMap: false,
    payloadExtraction: "client",
  },
  vite: {
    plugins: [
      {
        name: "xca-nuxt-css-sourcemap",
        // Nuxt still sets the legacy CSS option for both Vite environments.
        config(config) {
          if (config.css?.devSourcemap === undefined) return;
          config.dev ??= {};
          const sourcemap = (config.dev.sourcemap ??= {});
          if (typeof sourcemap !== "boolean")
            sourcemap.css ??= config.css.devSourcemap;
          delete config.css.devSourcemap;
        },
      },
      {
        name: "xca-local-ui",
        enforce: "pre",
        async transform(source, id) {
          if (!id.includes("/@neoverse-ui/tailwind/dist/index.css")) return;
          // The Vue adapter forwards to this bundle, which also embeds CDN font faces.
          const css = source.replace(/@font-face\{[^}]*\}/g, "");
          if (/url\(\s*['"]?https?:/i.test(css))
            throw new Error("Neoverse 样式包含未处理的外部资源");
          // Invalidate the cached stylesheet when a consumer adds or removes a class.
          if (this.environment.mode === "dev") {
            for (const path of globSync(styleSources))
              this.addWatchFile(resolve(path).replaceAll("\\", "/"));
          }
          const [bundle] = await new PurgeCSS().purge({
            css: [{ raw: css }],
            content: styleSources,
            variables: true,
            keyframes: true,
            safelist: {
              standard: [
                "data-theme",
                "dark",
                "light",
                "inline-flex",
                "items-center",
                "rounded-pill",
                "px-2",
                "py-1",
              ],
              // An empty :where(.ui-dialog[open]) drops the entire shared :is(:popover-open, ...) rule.
              greedy: [
                /^ui-(button|icon-button|divider|scrollbar|context-menu|overlay)/,
                /^material-/,
                /^ui-dialog$/,
                /^nv-presence$/,
                /^data-neoverse-overlay-motion$/,
                /^data-neoverse-appearance-(motion|live|excluded)$/,
              ],
              variables: [
                /^--neoverse-motion-/,
                "--neoverse-typography-display-lg-size",
                "--neoverse-color-neutral-50",
                "--neoverse-color-neutral-950",
                "--neoverse-layout-layer-toast",
              ],
            },
          });
          if (!bundle) throw new Error("Neoverse 样式裁剪未生成结果");
          // Vite otherwise inlines the entire unpruned library in a fallback CSS map.
          return {
            code: bundle.css,
            map: { version: 3, names: [], sources: [], mappings: "" },
          };
        },
      },
      {
        name: "xca-first-paint-reload",
        apply: "serve",
        configureServer(server) {
          server.watcher.add([themeScript, brandDir]);
        },
        hotUpdate({ file }) {
          if (
            this.environment.name === "client" &&
            (file === themeScript ||
              file.startsWith(brandDir) ||
              file.endsWith("/app/assets/fonts.css"))
          ) {
            this.environment.hot.send({ type: "full-reload" });
          }
        },
      },
    ],
  },
  app: {
    head: {
      viewport: "width=device-width, initial-scale=1, viewport-fit=cover",
      meta: [{ name: "color-scheme", content: "light dark" }],
      script: [
        { src: "/theme.js", tagPosition: "head", tagPriority: "critical" },
      ],
    },
  },
  nitro: {
    prerender: { routes: ["/", "/en/"], failOnError: true },
  },
});
