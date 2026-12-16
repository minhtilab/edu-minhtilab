// Bilingual SSG Hydration Bridge, iOS/WKWebView Loop-Free SW Registration & Tab-Preserving Chunk Recovery v7.1.6
import { svgIcon } from './icons.js';
import { escHtml } from './safe-dom.js';

const CHUNK_RELOAD_TS_KEY = 'edu_chunk_reload_ts';
const RESUME_TAB_KEY = 'edu_resume_tab';
const CHUNK_RELOAD_COOLDOWN_MS = 60_000;
let memReloadAttempted = false;

export function consumeResumedTab(plugins, storage = globalThis.sessionStorage) {
  try {
    const raw = storage?.getItem(RESUME_TAB_KEY);
    if (!raw) return null;
    storage.removeItem(RESUME_TAB_KEY);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.tabId !== 'string') return null;
    if (!plugins.some((p) => p.id === parsed.tabId)) return null;
    const params = parsed.params && typeof parsed.params === 'object' && !Array.isArray(parsed.params) ? parsed.params : {};
    return { tabId: parsed.tabId, params };
  } catch (_) {
    return null;
  }
}

export async function loadPluginViewSafely(plugin, pendingParams = {}, env = {}) {
  if (env.resetMemGuard) memReloadAttempted = false;
  const storage = 'storage' in env ? env.storage : globalThis.sessionStorage;
  const reloadFn = env.reloadFn || (() => { if (typeof location !== 'undefined') location.reload(); });
  const now = Number(env.now ?? Date.now());
  try {
    return await plugin.loadView();
  } catch (err) {
    if (!memReloadAttempted) {
      memReloadAttempted = true;
      try {
        const lastTs = Number(storage?.getItem(CHUNK_RELOAD_TS_KEY) || 0);
        if (!Number.isFinite(lastTs) || now - lastTs > CHUNK_RELOAD_COOLDOWN_MS) {
          storage?.setItem(CHUNK_RELOAD_TS_KEY, String(now));
          storage?.setItem(RESUME_TAB_KEY, JSON.stringify({ tabId: plugin.id, params: pendingParams || {} }));
          reloadFn();
          return null;
        }
      } catch (_) {}
    }
    throw err;
  }
}

export function registerSafeServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  const isSecure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!isSecure) return;
  // Never attach controllerchange -> location.reload(): prevents iOS Chrome (CriOS/WKWebView) infinite reload loops
  // and stops delayed background SW precache activation from resetting the teacher's active tab 2-4s after launch.
  window.addEventListener('load', () => {
    setTimeout(() => {
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
    }, 1200);
  });
}

export function resolveInitialRouteBridge(root, plugins, onLaunchApp) {
  const doc = typeof document !== 'undefined' ? document : null;
  const loc = typeof location !== 'undefined' ? location : null;
  const article = root?.querySelector('article');
  const attrPluginId = article?.getAttribute('data-plugin-id') || '';
  const validTabId = plugins.some((p) => p.id === attrPluginId) ? attrPluginId : (plugins[0]?.id || 'roster-hub');
  const pathname = String(loc?.pathname || '/');
  const isEnRoute = /^\/en(?:\/|$)/.test(pathname);

  if (isEnRoute && article && root) {
    if (doc?.documentElement) doc.documentElement.lang = 'en';
    const rawVi = doc?.querySelector('link[rel="alternate"][hreflang="vi"]')?.getAttribute('href') || '/';
    let viPath = '/';
    try { viPath = new URL(rawVi, loc?.origin || 'https://edu.minhtilab.com').pathname || '/'; } catch (_) {}
    const isEnHome = /^\/en\/?(?:index\.html)?$/.test(pathname);
    const mainEl = root.querySelector('main.edu-main') || root;
    mainEl.classList.add('edu-en-shell');

    const hdr = doc.createElement('header');
    hdr.className = 'edu-topbar';
    hdr.innerHTML = `
      <div class="u-grow">
        <div class="edu-topbar-title">MinhTiLab Edu — Local-First Classroom Hub</div>
        <div class="edu-topbar-sub">English Architecture & Zero-Upload Privacy Specification (0% student PII uploaded by default)</div>
      </div>
      <div class="u-flex-wrap">
        ${!isEnHome ? `<a class="zaui-btn zaui-btn-sm" href="/en/">All Modules</a>` : ''}
        <a class="zaui-btn zaui-btn-sm" href="${escHtml(viPath)}">Bản Tiếng Việt</a>
        <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-launch-vi-studio">${svgIcon('sparkles', 14)} Open Interactive Studio (VI)</button>
      </div>`;
    mainEl.prepend(hdr);

    hdr.querySelector('#btn-launch-vi-studio')?.addEventListener('click', () => {
      if (doc?.documentElement) doc.documentElement.lang = 'vi';
      onLaunchApp(validTabId);
    });
    return { holdEnglishDoc: true, initialTabId: validTabId };
  }

  if (doc?.documentElement) doc.documentElement.lang = 'vi';
  return { holdEnglishDoc: false, initialTabId: validTabId };
}
