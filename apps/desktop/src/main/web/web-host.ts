import '@lynx-js/web-core/client';
import { setupSymmetricHost } from '@lynx-js/lynxtron/web-host';

const bundleUrl = './main.web.bundle';
const nodejsAdapterUrl = './nodejs-adapter-web.js';

document.body.innerHTML = `<lynx-view id="root-view" style="height:100vh;width:100vw;" url="${bundleUrl}"></lynx-view>`;

interface LynxViewHostElement extends HTMLElement {
  globalProps?: Record<string, unknown>;
  sendGlobalEvent?: (name: string, params?: unknown[]) => void;
}

const lynxView = document.getElementById('root-view') as LynxViewHostElement;
let activeStream: MediaStream | null = null;
let camOverlay: HTMLVideoElement | null = null;

function pushViewportSize() {
  const rect = lynxView.getBoundingClientRect();
  const w = Math.round(rect.width || window.innerWidth);
  const h = Math.round(rect.height || window.innerHeight);
  lynxView.globalProps = {
    ...(lynxView.globalProps ?? {}),
    viewportWidth: w,
    viewportHeight: h,
  };
  try {
    lynxView.sendGlobalEvent?.('mimiko:viewport-resize', [
      { width: w, height: h },
    ]);
  } catch {
    // Event emitter may not be ready during initial mount; globalProps covers first frame.
  }
}

pushViewportSize();
window.addEventListener('resize', pushViewportSize);
if (typeof ResizeObserver !== 'undefined') {
  const ro = new ResizeObserver(() => pushViewportSize());
  ro.observe(lynxView);
}

const KEY_NAV_MAP: Record<string, string> = {
  w: 'forward',
  arrowup: 'forward',
  s: 'backward',
  arrowdown: 'backward',
  a: 'left',
  arrowleft: 'left',
  d: 'right',
  arrowright: 'right',
  q: 'turn_left',
  e: 'turn_right',
  ' ': 'hop',
  r: 'reset',
};

function isEditableElement(el: Element | null | undefined): boolean {
  if (!el) return false;
  const tag = el.tagName?.toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA') return true;
  if ((el as HTMLElement).isContentEditable) return true;
  return false;
}

window.addEventListener('keydown', (event: KeyboardEvent) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const shadowActive = (lynxView as any).shadowRoot?.activeElement as
    | Element
    | null
    | undefined;
  if (
    isEditableElement(document.activeElement) ||
    isEditableElement(shadowActive)
  ) {
    return;
  }
  const command = KEY_NAV_MAP[event.key.toLowerCase()];
  if (!command) return;
  event.preventDefault();
  try {
    lynxView.sendGlobalEvent?.('mimiko:key-nav', [{ command }]);
  } catch {
    // Ignore before runtime attaches event emitter.
  }
});

function stopWebcam() {
  if (activeStream) {
    activeStream.getTracks().forEach((track) => track.stop());
    activeStream = null;
  }
  if (camOverlay) {
    camOverlay.remove();
    camOverlay = null;
  }
}

setupSymmetricHost(lynxView as any, {
  bridge: {
    call: (method: string, params: any) => {
      if (method === 'showDialog') {
        alert(params?.message ?? '');
        return {};
      }
      if (method === 'app.getInfo') {
        return { name: 'Mimiko', version: '0.1.0', platform: 'web' };
      }
      if (method === 'camera.toggle') {
        if (!params?.enabled) {
          stopWebcam();
          return { active: false, message: '' };
        }
        if (!navigator.mediaDevices?.getUserMedia) {
          return {
            active: false,
            message: '当前浏览器不支持本地摄像头 API，点击返回仿真视角',
          };
        }
        navigator.mediaDevices
          .getUserMedia({ video: true, audio: false })
          .then((stream) => {
            stopWebcam();
            activeStream = stream;
            const video = document.createElement('video');
            video.srcObject = stream;
            video.autoplay = true;
            video.muted = true;
            video.playsInline = true;
            video.style.cssText =
              'position:fixed;right:22px;top:22px;width:190px;height:118px;object-fit:cover;border-radius:12px;border:1px solid rgba(200,163,90,0.65);z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,0.45);';
            document.body.appendChild(video);
            camOverlay = video;
          })
          .catch(() => {
            stopWebcam();
          });
        return {
          active: true,
          message: '正在尝试挂载本地摄像头预览（如未授权可点击切回仿真视角）',
        };
      }
      if (method.startsWith('device.')) {
        console.log(`[Mimiko Web Host] ${method}`, params);
        return { ok: true };
      }
      return {};
    },
  },
  nodejs: {
    scriptURL: nodejsAdapterUrl,
  },
});

// Push once more shortly after web runtime initializes so initial layout always matches window size.
setTimeout(pushViewportSize, 250);
setTimeout(pushViewportSize, 800);
