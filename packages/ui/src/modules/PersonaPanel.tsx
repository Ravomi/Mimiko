import type { Persona } from '@mimiko/core';

export interface PersonaPanelProps {
  personas: Persona[];
  activePersonaId: string;
  horizontal?: boolean;
  detailed?: boolean;
  focused?: boolean;
  onSelectPersona: (personaId: string) => void;
  onCyclePersona: () => void;
}

export function PersonaPanel({
  personas,
  activePersonaId,
  horizontal = false,
  detailed = false,
  focused = false,
  onSelectPersona,
  onCyclePersona,
}: PersonaPanelProps) {
  const activePersona =
    personas.find((p) => p.id === activePersonaId) || personas[0];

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
          <view className="mmk-cycle-pill" bindtap={onCyclePersona}>
            <text className="mmk-cycle-pill-text">切换 ↻</text>
          </view>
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
        <view className="mmk-cycle-pill" bindtap={onCyclePersona}>
          <text className="mmk-cycle-pill-text">切换 ↻</text>
        </view>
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
