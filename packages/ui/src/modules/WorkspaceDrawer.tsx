import { useState } from '@lynx-js/react';
import type {
  DiceRollResult,
  Persona,
  PolyhedralSides,
  TelemetryState,
  VideoFeedMode,
  WorldbookEntry,
  WorkspaceSection,
} from '@mimiko/core';
import { sfIcons } from '../icons/sfIcons';
import { BrassSlider } from './MiniControlPanel';
import { AffinityRing, getPersonaIcon } from './PersonaPanel';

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

const DICE_TYPES: PolyhedralSides[] = [4, 6, 8, 10, 12, 20];
const GRID_COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const GRID_ROWS = [3, 4, 5, 6];
const SPEED_STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const PITCH_STEPS = [-40, -30, -20, -10, 0, 10, 20, 30, 40];
const VOICE_PRESETS = [
  '酒馆吟游男中音',
  '学院派施法老者',
  '欢快侏儒技师',
  '威严圣武士',
];
const BOOK_FILTERS = ['全部', '地理', '城市', '地下城', '核心设定'];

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
  const meta =
    activeSection === 'view' ? SECTION_META.control : SECTION_META[activeSection];

  const [bookFilter, setBookFilter] = useState<string>('全部');
  const [newLoreTitle, setNewLoreTitle] = useState<string>('');
  const [newLoreSummary, setNewLoreSummary] = useState<string>('');
  const [promptDraft, setPromptDraft] = useState<string>('');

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

  const sheetStyle = isMobile
    ? {
        left: '10px',
        right: '10px',
        top: `${topOffset.toFixed(0)}px`,
        bottom: `${bottomOffset.toFixed(0)}px`,
        opacity: isOpen ? 1 : 0,
        transform: isOpen ? 'translateY(0px) scale(1)' : 'translateY(10px) scale(0.97)',
        pointerEvents: (isOpen ? 'auto' : 'none') as 'auto' | 'none',
      }
    : {
        left: '74px',
        right: '16px',
        top: '16px',
        bottom: '16px',
        opacity: isOpen ? 1 : 0,
        transform: isOpen ? 'translateY(0px) scale(1)' : 'translateY(12px) scale(0.97)',
        pointerEvents: (isOpen ? 'auto' : 'none') as 'auto' | 'none',
      };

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

        <scroll-view scroll-y className="mmk-drawer-scroll">
          {activeSection === 'control' ? (
            <view className="mmk-drawer-body">
              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <text className="mmk-studio-title">多面骰检定台</text>
                  <text className="mmk-editorial-micro">POLYHEDRAL ROLLER</text>
                </view>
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
                {diceHistory.length > 0 ? (
                  <view className="mmk-history-row">
                    {diceHistory.slice(0, 6).map((item) => (
                      <view key={item.id} className="mmk-history-pill">
                        <text className="mmk-history-text">
                          {`${item.formula.toUpperCase()} · ${item.value}`}
                        </text>
                      </view>
                    ))}
                  </view>
                ) : (
                  <text className="mmk-studio-muted">
                    轻点任意多面骰，结果将以黄铜徽章浮层呈现于主视口。
                  </text>
                )}
              </view>

              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <text className="mmk-studio-title">
                    {`战术格位 mini-map · 当前 ${gridCoord}`}
                  </text>
                  <view className="mmk-mini-pill-btn" bindtap={onResetCamera}>
                    <text className="mmk-mini-pill-text">归中 D5</text>
                  </view>
                </view>
                <view className="mmk-tactical-grid">
                  {GRID_ROWS.map((row) => (
                    <view key={`row-${row}`} className="mmk-tactical-row">
                      {GRID_COLS.map((colLabel, colIdx) => {
                        const isHere =
                          gridPos.col === colIdx && gridPos.row === row;
                        return (
                          <view
                            key={`${colLabel}${row}`}
                            data-testid={`grid-${colLabel}${row}`}
                            className={
                              isHere
                                ? 'mmk-grid-cell mmk-grid-cell-active'
                                : 'mmk-grid-cell'
                            }
                            bindtap={() => onMoveToGrid(colIdx, row)}
                          >
                            <text className="mmk-grid-cell-text">
                              {`${colLabel}${row}`}
                            </text>
                          </view>
                        );
                      })}
                    </view>
                  ))}
                </view>
              </view>

              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <text className="mmk-studio-title">三轴精密校准</text>
                  <text className="mmk-editorial-micro">CALIBRATION</text>
                </view>
                <view className="mmk-calib-row">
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
            </view>
          ) : null}

          {activeSection === 'worldbooks' && activeWorldbook ? (
            <view className="mmk-drawer-body">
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
                  {filteredBooks.map((book) => {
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
                          <text className="mmk-studio-item-title">
                            {`${book.titleZh}  ·  ${book.titleEn}`}
                          </text>
                          <text className="mmk-editorial-micro">
                            {isActive ? '当前挂载' : '轻点切换'}
                          </text>
                        </view>
                        <text className="mmk-studio-muted">{book.summary}</text>
                      </view>
                    );
                  })}
                </view>
              </view>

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
                  </view>
                  <view className="mmk-mini-pill-btn" bindtap={onToggleLive}>
                    <text className="mmk-mini-pill-text">
                      {telemetry.isLive ? '切至待机' : '恢复连接'}
                    </text>
                  </view>
                </view>

                <view className="mmk-diag-grid">
                  <view className="mmk-diag-tile">
                    <text className="mmk-editorial-micro">BATTERY</text>
                    <text className="mmk-diag-val">{`${telemetry.batteryPercent}%`}</text>
                  </view>
                  <view className="mmk-diag-tile">
                    <text className="mmk-editorial-micro">RESOLUTION</text>
                    <text className="mmk-diag-val">{telemetry.resolution}</text>
                  </view>
                  <view className="mmk-diag-tile">
                    <text className="mmk-editorial-micro">CHASSIS</text>
                    <text className="mmk-diag-val">{`SPD ${telemetry.speed}%`}</text>
                  </view>
                  <view className="mmk-diag-tile">
                    <text className="mmk-editorial-micro">GRID</text>
                    <text className="mmk-diag-val">{gridCoord}</text>
                  </view>
                </view>
              </view>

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

              <view className="mmk-studio-card">
                <view className="mmk-studio-head">
                  <text className="mmk-studio-title">硬件遥测日志</text>
                  <text className="mmk-editorial-micro">LIVE CONSOLE</text>
                </view>
                {commandLogs.length > 0 ? (
                  <view className="mmk-log-list">
                    {commandLogs.slice(0, 8).map((line, idx) => (
                      <text key={`log-${idx}`} className="mmk-log-line">
                        {line}
                      </text>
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
