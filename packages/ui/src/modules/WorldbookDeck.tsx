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
  0: '#19202b',
  1: '#222a37',
  2: '#2b3444',
  3: '#e8dfce',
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

  // Symmetrical sculpted 3-card grimoire fan centered inside stageH
  const fanW = clampFloat(Math.round(innerW * 0.5), 104, 124);
  const fanH = clampFloat(Math.round(stageH * 0.86), 116, 156);
  const centerX = (innerW - fanW) / 2;
  const pocketTop = Math.max(6, Math.round((stageH - fanH) * 0.54));
  const spreadX = clampFloat((innerW - fanW) * 0.42, 20, 42);

  const rowGap = 6;
  const rowW = Math.max(
    36,
    (innerW - rowGap * Math.max(0, deck.length - 1)) / Math.max(1, deck.length)
  );
  const rowH = clampFloat(stageH - 2, 46, 62);
  const rowTop = (stageH - rowH) / 2;

  const headerTitle = isMobileMode
    ? '世界书 / Worldbooks'
    : '世界观参考 / Worldbooks';

  const widePoses = [
    { left: centerX - spreadX * 0.88, top: pocketTop + 12, deg: -18, opacity: 0 },
    { left: centerX - spreadX * 0.86, top: pocketTop + 9, deg: -12.5, opacity: 1 },
    { left: centerX - spreadX * 0.03, top: pocketTop + 3, deg: -3.5, opacity: 1 },
    { left: centerX + spreadX * 0.84, top: pocketTop - 2, deg: 5.5, opacity: 1 },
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
        >
          <image
            className="mmk-sf-icon-xs"
            src={sfIcons.grimoireOpen}
            mode="aspectFit"
          />
        </view>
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
              ? '#283140'
              : '#1d232e'
            : RANK_WIDE_BG[rank] || '#222a37';
          const borderColor = isMobileMode
            ? isActive
              ? 'rgba(239, 201, 129, 0.55)'
              : 'rgba(136, 97, 44, 0.28)'
            : useLightInk
              ? 'rgba(136, 97, 44, 0.42)'
              : 'rgba(136, 97, 44, 0.34)';

          return (
            <view
              key={entry.id}
              className="mmk-book-card"
              style={{
                left: `${left.toFixed(1)}px`,
                top: `${top.toFixed(1)}px`,
                width: `${width.toFixed(1)}px`,
                height: `${height.toFixed(1)}px`,
                paddingLeft: isMobileMode ? (rowW < 84 ? '6px' : '8px') : '16px',
                paddingRight: isMobileMode ? (rowW < 84 ? '5px' : '7px') : '11px',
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
                {!isMobileMode ? (
                  <text
                    className={
                      useLightInk ? 'mmk-book-codex-dark' : 'mmk-book-codex-light'
                    }
                  >
                    {`CODEX · 0${idx + 1}`}
                  </text>
                ) : null}
                <text
                  className={[
                    useLightInk ? 'mmk-book-title-dark' : 'mmk-book-title-light',
                    isMobileMode ? 'mmk-book-nowrap' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    fontSize: isMobileMode
                      ? rowW < 84
                        ? '9.5px'
                        : '11px'
                      : rank === 3
                        ? '13.5px'
                        : '11.5px',
                  }}
                >
                  {entry.titleZh}
                </text>
                <text
                  className={[
                    useLightInk ? 'mmk-book-en-dark' : 'mmk-book-en-light',
                    isMobileMode ? 'mmk-book-nowrap' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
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
                    style={{ width: '20px', height: '20px' }}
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
