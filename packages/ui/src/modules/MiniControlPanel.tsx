import type { MiniAction, TelemetryState } from '@mimiko/core';

export type ControlVariant = 'floating' | 'docked' | 'touch';

export interface MiniControlPanelProps {
  variant: ControlVariant;
  telemetry: TelemetryState;
  activeAction: MiniAction | null;
  focused?: boolean;
  isListening?: boolean;
  onAction: (action: MiniAction) => void;
  onRollD20: () => void;
  onToggleVoice: () => void;
  onInteract: () => void;
  onChangeSpeed: (speed: number) => void;
  onChangePitch: (angle: number) => void;
}

const SLIDER_STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const PITCH_STEPS = [-40, -30, -20, -10, 0, 10, 20, 30, 40];

export function MiniControlPanel({
  variant,
  telemetry,
  activeAction,
  focused = false,
  isListening = false,
  onAction,
  onRollD20,
  onToggleVoice,
  onInteract,
  onChangeSpeed,
  onChangePitch,
}: MiniControlPanelProps) {
  if (variant === 'touch') {
    return (
      <view
        className={
          focused ? 'mmk-ctrl-touch mmk-panel-focused' : 'mmk-ctrl-touch'
        }
      >
        <view className="mmk-ctrl-header">
          <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'baseline' }}>
            <text className="mmk-ctrl-title">微缩模型控制</text>
            <text className="mmk-ctrl-sub">Miniature Control</text>
          </view>
          <text className="mmk-ctrl-status">
            {telemetry.lastActionLabel || '待命'}
          </text>
        </view>

        <view className="mmk-touch-zones">
          <view className="mmk-dpad">
            <view
              className={
                activeAction === 'forward'
                  ? 'mmk-dpad-btn mmk-ctrl-btn-active'
                  : 'mmk-dpad-btn'
              }
              bindtap={() => onAction('forward')}
            >
              <text className="mmk-dpad-arrow">▲</text>
            </view>
            <view className="mmk-dpad-mid">
              <view
                className={
                  activeAction === 'turn_left'
                    ? 'mmk-dpad-btn mmk-ctrl-btn-active'
                    : 'mmk-dpad-btn'
                }
                bindtap={() => onAction('turn_left')}
              >
                <text className="mmk-dpad-arrow">◀</text>
              </view>
              <view
                className={
                  activeAction === 'hop'
                    ? 'mmk-dpad-center mmk-ctrl-btn-active'
                    : 'mmk-dpad-center'
                }
                bindtap={() => onAction('hop')}
              />
              <view
                className={
                  activeAction === 'turn_right'
                    ? 'mmk-dpad-btn mmk-ctrl-btn-active'
                    : 'mmk-dpad-btn'
                }
                bindtap={() => onAction('turn_right')}
              >
                <text className="mmk-dpad-arrow">▶</text>
              </view>
            </view>
            <view
              className={
                activeAction === 'backward'
                  ? 'mmk-dpad-btn mmk-ctrl-btn-active'
                  : 'mmk-dpad-btn'
              }
              bindtap={() => onAction('backward')}
            >
              <text className="mmk-dpad-arrow">▼</text>
            </view>
          </view>

          <view className="mmk-touch-sliders">
            <view style={{ marginBottom: '6px' }}>
              <text className="mmk-slider-label-wide">
                {`速度  ${telemetry.speed}%`}
              </text>
              <view className="mmk-slider-steps">
                {SLIDER_STEPS.map((step) => (
                  <view
                    key={`sp-${step}`}
                    className="mmk-slider-hit"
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
            </view>
            <view>
              <text className="mmk-slider-label-wide">
                {`胸前倾斜视角  ${telemetry.pitchAngle > 0 ? `+${telemetry.pitchAngle}` : telemetry.pitchAngle}°`}
              </text>
              <view className="mmk-slider-steps">
                {PITCH_STEPS.map((deg) => (
                  <view
                    key={`pt-${deg}`}
                    className="mmk-slider-hit"
                    bindtap={() => onChangePitch(deg)}
                  >
                    <view
                      className={
                        telemetry.pitchAngle >= deg
                          ? 'mmk-slider-seg mmk-slider-seg-filled'
                          : 'mmk-slider-seg'
                      }
                    />
                  </view>
                ))}
              </view>
            </view>
          </view>

          <view className="mmk-touch-actions">
            <view
              className="mmk-touch-action-btn mmk-ctrl-btn-dice"
              bindtap={onRollD20}
            >
              <text className="mmk-ctrl-btn-text">D20 骰子</text>
            </view>
            <view
              className={
                isListening
                  ? 'mmk-touch-action-btn mmk-touch-action-btn-last mmk-ctrl-btn-listening'
                  : 'mmk-touch-action-btn mmk-touch-action-btn-last'
              }
              bindtap={onToggleVoice}
            >
              <text className="mmk-ctrl-btn-text">
                {isListening ? '聆听中...' : '语音互动'}
              </text>
            </view>
          </view>
        </view>
      </view>
    );
  }

  const rootCls = [
    'mmk-ctrl',
    variant === 'docked' ? 'mmk-ctrl-docked' : '',
    focused ? 'mmk-panel-focused' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <view className={rootCls}>
      <view className="mmk-ctrl-header">
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'baseline' }}>
          <text className="mmk-ctrl-title">微缩模型控制</text>
          <text className="mmk-ctrl-sub">Miniature Control</text>
        </view>
        <text className="mmk-ctrl-status">
          {telemetry.lastActionLabel || '就绪'}
        </text>
      </view>

      <view className="mmk-ctrl-grid-row">
        <view
          className={
            activeAction === 'forward'
              ? 'mmk-ctrl-btn mmk-ctrl-btn-first mmk-ctrl-btn-active'
              : 'mmk-ctrl-btn mmk-ctrl-btn-first'
          }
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
          bindtap={() => onAction('pitch')}
        >
          <text className="mmk-ctrl-btn-text">俯仰</text>
        </view>
        <view
          className="mmk-ctrl-btn mmk-ctrl-btn-last mmk-ctrl-btn-dice"
          bindtap={onRollD20}
        >
          <text className="mmk-ctrl-btn-text">D20 骰子</text>
        </view>
      </view>

      <view className="mmk-ctrl-grid-row">
        <view
          className={
            activeAction === 'backward'
              ? 'mmk-ctrl-btn mmk-ctrl-btn-first mmk-ctrl-btn-active'
              : 'mmk-ctrl-btn mmk-ctrl-btn-first'
          }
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
          bindtap={onToggleVoice}
        >
          <text className="mmk-ctrl-btn-text">
            {isListening ? '聆听中...' : '语音对话'}
          </text>
        </view>
      </view>

      <view className="mmk-ctrl-grid-row">
        <view className="mmk-ctrl-split mmk-ctrl-btn-first">
          <view
            className={
              activeAction === 'turn_left'
                ? 'mmk-ctrl-btn mmk-ctrl-btn-first mmk-ctrl-btn-active'
                : 'mmk-ctrl-btn mmk-ctrl-btn-first'
            }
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
          bindtap={onInteract}
        >
          <text className="mmk-ctrl-btn-text">互动反馈</text>
        </view>
      </view>

      <view className="mmk-slider-row">
        <text className="mmk-slider-label">速度</text>
        <view className="mmk-slider-steps">
          {SLIDER_STEPS.map((step) => (
            <view
              key={`spd-${step}`}
              className="mmk-slider-hit"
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
