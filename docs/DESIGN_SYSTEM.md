# Mimiko — 视觉与弹性布局设计系统

## 1. 材质与风格基调（DND 社区 · 冒险者公会）
- **核心气质**：夜间公会大厅的暖光与探索感，克制、现代、易读。
- **分层策略**：以深夜蓝 `#141921` 为底，卡片使用暗石板 `#202630`，正文使用羊皮纸白 `#E8DFCE`，次要信息使用银灰 `#A7AFBC`；以 `8px` 间距网格与深金 `#88612C` 细金线分区，古金币 `#EFC981` 面积控制在约一成，避免厚重金边、霓虹与满版纹理。

## 2. 主题色板 (Design Tokens)
| 语义 Token | 色值 | 用途 |
| :--- | :--- | :--- |
| `--bg-canvas` | `#141921` | 深夜蓝全局画布底色 |
| `--bg-surface` | `#202630` | 暗石板侧栏、底栏与标准面板 |
| `--bg-surface-elevated` | `#28303D` | 浮层控制面板、按键与次级卡片 |
| `--bg-overlay` | `rgba(20, 25, 33, 0.86)` | 视口内悬浮 HUD / 对话条 / 控制台 |
| `--border-subtle` | `rgba(136, 97, 44, 0.34)` | 深金 `#88612C` 细金线分割与面板描边 |
| `--color-parchment` | `#E8DFCE` | 羊皮纸白（主标题、正文与世界书封面） |
| `--color-silver` | `#A7AFBC` | 银灰（英文副标、辅助信息与未选中导航图标） |
| `--color-gold` | `#EFC981` | 古金币（金色星门徽章、激活态 Phosphor Duotone 导航、契合度圆环、多面骰徽章，约 10% 面积） |
| `--color-deep-gold` | `#88612C` | 深金（装饰细线与分隔描边） |
| `--color-arcane` | `#B69AEB` | 奥术紫（法师徽记、奥术侦测与魔法线索点缀） |
| `--color-dragon-red` | `#C76555` | 龙血红（危险、大失败、LIVE 状态与聆听提示，配图标与文字） |

## 3. 字体排版
- **中文标题**：`Noto Serif SC` Bold（卡片/面板标题、人物名、典籍名）
- **中文正文**：`Noto Sans SC`（行距约 `1.6x`）
- **英文与编号强调**：`Cinzel`（坐标、徽记、多面骰标识与微标）

## 4. 品牌与图标体系（金色星门徽章 + 80% Phosphor + 20% Game-icons.net）
- **金色星门徽章**：`assets/brand/mimiko-icon.svg`（扁平纯 `#EFC981`，六边形轮廓、尖拱门与四芒星，导出至 `packages/ui/src/assets/mimiko-icon.png` 与 `packages/ui/src/assets/icons/mimiko-brand.png`，并同步 `apps/desktop/src/main/web/favicon.svg`）
- **应用图标版**：`assets/brand/mimiko-app-icon.svg`（深夜蓝 `#141921` 圆角底 + 深金 `#88612C` 细框，徽章四周保留超过 1/4 标宽的安全留白，导出 `.icns` / `.ico` / `512px PNG`）
- **禁止**：拉伸、添加立体特效、霓虹光效或套用官方商标。
- **应用内图标分工（通过 Iconify 资源统一生成，避免跨端字体缺失）**：
  - **Phosphor Icons（约 80%，MIT License）**：承担日常导航（未选银灰 `#A7AFBC` Regular / 选中古金币 `#EFC981` Duotone）、方向键、语音、罗盘、电量与常规操作图标（`128px` 导出，按 `14–24px` 渲染）。
  - **Game-icons.net（约 20%，CC BY 3.0）**：承担 D4–D20 多面骰、职业徽记（吟游诗人 / 法师 / 工匠 / 圣武士）与典籍封印（`160px` 导出，按 `20–38px` 渲染）。
  - **署名说明**：在应用「硬件诊断 → 开源与图标素材致谢」模块中统一记录 Phosphor Icons（MIT）与 Game-icons.net（Lorc、Delapouite、Skoll 等，CC BY 3.0）的来源、协议与配色修改说明。

## 5. 连续共享卡片响应式舞台规范 (`computeStageLayout`)
全应用使用**单一持久化 6 卡片组件树**（`nav`, `pov`, `ctrl`, `personas`, `worldbooks`, `cmd`），在任意窗口尺寸缩放时通过 `smoothstep` 连续插值移动同一批节点，**绝不卸载/重建组件树**：

| 区间 / 锚点 | 宽度范围 | 过渡策略 |
| :--- | :--- | :--- |
| **Desktop 16:9 基准** | `>= 1120px` | 左竖导轨 + 中央满高 POV 视口（左下悬浮对话条与快捷词 / 右下悬浮 3 行控制台）+ 右侧人设 & 居中的 4 张扇形世界书 |
| **Desktop ↔ Tablet 两段式 L 轨迹** | `1120px → 920px` | `uRise` 先将 POV 底边与对话条抬升到控制台上方，再由 `uWiden` 横向展开，避免 `cmd` 与 `ctrl` 任意中间帧重叠 |
| **Tablet 4:3** | `920px → 840px` | 左竖导轨 + 上 POV 视口（内嵌全宽对话条）/ 下停靠全宽控制台 + 右侧人设 & 居中扇形世界书 |
| **Tablet ↔ Mobile 三段正交编排** | `840px → 480px` | `v1` 左导轨沿左边收拢为左下角圆角胶囊、左列上收；`v2` 底部导轨与对话条横扩、右列压缩至下部并切换横排；`v3` 6 张卡片进入各自严格不重叠 Y 行并展宽至全屏 |
| **Mobile 9:16** | `<= 480px` | 上 POV 视口（十字准星 HUD）+ 统一 3 行紧致控制台 + 3 列横排人设卡 + 4 列横排世界书 + 固定对话条 + 底部 4-Tab 导轨 |

> **原生 `clay_macos` 定位约定**：所有 `position: absolute` 元素必须显式指定 `left`、`top`、`width`、`height` 与 `box-sizing: border-box`（原生 Lynx 将 `left: auto; top: auto` 锚定到 `(0, 0)`）。世界书扇形卡片栈按 `(innerW - fanW) / 2` 对称展开，左右边距偏差 `<= 2px`。
