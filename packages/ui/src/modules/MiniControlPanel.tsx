import { clampFloat } from '@mimiko/core';
import type { MiniAction, TelemetryState } from '@mimiko/core';
import { sfIcons } from '../icons/sfIcons';
import './SidePanels.css';

export interface MiniControlPanelProps {
  telemetry: TelemetryState;
  activeAction: MiniAction | null;
  panelWidth: number;
  touchProgress?: number;
  focused?: boolean;
  isListening?: boolean;
  onAction: (action: MiniAction) => void;
  onRollD20: () => void;
  onToggleVoice: () => void;
  onInteract: () => void;
  onChangeSpeed: (speed: number) => void;
  onChangePitch?: (angle: number) => void;
}

const SPEED_STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const PITCH_STEPS = [-40, -30, -20, -10, 0, 10, 20, 30, 40];

interface BrassSliderProps {
  valuePercent: number;
  steps: number[];
  stacked?: boolean;
  onSelectStep: (value: number) => void;
}

export function BrassSlider({
  valuePercent,
  steps,
  stacked = false,
  onSelectStep,
}: BrassSliderProps) {
  const pct = clampFloat(valuePercent, 6, 94);
  return (
    <view
      className={
        stacked
          ? 'mmk-brass-slider mmk-brass-slider-stacked'
          : 'mmk-brass-slider mmk-brass-slider-inline'
      }
    >
      <view className="mmk-brass-track" />
      <view
        className="mmk-brass-track-fill"
        style={{ width: `${pct.toFixed(1)}%` }}
      />
      <view
        className="mmk-brass-knob"
        style={{ left: `${pct.toFixed(1)}%` }}
      />
      <view className="mmk-brass-hit-row">
        {steps.map((step) => (
          <view
            key={`bs-${step}`}
            className="mmk-brass-hit-seg"
            bindtap={() => onSelectStep(step)}
          />
        ))}
      </view>
    </view>
  );
}

export function MiniControlPanel({
  telemetry,
  activeAction,
  panelWidth,
  touchProgress = 0,
  focused = false,
  isListening = false,
  onAction,
  onRollD20,
  onToggleVoice,
  onInteract,
  onChangeSpeed,
  onChangePitch,
}: MiniControlPanelProps) {
  const t = clampFloat(touchProgress, 0, 1);
  const wideOpacity = clampFloat(1 - t * 1.4, 0, 1);
  const touchOpacity = clampFloat((t - 0.25) * 1.35, 0, 1);
  const isCompactHeader = panelWidth < 520;

  const pitchPercent = ((telemetry.pitchAngle + 40) / 80) * 100;
  const spdText = `SPD ${telemetry.speed}%`;
  const pitchText = `PITCH ${telemetry.pitchAngle > 0 ? '+' : ''}${telemetry.pitchAngle}°`;
  const hdgText = `HDG ${telemetry.yawAngle > 0 ? '+' : ''}${telemetry.yawAngle}°`;

  return (
    <view
      className={
        focused
          ? 'mmk-card-fill mmk-ctrl-unified mmk-panel-focused'
          : 'mmk-card-fill mmk-ctrl-unified'
      }
    >
      {/* Wide Desktop/Tablet 3x3 beveled keycap console */}
      <view
        className="mmk-ctrl-wide-layer"
        style={{
          opacity: Number(wideOpacity.toFixed(2)),
          pointerEvents: wideOpacity < 0.25 ? 'none' : 'auto',
        }}
      >
        <view className="mmk-ctrl-header-col">
          {isCompactHeader ? (
            <view className="mmk-ctrl-title-stack">
              <text className="mmk-ctrl-title">
                智能微缩模型控制 (内置滚轮底盘 · 胸口镜头)
              </text>
              <view className="mmk-ctrl-sub-row">
                <text className="mmk-ctrl-sub-block">Miniature Control</text>
                <view className="mmk-ctrl-telem-row">
                  <view className="mmk-ctrl-telem-pill mmk-ctrl-telem-pill-first">
                    <text className="mmk-ctrl-telem-text">{spdText}</text>
                  </view>
                  <view
                    className={
                      telemetry.pitchAngle !== 0
                        ? 'mmk-ctrl-telem-pill mmk-ctrl-telem-pill-active'
                        : 'mmk-ctrl-telem-pill'
                    }
                  >
                    <text className="mmk-ctrl-telem-text">{pitchText}</text>
                  </view>
                  <view
                    className={
                      telemetry.yawAngle !== 0
                        ? 'mmk-ctrl-telem-pill mmk-ctrl-telem-pill-active'
                        : 'mmk-ctrl-telem-pill'
                    }
                  >
                    <text className="mmk-ctrl-telem-text">{hdgText}</text>
                  </view>
                </view>
              </view>
            </view>
          ) : (
            <view className="mmk-ctrl-header-inline">
              <text className="mmk-ctrl-title">
                智能微缩模型控制 (内置滚轮底盘 · 胸口镜头) / Miniature Control
              </text>
              <view className="mmk-ctrl-telem-row">
                <view className="mmk-ctrl-telem-pill mmk-ctrl-telem-pill-first">
                  <text className="mmk-ctrl-telem-text">{spdText}</text>
                </view>
                <view
                  className={
                    telemetry.pitchAngle !== 0
                      ? 'mmk-ctrl-telem-pill mmk-ctrl-telem-pill-active'
                      : 'mmk-ctrl-telem-pill'
                  }
                >
                  <text className="mmk-ctrl-telem-text">{pitchText}</text>
                </view>
                <view
                  className={
                    telemetry.yawAngle !== 0
                      ? 'mmk-ctrl-telem-pill mmk-ctrl-telem-pill-active'
                      : 'mmk-ctrl-telem-pill'
                  }
                >
                  <text className="mmk-ctrl-telem-text">{hdgText}</text>
                </view>
              </view>
            </view>
          )}
        </view>

        <view className="mmk-ctrl-grid">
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
              className="mmk-ctrl-btn mmk-ctrl-btn-last mmk-ctrl-btn-row-ic"
              bindtap={onRollD20}
            >
              <image
                className="mmk-sf-icon-btn"
                src={sfIcons.dice}
                mode="aspectFit"
              />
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
                  ? 'mmk-ctrl-btn mmk-ctrl-btn-last mmk-ctrl-btn-row-ic mmk-ctrl-btn-listening'
                  : 'mmk-ctrl-btn mmk-ctrl-btn-last mmk-ctrl-btn-row-ic'
              }
              bindtap={onToggleVoice}
            >
              <image
                className="mmk-sf-icon-btn"
                src={isListening ? sfIcons.waveform : sfIcons.mic}
                mode="aspectFit"
              />
              <text className="mmk-ctrl-btn-text">
                {isListening ? '聆听中...' : '语音对话'}
              </text>
            </view>
          </view>

          <view className="mmk-ctrl-grid-row mmk-ctrl-grid-row-last">
            <view
              className={
                activeAction === 'turn_left' || activeAction === 'turn_right'
                  ? 'mmk-ctrl-btn mmk-ctrl-btn-first mmk-ctrl-turn-pill mmk-ctrl-btn-active'
                  : 'mmk-ctrl-btn mmk-ctrl-btn-first mmk-ctrl-turn-pill'
              }
            >
              <view
                className="mmk-turn-half mmk-turn-half-left"
                bindtap={() => onAction('turn_left')}
              >
                <text className="mmk-ctrl-btn-text">左/</text>
              </view>
              <view
                className="mmk-turn-half mmk-turn-half-right"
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
        </view>

        <view className="mmk-slider-row">
          <text className="mmk-slider-label">速度</text>
          <BrassSlider
            valuePercent={telemetry.speed}
            steps={SPEED_STEPS}
            onSelectStep={onChangeSpeed}
          />
          <text className="mmk-ctrl-speed-val">{`${telemetry.speed}%`}</text>
        </view>
      </view>

      {/* Mobile 9:16 3-zone touch layout with genuine Apple SF Symbol arrows */}
      <view
        className="mmk-ctrl-touch-layer"
        style={{
          opacity: Number(touchOpacity.toFixed(2)),
          pointerEvents: touchOpacity < 0.25 ? 'none' : 'auto',
        }}
      >
        <text className="mmk-ctrl-title">微缩模型控制 (Miniature Control)</text>

        <view className="mmk-touch-zones">
          <view className="mmk-dpad">
            <view
              data-testid="dpad-up"
              className={
                activeAction === 'forward'
                  ? 'mmk-dpad-btn mmk-ctrl-btn-active'
                  : 'mmk-dpad-btn'
              }
              bindtap={() => onAction('forward')}
            >
              <image
                className="mmk-sf-icon-dpad"
                src={sfIcons.up}
                mode="aspectFit"
              />
            </view>
            <view className="mmk-dpad-mid">
              <view
                data-testid="dpad-left"
                className={
                  activeAction === 'turn_left'
                    ? 'mmk-dpad-btn mmk-ctrl-btn-active'
                    : 'mmk-dpad-btn'
                }
                bindtap={() => onAction('turn_left')}
              >
                <image
                  className="mmk-sf-icon-dpad"
                  src={sfIcons.left}
                  mode="aspectFit"
                />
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
                data-testid="dpad-right"
                className={
                  activeAction === 'turn_right'
                    ? 'mmk-dpad-btn mmk-ctrl-btn-active'
                    : 'mmk-dpad-btn'
                }
                bindtap={() => onAction('turn_right')}
              >
                <image
                  className="mmk-sf-icon-dpad"
                  src={sfIcons.right}
                  mode="aspectFit"
                />
              </view>
            </view>
            <view
              data-testid="dpad-down"
              className={
                activeAction === 'backward'
                  ? 'mmk-dpad-btn mmk-ctrl-btn-active'
                  : 'mmk-dpad-btn'
              }
              bindtap={() => onAction('backward')}
            >
              <image
                className="mmk-sf-icon-dpad"
                src={sfIcons.down}
                mode="aspectFit"
              />
            </view>
          </view>

          <view className="mmk-touch-sliders">
            <view className="mmk-touch-slider-group">
              <text className="mmk-touch-slider-label">速度</text>
              <BrassSlider
                valuePercent={telemetry.speed}
                steps={SPEED_STEPS}
                stacked
                onSelectStep={onChangeSpeed}
              />
            </view>
            <view className="mmk-touch-slider-group mmk-touch-slider-group-last">
              <text className="mmk-touch-slider-label">胸前倾斜角度</text>
              <BrassSlider
                valuePercent={pitchPercent}
                steps={PITCH_STEPS}
                stacked
                onSelectStep={(deg) => onChangePitch?.(deg)}
              />
            </view>
          </view>

          <view className="mmk-touch-actions">
            <view
              className="mmk-touch-action-btn mmk-ctrl-btn-row-ic"
              bindtap={onRollD20}
            >
              <image
                className="mmk-sf-icon-btn"
                src={sfIcons.dice}
                mode="aspectFit"
              />
              <text className="mmk-ctrl-btn-text">D20 骰子</text>
            </view>
            <view
              className={
                isListening
                  ? 'mmk-touch-action-btn mmk-touch-action-btn-last mmk-ctrl-btn-row-ic mmk-ctrl-btn-listening'
                  : 'mmk-touch-action-btn mmk-touch-action-btn-last mmk-ctrl-btn-row-ic'
              }
              bindtap={onToggleVoice}
            >
              <image
                className="mmk-sf-icon-btn"
                src={isListening ? sfIcons.waveform : sfIcons.mic}
                mode="aspectFit"
              />
              <text className="mmk-ctrl-btn-text">
                {isListening ? '聆听中...' : '语音互动'}
              </text>
            </view>
          </view>
        </view>
      </view>
    </view>
  );
}
