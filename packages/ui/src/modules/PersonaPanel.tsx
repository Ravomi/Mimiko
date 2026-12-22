import { clampFloat, lerp } from '@mimiko/core';
import type { Persona } from '@mimiko/core';
import avatarBard from '../assets/avatar-bard.jpg';
import { sfIcons } from '../icons/sfIcons';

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
  olive: '#4e5f3d',
  brass: '#5c4c2f',
  terracotta: '#633c30',
};

export function getPersonaIcon(personaId: string): string {
  if (personaId === 'bard') return sfIcons.bard;
  if (personaId === 'wizard') return sfIcons.wizard;
  if (personaId === 'tinkerer') return sfIcons.tinkerer;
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
  // Compact stage shows up to 3 persistent cards; full list lives in WorkspaceDrawer
  const visible = personas.slice(0, 3);
  const v = clampFloat(horizontalProgress, 0, 1);
  const isMobileMode = v >= 0.5;

  const headerH = isMobileMode ? 24 : 36;
  const bodyPadX = 10;
  const bodyPadY = isMobileMode ? 7 : 10;
  const innerW = Math.max(150, panelWidth - bodyPadX * 2);
  const stageH = Math.max(44, panelHeight - headerH - bodyPadY * 2);

  const count = Math.max(1, visible.length);
  const vGap = 8;
  const vW = innerW;
  const vH = clampFloat((stageH - vGap * (count - 1)) / count, 48, 96);

  // Asymmetric mobile horizontal widths keep active Bard title + EN sub crisp on 1 line
  const hGap = 6;
  const activeIdx = Math.max(
    0,
    visible.findIndex((p) => p.id === activePersonaId)
  );
  const activeMobW = clampFloat(Math.round(innerW * 0.43), 132, 162);
  const otherMobW = Math.max(
    58,
    (innerW - activeMobW - hGap * Math.max(0, count - 1)) /
      Math.max(1, count - 1)
  );
  const hH = clampFloat(stageH, 44, 52);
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
      {/* Unified card header separated by subtle hairline */}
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
          {`${String(personas.length).padStart(2, '0')} PRESETS`}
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
            const showEmblem = !isMobileMode && cardW >= 168;
            const showMobAvatar = isMobileMode && isActive && cardW >= 124;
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
                  paddingLeft: isCompact ? '6px' : '12px',
                  paddingRight: isCompact ? '5px' : '12px',
                  paddingTop: isCompact ? '4px' : '8px',
                  paddingBottom: isCompact ? '4px' : '8px',
                  borderRadius: isCompact ? '22px' : '12px',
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

                {showEmblem ? (
                  <view
                    className="mmk-persona-emblem"
                    style={{ backgroundColor: AVATAR_TONE[persona.accent] }}
                  >
                    <image
                      className="mmk-sf-icon-sm"
                      src={getPersonaIcon(persona.id)}
                      mode="aspectFit"
                    />
                  </view>
                ) : null}

                <view className="mmk-persona-info">
                  {showEmblem ? (
                    <text className="mmk-persona-ch-idx">
                      {`CH.0${idx + 1}`}
                    </text>
                  ) : null}
                  <text
                    className="mmk-persona-zh"
                    style={{ fontSize: titleSize }}
                  >
                    {persona.nameZh}
                  </text>
                  <text
                    className="mmk-persona-en"
                    style={{
                      opacity: showEn ? 1 : 0,
                      height: showEn ? '13px' : '0px',
                      fontSize: isCompact ? '7.5px' : '10.5px',
                      marginTop: showEn ? '1px' : '0px',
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
      </view>
    </view>
  );
}
