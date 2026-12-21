import type { BreakpointMode } from '../domain/types';

/**
 * Resolve responsive layout mode from logical viewport dimensions.
 * - desktop (16:9 baseline): width >= 1080 (ensures >= 714px center stage so floating overlays never collide)
 * - tablet (4:3 reflow): width >= 720 (docks control panel beneath POV viewport)
 * - mobile (9:16 touch): width < 720
 */
export function resolveBreakpoint(
  width: number,
  _height: number
): BreakpointMode {
  if (!Number.isFinite(width) || width <= 0) {
    return 'desktop';
  }

  if (width >= 1080) {
    return 'desktop';
  }
  if (width >= 720) {
    return 'tablet';
  }
  return 'mobile';
}

export function getLayoutLabel(mode: BreakpointMode): string {
  switch (mode) {
    case 'desktop':
      return '桌面端 16:9';
    case 'tablet':
      return '平板端 4:3';
    case 'mobile':
      return '移动端 9:16';
  }
}
