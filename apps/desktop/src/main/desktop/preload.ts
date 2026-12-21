import { contextBridge } from '@lynx-js/lynxtron/context-bridge';

contextBridge.exposeInLynxBTS({
  getRuntimeInfo: () => ({
    host: 'lynxtron-desktop',
    platform: process.platform,
  }),
  echo: (message: string) => `Echo from Mimiko Desktop Host: ${message}`,
});
