import type {
  AiOrchestrator,
  DeviceBridge,
  HostBridgeLike,
} from '../contracts/services';
import type {
  ChatMessage,
  MiniAction,
  Persona,
  TelemetryState,
  WorldbookEntry,
} from '../domain/types';
import { ACTION_LABELS, INITIAL_TELEMETRY } from './seedData';

let msgSeq = 0;

function nextMsgId(): string {
  msgSeq += 1;
  return `msg-${Date.now()}-${msgSeq}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function createMockDeviceBridge(
  initial: TelemetryState = INITIAL_TELEMETRY,
  hostBridge?: HostBridgeLike
): DeviceBridge {
  let state: TelemetryState = { ...initial };

  const notifyHost = (method: string, payload: unknown): void => {
    try {
      hostBridge?.call(method, payload, () => {});
    } catch {
      // Host bridge is optional during Phase 1 mock simulation.
    }
  };

  const formatSignedDeg = (angle: number): string =>
    angle > 0 ? `+${angle}°` : `${angle}°`;

  const wrapYaw = (angle: number): number => {
    let next = angle;
    while (next > 180) next -= 360;
    while (next <= -180) next += 360;
    return next;
  };

  return {
    async connect(deviceId: string): Promise<void> {
      state = {
        ...state,
        deviceId,
        isLive: true,
        lastActionLabel: `已连接 ${deviceId}`,
      };
      notifyHost('device.connect', { deviceId });
    },

    async disconnect(): Promise<void> {
      state = {
        ...state,
        isLive: false,
        lastActionLabel: '已断开连接',
      };
      notifyHost('device.disconnect', { deviceId: state.deviceId });
    },

    async sendAction(action: MiniAction): Promise<TelemetryState> {
      const label = ACTION_LABELS[action];
      let pitchAngle = state.pitchAngle;
      let yawAngle = state.yawAngle;
      let lastActionLabel = `指令：${label}`;

      if (action === 'pitch') {
        pitchAngle = state.pitchAngle >= 24 ? -24 : state.pitchAngle + 12;
        lastActionLabel = `俯仰校准 ${formatSignedDeg(pitchAngle)}`;
      } else if (action === 'yaw') {
        yawAngle = wrapYaw(state.yawAngle + 30);
        lastActionLabel = `航向转向 ${formatSignedDeg(yawAngle)}`;
      } else if (action === 'turn_left') {
        yawAngle = wrapYaw(state.yawAngle - 15);
        lastActionLabel = `左转 ${formatSignedDeg(yawAngle)}`;
      } else if (action === 'turn_right') {
        yawAngle = wrapYaw(state.yawAngle + 15);
        lastActionLabel = `右转 ${formatSignedDeg(yawAngle)}`;
      } else if (action === 'interact') {
        lastActionLabel = '互动反馈 · 亲密度提升';
      }

      state = {
        ...state,
        pitchAngle,
        yawAngle,
        lastActionLabel,
      };
      notifyHost('device.sendAction', {
        deviceId: state.deviceId,
        action,
        label: lastActionLabel,
        speed: state.speed,
        pitchAngle: state.pitchAngle,
        yawAngle: state.yawAngle,
      });
      return { ...state };
    },

    async setSpeed(speed: number): Promise<TelemetryState> {
      const next = clamp(speed, 0, 100);
      state = {
        ...state,
        speed: next,
        lastActionLabel: `速度已调至 ${next}%`,
      };
      notifyHost('device.setSpeed', { deviceId: state.deviceId, speed: next });
      return { ...state };
    },

    async setPitch(angle: number): Promise<TelemetryState> {
      const next = clamp(angle, -45, 45);
      state = {
        ...state,
        pitchAngle: next,
        lastActionLabel: `视角倾斜 ${next > 0 ? `+${next}` : next}°`,
      };
      notifyHost('device.setPitch', {
        deviceId: state.deviceId,
        pitchAngle: next,
      });
      return { ...state };
    },

    getTelemetry(): TelemetryState {
      return { ...state };
    },
  };
}

export function createMockAiOrchestrator(): AiOrchestrator {
  return {
    async sendPrompt(input: {
      text: string;
      persona: Persona;
      worldbook?: WorldbookEntry;
    }): Promise<ChatMessage> {
      const { text, persona, worldbook } = input;
      const loreHint = worldbook ? `翻阅《${worldbook.titleZh}》后，` : '';
      let reply: string;

      if (persona.id === 'wizard') {
        reply = `${loreHint}据奥术推演，“${text}”值得先做一次奥秘或调查检定，切勿轻信微光背后的安静。`;
      } else if (persona.id === 'tinkerer') {
        reply = `${loreHint}叮当！我给 Mini-01 的舵机上了点润滑油——针对“${text}”，先扫一圈视角再动机关吧！`;
      } else {
        reply = `${loreHint}拨动一弦清音——关于“${text}”，此刻正是骰子与传说交汇的好时机，冒险者。`;
      }

      return {
        id: nextMsgId(),
        role: 'persona',
        personaId: persona.id,
        content: reply,
        timestamp: Date.now(),
      };
    },
  };
}
