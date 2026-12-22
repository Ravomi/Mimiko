import type { MobileTab } from '@mimiko/core';
import avatarBard from '../assets/avatar-bard.jpg';
import mimikoIcon from '../assets/mimiko-icon.png';

export interface NavRailProps {
  compact?: boolean;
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

export function NavRail({
  compact = false,
  sidebarCollapsed = false,
  activeTab,
  onSelectTab,
  onBrandTap,
  onToggleSidebar,
  onCyclePersona,
}: NavRailProps) {
  return (
    <view className={compact ? 'mmk-rail mmk-rail-tablet' : 'mmk-rail'}>
      <view className="mmk-rail-brand" bindtap={onBrandTap}>
        <image className="mmk-rail-brand-img" src={mimikoIcon} mode="aspectFit" />
      </view>

      <view className="mmk-rail-dots">
        {RAIL_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <view
              key={item.id}
              className={
                isActive
                  ? 'mmk-rail-dot-btn mmk-rail-dot-btn-active'
                  : 'mmk-rail-dot-btn'
              }
              bindtap={() => onSelectTab(item.id)}
            >
              <view
                className={
                  isActive ? 'mmk-rail-dot mmk-rail-dot-active' : 'mmk-rail-dot'
                }
              />
            </view>
          );
        })}
      </view>

      <view
        className={
          sidebarCollapsed
            ? 'mmk-rail-nub mmk-rail-nub-collapsed'
            : 'mmk-rail-nub'
        }
        bindtap={onToggleSidebar}
      >
        <view className="mmk-rail-nub-core" />
      </view>

      <view className="mmk-rail-avatar-wrap" bindtap={onCyclePersona}>
        <image className="mmk-rail-avatar" src={avatarBard} mode="aspectFill" />
      </view>
    </view>
  );
}
