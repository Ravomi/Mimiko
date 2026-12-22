import { clampFloat, lerp } from '@mimiko/core';
import type { MiniAction, TelemetryState } from '@mimiko/core';

export interface MiniControlPanelProps {
  telemetry: TelemetryState;
  activeAction: MiniAction | null;
  compactProgress?: number;
  focused?: boolean;
  isListening?: boolean;
  onAction: (action: MiniAction) => void;
  onRollD20: () => void;
  onToggleVoice: () => void;
  onInteract: () => void;
  onChangeSpeed: (speed: number) => void;
  onChangePitch?: (angle: number) => void;
}

const SLIDER_STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

export function MiniControlPanel({
  telemetry,
  activeAction,
  compactProgress = 0,
  focused = false,
  isListening = false,
  onAction,
  onRollD20,
  onToggleVoice,
  onInteract,
  onChangeSpeed,
}: MiniControlPanelProps) {
  const c = clampFloat(compactProgress, 0, 1);
  const btnPadY = `${lerp(7, 4.5, c).toFixed(1)}px`;
  const rowGap = `${lerp(6, 4, c).toFixed(1)}px`;
  const sliderH = `${lerp(28, 22, c).toFixed(1)}px`;
  const cardPadY = `${lerp(11, 8, c).toFixed(1)}px`;
  const headerMb = `${lerp(8, 5, c).toFixed(1)}px`;

  const btnStyle = {
    paddingTop: btnPadY,
    paddingBottom: btnPadY,
  };
  const rowStyle = {
    marginBottom: rowGap,
  };

  return (
    <view
      className={
        focused
          ? 'mmk-card-fill mmk-ctrl-unified mmk-panel-focused'
          : 'mmk-card-fill mmk-ctrl-unified'
      }
      style={{
        paddingTop: cardPadY,
        paddingBottom: cardPadY,
      }}
    >
      <view className="mmk-ctrl-header" style={{ marginBottom: headerMb }}>
        <view
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'baseline',
          }}
        >
          <text className="mmk-ctrl-title">微缩模型控制</text>
          <text
            className="mmk-ctrl-sub"
            style={{ opacity: Number(clampFloat(1 - c * 1.1, 0, 1).toFixed(2)) }}
          >
            Miniature Control
          </text>
        </view>
        <text className="mmk-ctrl-status">
          {telemetry.lastActionLabel || '就绪'}
        </text>
      </view>

      <view className="mmk-ctrl-grid-row" style={rowStyle}>
        <view
          className={
            activeAction === 'forward'
              ? 'mmk-ctrl-btn mmk-ctrl-btn-first mmk-ctrl-btn-active'
              : 'mmk-ctrl-btn mmk-ctrl-btn-first'
          }
          style={btnStyle}
          bindtap={() => onAction('forward')}
        >
          <text className="mmk-ctrl-btn-text">前进</text>
        </view>
        <view
          className={
            activeAction === 'pitch'
              ? 'mmk-ctrl-btn mmk-ctrl-btn-active'
              : 'mmk-ctrl-btn'
          }
          style={btnStyle}
          bindtap={() => onAction('pitch')}
        >
          <text className="mmk-ctrl-btn-text">俯仰</text>
        </view>
        <view
          className="mmk-ctrl-btn mmk-ctrl-btn-last mmk-ctrl-btn-dice"
          style={btnStyle}
          bindtap={onRollD20}
        >
          <text className="mmk-ctrl-btn-text">D20 骰子</text>
        </view>
      </view>

      <view className="mmk-ctrl-grid-row" style={rowStyle}>
        <view
          className={
            activeAction === 'backward'
              ? 'mmk-ctrl-btn mmk-ctrl-btn-first mmk-ctrl-btn-active'
              : 'mmk-ctrl-btn mmk-ctrl-btn-first'
          }
          style={btnStyle}
          bindtap={() => onAction('backward')}
        >
          <text className="mmk-ctrl-btn-text">后退</text>
        </view>
        <view
          className={
            activeAction === 'yaw'
              ? 'mmk-ctrl-btn mmk-ctrl-btn-active'
              : 'mmk-ctrl-btn'
          }
          style={btnStyle}
          bindtap={() => onAction('yaw')}
        >
          <text className="mmk-ctrl-btn-text">航向</text>
        </view>
        <view
          className={
            isListening
              ? 'mmk-ctrl-btn mmk-ctrl-btn-last mmk-ctrl-btn-listening'
              : 'mmk-ctrl-btn mmk-ctrl-btn-last'
          }
          style={btnStyle}
          bindtap={onToggleVoice}
        >
          <text className="mmk-ctrl-btn-text">
            {isListening ? '聆听中...' : '语音对话'}
          </text>
        </view>
      </view>

      <view className="mmk-ctrl-grid-row" style={rowStyle}>
        <view className="mmk-ctrl-split mmk-ctrl-btn-first">
          <view
            className={
              activeAction === 'turn_left'
                ? 'mmk-ctrl-btn mmk-ctrl-btn-first mmk-ctrl-btn-active'
                : 'mmk-ctrl-btn mmk-ctrl-btn-first'
            }
            style={btnStyle}
            bindtap={() => onAction('turn_left')}
          >
            <text className="mmk-ctrl-btn-text">左转</text>
          </view>
          <view
            className={
              activeAction === 'turn_right'
                ? 'mmk-ctrl-btn mmk-ctrl-btn-last mmk-ctrl-btn-active'
                : 'mmk-ctrl-btn mmk-ctrl-btn-last'
            }
            style={btnStyle}
            bindtap={() => onAction('turn_right')}
          >
            <text className="mmk-ctrl-btn-text">右转</text>
          </view>
        </view>
        <view
          className={
            activeAction === 'hop'
              ? 'mmk-ctrl-btn mmk-ctrl-btn-active'
              : 'mmk-ctrl-btn'
          }
          style={btnStyle}
          bindtap={() => onAction('hop')}
        >
          <text className="mmk-ctrl-btn-text">轻蹦跳跃</text>
        </view>
        <view
          className={
            activeAction === 'interact'
              ? 'mmk-ctrl-btn mmk-ctrl-btn-last mmk-ctrl-btn-active'
              : 'mmk-ctrl-btn mmk-ctrl-btn-last'
          }
          style={btnStyle}
          bindtap={onInteract}
        >
          <text className="mmk-ctrl-btn-text">互动反馈</text>
        </view>
      </view>

      <view className="mmk-slider-row">
        <text className="mmk-slider-label">速度</text>
        <view className="mmk-slider-steps" style={{ height: sliderH }}>
          {SLIDER_STEPS.map((step) => (
            <view
              key={`spd-${step}`}
              className="mmk-slider-hit"
              style={{ height: sliderH }}
              bindtap={() => onChangeSpeed(step)}
            >
              <view
                className={
                  telemetry.speed >= step
                    ? 'mmk-slider-seg mmk-slider-seg-filled'
                    : 'mmk-slider-seg'
                }
              />
            </view>
          ))}
        </view>
        <text className="mmk-slider-val">{`${telemetry.speed}%`}</text>
      </view>
    </view>
  );
}
