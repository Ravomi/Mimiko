import type { MiniAction, TelemetryState } from '@mimiko/core';

export type ControlVariant = 'floating' | 'docked' | 'touch';

export interface MiniControlPanelProps {
  variant: ControlVariant;
  telemetry: TelemetryState;
  activeAction: MiniAction | null;
  focused?: boolean;
  onAction: (action: MiniAction) => void;
  onRollD20: () => void;
  onChangeSpeed: (speed: number) => void;
  onChangePitch: (angle: number) => void;
}

const SLIDER_STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const PITCH_STEPS = [-40, -30, -20, -10, 0, 10, 20, 30, 40];

interface GridButtonItem {
  key: string;
  label: string;
  action?: MiniAction;
  isDice?: boolean;
}

const GRID_ROWS: GridButtonItem[][] = [
  [
    { key: 'forward', label: '前进', action: 'forward' },
    { key: 'pitch', label: '俯仰', action: 'pitch' },
    { key: 'dice', label: 'D20 骰子', isDice: true },
  ],
  [
    { key: 'backward', label: '后退', action: 'backward' },
    { key: 'yaw', label: '航向', action: 'yaw' },
    { key: 'voice', label: '语音对话', action: 'voice_chat' },
  ],
  [
    { key: 'turn', label: '左/右转', action: 'turn_left' },
    { key: 'hop', label: '轻蹦跳跃', action: 'hop' },
    { key: 'interact', label: '互动反馈', action: 'interact' },
  ],
];

export function MiniControlPanel({
  variant,
  telemetry,
  activeAction,
  focused = false,
  onAction,
  onRollD20,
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
            <view className="mmk-dpad-btn" bindtap={() => onAction('forward')}>
              <text className="mmk-dpad-arrow">▲</text>
            </view>
            <view className="mmk-dpad-mid">
              <view
                className="mmk-dpad-btn"
                bindtap={() => onAction('turn_left')}
              >
                <text className="mmk-dpad-arrow">◀</text>
              </view>
              <view
                className="mmk-dpad-center"
                bindtap={() => onAction('hop')}
              />
              <view
                className="mmk-dpad-btn"
                bindtap={() => onAction('turn_right')}
              >
                <text className="mmk-dpad-arrow">▶</text>
              </view>
            </view>
            <view className="mmk-dpad-btn" bindtap={() => onAction('backward')}>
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
                activeAction === 'voice_chat'
                  ? 'mmk-touch-action-btn mmk-touch-action-btn-last mmk-ctrl-btn-active'
                  : 'mmk-touch-action-btn mmk-touch-action-btn-last'
              }
              bindtap={() => onAction('voice_chat')}
            >
              <text className="mmk-ctrl-btn-text">语音互动</text>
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

      {GRID_ROWS.map((row, rowIdx) => (
        <view key={`row-${rowIdx}`} className="mmk-ctrl-grid-row">
          {row.map((btn, colIdx) => {
            const isActive = Boolean(btn.action && activeAction === btn.action);
            const cls = [
              'mmk-ctrl-btn',
              colIdx === 0 ? 'mmk-ctrl-btn-first' : '',
              colIdx === row.length - 1 ? 'mmk-ctrl-btn-last' : '',
              btn.isDice ? 'mmk-ctrl-btn-dice' : '',
              isActive ? 'mmk-ctrl-btn-active' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <view
                key={btn.key}
                className={cls}
                bindtap={() => {
                  if (btn.isDice) {
                    onRollD20();
                  } else if (btn.action) {
                    onAction(btn.action);
                  }
                }}
              >
                <text className="mmk-ctrl-btn-text">{btn.label}</text>
              </view>
            );
          })}
        </view>
      ))}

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
