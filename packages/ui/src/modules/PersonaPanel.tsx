import { clampFloat, lerp } from '@mimiko/core';
import type { Persona } from '@mimiko/core';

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

export function PersonaPanel({
  personas,
  activePersonaId,
  panelWidth,
  panelHeight,
  horizontalProgress,
  detailed = false,
  focused = false,
  onSelectPersona,
  onCyclePersona,
}: PersonaPanelProps) {
  const activePersona =
    personas.find((p) => p.id === activePersonaId) || personas[0];
  const v = clampFloat(horizontalProgress, 0, 1);

  const innerW = Math.max(160, panelWidth - 24);
  const detailH = detailed ? 88 : 0;
  const stageH = Math.max(48, panelHeight - 24 - 28 - detailH);

  const count = Math.max(1, personas.length);
  const vGap = 8;
  const vW = innerW;
  const vH = clampFloat((stageH - vGap * (count - 1)) / count, 46, 76);

  const hGap = 6;
  const hW = Math.max(58, (innerW - hGap * (count - 1)) / count);
  const hH = clampFloat(stageH, 46, 68);
  const hTop = (stageH - hH) / 2;

  // Orthogonal 2-step sub-card transition prevents diagonal shingling overlap
  const p1 = clampFloat(v * 2, 0, 1);
  const p2 = clampFloat((v - 0.5) * 2, 0, 1);

  return (
    <view
      className={
        focused ? 'mmk-card-fill mmk-panel-focused' : 'mmk-card-fill'
      }
    >
      <view className="mmk-panel-header">
        <text className="mmk-panel-title">人设切换 / Personas</text>
        <view className="mmk-cycle-pill" bindtap={onCyclePersona}>
          <text className="mmk-cycle-pill-text">切换 ↻</text>
        </view>
      </view>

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

          const isCompact = cardW < 135;
          const hideEn = cardW < 130;
          const hideRing = cardW < 86;
          const ringSize = isCompact ? 24 : 36;
          const titleSize = cardW < 90 ? '9px' : isCompact ? '10px' : '12.5px';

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
                paddingLeft: isCompact ? '5px' : '11px',
                paddingRight: isCompact ? '5px' : '11px',
                paddingTop: isCompact ? '4px' : '8px',
                paddingBottom: isCompact ? '4px' : '8px',
              }}
              bindtap={() => onSelectPersona(persona.id)}
            >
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
                    height: hideEn ? '0px' : '14px',
                    marginTop: hideEn ? '0px' : '2px',
                  }}
                >
                  {persona.nameEn}
                </text>
              </view>
              <view
                className={isActive ? 'mmk-ring' : 'mmk-ring mmk-ring-dim'}
                style={
                  hideRing
                    ? {
                        width: '0px',
                        height: '0px',
                        marginLeft: '0px',
                        borderWidth: '0px',
                        opacity: 0,
                        overflow: 'hidden',
                      }
                    : {
                        width: `${ringSize}px`,
                        height: `${ringSize}px`,
                        borderRadius: `${ringSize / 2}px`,
                        marginLeft: isCompact ? '3px' : '8px',
                        opacity: 1,
                      }
                }
              >
                <text
                  className="mmk-ring-text"
                  style={{ fontSize: isCompact ? '8px' : '10px' }}
                >
                  {`${persona.affinityPercent}%`}
                </text>
              </view>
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
  );
}
