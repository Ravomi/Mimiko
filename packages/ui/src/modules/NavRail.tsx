import { clampFloat, lerp, smoothstep } from '@mimiko/core';
import type { MobileTab } from '@mimiko/core';
import avatarBard from '../assets/avatar-bard.jpg';
import mimikoIcon from '../assets/mimiko-icon.png';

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
  // Derive internal morph directly from live L-hinge box dimensions
  const compactVertT = smoothstep(260, 90, height);
  const horizT = smoothstep(72, 200, width);

  const brandLeft = lerp((width - 32) / 2, 10, horizT);
  const brandTop = lerp(12, (height - 32) / 2, compactVertT);

  const vBtnW = 34;
  const vBtnH = 32;
  const vSpan = RAIL_ITEMS.length * vBtnH + (RAIL_ITEMS.length - 1) * 8;
  const vStartTop = (height - vSpan) / 2;
  const vLeft = (width - vBtnW) / 2;

  const hStart = 48;
  const hAvail = Math.max(120, width - 96);
  const hBtnW = hAvail / RAIL_ITEMS.length;
  const hBtnH = 36;
  const hTop = (height - hBtnH) / 2;

  const dotOpacity = clampFloat(1 - compactVertT * 1.4, 0, 1);
  const nubOpacity = clampFloat(1 - compactVertT * 2, 0, 1);
  const avatarOpacity = clampFloat(Math.max(1 - compactVertT * 1.5, horizT), 0, 1);
  const avatarLeft = lerp((width - 32) / 2, width - 42, horizT);
  const avatarTop = lerp(height - 44, (height - 32) / 2, compactVertT);

  return (
    <view
      className="mmk-nav-card"
      style={{ overflow: compactVertT > 0.1 ? 'hidden' : 'visible' }}
    >
      <view
        className="mmk-rail-brand"
        style={{
          left: `${brandLeft.toFixed(1)}px`,
          top: `${brandTop.toFixed(1)}px`,
        }}
        bindtap={onBrandTap}
      >
        <image className="mmk-rail-brand-img" src={mimikoIcon} mode="aspectFit" />
      </view>

      {RAIL_ITEMS.map((item, idx) => {
        const isActive = activeTab === item.id;
        const left = lerp(vLeft, hStart + idx * hBtnW, horizT);
        const top = lerp(vStartTop + idx * (vBtnH + 8), hTop, compactVertT);
        const itemW = lerp(vBtnW, hBtnW, horizT);
        const itemH = lerp(vBtnH, hBtnH, compactVertT);
        const itemHidden = compactVertT > 0.5 && horizT < 0.3;

        return (
          <view
            key={item.id}
            className={
              isActive
                ? 'mmk-rail-item mmk-rail-item-active'
                : 'mmk-rail-item'
            }
            style={{
              left: `${left.toFixed(1)}px`,
              top: `${top.toFixed(1)}px`,
              width: `${itemW.toFixed(1)}px`,
              height: `${itemH.toFixed(1)}px`,
              opacity: itemHidden ? 0 : 1,
              pointerEvents: itemHidden ? 'none' : 'auto',
            }}
            bindtap={() => onSelectTab(item.id)}
          >
            <view
              className={
                isActive ? 'mmk-rail-dot mmk-rail-dot-active' : 'mmk-rail-dot'
              }
              style={{ opacity: Number(dotOpacity.toFixed(2)) }}
            />
            <view
              className="mmk-nav-tab-content"
              style={{ opacity: Number(horizT.toFixed(2)) }}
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

      <view
        className={
          sidebarCollapsed
            ? 'mmk-rail-nub mmk-rail-nub-collapsed'
            : 'mmk-rail-nub'
        }
        style={{
          left: `${(width - 13).toFixed(1)}px`,
          top: `${(height / 2 - 18).toFixed(1)}px`,
          opacity: Number(nubOpacity.toFixed(2)),
          pointerEvents: compactVertT > 0.2 ? 'none' : 'auto',
        }}
        bindtap={onToggleSidebar}
      >
        <view className="mmk-rail-nub-core" />
      </view>

      <view
        className="mmk-rail-avatar-wrap"
        style={{
          left: `${avatarLeft.toFixed(1)}px`,
          top: `${avatarTop.toFixed(1)}px`,
          opacity: Number(avatarOpacity.toFixed(2)),
          pointerEvents: avatarOpacity < 0.2 ? 'none' : 'auto',
        }}
        bindtap={onCyclePersona}
      >
        <image className="mmk-rail-avatar" src={avatarBard} mode="aspectFill" />
      </view>
    </view>
  );
}
