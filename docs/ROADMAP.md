# Mimiko — 长期项目路线图 (Roadmap)

> 本文档是 Mimiko（D&D 智能微缩模型 Desktop + Mobile 一体式应用）的唯一长期进度真源。

## Phase 1：工程地基、项目 Skills 与三端弹性高保真原型
- [x] 品牌吉祥物矢量化清理（`assets/brand/mimiko-icon.svg`、`assets/brand/mimiko-app-icon.svg`）
- [x] 安装项目级 Lynx 官方 Skills（`.agents/skills/` + `skills-lock.json`）
- [x] 建立 `pnpm workspace` Monorepo 与治理文档（`AGENTS.md`、`docs/ROADMAP.md`、`docs/DESIGN_SYSTEM.md`）
- [x] 导出品牌图标全平台衍生资源（PNG / `.icns` / `.ico` / Favicon）
- [x] 生成配套高保真「D&D 吟游诗人微缩模型 POV」概念图
- [x] 完成 `packages/core` 领域模型、服务契约、断点/掷骰引擎、Mock 驱动与单元测试
- [x] 完成 `packages/ui` 微哑光主题 Token、三端弹性布局（16:9 / 4:3 / 9:16）与全部核心业务模块
- [x] 打通 `apps/desktop`（Lynxtron 原生桌面端 + Symmetric Host Web 预览）与 `apps/mobile`（Rspeedy Lynx Explorer Bundle）
- [x] 完成全量构建、单元测试与三端视口视觉验证

## Phase 2：本地持久化与 D&D 核心工作流
- [ ] 跨端 `StorageAdapter` 实现（Desktop Node.js JSON/SQLite + Web/Mobile 持久化）
- [ ] 人设系统 CRUD（自定义角色卡、系统提示词、音色配置、契合度成长）
- [ ] 世界书系统 CRUD（条目管理、标签分类、Lorebook 关键词检索）
- [ ] 完整 D&D 掷骰规则引擎（`NdM±K`、优势/劣势、检定日志）与对话历史

## Phase 3：AI 编排层与多模态语音交互
- [ ] 实现真实 `AiOrchestrator`（可配置 LLM API / 本地模型适配器）
- [ ] 人设 Prompt + 世界书命中条目注入 + POV 画面 VLM 视觉理解
- [ ] 语音闭环：按住说话（ASR）→ 剧情/角色回复 → 专属音色（TTS）
- [ ] 探索结合 `lynx-a2ui` / `agent-lynx` 动态渲染剧情选择与检定卡

## Phase 4：实体微缩模型硬件联动（`Mini-01` 真机接入）
- [ ] 真实 `DeviceBridge`（Desktop 主进程 WebSocket / BLE / mDNS 发现；Mobile Native Module）
- [ ] 低延迟胸前 POV 视频流接入（WebRTC / MJPEG / RTSP 纹理渲染）
- [ ] 舵机运动学控制（前进/后退/转向/俯仰/航向/轻蹦跳跃）与实测遥测（电量/信号/姿态）
- [ ] AI 语音播报与微缩模型动作联动

## Phase 5：多端打包分发与性能专项打磨
- [ ] `@lynx-js/lynxtron-builder` 构建 macOS `.dmg` 与 Windows `.exe`
- [ ] 搭建独立 iOS (Xcode) / Android (Gradle) 原生宿主壳并接入 Lynx 引擎
- [ ] 使用 `lynx-trace-record`、`lynx-trace-analysis`、`rspeedy-bundle-size` 优化 IFR 首帧、双线程帧率与包体积
