import type { SceneMoveDir } from '../domain/types';
import { clampFloat } from './stageLayout';

export interface ScenePose {
  /** Normalized lateral position across courtyard: -1 (west/left) .. +1 (east/right). */
  x: number;
  /** Normalized forward depth across courtyard: -1 (south/back) .. +1 (north/forward). */
  z: number;
  /** Fine horizontal look offset from drag/turn (degrees). */
  yawOffset: number;
  /** Fine vertical look offset from drag (degrees). */
  pitchOffset: number;
}

export interface SceneLandmark {
  id: 'well' | 'tower' | 'dice';
  label: string;
  shortLabel: string;
  gridLabel: string;
  pose: Pick<ScenePose, 'x' | 'z'>;
  /** Position inside the overscanned world plane (0..100%). */
  worldLeftPct: number;
  worldTopPct: number;
  note: string;
}

export interface SceneTransforms {
  tx: number;
  ty: number;
  scale: number;
  rollDeg: number;
  groundTx: number;
  groundTy: number;
  worldTransform: string;
  groundTransform: string;
  maxSafeX: number;
  maxSafeY: number;
}

export const WORLD_OVERSCAN = 1.12;
export const DEFAULT_SCENE_POSE: ScenePose = {
  x: 0,
  z: 0,
  yawOffset: 0,
  pitchOffset: 0,
};

export const SCENE_STEP_X = 0.3;
export const SCENE_STEP_Z = 0.32;

const GRID_COLS = 'ABCDEFGH';

export const SCENE_LANDMARKS: SceneLandmark[] = [
  {
    id: 'well',
    label: '古石水井',
    shortLabel: '古石水井',
    gridLabel: 'B4',
    pose: { x: -0.58, z: 0.32 },
    worldLeftPct: 33,
    worldTopPct: 50,
    note: '井沿刻着褪色的潮汐符文，俯身可听见地下暗河回声。',
  },
  {
    id: 'tower',
    label: '哨塔木阶',
    shortLabel: '哨塔木阶',
    gridLabel: 'E2',
    pose: { x: 0.29, z: 0.94 },
    worldLeftPct: 50,
    worldTopPct: 37,
    note: '通向海岸哨塔的旧木阶，阶边散落着海盐与守夜灯油。',
  },
  {
    id: 'dice',
    label: '古铜骰阵',
    shortLabel: '古铜骰阵',
    gridLabel: 'G5',
    pose: { x: 0.86, z: 0.0 },
    worldLeftPct: 60,
    worldTopPct: 56,
    note: '棋盘东侧嵌着古老的黄铜检定符阵，适合投掷洞察或奥秘骰。',
  },
];

export function stepScenePose(
  pose: ScenePose,
  dir: SceneMoveDir,
  multiplier = 1
): ScenePose {
  const m = clampFloat(multiplier, 0.25, 2.5);
  if (dir === 'forward') {
    return {
      ...pose,
      z: clampFloat(Number((pose.z + SCENE_STEP_Z * m).toFixed(3)), -1, 1),
    };
  }
  if (dir === 'backward') {
    return {
      ...pose,
      z: clampFloat(Number((pose.z - SCENE_STEP_Z * m).toFixed(3)), -1, 1),
    };
  }
  if (dir === 'left') {
    return {
      ...pose,
      x: clampFloat(Number((pose.x - SCENE_STEP_X * m).toFixed(3)), -1, 1),
      yawOffset: clampFloat(Number((pose.yawOffset - 3 * m).toFixed(1)), -28, 28),
    };
  }
  return {
    ...pose,
    x: clampFloat(Number((pose.x + SCENE_STEP_X * m).toFixed(3)), -1, 1),
    yawOffset: clampFloat(Number((pose.yawOffset + 3 * m).toFixed(1)), -28, 28),
  };
}

export function panScenePose(
  pose: ScenePose,
  deltaPxX: number,
  deltaPxY: number,
  viewportWidth: number,
  viewportHeight: number
): ScenePose {
  const vw = Math.max(240, viewportWidth);
  const vh = Math.max(200, viewportHeight);
  // Dragging scene right pans camera left (exploring left side of courtyard).
  const nextX = clampFloat(pose.x - (deltaPxX / vw) * 2.2, -1, 1);
  const nextZ = clampFloat(pose.z + (deltaPxY / vh) * 1.4, -1, 1);
  const nextYaw = clampFloat(pose.yawOffset - (deltaPxX / vw) * 32, -28, 28);
  const nextPitch = clampFloat(pose.pitchOffset + (deltaPxY / vh) * 18, -18, 18);
  return {
    x: Number(nextX.toFixed(3)),
    z: Number(nextZ.toFixed(3)),
    yawOffset: Number(nextYaw.toFixed(1)),
    pitchOffset: Number(nextPitch.toFixed(1)),
  };
}

export function poseToGridPos(pose: ScenePose): { col: number; row: number } {
  const col = Math.round(clampFloat(3 + pose.x * 3.5, 0, 7));
  const row = Math.round(clampFloat(5 - pose.z * 3.2, 1, 8));
  return { col, row };
}

export function poseToGridCoord(pose: ScenePose): string {
  const { col, row } = poseToGridPos(pose);
  return `${GRID_COLS[col] || 'D'}${row}`;
}

export function gridPosToPose(
  col: number,
  row: number,
  current: ScenePose = DEFAULT_SCENE_POSE
): ScenePose {
  const safeCol = clampFloat(col, 0, 7);
  const safeRow = clampFloat(row, 1, 8);
  return {
    x: clampFloat(Number(((safeCol - 3) / 3.5).toFixed(3)), -1, 1),
    z: clampFloat(Number(((5 - safeRow) / 3.2).toFixed(3)), -1, 1),
    yawOffset: current.yawOffset * 0.25,
    pitchOffset: current.pitchOffset * 0.25,
  };
}

export function computeSceneTransforms(
  pose: ScenePose,
  viewportWidth: number,
  viewportHeight: number,
  telemetryYaw = 0,
  telemetryPitch = 12,
  hopOffset = 0
): SceneTransforms {
  const vw = Math.max(240, viewportWidth);
  const vh = Math.max(200, viewportHeight);

  const depthT = clampFloat((pose.z + 1) / 2, 0, 1);
  // Keep the neutral view near the original frame. Ease out beyond one step back.
  const scale = Math.max(1, 1.1 + (depthT - 0.5) * 0.52);

  // Overscanned plane safety bounds so corners never reveal dark canvas.
  const maxSafeX = Math.max(0, ((WORLD_OVERSCAN * scale - 1) * vw) / 2) * 0.84;
  const maxSafeY = Math.max(0, ((WORLD_OVERSCAN * scale - 1) * vh) / 2) * 0.84;

  const rawTx =
    -pose.x * vw * 0.24 - (pose.yawOffset + telemetryYaw * 0.45) * 1.15;
  const rawTy =
    pose.z * vh * 0.09 +
    (pose.pitchOffset + (telemetryPitch - 12)) * 0.9 +
    hopOffset;

  const tx = clampFloat(rawTx, -maxSafeX, maxSafeX);
  const ty = clampFloat(rawTy, -maxSafeY, maxSafeY);
  const rollLimit = Math.min(3.5, (WORLD_OVERSCAN * scale - 1) * 8 * Math.min(vw / vh, vh / vw));
  const rollDeg = clampFloat(-pose.x * 2.2 - pose.yawOffset * 0.04, -rollLimit, rollLimit);

  // 2.5D ground-grid parallax moves 1.45x faster than backdrop for tangible footsteps.
  const modX = (v: number, m: number) => (((v % m) + m) % m) - m / 2;
  const groundTx = modX(tx * 1.45, 64);
  const groundTy = modX(pose.z * vh * 0.55 + hopOffset * 1.2, 48);

  return {
    tx: Number(tx.toFixed(1)),
    ty: Number(ty.toFixed(1)),
    scale: Number(scale.toFixed(3)),
    rollDeg: Number(rollDeg.toFixed(2)),
    groundTx: Number(groundTx.toFixed(1)),
    groundTy: Number(groundTy.toFixed(1)),
    worldTransform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${scale.toFixed(3)}) rotate(${rollDeg.toFixed(2)}deg)`,
    groundTransform: `translate(${groundTx.toFixed(1)}px, ${groundTy.toFixed(1)}px) scale(${(0.95 + depthT * 0.22).toFixed(3)})`,
    maxSafeX: Number(maxSafeX.toFixed(1)),
    maxSafeY: Number(maxSafeY.toFixed(1)),
  };
}

export function computeCompassHeading(
  pose: ScenePose,
  telemetryYaw = 0
): number {
  return (
    ((Math.round(telemetryYaw + pose.yawOffset + pose.x * 18) % 360) + 360) %
    360
  );
}

export function getTerrainLabel(gridCoord: string): string {
  const normalized = gridCoord.trim().toUpperCase();
  if (normalized === 'B4') return '古石水井';
  if (normalized === 'E2') return '哨塔木阶';
  if (normalized === 'G5') return '古铜骰阵';
  const row = Number(normalized.slice(1));
  if (row === 1 || row === 2) return '北侧哨廊';
  if (row === 7 || row === 8) return '南侧石阶';
  return '石板中庭';
}
