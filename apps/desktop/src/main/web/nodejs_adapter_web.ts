import { contextBridge } from '@lynx-js/lynxtron/context-bridge';

contextBridge.exposeInLynxBTS({
  getRuntimeInfo: () => ({
    host: 'lynxtron-web',
    platform: 'web',
  }),
  echo(message: string) {
    return `Echo from Mimiko Web BG Thread: ${message}`;
  },
});
