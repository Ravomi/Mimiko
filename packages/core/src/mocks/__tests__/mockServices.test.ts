import { describe, expect, it } from '@rstest/core';
import {
  createMockAiOrchestrator,
  createMockDeviceBridge,
} from '../mockServices';
import { DEFAULT_PERSONAS, DEFAULT_WORLDBOOKS } from '../seedData';

describe('mock services', () => {
  it('updates telemetry and forwards commands to optional host bridge', async () => {
    const forwarded: Array<{ method: string; params: unknown }> = [];
    const bridge = createMockDeviceBridge(undefined, {
      call(method, params) {
        forwarded.push({ method, params });
      },
    });

    const afterAction = await bridge.sendAction('hop');
    expect(afterAction.lastActionLabel).toBe('指令：轻蹦跳跃');
    expect(forwarded[0]?.method).toBe('device.sendAction');

    const afterSpeed = await bridge.setSpeed(120);
    expect(afterSpeed.speed).toBe(100);

    const afterPitch = await bridge.setPitch(-60);
    expect(afterPitch.pitchAngle).toBe(-45);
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
