import type {
  ChatMessage,
  MiniAction,
  Persona,
  TelemetryState,
  WorldbookEntry,
} from '../domain/types';

export interface HostBridgeLike {
  call(
    method: string,
    params?: unknown,
    callback?: (response: unknown) => void
  ): void;
}

export interface DeviceBridge {
  connect(deviceId: string): Promise<void>;
  disconnect(): Promise<void>;
  sendAction(action: MiniAction): Promise<TelemetryState>;
  setSpeed(speed: number): Promise<TelemetryState>;
  setPitch(angle: number): Promise<TelemetryState>;
  getTelemetry(): TelemetryState;
}

export interface AiOrchestrator {
  sendPrompt(input: {
    text: string;
    persona: Persona;
    worldbook?: WorldbookEntry;
  }): Promise<ChatMessage>;
}

export interface StorageAdapter {
  getItem<T>(key: string): Promise<T | null>;
  setItem<T>(key: string, value: T): Promise<void>;
}
