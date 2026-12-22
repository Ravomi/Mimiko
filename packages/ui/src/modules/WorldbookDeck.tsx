import { clampFloat, lerp } from '@mimiko/core';
import type { WorldbookEntry } from '@mimiko/core';

export interface WorldbookDeckProps {
  entries: WorldbookEntry[];
  activeId: string;
  panelWidth: number;
  panelHeight: number;
  horizontalProgress: number;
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
  panelWidth,
  panelHeight,
  horizontalProgress,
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
  const v = clampFloat(horizontalProgress, 0, 1);

  const innerW = Math.max(160, panelWidth - 24);
  const footerH = detailed ? 74 : 38;
  const stageH = Math.max(54, panelHeight - 24 - 28 - footerH);

  // Explicit pixel geometry prevents native Lynx clay_macos top-left offset.
  const fanW = clampFloat(Math.round(innerW * 0.45), 88, 112);
  const fanH = clampFloat(Math.round(stageH * 0.84), 84, 128);
  const centerX = (innerW - fanW) / 2;
  const centerY = (stageH - fanH) / 2;
  const spreadX = clampFloat((innerW - fanW) * 0.36, 16, 36);

  const rowGap = 6;
  const rowW = Math.max(
    64,
    (innerW - rowGap * Math.max(0, entries.length - 1)) / Math.max(1, entries.length)
  );
  const rowH = clampFloat(stageH - 4, 52, 84);
  const rowTop = (stageH - rowH) / 2;

  const headerTitle =
    panelWidth < 250 ? '世界书 / Worldbooks' : '世界观参考 / Worldbooks';

  return (
    <view
      className={
        focused ? 'mmk-card-fill mmk-panel-focused' : 'mmk-card-fill'
      }
    >
      <view className="mmk-panel-header">
        <text className="mmk-panel-title">{headerTitle}</text>
        <view className="mmk-cycle-pill" bindtap={onCycleEntry}>
          <text className="mmk-cycle-pill-text">{countLabel}</text>
        </view>
      </view>

      <view className="mmk-deck-stage" style={{ height: `${stageH.toFixed(1)}px` }}>
        {entries.map((entry, idx) => {
          const isLight = entry.coverTone === 'parchment';
          const isActive = entry.id === activeId;
          const rank =
            (idx - activeIdx - 1 + entries.length) % Math.max(1, entries.length);
          const s =
            entries.length > 1
              ? (rank - (entries.length - 1) / 2) / ((entries.length - 1) / 2)
              : 0;

          const fanLeft = centerX + s * spreadX;
          const fanTop =
            centerY + Math.abs(s) * 5 - (rank === entries.length - 1 ? 3 : 0);
          const fanDeg = s * 10;

          const rowLeft = idx * (rowW + rowGap);
          const left = lerp(fanLeft, rowLeft, v);
          const top = lerp(fanTop, rowTop, v);
          const width = lerp(fanW, rowW, v);
          const height = lerp(fanH, rowH, v);
          const deg = lerp(fanDeg, 0, v);
          const tagOpacity = height < 84 ? 0 : clampFloat(1 - v * 1.4, 0, 1);

          const cardClass = [
            'mmk-book-card',
            TONE_CLASS[entry.coverTone],
            isActive && v > 0.4 ? 'mmk-book-card-active' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <view
              key={entry.id}
              className={cardClass}
              style={{
                left: `${left.toFixed(1)}px`,
                top: `${top.toFixed(1)}px`,
                width: `${width.toFixed(1)}px`,
                height: `${height.toFixed(1)}px`,
                padding: `${lerp(10, 7, v).toFixed(1)}px`,
                transform: `rotate(${deg.toFixed(1)}deg)`,
                zIndex: rank + 1,
              }}
              bindtap={() => {
                if (v < 0.5 && isActive) {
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
                  style={{
                    fontSize: `${lerp(12.5, 10.5, v).toFixed(1)}px`,
                  }}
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
                  style={{
                    opacity: Number(tagOpacity.toFixed(2)),
                    height: tagOpacity > 0.05 ? '2px' : '0px',
                    marginTop: tagOpacity > 0.05 ? '5px' : '0px',
                  }}
                />
              </view>
              <text
                className={isLight ? 'mmk-book-en-dark' : 'mmk-book-en-light'}
                style={{
                  opacity: Number(tagOpacity.toFixed(2)),
                }}
              >
                {entry.tags.slice(0, 2).join(' · ')}
              </text>
            </view>
          );
        })}
      </view>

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
