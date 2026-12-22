import { clampFloat, smoothstep } from '@mimiko/core';
import type { MobileTab } from '@mimiko/core';
import avatarBard from '../assets/avatar-bard.jpg';

export interface NavRailProps {
  width: number;
  height: number;
  mobileProgress: number;
  sidebarCollapsed?: boolean;
  activeTab: MobileTab;
  onSelectTab: (tab: MobileTab) => void;
  onBrandTap: () => void;
  onToggleSidebar: () => void;
  onCyclePersona: () => void;
}

const RAIL_ITEMS: Array<{ id: MobileTab; label: string }> = [
  { id: 'view', label: '视角' },
  { id: 'control', label: '控制' },
  { id: 'personas', label: '人设' },
  { id: 'worldbooks', label: '世界书' },
];

const WIDE_DOTS: Array<{ id: string; tab?: MobileTab; isCollapse?: boolean }> = [
  { id: 'dot-view', tab: 'view' },
  { id: 'dot-ctrl', tab: 'control' },
  { id: 'dot-personas', tab: 'personas' },
  { id: 'dot-wb', tab: 'worldbooks' },
  { id: 'dot-toggle', isCollapse: true },
];

export function NavRail({
  width,
  height,
  sidebarCollapsed = false,
  activeTab,
  onSelectTab,
  onBrandTap,
  onToggleSidebar,
  onCyclePersona,
}: NavRailProps) {
  const compactVertT = smoothstep(260, 90, height);
  const horizT = smoothstep(72, 200, width);

  const wideOpacity = clampFloat(1 - compactVertT * 1.35, 0, 1);
  const tabOpacity = clampFloat(horizT, 0, 1);

  const topCircleSize = clampFloat(Math.round(width), 44, 52);
  const capsuleTop = topCircleSize + 10;
  const capsuleH = Math.max(46, height - capsuleTop);
  const avatarSize = clampFloat(Math.round(width - 14), 32, 38);

  return (
    <view className="mmk-nav-root">
      {/* Wide vertical split rail: circular brass star badge + pill capsule */}
      <view
        className="mmk-nav-wide-layer"
        style={{
          opacity: Number(wideOpacity.toFixed(2)),
          pointerEvents: wideOpacity < 0.25 ? 'none' : 'auto',
        }}
      >
        <view
          className="mmk-rail-top-circle"
          style={{
            left: '0px',
            top: '0px',
            width: `${topCircleSize}px`,
            height: `${topCircleSize}px`,
            borderRadius: `${topCircleSize / 2}px`,
          }}
          bindtap={onBrandTap}
        >
          <text className="mmk-rail-star">✦</text>
        </view>

        <view
          className="mmk-rail-capsule"
          style={{
            left: '0px',
            top: `${capsuleTop}px`,
            width: `${width.toFixed(1)}px`,
            height: `${capsuleH.toFixed(1)}px`,
            borderRadius: `${(width / 2).toFixed(1)}px`,
          }}
        >
          <view className="mmk-rail-dot-stack">
            {WIDE_DOTS.map((dot) => {
              const isActive = dot.tab ? activeTab === dot.tab : sidebarCollapsed;
              return (
                <view
                  key={dot.id}
                  className="mmk-rail-dot-hit"
                  bindtap={() => {
                    if (dot.isCollapse) {
                      onToggleSidebar();
                    } else if (dot.tab) {
                      onSelectTab(dot.tab);
                    }
                  }}
                >
                  <view
                    className={
                      isActive
                        ? 'mmk-rail-dot mmk-rail-dot-active'
                        : 'mmk-rail-dot'
                    }
                  />
                </view>
              );
            })}
          </view>

          <view
            className="mmk-rail-avatar-wrap"
            style={{
              width: `${avatarSize}px`,
              height: `${avatarSize}px`,
              borderRadius: `${avatarSize / 2}px`,
            }}
            bindtap={onCyclePersona}
          >
            <image
              className="mmk-rail-avatar"
              src={avatarBard}
              mode="aspectFill"
            />
          </view>
        </view>
      </view>

      {/* Mobile clean 4-text bottom tabbar with thin 1px dividers */}
      <view
        className="mmk-mobile-tabbar-inner"
        style={{
          opacity: Number(tabOpacity.toFixed(2)),
          pointerEvents: tabOpacity < 0.35 ? 'none' : 'auto',
        }}
      >
        {RAIL_ITEMS.map((item, idx) => {
          const isActive = activeTab === item.id;
          return (
            <view key={item.id} className="mmk-mobile-tab-cell">
              {idx > 0 ? <view className="mmk-mobile-tab-divider" /> : null}
              <view
                className="mmk-mobile-tab-btn"
                bindtap={() => onSelectTab(item.id)}
              >
                <text
                  className={
                    isActive
                      ? 'mmk-tab-text mmk-tab-text-active'
                      : 'mmk-tab-text'
                  }
                >
                  {item.label}
                </text>
                <view
                  className={
                    isActive
                      ? 'mmk-tab-indicator'
                      : 'mmk-tab-indicator mmk-tab-indicator-off'
                  }
                />
              </view>
            </view>
          );
        })}
      </view>
    </view>
  );
}
