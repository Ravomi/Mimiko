import { clampFloat } from '@mimiko/core';
import type {
  DiceRollResult,
  TelemetryState,
  VideoFeedMode,
} from '@mimiko/core';
import povTabletopFpv from '../assets/pov-tabletop-fpv.jpg';
import { sfIcons } from '../icons/sfIcons';

export interface POVViewportProps {
  telemetry: TelemetryState;
  feedMode: VideoFeedMode;
  viewportWidth: number;
  mobileProgress: number;
  sidebarCollapsed?: boolean;
  webcamStatus?: string;
  cameraZoom?: number;
  hopOffset?: number;
  gridCoord?: string;
  toastText?: string | null;
  toastDice?: DiceRollResult | null;
  toastTitle?: string;
  onToggleLive: () => void;
  onToggleFeedMode: () => void;
  onResetCamera: () => void;
  onToggleSidebar: () => void;
  onRerollDice: () => void;
  onDismissToast: () => void;
}

function formatSigned(value: number): string {
  const rounded = Math.round(value);
  return rounded > 0 ? `+${rounded}°` : `${rounded}°`;
}

export function POVViewport({
  telemetry,
  feedMode,
  viewportWidth,
  mobileProgress,
  sidebarCollapsed = false,
  webcamStatus,
  cameraZoom = 1,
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
}: POVViewportProps) {
  const m = clampFloat(mobileProgress, 0, 1);
  const wideHudOpacity = clampFloat(1 - m * 1.4, 0, 1);
  const mobileHudOpacity = clampFloat((m - 0.3) * 1.45, 0, 1);

  const showTextToast = Boolean(toastText && !toastDice);
  const showDiceMedallion = Boolean(toastDice);

  const scale = 1.16 * clampFloat(cameraZoom, 1.0, 1.24);
  const tx = clampFloat(-telemetry.yawAngle * 0.22, -28, 28);
  const ty = clampFloat((telemetry.pitchAngle - 12) * 0.45 + hopOffset, -24, 24);
  const cameraStyle = {
    transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${scale.toFixed(3)})`,
  };

  const toastMaxW =
    viewportWidth < 640 ? `${Math.max(220, viewportWidth - 48)}px` : '320px';
  const toastTop = m > 0.5 ? '14px' : '48px';

  return (
    <view className="mmk-pov-outer">
      <view className="mmk-pov-stage">
        <image
          className="mmk-pov-image"
          style={cameraStyle}
          src={povTabletopFpv}
          mode="aspectFill"
        />
        <view className="mmk-pov-vignette" />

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
              {`GRID ${gridCoord}  ·  HDG ${formatSigned(telemetry.yawAngle)}  ·  PITCH ${formatSigned(telemetry.pitchAngle)}`}
            </text>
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
