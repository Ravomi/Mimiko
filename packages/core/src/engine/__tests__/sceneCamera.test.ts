import { describe, expect, it } from '@rstest/core';
import {
  DEFAULT_SCENE_POSE,
  SCENE_LANDMARKS,
  WORLD_OVERSCAN,
  computeCompassHeading,
  computeSceneTransforms,
  getTerrainLabel,
  gridPosToPose,
  panScenePose,
  poseToGridCoord,
  stepScenePose,
} from '../sceneCamera';

describe('sceneCamera 2.5D first-person navigation engine', () => {
  it('moves left/right with substantial horizontal translation and forward/backward with clear zoom', () => {
    const start = computeSceneTransforms(DEFAULT_SCENE_POSE, 1280, 720);
    const left = computeSceneTransforms(
      stepScenePose(DEFAULT_SCENE_POSE, 'left'),
      1280,
      720
    );
    const right = computeSceneTransforms(
      stepScenePose(DEFAULT_SCENE_POSE, 'right'),
      1280,
      720
    );
    const forward = computeSceneTransforms(
      stepScenePose(DEFAULT_SCENE_POSE, 'forward'),
      1280,
      720
    );
    const backward = computeSceneTransforms(
      stepScenePose(DEFAULT_SCENE_POSE, 'backward'),
      1280,
      720
    );

    expect(Math.abs(left.tx - start.tx)).toBeGreaterThan(50);
    expect(Math.abs(right.tx - start.tx)).toBeGreaterThan(50);
    expect(left.tx).toBeGreaterThan(start.tx);
    expect(right.tx).toBeLessThan(start.tx);

    expect(Math.abs(forward.scale - start.scale)).toBeGreaterThan(0.07);
    expect(Math.abs(backward.scale - start.scale)).toBeGreaterThan(0.07);
    expect(forward.scale).toBeGreaterThan(start.scale);
    expect(backward.scale).toBeLessThan(start.scale);
  });

  it('never exposes dark viewport edges at any extreme pose corner across desktop and mobile sizes', () => {
    const viewports = [
      { w: 1280, h: 720 },
      { w: 900, h: 675 },
      { w: 390, h: 844 },
    ];
    const extremes = [-1, 0, 1];
    for (const vp of viewports) {
      for (const x of extremes) {
        for (const z of extremes) {
          for (const yaw of [-90, 0, 90]) {
            for (const pitch of [-40, 12, 40]) {
              const t = computeSceneTransforms(
                { x, z, yawOffset: x * 28, pitchOffset: z * 18 },
                vp.w,
                vp.h,
                yaw,
                pitch,
                -10
              );
              const hardMaxX = ((WORLD_OVERSCAN * t.scale - 1) * vp.w) / 2;
              const hardMaxY = ((WORLD_OVERSCAN * t.scale - 1) * vp.h) / 2;
              expect(hardMaxX).toBeGreaterThan(0);
              expect(hardMaxY).toBeGreaterThan(0);
              expect(Math.abs(t.tx)).toBeLessThanOrEqual(hardMaxX);
              expect(Math.abs(t.ty)).toBeLessThanOrEqual(hardMaxY);
            }
          }
        }
      }
    }
  });

  it('maps D5 stepping sequence and courtyard landmarks to exact grid coordinates', () => {
    expect(poseToGridCoord(DEFAULT_SCENE_POSE)).toBe('D5');
    const p1 = stepScenePose(DEFAULT_SCENE_POSE, 'forward');
    expect(poseToGridCoord(p1)).toBe('D4');
    const p2 = stepScenePose(p1, 'left');
    expect(poseToGridCoord(p2)).toBe('C4');
    const p3 = stepScenePose(p2, 'right');
    expect(poseToGridCoord(p3)).toBe('D4');
    const p4 = stepScenePose(p3, 'backward');
    expect(poseToGridCoord(p4)).toBe('D5');

    for (const lm of SCENE_LANDMARKS) {
      expect(
        poseToGridCoord({
          x: lm.pose.x,
          z: lm.pose.z,
          yawOffset: 0,
          pitchOffset: 0,
        })
      ).toBe(lm.gridLabel);
    }

    const mapped = gridPosToPose(4, 3);
    expect(poseToGridCoord(mapped)).toBe('E3');

    const panned = panScenePose(DEFAULT_SCENE_POSE, 160, 80, 1280, 720);
    expect(panned.x).toBeLessThan(0);
    expect(panned.z).toBeGreaterThan(0);
  });

  it('computes normalized compass headings and terrain labels', () => {
    expect(computeCompassHeading(DEFAULT_SCENE_POSE, 0)).toBe(0);
    expect(computeCompassHeading({ ...DEFAULT_SCENE_POSE, x: -0.5 }, -15)).toBe(
      336
    );
    expect(computeCompassHeading({ ...DEFAULT_SCENE_POSE, yawOffset: 28 }, 350)).toBe(
      18
    );

    expect(getTerrainLabel('B4')).toBe('古石水井');
    expect(getTerrainLabel('E2')).toBe('哨塔木阶');
    expect(getTerrainLabel('G5')).toBe('古铜骰阵');
    expect(getTerrainLabel('A2')).toBe('北侧哨廊');
    expect(getTerrainLabel('D7')).toBe('南侧石阶');
    expect(getTerrainLabel('D5')).toBe('石板中庭');
  });
});
