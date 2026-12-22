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
  1: '#3d4537',
  2: '#55493f',
  3: '#e1d4bc',
};

const ROMAN = ['I', 'II', 'III', 'IV'];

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
  const v = clampFloat(horizontalProgress, 0, 1);
  const isMobileMode = v >= 0.5;

  const activeEntry = deck[activeIdx] || deck[0];
  const showBrief = v < 0.35 && panelHeight >= 220 && Boolean(activeEntry);
  const briefOpacity = showBrief ? clampFloat(1 - v / 0.35, 0, 1) : 0;
  const briefH = 86;
  const briefGap = 8;

  const padX = isMobileMode ? 10 : 12;
  const padY = isMobileMode ? 8 : 11;
  const innerW = Math.max(150, panelWidth - padX * 2);
  const availStageH = Math.max(46, panelHeight - padY * 2 - 26);
  const stageH = Math.max(
    46,
    availStageH - (showBrief ? briefH + briefGap : 0)
  );

  // Tucked pocket 3-card fan geometry on Wide (explicit left/top for clay_macos)
  const fanW = showBrief
    ? clampFloat(Math.round(innerW * 0.48), 94, 118)
    : clampFloat(Math.round(innerW * 0.5), 96, 122);
  const fanH = showBrief
    ? clampFloat(Math.round(stageH * 0.92), 98, 134)
    : clampFloat(Math.round(stageH * 0.96), 112, 168);
  const centerX = (innerW - fanW) / 2;
  const pocketTop = showBrief
    ? Math.max(16, stageH - fanH + 14)
    : stageH - fanH + 22;
  const spreadX = clampFloat((innerW - fanW) * 0.42, 20, 44);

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

  const widePoses = showBrief
    ? [
        {
          left: centerX - spreadX * 1.25,
          top: pocketTop + 26,
          deg: -32,
          opacity: 0,
        },
        {
          left: centerX - spreadX * 1.05,
          top: pocketTop + 14,
          deg: -22,
          opacity: 1,
        },
        {
          left: centerX - spreadX * 0.14,
          top: pocketTop + 5,
          deg: -8,
          opacity: 1,
        },
        {
          left: centerX + spreadX * 0.85,
          top: pocketTop - 2,
          deg: 8,
          opacity: 1,
        },
      ]
    : [
        {
          left: centerX - spreadX * 1.25,
          top: pocketTop + 26,
          deg: -32,
          opacity: 0,
        },
        {
          left: centerX - spreadX * 1.05,
          top: pocketTop + 16,
          deg: -22,
          opacity: 1,
        },
        {
          left: centerX - spreadX * 0.14,
          top: pocketTop + 6,
          deg: -8,
          opacity: 1,
        },
        {
          left: centerX + spreadX * 0.85,
          top: pocketTop - 4,
          deg: 8,
          opacity: 1,
        },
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

      {showBrief && activeEntry ? (
        <view
          className="mmk-wb-brief"
          data-testid="worldbook-active-brief"
          style={{
            opacity: Number(briefOpacity.toFixed(2)),
            pointerEvents: briefOpacity < 0.25 ? 'none' : 'auto',
          }}
          bindtap={onOpenGrimoire}
        >
          <view className="mmk-wb-brief-top">
            <text className="mmk-wb-brief-region">
              {activeEntry.regionLabel || activeEntry.titleZh}
            </text>
            <view className="mmk-wb-threat-pill">
              <text className="mmk-wb-threat-text">
                {activeEntry.threatLevel || 'CR 2–4'}
              </text>
            </view>
          </view>
          <text className="mmk-wb-brief-hook" text-maxline="2">
            {activeEntry.activeHook || activeEntry.summary}
          </text>
          <view className="mmk-wb-brief-foot">
            <view className="mmk-wb-tags-row">
              {activeEntry.tags.slice(0, 3).map((tag) => (
                <view key={tag} className="mmk-wb-tag-pill">
                  <text className="mmk-wb-tag-text">{tag}</text>
                </view>
              ))}
            </view>
            <text className="mmk-wb-brief-cta">点击展开典籍 ›</text>
          </view>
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
              : 'rgba(232, 222, 200, 0.16)';

          return (
            <view
              key={entry.id}
              className="mmk-book-card"
              style={{
                left: `${left.toFixed(1)}px`,
                top: `${top.toFixed(1)}px`,
                width: `${width.toFixed(1)}px`,
                height: `${height.toFixed(1)}px`,
                paddingLeft: isMobileMode ? '8px' : '15px',
                paddingRight: isMobileMode ? '7px' : '10px',
                paddingTop: isMobileMode ? '7px' : '10px',
                paddingBottom: isMobileMode ? '6px' : '10px',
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
              {/* Left book spine crease */}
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
                      useLightInk
                        ? 'mmk-book-codex-dark'
                        : 'mmk-book-codex-light'
                    }
                  >
                    {`CODEX ${ROMAN[idx] || idx + 1}`}
                  </text>
                ) : null}
                <text
                  className={
                    useLightInk ? 'mmk-book-title-dark' : 'mmk-book-title-light'
                  }
                  style={{
                    fontSize: isMobileMode
                      ? '10.5px'
                      : rank === 3
                        ? '13px'
                        : '11.5px',
                  }}
                >
                  {entry.titleZh}
                </text>
                <text
                  className={
                    useLightInk ? 'mmk-book-en-dark' : 'mmk-book-en-light'
                  }
                  style={{ fontSize: isMobileMode ? '8px' : '8.5px' }}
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
