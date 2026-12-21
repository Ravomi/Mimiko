import { app, LynxWindow, dialog } from '@lynx-js/lynxtron';
import { LYNX_BUNDLE_PATH } from './vendorPaths';
import path from 'path';

const isDev = process.env.NODE_ENV === 'development';

app.whenReady().then(() => {
  const win = new LynxWindow({
    width: 1280,
    height: 720,
    minWidth: 390,
    minHeight: 680,
    title: 'Mimiko — D&D 智能微缩模型助手',
    lynxPreference: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  win.on('-lynx-invoke', async (event, name, data) => {
    if (name === 'showDialog') {
      const payload = (data ?? {}) as { message?: string };
      dialog.showMessageBox({ message: payload.message ?? '' });
      event.sendReply('');
      return;
    }

    if (name === 'app.getInfo') {
      event.sendReply({
        name: 'Mimiko',
        version: app.getVersion(),
        platform: process.platform,
      });
      return;
    }

    if (name === 'camera.toggle') {
      const payload = (data ?? {}) as { enabled?: boolean };
      event.sendReply({
        active: false,
        message: payload.enabled
          ? '桌面原生端摄像头桥接将在 Phase 4 挂载，点击切换回仿真视角'
          : '',
      });
      return;
    }

    if (
      name === 'device.sendAction' ||
      name === 'device.setSpeed' ||
      name === 'device.setPitch' ||
      name === 'device.connect' ||
      name === 'device.disconnect'
    ) {
      console.log(`[Mimiko Desktop Host] ${name}`, data);
      event.sendReply({ ok: true });
      return;
    }

    event.sendReply({ ok: false, reason: `Unknown method: ${name}` });
  });

  win.show();
  if (isDev) {
    win.loadURL('http://localhost:5969/main.lynx.bundle');
  } else {
    win.loadFile(LYNX_BUNDLE_PATH);
  }
});
