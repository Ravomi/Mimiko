import { clampFloat, lerp } from '@mimiko/core';
import type { Persona } from '@mimiko/core';
import avatarBard from '../assets/avatar-bard.jpg';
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
}

export function AffinityRing({ percent, size, fontSize }: AffinityRingProps) {
  const pct = clampFloat(Math.round(percent), 0, 100);
  const arcColor = '#efc981';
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
  olive: '#4e5f3d',
  brass: '#3c3154',
  terracotta: '#6b3e30',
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
  const v = clampFloat(horizontalProgress, 0, 1);
  const isMobileMode = v >= 0.5;

  const headerH = isMobileMode ? 24 : 40;
  const bodyPadX = 11;
  const bodyPadY = isMobileMode ? 7 : 12;
  const innerW = Math.max(150, panelWidth - bodyPadX * 2);
  const stageH = Math.max(44, panelHeight - headerH - bodyPadY * 2);

  const count = Math.max(1, visible.length);
  const vGap = 10;
  const vW = innerW;
  const vH = clampFloat((stageH - vGap * (count - 1)) / count, 52, 98);

  const hGap = 6;
  const activeIdx = Math.max(
    0,
    visible.findIndex((p) => p.id === activePersonaId)
  );
  const activeMobW = clampFloat(Math.round(innerW * 0.44), 134, 166);
  const otherMobW = Math.max(
    58,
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
      className={
        focused
          ? 'mmk-card-fill mmk-unified-panel mmk-panel-focused'
          : 'mmk-card-fill mmk-unified-panel'
      }
    >
      <view
        className={
          isMobileMode
            ? 'mmk-unified-panel-head mmk-unified-panel-head-mobile'
            : 'mmk-unified-panel-head'
        }
        bindtap={onOpenStudio}
      >
        <text className="mmk-panel-title">
          {isMobileMode ? '切换人设 / Personas' : '人设切换 / Personas'}
        </text>
        <text className="mmk-editorial-micro">
          {`${String(personas.length).padStart(2, '0')} PRESETS ›`}
        </text>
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
            const vTop = idx * (vH + vGap);
            const hTargetW = idx === activeIdx ? activeMobW : otherMobW;
            const hLeft = mobLefts[idx] ?? 0;

            const left = lerp(0, hLeft, p1);
            const cardW = lerp(vW, hTargetW, p1);
            const top = lerp(vTop, hTop, p2);
            const cardH = lerp(vH, hH, p2);

            const isCompact = cardW < 168;
            const showEn = cardW >= 134;
            const hideRing = cardW < 84;
            const showWideMedallion = !isMobileMode && !isCompact;
            const showMobAvatar = isMobileMode && isActive && cardW >= 124;
            const ringSize = isCompact ? 24 : cardW >= 220 ? 44 : 38;
            const ringFont = isCompact ? '7.5px' : '11.5px';
            const titleSize = isCompact ? '9.5px' : '14px';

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
                  paddingLeft: isCompact ? '6px' : '12px',
                  paddingRight: isCompact ? '5px' : '12px',
                  paddingTop: isCompact ? '4px' : '10px',
                  paddingBottom: isCompact ? '4px' : '10px',
                  borderRadius: isCompact ? '24px' : '14px',
                }}
                bindtap={() => onSelectPersona(persona.id)}
              >
                {showMobAvatar ? (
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
                      <image
                        className="mmk-sf-icon-xs"
                        src={getPersonaIcon(persona.id)}
                        mode="aspectFit"
                      />
                    </view>
                  )
                ) : null}

                {showWideMedallion ? (
                  <view
                    className={
                      persona.accent === 'brass'
                        ? 'mmk-persona-medallion mmk-persona-medallion-arcane'
                        : 'mmk-persona-medallion'
                    }
                    style={{
                      backgroundColor: AVATAR_TONE[persona.accent],
                      width: cardW >= 220 ? '42px' : '34px',
                      height: cardW >= 220 ? '42px' : '34px',
                    }}
                  >
                    {persona.id === 'bard' ? (
                      <image
                        className="mmk-persona-medallion-img"
                        src={avatarBard}
                        mode="aspectFill"
                      />
                    ) : (
                      <image
                        className="mmk-persona-medallion-icon"
                        src={getPersonaIcon(persona.id)}
                        mode="aspectFit"
                      />
                    )}
                  </view>
                ) : null}

                <view className="mmk-persona-info">
                  <text
                    className="mmk-persona-zh"
                    style={{ fontSize: titleSize, lineHeight: isCompact ? '12px' : '18px' }}
                  >
                    {persona.nameZh}
                  </text>
                  {showEn ? (
                    <text
                      className={isCompact ? 'mmk-persona-en' : 'mmk-persona-sub-line'}
                      style={{
                        fontSize: isCompact ? '7.5px' : '11px',
                        marginTop: isCompact ? '1px' : '2px',
                      }}
                    >
                      {isCompact
                        ? persona.nameEn
                        : persona.classTitle && cardW >= 228
                          ? `${persona.classTitle}`
                          : persona.nameEn}
                    </text>
                  ) : null}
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
      </view>
    </view>
  );
}
