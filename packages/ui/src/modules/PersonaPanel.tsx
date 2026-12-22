import { clampFloat, lerp } from '@mimiko/core';
import type { Persona } from '@mimiko/core';
import avatarBard from '../assets/avatar-bard.jpg';

export interface PersonaPanelProps {
  personas: Persona[];
  activePersonaId: string;
  panelWidth: number;
  panelHeight: number;
  horizontalProgress: number;
  detailed?: boolean;
  focused?: boolean;
  onSelectPersona: (personaId: string) => void;
  onCyclePersona: () => void;
}

interface AffinityRingProps {
  percent: number;
  size: number;
  fontSize: string;
}

function AffinityRing({ percent, size, fontSize }: AffinityRingProps) {
  const pct = clampFloat(Math.round(percent), 0, 100);
  const arcColor = '#c8a35a';
  const dim = 'transparent';
  return (
    <view
      className="mmk-ring-wrap"
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
    >
      <view
        className="mmk-ring-track"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: `${size / 2}px`,
        }}
      />
      <view
        className="mmk-ring-arc"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: `${size / 2}px`,
          borderTopColor: pct >= 12 ? arcColor : dim,
          borderRightColor: pct >= 38 ? arcColor : dim,
          borderBottomColor: pct >= 63 ? arcColor : dim,
          borderLeftColor: pct >= 88 ? arcColor : dim,
        }}
      />
      <text className="mmk-ring-text" style={{ fontSize }}>
        {`${pct}%`}
      </text>
    </view>
  );
}

const AVATAR_TONE: Record<Persona['accent'], string> = {
  olive: '#5a6b47',
  brass: '#6e5b38',
  terracotta: '#6e4538',
};

const AVATAR_INITIAL: Record<Persona['id'], string> = {
  bard: '诗',
  wizard: '法',
  tinkerer: '匠',
};

export function PersonaPanel({
  personas,
  activePersonaId,
  panelWidth,
  panelHeight,
  horizontalProgress,
  detailed = false,
  focused = false,
  onSelectPersona,
}: PersonaPanelProps) {
  const activePersona =
    personas.find((p) => p.id === activePersonaId) || personas[0];
  const v = clampFloat(horizontalProgress, 0, 1);
  const isMobileMode = v >= 0.5;

  // Wide uses separated top header capsule (32px + 8px gap) + 3-card container body
  const headerH = isMobileMode ? 20 : 32;
  const headerGap = isMobileMode ? 6 : 8;
  const bodyPadX = isMobileMode ? 10 : 10;
  const bodyPadY = isMobileMode ? 8 : 10;
  const innerW = Math.max(150, panelWidth - bodyPadX * 2);
  const detailH = detailed ? 88 : 0;
  const outerPadY = isMobileMode ? 8 : 0;
  const stageH = Math.max(
    42,
    panelHeight - headerH - headerGap - outerPadY * 2 - bodyPadY * 2 - detailH
  );

  const count = Math.max(1, personas.length);
  const vGap = 8;
  const vW = innerW;
  const vH = clampFloat((stageH - vGap * (count - 1)) / count, 48, 92);

  const hGap = 6;
  const hW = Math.max(58, (innerW - hGap * (count - 1)) / count);
  const hH = clampFloat(stageH, 42, 52);
  const hTop = (stageH - hH) / 2;

  const p1 = clampFloat(v * 2, 0, 1);
  const p2 = clampFloat((v - 0.5) * 2, 0, 1);

  return (
    <view
      className={
        isMobileMode
          ? focused
            ? 'mmk-card-fill mmk-personas-mobile mmk-panel-focused'
            : 'mmk-card-fill mmk-personas-mobile'
          : 'mmk-personas-wide-shell'
      }
    >
      <view
        className={
          isMobileMode
            ? 'mmk-panel-header-flat'
            : focused
              ? 'mmk-sidebar-cap-header mmk-panel-focused'
              : 'mmk-sidebar-cap-header'
        }
      >
        <text className="mmk-panel-title">
          {isMobileMode ? '切换人设 / Personas' : '人设切换 / Personas'}
        </text>
      </view>

      <view
        className={
          isMobileMode
            ? 'mmk-personas-body-flat'
            : focused
              ? 'mmk-sidebar-body-card mmk-panel-focused'
              : 'mmk-sidebar-body-card'
        }
      >
        <view
          className="mmk-personas-stage"
          style={{ height: `${stageH.toFixed(1)}px` }}
        >
          {personas.map((persona, idx) => {
            const isActive = persona.id === activePersonaId;
            const vTop = idx * (vH + vGap);
            const hLeft = idx * (hW + hGap);

            const left = lerp(0, hLeft, p1);
            const cardW = lerp(vW, hW, p1);
            const top = lerp(vTop, hTop, p2);
            const cardH = lerp(vH, hH, p2);

            const isCompact = cardW < 145;
            const hideEn = cardW < 130;
            const hideRing = cardW < 84;
            const showAvatar = isMobileMode && cardW >= 96;
            const ringSize = isCompact ? 22 : 40;
            const ringFont = isCompact ? '7px' : '10.5px';
            const titleSize = isCompact ? '9.5px' : '13px';

            return (
              <view
                key={persona.id}
                className={
                  isActive
                    ? 'mmk-persona-card mmk-persona-card-active'
                    : 'mmk-persona-card'
                }
                style={{
                  left: `${left.toFixed(1)}px`,
                  top: `${top.toFixed(1)}px`,
                  width: `${cardW.toFixed(1)}px`,
                  height: `${cardH.toFixed(1)}px`,
                  paddingLeft: isCompact ? '5px' : '13px',
                  paddingRight: isCompact ? '5px' : '12px',
                  paddingTop: isCompact ? '4px' : '8px',
                  paddingBottom: isCompact ? '4px' : '8px',
                  borderRadius: isCompact ? '18px' : '12px',
                }}
                bindtap={() => onSelectPersona(persona.id)}
              >
                {showAvatar ? (
                  persona.id === 'bard' ? (
                    <image
                      className="mmk-persona-mini-avatar"
                      src={avatarBard}
                      mode="aspectFill"
                    />
                  ) : (
                    <view
                      className="mmk-persona-mini-avatar mmk-persona-mini-monogram"
                      style={{ backgroundColor: AVATAR_TONE[persona.accent] }}
                    >
                      <text className="mmk-persona-monogram-text">
                        {AVATAR_INITIAL[persona.id] || '角'}
                      </text>
                    </view>
                  )
                ) : null}

                <view className="mmk-persona-info">
                  <text
                    className="mmk-persona-zh"
                    style={{ fontSize: titleSize }}
                  >
                    {persona.nameZh}
                  </text>
                  <text
                    className="mmk-persona-en"
                    style={{
                      opacity: hideEn ? 0 : 1,
                      height: hideEn ? '0px' : '13px',
                      fontSize: isCompact ? '8px' : '10.5px',
                      marginTop: hideEn ? '0px' : '2px',
                    }}
                  >
                    {persona.nameEn}
                  </text>
                </view>

                {!hideRing ? (
                  <view style={{ marginLeft: isCompact ? '3px' : '8px' }}>
                    <AffinityRing
                      percent={persona.affinityPercent}
                      size={ringSize}
                      fontSize={ringFont}
                    />
                  </view>
                ) : null}
              </view>
            );
          })}
        </view>

        {detailed && activePersona ? (
          <view className="mmk-detail-box">
            <text className="mmk-detail-meta">
              {`音色风格：${activePersona.voiceStyle}`}
            </text>
            <text className="mmk-detail-text">
              {activePersona.systemPrompt}
            </text>
          </view>
        ) : null}
      </view>
    </view>
  );
}
