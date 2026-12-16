// Bilingual SSG Hydration Bridge, /en/->/ URL Transition, Cross-Tab Last-Work-Tab Recovery & History Sync v7.1.9
import { svgIcon } from './icons.js';
import { escHtml } from './safe-dom.js';

const CHUNK_RELOAD_TS_KEY = 'edu_chunk_reload_ts';
const RESUME_TAB_KEY = 'edu_resume_tab';
const ACTIVE_TAB_KEY = 'edu_active_tab';
const LAST_WORK_TAB_KEY = 'edu_last_work_tab';
const CHUNK_RELOAD_COOLDOWN_MS = 60_000;
let memReloadAttempted = false;

export function findPluginByToken(plugins, rawToken = '') {
  const tok = String(rawToken ?? '').replace(/^#+/, '').trim().toLowerCase();
  if (!tok || !Array.isArray(plugins)) return null;
  const compact = tok.replace(/-/g, '');
  return (
    plugins.find(
      (p) => p && (p.id === tok || p.hash === tok || (typeof p.hash === 'string' && p.hash.replace(/-/g, '') === compact))
    ) || null
  );
}

export function persistActiveTab(tabId, storage = globalThis.sessionStorage, persistent) {
  if (!tabId) return;
  const clean = String(tabId);
  const pStore = persistent !== undefined ? persistent : (storage === globalThis.sessionStorage ? globalThis.localStorage : null);
  try {
    storage?.setItem(ACTIVE_TAB_KEY, clean);
    if (clean !== 'settings') {
      storage?.setItem(LAST_WORK_TAB_KEY, clean);
      pStore?.setItem?.(LAST_WORK_TAB_KEY, clean);
    }
  } catch (_) {}
}

export function readStoredActiveTab(plugins, storage = globalThis.sessionStorage) {
  try { return findPluginByToken(plugins, storage?.getItem(ACTIVE_TAB_KEY))?.id || null; } catch (_) { return null; }
}

export function readLastWorkTab(plugins, storage = globalThis.sessionStorage, persistent) {
  const pStore = persistent !== undefined ? persistent : (storage === globalThis.sessionStorage ? globalThis.localStorage : null);
  try {
    const raw = storage?.getItem(LAST_WORK_TAB_KEY) || pStore?.getItem?.(LAST_WORK_TAB_KEY) || null;
    return findPluginByToken(plugins, raw)?.id || null;
  } catch (_) {
    return null;
  }
}

export function buildTabHash(plugin, plugins, pathname = '/') {
  if (!plugin) return '';
  const defaultId = plugins?.[0]?.id || 'roster-hub';
  const isRootPath = pathname === '/' || pathname === '/index.html' || /^\/vi\/?(?:index\.html)?$/.test(pathname);
  if (plugin.id === defaultId && isRootPath) return '';
  return `#${plugin.hash || plugin.id}`;
}

export function syncTabHistory(plugin, plugins, opts = {}) {
  const win = 'win' in opts ? opts.win : globalThis.window;
  if (!plugin || !win?.history || !win?.location) return;
  const loc = win.location;
  const pathname = String(loc.pathname || '/');
  if (/^\/en(?:\/|$)/.test(pathname)) return;
  const isDeepViSlug = /^\/vi\/[^/]+\/?(?:index\.html)?$/i.test(pathname);
  const stripSlug = isDeepViSlug && !opts.replace;
  const nextPath = stripSlug ? '/' : pathname;
  const nextHash = stripSlug ? `#${plugin.hash || plugin.id}` : buildTabHash(plugin, plugins, nextPath);
  const nextUrl = `${nextPath}${loc.search || ''}${nextHash}`;
  const curState = win.history.state && typeof win.history.state === 'object' ? win.history.state : {};
  const sameEntry = curState.eduTabId === plugin.id && String(loc.pathname || '/') === nextPath && String(loc.hash || '') === nextHash;
  const method = opts.replace || sameEntry ? 'replaceState' : 'pushState';
  try { win.history[method]({ ...curState, eduTabId: plugin.id }, '', nextUrl); } catch (_) {}
}

export function resolveTabFromHistoryEvent(plugins, win = globalThis.window) {
  const hashHit = findPluginByToken(plugins, win?.location?.hash);
  if (hashHit) return hashHit.id;
  const stateHit = findPluginByToken(plugins, win?.history?.state?.eduTabId);
  if (stateHit) return stateHit.id;
  return plugins?.[0]?.id || 'roster-hub';
}

export function bindTabHistoryEvents(plugins, getActiveTabId, onTabChange, win = globalThis.window) {
  if (!win?.addEventListener) return () => {};
  const handle = () => {
    if (/^\/en(?:\/|$)/.test(String(win?.location?.pathname || '/'))) {
      if (!win.document || win.document.getElementById?.('edu-plugin-stage')) win?.location?.reload?.();
      return;
    }
    const nextId = resolveTabFromHistoryEvent(plugins, win);
    if (nextId && nextId !== getActiveTabId()) onTabChange(nextId);
  };
  win.addEventListener('popstate', handle);
  win.addEventListener('hashchange', handle);
  return () => {
    win.removeEventListener?.('popstate', handle);
    win.removeEventListener?.('hashchange', handle);
  };
}

export function consumeResumedTab(plugins, storage = globalThis.sessionStorage) {
  try {
    const raw = storage?.getItem(RESUME_TAB_KEY);
    if (!raw) return null;
    storage.removeItem(RESUME_TAB_KEY);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.tabId !== 'string') return null;
    const hit = findPluginByToken(plugins, parsed.tabId);
    if (!hit) return null;
    const params = parsed.params && typeof parsed.params === 'object' && !Array.isArray(parsed.params) ? parsed.params : {};
    return { tabId: hit.id, params };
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
    const mod = await plugin.loadView();
    return env.isStale?.() ? null : mod;
  } catch (err) {
    if (env.isStale?.()) return null;
    if (!memReloadAttempted) {
      memReloadAttempted = true;
      try {
        const lastTs = Number(storage?.getItem(CHUNK_RELOAD_TS_KEY) || 0);
        if (!Number.isFinite(lastTs) || now - lastTs > CHUNK_RELOAD_COOLDOWN_MS) {
          const payload = JSON.stringify({ tabId: plugin.id, params: pendingParams || {} });
          storage?.setItem(CHUNK_RELOAD_TS_KEY, String(now));
          persistActiveTab(plugin.id, storage);
          if (typeof sessionStorage !== 'undefined' && storage === sessionStorage) sessionStorage.setItem(RESUME_TAB_KEY, payload);
          else storage?.setItem(RESUME_TAB_KEY, payload);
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
  window.addEventListener('load', () => {
    setTimeout(() => { navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {}); }, 1200);
  });
}

export function registerWebMcpSummaryTool(getActiveClass) {
  if (typeof navigator === 'undefined' || !navigator.modelContext?.registerTool) return;
  try {
    navigator.modelContext.registerTool({
      name: 'get_active_classroom_summary',
      description: 'Return active local homeroom classroom name and student count on MinhTiLab Edu.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        const c = getActiveClass();
        return { className: c.className, schoolName: c.schoolName, studentCount: c.students.length };
      },
    });
  } catch (_) {}
}

export function resolveInitialRouteBridge(root, plugins, onLaunchApp, env = {}) {
  const doc = 'doc' in env ? env.doc : (typeof document !== 'undefined' ? document : null);
  const loc = 'loc' in env ? env.loc : (typeof location !== 'undefined' ? location : null);
  const hist = 'hist' in env ? env.hist : (typeof history !== 'undefined' ? history : null);
  const storage = 'storage' in env ? env.storage : globalThis.sessionStorage;
  const persistent = 'persistent' in env ? env.persistent : undefined;
  const defaultId = plugins?.[0]?.id || 'roster-hub';
  const article = root?.querySelector?.('article') || null;
  const attrPlugin = findPluginByToken(plugins, article?.getAttribute?.('data-plugin-id') || '');
  const pathname = String(loc?.pathname || '/');
  const isEnRoute = /^\/en(?:\/|$)/.test(pathname);

  if (isEnRoute && article && root) {
    if (doc?.documentElement) doc.documentElement.lang = 'en';
    const rawVi = doc?.querySelector?.('link[rel="alternate"][hreflang="vi"]')?.getAttribute('href') || '/';
    let viPath = '/';
    try { viPath = new URL(rawVi, loc?.origin || 'https://edu.minhtilab.com').pathname || '/'; } catch (_) {}
    const isEnHome = /^\/en\/?(?:index\.html)?$/.test(pathname);
    const storedActive = readStoredActiveTab(plugins, storage);
    const lastWork = readLastWorkTab(plugins, storage, persistent);
    const launchId = attrPlugin?.id || (storedActive && storedActive !== 'settings' ? storedActive : lastWork || storedActive) || defaultId;
    const launchPlugin = findPluginByToken(plugins, launchId) || plugins?.[0];
    const viReturnHref = attrPlugin ? viPath : `${viPath}${buildTabHash(launchPlugin, plugins, viPath)}`;
    const mainEl = root.querySelector('main.edu-main') || root;
    mainEl.classList.add('edu-en-shell');

    const hdr = doc.createElement('header');
    hdr.className = 'edu-topbar';
    hdr.innerHTML = `<div class="u-grow"><div class="edu-topbar-title">MinhTiLab Edu — Local-First Classroom Hub</div><div class="edu-topbar-sub">English Architecture & Zero-Upload Privacy Specification (0% student PII uploaded by default)</div></div><div class="u-flex-wrap">${!isEnHome ? `<a class="zaui-btn zaui-btn-sm" href="/en/">All Modules</a>` : ''}<a class="zaui-btn zaui-btn-sm" id="btn-vi-return-link" href="${escHtml(viReturnHref)}">Bản Tiếng Việt</a><button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-launch-vi-studio">${svgIcon('sparkles', 14)} Open Interactive Studio (VI)</button></div>`;
    mainEl.prepend(hdr);

    hdr.querySelector('#btn-launch-vi-studio')?.addEventListener('click', () => {
      if (doc?.documentElement) doc.documentElement.lang = 'vi';
      const studioUrl = `/${buildTabHash(launchPlugin, plugins, '/')}`;
      persistActiveTab(launchId, storage, persistent);
      try { hist?.pushState?.({ eduTabId: launchId }, '', studioUrl); } catch (_) {}
      onLaunchApp(launchId);
    });
    return { holdEnglishDoc: true, initialTabId: launchId };
  }

  if (doc?.documentElement) doc.documentElement.lang = 'vi';
  const resolvedId = findPluginByToken(plugins, loc?.hash)?.id || findPluginByToken(plugins, hist?.state?.eduTabId)?.id || attrPlugin?.id || defaultId;
  return { holdEnglishDoc: false, initialTabId: resolvedId };
}
