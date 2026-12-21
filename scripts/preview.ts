import { readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import edgeone from "../edgeone.json" with { type: "json" };

const headers = new Headers();
for (const rule of edgeone.headers) {
  if (rule.source !== "/*")
    throw new Error(`预览不支持路径规则：${rule.source}`);
  for (const { key, value } of rule.headers) headers.set(key, value);
}

// 请求路径只用于查表，不拼接到文件系统路径，也不跟随符号链接。
const assets = new Map<
  string,
  { file: Bun.BunFile; gzip?: Uint8Array<ArrayBuffer> }
>();
function indexDirectory(prefix: string) {
  for (const entry of readdirSync(edgeone.outputDirectory + prefix, {
    withFileTypes: true,
  })) {
    const path = prefix + entry.name;
    if (entry.isDirectory()) indexDirectory(`${path}/`);
    if (entry.isFile())
      assets.set(path, { file: Bun.file(edgeone.outputDirectory + path) });
  }
}
indexDirectory("/");

function acceptsGzip(request: Request) {
  return request.headers
    .get("accept-encoding")
    ?.toLowerCase()
    .split(",")
    .some((item) => {
      const [encoding, quality = "1"] = item.trim().split(/\s*;\s*q\s*=\s*/);
      return encoding === "gzip" && Number(quality) > 0;
    });
}

Bun.serve({
  hostname: "127.0.0.1",
  port: 4173,
  development: false,
  async fetch(request) {
    const responseHeaders = new Headers(headers);
    if (request.method !== "GET" && request.method !== "HEAD") {
      responseHeaders.set("Allow", "GET, HEAD");
      return new Response(null, { status: 405, headers: responseHeaders });
    }

    let path: string;
    try {
      path = decodeURIComponent(new URL(request.url).pathname);
    } catch {
      return new Response(null, { status: 400, headers: responseHeaders });
    }
    const asset = assets.get(path.endsWith("/") ? `${path}index.html` : path);
    if (!asset)
      return new Response("Not Found", {
        status: 404,
        headers: responseHeaders,
      });

    responseHeaders.set(
      "Content-Type",
      asset.file.type || "application/octet-stream",
    );
    const compressible = /\.(?:css|m?js|html|svg|json)$/i.test(
      path.endsWith("/") ? "index.html" : path,
    );
    if (compressible) responseHeaders.set("Vary", "Accept-Encoding");
    const gzip = compressible && acceptsGzip(request);
    if (gzip) {
      asset.gzip ??= gzipSync(await asset.file.arrayBuffer());
      responseHeaders.set("Content-Encoding", "gzip");
    }
    const body = gzip ? asset.gzip : asset.file;
    return new Response(request.method === "HEAD" ? null : body, {
      headers: responseHeaders,
    });
  },
});
