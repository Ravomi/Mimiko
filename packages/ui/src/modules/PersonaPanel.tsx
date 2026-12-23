import { clampFloat, lerp } from '@mimiko/core';
import type { Persona } from '@mimiko/core';
import { sfIcons } from '../icons/sfIcons';
import './SidePanels.css';

export interface PersonaPanelProps {
  personas: Persona[];
  activePersonaId: string;
  panelWidth: number;
  panelHeight: number;
  horizontalProgress: number;
  focused?: boolean;
  onSelectPersona: (personaId: string) => void;
  onOpenStudio: () => void;
}

interface AffinityRingProps {
  percent: number;
  size: number;
  fontSize: string;
  arcColor?: string;
}

export function AffinityRing({ percent, size, fontSize, arcColor = '#efc981' }: AffinityRingProps) {
  const pct = clampFloat(Math.round(percent), 0, 100);
  const dim = 'transparent';
  const half = size / 2;
  const rightDeg = -135 + clampFloat(pct, 0, 50) * 3.6;
  const leftDeg = -135 + clampFloat(pct - 50, 0, 50) * 3.6;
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
          borderRadius: `${half}px`,
        }}
      />
      <view
        className="mmk-ring-clip"
        style={{
          left: `${half}px`,
          top: '0px',
          width: `${half}px`,
          height: `${size}px`,
        }}
      >
        <view
          className="mmk-ring-semi"
          style={{
            left: `-${half}px`,
            top: '0px',
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: `${half}px`,
            borderTopColor: pct > 0 ? arcColor : dim,
            borderRightColor: pct > 0 ? arcColor : dim,
            borderBottomColor: dim,
            borderLeftColor: dim,
            transform: `rotate(${rightDeg.toFixed(1)}deg)`,
          }}
        />
      </view>
      {pct > 50 ? (
        <view
          className="mmk-ring-clip"
          style={{
            left: '0px',
            top: '0px',
            width: `${half}px`,
            height: `${size}px`,
          }}
        >
          <view
            className="mmk-ring-semi"
            style={{
              left: '0px',
              top: '0px',
              width: `${size}px`,
              height: `${size}px`,
              borderRadius: `${half}px`,
              borderTopColor: dim,
              borderRightColor: dim,
              borderBottomColor: arcColor,
              borderLeftColor: arcColor,
              transform: `rotate(${leftDeg.toFixed(1)}deg)`,
            }}
          />
        </view>
      ) : null}
      <text className="mmk-ring-text" style={{ fontSize }}>
        {`${pct}%`}
      </text>
    </view>
  );
}

const AVATAR_TONE: Record<Persona['accent'], string> = {
  olive: '#393e28',
  brass: '#483a60',
  terracotta: '#694334',
};

export function getPersonaIcon(personaId: string): string {
  if (personaId === 'bard') return sfIcons.bard;
  if (personaId === 'wizard') return sfIcons.wizard;
  if (personaId === 'tinkerer') return sfIcons.tinkerer;
  if (personaId === 'paladin') return sfIcons.paladin;
  return sfIcons.sparkleBrass;
}

export function PersonaPanel({
  personas,
  activePersonaId,
  panelWidth,
  panelHeight,
  horizontalProgress,
  focused = false,
  onSelectPersona,
  onOpenStudio,
}: PersonaPanelProps) {
  const visible = personas.slice(0, 3);
  const selected = personas.find((persona) => persona.id === activePersonaId);
  if (selected && !visible.includes(selected)) visible[2] = selected;
  const v = clampFloat(horizontalProgress, 0, 1);
  const isMobileMode = v >= 0.5;

  const headerH = isMobileMode ? 24 : 40;
  const bodyPadX = isMobileMode ? 11 : 0;
  const bodyPadY = isMobileMode ? 7 : 0;
  const headerGap = isMobileMode ? 0 : 10;
  const innerW = Math.max(150, panelWidth - bodyPadX * 2 - 2);
  const stageH = Math.max(44, panelHeight - headerH - headerGap - bodyPadY * 2 - 2);

  const count = Math.max(1, visible.length);
  const overlap = clampFloat(stageH / 15, 10, 24);
  const vW = innerW;
  const vH = stageH / count;

  const hGap = 6;
  const activeIdx = Math.max(
    0,
    visible.findIndex((p) => p.id === activePersonaId)
  );
  const activeMobW = Math.round(
    clampFloat(innerW * 0.44, Math.min(132, innerW * 0.45), 184)
  );
  const otherMobW = Math.max(
    36,
    (innerW - activeMobW - hGap * Math.max(0, count - 1)) /
      Math.max(1, count - 1)
  );
  const hH = clampFloat(stageH, 44, 54);
  const hTop = (stageH - hH) / 2;

  const p1 = clampFloat(v * 2, 0, 1);
  const p2 = clampFloat((v - 0.5) * 2, 0, 1);

  const mobLefts: number[] = [];
  let cursor = 0;
  for (let i = 0; i < visible.length; i += 1) {
    mobLefts.push(cursor);
    cursor += (i === activeIdx ? activeMobW : otherMobW) + hGap;
  }

  return (
    <view
      className={`mmk-card-fill mmk-unified-panel${isMobileMode ? '' : ' mmk-roster'}${focused ? ' mmk-panel-focused' : ''}`}
    >
      <view
        className={
          isMobileMode
            ? 'mmk-unified-panel-head mmk-unified-panel-head-mobile'
            : 'mmk-unified-panel-head mmk-roster-title'
        }
        style={{ height: `${headerH}px`, marginBottom: `${headerGap}px` }}
        bindtap={onOpenStudio}
      >
        <text className="mmk-panel-title">
          {isMobileMode ? '切换人设 / Personas' : '人设切换 / Personas'}
        </text>
        <text className="mmk-roster-more">›</text>
      </view>

      <view
        className="mmk-personas-body"
        style={{
          paddingLeft: `${bodyPadX}px`,
          paddingRight: `${bodyPadX}px`,
          paddingTop: `${bodyPadY}px`,
          paddingBottom: `${bodyPadY}px`,
        }}
      >
        <view
          className="mmk-personas-stage"
          style={{ height: `${stageH.toFixed(1)}px` }}
        >
          {visible.map((persona, idx) => {
            const isActive = persona.id === activePersonaId;
            const vTop = idx * vH;
            const hTargetW = idx === activeIdx ? activeMobW : otherMobW;
            const hLeft = mobLefts[idx] ?? 0;

            const left = lerp(0, hLeft, p1);
            const cardW = lerp(vW, hTargetW, p1);
            const top = lerp(vTop, hTop, p2);
            const fold = idx < count - 1 ? overlap * (1 - p2) : 0;
            const cardH = lerp(vH, hH, p2) + fold;

            const isCompact = isMobileMode || cardW < 168;
            const isNarrowWide = !isMobileMode && !isCompact && cardW < 250;
            const showEn = cardW >= 134;
            const hideRing = cardW < 84;
            const showIcon = !isCompact || cardW >= 154 || (isActive && cardW >= 132);
            const ringSize = isCompact ? 24 : isNarrowWide ? 32 : cardW >= 220 ? 44 : 38;
            const ringFont = isCompact ? '7.5px' : isNarrowWide ? '10px' : '11.5px';
            const titleSize = isCompact ? (cardW >= 150 ? '12px' : '9.5px') : isNarrowWide ? '13px' : '15px';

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
                  paddingLeft: isCompact ? '6px' : isNarrowWide ? '12px' : '18px',
                  paddingRight: isCompact ? '5px' : isNarrowWide ? '12px' : '16px',
                  paddingTop: isCompact ? '4px' : '10px',
                  paddingBottom: `${fold + (isCompact ? 4 : 10)}px`,
                  borderRadius: isCompact ? '14px' : '20px',
                  backgroundColor: isActive ? '#50583a' : idx % 2 ? '#393531' : '#322f2c',
                  borderColor: isActive ? '#737b52' : '#49443e',
                }}
                bindtap={() => onSelectPersona(persona.id)}
              >
                {showIcon ? (
                  <view
                    className={isCompact ? 'mmk-persona-mini-avatar mmk-persona-mini-monogram' : 'mmk-profession-badge'}
                    style={{ backgroundColor: AVATAR_TONE[persona.accent] }}
                  >
                    <image
                      className={isCompact ? 'mmk-sf-icon-xs' : 'mmk-profession-icon'}
                      src={getPersonaIcon(persona.id)}
                      mode="aspectFit"
                    />
                  </view>
                ) : null}

                <view className="mmk-persona-info">
                  <text
                    className="mmk-persona-zh"
                    style={{ fontSize: titleSize, lineHeight: isCompact ? '12px' : '21px' }}
                  >
                    {persona.nameZh}
                  </text>
                  {showEn ? (
                    <text
                      className={isCompact ? 'mmk-persona-en' : 'mmk-persona-sub-line'}
                      style={{
                        fontSize: isCompact ? (cardW >= 154 ? '9px' : '7.5px') : isNarrowWide ? '10px' : '11px',
                        marginTop: isCompact ? '1px' : '2px',
                      }}
                    >
                      {persona.nameEn}
                    </text>
                  ) : null}
                </view>

                {!hideRing ? (
                  <view style={{ marginLeft: isCompact ? '3px' : '8px' }}>
                    <AffinityRing
                      percent={persona.affinityPercent}
                      arcColor={persona.accent === 'brass' ? '#abb98b' : '#dfbb78'}
                      size={ringSize}
                      fontSize={ringFont}
                    />
                  </view>
                ) : null}
              </view>
            );
          })}
        </view>
      </view>
    </view>
  );
}
