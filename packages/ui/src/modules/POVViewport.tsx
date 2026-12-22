import type { ReactNode } from '@lynx-js/react';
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
  webcamStatus?: string;
  cameraZoom?: number;
  hopOffset?: number;
  gridCoord?: string;
  isMobile?: boolean;
  compactMobile?: boolean;
  toastText?: string | null;
  toastDice?: DiceRollResult | null;
  toastTitle?: string;
  onToggleLive: () => void;
  onToggleFeedMode: () => void;
  onDismissToast: () => void;
  children?: ReactNode;
}

const FEED_MODE_LABEL: Record<VideoFeedMode, string> = {
  artwork: '主观 POV',
  webcam: '本地镜头',
  stream: '硬件流占位',
};

function clampNum(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function POVViewport({
  telemetry,
  feedMode,
  webcamStatus,
  cameraZoom = 1,
  hopOffset = 0,
  gridCoord = 'D5',
  isMobile = false,
  compactMobile = false,
  toastText,
  toastDice,
  toastTitle,
  onToggleLive,
  onToggleFeedMode,
  onDismissToast,
  children,
}: POVViewportProps) {
  const showToast = Boolean(toastText || toastDice);
  const toastClass = [
    'mmk-toast',
    isMobile ? 'mmk-toast-mobile' : '',
    toastDice?.isCriticalSuccess ? 'mmk-toast-crit' : '',
    toastDice?.isCriticalFail ? 'mmk-toast-fail' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const stageClass = isMobile
    ? compactMobile
      ? 'mmk-pov-stage mmk-pov-stage-mobile mmk-pov-stage-mobile-compact'
      : 'mmk-pov-stage mmk-pov-stage-mobile'
    : 'mmk-pov-stage';

  // Optical first-person camera pan/tilt/zoom/hop transform (base scale >= 1.16 hides edges)
  const scale = 1.16 * clampNum(cameraZoom, 1.0, 1.24);
  const tx = clampNum(-telemetry.yawAngle * 0.22, -28, 28);
  const ty = clampNum((telemetry.pitchAngle - 12) * 0.45 + hopOffset, -24, 24);
  const cameraStyle = {
    transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${scale.toFixed(3)})`,
  };

  return (
    <view className={stageClass}>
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

      {isMobile ? (
        <view className="mmk-reticle">
          <view className="mmk-reticle-dot" />
        </view>
      ) : null}

      {!isMobile ? (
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
            <text className="mmk-live-meta">
              {`| ${telemetry.cameraLabel} · 格位 ${gridCoord} · ${telemetry.resolution} | 电量 ${telemetry.batteryPercent}%`}
            </text>
          </view>
          <view className="mmk-mode-chip" bindtap={onToggleFeedMode}>
            <text className="mmk-mode-chip-text">
              {FEED_MODE_LABEL[feedMode]}
            </text>
          </view>
        </view>
      ) : (
        <view className="mmk-hud-top">
          <view />
          <view className="mmk-mode-chip" bindtap={onToggleFeedMode}>
            <text className="mmk-mode-chip-text">
              {FEED_MODE_LABEL[feedMode]}
            </text>
          </view>
        </view>
      )}

      {showToast ? (
        <view className={toastClass} bindtap={onDismissToast}>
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

      {children}
    </view>
  );
}
