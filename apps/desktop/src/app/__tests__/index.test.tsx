import '@testing-library/jest-dom';
import { describe, expect, it } from '@rstest/core';
import { fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { MimikoApp } from '@mimiko/ui';

describe('Mimiko Desktop App — Full Interactivity', () => {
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

    fireEvent.tap(getByText('轻蹦跳跃'));
    expect((await findAllByText('指令：轻蹦跳跃')).length).toBeGreaterThanOrEqual(1);
  });

  it('rolls D20 dice and dismisses toast cleanly', async () => {
    const { getByText, findByText, queryByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    fireEvent.tap(getByText('D20 骰子'));
    expect(await findByText('D20 检定')).toBeInTheDocument();
    fireEvent.tap(getByText('轻点关闭 ×'));
    await waitFor(() => {
      expect(queryByText('D20 检定')).not.toBeInTheDocument();
    });
  });

  it('toggles voice listening state and triggers persona reply on second tap', async () => {
    const { getByText, findByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    fireEvent.tap(getByText('语音对话'));
    expect(await findByText('聆听中...')).toBeInTheDocument();
    expect(await findByText('语音互动 · 聆听中')).toBeInTheDocument();

    fireEvent.tap(getByText('聆听中...'));
    expect(await findByText('语音对话')).toBeInTheDocument();
    expect(await findByText(/通过语音询问当前局势/)).toBeInTheDocument();
  });

  it('boosts active persona affinity on interact feedback', async () => {
    const { getByText, findByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    expect(getByText('75%')).toBeInTheDocument();
    fireEvent.tap(getByText('互动反馈'));
    expect(await findByText('77%')).toBeInTheDocument();
    expect(await findByText(/契合度提升至 77%/)).toBeInTheDocument();
  });

  it('cycles through all 4 worldbooks including Underdark', async () => {
    const { getByText, findByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    fireEvent.tap(getByText('1/4 ↻'));
    expect(await findByText('2/4 ↻')).toBeInTheDocument();
    fireEvent.tap(getByText('2/4 ↻'));
    expect(await findByText('3/4 ↻')).toBeInTheDocument();
    fireEvent.tap(getByText('3/4 ↻'));
    expect(await findByText('4/4 ↻')).toBeInTheDocument();
    expect(await findByText('幽暗地域')).toBeInTheDocument();
  });

  it('switches personas and produces in-character reply for quick prompts', async () => {
    const { getByText, findByText } = render(
      <MimikoApp
        hostPlatform="desktop"
        initialViewport={{ width: 1280, height: 720 }}
      />
    );
    fireEvent.tap(getByText('长者法师'));
    expect(await findByText('人设已切换')).toBeInTheDocument();

    fireEvent.tap(getByText('环顾桌面战况'));
    expect(await findByText(/奥术推演/)).toBeInTheDocument();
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

  it('supports unified mobile controls, voice toggle, and expanded tab detail views', async () => {
    const { getByText, findByText, findAllByText } = render(
      <MimikoApp
        hostPlatform="mobile"
        initialViewport={{ width: 390, height: 844 }}
      />
    );

    fireEvent.tap(getByText('前进'));
    expect((await findAllByText('指令：前进')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByText('左转'));
    expect((await findAllByText('左转 -15°')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByText('右转'));
    expect((await findAllByText('右转 0°')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByText('后退'));
    expect((await findAllByText('指令：后退')).length).toBeGreaterThanOrEqual(1);

    fireEvent.tap(getByText('人设'));
    expect(await findByText(/音色风格：/)).toBeInTheDocument();

    fireEvent.tap(getByText('世界书'));
    expect(await findByText(/标签：/)).toBeInTheDocument();
  });

  it('keeps the same 6 shared cards mounted across Desktop, Tablet, and Mobile viewports', () => {
    const viewports = [
      { width: 1280, height: 720 },
      { width: 900, height: 675 },
      { width: 390, height: 844 },
    ];

    for (const vp of viewports) {
      const { getByText, unmount } = render(
        <MimikoApp hostPlatform="desktop" initialViewport={vp} />
      );
      expect(getByText(/LIVE · Mini-01/)).toBeInTheDocument();
      expect(getByText('前进')).toBeInTheDocument();
      expect(getByText('吟游诗人·贤者')).toBeInTheDocument();
      expect(getByText('费伦大陆')).toBeInTheDocument();
      expect(getByText('幽暗地域')).toBeInTheDocument();
      expect(getByText('发送')).toBeInTheDocument();
      unmount();
    }
  });
});
