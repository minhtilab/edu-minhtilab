// Offline-First Service Worker for Sổ Cô Giáo v6.0 (edu.minhtilab.com + Kawaii Chibi HD Atlases + jsDelivr Cache)
const CACHE_NAME = 'edu-minhtilab-v6.0';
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

  if (
    isCdnLib ||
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
    caches.match(request).then((cached) => {
      const net = fetch(request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, clone));
          }
          return res;
        })
        .catch(() => cached || (request.mode === 'navigate' ? caches.match('/index.html') : Response.error()));
      return cached || net;
    })
  );
});
