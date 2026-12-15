// Bilingual SSG Hydration Bridge v7.1.2 — Preserves WCAG 3.1.1 <html lang="en"> on /en/* Routes & Deep-Links /vi/* Plugin Slugs
import { svgIcon } from './icons.js';
import { escHtml } from './safe-dom.js';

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
