import { clampFloat, lerp } from '@mimiko/core';
import type { WorldbookEntry } from '@mimiko/core';
import { sfIcons } from '../icons/sfIcons';
import './SidePanels.css';

export interface WorldbookDeckProps {
  entries: WorldbookEntry[];
  activeId: string;
  panelWidth: number;
  panelHeight: number;
  horizontalProgress: number;
  focused?: boolean;
  onSelectEntry: (entryId: string) => void;
  onCycleEntry: () => void;
  onOpenGrimoire: () => void;
}

const RANK_WIDE_BG: Record<number, string> = {
  0: '#353a31',
  1: '#3f4938',
  2: '#594b3e',
  3: '#e5d8bf',
};

export function WorldbookDeck({
  entries,
  activeId,
  panelWidth,
  panelHeight,
  horizontalProgress,
  focused = false,
  onSelectEntry,
  onCycleEntry,
  onOpenGrimoire,
}: WorldbookDeckProps) {
  const deck = entries.slice(0, 4);
  const activeIdx = Math.max(
    0,
    deck.findIndex((e) => e.id === activeId)
  );
  const activeEntry = deck[activeIdx] || deck[0];
  const v = clampFloat(horizontalProgress, 0, 1);
  const isMobileMode = v >= 0.5;
  const showCaption = v < 0.35 && panelHeight >= 210 && Boolean(activeEntry);

  const padX = isMobileMode ? 10 : 13;
  const padY = isMobileMode ? 8 : 12;
  const innerW = Math.max(150, panelWidth - padX * 2);
  const headerH = 22;
  const captionH = showCaption ? 28 : 0;
  const stageH = Math.max(46, panelHeight - padY * 2 - headerH - captionH - 4);

  // Generous sculpted 3-card grimoire pocket fan on Wide
  const fanW = clampFloat(Math.round(innerW * 0.52), 106, 128);
  const fanH = clampFloat(Math.round(stageH * 0.94), 126, 178);
  const centerX = (innerW - fanW) / 2;
  const pocketTop = stageH - fanH + 22;
  const spreadX = clampFloat((innerW - fanW) * 0.44, 22, 46);

  const rowGap = 6;
  const rowW = Math.max(
    64,
    (innerW - rowGap * Math.max(0, deck.length - 1)) / Math.max(1, deck.length)
  );
  const rowH = clampFloat(stageH - 2, 46, 62);
  const rowTop = (stageH - rowH) / 2;

  const headerTitle = isMobileMode
    ? '世界书 / Worldbooks'
    : '世界观参考 / Worldbooks';

  const widePoses = [
    { left: centerX - spreadX * 1.25, top: pocketTop + 26, deg: -32, opacity: 0 },
    { left: centerX - spreadX * 1.05, top: pocketTop + 16, deg: -21, opacity: 1 },
    { left: centerX - spreadX * 0.14, top: pocketTop + 6, deg: -7, opacity: 1 },
    { left: centerX + spreadX * 0.85, top: pocketTop - 4, deg: 7, opacity: 1 },
  ];

  return (
    <view
      className={
        focused
          ? 'mmk-card-fill mmk-worldbooks-card mmk-panel-focused'
          : 'mmk-card-fill mmk-worldbooks-card'
      }
      style={{
        paddingLeft: `${padX}px`,
        paddingRight: `${padX}px`,
        paddingTop: `${padY}px`,
        paddingBottom: `${padY}px`,
      }}
    >
      <view className="mmk-panel-header-flat">
        <text className="mmk-panel-title">{headerTitle}</text>
        <view
          className="mmk-worldbook-circle-btn"
          data-testid="worldbook-open-grimoire"
          bindtap={onOpenGrimoire}
        />
      </view>

      {showCaption && activeEntry ? (
        <view
          className="mmk-wb-caption"
          data-testid="worldbook-active-brief"
          bindtap={onOpenGrimoire}
        >
          <text className="mmk-wb-caption-region">
            {activeEntry.regionLabel || activeEntry.titleZh}
          </text>
          <text className="mmk-wb-caption-meta">
            {`${activeEntry.threatLevel || 'CR 2–4'}  ›`}
          </text>
        </view>
      ) : null}

      <view
        className="mmk-deck-stage"
        style={{ height: `${stageH.toFixed(1)}px` }}
      >
        {deck.map((entry, idx) => {
          const isActive = entry.id === activeId;
          const rank =
            (idx - activeIdx - 1 + deck.length) % Math.max(1, deck.length);
          const widePose = widePoses[rank] || widePoses[3]!;

          const rowLeft = idx * (rowW + rowGap);
          const left = lerp(widePose.left, rowLeft, v);
          const top = lerp(widePose.top, rowTop, v);
          const width = lerp(fanW, rowW, v);
          const height = lerp(fanH, rowH, v);
          const deg = lerp(widePose.deg, 0, v);
          const opacity = lerp(widePose.opacity, 1, v);

          const useLightInk = !isMobileMode && rank === 3;
          const bgColor = isMobileMode
            ? isActive
              ? '#312f28'
              : '#27241f'
            : RANK_WIDE_BG[rank] || '#3d4537';
          const borderColor = isMobileMode
            ? isActive
              ? 'rgba(117, 139, 92, 0.72)'
              : 'rgba(232, 222, 200, 0.1)'
            : useLightInk
              ? 'rgba(42, 36, 29, 0.18)'
              : 'rgba(232, 222, 200, 0.18)';

          return (
            <view
              key={entry.id}
              className="mmk-book-card"
              style={{
                left: `${left.toFixed(1)}px`,
                top: `${top.toFixed(1)}px`,
                width: `${width.toFixed(1)}px`,
                height: `${height.toFixed(1)}px`,
                paddingLeft: isMobileMode ? '8px' : '16px',
                paddingRight: isMobileMode ? '7px' : '11px',
                paddingTop: isMobileMode ? '7px' : '13px',
                paddingBottom: isMobileMode ? '6px' : '12px',
                backgroundColor: bgColor,
                borderColor,
                opacity: Number(opacity.toFixed(2)),
                transform: `rotate(${deg.toFixed(1)}deg)`,
                zIndex: rank + 1,
                pointerEvents: opacity < 0.1 ? 'none' : 'auto',
              }}
              bindtap={() => {
                if (v < 0.5 && isActive) {
                  onCycleEntry();
                } else {
                  onSelectEntry(entry.id);
                }
              }}
            >
              {!isMobileMode ? (
                <view
                  className="mmk-book-spine"
                  style={{
                    backgroundColor: useLightInk
                      ? 'rgba(42, 36, 29, 0.16)'
                      : 'rgba(232, 222, 200, 0.14)',
                  }}
                />
              ) : null}

              <view>
                <text
                  className={
                    useLightInk ? 'mmk-book-title-dark' : 'mmk-book-title-light'
                  }
                  style={{
                    fontSize: isMobileMode
                      ? '10.5px'
                      : rank === 3
                        ? '14px'
                        : '12px',
                  }}
                >
                  {entry.titleZh}
                </text>
                <text
                  className={
                    useLightInk ? 'mmk-book-en-dark' : 'mmk-book-en-light'
                  }
                  style={{ fontSize: isMobileMode ? '8px' : '9px' }}
                >
                  {entry.titleEn}
                </text>
              </view>

              {!isMobileMode ? (
                <view className="mmk-book-footer">
                  <view
                    className={
                      useLightInk ? 'mmk-book-line-dark' : 'mmk-book-line-light'
                    }
                  />
                  <image
                    className="mmk-book-crest"
                    style={{ width: '18px', height: '18px' }}
                    src={useLightInk ? sfIcons.codexDark : sfIcons.codexLight}
                    mode="aspectFit"
                  />
                </view>
              ) : null}
            </view>
          );
        })}
      </view>
    </view>
  );
}
