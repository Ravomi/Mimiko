# AGENTS.md — Mimiko

Mimiko is a cross-platform Desktop + Mobile companion app for D&D smart tabletop miniatures (`Mini-01`), built with **LynxJS** (`ReactLynx` + `Rspeedy` + `Lynxtron`).

## Architecture Boundaries

- **Dependency direction (strict)**: `apps/*` → `packages/ui` → `packages/core`. Never import upward.
- **`packages/core`**: Pure TypeScript domain models, service contracts (`DeviceBridge`, `AiOrchestrator`, `StorageAdapter`), pure engines (`breakpoint`, `dice`), and Phase 1 mock drivers. Zero DOM / Node.js hard dependencies.
- **`packages/ui`**: Shared ReactLynx components, micro-matte design tokens, and the dual-layer responsive shell (`desktop` 16:9 / `tablet` 4:3 / `mobile` 9:16).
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
5. **CSS compatibility**: Check unfamiliar CSS properties with `.agents/skills/lynx-check-css-support`. Prefer explicit margins/flex layout over browser-only tricks.
6. **Responsive layout**: Use the dual-layer engine in `@mimiko/ui` (`SystemInfo` + `bindlayoutchange` + `mimiko:viewport-resize` global event) to switch between `desktop`, `tablet`, and `mobile` component trees and CSS mode classes.

## Installed Project Skills

Project skills live in `.agents/skills/` (locked in `skills-lock.json`):
- `reactlynx-best-practices`
- `lynx-typescript`
- `lynx-ui`
- `lynx-api-docs`
- `lynx-check-css-support`
- `lynx-devtool`
- `rspeedy-bundle-size`

## Commands

```bash
pnpm dev:desktop   # Launch native Lynxtron desktop window
pnpm dev:web       # Launch Symmetric Host Web preview
pnpm dev:mobile    # Launch Rspeedy mobile dev server (Lynx Explorer)
pnpm build         # Build web + desktop + mobile targets
pnpm test          # Run unit tests across workspace
```

## Long-Term Docs

- Roadmap & progress: [docs/ROADMAP.md](./docs/ROADMAP.md)
- Visual tokens & responsive specs: [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md)
