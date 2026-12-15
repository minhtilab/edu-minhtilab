// Offline-First + Normalized Cache-Key Service Worker for Sổ Cô Giáo v6.4.0 (Same-Origin Only, Bounded Cache)
const CACHE_NAME = 'edu-minhtilab-v6.4.0';
const MAX_DYNAMIC_ENTRIES = 48;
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
  '/chibi/weekend-hd.webp',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-512-maskable.png',
  '/icons/apple-touch-icon.png',
];
const PRECACHE_SET = new Set(PRECACHE_URLS);

function isCacheableStaticPath(pathname) {
  return (
    PRECACHE_SET.has(pathname) ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/fonts/') ||
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/chibi/')
  );
}

function isCacheableRoutePath(pathname) {
  return pathname === '/' || pathname === '/index.html' || pathname === '/404.html' || /^\/(vi|en)(\/[a-z0-9-]+)?\/?$/.test(pathname);
}

async function putBoundedCache(cleanKey, response) {
  const cache = await caches.open(CACHE_NAME);
  await cache.put(cleanKey, response);
  const keys = await cache.keys();
  const dynamicKeys = keys.filter((req) => !PRECACHE_SET.has(new URL(req.url).pathname));
  while (dynamicKeys.length > MAX_DYNAMIC_ENTRIES) {
    const oldest = dynamicKeys.shift();
    if (oldest) await cache.delete(oldest);
  }
}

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
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  const cleanKey = `${url.origin}${url.pathname}`;

  if (request.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok && isCacheableRoutePath(url.pathname)) {
            putBoundedCache(cleanKey, res.clone()).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(cleanKey).then((hit) => hit || caches.match(`${url.origin}/index.html`)))
    );
    return;
  }

  if (isCacheableStaticPath(url.pathname)) {
    event.respondWith(
      caches.match(cleanKey).then((hit) => hit || fetch(request).then((res) => {
        if (res.ok) putBoundedCache(cleanKey, res.clone()).catch(() => {});
        return res;
      }))
    );
  }
});
