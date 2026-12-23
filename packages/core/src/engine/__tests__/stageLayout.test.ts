import { describe, expect, it } from '@rstest/core';
import { computeStageLayout, type StageBox } from '../stageLayout';

function intersects(a: StageBox, b: StageBox, eps = 0.5): boolean {
  if (a.opacity < 0.05 || b.opacity < 0.05) {
    return false;
  }
  const ax2 = a.left + a.width;
  const ay2 = a.top + a.height;
  const bx2 = b.left + b.width;
  const by2 = b.top + b.height;
  return a.left < bx2 - eps && ax2 > b.left + eps && a.top < by2 - eps && ay2 > b.top + eps;
}

describe('stageLayout engine', () => {
  it('aligns both columns and the rail in a portrait tablet window', () => {
    for (const width of [710, 714, 717, 740, 764]) {
      const { nav, pov, ctrl, personas, worldbooks, cmd } = computeStageLayout({ width, height: 844 }).boxes;
      expect(nav.top).toBe(pov.top);
      expect(nav.top).toBe(personas.top);
      expect(nav.top + nav.height).toBe(cmd.top + cmd.height);
      expect(nav.top + nav.height).toBe(worldbooks.top + worldbooks.height);
      expect(ctrl.top + ctrl.height + 8).toBe(cmd.top);
    }
  });

  it('interpolates continuously without abrupt jumps across 1280px -> 380px', () => {
    let prev = computeStageLayout({ width: 1280, height: 720, mobileTab: 'view' });
    const keys: Array<keyof typeof prev.boxes> = [
      'nav',
      'pov',
      'cmd',
      'ctrl',
      'personas',
      'worldbooks',
    ];

    for (let w = 1278; w >= 380; w -= 2) {
      const next = computeStageLayout({ width: w, height: 720, mobileTab: 'view' });
      expect(intersects(next.boxes.cmd, next.boxes.ctrl)).toBe(false);
      for (const key of keys) {
        const a = prev.boxes[key];
        const b = next.boxes[key];
        expect(Math.abs(a.left - b.left)).toBeLessThan(18);
        expect(Math.abs(a.top - b.top)).toBeLessThan(18);
        expect(Math.abs(a.width - b.width)).toBeLessThan(18);
        expect(Math.abs(a.height - b.height)).toBeLessThan(18);
      }
      prev = next;
    }
  });

  it('guarantees zero structural card overlap across every 10px from 1020px down to 380px', () => {
    for (let width = 1020; width >= 380; width -= 10) {
      const { boxes } = computeStageLayout({ width, height: 740, mobileTab: 'view' });
      const structural = [boxes.nav, boxes.pov, boxes.ctrl, boxes.personas, boxes.worldbooks];
      for (let i = 0; i < structural.length; i++) {
        for (let j = i + 1; j < structural.length; j++) {
          expect(intersects(structural[i]!, structural[j]!)).toBe(false);
        }
      }
    }

    const disjointCmdStops = [
      { width: 1280, height: 720 },
      { width: 1060, height: 700 },
      { width: 1020, height: 700 },
      { width: 960, height: 690 },
      { width: 880, height: 675 },
      { width: 670, height: 740 },
      { width: 580, height: 740 },
      { width: 390, height: 844 },
      { width: 390, height: 680 },
    ];
    for (const vp of disjointCmdStops) {
      const { boxes } = computeStageLayout({ ...vp, mobileTab: 'view' });
      expect(intersects(boxes.cmd, boxes.ctrl)).toBe(false);
      expect(intersects(boxes.nav, boxes.pov)).toBe(false);
      expect(intersects(boxes.nav, boxes.ctrl)).toBe(false);
      expect(intersects(boxes.personas, boxes.worldbooks)).toBe(false);
    }
  });

  it('handles sidebarCollapsed on wide viewports and releases on mobile, and expands focused mobileTab', () => {
    const desktopCollapsed = computeStageLayout({
      width: 1280,
      height: 720,
      sidebarCollapsed: true,
    });
    const desktopOpen = computeStageLayout({
      width: 1280,
      height: 720,
      sidebarCollapsed: false,
    });
    expect(desktopCollapsed.boxes.personas.opacity).toBe(0);
    expect(desktopCollapsed.boxes.worldbooks.opacity).toBe(0);
    expect(desktopCollapsed.boxes.pov.width).toBeGreaterThan(desktopOpen.boxes.pov.width);

    const mobileCollapsed = computeStageLayout({
      width: 390,
      height: 844,
      sidebarCollapsed: true,
      mobileTab: 'view',
    });
    expect(mobileCollapsed.boxes.personas.opacity).toBe(1);
    expect(mobileCollapsed.boxes.worldbooks.opacity).toBe(1);

    const mobilePersonaOverview = computeStageLayout({
      width: 390,
      height: 844,
      mobileTab: 'view',
    });
    const mobilePersonaFocused = computeStageLayout({
      width: 390,
      height: 844,
      mobileTab: 'personas',
    });
    expect(mobilePersonaFocused.boxes.personas.height).toBeGreaterThan(
      mobilePersonaOverview.boxes.personas.height
    );
    expect(mobilePersonaFocused.boxes.personas.opacity).toBe(1);
    expect(mobilePersonaFocused.boxes.ctrl.opacity).toBe(0);
    expect(mobilePersonaFocused.boxes.worldbooks.opacity).toBe(0);
  });

  it('eliminates dead-zone voids at standard Desktop-transition (1024x768), Tablet (768x1024), and Split-Screen Mobile (577x848) viewports', () => {
    const trans = computeStageLayout({ width: 1024, height: 768, mobileTab: 'view' });
    expect(trans.boxes.ctrl.left).toBeCloseTo(trans.boxes.pov.left, 4);
    expect(trans.boxes.ctrl.width).toBeCloseTo(trans.boxes.pov.width, 4);
    // At 1024px pov is finishing its tuck behind full-width ctrl (zero gap/void)
    expect(trans.boxes.pov.top + trans.boxes.pov.height + 8).toBeGreaterThanOrEqual(
      trans.boxes.ctrl.top
    );
    const settledTablet = computeStageLayout({ width: 1020, height: 768, mobileTab: 'view' });
    expect(settledTablet.boxes.pov.top + settledTablet.boxes.pov.height + 8).toBeCloseTo(
      settledTablet.boxes.ctrl.top,
      4
    );

    const tablet = computeStageLayout({ width: 768, height: 1024, mobileTab: 'view' });
    expect(tablet.boxes.nav.height).toBeGreaterThan(900);
    expect(tablet.boxes.cmd.top + tablet.boxes.cmd.height).toBe(1014);
    expect(tablet.boxes.ctrl.top + tablet.boxes.ctrl.height + 8).toBe(tablet.boxes.cmd.top);
    expect(tablet.horizontalCardsProgress).toBe(0);

    const splitMobile = computeStageLayout({ width: 577, height: 848, mobileTab: 'view' });
    const order: Array<keyof typeof splitMobile.boxes> = [
      'pov',
      'ctrl',
      'personas',
      'worldbooks',
      'cmd',
      'nav',
    ];
    for (const key of order) {
      expect(splitMobile.boxes[key].left).toBe(10);
      expect(splitMobile.boxes[key].width).toBe(557);
    }
    for (let i = 0; i < order.length - 1; i += 1) {
      expect(splitMobile.boxes[order[i]!].top).toBeLessThan(
        splitMobile.boxes[order[i + 1]!].top
      );
    }
  });
});
