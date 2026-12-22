import { useCallback, useRef, useState } from '@lynx-js/react';
import {
  DEFAULT_SCENE_POSE,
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
import { sfIcons } from '../icons/sfIcons';
import './POVViewport.css';

export interface POVViewportProps {
  telemetry: TelemetryState;
  feedMode: VideoFeedMode;
  viewportWidth: number;
  viewportHeight?: number;
  mobileProgress: number;
  sidebarCollapsed?: boolean;
  webcamStatus?: string;
  cameraZoom?: number;
  hopOffset?: number;
  gridCoord?: string;
  scenePose?: ScenePose;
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
  touches?: Array<{ clientX?: number; clientY?: number }>;
  detail?: { x?: number; y?: number; deltaY?: number };
  clientX?: number;
  clientY?: number;
  x?: number;
  y?: number;
  deltaY?: number;
  buttons?: number;
}

interface CompassTick {
  deg: number;
  label: string;
  isCardinal: boolean;
}

const COMPASS_TICKS: CompassTick[] = (() => {
  const ticks: CompassTick[] = [];
  for (let deg = -90; deg <= 450; deg += 30) {
    const norm = ((deg % 360) + 360) % 360;
    let label = String(norm).padStart(3, '0');
    let isCardinal = false;
    if (norm === 0) {
      label = 'N';
      isCardinal = true;
    } else if (norm === 90) {
      label = 'E';
      isCardinal = true;
    } else if (norm === 180) {
      label = 'S';
      isCardinal = true;
    } else if (norm === 270) {
      label = 'W';
      isCardinal = true;
    }
    ticks.push({ deg, label, isCardinal });
  }
  return ticks;
})();

const COMPASS_PX_PER_DEG = 1.4;
const COMPASS_HALF_W = 92;
const WHEEL_THROTTLE_MS = 95;

function formatSigned(value: number): string {
  const rounded = Math.round(value);
  return rounded > 0 ? `+${rounded}°` : `${rounded}°`;
}

function readPointerCoords(
  event: PointerEventLike
): { x: number; y: number } | null {
  const touch = event?.touches?.[0];
  const rawX = touch?.clientX ?? event?.detail?.x ?? event?.clientX ?? event?.x;
  const rawY = touch?.clientY ?? event?.detail?.y ?? event?.clientY ?? event?.y;
  if (typeof rawX !== 'number' || typeof rawY !== 'number') {
    return null;
  }
  if (!Number.isFinite(rawX) || !Number.isFinite(rawY)) {
    return null;
  }
  return { x: rawX, y: rawY };
}

export function POVViewport({
  telemetry,
  feedMode,
  viewportWidth,
  viewportHeight = 720,
  mobileProgress,
  sidebarCollapsed = false,
  webcamStatus,
  hopOffset = 0,
  gridCoord = 'D5',
  scenePose = DEFAULT_SCENE_POSE,
  activePersonaName,
  latestNarrative,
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
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const lastWheelTsRef = useRef<number>(0);

  const m = clampFloat(mobileProgress, 0, 1);
  const isMobileNav = m > 0.5;
  const wideHudOpacity = clampFloat(1 - m * 1.4, 0, 1);
  const mobileHudOpacity = clampFloat((m - 0.3) * 1.45, 0, 1);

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
      if (typeof event?.buttons === 'number' && event.buttons === 0 && !event?.touches?.length) {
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
    // Prevents landmark tap/press from starting world drag.
  }, []);

  const worldMotionStyle = {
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

  const compassShiftX = COMPASS_HALF_W - heading * COMPASS_PX_PER_DEG;
  const compassTop = viewportWidth < 1140 ? '38px' : '10px';

  const navClusterStyle = isMobileNav
    ? { bottom: '40px', right: '10px' }
    : { top: '44px', right: '14px' };

  const radarSelfLeft = `${((scenePose.x + 1) * 42 + 8).toFixed(1)}%`;
  const radarSelfTop = `${((1 - scenePose.z) * 38 + 11).toFixed(1)}%`;

  const toastMaxW =
    viewportWidth < 640 ? `${Math.max(220, viewportWidth - 48)}px` : '320px';
  const toastTop = isMobileNav ? '14px' : '48px';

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

          {/* Clickable Courtyard Landmark Beacons */}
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
                    opacity: Number(clampFloat(1 - m * 1.1, 0, 1).toFixed(2)),
                  }}
                >
                  <text className="mmk-landmark-grid">{lm.gridLabel}</text>
                  <text className="mmk-landmark-label">{lm.label}</text>
                </view>
              </view>
            );
          })}
        </view>

        {/* Lower-42% Parallax Perspective Ground Grid */}
        <view className="mmk-pov-ground-plane">
          <view className="mmk-pov-ground-grid" style={groundMotionStyle}>
            <view className="mmk-ground-hline mmk-ground-hline-1" />
            <view className="mmk-ground-hline mmk-ground-hline-2" />
            <view className="mmk-ground-hline mmk-ground-hline-3" />
            <view className="mmk-ground-hline mmk-ground-hline-4" />
            <view className="mmk-ground-hline mmk-ground-hline-5" />
            <view className="mmk-ground-vline mmk-ground-vline-l3" />
            <view className="mmk-ground-vline mmk-ground-vline-l2" />
            <view className="mmk-ground-vline mmk-ground-vline-l1" />
            <view className="mmk-ground-vline mmk-ground-vline-c" />
            <view className="mmk-ground-vline mmk-ground-vline-r1" />
            <view className="mmk-ground-vline mmk-ground-vline-r2" />
            <view className="mmk-ground-vline mmk-ground-vline-r3" />
          </view>
          {viewportWidth >= 1020 ? (
            <view
              className="mmk-ground-underfoot"
              style={{ opacity: Number(wideHudOpacity.toFixed(2)) }}
            >
              <text className="mmk-ground-underfoot-text">
                {`GRID ${gridCoord} · ${terrainLabel}`}
              </text>
            </view>
          ) : null}
        </view>

        <view className="mmk-pov-vignette mmk-pov-vignette-pass" />

        {/* Editorial optical viewfinder corner brackets */}
        <view className="mmk-vf-corner mmk-vf-tl" />
        <view className="mmk-vf-corner mmk-vf-tr" />
        <view className="mmk-vf-corner mmk-vf-bl" />
        <view className="mmk-vf-corner mmk-vf-br" />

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

        {/* Wide Desktop/Tablet HUD: clean LIVE pill + subtle telemetry micro-tag */}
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
            <text className="mmk-live-meta">
              {`| ${telemetry.cameraLabel} · ${telemetry.resolution} |`}
            </text>
            <image
              className="mmk-sf-icon-batt"
              src={sfIcons.battery}
              mode="aspectFit"
            />
            <text className="mmk-live-meta">{`${telemetry.batteryPercent}%`}</text>
          </view>

          <view className="mmk-hud-telemetry-tag">
            <text className="mmk-hud-telemetry-text">
              {`GRID ${gridCoord}  ·  ${terrainLabel}  ·  HDG ${formatSigned(telemetry.yawAngle)}  ·  PITCH ${formatSigned(telemetry.pitchAngle)}`}
            </text>
          </view>
        </view>

        {/* Top-Center Dynamic Compass Tape (Wide) */}
        <view
          className="mmk-compass-tape"
          style={{
            top: compassTop,
            opacity: Number(wideHudOpacity.toFixed(2)),
          }}
        >
          <view
            className={
              isDragging
                ? 'mmk-compass-strip mmk-compass-strip-dragging'
                : 'mmk-compass-strip'
            }
            style={{
              transform: `translate(${compassShiftX.toFixed(1)}px, 0px)`,
            }}
          >
            {COMPASS_TICKS.map((tick) => (
              <view
                key={tick.deg}
                className="mmk-compass-tick"
                style={{
                  left: `${(tick.deg * COMPASS_PX_PER_DEG).toFixed(1)}px`,
                }}
              >
                <view
                  className={
                    tick.isCardinal
                      ? 'mmk-compass-tick-bar mmk-compass-tick-bar-cardinal'
                      : 'mmk-compass-tick-bar'
                  }
                />
                <text
                  className={
                    tick.isCardinal
                      ? 'mmk-compass-tick-label mmk-compass-tick-label-cardinal'
                      : 'mmk-compass-tick-label'
                  }
                >
                  {tick.label}
                </text>
              </view>
            ))}
          </view>
          <view className="mmk-compass-fade-l" />
          <view className="mmk-compass-fade-r" />
          <view className="mmk-compass-caret" />
          <view className="mmk-compass-readout">
            <text className="mmk-compass-readout-text">
              {`${String(heading).padStart(3, '0')}°`}
            </text>
          </view>
        </view>

        {/* Single Persistent Walk Pad & Courtyard Mini-Radar */}
        <view className="mmk-scene-nav-cluster" style={navClusterStyle}>
          {!isMobileNav ? (
            <view className="mmk-scene-radar">
              <view className="mmk-radar-grid-h" />
              <view className="mmk-radar-grid-v" />
              <view className="mmk-radar-north">
                <text className="mmk-radar-north-text">N</text>
              </view>
              {SCENE_LANDMARKS.map((lm) => {
                const isActive = gridCoord === lm.gridLabel;
                return (
                  <view
                    key={lm.id}
                    className={
                      isActive
                        ? 'mmk-radar-landmark mmk-radar-landmark-active'
                        : 'mmk-radar-landmark'
                    }
                    style={{
                      left: `${((lm.pose.x + 1) * 42 + 8).toFixed(1)}%`,
                      top: `${((1 - lm.pose.z) * 38 + 11).toFixed(1)}%`,
                    }}
                    bindtap={() => onWalkToLandmark?.(lm.id)}
                  />
                );
              })}
              <view
                className="mmk-radar-self"
                style={{
                  left: radarSelfLeft,
                  top: radarSelfTop,
                }}
              />
            </view>
          ) : null}

          <view
            className={
              isMobileNav
                ? 'mmk-walk-pad mmk-walk-pad-mobile'
                : 'mmk-walk-pad mmk-walk-pad-wide'
            }
          >
            <view className="mmk-walk-row">
              <view
                className="mmk-walk-btn"
                data-testid="scene-move-forward"
                bindtap={() => onMoveScene?.('forward')}
              >
                <text className="mmk-walk-btn-text">前</text>
              </view>
            </view>
            <view className="mmk-walk-row">
              <view
                className="mmk-walk-btn"
                data-testid="scene-move-left"
                bindtap={() => onMoveScene?.('left')}
              >
                <text className="mmk-walk-btn-text">左</text>
              </view>
              <view
                className="mmk-walk-btn mmk-walk-btn-center"
                data-testid="scene-move-reset"
                bindtap={onResetCamera}
              >
                <text className="mmk-walk-btn-center-text">D5</text>
              </view>
              <view
                className="mmk-walk-btn"
                data-testid="scene-move-right"
                bindtap={() => onMoveScene?.('right')}
              >
                <text className="mmk-walk-btn-text">右</text>
              </view>
            </view>
            <view className="mmk-walk-row">
              <view
                className="mmk-walk-btn"
                data-testid="scene-move-backward"
                bindtap={() => onMoveScene?.('backward')}
              >
                <text className="mmk-walk-btn-text">后</text>
              </view>
            </view>
          </view>

          {!isMobileNav ? (
            <view className="mmk-scene-nav-hint">
              <text className="mmk-scene-nav-hint-text">
                WASD / 方向键 · 拖拽环视
              </text>
            </view>
          ) : null}
        </view>

        {/* Bottom-Left Campaign Narrative & Quick-Action Ribbon (Wide) */}
        <view
          className="mmk-pov-narrative-strip"
          style={{
            opacity: Number(wideHudOpacity.toFixed(2)),
            pointerEvents: wideHudOpacity < 0.25 ? 'none' : 'auto',
          }}
        >
          <view className="mmk-narrative-head">
            <view className="mmk-narrative-persona-pill">
              <view className="mmk-narrative-dot" />
              <text className="mmk-narrative-persona-text">
                {activePersonaName || '吟游诗人·贤者'}
              </text>
            </view>
            <text className="mmk-narrative-coord">
              {`${gridCoord} · ${terrainLabel}`}
            </text>
          </view>
          <text className="mmk-narrative-text">
            {latestNarrative ||
              '古井方向传来潮汐回响，点击地标或使用 WASD 靠近调查。'}
          </text>
          <view className="mmk-narrative-chips">
            {SCENE_QUICK_PROMPTS.map((prompt) => (
              <view
                key={prompt}
                className="mmk-narrative-chip"
                bindtap={() => onQuickPrompt?.(prompt)}
              >
                <text className="mmk-narrative-chip-text">{prompt}</text>
              </view>
            ))}
          </view>
        </view>

        {/* Mobile double-ring crosshair reticle with 4 inward ticks */}
        <view
          className="mmk-reticle"
          style={{
            opacity: Number(mobileHudOpacity.toFixed(2)),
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
          bindtap={onResetCamera}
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

        {/* Editorial Polyhedral Dice Medallion Overlay */}
        {showDiceMedallion && toastDice ? (
          <view
            className={[
              'mmk-dice-medallion',
              toastDice.isCriticalSuccess ? 'mmk-toast-crit' : '',
              toastDice.isCriticalFail ? 'mmk-toast-fail' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{ top: toastTop, left: '12px' }}
          >
            <view className="mmk-dice-badge">
              <image
                className="mmk-dice-badge-icon"
                src={sfIcons.dice}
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
              left: '12px',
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

      {/* Full unclipped circular brushed-brass rotary dial on left POV border */}
      <view
        className="mmk-pov-rotary-recess"
        data-testid="pov-rotary-dial"
        style={{
          opacity: Number(wideHudOpacity.toFixed(2)),
          pointerEvents: wideHudOpacity < 0.25 ? 'none' : 'auto',
        }}
        bindtap={onToggleSidebar}
      >
        <view
          className="mmk-pov-rotary-wheel"
          style={{
            transform: sidebarCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
          }}
        >
          <view className="mmk-pov-rotary-ring" />
          <view className="mmk-pov-rotary-tick" />
        </view>
      </view>
    </view>
  );
}
