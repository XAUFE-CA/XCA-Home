# 测试注册表与执行计划

Status: adopted

## 注册表

两个范围均验证真实静态产物，属于 `system` 层级。公共夹具不作为测试入口。按目录登记，不逐文件维护用例数。

| Scope                  | Level  | Runner     | Args                          | Metadata          |
| ---------------------- | ------ | ---------- | ----------------------------- | ----------------- |
| tests/e2e/*.spec.ts    | system | playwright | —                             | browser           |
| tests/visual/*.spec.ts | system | playwright | --config playwright.visual.ts | browser, snapshot |

`browser` 对应 Playwright 执行器。`snapshot` 要求调用 `toHaveScreenshot` 且 [基线目录](../../tests/visual/baselines/) 包含对应 PNG。新增范围时同步登记本表和配置中的 `testDir`，通过 `--list` 核对每个测试文件都被相应执行器发现。

## 执行条件

- 安装与构建步骤见 [README](../../README.md)。两个测试入口均自行启动静态预览，同一环境串行运行。
- [行为测试](../../playwright.config.ts) 使用 Chromium、Firefox、WebKit。`bun run e2e --list` 列出执行计划。测试同时检查无脚本正文与首屏样式、双语页面的字体预加载与实际请求、水合、运行时异常和外部请求。
- [视觉测试](../../playwright.visual.ts) 固定 Linux 容器和 Chromium，禁用持续动效，按主题、视口比较全页。进入指定镜像后用 `bun run visual --list` 核对计划，`bun run visual` 执行回归。
- [CI](../../.github/workflows/quality.yml) 将基础检查与浏览器检查分离。类型检查、Lint 和格式检查只在 Ubuntu 执行，Windows 验证静态构建的路径与链接处理；行为与视觉测试共用同一份构建和 Playwright 容器。一个平台通过不能作为另一个平台的结果。失败时优先查阅实际截图、差异图、控制台和跟踪文件。

## 首屏性能复测

调整 Vite 源码映射后，在彩色终端运行 `bun run dev`，分别访问 `/` 和 `/en/`，重启后复测。确认终端没有跨包读取源码或配置弃用警告。预构建依赖的映射应自带 `sourcesContent`，避免 Vite 从缓存目录跨包回读源码。修改主页样式后，确认热更新生效。

关闭浏览器扩展，用 Lighthouse 分别检查静态预览的 [中文页](http://127.0.0.1:4173/) 和 [英文页](http://127.0.0.1:4173/en/)。固定设备与节流设置，比较多次冷加载的中位数。重新构建后重启预览，以刷新文件索引和压缩缓存。开发页会额外加载热更新模块和源码映射，单独记录结果。

## 基线审核

逐张核对品牌、文案、配色、材质、焦点与裁切。确认变化符合预期后，才将对应实拍纳入基线并重新执行无更新模式。禁止通过遮罩、降低精度、跳过浏览器或批量接受未知差异使检查通过。
