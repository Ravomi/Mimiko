import { useCallback, useEffect, useMemo, useRef, useState } from '@lynx-js/react';
import {
  DEFAULT_PERSONAS,
  DEFAULT_WORLDBOOKS,
  INITIAL_TELEMETRY,
  createMockAiOrchestrator,
  createMockDeviceBridge,
  resolveBreakpoint,
  rollD20,
} from '@mimiko/core';
import type {
  BreakpointMode,
  DiceRollResult,
  HostBridgeLike,
  HostPlatform,
  MiniAction,
  MobileTab,
  Persona,
  TelemetryState,
  VideoFeedMode,
} from '@mimiko/core';
import { CommandBar } from '../modules/CommandBar';
import { MiniControlPanel } from '../modules/MiniControlPanel';
import { NavRail } from '../modules/NavRail';
import { POVViewport } from '../modules/POVViewport';
import { PersonaPanel } from '../modules/PersonaPanel';
import { WorldbookDeck } from '../modules/WorldbookDeck';
import '../theme/tokens.css';
import './MimikoApp.css';

export interface MimikoAppProps {
  hostPlatform?: HostPlatform;
  initialViewport?: { width: number; height: number };
}

interface LayoutChangeEventLike {
  detail?: {
    width?: number;
    height?: number;
  };
}

interface GlobalPropsLike {
  viewportWidth?: number;
  viewportHeight?: number;
}

interface GlobalEventEmitterLike {
  addListener?: (eventName: string, listener: (payload: unknown) => void) => void;
  removeListener?: (eventName: string, listener: (payload: unknown) => void) => void;
}

function callNativeBridge(
  method: string,
  params: unknown,
  callback?: (response: unknown) => void
): boolean {
  'background only';
  if (typeof NativeModules === 'undefined' || !NativeModules?.bridge) {
    return false;
  }
  NativeModules.bridge.call(
    method,
    (params ?? {}) as Record<string, unknown>,
    callback ?? (() => {})
  );
  return true;
}

const SAFE_HOST_BRIDGE: HostBridgeLike = {
  call(method, params, callback) {
    'background only';
    callNativeBridge(method, params, callback);
  },
};

function getInitialViewport(): { width: number; height: number } {
  const gp =
    typeof lynx !== 'undefined'
      ? (lynx.__globalProps as GlobalPropsLike | undefined)
      : undefined;
  if (
    gp &&
    typeof gp.viewportWidth === 'number' &&
    gp.viewportWidth > 0 &&
    typeof gp.viewportHeight === 'number' &&
    gp.viewportHeight > 0
  ) {
    return { width: gp.viewportWidth, height: gp.viewportHeight };
  }

  if (typeof SystemInfo !== 'undefined' && SystemInfo.pixelWidth > 0) {
    const ratio = SystemInfo.pixelRatio > 0 ? SystemInfo.pixelRatio : 1;
    return {
      width: SystemInfo.pixelWidth / ratio,
      height: SystemInfo.pixelHeight / ratio,
    };
  }

  return { width: 1280, height: 720 };
}

const MOBILE_TABS: Array<{ id: MobileTab; label: string }> = [
  { id: 'view', label: '视角' },
  { id: 'control', label: '控制' },
  { id: 'personas', label: '人设' },
  { id: 'worldbooks', label: '世界书' },
];

export function MimikoApp({
  hostPlatform = 'desktop',
  initialViewport,
}: MimikoAppProps) {
  const [viewport, setViewport] = useState<{ width: number; height: number }>(
    () => initialViewport ?? getInitialViewport()
  );
  const mode: BreakpointMode = resolveBreakpoint(
    viewport.width,
    viewport.height
  );

  const [telemetry, setTelemetry] = useState<TelemetryState>(INITIAL_TELEMETRY);
  const [activeAction, setActiveAction] = useState<MiniAction | null>(null);
  const [personas, setPersonas] = useState<Persona[]>(() =>
    DEFAULT_PERSONAS.map((p) => ({ ...p }))
  );
  const [activePersonaId, setActivePersonaId] = useState<string>(
    DEFAULT_PERSONAS[0]?.id || 'bard'
  );
  const [activeWorldbookId, setActiveWorldbookId] = useState<string>(
    DEFAULT_WORLDBOOKS[0]?.id || 'faerun'
  );
  const [mobileTab, setMobileTab] = useState<MobileTab>('view');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [gridPos, setGridPos] = useState<{ col: number; row: number }>({
    col: 3,
    row: 5,
  });
  const [cameraZoom, setCameraZoom] = useState<number>(1.0);
  const [hopOffset, setHopOffset] = useState<number>(0);
  const hopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [feedMode, setFeedMode] = useState<VideoFeedMode>('artwork');
  const gridCoord = `${'ABCDEFGH'[gridPos.col] || 'D'}${gridPos.row}`;
  const feedModeRef = useRef<VideoFeedMode>('artwork');
  const [webcamStatus, setWebcamStatus] = useState<string>('');
  const [toastTitle, setToastTitle] = useState<string | undefined>(undefined);
  const [toastText, setToastText] = useState<string | null>(null);
  const [toastDice, setToastDice] = useState<DiceRollResult | null>(null);

  const deviceBridge = useMemo(
    () => createMockDeviceBridge(INITIAL_TELEMETRY, SAFE_HOST_BRIDGE),
    []
  );
  const aiOrchestrator = useMemo(() => createMockAiOrchestrator(), []);

  useEffect(() => {
    'background only';
    if (typeof lynx === 'undefined' || !lynx.getJSModule) {
      return;
    }
    const emitter = lynx.getJSModule(
      'GlobalEventEmitter'
    ) as GlobalEventEmitterLike | undefined;
    if (!emitter?.addListener) {
      return;
    }
    const onResize = (payload: unknown) => {
      const data = (Array.isArray(payload) ? payload[0] : payload) as
        | { width?: number; height?: number }
        | undefined;
      if (
        data &&
        typeof data.width === 'number' &&
        data.width > 0 &&
        typeof data.height === 'number' &&
        data.height > 0
      ) {
        setViewport((prev) => {
          if (
            Math.abs(prev.width - data.width!) < 4 &&
            Math.abs(prev.height - data.height!) < 4
          ) {
            return prev;
          }
          return { width: data.width!, height: data.height! };
        });
      }
    };
    emitter.addListener('mimiko:viewport-resize', onResize);
    return () => {
      emitter.removeListener?.('mimiko:viewport-resize', onResize);
      if (hopTimerRef.current) {
        clearTimeout(hopTimerRef.current);
      }
    };
  }, []);

  const handleLayoutChange = useCallback((event: LayoutChangeEventLike) => {
    const w = event?.detail?.width;
    const h = event?.detail?.height;
    if (typeof w === 'number' && w > 0 && typeof h === 'number' && h > 0) {
      setViewport((prev) => {
        if (Math.abs(prev.width - w) < 4 && Math.abs(prev.height - h) < 4) {
          return prev;
        }
        return { width: w, height: h };
      });
    }
  }, []);

  const handleToggleLive = useCallback(async () => {
    'background only';
    if (telemetry.isLive) {
      await deviceBridge.disconnect();
    } else {
      await deviceBridge.connect(telemetry.deviceId);
    }
    const next = deviceBridge.getTelemetry();
    setTelemetry(next);
    setToastDice(null);
    setToastTitle(`${next.deviceId} · 连接状态`);
    setToastText(
      next.isLive
        ? '已恢复 LIVE 仿真遥测连接。'
        : '已切换为 STANDBY 待机模式，点击状态条可随时恢复。'
    );
  }, [deviceBridge, telemetry.deviceId, telemetry.isLive]);

  const handleAction = useCallback(
    async (action: MiniAction) => {
      'background only';
      setActiveAction(action);
      const next = await deviceBridge.sendAction(action);
      setTelemetry(next);

      if (action === 'forward') {
        setGridPos((p) => ({ col: p.col, row: Math.max(1, p.row - 1) }));
        setCameraZoom((z) => Math.min(1.22, Number((z + 0.04).toFixed(2))));
      } else if (action === 'backward') {
        setGridPos((p) => ({ col: p.col, row: Math.min(8, p.row + 1) }));
        setCameraZoom((z) => Math.max(1.0, Number((z - 0.04).toFixed(2))));
      } else if (action === 'turn_left') {
        setGridPos((p) => ({ col: Math.max(0, p.col - 1), row: p.row }));
      } else if (action === 'turn_right') {
        setGridPos((p) => ({ col: Math.min(7, p.col + 1), row: p.row }));
      } else if (action === 'hop') {
        setHopOffset(-10);
        if (hopTimerRef.current) {
          clearTimeout(hopTimerRef.current);
        }
        hopTimerRef.current = setTimeout(() => {
          setHopOffset(0);
        }, 220);
      }

      setToastDice(null);
      setToastTitle(`Mini-01 · ${hostPlatform.toUpperCase()}`);
      setToastText(next.lastActionLabel || '指令已发送');
    },
    [deviceBridge, hostPlatform]
  );

  const handleSpeedChange = useCallback(
    async (speed: number) => {
      'background only';
      const next = await deviceBridge.setSpeed(speed);
      setTelemetry(next);
    },
    [deviceBridge]
  );

  const handlePitchChange = useCallback(
    async (angle: number) => {
      'background only';
      const next = await deviceBridge.setPitch(angle);
      setTelemetry(next);
    },
    [deviceBridge]
  );

  const handleRollD20 = useCallback(() => {
    const result = rollD20();
    setToastText(null);
    setToastTitle('D20 检定');
    setToastDice(result);
  }, []);

  const handleSubmitPrompt = useCallback(
    async (text: string) => {
      'background only';
      const persona =
        personas.find((p) => p.id === activePersonaId) || personas[0]!;
      const worldbook = DEFAULT_WORLDBOOKS.find(
        (w) => w.id === activeWorldbookId
      );
      const reply = await aiOrchestrator.sendPrompt({
        text,
        persona,
        worldbook,
      });
      setToastDice(null);
      setToastTitle(persona.nameZh);
      setToastText(reply.content);
    },
    [activePersonaId, activeWorldbookId, aiOrchestrator, personas]
  );

  const handleToggleVoice = useCallback(async () => {
    'background only';
    if (!isListening) {
      setIsListening(true);
      setActiveAction('voice_chat');
      setToastDice(null);
      setToastTitle('语音互动 · 聆听中');
      setToastText('正在模拟采集语音指令，再次点击「聆听中...」结束并发送。');
      return;
    }
    setIsListening(false);
    await handleSubmitPrompt('通过语音询问当前局势');
  }, [handleSubmitPrompt, isListening]);

  const handleInteract = useCallback(async () => {
    'background only';
    setActiveAction('interact');
    const nextTelemetry = await deviceBridge.sendAction('interact');
    setTelemetry(nextTelemetry);
    const current =
      personas.find((p) => p.id === activePersonaId) || personas[0]!;
    const boosted = Math.min(100, current.affinityPercent + 2);
    setPersonas((prev) =>
      prev.map((p) =>
        p.id === current.id ? { ...p, affinityPercent: boosted } : p
      )
    );
    setToastDice(null);
    setToastTitle(`${current.nameZh} · 互动反馈`);
    setToastText(`微缩模型轻轻点头致意，契合度提升至 ${boosted}%！`);
  }, [activePersonaId, deviceBridge, personas]);

  const handleSelectPersona = useCallback(
    (personaId: string) => {
      setActivePersonaId(personaId);
      const target = personas.find((p) => p.id === personaId);
      if (target) {
        setToastDice(null);
        setToastTitle('人设已切换');
        setToastText(`${target.nameZh}（${target.voiceStyle}）`);
      }
    },
    [personas]
  );

  const handleCyclePersona = useCallback(() => {
    const idx = personas.findIndex((p) => p.id === activePersonaId);
    const next = personas[(idx + 1) % personas.length] || personas[0]!;
    handleSelectPersona(next.id);
  }, [activePersonaId, handleSelectPersona, personas]);

  const handleSelectWorldbook = useCallback((entryId: string) => {
    setActiveWorldbookId(entryId);
    const entry = DEFAULT_WORLDBOOKS.find((w) => w.id === entryId);
    if (entry) {
      setToastDice(null);
      setToastTitle(`世界书 · ${entry.titleZh}`);
      setToastText(entry.summary);
    }
  }, []);

  const handleCycleWorldbook = useCallback(() => {
    const idx = DEFAULT_WORLDBOOKS.findIndex((w) => w.id === activeWorldbookId);
    const next =
      DEFAULT_WORLDBOOKS[(idx + 1) % DEFAULT_WORLDBOOKS.length] ||
      DEFAULT_WORLDBOOKS[0]!;
    handleSelectWorldbook(next.id);
  }, [activeWorldbookId, handleSelectWorldbook]);

  const handleBrandTap = useCallback(() => {
    setMobileTab('view');
    setSidebarCollapsed(false);
    setToastDice(null);
    setToastTitle('Mimiko v0.1.0');
    setToastText(`当前宿主：${hostPlatform.toUpperCase()} · ${mode.toUpperCase()} 布局已就绪`);
  }, [hostPlatform, mode]);

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const handleToggleFeedMode = useCallback(() => {
    'background only';
    const current = feedModeRef.current;
    const next: VideoFeedMode =
      current === 'artwork'
        ? 'webcam'
        : current === 'webcam'
          ? 'stream'
          : 'artwork';
    feedModeRef.current = next;
    setFeedMode(next);

    if (next === 'webcam') {
      const hasBridge = callNativeBridge(
        'camera.toggle',
        { enabled: true },
        (res: unknown) => {
          const info = res as { active?: boolean; message?: string } | undefined;
          setWebcamStatus(
            info?.message ||
              (info?.active
                ? '本地摄像头预览已开启（点击切换回仿真视角）'
                : '当前环境无可用摄像头，点击切换回仿真视角')
          );
        }
      );
      setWebcamStatus(
        hasBridge
          ? '正在请求本地摄像头插槽...'
          : '当前宿主暂未挂载本地摄像头桥接，点击返回仿真视角'
      );
    } else if (next === 'artwork') {
      callNativeBridge('camera.toggle', { enabled: false }, () => {});
      setWebcamStatus('');
    } else {
      callNativeBridge('camera.toggle', { enabled: false }, () => {});
      setWebcamStatus('Phase 4 将接入 Mini-01 低延迟 WebRTC / MJPEG 视频流');
    }
  }, []);

  const handleDismissToast = useCallback(() => {
    setToastText(null);
    setToastDice(null);
  }, []);

  const showMobileControl = mobileTab === 'view' || mobileTab === 'control';
  const showMobilePersonas = mobileTab === 'view' || mobileTab === 'personas';
  const showMobileWorldbooks =
    mobileTab === 'view' || mobileTab === 'worldbooks';
  const compactMobile = mode === 'mobile' && viewport.height < 720;

  return (
    <view className="mmk-root" bindlayoutchange={handleLayoutChange}>
      {mode === 'mobile' ? (
        <view className="mmk-shell-mobile">
          <view className="mmk-mobile-topbar">
            <view className="mmk-live-pill" bindtap={handleToggleLive}>
              <view
                className={
                  telemetry.isLive
                    ? 'mmk-live-dot'
                    : 'mmk-live-dot mmk-live-dot-off'
                }
              />
              <text className="mmk-live-text">
                {`${telemetry.isLive ? 'LIVE' : 'STANDBY'} · ${telemetry.deviceId} · 格位 ${gridCoord}`}
              </text>
            </view>
            <text className="mmk-live-meta">{`${telemetry.batteryPercent}%`}</text>
          </view>

          <POVViewport
            telemetry={telemetry}
            feedMode={feedMode}
            webcamStatus={webcamStatus}
            cameraZoom={cameraZoom}
            hopOffset={hopOffset}
            gridCoord={gridCoord}
            isMobile
            compactMobile={compactMobile}
            toastTitle={toastTitle}
            toastText={toastText}
            toastDice={toastDice}
            onToggleLive={handleToggleLive}
            onToggleFeedMode={handleToggleFeedMode}
            onDismissToast={handleDismissToast}
          />

          <scroll-view scroll-y className="mmk-mobile-body">
            {showMobileControl ? (
              <MiniControlPanel
                variant="touch"
                telemetry={telemetry}
                activeAction={activeAction}
                focused={mobileTab === 'control'}
                isListening={isListening}
                onAction={handleAction}
                onRollD20={handleRollD20}
                onToggleVoice={handleToggleVoice}
                onInteract={handleInteract}
                onChangeSpeed={handleSpeedChange}
                onChangePitch={handlePitchChange}
              />
            ) : null}

            {showMobilePersonas ? (
              <PersonaPanel
                personas={personas}
                activePersonaId={activePersonaId}
                horizontal
                detailed={mobileTab === 'personas'}
                focused={mobileTab === 'personas'}
                onSelectPersona={handleSelectPersona}
                onCyclePersona={handleCyclePersona}
              />
            ) : null}

            {showMobileWorldbooks ? (
              <WorldbookDeck
                entries={DEFAULT_WORLDBOOKS}
                activeId={activeWorldbookId}
                horizontal
                detailed={mobileTab === 'worldbooks'}
                focused={mobileTab === 'worldbooks'}
                onSelectEntry={handleSelectWorldbook}
                onCycleEntry={handleCycleWorldbook}
              />
            ) : null}

            <view style={{ height: '12px' }} />
          </scroll-view>

          <view className="mmk-mobile-cmd">
            <CommandBar
              placeholder="输入或语音指令对话..."
              onSubmitPrompt={handleSubmitPrompt}
            />
          </view>

          <view className="mmk-tabbar">
            {MOBILE_TABS.map((tab) => {
              const isActive = mobileTab === tab.id;
              return (
                <view
                  key={tab.id}
                  className="mmk-tab"
                  bindtap={() => setMobileTab(tab.id)}
                >
                  <text
                    className={
                      isActive
                        ? 'mmk-tab-text mmk-tab-text-active'
                        : 'mmk-tab-text'
                    }
                  >
                    {tab.label}
                  </text>
                  <view
                    className={
                      isActive
                        ? 'mmk-tab-indicator'
                        : 'mmk-tab-indicator mmk-tab-indicator-off'
                    }
                  />
                </view>
              );
            })}
          </view>
        </view>
      ) : (
        <view className="mmk-shell-wide">
          <NavRail
            compact={mode === 'tablet'}
            sidebarCollapsed={sidebarCollapsed}
            activeTab={mobileTab}
            onSelectTab={setMobileTab}
            onBrandTap={handleBrandTap}
            onToggleSidebar={handleToggleSidebar}
            onCyclePersona={handleCyclePersona}
          />

          <view className="mmk-center">
            <POVViewport
              telemetry={telemetry}
              feedMode={feedMode}
              webcamStatus={webcamStatus}
              cameraZoom={cameraZoom}
              hopOffset={hopOffset}
              gridCoord={gridCoord}
              toastTitle={toastTitle}
              toastText={toastText}
              toastDice={toastDice}
              onToggleLive={handleToggleLive}
              onToggleFeedMode={handleToggleFeedMode}
              onDismissToast={handleDismissToast}
            >
              <view
                className={
                  mode === 'tablet'
                    ? 'mmk-float-bottom-left mmk-float-bottom-left-tablet'
                    : 'mmk-float-bottom-left'
                }
              >
                <CommandBar
                  showQuickPrompts={mode === 'desktop'}
                  placeholder="输入指令或语音对话..."
                  onSubmitPrompt={handleSubmitPrompt}
                />
              </view>

              {mode === 'desktop' ? (
                <view className="mmk-float-bottom-right">
                  <MiniControlPanel
                    variant="floating"
                    telemetry={telemetry}
                    activeAction={activeAction}
                    focused={mobileTab === 'control'}
                    isListening={isListening}
                    onAction={handleAction}
                    onRollD20={handleRollD20}
                    onToggleVoice={handleToggleVoice}
                    onInteract={handleInteract}
                    onChangeSpeed={handleSpeedChange}
                    onChangePitch={handlePitchChange}
                  />
                </view>
              ) : null}
            </POVViewport>

            {mode === 'tablet' ? (
              <MiniControlPanel
                variant="docked"
                telemetry={telemetry}
                activeAction={activeAction}
                focused={mobileTab === 'control'}
                isListening={isListening}
                onAction={handleAction}
                onRollD20={handleRollD20}
                onToggleVoice={handleToggleVoice}
                onInteract={handleInteract}
                onChangeSpeed={handleSpeedChange}
                onChangePitch={handlePitchChange}
              />
            ) : null}
          </view>

          {!sidebarCollapsed ? (
            <view
              className={
                mode === 'tablet'
                  ? 'mmk-sidebar mmk-sidebar-tablet'
                  : 'mmk-sidebar'
              }
            >
              <PersonaPanel
                personas={personas}
                activePersonaId={activePersonaId}
                focused={mobileTab === 'personas'}
                onSelectPersona={handleSelectPersona}
                onCyclePersona={handleCyclePersona}
              />
              <WorldbookDeck
                entries={DEFAULT_WORLDBOOKS}
                activeId={activeWorldbookId}
                focused={mobileTab === 'worldbooks'}
                onSelectEntry={handleSelectWorldbook}
                onCycleEntry={handleCycleWorldbook}
              />
            </view>
          ) : null}
        </view>
      )}
    </view>
  );
}
