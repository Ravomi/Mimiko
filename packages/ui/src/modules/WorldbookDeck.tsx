import type { WorldbookEntry } from '@mimiko/core';

export interface WorldbookDeckProps {
  entries: WorldbookEntry[];
  activeId: string;
  horizontal?: boolean;
  detailed?: boolean;
  focused?: boolean;
  onSelectEntry: (entryId: string) => void;
  onCycleEntry: () => void;
}

const TONE_CLASS: Record<WorldbookEntry['coverTone'], string> = {
  parchment: 'mmk-book-parchment',
  moss: 'mmk-book-moss',
  slate: 'mmk-book-slate',
  clay: 'mmk-book-clay',
};

export function WorldbookDeck({
  entries,
  activeId,
  horizontal = false,
  detailed = false,
  focused = false,
  onSelectEntry,
  onCycleEntry,
}: WorldbookDeckProps) {
  const activeIdx = Math.max(
    0,
    entries.findIndex((e) => e.id === activeId)
  );
  const activeEntry = entries[activeIdx] || entries[0];
  const countLabel = `${activeIdx + 1}/${entries.length} ↻`;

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
          <text className="mmk-panel-title">世界书 / Worldbooks</text>
          <view className="mmk-cycle-pill" bindtap={onCycleEntry}>
            <text className="mmk-cycle-pill-text">{countLabel}</text>
          </view>
        </view>
        <scroll-view scroll-x className="mmk-hscroll">
          {entries.map((entry) => {
            const isLight = entry.coverTone === 'parchment';
            const isActive = entry.id === activeId;
            return (
              <view
                key={entry.id}
                className={`mmk-book-chip ${TONE_CLASS[entry.coverTone]}${isActive ? ' mmk-book-chip-active' : ''}`}
                bindtap={() => onSelectEntry(entry.id)}
              >
                <text
                  className={
                    isLight ? 'mmk-book-title-dark' : 'mmk-book-title-light'
                  }
                >
                  {entry.titleZh}
                </text>
                <text
                  className={
                    isLight ? 'mmk-book-en-dark' : 'mmk-book-en-light'
                  }
                >
                  {entry.titleEn}
                </text>
              </view>
            );
          })}
        </scroll-view>
        {activeEntry ? (
          detailed ? (
            <view className="mmk-detail-box">
              <text className="mmk-detail-meta">
                {`标签：${activeEntry.tags.join(' · ')}`}
              </text>
              <text className="mmk-detail-text">{activeEntry.summary}</text>
            </view>
          ) : (
            <text className="mmk-book-summary">{activeEntry.summary}</text>
          )
        ) : null}
      </view>
    );
  }

  // Ordered so the active entry always sits cleanly in front of the fanned stack
  const ordered = [
    ...entries.filter((e) => e.id !== activeId).slice(0, 2),
    activeEntry,
  ].filter(Boolean) as WorldbookEntry[];

  const fanStyles = [
    { transform: 'translateX(-38px) translateY(10px) rotate(-12deg)', zIndex: 1 },
    { transform: 'translateX(-4px) translateY(4px) rotate(-4deg)', zIndex: 2 },
    { transform: 'translateX(34px) translateY(0px) rotate(6deg)', zIndex: 3 },
  ];

  return (
    <view
      className={
        focused
          ? 'mmk-panel mmk-panel-worldbooks mmk-panel-focused'
          : 'mmk-panel mmk-panel-worldbooks'
      }
    >
      <view className="mmk-panel-header">
        <text className="mmk-panel-title">世界观参考 / Worldbooks</text>
        <view className="mmk-cycle-pill" bindtap={onCycleEntry}>
          <text className="mmk-cycle-pill-text">{countLabel}</text>
        </view>
      </view>

      <view className="mmk-deck-stage">
        {ordered.map((entry, idx) => {
          const isLight = entry.coverTone === 'parchment';
          const isFront = idx === ordered.length - 1;
          const fan = fanStyles[idx] || fanStyles[2];
          return (
            <view
              key={entry.id}
              className={`mmk-book-card ${TONE_CLASS[entry.coverTone]}`}
              style={fan}
              bindtap={() => {
                if (isFront) {
                  onCycleEntry();
                } else {
                  onSelectEntry(entry.id);
                }
              }}
            >
              <view>
                <text
                  className={
                    isLight ? 'mmk-book-title-dark' : 'mmk-book-title-light'
                  }
                >
                  {entry.titleZh}
                </text>
                <text
                  className={
                    isLight ? 'mmk-book-en-dark' : 'mmk-book-en-light'
                  }
                >
                  {entry.titleEn}
                </text>
                <view
                  className={
                    isLight ? 'mmk-book-line-dark' : 'mmk-book-line-light'
                  }
                />
              </view>
              <text
                className={isLight ? 'mmk-book-en-dark' : 'mmk-book-en-light'}
              >
                {entry.tags.slice(0, 2).join(' · ')}
              </text>
            </view>
          );
        })}
      </view>

      {activeEntry ? (
        <text className="mmk-book-summary">{activeEntry.summary}</text>
      ) : null}
    </view>
  );
}
