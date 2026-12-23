import { useState } from '@lynx-js/react';
import { SCENE_LANDMARKS, SKILL_CHECK_PRESETS } from '@mimiko/core';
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
import miniBase from '../assets/mini-base.jpg';
import avatarBard from '../assets/avatar-bard.jpg';
import { getDieIcon, sfIcons } from '../icons/sfIcons';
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
  onSelectSection?: (section: WorkspaceSection) => void;
  onChangeRollMode?: (mode: DiceRollMode) => void;
  onChangeDiceModifier?: (mod: number) => void;
  onRollSkillCheck?: (preset: SkillCheckPreset) => void;
  onMoveScene?: (dir: SceneMoveDir) => void;
  onWalkToLandmark?: (id: SceneLandmark['id']) => void;
  onSelectLedTheme?: (theme: LedTheme) => void;
  onSubmitPrompt?: (text: string) => void;
  onClose: () => void;
  onRollDie: (sides: PolyhedralSides) => void;
  onMoveToGrid: (col: number, row: number) => void;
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
}

const STUDIO_TABS: Array<{
  id: Exclude<WorkspaceSection, 'view'>;
  label: string;
  title: string;
  icon: string;
  activeIcon: string;
}> = [
  {
    id: 'control',
    label: '战术与骰子',
    title: '战术控制与多面骰工坊',
    icon: sfIcons.navCtrl,
    activeIcon: sfIcons.navCtrlActive,
  },
  {
    id: 'personas',
    label: '角色声纹',
    title: '角色卡与声纹工坊',
    icon: sfIcons.navPersona,
    activeIcon: sfIcons.navPersonaActive,
  },
  {
    id: 'worldbooks',
    label: '世界书库',
    title: '战役世界书典籍库',
    icon: sfIcons.navWorldbook,
    activeIcon: sfIcons.navWorldbookActive,
  },
  {
    id: 'device',
    label: '硬件诊断',
    title: 'Mini-01 硬件与连接诊断',
    icon: sfIcons.navDevice,
    activeIcon: sfIcons.navDeviceActive,
  },
];

const DIE_ROWS: PolyhedralSides[][] = [
  [4, 6, 8],
  [10, 12, 20],
];

const SKILL_ROWS: SkillCheckPreset[][] = [
  SKILL_CHECK_PRESETS.slice(0, 2),
  SKILL_CHECK_PRESETS.slice(2, 4),
  SKILL_CHECK_PRESETS.slice(4, 6),
];

const ROLL_MODES: Array<{ id: DiceRollMode; label: string }> = [
  { id: 'normal', label: '标准 1d20' },
  { id: 'advantage', label: '优势 Adv' },
  { id: 'disadvantage', label: '劣势 Dis' },
];

const MODIFIERS = [-1, 0, 2, 4, 6];
const GRID_COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const GRID_ROWS = [2, 3, 4, 5, 6, 7];
const SPEED_STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const PITCH_STEPS = [-40, -30, -20, -10, 0, 10, 20, 30, 40];

const POSTURE_PRESETS: Array<{ label: string; speed: number; pitch: number }> = [
  { label: '标准巡航', speed: 62, pitch: 12 },
  { label: '低姿潜行', speed: 30, pitch: -8 },
  { label: '高台仰视', speed: 50, pitch: 28 },
  { label: '全速冲刺', speed: 95, pitch: 4 },
];

const VOICE_PRESETS = [
  '酒馆吟游男中音',
  '学院派施法老者',
  '欢快侏儒技师',
  '威严圣武士',
];

const AUDITION_PROMPTS = [
  { label: '打招呼开场', prompt: '向冒险小队做一句开场问候' },
  { label: '战局简报', prompt: '简短汇报当前庭院局势' },
  { label: '吟诵鼓舞', prompt: '给队友一句战斗鼓舞词' },
];

const BOOK_FILTERS = ['全部', '地理', '城市', '地下城', '核心设定'];

const SPINE_COLORS: Record<WorldbookEntry['coverTone'], string> = {
  parchment: '#e8dfce',
  moss: '#4d5a40',
  slate: '#46596b',
  clay: '#884c3f',
};

const LED_THEMES: Array<{
  id: LedTheme;
  label: string;
  desc: string;
  color: string;
  glow: string;
}> = [
  {
    id: 'amber',
    label: '琥珀营火',
    desc: '暖黄酒馆光效 · 默认',
    color: '#e09f3e',
    glow: '0px 0px 28px rgba(224, 159, 62, 0.34)',
  },
  {
    id: 'arcane',
    label: '奥术幽蓝',
    desc: '法术检定与施法脉冲',
    color: '#5b9bd5',
    glow: '0px 0px 28px rgba(91, 155, 213, 0.36)',
  },
  {
    id: 'moss',
    label: '苔林翠绿',
    desc: '探索潜行与低眩光',
    color: '#769958',
    glow: '0px 0px 28px rgba(118, 153, 88, 0.36)',
  },
];

const ABILITY_META: Array<{ key: keyof PersonaStats; code: string; zh: string }> = [
  { key: 'str', code: 'STR', zh: '力量' },
  { key: 'dex', code: 'DEX', zh: '敏捷' },
  { key: 'con', code: 'CON', zh: '体质' },
  { key: 'int', code: 'INT', zh: '智力' },
  { key: 'wis', code: 'WIS', zh: '感知' },
  { key: 'cha', code: 'CHA', zh: '魅力' },
];

const LANDMARK_BADGE: Record<string, string> = {
  B4: '井',
  E2: '塔',
  G5: '骰',
  D5: '中',
};

const AVATAR_TONE: Record<Persona['accent'], string> = {
  olive: '#535a40',
  brass: '#4c405b',
  terracotta: '#6f4336',
};

function fmtSigned(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`;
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
  rollMode: rollModeProp,
  diceModifier: diceModProp,
  ledTheme: ledThemeProp,
  chatHistory = [],
  onSelectSection,
  onChangeRollMode,
  onChangeDiceModifier,
  onRollSkillCheck,
  onMoveScene,
  onWalkToLandmark,
  onSelectLedTheme,
  onSubmitPrompt,
  onClose,
  onRollDie,
  onMoveToGrid,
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
}: WorkspaceDrawerProps) {
  const isOpen = activeSection !== 'view';
  const currentTab =
    STUDIO_TABS.find((t) => t.id === activeSection) || STUDIO_TABS[0]!;

  const [localRollMode, setLocalRollMode] = useState<DiceRollMode>('normal');
  const [localDiceMod, setLocalDiceMod] = useState<number>(0);
  const [localLed, setLocalLed] = useState<LedTheme>('amber');
  const [showCredits, setShowCredits] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [bookFilter, setBookFilter] = useState<string>('全部');
  const [newLoreTitle, setNewLoreTitle] = useState<string>('');
  const [newLoreSummary, setNewLoreSummary] = useState<string>('');
  const [promptDraft, setPromptDraft] = useState<string>('');

  const rollMode = rollModeProp ?? localRollMode;
  const diceModifier = diceModProp ?? localDiceMod;
  const ledTheme = ledThemeProp ?? localLed;

  const activePersona =
    personas.find((p) => p.id === activePersonaId) || personas[0];
  const activeWorldbook =
    worldbooks.find((w) => w.id === activeWorldbookId) || worldbooks[0];
  const activeLedSpec =
    LED_THEMES.find((t) => t.id === ledTheme) || LED_THEMES[0]!;

  const filteredBooks =
    bookFilter === '全部'
      ? worldbooks
      : worldbooks.filter((w) => w.tags.some((t) => t.includes(bookFilter)));

  const pitchPercent = ((telemetry.pitchAngle + 40) / 80) * 100;
  const gridCoord = `${GRID_COLS[gridPos.col] || 'D'}${gridPos.row}`;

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

  const renderTabSwitcher = (compact: boolean) => (
    <view
      className={
        compact
          ? 'mmk-st-seg-track mmk-st-seg-track-mob'
          : 'mmk-st-seg-track'
      }
    >
      {STUDIO_TABS.map((tab) => {
        const isActive = activeSection === tab.id;
        return (
          <view
            key={tab.id}
            data-testid={`studio-tab-${tab.id}`}
            className={[
              'mmk-st-seg-btn',
              compact ? 'mmk-st-seg-btn-mob' : '',
              isActive ? 'mmk-st-seg-btn-active' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            bindtap={() => onSelectSection?.(tab.id)}
          >
            {!compact ? (
              <image
                className="mmk-st-seg-ic"
                src={isActive ? tab.activeIcon : tab.icon}
                mode="aspectFit"
                style={{ opacity: isActive ? 1 : 0.72 }}
              />
            ) : null}
            <text
              className={
                isActive
                  ? 'mmk-st-seg-text mmk-st-seg-text-active'
                  : 'mmk-st-seg-text'
              }
            >
              {tab.label}
            </text>
          </view>
        );
      })}
    </view>
  );

  const stats = activePersona?.stats;
  const peakStatKey = stats
    ? (Object.keys(stats) as Array<keyof PersonaStats>).reduce((a, b) =>
        stats[a] >= stats[b] ? a : b
      )
    : null;

  return (
    <view
      className="mmk-drawer-overlay"
      style={{
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? 'auto' : 'none',
      }}
    >
      {!isMobile ? (
        <view className="mmk-drawer-scrim" bindtap={onClose} />
      ) : null}

      <view
        className="mmk-drawer-sheet"
        data-testid="workspace-drawer"
        style={sheetStyle}
      >
        {/* Unified Studio Header */}
        <view className="mmk-st-header">
          <view className="mmk-st-brand">
            <view className="mmk-st-brand-badge">
              <image
                className="mmk-st-brand-ic"
                src={currentTab.activeIcon}
                mode="aspectFit"
              />
            </view>
            <text className="mmk-st-title">{currentTab.title}</text>
          </view>

          {!isMobile ? renderTabSwitcher(false) : null}

          <view
            className="mmk-st-close"
            data-testid="drawer-close"
            bindtap={onClose}
          >
            <text className="mmk-st-close-text">返回主视角</text>
            <image
              className="mmk-sf-icon-close"
              src={sfIcons.close}
              mode="aspectFit"
            />
          </view>
        </view>

        {isMobile ? renderTabSwitcher(true) : null}

        <scroll-view scroll-y className="mmk-st-scroll">
          <view className="mmk-st-canvas">
            {/* ── 1. Control & Polyhedral Dice (2-Column Command Desk) ─── */}
            {activeSection === 'control' ? (
              <view
                className={
                  isMobile ? 'mmk-st-cols mmk-st-cols-mob' : 'mmk-st-cols'
                }
              >
                <view
                  className={
                    isMobile
                      ? 'mmk-st-col-left mmk-st-col-left-mob'
                      : 'mmk-st-col-left'
                  }
                  style={!isMobile ? { width: '42%' } : undefined}
                >
                  <view className="mmk-st-pane">
                    <view className="mmk-st-pane-head">
                      <text className="mmk-st-pane-title">多面骰检定台</text>
                      <view className="mmk-st-badge-brass">
                        <text className="mmk-st-badge-text">
                          {`${rollMode === 'advantage' ? '2d20kh1' : rollMode === 'disadvantage' ? '2d20kl1' : '1d20'}${diceModifier !== 0 ? fmtSigned(diceModifier) : ''}`}
                        </text>
                      </view>
                    </view>

                    <view className="mmk-st-seg-inline">
                      {ROLL_MODES.map((rm) => (
                        <view
                          key={rm.id}
                          data-testid={`roll-mode-${rm.id}`}
                          className={
                            rollMode === rm.id
                              ? 'mmk-st-mode-pill mmk-st-mode-pill-active'
                              : 'mmk-st-mode-pill'
                          }
                          bindtap={() => {
                            setLocalRollMode(rm.id);
                            onChangeRollMode?.(rm.id);
                          }}
                        >
                          <text
                            className={
                              rollMode === rm.id
                                ? 'mmk-st-mode-text mmk-st-mode-text-active'
                                : 'mmk-st-mode-text'
                            }
                          >
                            {rm.label}
                          </text>
                        </view>
                      ))}
                    </view>

                    <view
                      className="mmk-st-chip-row"
                      style={{ marginBottom: '12px' }}
                    >
                      {MODIFIERS.map((mod) => (
                        <view
                          key={`mod-${mod}`}
                          className={
                            diceModifier === mod
                              ? 'mmk-st-chip mmk-st-chip-brass'
                              : 'mmk-st-chip'
                          }
                          bindtap={() => {
                            setLocalDiceMod(mod);
                            onChangeDiceModifier?.(mod);
                          }}
                        >
                          <text className="mmk-st-chip-text">
                            {fmtSigned(mod)}
                          </text>
                        </view>
                      ))}
                    </view>

                    {DIE_ROWS.map((row, rIdx) => (
                      <view key={`drow-${rIdx}`} className="mmk-st-die-row">
                        {row.map((sides) => (
                          <view
                            key={`die-${sides}`}
                            data-testid={`roll-d${sides}`}
                            className="mmk-st-die-tile"
                            bindtap={() => onRollDie(sides)}
                          >
                            <image
                              className="mmk-st-die-ic"
                              src={getDieIcon(sides)}
                              mode="aspectFit"
                            />
                            <text className="mmk-st-die-label">{`D${sides}`}</text>
                          </view>
                        ))}
                      </view>
                    ))}

                    {diceHistory.length > 0 ? (
                      <view className="mmk-st-history-row">
                        {diceHistory.slice(0, 6).map((item) => (
                          <view key={item.id} className="mmk-st-history-pill">
                            <text className="mmk-st-history-text">
                              {item.rolls.length > 1
                                ? `${item.formula.toUpperCase()} [${item.rolls.join(',')}] → ${item.value}`
                                : `${item.formula.toUpperCase()} → ${item.value}`}
                            </text>
                          </view>
                        ))}
                      </view>
                    ) : null}
                  </view>

                  <view className="mmk-st-pane">
                    <view className="mmk-st-pane-head">
                      <text className="mmk-st-pane-title">常用技能快检</text>
                    </view>
                    {SKILL_ROWS.map((row, rIdx) => (
                      <view key={`srow-${rIdx}`} className="mmk-st-skill-row">
                        {row.map((preset) => (
                          <view
                            key={preset.id}
                            data-testid={`skill-${preset.id}`}
                            className="mmk-st-skill-tile"
                            bindtap={() => onRollSkillCheck?.(preset)}
                          >
                            <view>
                              <text className="mmk-st-skill-name">
                                {preset.label}
                              </text>
                              <text className="mmk-st-skill-ab">
                                {preset.ability}
                              </text>
                            </view>
                            <text className="mmk-st-skill-mod">
                              {fmtSigned(preset.modifier)}
                            </text>
                          </view>
                        ))}
                      </view>
                    ))}
                  </view>
                </view>

                <view className="mmk-st-col-right">
                  <view className="mmk-st-pane">
                    <view className="mmk-st-pane-head">
                      <text className="mmk-st-pane-title">
                        {`庭院战术格位 · 当前 ${gridCoord}`}
                      </text>
                      <view
                        className="mmk-st-secondary-btn"
                        bindtap={onResetCamera}
                      >
                        <text className="mmk-st-secondary-text">归中 D5</text>
                      </view>
                    </view>

                    <view className="mmk-st-board">
                      {GRID_ROWS.map((row) => (
                        <view key={`row-${row}`} className="mmk-st-board-row">
                          {GRID_COLS.map((colLabel, colIdx) => {
                            const coord = `${colLabel}${row}`;
                            const isHere =
                              gridPos.col === colIdx && gridPos.row === row;
                            const badge = LANDMARK_BADGE[coord];
                            return (
                              <view
                                key={coord}
                                data-testid={`grid-${coord}`}
                                className={[
                                  'mmk-st-cell',
                                  badge ? 'mmk-st-cell-landmark' : '',
                                  isHere ? 'mmk-st-cell-active' : '',
                                ]
                                  .filter(Boolean)
                                  .join(' ')}
                                bindtap={() => onMoveToGrid(colIdx, row)}
                              >
                                <text className="mmk-st-cell-coord">
                                  {coord}
                                </text>
                                {badge ? (
                                  <text className="mmk-st-cell-tag">
                                    {badge}
                                  </text>
                                ) : null}
                              </view>
                            );
                          })}
                        </view>
                      ))}
                    </view>

                    <view
                      className="mmk-st-chip-row"
                      style={{ marginTop: '12px' }}
                    >
                      {SCENE_LANDMARKS.map((lm) => (
                        <view
                          key={lm.id}
                          className={
                            gridCoord === lm.gridLabel
                              ? 'mmk-st-chip mmk-st-chip-active'
                              : 'mmk-st-chip mmk-st-chip-brass'
                          }
                          bindtap={() => onWalkToLandmark?.(lm.id)}
                        >
                          <text className="mmk-st-chip-text">
                            {`前往${lm.label} ${lm.gridLabel}`}
                          </text>
                        </view>
                      ))}
                      {(
                        [
                          { dir: 'forward', label: '前' },
                          { dir: 'backward', label: '后' },
                          { dir: 'left', label: '左' },
                          { dir: 'right', label: '右' },
                        ] as Array<{ dir: SceneMoveDir; label: string }>
                      ).map((item) => (
                        <view
                          key={item.dir}
                          className="mmk-st-chip"
                          bindtap={() => onMoveScene?.(item.dir)}
                        >
                          <text className="mmk-st-chip-text">{item.label}</text>
                        </view>
                      ))}
                    </view>
                  </view>

                  <view className="mmk-st-pane">
                    <view className="mmk-st-pane-head">
                      <text className="mmk-st-pane-title">底盘姿态与校准</text>
                    </view>
                    <view className="mmk-st-chip-row">
                      {POSTURE_PRESETS.map((p) => (
                        <view
                          key={p.label}
                          className={
                            telemetry.speed === p.speed &&
                            telemetry.pitchAngle === p.pitch
                              ? 'mmk-st-chip mmk-st-chip-active'
                              : 'mmk-st-chip'
                          }
                          bindtap={() => {
                            onChangeSpeed(p.speed);
                            onChangePitch(p.pitch);
                          }}
                        >
                          <text className="mmk-st-chip-text">{p.label}</text>
                        </view>
                      ))}
                    </view>
                    <view className="mmk-st-calib-row">
                      <text className="mmk-st-calib-label">
                        {`底盘速度 ${telemetry.speed}%`}
                      </text>
                      <BrassSlider
                        valuePercent={telemetry.speed}
                        steps={SPEED_STEPS}
                        onSelectStep={onChangeSpeed}
                      />
                    </view>
                    <view className="mmk-st-calib-row">
                      <text className="mmk-st-calib-label">
                        {`胸前俯仰 ${telemetry.pitchAngle}°`}
                      </text>
                      <BrassSlider
                        valuePercent={pitchPercent}
                        steps={PITCH_STEPS}
                        onSelectStep={onChangePitch}
                      />
                    </view>
                  </view>
                </view>
              </view>
            ) : null}

            {/* ── 2. Personas & Voice (Master-Detail Character Folio) ──── */}
            {activeSection === 'personas' && activePersona ? (
              <view
                className={
                  isMobile ? 'mmk-st-cols mmk-st-cols-mob' : 'mmk-st-cols'
                }
              >
                <view
                  className={
                    isMobile
                      ? 'mmk-st-col-left mmk-st-col-left-mob'
                      : 'mmk-st-col-left'
                  }
                  style={!isMobile ? { width: '31%', minWidth: '236px', flexShrink: 0 } : undefined}
                >
                  <view className="mmk-st-pane">
                    <view className="mmk-st-pane-head">
                      <text className="mmk-st-pane-title">角色预设</text>
                      <view
                        className="mmk-st-secondary-btn"
                        data-testid="persona-add-preset"
                        bindtap={onAddPersonaPreset}
                      >
                        <image
                          className="mmk-st-btn-ic"
                          src={sfIcons.plus}
                          mode="aspectFit"
                        />
                        <text className="mmk-st-secondary-text">新建预设</text>
                      </view>
                    </view>

                    {personas.map((persona) => {
                      const isActive = persona.id === activePersonaId;
                      return (
                        <view
                          key={persona.id}
                          className={
                            isActive
                              ? 'mmk-st-roster-card mmk-st-roster-card-active'
                              : 'mmk-st-roster-card'
                          }
                          bindtap={() => {
                            if (!isActive) setPromptDraft('');
                            onSelectPersona(persona.id);
                          }}
                        >
                          <view
                            className={
                              persona.accent === 'brass'
                                ? 'mmk-st-avatar-md mmk-st-avatar-arcane'
                                : 'mmk-st-avatar-md'
                            }
                            style={{ backgroundColor: AVATAR_TONE[persona.accent] }}
                          >
                            <image
                              className={ persona.id === 'bard' ? 'mmk-st-avatar-fill' : 'mmk-st-ic-30' }
                              src={ persona.id === 'bard' ? avatarBard : getPersonaIcon(persona.id) }
                              mode={ persona.id === 'bard' ? 'aspectFill' : 'aspectFit' }
                            />
                          </view>
                          <view className="mmk-persona-info">
                            <text
                              className="mmk-persona-zh"
                              style={{ fontSize: '14px', lineHeight: '18px' }}
                            >
                              {persona.nameZh}
                            </text>
                            <text className="mmk-st-muted" style={{ fontSize: '11px' }}>
                              {persona.classTitle || persona.nameEn}
                            </text>
                          </view>
                          <AffinityRing
                            percent={persona.affinityPercent}
                            size={40}
                            fontSize="10.5px"
                          />
                        </view>
                      );
                    })}
                  </view>
                </view>

                <view className="mmk-st-col-right">
                  <view className="mmk-st-pane" style={{ padding: '20px' }}>
                    <view className="mmk-st-hero-row">
                      <view className="mmk-st-hero-left">
                        <view
                          className={
                            activePersona.accent === 'brass'
                              ? 'mmk-st-avatar-lg mmk-st-avatar-arcane'
                              : 'mmk-st-avatar-lg'
                          }
                          style={{
                            backgroundColor: AVATAR_TONE[activePersona.accent],
                          }}
                        >
                          <image
                            className={ activePersona.id === 'bard' ? 'mmk-st-avatar-fill' : 'mmk-st-ic-38' }
                            src={ activePersona.id === 'bard' ? avatarBard : getPersonaIcon(activePersona.id) }
                            mode={ activePersona.id === 'bard' ? 'aspectFill' : 'aspectFit' }
                          />
                        </view>
                        <view style={{ flex: 1, minWidth: 0 }}>
                          <text className="mmk-st-hero-name">
                            {activePersona.nameZh}
                          </text>
                          <text className="mmk-st-hero-sub">
                            {`${activePersona.nameEn}${activePersona.classTitle ? ` · ${activePersona.classTitle}` : ''}${activePersona.alignment ? ` · ${activePersona.alignment}` : ''}`}
                          </text>
                        </view>
                      </view>
                      <view
                        className="mmk-st-secondary-btn"
                        bindtap={onBoostAffinity}
                      >
                        <text className="mmk-st-secondary-text">
                          +2% 契合度
                        </text>
                      </view>
                    </view>

                    {stats ? (
                      <view className="mmk-st-stats-row">
                        {ABILITY_META.map((ab) => {
                          const score = stats[ab.key];
                          const mod = Math.floor((score - 10) / 2);
                          const isPeak = peakStatKey === ab.key;
                          return (
                            <view
                              key={ab.key}
                              className={
                                isPeak
                                  ? 'mmk-st-stat-box mmk-st-stat-box-peak'
                                  : 'mmk-st-stat-box'
                              }
                            >
                              <text className="mmk-st-stat-label">
                                {`${ab.zh} ${ab.code}`}
                              </text>
                              <text className="mmk-st-stat-mod">
                                {fmtSigned(mod)}
                              </text>
                              <text className="mmk-st-stat-score">{`${score}`}</text>
                            </view>
                          );
                        })}
                      </view>
                    ) : null}

                    <view className="mmk-st-pane-head" style={{ marginTop: '4px' }}>
                      <text className="mmk-st-pane-title">
                        {`音色风格：${activePersona.voiceStyle}`}
                      </text>
                    </view>
                    <view className="mmk-st-chip-row">
                      {VOICE_PRESETS.map((preset) => (
                        <view
                          key={preset}
                          className={
                            activePersona.voiceStyle === preset
                              ? 'mmk-st-chip mmk-st-chip-active'
                              : 'mmk-st-chip'
                          }
                          bindtap={() =>
                            onUpdatePersonaVoice(activePersona.id, preset)
                          }
                        >
                          <text className="mmk-st-chip-text">{preset}</text>
                        </view>
                      ))}
                    </view>

                    <view
                      className="mmk-st-chip-row"
                      style={{ marginTop: '5px', marginBottom: '12px' }}
                    >
                      {AUDITION_PROMPTS.map((item) => (
                        <view
                          key={item.label}
                          className="mmk-st-chip mmk-st-chip-brass mmk-st-chip-row-ic"
                          bindtap={() => onSubmitPrompt?.(item.prompt)}
                        >
                          <image className="mmk-st-btn-ic" src={sfIcons.waveform} mode="aspectFit" />
                          <text className="mmk-st-chip-text">
                            {`试音 · ${item.label}`}
                          </text>
                        </view>
                      ))}
                    </view>

                    <text className="mmk-st-pane-title">角色设定</text>
                    <text className="mmk-st-quote">
                      {activePersona.systemPrompt}
                    </text>

                    <view className="mmk-st-form-row">
                      <input
                        className="mmk-st-input"
                        key={activePersona.id}
                        placeholder="输入新的角色设定"
                        placeholder-color="rgba(232,222,200,0.45)"
                        bindinput={(e: { detail?: { value?: string } }) =>
                          setPromptDraft(e?.detail?.value ?? '')
                        }
                      />
                      <view
                        className="mmk-st-secondary-btn"
                        bindtap={() => {
                          const trimmed = promptDraft.trim();
                          if (trimmed) {
                            onUpdatePersonaPrompt(activePersona.id, trimmed);
                            setPromptDraft('');
                          }
                        }}
                      >
                        <text className="mmk-st-secondary-text">更新设定</text>
                      </view>
                    </view>

                    {chatHistory.length > 0 ? (
                      <view className="mmk-st-chat-list">
                        {chatHistory.slice(-3).map((msg) => (
                          <view key={msg.id} className="mmk-st-chat-item">
                            <text className="mmk-st-chat-role">
                              {msg.role === 'user'
                                ? '冒险者'
                                : msg.role === 'system'
                                  ? '系统提示'
                                  : `${activePersona.nameZh} · 声纹`}
                            </text>
                            <text className="mmk-st-chat-text">
                              {msg.content}
                            </text>
                          </view>
                        ))}
                      </view>
                    ) : null}
                  </view>
                </view>
              </view>
            ) : null}

            {/* ── 3. Worldbooks Grimoire (2-Column Spine Shelf & Folio) ── */}
            {activeSection === 'worldbooks' && activeWorldbook ? (
              <view
                className={
                  isMobile ? 'mmk-st-cols mmk-st-cols-mob' : 'mmk-st-cols'
                }
              >
                <view
                  className={
                    isMobile
                      ? 'mmk-st-col-left mmk-st-col-left-mob'
                      : 'mmk-st-col-left'
                  }
                  style={!isMobile ? { width: '38%' } : undefined}
                >
                  <view className="mmk-st-pane">
                    <view
                      className="mmk-st-chip-row"
                      style={{ marginBottom: '10px' }}
                    >
                      {BOOK_FILTERS.map((tag) => (
                        <view
                          key={tag}
                          className={
                            bookFilter === tag
                              ? 'mmk-st-chip mmk-st-chip-active'
                              : 'mmk-st-chip'
                          }
                          bindtap={() => setBookFilter(tag)}
                        >
                          <text className="mmk-st-chip-text">{tag}</text>
                        </view>
                      ))}
                    </view>

                    {!filteredBooks.length ? (
                      <text className="mmk-st-muted">这个分类还没有词条</text>
                    ) : null}
                    {filteredBooks.map((book) => {
                      const isActive = book.id === activeWorldbookId;
                      return (
                        <view
                          key={book.id}
                          className={
                            isActive
                              ? 'mmk-st-spine-item mmk-st-spine-item-active'
                              : 'mmk-st-spine-item'
                          }
                          bindtap={() => onSelectWorldbook(book.id)}
                        >
                          <view
                            className="mmk-st-book-medallion"
                            style={{
                              backgroundColor: SPINE_COLORS[book.coverTone],
                            }}
                          >
                            <image
                              className="mmk-st-ic-20"
                              src={
                                book.coverTone === 'parchment'
                                  ? sfIcons.codexDark
                                  : sfIcons.codexLight
                              }
                              mode="aspectFit"
                            />
                          </view>
                          <view className="mmk-persona-info">
                            <text
                              className="mmk-persona-zh"
                              style={{ fontSize: '14px', lineHeight: '18px' }}
                            >
                              {book.titleZh}
                            </text>
                            <text className="mmk-st-muted" style={{ fontSize: '11px' }}>
                              {book.titleEn}
                            </text>
                          </view>
                          <view className="mmk-st-badge-brass">
                            <text className="mmk-st-badge-text">
                              {book.threatLevel || 'CR 2–4'}
                            </text>
                          </view>
                        </view>
                      );
                    })}
                  </view>

                  <view className="mmk-st-pane">
                    <text
                      className="mmk-st-pane-title"
                      style={{ marginBottom: '8px' }}
                    >
                      新增战役词条
                    </text>
                    <input
                      className="mmk-st-input"
                      style={{
                        marginRight: '0px',
                        marginBottom: '8px',
                        flex: 'none',
                        width: '100%',
                        height: '36px',
                      }}
                      placeholder="词条标题（如：晨曦酒馆）"
                      placeholder-color="rgba(232,222,200,0.45)"
                      bindinput={(e: { detail?: { value?: string } }) =>
                        setNewLoreTitle(e?.detail?.value ?? '')
                      }
                    />
                    <view className="mmk-st-form-row" style={{ marginTop: '0px' }}>
                      <input
                        className="mmk-st-input"
                        placeholder="简要设定内容..."
                        placeholder-color="rgba(232,222,200,0.45)"
                        bindinput={(e: { detail?: { value?: string } }) =>
                          setNewLoreSummary(e?.detail?.value ?? '')
                        }
                      />
                      <view
                        className="mmk-st-secondary-btn"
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
                          className="mmk-st-btn-ic"
                          src={sfIcons.plus}
                          mode="aspectFit"
                        />
                        <text className="mmk-st-secondary-text">添加</text>
                      </view>
                    </view>
                  </view>
                </view>

                <view className="mmk-st-col-right">
                  <view className="mmk-st-folio">
                    <view className="mmk-st-pane-head" style={{ marginBottom: '4px' }}>
                      <text className="mmk-st-muted" style={{ color: '#786044', fontWeight: '600' }}>
                        {activeWorldbook.regionLabel || activeWorldbook.titleZh}
                      </text>
                      <view className="mmk-st-book-rating">
                        <text className="mmk-st-badge-text">
                          {activeWorldbook.threatLevel || 'CR 2–4'}
                        </text>
                      </view>
                    </view>

                    <view className="mmk-st-folio-hero">
                      <view className="mmk-st-folio-crest" style={{ backgroundColor: SPINE_COLORS[activeWorldbook.coverTone] }}>
                        <image
                          className="mmk-st-ic-24"
                          src={
                            activeWorldbook.coverTone === 'parchment'
                              ? sfIcons.codexDark
                              : sfIcons.codexLight
                          }
                          mode="aspectFit"
                        />
                      </view>
                      <view style={{ flex: 1, minWidth: 0 }}>
                        <text className="mmk-st-folio-title">
                          {activeWorldbook.titleZh}
                        </text>
                        <text className="mmk-st-folio-en">
                          {activeWorldbook.titleEn}
                        </text>
                      </view>
                    </view>
                    <text className="mmk-st-folio-body">
                      {activeWorldbook.summary}
                    </text>

                    {activeWorldbook.activeHook ? (
                    <view className="mmk-st-hook-box">
                      <view className="mmk-st-hook-head">
                        <image
                          className="mmk-st-hook-ic"
                          src={sfIcons.sparkleBrass}
                          mode="aspectFit"
                        />
                        <text className="mmk-st-hook-label">探索线索</text>
                      </view>
                      <text className="mmk-st-hook-text">
                        {activeWorldbook.activeHook || activeWorldbook.summary}
                      </text>
                    </view>

                    ) : null}
                    {activeWorldbook.keyLocations?.length ? (
                      <view
                        className="mmk-st-chip-row"
                        style={{ marginBottom: '12px' }}
                      >
                        {activeWorldbook.keyLocations.map((loc) => (
                          <view
                            key={loc}
                            className="mmk-st-location"
                          >
                            <image
                              className="mmk-st-chip-ic"
                              src={sfIcons.codexDark}
                              mode="aspectFit"
                            />
                            <text className="mmk-st-location-text">{loc}</text>
                          </view>
                        ))}
                      </view>
                    ) : null}

                    <text
                      className="mmk-st-location-text"
                      style={{ marginBottom: '16px' }}
                    >
                      {`标签：${activeWorldbook.tags.join(' · ')}`}
                    </text>

                    <view
                      className="mmk-st-primary-btn"
                      data-testid="worldbook-inject-hook"
                      bindtap={() =>
                        onSubmitPrompt?.(
                          `引用《${activeWorldbook.titleZh}》线索：${activeWorldbook.activeHook || activeWorldbook.summary}`
                        )
                      }
                    >
                      <image
                        className="mmk-st-btn-ic"
                        src={sfIcons.sparkleBrass}
                        mode="aspectFit"
                      />
                      <text className="mmk-st-primary-btn-text">
                        在探索中使用此线索
                      </text>
                    </view>
                  </view>
                </view>
              </view>
            ) : null}

            {/* ── 4. Device Hardware Twin & Sensor Telemetry Console ───── */}
            {activeSection === 'device' ? (
              <view
                className={
                  isMobile ? 'mmk-st-cols mmk-st-cols-mob' : 'mmk-st-cols'
                }
              >
                <view
                  className={
                    isMobile
                      ? 'mmk-st-col-left mmk-st-col-left-mob'
                      : 'mmk-st-col-left'
                  }
                  style={!isMobile ? { width: '36%' } : undefined}
                >
                  <view className="mmk-st-pane">
                    <view className="mmk-st-twin-stage">
                      <view
                        className="mmk-st-twin-halo"
                        style={{
                          borderColor: activeLedSpec.color,
                          boxShadow: activeLedSpec.glow,
                        }}
                      >
                        <image
                          className="mmk-st-twin-img"
                          src={miniBase}
                          mode="aspectFill"
                        />
                        <view className="mmk-st-twin-badge">
                          <image
                            className="mmk-st-twin-badge-ic"
                            src={sfIcons.mimikoBrand}
                            mode="aspectFit"
                          />
                        </view>
                      </view>
                      <text className="mmk-st-pane-title">
                        {`${telemetry.deviceId} · ${telemetry.isLive ? 'ONLINE' : 'STANDBY'}`}
                      </text>
                      <text
                        className="mmk-st-muted"
                        style={{ marginTop: '3px', marginBottom: '12px' }}
                      >
                        {`当前灯效：${activeLedSpec.label}`}
                      </text>
                      <view
                        className="mmk-st-secondary-btn"
                        bindtap={onToggleLive}
                      >
                        <text className="mmk-st-secondary-text">
                          {telemetry.isLive ? '切至待机' : '恢复连接'}
                        </text>
                      </view>
                    </view>

                    <text
                      className="mmk-st-pane-title"
                      style={{ marginBottom: '8px', marginTop: '6px' }}
                    >
                      底座氛围灯
                    </text>
                    {LED_THEMES.map((theme) => {
                      const isActive = ledTheme === theme.id;
                      return (
                        <view
                          key={theme.id}
                          data-testid={`led-${theme.id}`}
                          className={
                            isActive
                              ? 'mmk-st-led-row mmk-st-led-row-active'
                              : 'mmk-st-led-row'
                          }
                          bindtap={() => {
                            setLocalLed(theme.id);
                            onSelectLedTheme?.(theme.id);
                          }}
                        >
                          <view
                            className="mmk-st-led-dot"
                            style={{ backgroundColor: theme.color }}
                          />
                          <view style={{ flex: 1 }}>
                            <text className="mmk-st-skill-name">
                              {theme.label}
                            </text>
                            <text className="mmk-st-skill-ab">{theme.desc}</text>
                          </view>
                        </view>
                      );
                    })}

                    <view
                      className="mmk-st-chip-row"
                      style={{ marginTop: '12px' }}
                    >
                      <view
                        className="mmk-st-chip mmk-st-chip-brass"
                        bindtap={() => {
                          onResetCamera();
                          onChangePitch(12);
                        }}
                      >
                        <text className="mmk-st-chip-text">重置云台</text>
                      </view>
                      <view
                        className="mmk-st-chip"
                        bindtap={() => onChangeSpeed(62)}
                      >
                        <text className="mmk-st-chip-text">重置轮速</text>
                      </view>
                    </view>
                  </view>
                </view>

                <view className="mmk-st-col-right">
                  <view className="mmk-st-pane">
                    <view className="mmk-st-pane-head">
                      <text className="mmk-st-pane-title">设备状态</text>
                    </view>

                    <view className="mmk-st-sensor-row">
                      <view className="mmk-st-sensor-tile">
                        <view className="mmk-st-sensor-head">
                          <image
                            className="mmk-st-sensor-ic"
                            src={sfIcons.battery}
                            mode="aspectFit"
                          />
                          <text className="mmk-st-stat-label">电池电量</text>
                        </view>
                        <text className="mmk-st-sensor-val">
                          {`${telemetry.batteryPercent}%`}
                        </text>
                        <view className="mmk-st-batt-bar">
                          <view
                            className="mmk-st-batt-fill"
                            style={{ width: `${telemetry.batteryPercent}%` }}
                          />
                        </view>
                      </view>
                      <view className="mmk-st-sensor-tile">
                        <view className="mmk-st-sensor-head">
                          <image
                            className="mmk-st-sensor-ic"
                            src={sfIcons.waveform}
                            mode="aspectFit"
                          />
                          <text className="mmk-st-stat-label">连接信号</text>
                        </view>
                        <text className="mmk-st-sensor-val">-42dBm</text>
                        <text className="mmk-st-sensor-sub">延迟 14ms · 稳定</text>
                      </view>
                      <view className="mmk-st-sensor-tile">
                        <view className="mmk-st-sensor-head">
                          <image
                            className="mmk-st-sensor-ic"
                            src={sfIcons.tinkerer}
                            mode="aspectFit"
                          />
                          <text className="mmk-st-stat-label">轮毂电机</text>
                        </view>
                        <text className="mmk-st-sensor-val">24°C</text>
                        <text className="mmk-st-sensor-sub">
                          {`限幅 ${telemetry.speed}%`}
                        </text>
                      </view>
                    </view>

                    <view className="mmk-st-sensor-row">
                      <view className="mmk-st-sensor-tile">
                        <view className="mmk-st-sensor-head">
                          <image
                            className="mmk-st-sensor-ic"
                            src={sfIcons.pitch}
                            mode="aspectFit"
                          />
                          <text className="mmk-st-stat-label">胸前云台</text>
                        </view>
                        <text className="mmk-st-sensor-val">
                          {`${fmtSigned(telemetry.pitchAngle)}° / ${fmtSigned(telemetry.yawAngle)}°`}
                        </text>
                        <text className="mmk-st-sensor-sub">俯仰 / 航向</text>
                      </view>
                      <view className="mmk-st-sensor-tile">
                        <view className="mmk-st-sensor-head">
                          <image
                            className="mmk-st-sensor-ic"
                            src={sfIcons.compass}
                            mode="aspectFit"
                          />
                          <text className="mmk-st-stat-label">光学定位</text>
                        </view>
                        <text className="mmk-st-sensor-val">{gridCoord}</text>
                        <text className="mmk-st-sensor-sub">棋盘格坐标</text>
                      </view>
                      <view className="mmk-st-sensor-tile">
                        <view className="mmk-st-sensor-head">
                          <image
                            className="mmk-st-sensor-ic"
                            src={sfIcons.navPovActive}
                            mode="aspectFit"
                          />
                          <text className="mmk-st-stat-label">视频规格</text>
                        </view>
                        <text className="mmk-st-sensor-val">1080p@30</text>
                        <text className="mmk-st-sensor-sub">
                          {feedMode === 'artwork'
                            ? '仿真主观视角'
                            : feedMode === 'webcam'
                              ? '本地摄像头'
                              : '硬件实时流'}
                        </text>
                      </view>
                    </view>
                  </view>

                  <view className="mmk-st-pane">
                    <text
                      className="mmk-st-pane-title"
                      style={{ marginBottom: '10px' }}
                    >
                      镜头来源
                    </text>
                    <view className="mmk-st-seg-inline" style={{ marginBottom: '0px' }}>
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
                              ? 'mmk-st-mode-pill mmk-st-mode-pill-active'
                              : 'mmk-st-mode-pill'
                          }
                          bindtap={() => onSelectFeedMode(item.id)}
                        >
                          <text
                            className={
                              feedMode === item.id
                                ? 'mmk-st-mode-text mmk-st-mode-text-active'
                                : 'mmk-st-mode-text'
                            }
                          >
                            {item.label}
                          </text>
                        </view>
                      ))}
                    </view>
                  </view>

                  <view className="mmk-st-pane">
                    <view className="mmk-st-disclosure" bindtap={() => setShowLogs(!showLogs)}>
                      <text className="mmk-st-pane-title">指令日志</text>
                      <text className="mmk-st-muted">{showLogs ? '收起 −' : '展开 ＋'}</text>
                    </view>
                    {showLogs ? (
                    <view className="mmk-st-terminal">
                      {commandLogs.length > 0 ? (
                        commandLogs.slice(0, 8).map((line, idx) => (
                          <text key={`log-${idx}`} className="mmk-st-log-line">
                            {`${String(idx + 1).padStart(2, '0')}  ${line}`}
                          </text>
                        ))
                      ) : (
                        <text className="mmk-st-muted">
                          暂无指令记录，点击主控键或移动战术格位将在此实时追踪。
                        </text>
                      )}
                    </view>
                    ) : null}
                  </view>

                  <view className="mmk-st-pane">
                    <view className="mmk-st-disclosure" bindtap={() => setShowCredits(!showCredits)}>
                      <text className="mmk-st-muted">开源与图标素材致谢</text>
                      <text className="mmk-st-muted">{showCredits ? '收起 −' : '展开 ＋'}</text>
                    </view>
                    {showCredits ? (
                    <view style={{ marginTop: '10px' }}>
                    <text className="mmk-st-credit-line">
                      • Phosphor Icons — Helena Zhang &amp; Tobias Fried（MIT License），承担日常导航与常规操作图标（Regular / Gold Duotone）。
                    </text>
                    <text className="mmk-st-credit-line">
                      • Game-icons.net — Lorc、Delapouite、Skoll 及社区作者（CC BY 3.0），承担 D4–D20 多面骰、职业徽记与典籍封印；已按 Mimiko 古金币 / 奥术紫配色与尺寸统一重绘。
                    </text>
                    </view>
                    ) : null}
                  </view>
                </view>
              </view>
            ) : null}
          </view>
        </scroll-view>
      </view>
    </view>
  );
}
