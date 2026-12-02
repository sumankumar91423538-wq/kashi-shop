/* KASHI service worker — app-shell caching, offline start, notifications. */
const CACHE_VERSION = 'kashi-shell-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/kashi-192.png',
  './icons/kashi-512.png',
  './icons/kashi-maskable-512.png',
  './icons/apple-touch-icon.png',
];

function absoluteIcon(path = 'icons/kashi-192.png') {
  try {
    return new URL(path, self.registration.scope).href;
  } catch {
    return path;
  }
}

function absoluteTarget(url) {
  try {
    return new URL(url || './#/', self.registration.scope).href;
  } catch {
    return self.registration.scope;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;

  // App navigation: fresh HTML when online, cached shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_VERSION);
          return (
            (await cache.match(request)) ||
            (await cache.match('./index.html')) ||
            (await cache.match('./')) ||
            Response.error()
          );
        }),
    );
    return;
  }

  // Build assets and icons: cache-first, then fill the cache in the background.
  if (['script', 'style', 'image', 'font'].includes(request.destination)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
            }
            return response;
          }),
      ),
    );
  }
});

function showOrderNotification(payload = {}) {
  const title = payload.title || 'KASHI · New order';
  return self.registration.showNotification(title, {
    body: payload.body || 'A new order is waiting on the counter.',
    icon: payload.icon || absoluteIcon(),
    badge: payload.badge || absoluteIcon(),
    tag: payload.tag || 'kashi-order',
    renotify: true,
    requireInteraction: true,
    vibrate: payload.vibrate || [250, 90, 250, 90, 500],
    timestamp: payload.timestamp || Date.now(),
    data: { url: absoluteTarget(payload.url || './#/admin/orders') },
  });
}

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data?.json() || {};
  } catch {
    payload = { body: event.data?.text?.() || '' };
  }
  event.waitUntil(showOrderNotification(payload));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = absoluteTarget(event.notification.data?.url || './#/admin/orders');

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(async (clients) => {
        const existing = clients.find((client) => client.url.startsWith(self.registration.scope));
        if (existing) {
          await existing.focus();
          if ('navigate' in existing) {
            try {
              await existing.navigate(target);
            } catch {
              // The focused window already shows the app.
            }
          }
          return;
        }
        await self.clients.openWindow(target);
      }),
  );
});
