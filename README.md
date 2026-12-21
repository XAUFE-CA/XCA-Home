# xca-home

XCA 计算机学社官方主页。`/` 为简体中文，`/en/` 为英文。可通过域名链接或“点击进入”按钮访问学社门户 XCA Portal。XCA OJ 仅展示域名和“开发中”，不发起请求。

右键或 `Shift+F10` 打开快捷菜单，可切换主题、动画和语言。产品区还会显示对应入口或开发状态。链接和文字选区保留浏览器原生菜单。

## 本地运行

Windows / Linux：使用 Node.js 24.18+（24.x）或 26.x、Bun 1.5.0。

```sh
bun install --frozen-lockfile
bun run dev
```

开发服务器仅监听本机。验收使用生成后的静态页面：

```sh
bun run typecheck
bun run lint
bun run build
bun run preview
```

打开 <http://127.0.0.1:4173/>。预览从 `edgeone.json` 读取响应头，无业务服务、用户识别、Cookie、外部字体或分析脚本。运行 Playwright 前先关闭预览，测试会自行启动服务器。

## 仓库导航

- [仓库布局与验证矩阵](AGENTS.md)：目录职责、修改流程及扩展去向。
- [入口架构与设计决策](docs/architecture/home.md)：双语静态生成、品牌图形、主题与交互。
- [产品配置](app/data/home.ts)：名称、地址、文案和可访问状态。正式开放入口时同步更新文案与测试。
- [文档分工](docs/AGENTS.md)：术语、翻译和测试登记。

## 质量检查

```sh
bunx playwright install chromium firefox webkit
bun run e2e
```

Linux 新环境可在 `install` 后加 `--with-deps`。视觉回归使用 `mcr.microsoft.com/playwright:v1.65.1-noble` 容器，在容器内安装相同版本的 Bun，执行冻结安装、构建和 `bun run visual`。不要挂载宿主机的 `node_modules`。检查范围和基线审核见 [测试注册表](docs/testing/README.md)。

[GitHub Actions](.github/workflows/quality.yml) 在 Windows 和 Linux 执行基础检查，在固定 Linux 镜像运行浏览器和视觉测试，不包含部署任务。性能验收对本地静态预览运行 Lighthouse；实验室指标不代表线上真实用户分位数。

## EdgeOne Pages 配置（未部署）

[edgeone.json](edgeone.json) 指定 Node.js、冻结安装、生成命令、静态目录 `.output/public` 和站点安全头。按 [构建指南](https://pages.edgeone.ai/document/build-guide) 和 [配置规范](https://pages.edgeone.ai/document/edgeone-json) 使用静态项目，不添加 SPA 回退。`bun run build` 在 Nuxt 生成后将其配置脚本提取为同源文件以满足 `script-src 'self'`，并检查双语 HTML 和爬虫文件。仅运行 `nuxt generate` 会漏掉此步骤。

G2 只进行本地验收。后续正式发布前需人工确认视觉、官方域名、构建环境和实际 CDN 响应头。站点不依赖 Portal/OJ API；Cookie 的作用域由设置它们的服务负责。

## 资产与许可

- 名称、理念与分享横幅：[XAUFE-CA](https://github.com/XAUFE-CA)；[官方标识](https://github.com/XAUFE-CA/XCA-Portal/blob/94e495dd86ebdd2174d25c3ac841f10d811dca2b/public/brand/ca-mark.svg) 原文件保存在 `public/brand/`。GitHub 图标来自 [Simple Icons](https://github.com/simple-icons/simple-icons/blob/16.41.0/icons/github.svg)。品牌标识归各自权利人所有。
- 感谢 [Neoverse-UI](https://github.com/SSJ-ZYJ/Neoverse-UI) 作者 Shenshijun。使用前请阅读其 [SATA 许可](public/licenses/neoverse.txt)。Inter、Noto Sans SC 可变中文子集及 Lucide 的许可见 [public/licenses](public/licenses/)。中文子集仅包含当前页面可见汉字及标点，新增文字会使用系统字体回退。
- 本项目源码采用 [MIT](LICENSE)。
