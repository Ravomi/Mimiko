import '@testing-library/jest-dom';
import { describe, expect, it } from '@rstest/core';
import { fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { MimikoApp } from '@mimiko/ui';

describe('Mimiko Desktop App — Full Interactivity & Functional Screens', () => {
  it('renders live telemetry badge, personas, and worldbooks on desktop', () => {
    const { getByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    expect(getByText(/LIVE · Mini-01/)).toBeInTheDocument();
    expect(getByText('吟游诗人·贤者')).toBeInTheDocument();
    expect(getByText('费伦大陆')).toBeInTheDocument();
  });

  it('handles movement actions including split left/right turn, pitch, yaw, and hop', async () => {
    const { getByText, findAllByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );

    fireEvent.tap(getByText('前进'));
    expect((await findAllByText('指令：前进')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByText('后退'));
    expect((await findAllByText('指令：后退')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByText('左转'));
    expect((await findAllByText('左转 -15°')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByText('右转'));
    expect((await findAllByText('右转 0°')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByText('航向'));
    expect((await findAllByText('航向转向 +30°')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByText('俯仰'));
    expect((await findAllByText('俯仰校准 +24°')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByText('跳跃'));
    expect((await findAllByText('指令：轻蹦跳跃')).length).toBeGreaterThanOrEqual(1);
  });

  it('rolls D20 dice medallion, rerolls, and dismisses cleanly', async () => {
    const { getAllByText, getByText, findByText, queryByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    fireEvent.tap(getAllByText('D20 骰子')[0]!);
    expect(await findByText('D20 检定')).toBeInTheDocument();
    expect(await findByText('再掷一次')).toBeInTheDocument();

    fireEvent.tap(getByText('再掷一次'));
    expect(await findByText('D20 检定')).toBeInTheDocument();

    fireEvent.tap(getByText('轻点关闭 ×'));
    await waitFor(() => {
      expect(queryByText('D20 检定')).not.toBeInTheDocument();
    });
  });

  it('toggles voice listening state and submits prompt via command send icon', async () => {
    const { getByText, getByTestId, findByText, findAllByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    fireEvent.tap(getByText('语音对话'));
    expect(await findByText('语音互动 · 聆听中')).toBeInTheDocument();

    fireEvent.tap(getByText('语音互动 · 聆听中'));
    fireEvent.tap(getByTestId('cmd-send'));
    expect(
      (await findAllByText(/环顾桌面战况|激励曲/)).length
    ).toBeGreaterThanOrEqual(1);
  });

  it('boosts active persona affinity on interact feedback', async () => {
    const { getAllByText, getByText, findByText, findAllByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    expect(getAllByText('75%').length).toBeGreaterThanOrEqual(1);
    fireEvent.tap(getByText('互动反馈'));
    expect((await findAllByText('77%')).length).toBeGreaterThanOrEqual(1);
    expect(await findByText(/契合度提升至 77%/)).toBeInTheDocument();
  });

  it('cycles through all 4 worldbooks by tapping front card', async () => {
    const { getAllByText, findByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    fireEvent.tap(getAllByText('费伦大陆')[0]!);
    expect(await findByText(/世界书 · 剑湾编年史/)).toBeInTheDocument();

    fireEvent.tap(getAllByText('剑湾编年史')[0]!);
    expect(await findByText(/世界书 · 深水城秘闻/)).toBeInTheDocument();

    fireEvent.tap(getAllByText('深水城秘闻')[0]!);
    expect(await findByText(/世界书 · 幽暗地域/)).toBeInTheDocument();
  });

  it('switches personas and produces in-character reply via command send button', async () => {
    const { getAllByText, getByTestId, findByText, findAllByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    fireEvent.tap(getAllByText('长者法师')[0]!);
    expect(await findByText('人设已切换')).toBeInTheDocument();

    fireEvent.tap(getByTestId('cmd-send'));
    expect((await findAllByText(/奥术推演/)).length).toBeGreaterThanOrEqual(1);
  });

  it('toggles LIVE and STANDBY connection status', async () => {
    const { getByText, findByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    fireEvent.tap(getByText(/LIVE · Mini-01/));
    expect(await findByText(/STANDBY · Mini-01/)).toBeInTheDocument();
    fireEvent.tap(getByText(/STANDBY · Mini-01/));
    expect(await findByText(/LIVE · Mini-01/)).toBeInTheDocument();
  });

  it('supports mobile SF Symbol D-Pad and opens Persona & Worldbook studio tabs', async () => {
    const { getByText, getByTestId, findByText, findAllByText } = render(
      <MimikoApp
        hostPlatform="mobile"
        initialViewport={{ width: 390, height: 844 }}
      />
    );

    fireEvent.tap(getByTestId('dpad-up'));
    expect((await findAllByText('指令：前进')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByTestId('dpad-left'));
    expect((await findAllByText('左转 -15°')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByTestId('dpad-right'));
    expect((await findAllByText('右转 0°')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByTestId('dpad-down'));
    expect((await findAllByText('指令：后退')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByText('人设'));
    expect(await findByText(/音色风格：/)).toBeInTheDocument();

    fireEvent.tap(getByText('世界书'));
    expect(await findByText(/标签：/)).toBeInTheDocument();
  });

  it('opens and operates all 4 functional studio views from the left NavRail', async () => {
    const { getByTestId, findByText, findAllByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );

    // 1. Tactical Control & Polyhedral Dice Workshop
    fireEvent.tap(getByTestId('nav-control'));
    expect(await findByText('战术控制与多面骰工坊')).toBeInTheDocument();
    fireEvent.tap(getByTestId('roll-d12'));
    expect(await findByText('D12 检定')).toBeInTheDocument();
    fireEvent.tap(getByTestId('grid-E4'));
    expect((await findAllByText(/E4/)).length).toBeGreaterThanOrEqual(1);

    // 2. Persona & Voice Studio + Add Preset
    fireEvent.tap(getByTestId('nav-personas'));
    expect(await findByText('角色卡与声纹工坊')).toBeInTheDocument();
    fireEvent.tap(getByTestId('persona-add-preset'));
    expect(
      (await findAllByText('圣武士·誓约者')).length
    ).toBeGreaterThanOrEqual(1);

    // 3. Campaign Worldbook Grimoire
    fireEvent.tap(getByTestId('nav-worldbooks'));
    expect(await findByText('战役世界书典籍库')).toBeInTheDocument();
    expect(await findByText(/标签：/)).toBeInTheDocument();

    // 4. Mini-01 Hardware Diagnostics
    fireEvent.tap(getByTestId('nav-device'));
    expect(await findByText('Mini-01 硬件与连接诊断')).toBeInTheDocument();

    // Close back to main stage
    fireEvent.tap(getByTestId('drawer-close'));
  });

  it('keeps the same 6 shared cards mounted across Desktop, Tablet, and Mobile viewports', () => {
    const viewports = [
      { width: 1280, height: 720 },
      { width: 900, height: 675 },
      { width: 390, height: 844 },
    ];

    for (const vp of viewports) {
      const { getAllByText, getByTestId, unmount } = render(
        <MimikoApp hostPlatform="desktop" initialViewport={vp} />
      );
      expect(getAllByText(/Mini-01/).length).toBeGreaterThanOrEqual(1);
      expect(getAllByText('D20 骰子').length).toBeGreaterThanOrEqual(1);
      expect(getAllByText('吟游诗人·贤者').length).toBeGreaterThanOrEqual(1);
      expect(getAllByText('费伦大陆').length).toBeGreaterThanOrEqual(1);
      expect(getAllByText('幽暗地域').length).toBeGreaterThanOrEqual(1);
      expect(getByTestId('cmd-send')).toBeInTheDocument();
      unmount();
    }
  });

  it('navigates the courtyard 2.5D scene via walk pad buttons and landmark beacons', async () => {
    const { getByTestId, findAllByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );

    expect((await findAllByText(/GRID D5/)).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByTestId('scene-move-forward'));
    expect((await findAllByText(/GRID D4/)).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByTestId('scene-move-left'));
    expect((await findAllByText(/GRID C4/)).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByTestId('scene-move-right'));
    expect((await findAllByText(/GRID D4/)).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByTestId('scene-move-backward'));
    expect((await findAllByText(/GRID D5/)).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByTestId('landmark-well'));
    expect((await findAllByText(/GRID B4/)).length).toBeGreaterThanOrEqual(1);
  });

  it('supports enriched worldbook brief, skill checks, advantage mode, and LED ambience', async () => {
    const { getByTestId, findByText, findAllByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );

    expect(getByTestId('worldbook-active-brief')).toBeInTheDocument();

    fireEvent.tap(getByTestId('nav-control'));
    expect(await findByText('战术控制与多面骰工坊')).toBeInTheDocument();
    fireEvent.tap(getByTestId('roll-mode-advantage'));
    fireEvent.tap(getByTestId('skill-perception'));
    expect((await findAllByText(/感知洞察/)).length).toBeGreaterThanOrEqual(1);
    expect((await findAllByText(/2D20KH1/i)).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByTestId('studio-tab-device'));
    fireEvent.tap(getByTestId('led-arcane'));
    expect((await findAllByText(/奥术幽蓝/)).length).toBeGreaterThanOrEqual(1);
    fireEvent.tap(await findByText('开源与图标素材致谢'));
    expect((await findAllByText(/Game-icons\.net/)).length).toBeGreaterThanOrEqual(1);
    expect((await findAllByText(/Phosphor Icons/)).length).toBeGreaterThanOrEqual(1);
  });

  it('opens grimoire from worldbook button and toggles sidebar handle', async () => {
    const { getByTestId, findByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );

    fireEvent.tap(getByTestId('pov-rotary-dial'));
    fireEvent.tap(getByTestId('worldbook-open-grimoire'));
    expect(await findByText('战役世界书典籍库')).toBeInTheDocument();
  });
});
