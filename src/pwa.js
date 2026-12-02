/**
 * PWA registration + install prompt plumbing.
 *
 * The `beforeinstallprompt` event can fire before React mounts the Settings
 * screen, so it is captured at module load and replayed to every subscriber.
 */

let deferredPrompt = null;
const installListeners = new Set();

function isStandalone() {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator.standalone === true
    );
  } catch {
    return false;
  }
}

function installState() {
  return { canInstall: Boolean(deferredPrompt), installed: isStandalone() };
}

function emitInstallState() {
  const state = installState();
  installListeners.forEach((listener) => {
    try {
      listener(state);
    } catch {
      // A subscriber unmounted between notification and delivery.
    }
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    emitInstallState();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    emitInstallState();
  });
}

export function getInstallState() {
  return installState();
}

export function subscribeInstall(listener) {
  installListeners.add(listener);
  listener(installState());
  return () => installListeners.delete(listener);
}

export async function promptPwaInstall() {
  if (!deferredPrompt) return 'unavailable';
  const promptEvent = deferredPrompt;
  try {
    promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    deferredPrompt = null;
    emitInstallState();
    return choice?.outcome || 'dismissed';
  } catch {
    deferredPrompt = null;
    emitInstallState();
    return 'dismissed';
  }
}

export function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  // Caching the shell in Vite dev would fight HMR, so only register the
  // production build. The deployed preview and hosted builds are installable.
  if (!import.meta.env.PROD) return;

  const register = () => {
    const base = import.meta.env.BASE_URL || './';
    navigator.serviceWorker
      .register(`${base}sw.js`, { scope: base })
      .catch((error) => {
        console.warn('[KASHI] Service worker registration failed:', error?.message || error);
      });
  };

  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
