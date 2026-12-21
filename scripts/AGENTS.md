# scripts 工具结构

修改本目录前读本文件。与 [根入口](../AGENTS.md) 冲突时以根入口为准。

```text
scripts/
  static.ts   静态生成后的资源处理和校验
  preview.ts  本机静态预览
```

| 文件 | 职责 |
| --- | --- |
| `static.ts` | 检查语言和必要文件，提取配置脚本，拒绝残留的可执行内联脚本 |
| `preview.ts` | 按 [发布配置](../edgeone.json) 提供真实文件、响应头与压缩，不回退到首页 |

## 扩展去向

- 只处理生成结果的规则归 `static.ts`。预览不得自行改写缺失文件或放宽响应头，否则 [浏览器测试](../docs/testing/README.md) 无法代表产物。
- 独立仓库检查放 `scripts/gates/check-<关注点>.ts`。检查须可单独执行，输出文件、行号和原因，以非零状态报告失败。同步补充通过、失败与边界用例。
- 新工具使用 Bun 和跨平台路径，不依赖宿主机的 Shell。同步职责表、[命令入口](../package.json)、[工具类型范围](../tsconfig.tools.json) 和对应 CI 步骤。生产构建放在静态检查之后。
