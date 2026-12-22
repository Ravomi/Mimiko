# AGENTS.md — Mimiko

Mimiko is a cross-platform Desktop + Mobile companion app for D&D smart tabletop miniatures (`Mini-01`), built with **LynxJS** (`ReactLynx` + `Rspeedy` + `Lynxtron`).

## Read in Advance

Read the docs below in advance to help you understand the library and framework this project depends on:

- Lynx: [llms.txt](https://lynxjs.org/llms.txt) (Chinese index: [zh/llms.txt](https://lynxjs.org/zh/llms.txt)).
  While dealing with a Lynx task, an agent **MUST** consult this doc entrypoint or the `lynx-docs` MCP server (`lynx-docs://llms.txt`) before guessing APIs.
- For any questions or requirements regarding Lynx when the `lynx-docs` MCP server is available:
  1. Use the List Resources tool to list resources provided in MCP `lynx-docs`.
  2. First read `lynx-docs://llms.txt` (**REQUIRED**).
  3. Read the specific doc resources needed based on the task.
  4. Prioritize MCP `lynx-docs` resources over external web searches.
- For live runtime debugging, read `.agents/skills/lynx-devtool/SKILL.md` (or run `pnpm lynx:agent skills get lynx-devtool`) before running `pnpm lynx:agent` commands.

## Architecture Boundaries

- **Dependency direction (strict)**: `apps/*` → `packages/ui` → `packages/core`. Never import upward.
- **`packages/core`**: Pure TypeScript domain models, service contracts (`DeviceBridge`, `AiOrchestrator`, `StorageAdapter`), pure engines (`breakpoint`, `stageLayout`, `dice`), and Phase 1 mock drivers. Zero DOM / Node.js hard dependencies.
- **`packages/ui`**: Shared ReactLynx components, micro-matte design tokens, and the continuous persistent 6-card responsive stage (`desktop` 16:9 ↔ `tablet` 4:3 ↔ `mobile` 9:16).
- **`apps/desktop`**: `@lynx-js/lynxtron` desktop host (`main.ts` + `preload.ts`) plus Symmetric Host Web preview (`src/main/web/`).
- **`apps/mobile`**: `@lynx-js/rspeedy` Lynx bundle targeting Lynx Explorer and future iOS/Android native shells.
- **`assets/brand/`**: Source-of-truth vector brand icons (`mimiko-icon.svg`, `mimiko-app-icon.svg`).

## LynxJS & ReactLynx Rules

1. **No DOM APIs** in `packages/ui` or `packages/core`. Use only Lynx elements: `<view>`, `<text>`, `<image>`, `<scroll-view>`, `<input>`.
2. **All text must sit inside `<text>`**. Never place raw text directly inside `<view>`.
3. **Use `bindtap` / `catchtap`** instead of `onClick`.
4. **Dual-thread safety**:
   - Side effects, `lynx.getJSModule(...)`, and `NativeModules` calls belong in background-only code (`useEffect`, callbacks, or functions marked `'background only'`).
   - Do **not** use `useLayoutEffect`; use `useEffect` or `bindlayoutchange` / `main-thread:bindlayoutchange`.
5. **CSS compatibility**: Check unfamiliar CSS properties with `.agents/skills/lynx-check-css-support`. Prefer explicit `left`/`top`/`width`/`height` pixel positioning with `box-sizing: border-box` on `position: absolute` elements (native Lynx `clay_macos` anchors `left: auto; top: auto` to `(0, 0)`).
6. **Responsive layout**: Use the unified persistent 6-card stage driven by `computeStageLayout` in `@mimiko/core` + `SystemInfo` + `bindlayoutchange` + `mimiko:viewport-resize` global event. Never unmount/remount separate component trees across breakpoints.

## Installed Project AI Tooling

- **Project MCP configs**: `.mcp.json` and `.vscode/mcp.json` configure:
  - `lynx-docs` (`@lynx-js/docs-mcp-server@latest`)
  - `lynx-devtool` (`@lynx-js/devtool-mcp-server@latest`)
- **CLI & Connector**: `agent-lynx` installed as root `devDependency` (`pnpm lynx:agent`).
- **Project Skills** in `.agents/skills/` (locked in `skills-lock.json`, 17 total):
  - `reactlynx-best-practices`
  - `lynx-typescript`
  - `lynx-ui`
  - `lynx-api-docs`
  - `lynx-check-css-support`
  - `lynx-devtool`
  - `rspeedy-bundle-size`
  - `agent-lynx`
  - `lynx-simulator`
  - `lynx-trace-record`
  - `lynx-trace-analysis`
  - `lynx-debug-info-remapping`
  - `lynx-recorder`
  - `lynx-recorder-fixture`
  - `lynx-tasm-codec`
  - `lynx-a2ui`
  - `lynx-openui`

## Commands

```bash
pnpm dev:desktop   # Launch native Lynxtron desktop window
pnpm dev:web       # Launch Symmetric Host Web preview
pnpm dev:mobile    # Launch Rspeedy mobile dev server (Lynx Explorer)
pnpm build         # Build web + desktop + mobile targets
pnpm test          # Run unit tests across workspace
pnpm lynx:agent    # Run project-scoped agent-lynx CLI
```

## Long-Term Docs

- Roadmap & progress: [docs/ROADMAP.md](./docs/ROADMAP.md)
- Visual tokens & responsive specs: [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md)
