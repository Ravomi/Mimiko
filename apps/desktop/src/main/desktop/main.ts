import { app, LynxWindow, Menu, dialog } from '@lynx-js/lynxtron';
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

  let resizeTimer: ReturnType<typeof setTimeout> | null = null;
  let lastPushAt = 0;

  const emitViewportSize = () => {
    try {
      const [width, height] = win.getContentSize();
      if (width > 0 && height > 0) {
        lastPushAt = Date.now();
        win.sendGlobalEvent('mimiko:viewport-resize', { width, height });
      }
    } catch {
      // Window may already be closing.
    }
  };

  const pushSize = () => {
    const elapsed = Date.now() - lastPushAt;
    if (elapsed >= 16) {
      if (resizeTimer) {
        clearTimeout(resizeTimer);
        resizeTimer = null;
      }
      emitViewportSize();
    } else if (!resizeTimer) {
      resizeTimer = setTimeout(() => {
        resizeTimer = null;
        emitViewportSize();
      }, 16 - elapsed);
    }
  };

  win.on('resize', pushSize);
  win.on('resized', pushSize);

  const sendKeyNav = (command: string) => {
    try {
      win.sendGlobalEvent('mimiko:key-nav', { command });
    } catch {
      // Window may already be closing.
    }
  };

  try {
    const appMenu = Menu.buildFromTemplate([
      {
        label: 'Mimiko',
        submenu: [{ role: 'about' }, { type: 'separator' }, { role: 'quit' }],
      },
      {
        label: '场景导航',
        submenu: [
          {
            label: '向前移动',
            accelerator: 'CmdOrCtrl+Up',
            click: () => sendKeyNav('forward'),
          },
          {
            label: '向后移动',
            accelerator: 'CmdOrCtrl+Down',
            click: () => sendKeyNav('backward'),
          },
          {
            label: '向左平移',
            accelerator: 'CmdOrCtrl+Left',
            click: () => sendKeyNav('left'),
          },
          {
            label: '向右平移',
            accelerator: 'CmdOrCtrl+Right',
            click: () => sendKeyNav('right'),
          },
          { type: 'separator' },
          {
            label: '向左转向',
            accelerator: 'CmdOrCtrl+[',
            click: () => sendKeyNav('turn_left'),
          },
          {
            label: '向右转向',
            accelerator: 'CmdOrCtrl+]',
            click: () => sendKeyNav('turn_right'),
          },
          { type: 'separator' },
          {
            label: '归中至 D5',
            accelerator: 'CmdOrCtrl+R',
            click: () => sendKeyNav('reset'),
          },
        ],
      },
    ]);
    Menu.setApplicationMenu(appMenu);
  } catch {
    // Graceful fallback if menu API is unavailable in headless mode.
  }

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

  const initialProps = {
    globalProps: {
      viewportWidth: 1280,
      viewportHeight: 720,
    },
  };

  win.show();
  if (isDev) {
    win.loadURL('http://localhost:5969/main.lynx.bundle', initialProps);
  } else {
    win.loadFile(LYNX_BUNDLE_PATH, initialProps);
  }
});
