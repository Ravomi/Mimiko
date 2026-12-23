import type { MobileTab } from '../domain/types';

export interface StageBox {
  left: number;
  top: number;
  width: number;
  height: number;
  borderRadius: number;
  opacity: number;
  zIndex: number;
}

export interface StageLayoutInput {
  width: number;
  height: number;
  sidebarCollapsed?: boolean;
  mobileTab?: MobileTab;
}

export interface StageLayoutResult {
  width: number;
  height: number;
  desktopToTablet: number;
  tabletToMobile: number;
  horizontalCardsProgress: number;
  touchProgress: number;
  quickPromptProgress: number;
  boxes: {
    nav: StageBox;
    pov: StageBox;
    cmd: StageBox;
    ctrl: StageBox;
    personas: StageBox;
    worldbooks: StageBox;
  };
}

export function clampFloat(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) {
    return x >= edge1 ? 1 : 0;
  }
  const t = clampFloat((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function ramp(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) {
    return x >= edge1 ? 1 : 0;
  }
  return clampFloat((x - edge0) / (edge1 - edge0), 0, 1);
}

export function computeStageLayout(input: StageLayoutInput): StageLayoutResult {
  const W =
    Number.isFinite(input.width) && input.width > 0
      ? Math.max(320, input.width)
      : 1280;
  const H =
    Number.isFinite(input.height) && input.height > 0
      ? Math.max(520, input.height)
      : 720;
  const mobileTab: MobileTab = input.mobileTab ?? 'view';

  // 3-phase Desktop → Tablet transition (zero bottom-left void, zero cmd/ctrl overlap):
  // uCmd: cmd glides up inside full-height pov
  // uWiden: ctrl widens to full centerW_Wide OVER full-height pov
  // uPovRise: pov bottom tucks neatly behind already-full-width ctrl
  const u = smoothstep(1155, 1020, W);
  const uCmd = smoothstep(1215, 1155, W);
  const uWiden = smoothstep(1155, 1065, W);
  const uPovRise = smoothstep(1065, 1020, W);
  const quickPromptProgress = 0;

  // Tight orthogonal ramp bands between Tablet (764px) and Split-Screen Mobile (578px):
  // v1: tuck nav to bottom-left 46x46 pill; compact left & right columns above cmd
  // vNavW: nav is already at navTop_M below all cards, widens safely across bottom
  // v2: cmd widens; leftLane glides to x=10; personas/worldbooks drop into disjoint lower Y-rows
  // v3: all 6 cards occupy strictly disjoint Y-rows; expand horizontally to fullW & morph cards horizontal
  const v1 = ramp(764, 682, W);
  const vNavW = ramp(682, 606, W);
  const v2 = ramp(682, 628, W);
  const v3 = ramp(628, 578, W);
  const tabletToMobile = smoothstep(764, 578, W);
  const touchProgress = smoothstep(700, 578, W);

  // ── Wide baseline geometry (applies identically when v1 = v2 = v3 = 0) ──
  const pad = 10;
  const gap = lerp(10, 8, u);
  const navW = lerp(52, 46, u);
  const navWideTop = pad;
  const navWideH = H - pad * 2;

  const sideW = lerp(266, 228, u);
  const transSideW = lerp(sideW, 212, v1);
  const collapse = input.sidebarCollapsed ? 1 - v1 : 0;
  const effSideSpan = (transSideW + gap) * (1 - collapse);

  const innerH = H - pad * 2;
  const personasH_W = Math.round((innerH - gap) * 0.56);
  const worldbooksH_W = innerH - personasH_W - gap;

  const centerLeft = pad + navW + gap;
  const centerW_Wide = Math.max(260, W - pad - centerLeft - effSideSpan);

  // Flush bottom-right corner cutout on Desktop; docked full-width beneath POV on Tablet
  const ctrlH_W = 188;
  const ctrlW_Desktop = clampFloat(Math.round(centerW_Wide * 0.37), 276, 336);
  const ctrlLeft_Desktop = centerLeft + centerW_Wide - ctrlW_Desktop;
  const ctrlTop_Desktop = H - pad - ctrlH_W;
  const ctrlTop_Tablet = H - pad - ctrlH_W;
  const ctrlWideTop = lerp(ctrlTop_Desktop, ctrlTop_Tablet, u);
  const ctrlWideLeft = lerp(ctrlLeft_Desktop, centerLeft, uWiden);
  const ctrlWideW = lerp(ctrlW_Desktop, centerW_Wide, uWiden);
  const ctrlWideRadius = lerp(18, 18, u);

  const povH_Desktop = H - pad * 2;
  const povH_Tablet = Math.max(180, H - pad * 2 - ctrlH_W - gap);
  const povH_W = lerp(povH_Desktop, povH_Tablet, uPovRise);

  const cmdH_W = 40;
  const cmdInset = 12;
  const cmdW_Desktop = clampFloat(
    ctrlLeft_Desktop - (centerLeft + cmdInset) - 16,
    220,
    290
  );
  const cmdW_Tablet = Math.max(220, centerW_Wide - 24);
  const cmdWideLeft = centerLeft + cmdInset;
  const cmdWideTop_Desktop = pad + povH_Desktop - cmdInset - cmdH_W;
  const cmdWideTop_Tablet = pad + povH_Tablet - cmdInset - cmdH_W;
  const cmdWideTop = lerp(cmdWideTop_Desktop, cmdWideTop_Tablet, uCmd);
  const cmdWideW = lerp(cmdW_Desktop, cmdW_Tablet, uWiden);

  // ── Mobile target Y-metrics (reserves topM=36 for slim top status bar) ───
  const padM = 10;
  const topM = 36;
  const bottomPadM = 6;
  const gapM = 6;
  const fullW = W - padM * 2;

  const navH_M = 46;
  const navTop_M = H - bottomPadM - navH_M;
  const cmdH_M = 40;
  const cmdTop_M = navTop_M - gapM - cmdH_M;

  const availH = Math.max(340, cmdTop_M - gapM - topM);
  const tallT = smoothstep(520, 690, availH);

  let povH_M: number;
  let ctrlH_M: number;
  let ctrlTop_M: number;
  let personasH_M: number;
  let personasTop_M: number;
  let wbH_M: number;
  let wbTop_M: number;

  if (mobileTab === 'view') {
    ctrlH_M = Math.round(lerp(136, 148, tallT));
    personasH_M = Math.round(lerp(82, 92, tallT));
    wbH_M = Math.round(lerp(88, 102, tallT));
    povH_M = Math.max(140, availH - ctrlH_M - personasH_M - wbH_M - gapM * 3);

    ctrlTop_M = topM + povH_M + gapM;
    personasTop_M = ctrlTop_M + ctrlH_M + gapM;
    wbTop_M = personasTop_M + personasH_M + gapM;
  } else {
    povH_M = Math.round(lerp(180, 250, tallT));
    const focusTop = topM + povH_M + gapM;
    const focusH = Math.max(180, availH - povH_M - gapM);

    ctrlTop_M = focusTop;
    ctrlH_M = focusH;
    personasTop_M = focusTop;
    personasH_M = focusH;
    wbTop_M = focusTop;
    wbH_M = focusH;
  }

  // ── Shared lane coordinates for orthogonal v1 → v2 → v3 transitions ──────
  const leftLaneLeft = lerp(centerLeft, padM, v2);
  const leftLaneW = Math.max(220, W - pad - leftLaneLeft - effSideSpan);
  const rightLaneLeft = lerp(W - pad - transSideW, W + 16, collapse);

  const rightAvail_1 = Math.max(240, cmdTop_M - gapM - pad);
  const pH_1 = Math.round((rightAvail_1 - gap) * 0.56);
  const wbH_1 = rightAvail_1 - pH_1 - gap;
  const pH_AfterV1 = lerp(personasH_W, pH_1, v1);
  const wbTop_1 = pad + pH_AfterV1 + gap;

  // ── Final 6 persistent boxes ─────────────────────────────────────────────
  const nav: StageBox = {
    left: pad,
    top: lerp(navWideTop, navTop_M, v1),
    width: lerp(navW, fullW, vNavW),
    height: lerp(navWideH, navH_M, v1),
    borderRadius: lerp(24, 14, v1),
    opacity: 1,
    zIndex: 7,
  };

  const pov: StageBox = {
    left: leftLaneLeft,
    top: lerp(pad, topM, v1),
    width: lerp(leftLaneW, fullW, v3),
    height: lerp(povH_W, povH_M, v1),
    borderRadius: lerp(20, 16, v1),
    opacity: 1,
    zIndex: 1,
  };

  const ctrlMobOpacity =
    mobileTab === 'view' || mobileTab === 'control' ? 1 : 0;
  const ctrl: StageBox = {
    left: v1 > 0 ? leftLaneLeft : ctrlWideLeft,
    top: lerp(ctrlWideTop, ctrlTop_M, v1),
    width: v1 > 0 ? lerp(leftLaneW, fullW, v3) : ctrlWideW,
    height: lerp(ctrlH_W, ctrlH_M, v1),
    borderRadius: lerp(ctrlWideRadius, 16, v1),
    opacity: lerp(1, ctrlMobOpacity, v3),
    zIndex: mobileTab === 'control' || v3 < 0.5 ? 5 : 0,
  };

  const cmdLeft_1 = lerp(cmdWideLeft, leftLaneLeft, v1);
  const cmdW_1 = lerp(cmdWideW, leftLaneW, v1);
  const cmd: StageBox = {
    left: lerp(cmdLeft_1, padM, v2),
    top: lerp(cmdWideTop, cmdTop_M, v1),
    width: lerp(cmdW_1, fullW, v2),
    height: lerp(cmdH_W, cmdH_M, v1),
    borderRadius: 20,
    opacity: 1,
    zIndex: 6,
  };

  const pMobOpacity =
    mobileTab === 'view' || mobileTab === 'personas' ? 1 : 0;
  const personas: StageBox = {
    left: lerp(rightLaneLeft, padM, v3),
    top: lerp(pad, personasTop_M, v2),
    width: lerp(transSideW, fullW, v3),
    height: lerp(pH_AfterV1, personasH_M, v2),
    borderRadius: lerp(18, 16, v2),
    opacity: lerp(1 - collapse, pMobOpacity, v3),
    zIndex:
      mobileTab === 'personas' && v3 >= 0.5
        ? 5
        : pMobOpacity === 0 && v3 >= 0.5
          ? 0
          : 4,
  };

  const wbMobOpacity =
    mobileTab === 'view' || mobileTab === 'worldbooks' ? 1 : 0;
  const worldbooks: StageBox = {
    left: lerp(rightLaneLeft, padM, v3),
    top: lerp(wbTop_1, wbTop_M, v2),
    width: lerp(transSideW, fullW, v3),
    height: lerp(lerp(worldbooksH_W, wbH_1, v1), wbH_M, v2),
    borderRadius: lerp(18, 16, v2),
    opacity: lerp(1 - collapse, wbMobOpacity, v3),
    zIndex:
      mobileTab === 'worldbooks' && v3 >= 0.5
        ? 5
        : wbMobOpacity === 0 && v3 >= 0.5
          ? 0
          : 4,
  };

  return {
    width: W,
    height: H,
    desktopToTablet: u,
    tabletToMobile,
    horizontalCardsProgress: v3,
    touchProgress,
    quickPromptProgress,
    boxes: {
      nav,
      pov,
      cmd,
      ctrl,
      personas,
      worldbooks,
    },
  };
}
