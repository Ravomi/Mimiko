import { clampFloat } from '@mimiko/core';
import type {
  DiceRollResult,
  TelemetryState,
  VideoFeedMode,
} from '@mimiko/core';
import { formatDiceResult } from '@mimiko/core';
import povTabletopFpv from '../assets/pov-tabletop-fpv.jpg';

export interface POVViewportProps {
  telemetry: TelemetryState;
  feedMode: VideoFeedMode;
  viewportWidth: number;
  mobileProgress: number;
  webcamStatus?: string;
  cameraZoom?: number;
  hopOffset?: number;
  gridCoord?: string;
  toastText?: string | null;
  toastDice?: DiceRollResult | null;
  toastTitle?: string;
  onToggleLive: () => void;
  onToggleFeedMode: () => void;
  onToggleSidebar: () => void;
  onDismissToast: () => void;
}

export function POVViewport({
  telemetry,
  feedMode,
  viewportWidth,
  mobileProgress,
  webcamStatus,
  cameraZoom = 1,
  hopOffset = 0,
  toastText,
  toastDice,
  toastTitle,
  onToggleLive,
  onToggleFeedMode,
  onToggleSidebar,
  onDismissToast,
}: POVViewportProps) {
  const m = clampFloat(mobileProgress, 0, 1);
  const wideHudOpacity = clampFloat(1 - m * 1.4, 0, 1);
  const mobileHudOpacity = clampFloat((m - 0.3) * 1.45, 0, 1);

  const showToast = Boolean(toastText || toastDice);
  const toastClass = [
    'mmk-toast',
    toastDice?.isCriticalSuccess ? 'mmk-toast-crit' : '',
    toastDice?.isCriticalFail ? 'mmk-toast-fail' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const scale = 1.16 * clampFloat(cameraZoom, 1.0, 1.24);
  const tx = clampFloat(-telemetry.yawAngle * 0.22, -28, 28);
  const ty = clampFloat((telemetry.pitchAngle - 12) * 0.45 + hopOffset, -24, 24);
  const cameraStyle = {
    transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${scale.toFixed(3)})`,
  };

  const toastMaxW =
    viewportWidth < 640 ? `${Math.max(220, viewportWidth - 48)}px` : '340px';
  const toastTop = m > 0.5 ? '14px' : '48px';

  return (
    <view className="mmk-pov-stage">
      <image
        className="mmk-pov-image"
        style={cameraStyle}
        src={povTabletopFpv}
        mode="aspectFill"
      />
      <view className="mmk-pov-vignette" />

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

      {/* Wide Desktop/Tablet: clean top-left LIVE pill only */}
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
            {`| ${telemetry.cameraLabel} · ${telemetry.resolution} | 电量 ${telemetry.batteryPercent}%`}
          </text>
        </view>
      </view>

      {/* Signature left-edge semicircular camera-grip cutout on Wide */}
      <view
        className="mmk-pov-left-notch"
        style={{
          opacity: Number(wideHudOpacity.toFixed(2)),
          pointerEvents: wideHudOpacity < 0.25 ? 'none' : 'auto',
        }}
        bindtap={onToggleSidebar}
      >
        <view className="mmk-pov-left-notch-knob" />
      </view>

      {/* Mobile crosshair reticle with 4 inward ticks */}
      <view
        className="mmk-reticle"
        style={{
          opacity: Number(mobileHudOpacity.toFixed(2)),
          pointerEvents: 'none',
        }}
      >
        <view className="mmk-reticle-tick mmk-reticle-tick-top" />
        <view className="mmk-reticle-tick mmk-reticle-tick-right" />
        <view className="mmk-reticle-tick mmk-reticle-tick-bottom" />
        <view className="mmk-reticle-tick mmk-reticle-tick-left" />
        <view className="mmk-reticle-dot" />
      </view>

      {/* Mobile top-right expand icon & bottom-left lens icon */}
      <view
        className="mmk-pov-icon-btn mmk-pov-icon-tr"
        style={{
          opacity: Number(mobileHudOpacity.toFixed(2)),
          pointerEvents: mobileHudOpacity < 0.25 ? 'none' : 'auto',
        }}
        bindtap={onToggleFeedMode}
      >
        <text className="mmk-pov-icon-glyph">⛶</text>
      </view>
      <view
        className="mmk-pov-icon-btn mmk-pov-icon-bl"
        style={{
          opacity: Number(mobileHudOpacity.toFixed(2)),
          pointerEvents: mobileHudOpacity < 0.25 ? 'none' : 'auto',
        }}
        bindtap={onToggleFeedMode}
      >
        <text className="mmk-pov-icon-glyph">◎</text>
      </view>

      {showToast ? (
        <view
          className={toastClass}
          style={{
            top: toastTop,
            left: '12px',
            maxWidth: toastMaxW,
          }}
          bindtap={onDismissToast}
        >
          <view className="mmk-toast-head">
            <text className="mmk-toast-label">
              {toastTitle || (toastDice ? 'D20 检定结果' : 'Mimiko 响应')}
            </text>
            <text className="mmk-toast-dismiss">轻点关闭 ×</text>
          </view>
          <text className="mmk-toast-text">
            {toastDice ? formatDiceResult(toastDice) : toastText}
          </text>
        </view>
      ) : null}
    </view>
  );
}
