import { describe, expect, it } from '@rstest/core';
import {
  createMockAiOrchestrator,
  createMockDeviceBridge,
} from '../mockServices';
import { DEFAULT_PERSONAS, DEFAULT_WORLDBOOKS } from '../seedData';

describe('mock services', () => {
  it('updates telemetry and forwards commands to optional host bridge', async () => {
    const forwarded: Array<{ method: string; params: unknown; argCount: number }> = [];
    const bridge = createMockDeviceBridge(undefined, {
      call(method, params, cb) {
        forwarded.push({ method, params, argCount: arguments.length });
        cb?.({ ok: true });
      },
    });

    const afterAction = await bridge.sendAction('hop');
    expect(afterAction.lastActionLabel).toBe('指令：轻蹦跳跃');
    expect(forwarded[0]?.method).toBe('device.sendAction');
    expect(forwarded[0]?.argCount).toBe(3);

    const afterYaw = await bridge.sendAction('yaw');
    expect(afterYaw.yawAngle).toBe(30);
    expect(afterYaw.lastActionLabel).toBe('航向转向 +30°');

    const afterRight = await bridge.sendAction('turn_right');
    expect(afterRight.yawAngle).toBe(45);

    const afterLeft = await bridge.sendAction('turn_left');
    expect(afterLeft.yawAngle).toBe(30);

    const afterPitch = await bridge.sendAction('pitch');
    expect(afterPitch.pitchAngle).toBe(24);

    const afterInteract = await bridge.sendAction('interact');
    expect(afterInteract.lastActionLabel).toBe('互动反馈 · 亲密度提升');

    await bridge.disconnect();
    expect(bridge.getTelemetry().isLive).toBe(false);
    await bridge.connect('Mini-01');
    expect(bridge.getTelemetry().isLive).toBe(true);

    const afterSpeed = await bridge.setSpeed(120);
    expect(afterSpeed.speed).toBe(100);

    const afterSetPitch = await bridge.setPitch(-60);
    expect(afterSetPitch.pitchAngle).toBe(-45);
  });

  it('produces persona-aware replies referencing active worldbook', async () => {
    const ai = createMockAiOrchestrator();
    const wizard = DEFAULT_PERSONAS[1]!;
    const faerun = DEFAULT_WORLDBOOKS[0]!;
    const reply = await ai.sendPrompt({
      text: '前方石门',
      persona: wizard,
      worldbook: faerun,
    });
    expect(reply.role).toBe('persona');
    expect(reply.personaId).toBe('wizard');
    expect(reply.content).toContain('费伦大陆');
    expect(reply.content).toContain('奥秘');
  });
});
