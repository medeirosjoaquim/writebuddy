// WriteBuddy service worker — makes the app installable and fully offline.
// Strategy: precache the font + audio on install; runtime-cache navigations
// (network-first, fall back to cache) and same-origin assets (cache-first).

const VERSION = 'v3';
const PRECACHE = `writebuddy-precache-${VERSION}`;
const RUNTIME = `writebuddy-runtime-${VERSION}`;

const PHONEMES = 'abcdefghijklmnopqrstuvwxyz0123456789'.split('');
const LOCALES = ['en', 'pt-br'];
const PRECACHE_URLS = [
  '/',
  '/fonts/school-print.ttf',
  '/manifest.webmanifest',
  '/icon.svg',
  ...LOCALES.flatMap((loc) => PHONEMES.map((c) => `/audio/phonics/${loc}/${c}.mp3`)),
  '/audio/cues/star.mp3',
  '/audio/cues/tap.mp3',
  '/audio/cues/again.mp3',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE);
      // Cache individually so one bad response doesn't abort the batch.
      await Promise.all(
        PRECACHE_URLS.map((url) =>
          fetch(url)
            .then((res) => (res.ok ? cache.put(url, res.clone()) : undefined))
            .catch(() => undefined),
        ),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k !== PRECACHE && k !== RUNTIME)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) {
    return;
  }

  // Navigations: network-first, fall back to cached shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(request);
          const cache = await caches.open(RUNTIME);
          cache.put(request, res.clone());
          return res;
        } catch {
          const cached = await caches.match(request);
          return cached || (await caches.match('/')) || Response.error();
        }
      })(),
    );
    return;
  }

  // Everything else: cache-first, then network (and cache it).
  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const res = await fetch(request);
        if (res.ok) {
          const cache = await caches.open(RUNTIME);
          cache.put(request, res.clone());
        }
        return res;
      } catch {
        return cached || Response.error();
      }
    })(),
  );
});
