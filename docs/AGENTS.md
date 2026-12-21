# docs 文档分工

修改本目录前读本文件。与 [根入口](../AGENTS.md) 冲突时以根入口为准。

```text
docs/
  architecture/  现行设计和接口取舍
  images/        仓库文档配图
  terminology/   命名、缩写与双语对应
  testing/       测试范围和执行条件
```

## 内容分工

| 文件                                                     | 职责                               |
| -------------------------------------------------------- | ---------------------------------- |
| [architecture/home.md](architecture/home.md)             | 单页布局、交互、静态交付和依赖取舍 |
| [images/](images/)                                       | README 的浅色和深色主页实景横幅    |
| [terminology/README.md](terminology/README.md)           | 术语维护流程                       |
| [terminology/terms.md](terminology/terms.md)             | 规范写法、缩写和改写对照           |
| [terminology/translation.md](terminology/translation.md) | 两个语言版本的文案与元信息对应规则 |
| [testing/README.md](testing/README.md)                   | 测试注册表、执行条件和基线审核     |

## 行文与维护

- 一篇只设一个一级标题，标题层级连续。现行专题标题下写 `Status: adopted`。用中文陈述事实，规范用祈使句，未知项给出核验方法。
- 汉字与半角字母、数字之间空一格。数字与百分号紧贴。中文使用全角标点和双引号，命令、路径与标识符使用行内代码。
- 仓库内使用相对链接。引用配置而不复制版本与命令清单。新增术语先走 [维护流程](terminology/README.md)。
- 新主题先判断能否扩充现有文件。确需新增时先登记本表和根入口事实依据表。独立决策记录归 `docs/adr/`，仅在有独立取舍时创建。
- 不把工作日志、测量快照或开发计划写进现行文档。验证链接、职责和目录名称后再交付。
