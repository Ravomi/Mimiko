import { useCallback, useRef, useState } from '@lynx-js/react';
import {
  DEFAULT_SCENE_POSE,
  WORLD_OVERSCAN,
  SCENE_LANDMARKS,
  SCENE_QUICK_PROMPTS,
  clampFloat,
  computeCompassHeading,
  computeSceneTransforms,
  getTerrainLabel,
} from '@mimiko/core';
import type {
  DiceRollResult,
  SceneLandmark,
  SceneMoveDir,
  ScenePose,
  TelemetryState,
  VideoFeedMode,
} from '@mimiko/core';
import povTabletopFpv from '../assets/pov-tabletop-fpv.jpg';
import { getDieIconFromFormula, sfIcons } from '../icons/sfIcons';
import './POVViewport.css';

export interface POVViewportProps {
  telemetry: TelemetryState;
  feedMode: VideoFeedMode;
  viewportWidth: number;
  viewportHeight?: number;
  quickPillsBottom?: number;
  mobileProgress: number;
  sidebarCollapsed?: boolean;
  webcamStatus?: string;
  cameraZoom?: number;
  scenePose?: ScenePose;
  hopOffset?: number;
  gridCoord?: string;
  activePersonaName?: string;
  latestNarrative?: string;
  toastText?: string | null;
  toastDice?: DiceRollResult | null;
  toastTitle?: string;
  onToggleLive: () => void;
  onToggleFeedMode: () => void;
  onResetCamera: () => void;
  onToggleSidebar: () => void;
  onRerollDice: () => void;
  onDismissToast: () => void;
  onMoveScene?: (dir: SceneMoveDir) => void;
  onPanScene?: (dx: number, dy: number) => void;
  onWalkToLandmark?: (landmarkId: SceneLandmark['id']) => void;
  onQuickPrompt?: (prompt: string) => void;
}

interface PointerEventLike {
  touches?: Array<{ clientX?: number; clientY?: number; x?: number; y?: number }>;
  detail?: {
    x?: number;
    y?: number;
    clientX?: number;
    clientY?: number;
    deltaY?: number;
  };
  clientX?: number;
  clientY?: number;
  x?: number;
  y?: number;
  deltaY?: number;
  buttons?: number;
}

function readPointerCoords(
  event: PointerEventLike
): { x: number; y: number } | null {
  const touch = event?.touches?.[0];
  const x =
    touch?.clientX ??
    touch?.x ??
    event?.detail?.x ??
    event?.detail?.clientX ??
    event?.clientX ??
    event?.x;
  const y =
    touch?.clientY ??
    touch?.y ??
    event?.detail?.y ??
    event?.detail?.clientY ??
    event?.clientY ??
    event?.y;
  if (typeof x === 'number' && typeof y === 'number') {
    return { x, y };
  }
  return null;
}

const WHEEL_THROTTLE_MS = 110;

export function POVViewport({
  telemetry,
  feedMode,
  viewportWidth,
  viewportHeight = 720,
  quickPillsBottom = 60,
  mobileProgress,
  sidebarCollapsed = false,
  webcamStatus,
  scenePose = DEFAULT_SCENE_POSE,
  hopOffset = 0,
  gridCoord = 'D5',
  toastText,
  toastDice,
  toastTitle,
  onToggleLive,
  onToggleFeedMode,
  onResetCamera,
  onToggleSidebar,
  onRerollDice,
  onDismissToast,
  onMoveScene,
  onPanScene,
  onWalkToLandmark,
  onQuickPrompt,
}: POVViewportProps) {
  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const lastWheelTsRef = useRef(0);

  const m = clampFloat(mobileProgress, 0, 1);
  const wideHudOpacity = clampFloat(1 - m * 1.4, 0, 1);
  const mobileHudOpacity = clampFloat((m - 0.3) * 1.45, 0, 1);
  const showCameraMeta = viewportWidth >= 560;
  const showTerrainLabel = viewportWidth >= 520;
  const showLandmarkName = viewportWidth >= 540;
  // Exploration toggles the HUD only. The camera always starts inside the courtyard.
  const [compassOpen, setCompassOpen] = useState(false);
  const exploring = compassOpen || scenePose !== DEFAULT_SCENE_POSE;
  const exploreOpacity = exploring ? wideHudOpacity : 0;
  const quickPillsOpacity = viewportWidth < 500 ? 0 : exploreOpacity;
  const resetCamera = () => {
    setCompassOpen(false);
    onResetCamera();
  };

  const showTextToast = Boolean(toastText && !toastDice);
  const showDiceMedallion = Boolean(toastDice);

  const transforms = computeSceneTransforms(
    scenePose,
    viewportWidth,
    viewportHeight || 720,
    telemetry.yawAngle,
    telemetry.pitchAngle,
    hopOffset
  );
  const heading = computeCompassHeading(scenePose, telemetry.yawAngle);
  const terrainLabel = getTerrainLabel(gridCoord);

  const handlePointerStart = useCallback((event: PointerEventLike) => {
    const pt = readPointerCoords(event);
    if (!pt) {
      return;
    }
    lastPointerRef.current = pt;
    isDraggingRef.current = true;
    setIsDragging(true);
  }, []);

  const handlePointerMove = useCallback(
    (event: PointerEventLike) => {
      if (!isDraggingRef.current) {
        return;
      }
      if (
        typeof event?.buttons === 'number' &&
        event.buttons === 0 &&
        !event?.touches?.length
      ) {
        isDraggingRef.current = false;
        lastPointerRef.current = null;
        setIsDragging(false);
        return;
      }
      const pt = readPointerCoords(event);
      const prev = lastPointerRef.current;
      if (!pt || !prev) {
        return;
      }
      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      lastPointerRef.current = pt;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        onPanScene?.(dx, dy);
      }
    },
    [onPanScene]
  );

  const handlePointerEnd = useCallback(() => {
    if (!isDraggingRef.current && !lastPointerRef.current) {
      return;
    }
    isDraggingRef.current = false;
    lastPointerRef.current = null;
    setIsDragging(false);
  }, []);

  const handleWheel = useCallback(
    (event: PointerEventLike) => {
      const deltaY = event?.detail?.deltaY ?? event?.deltaY ?? 0;
      if (typeof deltaY !== 'number' || Math.abs(deltaY) < 1) {
        return;
      }
      const now = Date.now();
      if (now - lastWheelTsRef.current < WHEEL_THROTTLE_MS) {
        return;
      }
      lastWheelTsRef.current = now;
      if (deltaY < 0) {
        onMoveScene?.('forward');
      } else if (deltaY > 0) {
        onMoveScene?.('backward');
      }
    },
    [onMoveScene]
  );

  const handleStopPointer = useCallback(() => {
    // Prevents landmark tap from initiating drag.
  }, []);

  const inset = (1 - WORLD_OVERSCAN) * 50;
  const worldMotionStyle = {
    width: `${WORLD_OVERSCAN * 100}%`,
    height: `${WORLD_OVERSCAN * 100}%`,
    left: `${inset}%`,
    top: `${inset}%`,
    transform: transforms.worldTransform,
    transition: isDragging
      ? 'none'
      : 'transform 260ms cubic-bezier(0.23, 1, 0.32, 1)',
  };

  const groundMotionStyle = {
    transform: transforms.groundTransform,
    transition: isDragging
      ? 'none'
      : 'transform 260ms cubic-bezier(0.23, 1, 0.32, 1)',
  };

  const toastMaxW =
    viewportWidth < 640 ? `${Math.max(220, viewportWidth - 48)}px` : '340px';
  const toastTop = m > 0.5 ? '14px' : '54px';

  return (
    <view className="mmk-pov-outer">
      <view className="mmk-pov-stage">
        {/* Interactive Overscanned 2.5D Courtyard World */}
        <view
          className={
            isDragging
              ? 'mmk-pov-world mmk-pov-world-dragging'
              : 'mmk-pov-world'
          }
          style={worldMotionStyle}
          bindtouchstart={handlePointerStart}
          bindtouchmove={handlePointerMove}
          bindtouchend={handlePointerEnd}
          bindtouchcancel={handlePointerEnd}
          bindmousedown={handlePointerStart}
          bindmousemove={handlePointerMove}
          bindmouseup={handlePointerEnd}
          bindwheel={handleWheel}
        >
          <image
            className="mmk-pov-world-image"
            src={povTabletopFpv}
            mode="aspectFill"
          />

          {/* Refined In-Scene Landmark Pins */}
          {SCENE_LANDMARKS.map((lm) => {
            const isActive = gridCoord === lm.gridLabel;
            return (
              <view
                key={lm.id}
                className={
                  isActive
                    ? 'mmk-landmark-beacon mmk-landmark-beacon-active'
                    : 'mmk-landmark-beacon'
                }
                data-testid={`landmark-${lm.id}`}
                style={{
                  display: exploring ? 'flex' : 'none',
                  left: `${lm.worldLeftPct}%`,
                  top: `${lm.worldTopPct}%`,
                }}
                catchmousedown={handleStopPointer}
                catchtouchstart={handleStopPointer}
                bindtap={() => onWalkToLandmark?.(lm.id)}
              >
                <view className="mmk-landmark-pin-wrap">
                  {isActive ? <view className="mmk-landmark-halo" /> : null}
                  <view className="mmk-landmark-ring" />
                  <view className="mmk-landmark-dot" />
                </view>
                <view
                  className="mmk-landmark-pill"
                  style={{
                    opacity: Number(clampFloat(1 - m * 1.6, 0, 1).toFixed(2)),
                  }}
                >
                  <text className="mmk-landmark-grid">{lm.gridLabel}</text>
                  {showLandmarkName ? (
                    <text className="mmk-landmark-label">{lm.shortLabel}</text>
                  ) : null}
                </view>
              </view>
            );
          })}
        </view>

        {/* Subtle lower-36% perspective ground-grid parallax */}
        <view className="mmk-pov-ground-plane" style={{ display: exploring ? 'flex' : 'none' }}>
          <view className="mmk-pov-ground-grid" style={groundMotionStyle}>
            <view className="mmk-ground-hline mmk-ground-hline-1" />
            <view className="mmk-ground-hline mmk-ground-hline-2" />
            <view className="mmk-ground-hline mmk-ground-hline-3" />
            <view className="mmk-ground-hline mmk-ground-hline-4" />
            <view className="mmk-ground-vline mmk-ground-vline-l2" />
            <view className="mmk-ground-vline mmk-ground-vline-l1" />
            <view className="mmk-ground-vline mmk-ground-vline-c" />
            <view className="mmk-ground-vline mmk-ground-vline-r1" />
            <view className="mmk-ground-vline mmk-ground-vline-r2" />
          </view>
        </view>

        <view className="mmk-pov-vignette mmk-pov-vignette-pass" />

        {feedMode !== 'artwork' ? (
          <view className="mmk-pov-webcam-badge" bindtap={onToggleFeedMode}>
            <text className="mmk-pov-webcam-title">
              {feedMode === 'webcam' ? '本地摄像头插槽' : 'Mini-01 实时流插槽'}
            </text>
            <text className="mmk-pov-webcam-sub">
              {webcamStatus || 'Phase 4 将接入低延迟 WebRTC / MJPEG 视频流'}
            </text>
          </view>
        ) : null}

        {/* Wide Clean Top Bar: LIVE pill + single unified Telemetry/Compass pill */}
        <view
          className="mmk-hud-top"
          style={{
            opacity: Number(wideHudOpacity.toFixed(2)),
            pointerEvents: wideHudOpacity < 0.25 ? 'none' : 'auto',
          }}
        >
          <view className="mmk-live-pill" bindtap={onToggleLive}>
            <view
              className={
                telemetry.isLive
                  ? 'mmk-live-dot'
                  : 'mmk-live-dot mmk-live-dot-off'
              }
            />
            <text className="mmk-live-text">
              {`${telemetry.isLive ? 'LIVE' : 'STANDBY'} · ${telemetry.deviceId}`}
            </text>
            {showCameraMeta ? (
              <text className="mmk-live-meta">
                {`| ${telemetry.cameraLabel} · ${telemetry.resolution}`}
              </text>
            ) : null}
            <image
              className="mmk-sf-icon-batt"
              src={sfIcons.battery}
              mode="aspectFit"
            />
            <text className="mmk-live-meta-batt">{`${telemetry.batteryPercent}%`}</text>
          </view>

          <view
            className="mmk-hud-telemetry-pill"
            data-testid="scene-compass"
            bindtap={() => exploring ? resetCamera() : setCompassOpen(true)}
          >
            <image
              className="mmk-hud-compass-ic"
              src={sfIcons.compass}
              mode="aspectFit"
            />
            <text className="mmk-hud-telemetry-text">
              {!exploring
                ? '探索'
                : showTerrainLabel
                ? `GRID ${gridCoord} · ${terrainLabel} · ${String(heading).padStart(3, '0')}°`
                : `GRID ${gridCoord} · ${String(heading).padStart(3, '0')}°`}
            </text>
          </view>
        </view>

        {/* Sculptural Circular Gimbal Ring (Wide only; hidden on Mobile so POV stays clean) */}
        <view
          className="mmk-gimbal-ring"
          style={{
            opacity: Number(exploreOpacity.toFixed(2)),
            pointerEvents: exploreOpacity < 0.25 ? 'none' : 'auto',
          }}
        >
          <view
            className="mmk-gimbal-btn mmk-gimbal-n"
            data-testid="scene-move-forward"
            bindtap={() => onMoveScene?.('forward')}
          >
            <image className="mmk-gimbal-ic" src={sfIcons.up} mode="aspectFit" />
          </view>
          <view
            className="mmk-gimbal-btn mmk-gimbal-w"
            data-testid="scene-move-left"
            bindtap={() => onMoveScene?.('left')}
          >
            <image className="mmk-gimbal-ic" src={sfIcons.left} mode="aspectFit" />
          </view>
          <view
            className="mmk-gimbal-center"
            data-testid="scene-move-reset"
            bindtap={resetCamera}
          >
            <text className="mmk-gimbal-center-text">{gridCoord}</text>
          </view>
          <view
            className="mmk-gimbal-btn mmk-gimbal-e"
            data-testid="scene-move-right"
            bindtap={() => onMoveScene?.('right')}
          >
            <image className="mmk-gimbal-ic" src={sfIcons.right} mode="aspectFit" />
          </view>
          <view
            className="mmk-gimbal-btn mmk-gimbal-s"
            data-testid="scene-move-backward"
            bindtap={() => onMoveScene?.('backward')}
          >
            <image className="mmk-gimbal-ic" src={sfIcons.down} mode="aspectFit" />
          </view>
        </view>

        {/* Airy Floating Quick-Action Pills (Wide only, right above CommandBar) */}
        <view
          className="mmk-pov-quick-pills"
          style={{
            bottom: `${quickPillsBottom}px`,
            opacity: Number(quickPillsOpacity.toFixed(2)),
            pointerEvents: quickPillsOpacity < 0.25 ? 'none' : 'auto',
          }}
        >
          {SCENE_QUICK_PROMPTS.map((prompt, idx) => {
            const isArcane = idx === 2;
            const iconSrc =
              idx === 0
                ? sfIcons.compass
                : idx === 1
                  ? sfIcons.sparkleBrass
                  : sfIcons.sparkleArcane;
            return (
              <view
                key={prompt}
                className={
                  isArcane
                    ? 'mmk-pov-quick-chip mmk-pov-quick-chip-arcane'
                    : 'mmk-pov-quick-chip'
                }
                bindtap={() => onQuickPrompt?.(prompt)}
              >
                <image
                  className="mmk-pov-quick-ic"
                  src={iconSrc}
                  mode="aspectFit"
                />
                <text className="mmk-pov-quick-text">{prompt}</text>
              </view>
            );
          })}
        </view>

        {/* Mobile double-ring crosshair reticle */}
        <view
          className="mmk-reticle"
          style={{
            opacity: exploring ? Number(mobileHudOpacity.toFixed(2)) : 0,
            pointerEvents: 'none',
          }}
        >
          <view className="mmk-reticle-inner-ring" />
          <view className="mmk-reticle-tick mmk-reticle-tick-top" />
          <view className="mmk-reticle-tick mmk-reticle-tick-right" />
          <view className="mmk-reticle-tick mmk-reticle-tick-bottom" />
          <view className="mmk-reticle-tick mmk-reticle-tick-left" />
          <view className="mmk-reticle-dot" />
        </view>

        {/* Mobile SF Symbol corner controls & grid coordinate tag */}
        <view
          className="mmk-pov-icon-btn mmk-pov-icon-tr"
          style={{
            opacity: Number(mobileHudOpacity.toFixed(2)),
            pointerEvents: mobileHudOpacity < 0.25 ? 'none' : 'auto',
          }}
          bindtap={onToggleFeedMode}
        >
          <image
            className="mmk-sf-icon-xs"
            src={sfIcons.expand}
            mode="aspectFit"
          />
        </view>
        <view
          className="mmk-pov-icon-btn mmk-pov-icon-bl"
          style={{
            opacity: Number(mobileHudOpacity.toFixed(2)),
            pointerEvents: mobileHudOpacity < 0.25 ? 'none' : 'auto',
          }}
          bindtap={() => exploring ? resetCamera() : setCompassOpen(true)}
        >
          <image
            className="mmk-sf-icon-sm"
            src={sfIcons.compass}
            mode="aspectFit"
          />
        </view>
        <view
          className="mmk-pov-grid-chip"
          style={{
            opacity: Number(mobileHudOpacity.toFixed(2)),
            pointerEvents: 'none',
          }}
        >
          <text className="mmk-hud-telemetry-text">{`GRID ${gridCoord}`}</text>
        </view>

        {/* Editorial Polyhedral Dice Medallion Showcase Overlay */}
        {showDiceMedallion && toastDice ? (
          <view
            className={[
              'mmk-dice-medallion',
              toastDice.isCriticalSuccess ? 'mmk-toast-crit' : '',
              toastDice.isCriticalFail ? 'mmk-toast-fail' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{ top: toastTop, left: '14px' }}
          >
            <view className="mmk-dice-badge">
              <image
                className="mmk-dice-badge-icon"
                src={getDieIconFromFormula(toastDice.formula)}
                mode="aspectFit"
              />
              <text className="mmk-dice-badge-val">{`${toastDice.value}`}</text>
            </view>

            <view className="mmk-dice-body">
              <view className="mmk-dice-head">
                <text className="mmk-toast-label">
                  {toastTitle || `${toastDice.formula.toUpperCase()} 检定`}
                </text>
                <view
                  className="mmk-icon-close-hit"
                  data-testid="toast-close"
                  bindtap={onDismissToast}
                >
                  <image
                    className="mmk-sf-icon-close"
                    src={sfIcons.close}
                    mode="aspectFit"
                  />
                </view>
              </view>
              <text className="mmk-dice-meta">
                {toastDice.isCriticalSuccess
                  ? '大成功 · NAT 20'
                  : toastDice.isCriticalFail
                    ? '大失败 · NAT 1'
                    : `${toastDice.formula.toUpperCase()} · 检定点数`}
              </text>
              <view className="mmk-dice-actions">
                <view className="mmk-dice-reroll-btn" bindtap={onRerollDice}>
                  <text className="mmk-dice-reroll-text">再掷一次</text>
                </view>
                <view className="mmk-dice-dismiss-btn" bindtap={onDismissToast}>
                  <text className="mmk-toast-dismiss">轻点关闭 ×</text>
                </view>
              </view>
            </view>
          </view>
        ) : null}

        {/* Standard Toast / Persona Reply */}
        {showTextToast ? (
          <view
            className="mmk-toast"
            style={{
              top: toastTop,
              left: '14px',
              maxWidth: toastMaxW,
            }}
            bindtap={onDismissToast}
          >
            <view className="mmk-toast-head">
              <text className="mmk-toast-label">
                {toastTitle || 'Mimiko 响应'}
              </text>
              <text className="mmk-toast-dismiss">轻点关闭 ×</text>
            </view>
            <text className="mmk-toast-text">{toastText}</text>
          </view>
        ) : null}
      </view>

      {/* Left-Edge Guild Brass Sidebar Toggle Handle (Wide only) */}
      <view
        className={
          sidebarCollapsed
            ? 'mmk-pov-sidebar-handle mmk-pov-sidebar-handle-collapsed'
            : 'mmk-pov-sidebar-handle'
        }
        data-testid="pov-rotary-dial"
        style={{
          opacity: Number(wideHudOpacity.toFixed(2)),
          pointerEvents: wideHudOpacity < 0.25 ? 'none' : 'auto',
        }}
        bindtap={onToggleSidebar}
      >
        <image
          className="mmk-pov-sidebar-ic"
          src={sfIcons.sidebarRight}
          mode="aspectFit"
          style={{ opacity: sidebarCollapsed ? 1 : 0.88 }}
        />
      </view>
    </view>
  );
}
