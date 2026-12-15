// Offline-First + Network-First HTML Navigation Service Worker for Sổ Cô Giáo v6.0.1 (Zero Stale-Chunk Mismatch)
const CACHE_NAME = 'edu-minhtilab-v6.0.1';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/fonts/fonts.css',
  '/fonts/be-vietnam-pro-500-vietnamese.woff2',
  '/fonts/be-vietnam-pro-500-latin.woff2',
  '/fonts/be-vietnam-pro-700-vietnamese.woff2',
  '/fonts/be-vietnam-pro-700-latin.woff2',
  '/fonts/baloo2-700.woff2',
  '/fonts/baloo2-800.woff2',
  '/fonts/mali-700.woff2',
  '/chibi/themes-hd.webp',
  '/chibi/stickers-hd.webp',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-512-maskable.png',
  '/icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.pathname.startsWith('/api/')) return;

  const isCdnLib = url.hostname === 'cdn.jsdelivr.net';
  if (!isCdnLib && url.origin !== self.location.origin) return;

  // Always Network-First for HTML navigations so code-split Vite chunk hashes never go stale after deploy
  if (request.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, clone));
          }
          return res;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match('/index.html')))
    );
    return;
  }

  if (
    isCdnLib ||
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/fonts/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/chibi/')
  ) {
    event.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, clone));
        }
        return res;
      }))
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, clone));
        }
        return res;
      })
      .catch(() => caches.match(request))
  );
});
