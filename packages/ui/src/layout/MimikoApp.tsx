import { useCallback, useEffect, useMemo, useRef, useState } from '@lynx-js/react';
import {
  DEFAULT_PERSONAS,
  DEFAULT_SCENE_POSE,
  DEFAULT_WORLDBOOKS,
  INITIAL_CHAT_FEED,
  INITIAL_TELEMETRY,
  SCENE_LANDMARKS,
  clampFloat,
  computeStageLayout,
  createMockAiOrchestrator,
  createMockDeviceBridge,
  gridPosToPose,
  panScenePose,
  poseToGridCoord,
  poseToGridPos,
  resolveBreakpoint,
  rollD20WithMode,
  rollPolyhedral,
  stepScenePose,
} from '@mimiko/core';
import type {
  BreakpointMode,
  ChatMessage,
  DiceRollMode,
  DiceRollResult,
  HostBridgeLike,
  HostPlatform,
  LedTheme,
  MiniAction,
  Persona,
  PolyhedralSides,
  SceneLandmark,
  SceneMoveDir,
  ScenePose,
  SkillCheckPreset,
  StageBox,
  TelemetryState,
  VideoFeedMode,
  WorldbookEntry,
  WorkspaceSection,
} from '@mimiko/core';
import { CommandBar } from '../modules/CommandBar';
import { MiniControlPanel } from '../modules/MiniControlPanel';
import { NavRail } from '../modules/NavRail';
import { POVViewport } from '../modules/POVViewport';
import { PersonaPanel } from '../modules/PersonaPanel';
import { WorldbookDeck } from '../modules/WorldbookDeck';
import { WorkspaceDrawer } from '../modules/WorkspaceDrawer';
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

function boxToStyle(box: StageBox) {
  return {
    left: `${box.left.toFixed(1)}px`,
    top: `${box.top.toFixed(1)}px`,
    width: `${box.width.toFixed(1)}px`,
    height: `${box.height.toFixed(1)}px`,
    borderRadius: `${box.borderRadius.toFixed(1)}px`,
    opacity: Number(box.opacity.toFixed(3)),
    zIndex: box.zIndex,
    pointerEvents: (box.opacity < 0.05 ? 'none' : 'auto') as 'none' | 'auto',
  };
}

const LED_LABELS: Record<LedTheme, string> = {
  amber: '琥珀营火',
  arcane: '奥术幽蓝',
  moss: '苔林翠绿',
};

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
  const actionPulseRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [personas, setPersonas] = useState<Persona[]>(() =>
    DEFAULT_PERSONAS.map((p) => ({ ...p }))
  );
  const [activePersonaId, setActivePersonaId] = useState<string>(
    DEFAULT_PERSONAS[0]?.id || 'bard'
  );
  const [worldbooks, setWorldbooks] = useState<WorldbookEntry[]>(() =>
    DEFAULT_WORLDBOOKS.map((w) => ({ ...w, tags: [...w.tags] }))
  );
  const [activeWorldbookId, setActiveWorldbookId] = useState<string>(
    DEFAULT_WORLDBOOKS[0]?.id || 'faerun'
  );
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('view');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [scenePose, setScenePose] = useState<ScenePose>(DEFAULT_SCENE_POSE);
  const [strideBob, setStrideBob] = useState<number>(0);
  const [hopOffset, setHopOffset] = useState<number>(0);
  const hopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const strideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [feedMode, setFeedMode] = useState<VideoFeedMode>('artwork');
  const gridPos = useMemo(() => poseToGridPos(scenePose), [scenePose]);
  const gridCoord = useMemo(() => poseToGridCoord(scenePose), [scenePose]);
  const feedModeRef = useRef<VideoFeedMode>('artwork');
  const [webcamStatus, setWebcamStatus] = useState<string>('');
  const [toastTitle, setToastTitle] = useState<string | undefined>(undefined);
  const [toastText, setToastText] = useState<string | null>(null);
  const [toastDice, setToastDice] = useState<DiceRollResult | null>(null);
  const [diceHistory, setDiceHistory] = useState<DiceRollResult[]>([]);
  const [lastDiceSides, setLastDiceSides] = useState<PolyhedralSides>(20);
  const [rollMode, setRollMode] = useState<DiceRollMode>('normal');
  const [diceModifier, setDiceModifier] = useState<number>(0);
  const [ledTheme, setLedTheme] = useState<LedTheme>('amber');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() =>
    INITIAL_CHAT_FEED.map((m) => ({ ...m }))
  );
  const [latestNarrative, setLatestNarrative] = useState<string>(
    '古井方向传来潮汐回响，点击地标或使用 WASD 即可靠近调查。'
  );
  const [commandLogs, setCommandLogs] = useState<string[]>([
    '[INIT] Mini-01 胸前摄像头 1080p 仿真遥测就绪',
    '[GRID] 初始格位 D5 · 俯仰 +12° · 航向 0°',
  ]);

  const activePersona =
    personas.find((p) => p.id === activePersonaId) || personas[0]!;

  const appendLog = useCallback((entry: string) => {
    setCommandLogs((prev) => [entry, ...prev].slice(0, 12));
  }, []);

  const flashAction = useCallback((action: MiniAction) => {
    setActiveAction(action);
    if (actionPulseRef.current) {
      clearTimeout(actionPulseRef.current);
    }
    actionPulseRef.current = setTimeout(() => {
      setActiveAction(null);
    }, 340);
  }, []);

  const triggerStrideBob = useCallback(() => {
    setStrideBob(-7);
    if (strideTimerRef.current) {
      clearTimeout(strideTimerRef.current);
    }
    strideTimerRef.current = setTimeout(() => {
      setStrideBob(0);
    }, 150);
  }, []);

  const deviceBridge = useMemo(
    () => createMockDeviceBridge(INITIAL_TELEMETRY, SAFE_HOST_BRIDGE),
    []
  );
  const aiOrchestrator = useMemo(() => createMockAiOrchestrator(), []);

  const keyNavHandlerRef = useRef<(command: string) => void>(() => {});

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
            Math.abs(prev.width - data.width!) < 1 &&
            Math.abs(prev.height - data.height!) < 1
          ) {
            return prev;
          }
          return { width: data.width!, height: data.height! };
        });
      }
    };
    const onKeyNav = (payload: unknown) => {
      const data = (Array.isArray(payload) ? payload[0] : payload) as
        | { command?: string }
        | undefined;
      if (data?.command) {
        keyNavHandlerRef.current(data.command);
      }
    };
    emitter.addListener('mimiko:viewport-resize', onResize);
    emitter.addListener('mimiko:key-nav', onKeyNav);
    return () => {
      emitter.removeListener?.('mimiko:viewport-resize', onResize);
      emitter.removeListener?.('mimiko:key-nav', onKeyNav);
      if (hopTimerRef.current) {
        clearTimeout(hopTimerRef.current);
      }
      if (strideTimerRef.current) {
        clearTimeout(strideTimerRef.current);
      }
      if (actionPulseRef.current) {
        clearTimeout(actionPulseRef.current);
      }
    };
  }, []);

  const handleLayoutChange = useCallback((event: LayoutChangeEventLike) => {
    const w = event?.detail?.width;
    const h = event?.detail?.height;
    if (typeof w === 'number' && w > 0 && typeof h === 'number' && h > 0) {
      setViewport((prev) => {
        if (Math.abs(prev.width - w) < 1 && Math.abs(prev.height - h) < 1) {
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
    appendLog(`[LINK] 状态切换 -> ${next.isLive ? 'LIVE' : 'STANDBY'}`);
    setToastDice(null);
    setToastTitle(`${next.deviceId} · 连接状态`);
    setToastText(
      next.isLive
        ? '已恢复 LIVE 仿真遥测连接。'
        : '已切换为 STANDBY 待机模式，点击状态条可随时恢复。'
    );
  }, [appendLog, deviceBridge, telemetry.deviceId, telemetry.isLive]);

  const handleMoveScene = useCallback(
    (dir: SceneMoveDir, multiplier = 1) => {
      triggerStrideBob();
      setScenePose((prev) => {
        const next = stepScenePose(prev, dir, multiplier);
        const nextCoord = poseToGridCoord(next);
        appendLog(`[MOVE] ${dir.toUpperCase()} -> 格位 ${nextCoord}`);
        return next;
      });
    },
    [appendLog, triggerStrideBob]
  );

  const handlePanScene = useCallback(
    (dx: number, dy: number) => {
      setScenePose((prev) =>
        panScenePose(prev, dx, dy, viewport.width, viewport.height)
      );
    },
    [viewport.height, viewport.width]
  );

  const handleWalkToLandmark = useCallback(
    (landmarkId: SceneLandmark['id']) => {
      const landmark = SCENE_LANDMARKS.find((lm) => lm.id === landmarkId);
      if (!landmark) return;
      triggerStrideBob();
      setScenePose({
        x: landmark.pose.x,
        z: landmark.pose.z,
        yawOffset: 0,
        pitchOffset: 0,
      });
      appendLog(`[NAV] 行走至地标 -> ${landmark.label} (${landmark.gridLabel})`);
      setLatestNarrative(landmark.note);
      setToastDice(null);
      setToastTitle(`已抵达 · ${landmark.label} (${landmark.gridLabel})`);
      setToastText(landmark.note);
    },
    [appendLog, triggerStrideBob]
  );

  const handleAction = useCallback(
    async (action: MiniAction) => {
      'background only';
      flashAction(action);
      const next = await deviceBridge.sendAction(action);
      setTelemetry(next);

      if (action === 'forward') {
        triggerStrideBob();
        setScenePose((p) => stepScenePose(p, 'forward'));
      } else if (action === 'backward') {
        triggerStrideBob();
        setScenePose((p) => stepScenePose(p, 'backward'));
      } else if (action === 'turn_left') {
        triggerStrideBob();
        setScenePose((p) => stepScenePose(p, 'left', 0.85));
      } else if (action === 'turn_right') {
        triggerStrideBob();
        setScenePose((p) => stepScenePose(p, 'right', 0.85));
      } else if (action === 'hop') {
        setHopOffset(-10);
        if (hopTimerRef.current) {
          clearTimeout(hopTimerRef.current);
        }
        hopTimerRef.current = setTimeout(() => {
          setHopOffset(0);
        }, 220);
      }

      const label = next.lastActionLabel || '指令已发送';
      appendLog(`[CMD] ${label}`);
      setToastDice(null);
      setToastTitle(`Mini-01 · ${hostPlatform.toUpperCase()}`);
      setToastText(label);
    },
    [appendLog, deviceBridge, flashAction, hostPlatform, triggerStrideBob]
  );

  const handleMoveToGrid = useCallback(
    (col: number, row: number) => {
      triggerStrideBob();
      setScenePose((prev) => {
        const next = gridPosToPose(col, row, prev);
        const label = poseToGridCoord(next);
        appendLog(`[GRID] 战术移动 -> 格位 ${label}`);
        setToastDice(null);
        setToastTitle('战术格位已定位');
        setToastText(`微缩模型已移动至格位 ${label}`);
        return next;
      });
    },
    [appendLog, triggerStrideBob]
  );

  const handleResetCamera = useCallback(() => {
    setScenePose(DEFAULT_SCENE_POSE);
    setHopOffset(0);
    setStrideBob(0);
    appendLog('[CAM] 镜头与格位已归中 -> D5');
    setLatestNarrative('已回归海岸前哨中庭中央（GRID D5），视野水平归零。');
    setToastDice(null);
    setToastTitle('镜头归中');
    setToastText('已重置为格位 D5 默认主观视角。');
  }, [appendLog]);

  keyNavHandlerRef.current = (command: string) => {
    if (command === 'forward' || command === 'backward' || command === 'left' || command === 'right') {
      handleMoveScene(command);
    } else if (command === 'turn_left' || command === 'turn_right' || command === 'hop') {
      void handleAction(command);
    } else if (command === 'reset') {
      handleResetCamera();
    }
  };

  const handleSpeedChange = useCallback(
    async (speed: number) => {
      'background only';
      const next = await deviceBridge.setSpeed(speed);
      setTelemetry(next);
      appendLog(`[SPD] 底盘速度 -> ${speed}%`);
    },
    [appendLog, deviceBridge]
  );

  const handlePitchChange = useCallback(
    async (angle: number) => {
      'background only';
      const next = await deviceBridge.setPitch(angle);
      setTelemetry(next);
      appendLog(`[PITCH] 胸前俯仰 -> ${angle}°`);
    },
    [appendLog, deviceBridge]
  );

  const handleRollDie = useCallback(
    (sides: PolyhedralSides) => {
      setLastDiceSides(sides);
      const result =
        sides === 20
          ? rollD20WithMode(rollMode, diceModifier)
          : rollPolyhedral(sides, diceModifier);
      setDiceHistory((prev) => [result, ...prev].slice(0, 10));
      appendLog(`[DICE] ${result.formula.toUpperCase()} -> ${result.value}`);
      setToastText(null);
      setToastTitle(`D${sides} 检定`);
      setToastDice(result);
    },
    [appendLog, diceModifier, rollMode]
  );

  const handleRollSkillCheck = useCallback(
    (preset: SkillCheckPreset) => {
      setLastDiceSides(20);
      const result = rollD20WithMode(rollMode, preset.modifier);
      setDiceHistory((prev) => [result, ...prev].slice(0, 10));
      appendLog(
        `[CHECK] ${preset.label} (${preset.ability}+${preset.modifier}) -> ${result.value}`
      );
      setToastText(null);
      setToastTitle(`${preset.label} 检定`);
      setToastDice(result);
    },
    [appendLog, rollMode]
  );

  const handleSelectLedTheme = useCallback(
    (theme: LedTheme) => {
      setLedTheme(theme);
      appendLog(`[LED] 底盘氛围灯 -> ${LED_LABELS[theme]}`);
      setToastDice(null);
      setToastTitle('底盘氛围灯已切换');
      setToastText(`Mini-01 灯环已切换为「${LED_LABELS[theme]}」模式。`);
    },
    [appendLog]
  );

  const handleRollD20 = useCallback(() => {
    handleRollDie(20);
  }, [handleRollDie]);

  const handleRerollDice = useCallback(() => {
    handleRollDie(lastDiceSides);
  }, [handleRollDie, lastDiceSides]);

  const handleSubmitPrompt = useCallback(
    async (text: string) => {
      'background only';
      const persona =
        personas.find((p) => p.id === activePersonaId) || personas[0]!;
      const worldbook = worldbooks.find((w) => w.id === activeWorldbookId);
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: Date.now(),
      };
      const reply = await aiOrchestrator.sendPrompt({
        text,
        persona,
        worldbook,
      });
      setChatHistory((prev) => [...prev, userMsg, reply].slice(-20));
      setLatestNarrative(reply.content);
      appendLog(`[AI] ${persona.nameZh}: ${text.slice(0, 18)}`);
      setToastDice(null);
      setToastTitle(persona.nameZh);
      setToastText(reply.content);
    },
    [activePersonaId, activeWorldbookId, aiOrchestrator, appendLog, personas, worldbooks]
  );

  const handleToggleVoice = useCallback(async () => {
    'background only';
    if (!isListening) {
      setIsListening(true);
      flashAction('voice_chat');
      appendLog('[VOICE] 开始聆听语音指令');
      setToastDice(null);
      setToastTitle('语音互动 · 聆听中');
      setToastText('正在模拟采集语音指令，再次点击「聆听中...」结束并发送。');
      return;
    }
    setIsListening(false);
    await handleSubmitPrompt('通过语音询问当前局势');
  }, [appendLog, flashAction, handleSubmitPrompt, isListening]);

  const handleInteract = useCallback(async () => {
    'background only';
    flashAction('interact');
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
    appendLog(`[ACT] 互动反馈 -> ${current.nameZh} 契合度 ${boosted}%`);
    setToastDice(null);
    setToastTitle(`${current.nameZh} · 互动反馈`);
    setToastText(`微缩模型轻轻点头致意，契合度提升至 ${boosted}%！`);
  }, [activePersonaId, appendLog, deviceBridge, flashAction, personas]);

  const handleSelectPersona = useCallback(
    (personaId: string) => {
      setActivePersonaId(personaId);
      const target = personas.find((p) => p.id === personaId);
      if (target) {
        appendLog(`[PERSONA] 切换人设 -> ${target.nameZh}`);
        setToastDice(null);
        setToastTitle('人设已切换');
        setToastText(`${target.nameZh}（${target.voiceStyle}）`);
      }
    },
    [appendLog, personas]
  );

  const handleCyclePersona = useCallback(() => {
    const idx = personas.findIndex((p) => p.id === activePersonaId);
    const next = personas[(idx + 1) % personas.length] || personas[0]!;
    handleSelectPersona(next.id);
  }, [activePersonaId, handleSelectPersona, personas]);

  const handleUpdatePersonaVoice = useCallback(
    (id: string, voiceStyle: string) => {
      setPersonas((prev) =>
        prev.map((p) => (p.id === id ? { ...p, voiceStyle } : p))
      );
      appendLog(`[VOICE] 更新音色 -> ${voiceStyle}`);
    },
    [appendLog]
  );

  const handleUpdatePersonaPrompt = useCallback(
    (id: string, prompt: string) => {
      setPersonas((prev) =>
        prev.map((p) => (p.id === id ? { ...p, systemPrompt: prompt } : p))
      );
      appendLog('[PERSONA] 已更新角色系统提示词');
    },
    [appendLog]
  );

  const handleAddPersonaPreset = useCallback(() => {
    setPersonas((prev) => {
      if (prev.some((p) => p.id === 'paladin')) {
        return prev;
      }
      const next: Persona = {
        id: 'paladin',
        nameZh: '圣武士·誓约者',
        nameEn: 'Oath Paladin',
        affinityPercent: 64,
        accent: 'brass',
        voiceStyle: '威严圣武士',
        systemPrompt:
          '你是一位恪守光辉誓约的圣武士，语调沉稳可靠，善于守护队友与裁定正义。',
      };
      return [...prev, next];
    });
    setActivePersonaId('paladin');
    appendLog('[PERSONA] 已新建角色预设：圣武士·誓约者');
  }, [appendLog]);

  const handleSelectWorldbook = useCallback(
    (entryId: string) => {
      setActiveWorldbookId(entryId);
      const entry = worldbooks.find((w) => w.id === entryId);
      if (entry) {
        appendLog(`[BOOK] 挂载世界书 -> ${entry.titleZh}`);
        setToastDice(null);
        setToastTitle(`世界书 · ${entry.titleZh}`);
        setToastText(entry.summary);
      }
    },
    [appendLog, worldbooks]
  );

  const handleCycleWorldbook = useCallback(() => {
    const idx = worldbooks.findIndex((w) => w.id === activeWorldbookId);
    const next = worldbooks[(idx + 1) % worldbooks.length] || worldbooks[0]!;
    handleSelectWorldbook(next.id);
  }, [activeWorldbookId, handleSelectWorldbook, worldbooks]);

  const handleAddWorldbookEntry = useCallback(
    (titleZh: string, summary: string) => {
      const id = `custom-${Date.now()}`;
      const newEntry: WorldbookEntry = {
        id,
        titleZh,
        titleEn: 'Custom Lore',
        summary,
        tags: ['核心设定', '地理'],
        coverTone: 'slate',
      };
      setWorldbooks((prev) => [...prev, newEntry]);
      setActiveWorldbookId(id);
      appendLog(`[BOOK] 新增词条 -> ${titleZh}`);
    },
    [appendLog]
  );

  const handleBrandTap = useCallback(() => {
    setActiveSection('view');
    setSidebarCollapsed(false);
    setToastDice(null);
    setToastTitle('Mimiko v0.1.0');
    setToastText(
      `当前宿主：${hostPlatform.toUpperCase()} · ${mode.toUpperCase()} 布局已就绪`
    );
  }, [hostPlatform, mode]);

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const applyFeedMode = useCallback(
    (next: VideoFeedMode) => {
      'background only';
      feedModeRef.current = next;
      setFeedMode(next);
      appendLog(`[CAM] 切换视频源 -> ${next.toUpperCase()}`);

      if (next === 'webcam') {
        const hasBridge = callNativeBridge(
          'camera.toggle',
          { enabled: true },
          (res: unknown) => {
            const info = res as
              | { active?: boolean; message?: string }
              | undefined;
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
    },
    [appendLog]
  );

  const handleToggleFeedMode = useCallback(() => {
    const current = feedModeRef.current;
    const next: VideoFeedMode =
      current === 'artwork'
        ? 'webcam'
        : current === 'webcam'
          ? 'stream'
          : 'artwork';
    applyFeedMode(next);
  }, [applyFeedMode]);

  const handleDismissToast = useCallback(() => {
    setToastText(null);
    setToastDice(null);
  }, []);

  const mobileLayoutTab =
    activeSection === 'device' ? 'view' : activeSection;

  const stage = useMemo(
    () =>
      computeStageLayout({
        width: viewport.width,
        height: viewport.height,
        sidebarCollapsed,
        mobileTab: mobileLayoutTab,
      }),
    [viewport.width, viewport.height, sidebarCollapsed, mobileLayoutTab]
  );

  const isMobileRegime = stage.tabletToMobile > 0.6;
  const isDesktopCorner = stage.boxes.ctrl.left > stage.boxes.pov.left + 4;
  const mobileStatusOpacity = clampFloat(
    (stage.tabletToMobile - 0.22) / 0.58,
    0,
    1
  );
  const quickPillsBottom = Math.max(
    60,
    Math.round(stage.boxes.pov.top + stage.boxes.pov.height - stage.boxes.cmd.top + 8)
  );
  const cmdPlaceholder =
    stage.desktopToTablet < 0.5
      ? '输入指令或语音对话... [按回车发送]'
      : '输入或语音指令对话...';

  const mobileDrawerTop = stage.boxes.pov.top + stage.boxes.pov.height + 6;
  const mobileDrawerBottom = viewport.height - stage.boxes.cmd.top + 6;

  return (
    <view className="mmk-root" bindlayoutchange={handleLayoutChange}>
      <view className="mmk-stage">
        {/* Mobile slim top status bar above the POV photo */}
        <view
          className="mmk-mobile-status-strip"
          style={{
            opacity: Number(mobileStatusOpacity.toFixed(2)),
            pointerEvents: mobileStatusOpacity > 0.5 ? 'auto' : 'none',
          }}
          bindtap={() =>
            setActiveSection((prev) => (prev === 'device' ? 'view' : 'device'))
          }
        >
          <view className="mmk-mobile-status-left">
            <view
              className={
                telemetry.isLive
                  ? 'mmk-live-dot'
                  : 'mmk-live-dot mmk-live-dot-off'
              }
            />
            <text className="mmk-mobile-status-text">
              {`${telemetry.deviceId} · ${telemetry.isLive ? '已连接' : '待机'} | 胸前摄像头 ${telemetry.resolution}`}
            </text>
          </view>
          <text className="mmk-mobile-status-batt">
            {`电量 ${telemetry.batteryPercent}%`}
          </text>
        </view>

        <view
          className="mmk-stage-card mmk-stage-card-pov"
          style={boxToStyle(stage.boxes.pov)}
        >
          <POVViewport
            telemetry={telemetry}
            feedMode={feedMode}
            viewportWidth={stage.boxes.pov.width}
            viewportHeight={stage.boxes.pov.height}
            quickPillsBottom={quickPillsBottom}
            mobileProgress={stage.tabletToMobile}
            sidebarCollapsed={sidebarCollapsed}
            webcamStatus={webcamStatus}
            scenePose={scenePose}
            hopOffset={hopOffset + strideBob}
            gridCoord={gridCoord}
            activePersonaName={`${activePersona.nameZh} · 旁白`}
            latestNarrative={latestNarrative}
            toastTitle={toastTitle}
            toastText={toastText}
            toastDice={toastDice}
            onToggleLive={handleToggleLive}
            onToggleFeedMode={handleToggleFeedMode}
            onResetCamera={handleResetCamera}
            onToggleSidebar={handleToggleSidebar}
            onRerollDice={handleRerollDice}
            onDismissToast={handleDismissToast}
            onMoveScene={handleMoveScene}
            onPanScene={handlePanScene}
            onWalkToLandmark={handleWalkToLandmark}
            onQuickPrompt={handleSubmitPrompt}
          />
        </view>

        <view
          className="mmk-stage-card mmk-stage-card-nav"
          style={boxToStyle(stage.boxes.nav)}
        >
          <NavRail
            width={stage.boxes.nav.width}
            height={stage.boxes.nav.height}
            mobileProgress={stage.tabletToMobile}
            activeSection={activeSection}
            activePersonaId={activePersonaId}
            onSelectSection={setActiveSection}
            onBrandTap={handleBrandTap}
            onCyclePersona={handleCyclePersona}
          />
        </view>

        <view
          className={
            isDesktopCorner
              ? 'mmk-stage-card mmk-stage-card-ctrl mmk-ctrl-corner-cutout'
              : 'mmk-stage-card mmk-stage-card-ctrl'
          }
          style={boxToStyle(stage.boxes.ctrl)}
        >
          <MiniControlPanel
            telemetry={telemetry}
            activeAction={activeAction}
            panelWidth={stage.boxes.ctrl.width}
            touchProgress={stage.touchProgress}
            focused={activeSection === 'control'}
            isListening={isListening}
            onAction={handleAction}
            onRollD20={handleRollD20}
            onToggleVoice={handleToggleVoice}
            onInteract={handleInteract}
            onChangeSpeed={handleSpeedChange}
            onChangePitch={handlePitchChange}
          />
        </view>

        <view
          className="mmk-stage-card mmk-stage-card-personas"
          style={boxToStyle(stage.boxes.personas)}
        >
          <PersonaPanel
            personas={personas}
            activePersonaId={activePersonaId}
            panelWidth={stage.boxes.personas.width}
            panelHeight={stage.boxes.personas.height}
            horizontalProgress={stage.horizontalCardsProgress}
            focused={activeSection === 'personas'}
            onSelectPersona={handleSelectPersona}
            onOpenStudio={() => setActiveSection('personas')}
          />
        </view>

        <view
          className="mmk-stage-card mmk-stage-card-worldbooks"
          style={boxToStyle(stage.boxes.worldbooks)}
        >
          <WorldbookDeck
            entries={worldbooks}
            activeId={activeWorldbookId}
            panelWidth={stage.boxes.worldbooks.width}
            panelHeight={stage.boxes.worldbooks.height}
            horizontalProgress={stage.horizontalCardsProgress}
            focused={activeSection === 'worldbooks'}
            onSelectEntry={handleSelectWorldbook}
            onCycleEntry={handleCycleWorldbook}
            onOpenGrimoire={() => setActiveSection('worldbooks')}
          />
        </view>

        <view
          className="mmk-stage-card mmk-stage-card-cmd"
          style={boxToStyle(stage.boxes.cmd)}
        >
          <CommandBar
            placeholder={cmdPlaceholder}
            onSubmitPrompt={handleSubmitPrompt}
          />
        </view>

        {/* Functional Workspace Studio Views (Control / Personas / Worldbooks / Device) */}
        <WorkspaceDrawer
          activeSection={activeSection}
          isMobile={isMobileRegime}
          topOffset={mobileDrawerTop}
          bottomOffset={mobileDrawerBottom}
          telemetry={telemetry}
          feedMode={feedMode}
          gridPos={gridPos}
          personas={personas}
          activePersonaId={activePersonaId}
          worldbooks={worldbooks}
          activeWorldbookId={activeWorldbookId}
          diceHistory={diceHistory}
          commandLogs={commandLogs}
          rollMode={rollMode}
          diceModifier={diceModifier}
          ledTheme={ledTheme}
          chatHistory={chatHistory}
          onSelectSection={setActiveSection}
          onChangeRollMode={setRollMode}
          onChangeDiceModifier={setDiceModifier}
          onRollSkillCheck={handleRollSkillCheck}
          onMoveScene={handleMoveScene}
          onWalkToLandmark={handleWalkToLandmark}
          onSelectLedTheme={handleSelectLedTheme}
          onSubmitPrompt={handleSubmitPrompt}
          onClose={() => setActiveSection('view')}
          onRollDie={handleRollDie}
          onMoveToGrid={handleMoveToGrid}
          onChangeSpeed={handleSpeedChange}
          onChangePitch={handlePitchChange}
          onResetCamera={handleResetCamera}
          onSelectPersona={handleSelectPersona}
          onUpdatePersonaVoice={handleUpdatePersonaVoice}
          onUpdatePersonaPrompt={handleUpdatePersonaPrompt}
          onAddPersonaPreset={handleAddPersonaPreset}
          onBoostAffinity={handleInteract}
          onSelectWorldbook={handleSelectWorldbook}
          onAddWorldbookEntry={handleAddWorldbookEntry}
          onToggleLive={handleToggleLive}
          onSelectFeedMode={applyFeedMode}
        />
      </view>
    </view>
  );
}
