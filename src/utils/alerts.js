/** Shared browser notification, vibration and deep-link helpers. */

export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function notificationPermission() {
  if (!notificationsSupported()) return 'unsupported';
  return window.Notification.permission;
}

export async function requestNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported';
  if (window.Notification.permission === 'granted') return 'granted';
  if (window.Notification.permission === 'denied') return 'denied';
  try {
    return await window.Notification.requestPermission();
  } catch {
    return notificationPermission();
  }
}

export function vibrate(pattern = [250, 90, 250, 90, 500]) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}

export function appIconUrl() {
  if (typeof document === 'undefined') return 'icons/kashi-192.png';
  try {
    return new URL('icons/kashi-192.png', document.baseURI).href;
  } catch {
    return 'icons/kashi-192.png';
  }
}

/** Absolute URL for a hash route, safe for notifications clicked later. */
export function appUrl(hashPath = '#/') {
  if (typeof window === 'undefined') return '#/';
  const path = hashPath.startsWith('#') ? hashPath : `#${hashPath}`;
  return `${window.location.origin}${window.location.pathname}${path}`;
}

/**
 * Prefer the service worker notification API so notifications survive a tab
 * switch and so the same code can later be fed by Web Push. Falls back to the
 * page-level Notification constructor where a worker is not active yet.
 */
export async function showBrowserNotification(title, options = {}) {
  if (notificationPermission() !== 'granted') return false;

  const payload = {
    icon: appIconUrl(),
    badge: appIconUrl(),
    silent: false,
    vibrate: [250, 90, 250, 90, 500],
    requireInteraction: true,
    data: { url: appUrl('#/') },
    ...options,
  };

  try {
    const registration =
      'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (registration?.showNotification) {
      await registration.showNotification(title, payload);
      return true;
    }
  } catch {
    // The page-level API is the fallback below.
  }

  try {
    // eslint-disable-next-line no-new
    new window.Notification(title, payload);
    return true;
  } catch {
    return false;
  }
}
