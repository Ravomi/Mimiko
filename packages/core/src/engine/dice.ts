import type { DiceRollMode, DiceRollResult } from '../domain/types';

let rollSeq = 0;

function nextId(prefix: string): string {
  rollSeq += 1;
  return `${prefix}-${Date.now()}-${rollSeq}`;
}

export type PolyhedralSides = 4 | 6 | 8 | 10 | 12 | 20;

export function rollD20(rng: () => number = Math.random): DiceRollResult {
  return rollFormula('1d20', rng);
}

export function rollPolyhedral(
  sides: PolyhedralSides,
  modifier = 0,
  rng: () => number = Math.random
): DiceRollResult {
  const modPart = modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : '';
  return rollFormula(`1d${sides}${modPart}`, rng);
}

export function rollD20WithMode(
  mode: DiceRollMode = 'normal',
  modifier = 0,
  rng: () => number = Math.random
): DiceRollResult {
  const modPart =
    modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : '';
  if (mode === 'normal') {
    return rollFormula(`1d20${modPart}`, rng);
  }
  const r1 = Math.max(1, Math.min(20, Math.floor(rng() * 20) + 1));
  const r2 = Math.max(1, Math.min(20, Math.floor(rng() * 20) + 1));
  const kept = mode === 'advantage' ? Math.max(r1, r2) : Math.min(r1, r2);
  const tag = mode === 'advantage' ? 'kh1' : 'kl1';
  return {
    id: nextId('dice'),
    formula: `2d20${tag}${modPart}`,
    rolls: [r1, r2],
    modifier,
    value: kept + modifier,
    isCriticalSuccess: kept === 20,
    isCriticalFail: kept === 1,
    timestamp: Date.now(),
  };
}

/**
 * Parse and evaluate standard tabletop dice formulas like `1d20`, `2d6+3`, `1d8-1`.
 * Falls back cleanly to `1d20` when input is malformed.
 */
export function rollFormula(
  formula: string,
  rng: () => number = Math.random
): DiceRollResult {
  const normalized = formula.trim().toLowerCase().replace(/\s+/g, '');
  const match = /^(\d{1,2})d(\d{1,3})([+-]\d{1,3})?$/.exec(normalized);

  const count = match ? Math.max(1, Math.min(20, Number(match[1]))) : 1;
  const sides = match ? Math.max(2, Math.min(100, Number(match[2]))) : 20;
  const modifier = match && match[3] ? Number(match[3]) : 0;
  const canonical = `${count}d${sides}${modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : ''}`;

  const rolls: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const raw = Math.floor(rng() * sides) + 1;
    const clamped = Math.max(1, Math.min(sides, raw));
    rolls.push(clamped);
  }

  const sum = rolls.reduce((acc, n) => acc + n, 0);
  const value = sum + modifier;
  const isSingleD20 = count === 1 && sides === 20;

  return {
    id: nextId('dice'),
    formula: canonical,
    rolls,
    modifier,
    value,
    isCriticalSuccess: isSingleD20 && rolls[0] === 20,
    isCriticalFail: isSingleD20 && rolls[0] === 1,
    timestamp: Date.now(),
  };
}

export function formatDiceResult(result: DiceRollResult): string {
  if (result.isCriticalSuccess) {
    return `${result.formula} → ${result.value} (大成功!)`;
  }
  if (result.isCriticalFail) {
    return `${result.formula} → ${result.value} (大失败!)`;
  }
  return `${result.formula} → ${result.value}`;
}
