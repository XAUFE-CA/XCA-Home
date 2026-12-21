# app 应用结构

修改本目录前读本文件和 [入口架构](../docs/architecture/home.md)。与 [根入口](../AGENTS.md) 冲突时以根入口为准。

```text
app/
  assets/       站点样式和字体声明
  components/   产品场景及品牌图形
  composables/  浏览器偏好与生命周期
  data/         双语内容和产品信息
  graphics/     绘图算法
  pages/        页面语义与元信息
```

## 文件职责

| 文件                                  | 职责                                                                 |
| ------------------------------------- | -------------------------------------------------------------------- |
| `app.vue`                             | 挂载当前页面，预加载字体，服务端渲染时从官方标识生成自适应标签页图标 |
| `lucide.d.ts`                         | 为按文件导入的图标复用 Lucide 官方组件类型                           |
| `pages/index.vue`                     | 两种语言共用的页面布局、链接与元信息                                 |
| `data/home.ts`                        | 站点地址、双语文案、产品和可访问状态                                 |
| `assets/home.css`                     | 排版、明暗配色、宽度分配和减少动态效果                               |
| `assets/fonts.css`                    | 首帧与水合共用的本地字体声明                                         |
| `composables/usePreferences.ts`       | 接管首帧主题，组合用户暂停、可见性与系统偏好                         |
| `composables/useProductNavigation.ts` | 协调普通点击、键盘和菜单导航，管理门户转场与中断清理                 |
| `components/ProductScene.vue`         | 管理尺寸、指针、可见性和动画帧                                       |
| `components/OrbitSphere.vue`          | XCA Portal 的玻璃球、球面通信网络与前景轨道                          |
| `components/JudgeScene.vue`           | XCA OJ 的代码片段、测试点与评测结果动画                              |
| `graphics/fields.ts`                  | 按时间和指针位置绘制两类粒子场                                       |

## 扩展去向

- 数据不得导入 Vue、页面或浏览器状态。新增双语字段遵循 [翻译规则](../docs/terminology/translation.md)。
- `graphics/` 不读取页面布局、不创建计时器。由场景组件提供绘制上下文和时间，卸载时释放观察器、事件和帧请求。
- 首帧偏好协议与 [主题脚本](../public/theme.js) 同步。不得以仅客户端渲染替代静态正文。
- 新控件先检查组件库及其样式保留范围。新增文件同步上表并按 [测试范围](../docs/testing/README.md) 验证。
