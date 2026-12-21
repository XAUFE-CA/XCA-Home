<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp">
  <img src="docs/images/home-light.webp" alt="XCA Portal 的蓝色轨道球与 XCA OJ 的绿色评测点阵" width="100%">
</picture>

<h1>xca-home</h1>

西安财经大学计算机学社（XCA）官方主页 · 简体中文 / English

[架构与设计](docs/architecture/home.md) · [产品配置](app/data/home.ts) · [测试说明](docs/testing/README.md) · [EdgeOne Pages](edgeone.json)

</div>

## 本地开发

使用 Node.js 24.18 和 Bun 1.5.0，兼容版本见 [package.json](package.json)。

```sh
bun install --frozen-lockfile
bun run dev
```

打开终端显示的本机地址。联调时，先在 `4100` 端口启动 [XCA Portal](https://github.com/XAUFE-CA/XCA-Portal)，再给主页地址加上 `?portal=local`（[以端口 4000 为例](http://127.0.0.1:4000/?portal=local)）。

## 构建与检查

```sh
bun run typecheck
bun run lint
bun run format:check
bun run build
```

`bun run format` 使用 [Biome](biome.json) 格式化代码；`bun run format:check` 检查格式。

静态产物位于 `.output/public`。运行 `bun run preview` 后访问 [静态预览](http://127.0.0.1:4173/)。

首次测试前运行 `bunx playwright install chromium firefox webkit`。关闭静态预览后执行 `bun run e2e`。视觉回归环境见 [CI 配置](.github/workflows/quality.yml)。

---

[MIT 许可](LICENSE) · [第三方许可](public/licenses/) · 感谢 Shenshijun 提供 [Neoverse-UI](https://github.com/SSJ-ZYJ/Neoverse-UI)。
