# Mimiko — 视觉与弹性布局设计系统

## 1. 材质与风格基调
- **核心气质**：平滑微哑光叠层材质（Micro-Matte Layered Surfaces），模拟胡桃暗木桌面上的陶土微缩模型、古卷羊皮纸与黄铜机械控件。
- **分层策略**：通过深炭底色、暖褐叠层卡片与极细古卷米描边建立层级，克制使用阴影，不依赖浏览器专属 `backdrop-filter`。

## 2. 主题色板 (Design Tokens)
| 语义 Token | 色值 | 用途 |
| :--- | :--- | :--- |
| `--bg-canvas` | `#171614` | 全局深炭哑光画布底色 |
| `--bg-surface` | `#22201C` | 侧栏、底栏与标准面板 |
| `--bg-surface-elevated` | `#2B2823` | 浮层控制面板、按键与次级卡片 |
| `--bg-overlay` | `rgba(28, 26, 22, 0.88)` | 视口内悬浮 HUD / 对话条 / 控制台 |
| `--border-subtle` | `rgba(232, 222, 200, 0.14)` | 面板描边与分割线 |
| `--color-olive` | `#5A6B47` | 橄榄苔绿（激活态、当前人设主色） |
| `--color-olive-bright` | `#6F8558` | 橄榄苔绿高亮边框 |
| `--color-terracotta` | `#B8503D` | UI 陶土红（`LIVE` 录制指示点、重要警示） |
| `--color-brand-red` | `#DC523F` | 品牌吉祥物主红（与 SVG 图标一致） |
| `--color-parchment` | `#E8DEC8` | 古卷米（主标题、正文与世界书封面） |
| `--color-parchment-muted` | `rgba(232, 222, 200, 0.62)` | 英文副标与辅助信息 |
| `--color-brass` | `#C8A35A` | 黄铜金（滑块轨道、契合度圆环、品牌星标） |

## 3. 品牌图标资产
- **透明底标准版**：`assets/brand/mimiko-icon.svg`（导出为 `packages/ui/src/assets/mimiko-icon.png`，用于左导轨徽标与 UI 内嵌标识）
- **微哑光应用图标版**：`assets/brand/mimiko-app-icon.svg`（导出为 `.icns` / `.ico` / `512px PNG`，用于桌面/移动端打包）
- **色板**：陶土红 `#DC523F`、琥珀橙 `#F18D49`、古卷暖黄 `#FDE096`

## 4. 三端弹性断点规范
| 模式 | 判定条件 | 布局结构 |
| :--- | :--- | :--- |
| **Desktop 16:9** (`desktop`) | `width >= 1080` | 左导轨 + 中央大 POV 视口（左下悬浮对话条 / 右下悬浮 3×3 控制台）+ 右侧人设 & 扇形世界书 |
| **Tablet 4:3** (`tablet`) | `width >= 720` | 左导轨 + 中央上下分栏（上 POV 视口 / **下独立底栏控制台**）+ 右侧人设 & 扇形世界书 |
| **Mobile 9:16** (`mobile`) | `width < 720` | 顶状态条 + 紧凑 POV 视口（十字准星 HUD）+ 触控三区控制台（D-Pad / 双滑块 / D20 & 语音）+ 横向人设/世界书 + 固定对话条 + 底部 4-Tab 栏 |
