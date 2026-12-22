<div align="center">

<picture>

  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp">

  <img src="docs/images/home-light.webp" alt="XCA Portal 的蓝色轨道球与 XCA OJ 的绿色评测点阵" width="100%">

</picture>

<h1> XCA-Home </h1>

XCA 计算机学社官方主页 · 简体中文 / English

<p align="center">
   <a href="https://nuxt.com"><img alt="Nuxt" src="https://img.shields.io/badge/Nuxt-framework-3dd6a6?style=flat&amp;labelColor=132134&amp;logo=nuxt&amp;logoColor=f4f8fc"></a>
   <a href="https://vuejs.org"><img alt="Vue" src="https://img.shields.io/badge/Vue-interface-3dd6a6?style=flat&amp;labelColor=132134&amp;logo=vue.js&amp;logoColor=f4f8fc"></a>
   <a href="https://www.typescriptlang.org"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-language-8c9bff?style=flat&amp;labelColor=132134&amp;logo=typescript&amp;logoColor=f4f8fc"></a>
   <a href="https://bun.sh"><img alt="Bun" src="https://img.shields.io/badge/Bun-runtime-38bdf8?style=flat&amp;labelColor=132134&amp;logo=bun&amp;logoColor=f4f8fc"></a>
   <a href="https://biomejs.dev"><img alt="Biome" src="https://img.shields.io/badge/Biome-tooling-60a5fa?style=flat&amp;labelColor=132134&amp;logo=biome&amp;logoColor=f4f8fc"></a>
</p>

[架构与设计](docs/architecture/home.md) · [产品配置](app/data/home.ts) · [测试说明](docs/testing/README.md) · [EdgeOne Pages](edgeone.json)

</div>

## 本地开发

使用 Node.js 24.18 和 Bun 1.5.0。

```sh
bun install --frozen-lockfile
bun run dev
```

运行后，访问 [开发服务器](http://127.0.0.1:4000)

## 构建与检查

```sh
bun run typecheck
bun run lint
bun run format:check
bun run build
```

静态产物位于 `.output/public`。运行 `bun run preview` 后访问 [静态预览](http://127.0.0.1:4173/)。

首次测试前运行 `bunx playwright install chromium firefox webkit`。关闭静态预览后执行 `bun run e2e`。视觉回归环境见 [CI 配置](.github/workflows/quality.yml)。

---

[MIT 许可](LICENSE) · [第三方许可](public/licenses/) ·  [Neoverse-UI](https://github.com/SSJ-ZYJ/Neoverse-UI)
