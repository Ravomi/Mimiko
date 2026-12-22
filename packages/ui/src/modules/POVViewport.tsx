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
  onDismissToast: () => void;
}

const FEED_MODE_LABEL: Record<VideoFeedMode, string> = {
  artwork: '主观 POV',
  webcam: '本地镜头',
  stream: '硬件流占位',
};

export function POVViewport({
  telemetry,
  feedMode,
  viewportWidth,
  mobileProgress,
  webcamStatus,
  cameraZoom = 1,
  hopOffset = 0,
  gridCoord = 'D5',
  toastText,
  toastDice,
  toastTitle,
  onToggleLive,
  onToggleFeedMode,
  onDismissToast,
}: POVViewportProps) {
  const showToast = Boolean(toastText || toastDice);
  const toastClass = [
    'mmk-toast',
    toastDice?.isCriticalSuccess ? 'mmk-toast-crit' : '',
    toastDice?.isCriticalFail ? 'mmk-toast-fail' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const isNarrow = viewportWidth < 680;
  const liveMeta = isNarrow
    ? `| 格位 ${gridCoord} · ${telemetry.batteryPercent}%`
    : `| ${telemetry.cameraLabel} · 格位 ${gridCoord} · ${telemetry.resolution} | 电量 ${telemetry.batteryPercent}%`;

  const scale = 1.16 * clampFloat(cameraZoom, 1.0, 1.24);
  const tx = clampFloat(-telemetry.yawAngle * 0.22, -28, 28);
  const ty = clampFloat((telemetry.pitchAngle - 12) * 0.45 + hopOffset, -24, 24);
  const cameraStyle = {
    transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${scale.toFixed(3)})`,
  };

  const toastMaxW =
    viewportWidth < 640 ? `${Math.max(220, viewportWidth - 48)}px` : '340px';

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

      <view
        className="mmk-reticle"
        style={{
          opacity: Number((0.18 + 0.72 * clampFloat(mobileProgress, 0, 1)).toFixed(2)),
          pointerEvents: 'none',
        }}
      >
        <view className="mmk-reticle-dot" />
      </view>

      <view className="mmk-hud-top">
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
          <text className="mmk-live-meta">{liveMeta}</text>
        </view>
        <view className="mmk-mode-chip" bindtap={onToggleFeedMode}>
          <text className="mmk-mode-chip-text">
            {FEED_MODE_LABEL[feedMode]}
          </text>
        </view>
      </view>

      {showToast ? (
        <view
          className={toastClass}
          style={{
            top: '48px',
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
