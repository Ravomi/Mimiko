export type BreakpointMode = 'desktop' | 'tablet' | 'mobile';
export type MobileTab = 'view' | 'control' | 'personas' | 'worldbooks';
export type WorkspaceSection =
  | 'view'
  | 'control'
  | 'personas'
  | 'worldbooks'
  | 'device';
export type VideoFeedMode = 'artwork' | 'webcam' | 'stream';
export type HostPlatform = 'desktop' | 'web' | 'mobile';

export type SceneMoveDir = 'forward' | 'backward' | 'left' | 'right';
export type DiceRollMode = 'normal' | 'advantage' | 'disadvantage';
export type LedTheme = 'amber' | 'arcane' | 'moss';

export interface PersonaStats {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

export interface SkillCheckPreset {
  id: string;
  label: string;
  ability: string;
  modifier: number;
}

export type MiniAction =
  | 'forward'
  | 'backward'
  | 'turn_left'
  | 'turn_right'
  | 'pitch'
  | 'yaw'
  | 'hop'
  | 'voice_chat'
  | 'interact';

export interface TelemetryState {
  deviceId: string;
  cameraLabel: string;
  resolution: string;
  batteryPercent: number;
  isLive: boolean;
  speed: number;
  pitchAngle: number;
  yawAngle: number;
  lastActionLabel?: string;
}

export interface Persona {
  id: string;
  nameZh: string;
  nameEn: string;
  affinityPercent: number;
  accent: 'olive' | 'brass' | 'terracotta';
  systemPrompt: string;
  voiceStyle: string;
  classTitle?: string;
  alignment?: string;
  statBadge?: string;
  stats?: PersonaStats;
  greeting?: string;
}

export interface WorldbookEntry {
  id: string;
  titleZh: string;
  titleEn: string;
  summary: string;
  tags: string[];
  coverTone: 'parchment' | 'moss' | 'slate' | 'clay';
  regionLabel?: string;
  threatLevel?: string;
  activeHook?: string;
  keyLocations?: string[];
}

export interface DiceRollResult {
  id: string;
  formula: string;
  rolls: number[];
  modifier: number;
  value: number;
  isCriticalSuccess: boolean;
  isCriticalFail: boolean;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'persona' | 'system';
  personaId?: string;
  content: string;
  timestamp: number;
}
