<p align="center">
  <img src="./assets/brand/mimiko-icon.svg" width="96" alt="Mimiko Icon" />
</p>

<h1 align="center">Mimiko</h1>

<p align="center">
  D&amp;D 智能微缩模型（<code>Mini-01</code>）跨平台 Desktop + Mobile 一体式辅助应用<br />
  Built with <strong>LynxJS</strong> (<code>ReactLynx</code> + <code>Rspeedy</code> + <code>Lynxtron</code>)
</p>

---

## 弹性布局预览 (Responsive Previews)

> 以下截图均由真实 `@lynx-js/web-core` + WASM 运行时渲染实测生成，支持 **Desktop 16:9 / Tablet 4:3 / Mobile 9:16** 结构级与样式级无缝重排。

| Desktop 16:9 (`1280×720`) | Tablet 4:3 (`900×675`) | Mobile 9:16 (`390×844`) |
| :---: | :---: | :---: |
| <img src="./docs/assets/preview-desktop-16x9.png" width="380" alt="Desktop 16:9" /> | <img src="./docs/assets/preview-tablet-4x3.png" width="320" alt="Tablet 4:3" /> | <img src="./docs/assets/preview-mobile-9x16.png" width="160" alt="Mobile 9:16" /> |

---

## 架构总览 (Monorepo Architecture)

严格单向依赖：`apps/*` → `packages/ui` → `packages/core`

```text
Mimiko/
├── .agents/skills/          # 项目级 Lynx 官方 Skills（skills-lock.json 锁定）
├── assets/brand/            # 源矢量品牌图标（mimiko-icon.svg / mimiko-app-icon.svg）
├── docs/
│   ├── ROADMAP.md           # Phase 1–5 长期路线图
│   ├── DESIGN_SYSTEM.md     # 微哑光主题 Token 与三端断点规范
│   └── assets/              # 三端实测渲染预览图
├── packages/
│   ├── core/                # 纯 TS 领域模型、服务契约、断点/掷骰引擎与 Mock 驱动
│   └── ui/                  # 共享 ReactLynx 组件库与双层弹性布局壳
└── apps/
    ├── desktop/             # Lynxtron 原生桌面端 + Symmetric Host Web 预览
    └── mobile/              # Rspeedy 移动端 Lynx Bundle（供 Lynx Explorer & 原生壳加载）
```

### 已集成项目级 Lynx Skills

通过 `npx skills add lynx-community/skills` 固化在仓库 `.agents/skills/` 中：
- `reactlynx-best-practices`
- `lynx-typescript`
- `lynx-ui`
- `lynx-api-docs`
- `lynx-check-css-support`
- `lynx-devtool`
- `rspeedy-bundle-size`

---

## 快速开始 (Quick Start)

**环境要求**：Node.js `>= 22.18`（支持 Node 22 / 24 / 26），`pnpm`

```bash
pnpm install

# 开发调试
pnpm dev:desktop   # 启动 Lynxtron 原生桌面窗口（可自由拖拽实测 16:9 / 4:3 / 9:16 重排）
pnpm dev:web       # 启动浏览器 Symmetric Host Web 预览
pnpm dev:mobile    # 启动 Rspeedy 移动端开发服务（Lynx Explorer 扫码）

# 验证与构建
pnpm test          # 运行 @mimiko/core 与 @mimiko/desktop 单元测试
pnpm build         # 全量构建 Web + Desktop + Mobile 产物
```

---

## 长期文档 (Docs)

- 路线图与里程碑：[docs/ROADMAP.md](./docs/ROADMAP.md)
- 视觉与响应式规范：[docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md)
- 工程与 AI 协作约定：[AGENTS.md](./AGENTS.md)

## 图标与素材致谢 (Credits)

- **Phosphor Icons**（Helena Zhang & Tobias Fried，MIT License）— 日常导航与常规 UI 图标（Regular / Gold Duotone）。
- **Game-icons.net**（Lorc、Delapouite、Skoll 及社区贡献者，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)）— D4–D20 多面骰、职业徽记与世界书封印图标（已按 Mimiko 古金币 / 奥术紫配色与尺寸统一调整）。
