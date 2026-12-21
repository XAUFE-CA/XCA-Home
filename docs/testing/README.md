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
- [行为测试](../../playwright.config.ts) 使用 Chromium、Firefox、WebKit。`bun run e2e --list` 列出执行计划。测试同时检查无脚本正文、水合、运行时异常和外部请求。
- [视觉测试](../../playwright.visual.ts) 固定 Linux 容器和 Chromium，禁用持续动效，按主题、视口比较全页。进入指定镜像后用 `bun run visual --list` 核对计划，`bun run visual` 执行回归。
- [CI](../../.github/workflows/quality.yml) 将基础检查与浏览器检查分离。一个平台通过不能作为另一个平台的结果。失败时优先查阅实际截图、差异图、控制台和跟踪文件。

## 基线审核

逐张核对品牌、文案、配色、材质、焦点与裁切。确认变化符合预期后，才将对应实拍纳入基线并重新执行无更新模式。禁止通过遮罩、降低精度、跳过浏览器或批量接受未知差异使检查通过。
