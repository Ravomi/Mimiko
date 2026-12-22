import { useState } from '@lynx-js/react';
import {
  SCENE_LANDMARKS,
  SKILL_CHECK_PRESETS,
  getTerrainLabel,
} from '@mimiko/core';
import type {
  ChatMessage,
  DiceRollMode,
  DiceRollResult,
  LedTheme,
  Persona,
  PersonaStats,
  PolyhedralSides,
  SceneLandmark,
  SceneMoveDir,
  SkillCheckPreset,
  TelemetryState,
  VideoFeedMode,
  WorldbookEntry,
  WorkspaceSection,
} from '@mimiko/core';
import { sfIcons } from '../icons/sfIcons';
import { BrassSlider } from './MiniControlPanel';
import { AffinityRing, getPersonaIcon } from './PersonaPanel';
import './WorkspaceDrawer.css';

export interface WorkspaceDrawerProps {
  activeSection: WorkspaceSection;
  isMobile: boolean;
  topOffset: number;
  bottomOffset: number;
  telemetry: TelemetryState;
  feedMode: VideoFeedMode;
  gridPos: { col: number; row: number };
  personas: Persona[];
  activePersonaId: string;
  worldbooks: WorldbookEntry[];
  activeWorldbookId: string;
  diceHistory: DiceRollResult[];
  commandLogs: string[];
  rollMode?: DiceRollMode;
  diceModifier?: number;
  ledTheme?: LedTheme;
  chatHistory?: ChatMessage[];
  onClose: () => void;
  onSelectSection?: (section: WorkspaceSection) => void;
  onRollDie: (sides: PolyhedralSides) => void;
  onChangeRollMode?: (mode: DiceRollMode) => void;
  onChangeDiceModifier?: (mod: number) => void;
  onRollSkillCheck?: (preset: SkillCheckPreset) => void;
  onMoveToGrid: (col: number, row: number) => void;
  onMoveScene?: (dir: SceneMoveDir) => void;
  onWalkToLandmark?: (id: SceneLandmark['id']) => void;
  onChangeSpeed: (speed: number) => void;
  onChangePitch: (angle: number) => void;
  onResetCamera: () => void;
  onSelectPersona: (id: string) => void;
  onUpdatePersonaVoice: (id: string, voiceStyle: string) => void;
  onUpdatePersonaPrompt: (id: string, prompt: string) => void;
  onAddPersonaPreset: () => void;
  onBoostAffinity: () => void;
  onSelectWorldbook: (id: string) => void;
  onAddWorldbookEntry: (titleZh: string, summary: string) => void;
  onToggleLive: () => void;
  onSelectFeedMode: (mode: VideoFeedMode) => void;
  onSelectLedTheme?: (theme: LedTheme) => void;
  onSubmitPrompt?: (text: string) => void;
}

const DICE_TYPES: PolyhedralSides[] = [4, 6, 8, 10, 12, 20];
const ROLL_MODES: Array<{ id: DiceRollMode; label: string }> = [
  { id: 'normal', label: '标准 1d20' },
  { id: 'advantage', label: '优势 Adv' },
  { id: 'disadvantage', label: '劣势 Dis' },
];
const MODIFIER_STEPS = [-1, 0, 2, 4, 6];
const GRID_COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const GRID_ROWS = [2, 3, 4, 5, 6, 7];
const SPEED_STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const PITCH_STEPS = [-40, -30, -20, -10, 0, 10, 20, 30, 40];

const LANDMARK_BADGE_MAP: Record<string, string> = {
  B4: '井',
  E2: '塔',
  G5: '骰',
  D5: '中',
};

const LANDMARK_GRID_COORDS: Record<
  SceneLandmark['id'],
  { col: number; row: number }
> = {
  well: { col: 1, row: 4 },
  tower: { col: 4, row: 2 },
  dice: { col: 6, row: 5 },
};

const POSTURE_PRESETS: Array<{
  id: string;
  label: string;
  speed: number;
  pitch: number;
}> = [
  { id: 'cruise', label: '标准巡航', speed: 62, pitch: 12 },
  { id: 'stealth', label: '低姿潜行', speed: 30, pitch: -10 },
  { id: 'lookout', label: '高台仰视', speed: 40, pitch: 30 },
  { id: 'sprint', label: '全速冲刺', speed: 90, pitch: 0 },
];

const VOICE_PRESETS = [
  '酒馆吟游男中音',
  '学院派施法老者',
  '欢快侏儒技师',
  '威严圣武士',
];

const ABILITY_META: Array<{
  key: keyof PersonaStats;
  code: string;
  zh: string;
}> = [
  { key: 'str', code: 'STR', zh: '力量' },
  { key: 'dex', code: 'DEX', zh: '敏捷' },
  { key: 'con', code: 'CON', zh: '体质' },
  { key: 'int', code: 'INT', zh: '智力' },
  { key: 'wis', code: 'WIS', zh: '感知' },
  { key: 'cha', code: 'CHA', zh: '魅力' },
];

const DEFAULT_STATS: PersonaStats = {
  str: 10,
  dex: 10,
  con: 10,
  int: 10,
  wis: 10,
  cha: 10,
};

const AUDITION_PROMPTS: Array<{ id: string; label: string; prompt: string }> = [
  {
    id: 'greet',
    label: '打招呼开场',
    prompt: '请以当前角色身份向冒险者打个招呼，并描绘一下此刻庭院的气氛。',
  },
  {
    id: 'brief',
    label: '战局简报',
    prompt: '请简报当前庭院的战术态势、可见地标与下一步调查建议。',
  },
  {
    id: 'inspire',
    label: '吟诵鼓舞',
    prompt: '请为即将掷骰检定的小队献上一句符合你性格的鼓舞或提醒。',
  },
];

const BOOK_FILTERS = ['全部', '地理', '城市', '地下城', '核心设定'];

const COVER_TONE_COLORS: Record<WorldbookEntry['coverTone'], string> = {
  parchment: '#d6be8a',
  moss: '#758b5c',
  slate: '#6f8496',
  clay: '#b86852',
};

const LED_THEMES: Array<{
  id: LedTheme;
  label: string;
  sub: string;
  swatch: string;
  glow: string;
}> = [
  {
    id: 'amber',
    label: '琥珀营火',
    sub: 'AMBER 2400K',
    swatch: '#d99a3e',
    glow: '0px 0px 8px rgba(217, 154, 62, 0.72)',
  },
  {
    id: 'arcane',
    label: '奥术幽蓝',
    sub: 'ARCANE 460NM',
    swatch: '#5fa4e6',
    glow: '0px 0px 8px rgba(95, 164, 230, 0.72)',
  },
  {
    id: 'moss',
    label: '苔林翠绿',
    sub: 'MOSS 530NM',
    swatch: '#72a85f',
    glow: '0px 0px 8px rgba(114, 168, 95, 0.72)',
  },
];

const FEED_LABELS: Record<VideoFeedMode, string> = {
  artwork: '主观棋盘仿真',
  webcam: '本地摄像头',
  stream: 'WebRTC 硬件流',
};

const STUDIO_TABS: Array<{
  id: Exclude<WorkspaceSection, 'view'>;
  label: string;
  icon: string;
}> = [
  { id: 'control', label: '战术与骰子', icon: sfIcons.navCtrl },
  { id: 'personas', label: '角色声纹', icon: sfIcons.navPersona },
  { id: 'worldbooks', label: '世界书库', icon: sfIcons.navWorldbook },
  { id: 'device', label: '硬件诊断', icon: sfIcons.navDevice },
];

const SECTION_META: Record<
  Exclude<WorkspaceSection, 'view'>,
  { title: string; subtitle: string; icon: string }
> = {
  control: {
    title: '战术控制与多面骰工坊',
    subtitle: 'TACTICAL CONTROL & POLYHEDRAL DICE',
    icon: sfIcons.navCtrl,
  },
  personas: {
    title: '角色卡与声纹工坊',
    subtitle: 'PERSONA & VOICE STUDIO',
    icon: sfIcons.navPersona,
  },
  worldbooks: {
    title: '战役世界书典籍库',
    subtitle: 'CAMPAIGN WORLDBOOK GRIMOIRE',
    icon: sfIcons.navWorldbook,
  },
  device: {
    title: 'Mini-01 硬件与连接诊断',
    subtitle: 'HARDWARE TELEMETRY & SENSOR DECK',
    icon: sfIcons.navDevice,
  },
};

function formatSigned(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`;
}

function formatAbilityMod(score: number): string {
  return formatSigned(Math.floor((score - 10) / 2));
}

function chunkItems<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

export function WorkspaceDrawer({
  activeSection,
  isMobile,
  topOffset,
  bottomOffset,
  telemetry,
  feedMode,
  gridPos,
  personas,
  activePersonaId,
  worldbooks,
  activeWorldbookId,
  diceHistory,
  commandLogs,
  rollMode,
  diceModifier,
  ledTheme,
  chatHistory = [],
  onClose,
  onSelectSection,
  onRollDie,
  onChangeRollMode,
  onChangeDiceModifier,
  onRollSkillCheck,
  onMoveToGrid,
  onMoveScene,
  onWalkToLandmark,
  onChangeSpeed,
  onChangePitch,
  onResetCamera,
  onSelectPersona,
  onUpdatePersonaVoice,
  onUpdatePersonaPrompt,
  onAddPersonaPreset,
  onBoostAffinity,
  onSelectWorldbook,
  onAddWorldbookEntry,
  onToggleLive,
  onSelectFeedMode,
  onSelectLedTheme,
  onSubmitPrompt,
}: WorkspaceDrawerProps) {
  const isOpen = activeSection !== 'view';
  const meta =
    activeSection === 'view' ? SECTION_META.control : SECTION_META[activeSection];

  const [bookFilter, setBookFilter] = useState<string>('全部');
  const [newLoreTitle, setNewLoreTitle] = useState<string>('');
  const [newLoreSummary, setNewLoreSummary] = useState<string>('');
  const [promptDraft, setPromptDraft] = useState<string>('');
  const [localRollMode, setLocalRollMode] = useState<DiceRollMode>('normal');
  const [localDiceModifier, setLocalDiceModifier] = useState<number>(0);
  const [localLedTheme, setLocalLedTheme] = useState<LedTheme>('amber');
  const [calibNotice, setCalibNotice] = useState<string>('');

  const activeRollMode = rollMode ?? localRollMode;
  const activeDiceModifier = diceModifier ?? localDiceModifier;
  const activeLedTheme = ledTheme ?? localLedTheme;

  const activePersona =
    personas.find((p) => p.id === activePersonaId) || personas[0];
  const activeWorldbook =
    worldbooks.find((w) => w.id === activeWorldbookId) || worldbooks[0];

  const filteredBooks =
    bookFilter === '全部'
      ? worldbooks
      : worldbooks.filter((w) => w.tags.some((t) => t.includes(bookFilter)));

  const pitchPercent = ((telemetry.pitchAngle + 40) / 80) * 100;
  const gridCoord = `${GRID_COLS[gridPos.col] || 'D'}${gridPos.row}`;
  const terrainLabel = getTerrainLabel(gridCoord);

  const activeModPart =
    activeDiceModifier !== 0 ? formatSigned(activeDiceModifier) : '';
  const activeD20Formula =
    activeRollMode === 'advantage'
      ? `2D20KH1${activeModPart}`
      : activeRollMode === 'disadvantage'
        ? `2D20KL1${activeModPart}`
        : `1D20${activeModPart}`;

  const skillRows = chunkItems(SKILL_CHECK_PRESETS, isMobile ? 2 : 3);
  const travelRows = chunkItems(SCENE_LANDMARKS, isMobile ? 1 : 3);
  const postureRows = chunkItems(POSTURE_PRESETS, isMobile ? 2 : 4);
  const abilityRows = chunkItems(ABILITY_META, isMobile ? 3 : 6);
  const ledRows = chunkItems(LED_THEMES, isMobile ? 1 : 3);

  const personaStats = activePersona?.stats ?? DEFAULT_STATS;
  const recentChats = chatHistory.slice(-6);

  const handleSelectRollMode = (mode: DiceRollMode) => {
    setLocalRollMode(mode);
    onChangeRollMode?.(mode);
  };

  const handleSelectModifier = (mod: number) => {
    setLocalDiceModifier(mod);
    onChangeDiceModifier?.(mod);
  };

  const handleSelectLed = (theme: LedTheme) => {
    setLocalLedTheme(theme);
    onSelectLedTheme?.(theme);
  };

  const handleStepDirection = (dir: SceneMoveDir) => {
    if (onMoveScene) {
      onMoveScene(dir);
      return;
    }
    const nextCol =
      dir === 'left'
        ? Math.max(0, gridPos.col - 1)
        : dir === 'right'
          ? Math.min(GRID_COLS.length - 1, gridPos.col + 1)
          : gridPos.col;
    const nextRow =
      dir === 'forward'
        ? Math.max(2, gridPos.row - 1)
        : dir === 'backward'
          ? Math.min(7, gridPos.row + 1)
          : gridPos.row;
    onMoveToGrid(nextCol, nextRow);
  };

  const handleLandmarkTravel = (id: SceneLandmark['id']) => {
    if (onWalkToLandmark) {
      onWalkToLandmark(id);
      return;
    }
    const coord = LANDMARK_GRID_COORDS[id];
    onMoveToGrid(coord.col, coord.row);
  };

  const sheetStyle = isMobile
    ? {
        left: '10px',
        right: '10px',
        top: `${topOffset.toFixed(0)}px`,
        bottom: `${bottomOffset.toFixed(0)}px`,
        opacity: isOpen ? 1 : 0,
        transform: isOpen
          ? 'translateY(0px) scale(1)'
          : 'translateY(10px) scale(0.97)',
        pointerEvents: (isOpen ? 'auto' : 'none') as 'auto' | 'none',
      }
    : {
        left: '74px',
        right: '16px',
        top: '16px',
        bottom: '16px',
        opacity: isOpen ? 1 : 0,
        transform: isOpen
          ? 'translateY(0px) scale(1)'
          : 'translateY(12px) scale(0.97)',
        pointerEvents: (isOpen ? 'auto' : 'none') as 'auto' | 'none',
      };

  const sensorTiles = [
    {
      label: 'BATTERY',
      value: `${telemetry.batteryPercent}%`,
      sub: telemetry.batteryPercent >= 30 ? '供电充沛 · 锂电正常' : '电量偏低 · 建议补能',
      isBattery: true,
    },
    {
      label: 'BLE/WIFI LINK',
      value: telemetry.isLive ? '-42dBm · 14ms' : 'STANDBY · --',
      sub: telemetry.isLive ? '双频链路稳定' : '等待唤醒连接',
      isBattery: false,
    },
    {
      label: 'HUB MOTORS',
      value: '24°C · 正常',
      sub: `速度限幅 ${telemetry.speed}%`,
      isBattery: false,
    },
    {
      label: 'CHEST GIMBAL',
      value: `${formatSigned(telemetry.pitchAngle)}° / ${formatSigned(telemetry.yawAngle)}°`,
      sub: 'PITCH / YAW',
      isBattery: false,
    },
    {
      label: 'OPTICAL GRID',
      value: gridCoord,
      sub: terrainLabel,
      isBattery: false,
    },
    {
      label: 'VIDEO PIPELINE',
      value: `${telemetry.resolution}@30`,
      sub: FEED_LABELS[feedMode],
      isBattery: false,
    },
  ];
  const sensorRows = chunkItems(sensorTiles, isMobile ? 2 : 3);

  return (
    <view
      className="mmk-drawer-overlay"
      style={{
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? 'auto' : 'none',
      }}
    >
      {/* Dim scrim behind Wide drawer */}
      {!isMobile ? (
        <view className="mmk-drawer-scrim" bindtap={onClose} />
      ) : null}

      <view
        className="mmk-drawer-sheet"
        data-testid="workspace-drawer"
        style={sheetStyle}
      >
        <view className="mmk-drawer-head">
          <view className="mmk-drawer-head-left">
            <view className="mmk-drawer-head-badge">
              <image
                className="mmk-sf-icon-sm"
                src={meta.icon}
                mode="aspectFit"
              />
            </view>
            <view className="mmk-drawer-title-col">
              <text className="mmk-drawer-title">{meta.title}</text>
              <text className="mmk-drawer-sub">{meta.subtitle}</text>
            </view>
          </view>

          <view
            className="mmk-drawer-close-btn"
            data-testid="drawer-close"
            bindtap={onClose}
          >
            <text className="mmk-drawer-close-text">返回主视角</text>
            <image
              className="mmk-sf-icon-close"
              src={sfIcons.close}
              mode="aspectFit"
            />
          </view>
        </view>

        {/* In-Drawer Studio Tab Switcher Bar */}
        <view className="mmk-wb-tab-bar">
          {STUDIO_TABS.map((tab, idx) => {
            const isTabActive = activeSection === tab.id;
            const isLast = idx === STUDIO_TABS.length - 1;
            return (
              <view
                key={tab.id}
                data-testid={`studio-tab-${tab.id}`}
                className={[
                  'mmk-wb-tab',
                  isTabActive ? 'mmk-wb-tab-active' : '',
                  isLast ? 'mmk-wb-tab-last' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                bindtap={() => onSelectSection?.(tab.id)}
              >
                <image
                  className={
                    isTabActive
                      ? 'mmk-wb-tab-icon mmk-wb-tab-icon-active'
                      : 'mmk-wb-tab-icon'
                  }
                  src={tab.icon}
                  mode="aspectFit"
                />
                <text
                  className={
                    isTabActive
                      ? 'mmk-wb-tab-text mmk-wb-tab-text-active'
                      : 'mmk-wb-tab-text'
                  }
                >
                  {tab.label}
                </text>
              </view>
            );
          })}
        </view>

        <scroll-view scroll-y className="mmk-drawer-scroll">
          {activeSection === 'control' ? (
            <view className="mmk-drawer-body">
              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <text className="mmk-studio-title">多面骰检定台</text>
                  <view className="mmk-wb-formula-pill">
                    <text className="mmk-wb-formula-text">{activeD20Formula}</text>
                  </view>
                </view>

                {/* Roll Mode Selector */}
                <view className="mmk-wb-mode-bar">
                  {ROLL_MODES.map((m, idx) => {
                    const isModeActive = activeRollMode === m.id;
                    const modeActiveCls =
                      m.id === 'advantage'
                        ? 'mmk-wb-mode-advantage'
                        : m.id === 'disadvantage'
                          ? 'mmk-wb-mode-disadvantage'
                          : 'mmk-wb-mode-normal';
                    return (
                      <view
                        key={m.id}
                        data-testid={`roll-mode-${m.id}`}
                        className={[
                          'mmk-wb-mode-btn',
                          isModeActive ? modeActiveCls : '',
                          idx === ROLL_MODES.length - 1
                            ? 'mmk-wb-mode-btn-last'
                            : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        bindtap={() => handleSelectRollMode(m.id)}
                      >
                        <text
                          className={
                            isModeActive
                              ? 'mmk-wb-mode-text mmk-wb-mode-text-active'
                              : 'mmk-wb-mode-text'
                          }
                        >
                          {m.label}
                        </text>
                      </view>
                    );
                  })}
                </view>

                {/* Modifier Chips */}
                <view className="mmk-wb-mod-row">
                  <text className="mmk-wb-sublabel">修正值</text>
                  {MODIFIER_STEPS.map((mod) => {
                    const isActiveMod = activeDiceModifier === mod;
                    return (
                      <view
                        key={`mod-${mod}`}
                        data-testid={`dice-mod-${mod}`}
                        className={
                          isActiveMod
                            ? 'mmk-wb-mod-chip mmk-wb-mod-chip-active'
                            : 'mmk-wb-mod-chip'
                        }
                        bindtap={() => handleSelectModifier(mod)}
                      >
                        <text
                          className={
                            isActiveMod
                              ? 'mmk-wb-mod-text mmk-wb-mod-text-active'
                              : 'mmk-wb-mod-text'
                          }
                        >
                          {formatSigned(mod)}
                        </text>
                      </view>
                    );
                  })}
                </view>

                {/* Polyhedral Dice Row */}
                <view className="mmk-dice-row">
                  {DICE_TYPES.map((sides) => (
                    <view
                      key={`die-${sides}`}
                      data-testid={`roll-d${sides}`}
                      className="mmk-dice-chip"
                      bindtap={() => onRollDie(sides)}
                    >
                      <image
                        className="mmk-sf-icon-btn"
                        src={sfIcons.dice}
                        mode="aspectFit"
                      />
                      <text className="mmk-dice-chip-text">{`D${sides}`}</text>
                    </view>
                  ))}
                </view>

                <view className="mmk-wb-section-divider" />

                {/* 6 D&D Skill Quick-Check Chips */}
                <view className="mmk-studio-head">
                  <text className="mmk-wb-sublabel">常用技能快检</text>
                  <text className="mmk-editorial-micro">SKILL CHECKS</text>
                </view>
                <view className="mmk-wb-skill-grid">
                  {skillRows.map((row, rIdx) => (
                    <view
                      key={`skill-row-${rIdx}`}
                      className={
                        rIdx === skillRows.length - 1
                          ? 'mmk-wb-row-stretch mmk-wb-row-stretch-last'
                          : 'mmk-wb-row-stretch'
                      }
                    >
                      {row.map((preset, cIdx) => (
                        <view
                          key={preset.id}
                          data-testid={`skill-${preset.id}`}
                          className={
                            cIdx === row.length - 1
                              ? 'mmk-wb-skill-chip mmk-wb-skill-chip-last'
                              : 'mmk-wb-skill-chip'
                          }
                          bindtap={() => onRollSkillCheck?.(preset)}
                        >
                          <view className="mmk-wb-skill-left">
                            <text className="mmk-wb-skill-label">
                              {preset.label}
                            </text>
                            <text className="mmk-wb-skill-ability">
                              {preset.ability}
                            </text>
                          </view>
                          <text className="mmk-wb-skill-mod">
                            {formatSigned(preset.modifier)}
                          </text>
                        </view>
                      ))}
                    </view>
                  ))}
                </view>

                <view className="mmk-wb-section-divider" />

                {/* Roll History with raw multi-die breakdown */}
                {diceHistory.length > 0 ? (
                  <view className="mmk-history-row">
                    {diceHistory.slice(0, 8).map((item) => {
                      const breakdown =
                        item.rolls.length > 1
                          ? `[${item.rolls.join(', ')}]`
                          : item.modifier !== 0 && item.rolls.length === 1
                            ? `[${item.rolls[0]}]${formatSigned(item.modifier)}`
                            : '';
                      return (
                        <view
                          key={item.id}
                          className={[
                            'mmk-history-pill',
                            item.isCriticalSuccess
                              ? 'mmk-wb-history-crit-ok'
                              : '',
                            item.isCriticalFail
                              ? 'mmk-wb-history-crit-fail'
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        >
                          <view className="mmk-wb-history-pill-inner">
                            <text className="mmk-history-text">
                              {`${item.formula.toUpperCase()} · ${item.value}`}
                            </text>
                            {breakdown ? (
                              <text className="mmk-wb-history-rolls">
                                {breakdown}
                              </text>
                            ) : null}
                          </view>
                        </view>
                      );
                    })}
                  </view>
                ) : (
                  <text className="mmk-studio-muted">
                    轻点任意多面骰或技能快检，结果将以黄铜徽章浮层呈现于主视口。
                  </text>
                )}
              </view>

              {/* Upgraded Courtyard Tactical Map A2–H7 */}
              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <view className="mmk-wb-row">
                    <text className="mmk-studio-title">
                      {`战术格位 mini-map · 当前 ${gridCoord}`}
                    </text>
                    <view
                      className="mmk-wb-badge-brass"
                      style={{ marginLeft: '8px' }}
                    >
                      <text className="mmk-wb-badge-brass-text">
                        {terrainLabel}
                      </text>
                    </view>
                  </view>
                  <view className="mmk-mini-pill-btn" bindtap={onResetCamera}>
                    <text className="mmk-mini-pill-text">归中 D5</text>
                  </view>
                </view>

                <view className="mmk-tactical-grid">
                  {GRID_ROWS.map((row) => (
                    <view key={`row-${row}`} className="mmk-tactical-row">
                      {GRID_COLS.map((colLabel, colIdx) => {
                        const coord = `${colLabel}${row}`;
                        const isHere =
                          gridPos.col === colIdx && gridPos.row === row;
                        const landmarkBadge = LANDMARK_BADGE_MAP[coord];
                        const isCenter = coord === 'D5';
                        const isLastCol = colIdx === GRID_COLS.length - 1;
                        return (
                          <view
                            key={coord}
                            data-testid={`grid-${coord}`}
                            className={[
                              'mmk-grid-cell',
                              landmarkBadge && !isCenter
                                ? 'mmk-wb-grid-cell-landmark'
                                : '',
                              isCenter ? 'mmk-wb-grid-cell-center' : '',
                              isHere ? 'mmk-grid-cell-active' : '',
                              isLastCol ? 'mmk-wb-grid-cell-last' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                            bindtap={() => onMoveToGrid(colIdx, row)}
                          >
                            <view className="mmk-wb-grid-cell-inner">
                              <text className="mmk-grid-cell-text">{coord}</text>
                              {landmarkBadge ? (
                                <view
                                  className={
                                    isHere
                                      ? 'mmk-wb-grid-badge mmk-wb-grid-badge-active'
                                      : 'mmk-wb-grid-badge'
                                  }
                                >
                                  <text
                                    className={
                                      isHere
                                        ? 'mmk-wb-grid-badge-text mmk-wb-grid-badge-text-active'
                                        : 'mmk-wb-grid-badge-text'
                                    }
                                  >
                                    {landmarkBadge}
                                  </text>
                                </view>
                              ) : null}
                            </view>
                          </view>
                        );
                      })}
                    </view>
                  ))}
                </view>

                <view className="mmk-wb-grid-legend">
                  <view className="mmk-wb-row">
                    <view className="mmk-wb-legend-item">
                      <view
                        className="mmk-wb-legend-dot"
                        style={{ backgroundColor: '#4b583b' }}
                      />
                      <text className="mmk-wb-legend-text">当前位置</text>
                    </view>
                    <view className="mmk-wb-legend-item">
                      <view
                        className="mmk-wb-legend-dot"
                        style={{ backgroundColor: '#c8a35a' }}
                      />
                      <text className="mmk-wb-legend-text">
                        地标（井/塔/骰）
                      </text>
                    </view>
                  </view>
                  <text className="mmk-wb-legend-text">范围 A2–H7</text>
                </view>

                {/* Landmark Fast-Travel Buttons */}
                {travelRows.map((row, rIdx) => (
                  <view
                    key={`travel-row-${rIdx}`}
                    className={
                      rIdx === travelRows.length - 1
                        ? 'mmk-wb-row-stretch mmk-wb-row-stretch-last'
                        : 'mmk-wb-row-stretch'
                    }
                  >
                    {row.map((lm, cIdx) => {
                      const isAtLandmark = gridCoord === lm.gridLabel;
                      return (
                        <view
                          key={lm.id}
                          data-testid={`fast-travel-${lm.id}`}
                          className={[
                            'mmk-wb-travel-btn',
                            isAtLandmark ? 'mmk-wb-travel-btn-active' : '',
                            cIdx === row.length - 1
                              ? 'mmk-wb-travel-btn-last'
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          bindtap={() => handleLandmarkTravel(lm.id)}
                        >
                          <text className="mmk-wb-travel-text">
                            {`前往${lm.label}`}
                          </text>
                          <text className="mmk-wb-travel-coord">
                            {lm.gridLabel}
                          </text>
                        </view>
                      );
                    })}
                  </view>
                ))}

                {/* Directional Step Buttons */}
                <view className="mmk-wb-step-bar">
                  {(
                    [
                      { dir: 'forward', label: '前', icon: sfIcons.up },
                      { dir: 'backward', label: '后', icon: sfIcons.down },
                      { dir: 'left', label: '左', icon: sfIcons.left },
                      { dir: 'right', label: '右', icon: sfIcons.right },
                    ] as Array<{
                      dir: SceneMoveDir;
                      label: string;
                      icon: string;
                    }>
                  ).map((step) => (
                    <view
                      key={step.dir}
                      data-testid={`drawer-step-${step.dir}`}
                      className="mmk-wb-step-btn"
                      bindtap={() => handleStepDirection(step.dir)}
                    >
                      <image
                        className="mmk-wb-step-icon"
                        src={step.icon}
                        mode="aspectFit"
                      />
                      <text className="mmk-wb-step-text">{step.label}</text>
                    </view>
                  ))}
                  <view
                    className="mmk-wb-step-btn mmk-wb-step-btn-reset mmk-wb-step-btn-last"
                    bindtap={onResetCamera}
                  >
                    <text className="mmk-wb-step-text">归中 D5</text>
                  </view>
                </view>
              </view>

              {/* Chassis & Gimbal Posture Presets + Sliders */}
              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <text className="mmk-studio-title">三轴精密校准</text>
                  <text className="mmk-editorial-micro">
                    CHASSIS & GIMBAL POSTURE
                  </text>
                </view>

                {postureRows.map((row, rIdx) => (
                  <view
                    key={`posture-row-${rIdx}`}
                    className="mmk-wb-row-stretch"
                  >
                    {row.map((preset, cIdx) => {
                      const isPresetActive =
                        telemetry.speed === preset.speed &&
                        telemetry.pitchAngle === preset.pitch;
                      return (
                        <view
                          key={preset.id}
                          data-testid={`posture-${preset.id}`}
                          className={[
                            'mmk-wb-posture-btn',
                            isPresetActive ? 'mmk-wb-posture-btn-active' : '',
                            cIdx === row.length - 1
                              ? 'mmk-wb-posture-btn-last'
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          bindtap={() => {
                            onChangeSpeed(preset.speed);
                            onChangePitch(preset.pitch);
                          }}
                        >
                          <text className="mmk-wb-posture-title">
                            {preset.label}
                          </text>
                          <text className="mmk-wb-posture-meta">
                            {`SPD ${preset.speed}% · ${formatSigned(preset.pitch)}°`}
                          </text>
                        </view>
                      );
                    })}
                  </view>
                ))}

                <view className="mmk-calib-row" style={{ marginTop: '6px' }}>
                  <text className="mmk-calib-label">{`底盘速度 ${telemetry.speed}%`}</text>
                  <BrassSlider
                    valuePercent={telemetry.speed}
                    steps={SPEED_STEPS}
                    onSelectStep={onChangeSpeed}
                  />
                </view>
                <view className="mmk-calib-row">
                  <text className="mmk-calib-label">{`胸前俯仰 ${telemetry.pitchAngle}°`}</text>
                  <BrassSlider
                    valuePercent={pitchPercent}
                    steps={PITCH_STEPS}
                    onSelectStep={onChangePitch}
                  />
                </view>
              </view>
            </view>
          ) : null}

          {activeSection === 'personas' && activePersona ? (
            <view className="mmk-drawer-body">
              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <text className="mmk-studio-title">全部角色预设</text>
                  <view
                    className="mmk-add-btn"
                    data-testid="persona-add-preset"
                    bindtap={onAddPersonaPreset}
                  >
                    <image
                      className="mmk-sf-icon-xs"
                      src={sfIcons.plus}
                      mode="aspectFit"
                    />
                    <text className="mmk-add-btn-text">新建角色预设</text>
                  </view>
                </view>

                <view className="mmk-studio-list">
                  {personas.map((persona, idx) => {
                    const isActive = persona.id === activePersonaId;
                    return (
                      <view
                        key={persona.id}
                        className={
                          isActive
                            ? 'mmk-studio-persona-item mmk-persona-card-active'
                            : 'mmk-studio-persona-item'
                        }
                        bindtap={() => onSelectPersona(persona.id)}
                      >
                        <view className="mmk-persona-emblem">
                          <image
                            className="mmk-sf-icon-sm"
                            src={getPersonaIcon(persona.id)}
                            mode="aspectFit"
                          />
                        </view>
                        <view className="mmk-persona-info">
                          <text className="mmk-persona-ch-idx">{`CH.0${idx + 1}`}</text>
                          <text className="mmk-studio-item-title">
                            {persona.nameZh}
                          </text>
                          <text className="mmk-studio-item-sub">
                            {persona.nameEn}
                          </text>
                          {persona.classTitle || persona.alignment ? (
                            <view className="mmk-wb-persona-badges">
                              {persona.classTitle ? (
                                <view className="mmk-wb-badge-olive">
                                  <text className="mmk-wb-badge-olive-text">
                                    {persona.classTitle}
                                  </text>
                                </view>
                              ) : null}
                              {persona.alignment ? (
                                <view className="mmk-wb-badge-subtle">
                                  <text className="mmk-wb-badge-subtle-text">
                                    {persona.alignment}
                                  </text>
                                </view>
                              ) : null}
                            </view>
                          ) : null}
                        </view>
                        <AffinityRing
                          percent={persona.affinityPercent}
                          size={36}
                          fontSize="9.5px"
                        />
                      </view>
                    );
                  })}
                </view>
              </view>

              {/* D&D 5e Six-Ability Score Matrix */}
              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <view className="mmk-wb-row">
                    <text className="mmk-studio-title">
                      {`${activePersona.nameZh} · 六维属性`}
                    </text>
                    {activePersona.classTitle ? (
                      <view
                        className="mmk-wb-badge-olive"
                        style={{ marginLeft: '8px' }}
                      >
                        <text className="mmk-wb-badge-olive-text">
                          {activePersona.classTitle}
                        </text>
                      </view>
                    ) : null}
                    {activePersona.alignment ? (
                      <view className="mmk-wb-badge-subtle">
                        <text className="mmk-wb-badge-subtle-text">
                          {activePersona.alignment}
                        </text>
                      </view>
                    ) : null}
                  </view>
                  <text className="mmk-editorial-micro">5E ABILITY SCORES</text>
                </view>

                {abilityRows.map((row, rIdx) => (
                  <view
                    key={`ability-row-${rIdx}`}
                    className={
                      rIdx === abilityRows.length - 1
                        ? 'mmk-wb-row-stretch mmk-wb-row-stretch-last'
                        : 'mmk-wb-row-stretch'
                    }
                  >
                    {row.map((ab, cIdx) => {
                      const rawScore = personaStats[ab.key];
                      const isPrimary = rawScore >= 16;
                      return (
                        <view
                          key={ab.key}
                          className={[
                            'mmk-wb-ability-tile',
                            isPrimary ? 'mmk-wb-ability-tile-high' : '',
                            cIdx === row.length - 1
                              ? 'mmk-wb-ability-tile-last'
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        >
                          <text className="mmk-wb-ability-key">{ab.code}</text>
                          <text className="mmk-wb-ability-zh">{ab.zh}</text>
                          <text className="mmk-wb-ability-score">
                            {`${rawScore}`}
                          </text>
                          <view
                            className={
                              isPrimary
                                ? 'mmk-wb-ability-mod-pill mmk-wb-ability-mod-pill-high'
                                : 'mmk-wb-ability-mod-pill'
                            }
                          >
                            <text className="mmk-wb-ability-mod-text">
                              {formatAbilityMod(rawScore)}
                            </text>
                          </view>
                        </view>
                      );
                    })}
                  </view>
                ))}
              </view>

              {/* Voice Style & System Prompt */}
              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <text className="mmk-studio-title">
                    {`音色风格：${activePersona.voiceStyle}`}
                  </text>
                  <view className="mmk-mini-pill-btn" bindtap={onBoostAffinity}>
                    <text className="mmk-mini-pill-text">+2% 契合度</text>
                  </view>
                </view>
                <view className="mmk-filter-row">
                  {VOICE_PRESETS.map((preset) => (
                    <view
                      key={preset}
                      className={
                        activePersona.voiceStyle === preset
                          ? 'mmk-filter-chip mmk-filter-chip-active'
                          : 'mmk-filter-chip'
                      }
                      bindtap={() =>
                        onUpdatePersonaVoice(activePersona.id, preset)
                      }
                    >
                      <text className="mmk-filter-chip-text">{preset}</text>
                    </view>
                  ))}
                </view>
                <text className="mmk-studio-prompt-text">
                  {activePersona.systemPrompt}
                </text>
                <view className="mmk-inline-form">
                  <input
                    className="mmk-studio-input"
                    placeholder="自定义角色提示词设定..."
                    placeholder-color="rgba(232,222,200,0.45)"
                    bindinput={(e: { detail?: { value?: string } }) =>
                      setPromptDraft(e?.detail?.value ?? '')
                    }
                  />
                  <view
                    className="mmk-mini-pill-btn"
                    bindtap={() => {
                      const trimmed = promptDraft.trim();
                      if (trimmed) {
                        onUpdatePersonaPrompt(activePersona.id, trimmed);
                        setPromptDraft('');
                      }
                    }}
                  >
                    <text className="mmk-mini-pill-text">更新设定</text>
                  </view>
                </view>
              </view>

              {/* Roleplay Dialogue Feed & Quick Audition Chips */}
              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <text className="mmk-studio-title">声纹试演与对话记录</text>
                  <text className="mmk-editorial-micro">
                    AUDITION & DIALOGUE
                  </text>
                </view>

                <view className="mmk-wb-row-stretch">
                  {AUDITION_PROMPTS.map((item, idx) => (
                    <view
                      key={item.id}
                      data-testid={`audition-${item.id}`}
                      className={
                        idx === AUDITION_PROMPTS.length - 1
                          ? 'mmk-wb-audition-btn mmk-wb-audition-btn-last'
                          : 'mmk-wb-audition-btn'
                      }
                      bindtap={() => onSubmitPrompt?.(item.prompt)}
                    >
                      <text className="mmk-wb-audition-text">{item.label}</text>
                    </view>
                  ))}
                </view>

                <view className="mmk-wb-chat-feed">
                  {recentChats.length > 0 ? (
                    recentChats.map((msg, idx) => {
                      const senderPersona = msg.personaId
                        ? personas.find((p) => p.id === msg.personaId)
                        : undefined;
                      const roleLabel =
                        msg.role === 'user'
                          ? '冒险者'
                          : msg.role === 'system'
                            ? '系统播报'
                            : `${senderPersona?.nameZh || activePersona.nameZh} · 声纹`;
                      return (
                        <view
                          key={msg.id}
                          className={[
                            'mmk-wb-chat-item',
                            msg.role === 'user' ? 'mmk-wb-chat-item-user' : '',
                            msg.role === 'system'
                              ? 'mmk-wb-chat-item-system'
                              : '',
                            idx === recentChats.length - 1
                              ? 'mmk-wb-chat-item-last'
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        >
                          <text
                            className={[
                              'mmk-wb-chat-role',
                              msg.role === 'user'
                                ? 'mmk-wb-chat-role-user'
                                : '',
                              msg.role === 'system'
                                ? 'mmk-wb-chat-role-system'
                                : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            {roleLabel}
                          </text>
                          <text className="mmk-wb-chat-text">{msg.content}</text>
                        </view>
                      );
                    })
                  ) : (
                    <view className="mmk-wb-chat-item mmk-wb-chat-item-last">
                      <text className="mmk-wb-chat-role">
                        {`${activePersona.nameZh} · 声纹`}
                      </text>
                      <text className="mmk-wb-chat-text">
                        {activePersona.greeting ||
                          '轻点上方试演快捷按钮，即可聆听当前角色声纹回应。'}
                      </text>
                    </view>
                  )}
                </view>
              </view>
            </view>
          ) : null}

          {activeSection === 'worldbooks' && activeWorldbook ? (
            <view className="mmk-drawer-body">
              {/* Active Lore Dossier Card */}
              <view className="mmk-wb-dossier-card">
                <view className="mmk-studio-head">
                  <view className="mmk-wb-row">
                    <view
                      className="mmk-wb-tone-dot"
                      style={{
                        backgroundColor:
                          COVER_TONE_COLORS[activeWorldbook.coverTone],
                      }}
                    />
                    <text className="mmk-wb-dossier-title">
                      {`${activeWorldbook.titleZh}  ·  ${activeWorldbook.titleEn}`}
                    </text>
                  </view>
                  <view className="mmk-wb-badge-brass">
                    <text className="mmk-wb-badge-brass-text">
                      {activeWorldbook.threatLevel || 'CR —'}
                    </text>
                  </view>
                </view>

                {activeWorldbook.regionLabel ? (
                  <view className="mmk-wb-dossier-region">
                    <image
                      className="mmk-sf-icon-xs"
                      src={sfIcons.compass}
                      mode="aspectFit"
                    />
                    <text className="mmk-wb-region-text">
                      {activeWorldbook.regionLabel}
                    </text>
                  </view>
                ) : null}

                <text className="mmk-studio-muted">
                  {activeWorldbook.summary}
                </text>

                <view className="mmk-wb-hook-box">
                  <text className="mmk-wb-hook-label">
                    当前探索钩子 · ACTIVE HOOK
                  </text>
                  <text className="mmk-wb-hook-text">
                    {activeWorldbook.activeHook || activeWorldbook.summary}
                  </text>
                </view>

                {activeWorldbook.keyLocations &&
                activeWorldbook.keyLocations.length > 0 ? (
                  <view className="mmk-wb-row-wrap" style={{ marginBottom: '4px' }}>
                    {activeWorldbook.keyLocations.map((loc) => (
                      <view key={loc} className="mmk-wb-loc-chip">
                        <text className="mmk-wb-loc-text">{loc}</text>
                      </view>
                    ))}
                  </view>
                ) : null}

                <view
                  className="mmk-wb-inject-btn"
                  data-testid="worldbook-inject-hook"
                  bindtap={() => {
                    const hookText =
                      activeWorldbook.activeHook || activeWorldbook.summary;
                    const regionPart = activeWorldbook.regionLabel
                      ? `（${activeWorldbook.regionLabel}）`
                      : '';
                    onSubmitPrompt?.(
                      `请注入世界书情境「${activeWorldbook.titleZh}」${regionPart}：${hookText}`
                    );
                  }}
                >
                  <image
                    className="mmk-sf-icon-xs"
                    src={sfIcons.sparkleBrass}
                    mode="aspectFit"
                  />
                  <text className="mmk-wb-inject-text">注入当前探索情境</text>
                </view>
              </view>

              {/* Codex Index with Tag Filters */}
              <view className="mmk-studio-card">
                <view className="mmk-filter-row">
                  {BOOK_FILTERS.map((tag) => (
                    <view
                      key={tag}
                      className={
                        bookFilter === tag
                          ? 'mmk-filter-chip mmk-filter-chip-active'
                          : 'mmk-filter-chip'
                      }
                      bindtap={() => setBookFilter(tag)}
                    >
                      <text className="mmk-filter-chip-text">{tag}</text>
                    </view>
                  ))}
                </view>

                <view className="mmk-studio-list">
                  {filteredBooks.length > 0 ? (
                    filteredBooks.map((book) => {
                      const isActive = book.id === activeWorldbookId;
                      return (
                        <view
                          key={book.id}
                          className={
                            isActive
                              ? 'mmk-studio-book-item mmk-persona-card-active'
                              : 'mmk-studio-book-item'
                          }
                          bindtap={() => onSelectWorldbook(book.id)}
                        >
                          <view className="mmk-studio-head">
                            <view className="mmk-wb-row">
                              <view
                                className="mmk-wb-tone-dot"
                                style={{
                                  backgroundColor:
                                    COVER_TONE_COLORS[book.coverTone],
                                }}
                              />
                              <text className="mmk-studio-item-title">
                                {`${book.titleZh}  ·  ${book.titleEn}`}
                              </text>
                            </view>
                            <view className="mmk-wb-row">
                              {book.threatLevel ? (
                                <view
                                  className="mmk-wb-badge-subtle"
                                  style={{ marginRight: '6px' }}
                                >
                                  <text className="mmk-wb-badge-subtle-text">
                                    {book.threatLevel}
                                  </text>
                                </view>
                              ) : null}
                              <text className="mmk-editorial-micro">
                                {isActive ? '当前挂载' : '轻点切换'}
                              </text>
                            </view>
                          </view>
                          <text className="mmk-studio-muted">{book.summary}</text>
                        </view>
                      );
                    })
                  ) : (
                    <text className="mmk-studio-muted">
                      当前标签筛选下暂无典籍条目，可切换至「全部」或在下方新建词条。
                    </text>
                  )}
                </view>
              </view>

              {/* Active Tags & Custom Lore Creator */}
              <view className="mmk-studio-card">
                <text className="mmk-studio-title">
                  {`标签：${activeWorldbook.tags.join(' · ')}`}
                </text>
                <text className="mmk-studio-muted" style={{ marginTop: '4px' }}>
                  新增自定义战役设定词条：
                </text>
                <view className="mmk-inline-form">
                  <input
                    className="mmk-studio-input"
                    placeholder="词条标题（如：晨曦酒馆）"
                    placeholder-color="rgba(232,222,200,0.45)"
                    bindinput={(e: { detail?: { value?: string } }) =>
                      setNewLoreTitle(e?.detail?.value ?? '')
                    }
                  />
                </view>
                <view className="mmk-inline-form">
                  <input
                    className="mmk-studio-input"
                    placeholder="简要设定内容..."
                    placeholder-color="rgba(232,222,200,0.45)"
                    bindinput={(e: { detail?: { value?: string } }) =>
                      setNewLoreSummary(e?.detail?.value ?? '')
                    }
                  />
                  <view
                    className="mmk-add-btn"
                    bindtap={() => {
                      const title = newLoreTitle.trim();
                      const summary = newLoreSummary.trim();
                      if (title && summary) {
                        onAddWorldbookEntry(title, summary);
                        setNewLoreTitle('');
                        setNewLoreSummary('');
                      }
                    }}
                  >
                    <image
                      className="mmk-sf-icon-xs"
                      src={sfIcons.plus}
                      mode="aspectFit"
                    />
                    <text className="mmk-add-btn-text">添加</text>
                  </view>
                </view>
              </view>
            </view>
          ) : null}

          {activeSection === 'device' ? (
            <view className="mmk-drawer-body">
              {/* 6-Tile Sensor Telemetry Matrix */}
              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <view className="mmk-drawer-head-left">
                    <image
                      className="mmk-sf-icon-sm"
                      src={sfIcons.bolt}
                      mode="aspectFit"
                    />
                    <text className="mmk-studio-title">
                      {`${telemetry.deviceId} · ${telemetry.isLive ? 'ONLINE' : 'STANDBY'}`}
                    </text>
                    <view
                      className="mmk-wb-live-dot"
                      style={{
                        backgroundColor: telemetry.isLive
                          ? '#758b5c'
                          : '#c8a35a',
                      }}
                    />
                  </view>
                  <view className="mmk-mini-pill-btn" bindtap={onToggleLive}>
                    <text className="mmk-mini-pill-text">
                      {telemetry.isLive ? '切至待机' : '恢复连接'}
                    </text>
                  </view>
                </view>

                {sensorRows.map((row, rIdx) => (
                  <view
                    key={`sensor-row-${rIdx}`}
                    className={
                      rIdx === sensorRows.length - 1
                        ? 'mmk-wb-row-stretch mmk-wb-row-stretch-last'
                        : 'mmk-wb-row-stretch'
                    }
                  >
                    {row.map((tile, cIdx) => (
                      <view
                        key={tile.label}
                        className={
                          cIdx === row.length - 1
                            ? 'mmk-wb-sensor-tile mmk-wb-sensor-tile-last'
                            : 'mmk-wb-sensor-tile'
                        }
                      >
                        <text className="mmk-editorial-micro">
                          {tile.label}
                        </text>
                        <text className="mmk-wb-sensor-val">{tile.value}</text>
                        {tile.isBattery ? (
                          <view className="mmk-wb-batt-track">
                            <view
                              className="mmk-wb-batt-fill"
                              style={{
                                width: `${Math.max(0, Math.min(100, telemetry.batteryPercent))}%`,
                                backgroundColor:
                                  telemetry.batteryPercent >= 30
                                    ? '#758b5c'
                                    : '#b8503d',
                              }}
                            />
                          </view>
                        ) : null}
                        <text className="mmk-wb-sensor-sub">{tile.sub}</text>
                      </view>
                    ))}
                  </view>
                ))}
              </view>

              {/* Chassis Base LED Ambience & Hardware Calibration */}
              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <text className="mmk-studio-title">底座氛围灯与校准</text>
                  <text className="mmk-editorial-micro">
                    LED AMBIENCE & CALIBRATION
                  </text>
                </view>

                {ledRows.map((row, rIdx) => (
                  <view
                    key={`led-row-${rIdx}`}
                    className="mmk-wb-row-stretch"
                  >
                    {row.map((theme, cIdx) => {
                      const isLedActive = activeLedTheme === theme.id;
                      return (
                        <view
                          key={theme.id}
                          data-testid={`led-${theme.id}`}
                          className={[
                            'mmk-wb-led-btn',
                            isLedActive ? 'mmk-wb-led-btn-active' : '',
                            cIdx === row.length - 1
                              ? 'mmk-wb-led-btn-last'
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          bindtap={() => handleSelectLed(theme.id)}
                        >
                          <view
                            className="mmk-wb-led-swatch"
                            style={{
                              backgroundColor: theme.swatch,
                              boxShadow: isLedActive ? theme.glow : 'none',
                            }}
                          />
                          <view className="mmk-wb-led-col">
                            <text className="mmk-wb-led-label">
                              {theme.label}
                            </text>
                            <text className="mmk-wb-led-sub">{theme.sub}</text>
                          </view>
                        </view>
                      );
                    })}
                  </view>
                ))}

                <view className="mmk-wb-section-divider" />

                <view className="mmk-wb-row-stretch mmk-wb-row-stretch-last">
                  <view
                    data-testid="calib-gimbal-zero"
                    className="mmk-wb-calib-btn"
                    bindtap={() => {
                      onChangePitch(12);
                      onResetCamera();
                      setCalibNotice('已执行云台归零校准（PITCH +12° · 归中 D5）');
                    }}
                  >
                    <text className="mmk-wb-calib-text">云台归零校准</text>
                  </view>
                  <view
                    data-testid="calib-encoder-check"
                    className="mmk-wb-calib-btn mmk-wb-calib-btn-last"
                    bindtap={() => {
                      setCalibNotice(
                        `轮组编码器自检通过（SPD ${telemetry.speed}% · 光学格位 ${gridCoord}）`
                      );
                    }}
                  >
                    <text className="mmk-wb-calib-text">轮组编码器自检</text>
                  </view>
                </view>
                {calibNotice ? (
                  <text className="mmk-wb-calib-status">{calibNotice}</text>
                ) : null}
              </view>

              {/* Video Feed Source Slot */}
              <view className="mmk-studio-card">
                <text className="mmk-studio-title">镜头视频源插槽</text>
                <view className="mmk-filter-row" style={{ marginTop: '8px' }}>
                  {(
                    [
                      { id: 'artwork', label: '主观棋盘仿真' },
                      { id: 'webcam', label: '本地摄像头' },
                      { id: 'stream', label: 'WebRTC 硬件流' },
                    ] as Array<{ id: VideoFeedMode; label: string }>
                  ).map((item) => (
                    <view
                      key={item.id}
                      className={
                        feedMode === item.id
                          ? 'mmk-filter-chip mmk-filter-chip-active'
                          : 'mmk-filter-chip'
                      }
                      bindtap={() => onSelectFeedMode(item.id)}
                    >
                      <text className="mmk-filter-chip-text">{item.label}</text>
                    </view>
                  ))}
                </view>
              </view>

              {/* Live Command Console */}
              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <text className="mmk-studio-title">硬件遥测日志</text>
                  <text className="mmk-editorial-micro">LIVE CONSOLE</text>
                </view>
                {commandLogs.length > 0 ? (
                  <view className="mmk-log-list">
                    {commandLogs.slice(0, 10).map((line, idx) => (
                      <view key={`log-${idx}`} className="mmk-wb-log-row">
                        <text className="mmk-wb-log-idx">
                          {`${String(idx + 1).padStart(2, '0')}`}
                        </text>
                        <text className="mmk-log-line">{line}</text>
                      </view>
                    ))}
                  </view>
                ) : (
                  <text className="mmk-studio-muted">
                    暂无指令记录，点击主控键或移动战术格位将在此实时追踪。
                  </text>
                )}
              </view>
            </view>
          ) : null}
        </scroll-view>
      </view>
    </view>
  );
}
