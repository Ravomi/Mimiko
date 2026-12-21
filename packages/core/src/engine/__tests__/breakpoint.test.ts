import { describe, expect, it } from '@rstest/core';
import { getLayoutLabel, resolveBreakpoint } from '../breakpoint';

describe('resolveBreakpoint', () => {
  it('returns desktop for 16:9 widescreen dimensions', () => {
    expect(resolveBreakpoint(1280, 720)).toBe('desktop');
    expect(resolveBreakpoint(1440, 900)).toBe('desktop');
    expect(resolveBreakpoint(1080, 720)).toBe('desktop');
  });

  it('returns tablet for 4:3 intermediate dimensions', () => {
    expect(resolveBreakpoint(1024, 768)).toBe('tablet');
    expect(resolveBreakpoint(900, 675)).toBe('tablet');
    expect(resolveBreakpoint(768, 1024)).toBe('tablet');
    expect(resolveBreakpoint(720, 900)).toBe('tablet');
  });

  it('returns mobile for narrow 9:16 portrait dimensions', () => {
    expect(resolveBreakpoint(390, 844)).toBe('mobile');
    expect(resolveBreakpoint(375, 667)).toBe('mobile');
    expect(resolveBreakpoint(430, 932)).toBe('mobile');
    expect(resolveBreakpoint(719, 900)).toBe('mobile');
  });

  it('defaults safely to desktop for zero or invalid width', () => {
    expect(resolveBreakpoint(0, 720)).toBe('desktop');
    expect(resolveBreakpoint(Number.NaN, 720)).toBe('desktop');
  });

  it('provides localized layout labels', () => {
    expect(getLayoutLabel('desktop')).toBe('桌面端 16:9');
    expect(getLayoutLabel('tablet')).toBe('平板端 4:3');
    expect(getLayoutLabel('mobile')).toBe('移动端 9:16');
  });
});
