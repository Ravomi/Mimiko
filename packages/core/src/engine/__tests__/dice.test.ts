import { describe, expect, it } from '@rstest/core';
import { formatDiceResult, rollD20, rollFormula } from '../dice';

describe('dice engine', () => {
  it('rolls within 1..20 and detects critical success', () => {
    const crit = rollD20(() => 0.999);
    expect(crit.value).toBe(20);
    expect(crit.isCriticalSuccess).toBe(true);
    expect(crit.isCriticalFail).toBe(false);
    expect(formatDiceResult(crit)).toContain('大成功');
  });

  it('detects critical failure on natural 1', () => {
    const fail = rollD20(() => 0);
    expect(fail.value).toBe(1);
    expect(fail.isCriticalFail).toBe(true);
    expect(fail.isCriticalSuccess).toBe(false);
    expect(formatDiceResult(fail)).toContain('大失败');
  });

  it('evaluates multi-die formulas with modifiers', () => {
    const res = rollFormula('2d6+3', () => 0.5);
    expect(res.formula).toBe('2d6+3');
    expect(res.rolls).toEqual([4, 4]);
    expect(res.value).toBe(11);
    expect(res.isCriticalSuccess).toBe(false);
  });

  it('falls back safely to 1d20 on invalid formula', () => {
    const res = rollFormula('not-a-dice', () => 0.5);
    expect(res.formula).toBe('1d20');
    expect(res.value).toBe(11);
  });
});
