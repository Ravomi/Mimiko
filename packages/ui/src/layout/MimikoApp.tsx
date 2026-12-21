import { useCallback, useEffect, useMemo, useState } from '@lynx-js/react';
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
  HostPlatform,
  MiniAction,
  MobileTab,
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

function getInitialViewport(): { width: number; height: number } {
  const gp = (typeof lynx !== 'undefined'
    ? (lynx.__globalProps as GlobalPropsLike | undefined)
    : undefined);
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

export function MimikoApp({ hostPlatform = 'desktop' }: MimikoAppProps) {
  const [viewport, setViewport] = useState<{ width: number; height: number }>(
    getInitialViewport
  );
  const mode: BreakpointMode = resolveBreakpoint(
    viewport.width,
    viewport.height
  );

  const [telemetry, setTelemetry] = useState<TelemetryState>(INITIAL_TELEMETRY);
  const [activeAction, setActiveAction] = useState<MiniAction | null>(null);
  const [activePersonaId, setActivePersonaId] = useState<string>(
    DEFAULT_PERSONAS[0]?.id || 'bard'
  );
  const [activeWorldbookId, setActiveWorldbookId] = useState<string>(
    DEFAULT_WORLDBOOKS[0]?.id || 'faerun'
  );
  const [mobileTab, setMobileTab] = useState<MobileTab>('view');
  const [feedMode, setFeedMode] = useState<VideoFeedMode>('artwork');
  const [webcamStatus, setWebcamStatus] = useState<string>('');
  const [toastTitle, setToastTitle] = useState<string | undefined>(undefined);
  const [toastText, setToastText] = useState<string | null>(null);
  const [toastDice, setToastDice] = useState<DiceRollResult | null>(null);

  const deviceBridge = useMemo(() => {
    const hostBridge =
      typeof NativeModules !== 'undefined' ? NativeModules?.bridge : undefined;
    return createMockDeviceBridge(INITIAL_TELEMETRY, hostBridge);
  }, []);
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
        setViewport({ width: data.width, height: data.height });
      }
    };
    emitter.addListener('mimiko:viewport-resize', onResize);
    return () => {
      emitter.removeListener?.('mimiko:viewport-resize', onResize);
    };
  }, []);

  const handleLayoutChange = useCallback((event: LayoutChangeEventLike) => {
    const w = event?.detail?.width;
    const h = event?.detail?.height;
    if (typeof w === 'number' && w > 0 && typeof h === 'number' && h > 0) {
      setViewport((prev) => {
        if (Math.abs(prev.width - w) < 2 && Math.abs(prev.height - h) < 2) {
          return prev;
        }
        return { width: w, height: h };
      });
    }
  }, []);

  const handleAction = useCallback(
    async (action: MiniAction) => {
      'background only';
      setActiveAction(action);
      const next = await deviceBridge.sendAction(action);
      setTelemetry(next);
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
        DEFAULT_PERSONAS.find((p) => p.id === activePersonaId) ||
        DEFAULT_PERSONAS[0]!;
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
    [activePersonaId, activeWorldbookId, aiOrchestrator]
  );

  const handleToggleFeedMode = useCallback(() => {
    'background only';
    setFeedMode((prev) => {
      const next: VideoFeedMode =
        prev === 'artwork'
          ? 'webcam'
          : prev === 'webcam'
            ? 'stream'
            : 'artwork';
      const bridge =
        typeof NativeModules !== 'undefined' ? NativeModules?.bridge : undefined;
      if (next === 'webcam' && bridge) {
        setWebcamStatus('正在请求本地摄像头插槽...');
        bridge.call('camera.toggle', { enabled: true }, (res: unknown) => {
          const info = res as { active?: boolean; message?: string } | undefined;
          setWebcamStatus(
            info?.message ||
              (info?.active
                ? '本地摄像头预览已开启（点击切换回仿真视角）'
                : '当前环境无可用摄像头，点击切换回仿真视角')
          );
        });
      } else if (next === 'artwork' && bridge) {
        bridge.call('camera.toggle', { enabled: false }, () => {});
        setWebcamStatus('');
      } else if (next === 'stream') {
        setWebcamStatus('Phase 4 将接入 Mini-01 低延迟 WebRTC / MJPEG 视频流');
      } else {
        setWebcamStatus('当前宿主暂未挂载本地摄像头桥接，点击返回仿真视角');
      }
      return next;
    });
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
            <view className="mmk-live-pill">
              <view
                className={
                  telemetry.isLive
                    ? 'mmk-live-dot'
                    : 'mmk-live-dot mmk-live-dot-off'
                }
              />
              <text className="mmk-live-text">
                {`${telemetry.deviceId} · ${telemetry.cameraLabel} · ${telemetry.resolution}`}
              </text>
            </view>
            <text className="mmk-live-meta">{`${telemetry.batteryPercent}%`}</text>
          </view>

          <POVViewport
            telemetry={telemetry}
            feedMode={feedMode}
            webcamStatus={webcamStatus}
            isMobile
            compactMobile={compactMobile}
            toastTitle={toastTitle}
            toastText={toastText}
            toastDice={toastDice}
            onToggleFeedMode={handleToggleFeedMode}
            onDismissToast={handleDismissToast}
          />

          <scroll-view scroll-y className="mmk-mobile-body">
            {showMobileControl ? (
              <MiniControlPanel
                variant="touch"
                telemetry={telemetry}
                activeAction={activeAction}
                onAction={handleAction}
                onRollD20={handleRollD20}
                onChangeSpeed={handleSpeedChange}
                onChangePitch={handlePitchChange}
              />
            ) : null}

            {showMobilePersonas ? (
              <PersonaPanel
                personas={DEFAULT_PERSONAS}
                activePersonaId={activePersonaId}
                horizontal
                onSelectPersona={setActivePersonaId}
              />
            ) : null}

            {showMobileWorldbooks ? (
              <WorldbookDeck
                entries={DEFAULT_WORLDBOOKS}
                activeId={activeWorldbookId}
                horizontal
                onSelectEntry={setActiveWorldbookId}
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
            activeTab={mobileTab}
            onSelectTab={setMobileTab}
            onToggleFeed={handleToggleFeedMode}
          />

          <view className="mmk-center">
            <POVViewport
              telemetry={telemetry}
              feedMode={feedMode}
              webcamStatus={webcamStatus}
              toastTitle={toastTitle}
              toastText={toastText}
              toastDice={toastDice}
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
                    onAction={handleAction}
                    onRollD20={handleRollD20}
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
                onAction={handleAction}
                onRollD20={handleRollD20}
                onChangeSpeed={handleSpeedChange}
                onChangePitch={handlePitchChange}
              />
            ) : null}
          </view>

          <view
            className={
              mode === 'tablet'
                ? 'mmk-sidebar mmk-sidebar-tablet'
                : 'mmk-sidebar'
            }
          >
            <PersonaPanel
              personas={DEFAULT_PERSONAS}
              activePersonaId={activePersonaId}
              focused={mobileTab === 'personas'}
              onSelectPersona={setActivePersonaId}
            />
            <WorldbookDeck
              entries={DEFAULT_WORLDBOOKS}
              activeId={activeWorldbookId}
              focused={mobileTab === 'worldbooks'}
              onSelectEntry={setActiveWorldbookId}
            />
          </view>
        </view>
      )}
    </view>
  );
}
