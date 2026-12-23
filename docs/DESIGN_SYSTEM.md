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
| `--color-brass` | `#C8A35A` | 黄铜金（滑块轨道、辅助描边、品牌星标） |
| `--color-gold` | `#EFC981` | 古金币（激活态 Phosphor Duotone 导航、契合度圆环、多面骰徽章） |
| `--color-arcane` | `#B69AEB` | 奥术紫（法师徽记、奥术侦测与魔法线索强调） |
| `--color-dragon-red` | `#C76555` | 龙血红（大失败/聆听警示态） |

## 3. 品牌与图标体系（80% Phosphor + 20% Game-icons.net）
- **透明底标准版**：`assets/brand/mimiko-icon.svg`（导出为 `packages/ui/src/assets/mimiko-icon.png` 与 `packages/ui/src/assets/icons/mimiko-brand.png`，多切面 D20 微缩模型吉祥物）
- **微哑光应用图标版**：`assets/brand/mimiko-app-icon.svg`（导出为 `.icns` / `.ico` / `512px PNG`，用于桌面/移动端打包）
- **品牌色板**：陶土红 `#DC523F`、琥珀橙 `#F18D49`、古卷暖黄 `#FDE096`、古金币 `#EFC981`
- **应用内图标分工（通过 Iconify 资源统一生成，避免跨端字体缺失）**：
  - **Phosphor Icons（约 80%，MIT License）**：承担日常导航（未选 Regular / 选中古金币 Duotone）、方向键、语音、罗盘、电量与常规操作图标（`128px` 导出，按 `14–24px` 渲染）。
  - **Game-icons.net（约 20%，CC BY 3.0）**：承担 D4–D20 多面骰、职业徽记（吟游诗人 / 法师 / 工匠 / 圣武士）与典籍封印（`160px` 导出，按 `20–38px` 渲染）。
  - **署名说明**：在应用「硬件诊断 → 开源与图标素材致谢」模块中统一记录 Phosphor Icons（MIT）与 Game-icons.net（Lorc、Delapouite、Skoll 等，CC BY 3.0）的来源、协议与配色修改说明。

## 4. 连续共享卡片响应式舞台规范 (`computeStageLayout`)
全应用使用**单一持久化 6 卡片组件树**（`nav`, `pov`, `ctrl`, `personas`, `worldbooks`, `cmd`），在任意窗口尺寸缩放时通过 `smoothstep` 连续插值移动同一批节点，**绝不卸载/重建组件树**：

| 区间 / 锚点 | 宽度范围 | 过渡策略 |
| :--- | :--- | :--- |
| **Desktop 16:9 基准** | `>= 1120px` | 左竖导轨 + 中央满高 POV 视口（左下悬浮对话条与快捷词 / 右下悬浮 3 行控制台）+ 右侧人设 & 居中的 4 张扇形世界书 |
| **Desktop ↔ Tablet 两段式 L 轨迹** | `1120px → 920px` | `uRise` 先将 POV 底边与对话条抬升到控制台上方，再由 `uWiden` 横向展开，避免 `cmd` 与 `ctrl` 任意中间帧重叠 |
| **Tablet 4:3** | `920px → 840px` | 左竖导轨 + 上 POV 视口（内嵌全宽对话条）/ 下停靠全宽控制台 + 右侧人设 & 居中扇形世界书 |
| **Tablet ↔ Mobile 三段正交编排** | `840px → 480px` | `v1` 左导轨沿左边收拢为左下角圆角胶囊、左列上收；`v2` 底部导轨与对话条横扩、右列压缩至下部并切换横排；`v3` 6 张卡片进入各自严格不重叠 Y 行并展宽至全屏 |
| **Mobile 9:16** | `<= 480px` | 上 POV 视口（十字准星 HUD）+ 统一 3 行紧致控制台 + 3 列横排人设卡 + 4 列横排世界书 + 固定对话条 + 底部 4-Tab 导轨 |

> **原生 `clay_macos` 定位约定**：所有 `position: absolute` 元素必须显式指定 `left`、`top`、`width`、`height` 与 `box-sizing: border-box`（原生 Lynx 将 `left: auto; top: auto` 锚定到 `(0, 0)`）。世界书扇形卡片栈按 `(innerW - fanW) / 2` 对称展开，左右边距偏差 `<= 2px`。
