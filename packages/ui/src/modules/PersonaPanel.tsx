import type { Persona } from '@mimiko/core';

export interface PersonaPanelProps {
  personas: Persona[];
  activePersonaId: string;
  horizontal?: boolean;
  focused?: boolean;
  onSelectPersona: (personaId: string) => void;
}

export function PersonaPanel({
  personas,
  activePersonaId,
  horizontal = false,
  focused = false,
  onSelectPersona,
}: PersonaPanelProps) {
  if (horizontal) {
    return (
      <view
        className={
          focused
            ? 'mmk-mobile-section mmk-panel-focused'
            : 'mmk-mobile-section'
        }
      >
        <view className="mmk-panel-header">
          <text className="mmk-panel-title">切换人设 / Personas</text>
          <view className="mmk-panel-badge" />
        </view>
        <scroll-view scroll-x className="mmk-hscroll">
          {personas.map((persona) => {
            const isActive = persona.id === activePersonaId;
            return (
              <view
                key={persona.id}
                className={
                  isActive
                    ? 'mmk-persona-pill mmk-persona-pill-active'
                    : 'mmk-persona-pill'
                }
                bindtap={() => onSelectPersona(persona.id)}
              >
                <view className="mmk-persona-info">
                  <text className="mmk-persona-zh">{persona.nameZh}</text>
                  <text className="mmk-persona-en">{persona.nameEn}</text>
                </view>
                <view
                  className={isActive ? 'mmk-ring' : 'mmk-ring mmk-ring-dim'}
                >
                  <text className="mmk-ring-text">
                    {`${persona.affinityPercent}%`}
                  </text>
                </view>
              </view>
            );
          })}
        </scroll-view>
      </view>
    );
  }

  return (
    <view
      className={
        focused
          ? 'mmk-panel mmk-panel-personas mmk-panel-focused'
          : 'mmk-panel mmk-panel-personas'
      }
    >
      <view className="mmk-panel-header">
        <text className="mmk-panel-title">人设切换 / Personas</text>
        <view className="mmk-panel-badge" />
      </view>
      {personas.map((persona) => {
        const isActive = persona.id === activePersonaId;
        return (
          <view
            key={persona.id}
            className={
              isActive
                ? 'mmk-persona-card mmk-persona-card-active'
                : 'mmk-persona-card'
            }
            bindtap={() => onSelectPersona(persona.id)}
          >
            <view className="mmk-persona-info">
              <text className="mmk-persona-zh">{persona.nameZh}</text>
              <text className="mmk-persona-en">{persona.nameEn}</text>
            </view>
            <view className={isActive ? 'mmk-ring' : 'mmk-ring mmk-ring-dim'}>
              <text className="mmk-ring-text">
                {`${persona.affinityPercent}%`}
              </text>
            </view>
          </view>
        );
      })}
    </view>
  );
}
