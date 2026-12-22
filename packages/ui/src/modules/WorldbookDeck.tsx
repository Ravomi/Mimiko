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

const RANK_WIDE_BG: Record<number, string> = {
  0: '#353a31',
  1: '#3d4537',
  2: '#55493f',
  3: '#e1d4bc',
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
  const v = clampFloat(horizontalProgress, 0, 1);
  const isMobileMode = v >= 0.5;

  const padX = isMobileMode ? 10 : 12;
  const padY = isMobileMode ? 8 : 11;
  const innerW = Math.max(150, panelWidth - padX * 2);
  const footerH = detailed ? 74 : 0;
  const stageH = Math.max(46, panelHeight - padY * 2 - 26 - footerH);

  // Tucked pocket 3-card fan geometry on Wide (explicit left/top for clay_macos)
  const fanW = clampFloat(Math.round(innerW * 0.5), 96, 122);
  const fanH = clampFloat(Math.round(stageH * 0.96), 112, 168);
  const centerX = (innerW - fanW) / 2;
  const pocketTop = stageH - fanH + 22;
  const spreadX = clampFloat((innerW - fanW) * 0.42, 20, 44);

  const rowGap = 6;
  const rowW = Math.max(
    64,
    (innerW - rowGap * Math.max(0, entries.length - 1)) /
      Math.max(1, entries.length)
  );
  const rowH = clampFloat(stageH - 2, 46, 62);
  const rowTop = (stageH - rowH) / 2;

  const headerTitle = isMobileMode
    ? '世界书 / Worldbooks'
    : '世界观参考 / Worldbooks';

  const widePoses = [
    { left: centerX - spreadX * 1.25, top: pocketTop + 26, deg: -32, opacity: 0 },
    { left: centerX - spreadX * 1.05, top: pocketTop + 16, deg: -22, opacity: 1 },
    { left: centerX - spreadX * 0.14, top: pocketTop + 6, deg: -8, opacity: 1 },
    { left: centerX + spreadX * 0.85, top: pocketTop - 4, deg: 8, opacity: 1 },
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
        <view className="mmk-worldbook-circle-btn" bindtap={onCycleEntry} />
      </view>

      <view
        className="mmk-deck-stage"
        style={{ height: `${stageH.toFixed(1)}px` }}
      >
        {entries.map((entry, idx) => {
          const isActive = entry.id === activeId;
          const rank =
            (idx - activeIdx - 1 + entries.length) % Math.max(1, entries.length);
          const widePose = widePoses[rank] || widePoses[3]!;

          const rowLeft = idx * (rowW + rowGap);
          const left = lerp(widePose.left, rowLeft, v);
          const top = lerp(widePose.top, rowTop, v);
          const width = lerp(fanW, rowW, v);
          const height = lerp(fanH, rowH, v);
          const deg = lerp(widePose.deg, 0, v);
          const opacity = lerp(widePose.opacity, 1, v);

          // Wide uses iconic warm parchment on active front book; Mobile uses uniform dark matte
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
                padding: isMobileMode ? '7px 8px' : '11px 11px',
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
              <view>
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
                  style={{
                    fontSize: isMobileMode ? '8px' : '9px',
                  }}
                >
                  {entry.titleEn}
                </text>
              </view>
              {!isMobileMode ? (
                <view
                  className={
                    useLightInk ? 'mmk-book-line-dark' : 'mmk-book-line-light'
                  }
                />
              ) : null}
            </view>
          );
        })}
      </view>

      {detailed && activeEntry ? (
        <view className="mmk-detail-box">
          <text className="mmk-detail-meta">
            {`标签：${activeEntry.tags.join(' · ')}`}
          </text>
          <text className="mmk-detail-text">{activeEntry.summary}</text>
        </view>
      ) : null}
    </view>
  );
}
