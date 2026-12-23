import { clampFloat, smoothstep } from '@mimiko/core';
import type { MobileTab, WorkspaceSection } from '@mimiko/core';
import star from '../assets/icons/rail-star.png';
import bard from '../assets/avatar-bard.jpg';
import { sfIcons } from '../icons/sfIcons';
import { getPersonaIcon } from './PersonaPanel';

export interface NavRailProps {
  width: number;
  height: number;
  mobileProgress: number;
  activeSection: WorkspaceSection;
  activePersonaId?: string;
  onSelectSection: (section: WorkspaceSection) => void;
  onBrandTap: () => void;
  onCyclePersona: () => void;
}

const MOBILE_ITEMS: Array<{
  id: MobileTab;
  label: string;
  icon: string;
  activeIcon: string;
}> = [
  { id: 'view', label: '视角', icon: sfIcons.navPov, activeIcon: sfIcons.navPovActive },
  { id: 'control', label: '控制', icon: sfIcons.navCtrl, activeIcon: sfIcons.navCtrlActive },
  { id: 'personas', label: '人设', icon: sfIcons.navPersona, activeIcon: sfIcons.navPersonaActive },
  {
    id: 'worldbooks',
    label: '世界书',
    icon: sfIcons.navWorldbook,
    activeIcon: sfIcons.navWorldbookActive,
  },
];

const WIDE_SECTIONS: Array<{
  id: WorkspaceSection;
  icon: string;
  activeIcon: string;
  label: string;
}> = [
  {
    id: 'view',
    icon: sfIcons.navPov,
    activeIcon: sfIcons.navPovActive,
    label: '主视角',
  },
  {
    id: 'control',
    icon: sfIcons.navCtrl,
    activeIcon: sfIcons.navCtrlActive,
    label: '战术与骰子',
  },
  {
    id: 'personas',
    icon: sfIcons.navPersona,
    activeIcon: sfIcons.navPersonaActive,
    label: '人设工坊',
  },
  {
    id: 'worldbooks',
    icon: sfIcons.navWorldbook,
    activeIcon: sfIcons.navWorldbookActive,
    label: '世界书库',
  },
  {
    id: 'device',
    icon: sfIcons.navDevice,
    activeIcon: sfIcons.navDeviceActive,
    label: '硬件诊断',
  },
];

export function NavRail({
  width,
  height,
  activeSection,
  activePersonaId = 'bard',
  onSelectSection,
  onBrandTap,
  onCyclePersona,
}: NavRailProps) {
  const compactVertT = smoothstep(260, 90, height);
  const horizT = smoothstep(72, 200, width);

  const brandOpacity = clampFloat(1 - horizT * 1.35, 0, 1);
  const capsuleOpacity = clampFloat(1 - compactVertT * 1.35, 0, 1);
  const tabOpacity = clampFloat(horizT, 0, 1);

  const topCircleSize = clampFloat(Math.round(width), 44, 64);
  const capsuleTop = topCircleSize + 16;
  const capsuleH = Math.max(46, height - capsuleTop);
  const avatarSize = clampFloat(Math.round(width - 12), 32, 52);

  const stride = clampFloat((capsuleH - avatarSize - 34) / 5, 24, 52);
  return (
    <view className="mmk-nav-root">
      {/* Wide vertical split rail: circular brass sparkle badge + outline/fill SF Symbol capsule */}
      <view
        className="mmk-nav-wide-layer"
        style={{
          opacity: 1,
          pointerEvents:
            brandOpacity < 0.25 && capsuleOpacity < 0.25 ? 'none' : 'auto',
        }}
      >
        <view
          className="mmk-rail-top-circle"
          data-testid="nav-brand"
          style={{
            left: '0px',
            top: '0px',
            width: `${topCircleSize}px`,
            height: `${topCircleSize}px`,
            borderRadius: `${topCircleSize / 2}px`,
            opacity: Number(brandOpacity.toFixed(2)),
            pointerEvents: brandOpacity < 0.25 ? 'none' : 'auto',
          }}
          bindtap={onBrandTap}
        >
          <image
            className="mmk-sf-icon-brand"
            src={star}
            mode="aspectFit"
          />
        </view>

        <view
          className="mmk-rail-capsule"
          style={{
            left: '0px',
            top: `${capsuleTop}px`,
            width: `${width.toFixed(1)}px`,
            height: `${capsuleH.toFixed(1)}px`,
            borderRadius: `${(width / 2).toFixed(1)}px`,
            opacity: Number(capsuleOpacity.toFixed(2)),
            pointerEvents: capsuleOpacity < 0.25 ? 'none' : 'auto',
          }}
        >
          <view className="mmk-rail-icon-stack">
            {WIDE_SECTIONS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <view
                  key={item.id}
                  style={{ height: `${stride - 4}px` }}
                  data-testid={`nav-${item.id}`}
                  className={
                    isActive
                      ? 'mmk-rail-icon-btn mmk-rail-icon-btn-active'
                      : 'mmk-rail-icon-btn'
                  }
                  bindtap={() => {
                    if (isActive && item.id !== 'view') {
                      onSelectSection('view');
                    } else {
                      onSelectSection(item.id);
                    }
                  }}
                >
                  <image
                    className="mmk-sf-icon-nav"
                    src={isActive ? item.activeIcon : item.icon}
                    mode="aspectFit"
                    style={{ opacity: isActive ? 1 : 0.94 }}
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
              className={activePersonaId === 'bard' ? 'mmk-rail-avatar' : 'mmk-sf-icon-lg'}
              src={activePersonaId === 'bard' ? bard : getPersonaIcon(activePersonaId)}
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
        {MOBILE_ITEMS.map((item, idx) => {
          const isActive = activeSection === item.id;
          return (
            <view key={item.id} className="mmk-mobile-tab-cell">
              {idx > 0 ? <view className="mmk-mobile-tab-divider" /> : null}
              <view
                className="mmk-mobile-tab-btn"
                bindtap={() => onSelectSection(item.id)}
              >
                <image
                  className="mmk-mobile-tab-icon"
                  src={isActive ? item.activeIcon : item.icon}
                  mode="aspectFit"
                  style={{ opacity: isActive ? 1 : 0.68 }}
                />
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
