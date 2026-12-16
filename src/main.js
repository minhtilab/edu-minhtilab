// MinhTiLab Edu Shell v7.1.8 — URL #hash + sessionStorage + Back/F5 History Sync, renderSeq Race Guard & Clean Topbar
import { bindTabHistoryEvents, consumeResumedTab, findPluginByToken, loadPluginViewSafely, persistActiveTab, registerSafeServiceWorker, registerWebMcpSummaryTool, resolveInitialRouteBridge, syncTabHistory } from './core/geo-bridge.js';
import { svgIcon } from './core/icons.js';
import { getRegisteredPlugins } from './core/registry.js';
import { dismissUndo, getActiveClass, getActiveExtraClass, getUndoInfo, initRosterDb, performUndo, subscribeRoster } from './core/roster-db.js';
import { escHtml, isZaloWebView } from './core/safe-dom.js';

const plugins = getRegisteredPlugins();
let activeTabId = plugins[0]?.id || 'roster-hub';
let pendingParams = {};
let toastTimer = null;
let hideZaloWarn = false;
let activeUnmount = null;
let renderSeq = 0;

const root = document.getElementById('edu-app');

function showToast(msg) {
  let el = document.getElementById('edu-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'edu-toast'; el.className = 'edu-toast';
    el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = msg; el.classList.remove('u-hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.classList.add('u-hidden'); }, 3200);
}

async function navigateTab(tabId, params = {}, opts = {}) {
  const target = findPluginByToken(plugins, tabId) || plugins[0];
  activeTabId = target.id;
  pendingParams = params;
  persistActiveTab(activeTabId);
  if (!opts.fromHistory) syncTabHistory(target, plugins, { replace: Boolean(opts.replaceHistory) });
  await renderShell();
}

function renderUndoBanner() {
  const host = document.getElementById('edu-undo-slot');
  if (!host) return;
  const undoMsg = getUndoInfo();
  if (!undoMsg) { host.innerHTML = ''; return; }
  host.innerHTML = `
    <div class="edu-undo-bar" role="status" aria-live="polite">
      <span>${escHtml(undoMsg)}</span>
      <div class="u-flex-wrap">
        <button type="button" class="zaui-btn zaui-btn-sm" id="btn-do-undo">${svgIcon('undo', 14)} Hoàn tác</button>
        <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" id="btn-hide-undo" aria-label="Đóng thông báo hoàn tác">${svgIcon('close', 15)}</button>
      </div>
    </div>`;
  host.querySelector('#btn-do-undo').addEventListener('click', () => { if (performUndo()) renderShell(); });
  host.querySelector('#btn-hide-undo').addEventListener('click', () => { dismissUndo(); renderUndoBanner(); });
}

function getHeaderTitle() {
  if (activeTabId === 'extra-class') {
    const ext = getActiveExtraClass();
    return { main: `${ext.groupName} • ${ext.scheduleNote}`, sub: `${ext.teacherName} — Lớp Học Thêm Riêng (${ext.students.length} HS)` };
  }
  const cls = getActiveClass();
  const cur = plugins.find((p) => p.id === activeTabId) || plugins[0];
  return { main: `${cls.className} • ${cls.schoolName}`, sub: `${cls.teacherName} — ${cur.navLabel.vi}` };
}

function updateTopStatus(saveText = 'Đã tự lưu') {
  const hdr = getHeaderTitle();
  const titleEl = document.getElementById('edu-top-cls');
  const subEl = document.getElementById('edu-top-sub');
  const pillEl = document.getElementById('edu-save-pill');
  const cNow = getActiveClass(), scEl = document.getElementById('edu-side-cls'), snEl = document.getElementById('edu-side-cnt');
  if (scEl) scEl.textContent = cNow.className;
  if (snEl) snEl.textContent = `${cNow.students.length} bé`;
  if (titleEl) titleEl.textContent = hdr.main;
  if (subEl) subEl.textContent = hdr.sub;
  if (pillEl) pillEl.innerHTML = `${svgIcon('check', 13)} ${escHtml(saveText)}`;
  renderUndoBanner();
}

async function renderShell() {
  const seq = ++renderSeq;
  if (typeof activeUnmount === 'function') { try { activeUnmount(); } catch (_) {} activeUnmount = null; }
  if (typeof document !== 'undefined' && document.documentElement) document.documentElement.lang = 'vi';
  const cls = getActiveClass();
  const currentPlugin = plugins.find((p) => p.id === activeTabId) || plugins[0];
  if (typeof document !== 'undefined') document.title = `${currentPlugin.navLabel.vi} — Sổ Cô Giáo | MinhTiLab Edu`;
  const schoolPlugins = plugins.filter((p) => !p.isSettings && !p.isExtraClass);
  const extraPlugin = plugins.find((p) => p.isExtraClass);
  const settingsPlugin = plugins.find((p) => p.isSettings);
  const showZaloTip = !hideZaloWarn && isZaloWebView();
  const hdr = getHeaderTitle();

  root.innerHTML = `
    <div class="edu-shell">
      <aside class="edu-sidebar" aria-label="Menu chức năng">
        <div class="bw-sidebar-brand">
          <span class="bw-brand-mark">${svgIcon('book', 20)}</span>
          <div>
            <div class="bw-brand-title">Sổ Cô Giáo</div>
            <div class="bw-brand-domain">edu.minhtilab.com</div>
          </div>
        </div>

        <button type="button" class="bw-sidebar-class-pill" data-nav-tab="settings" title="Đổi lớp chính trên trường">
          <div class="u-flex-between">
            <strong id="edu-side-cls">${escHtml(cls.className)}</strong>
            <span id="edu-side-cnt" class="bw-sidebar-count">${cls.students.length} bé</span>
          </div>
          <div class="bw-sidebar-school">${escHtml(cls.schoolName)}</div>
        </button>

        <nav class="u-grow">
          <div class="bw-nav-section-lbl">LỚP CHÍNH TRÊN TRƯỜNG</div>
          ${schoolPlugins.map((p) => `
            <button type="button" class="bw-nav-btn ${p.id === currentPlugin.id ? 'is-active' : ''}" ${p.id === currentPlugin.id ? 'aria-current="page"' : ''} data-nav-tab="${escHtml(p.id)}">
              ${svgIcon(p.icon, 18)}
              <span>${escHtml(p.navLabel.vi)}</span>
            </button>`).join('')}

          ${extraPlugin ? `
            <div class="bw-nav-divider">
              <div class="bw-nav-section-lbl">CHỨC NĂNG RIÊNG</div>
              <button type="button" class="bw-nav-btn ${extraPlugin.id === currentPlugin.id ? 'is-active' : ''}" ${extraPlugin.id === currentPlugin.id ? 'aria-current="page"' : ''} data-nav-tab="${escHtml(extraPlugin.id)}">
                ${svgIcon(extraPlugin.icon, 18)}
                <span>${escHtml(extraPlugin.navLabel.vi)}</span>
              </button>
            </div>` : ''}
        </nav>

        ${settingsPlugin ? `
          <div class="bw-nav-divider">
            <button type="button" class="bw-nav-btn ${settingsPlugin.id === currentPlugin.id ? 'is-active' : ''}" ${settingsPlugin.id === currentPlugin.id ? 'aria-current="page"' : ''} data-nav-tab="${escHtml(settingsPlugin.id)}">
              ${svgIcon(settingsPlugin.icon, 18)}
              <span>${escHtml(settingsPlugin.navLabel.vi)}</span>
            </button>
          </div>` : ''}
      </aside>

      <main class="edu-main">
        ${showZaloTip ? `
          <div class="edu-callout edu-callout-amber u-flex-between u-mb-12">
            <span><b>Lưu ý an toàn sổ lớp:</b> Cô đang mở trong Zalo. Hãy bấm <b>⋯ góc phải trên → Mở bằng Safari / Chrome</b> để lưu sổ bền vững nhé!</span>
            <button type="button" class="zaui-btn zaui-btn-sm" id="btn-close-zalo-tip">Đã hiểu</button>
          </div>` : ''}
        <header class="edu-topbar">
          <div class="u-grow">
            <h1 id="edu-top-cls" class="edu-topbar-title">${escHtml(hdr.main)}</h1>
            <div id="edu-top-sub" class="edu-topbar-sub">${escHtml(hdr.sub)}</div>
          </div>
          <div class="u-flex-wrap">
            <span id="edu-save-pill" class="edu-autosave-pill" role="status" aria-live="polite">${svgIcon('check', 13)} Đã tự lưu</span>
            ${extraPlugin && currentPlugin.id !== 'extra-class' ? `<button type="button" class="zaui-btn zaui-btn-sm u-mobile-only" data-nav-tab="extra-class">${svgIcon('graduation', 15)} Học thêm</button>` : ''}
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-soft" id="btn-top-feedback">${svgIcon('chat', 15)} Góp ý</button>
            ${currentPlugin.id !== 'settings' ? `<button type="button" class="zaui-btn zaui-btn-sm u-mobile-only" data-nav-tab="settings">${svgIcon('settings', 15)} Cài đặt</button>` : ''}
          </div>
        </header>

        <div id="edu-undo-slot"></div>
        <div id="edu-plugin-stage"></div>
      </main>
    </div>

    <nav class="edu-bottom-nav" aria-label="Điều hướng di động">
      ${schoolPlugins.map((p) => `
        <button type="button" class="edu-tab-btn ${p.id === currentPlugin.id ? 'is-active' : ''}" ${p.id === currentPlugin.id ? 'aria-current="page"' : ''} data-nav-tab="${escHtml(p.id)}">
          ${svgIcon(p.icon, 18)}
          <span>${escHtml(p.mobileLabel || p.navLabel.vi)}</span>
        </button>`).join('')}
    </nav>`;

  root.querySelector('#btn-close-zalo-tip')?.addEventListener('click', () => { hideZaloWarn = true; renderShell(); });
  root.querySelectorAll('[data-nav-tab]').forEach((btn) => btn.addEventListener('click', () => navigateTab(btn.dataset.navTab)));
  root.querySelector('#btn-top-feedback')?.addEventListener('click', () => navigateTab('settings', { focusFeedback: true }));

  renderUndoBanner();
  const stage = document.getElementById('edu-plugin-stage');
  const routeSnapshot = pendingParams;
  pendingParams = {};
  let mod = null;
  try {
    mod = await loadPluginViewSafely(currentPlugin, routeSnapshot, { isStale: () => seq !== renderSeq });
  } catch (err) {
    if (seq !== renderSeq) return;
    console.error('[edu] chunk load failed:', err);
    showToast('Mạng vừa gián đoạn khi mở mục này, cô chạm lại lần nữa nhé.');
    return;
  }
  if (!mod || seq !== renderSeq || !stage?.isConnected) return;
  try {
    activeUnmount = mod.mount(stage, { navigateTab, showToast, routeParams: routeSnapshot }) || null;
  } catch (err) {
    console.error('[edu] plugin mount error:', err);
  }
}

subscribeRoster((_, savedLabel) => updateTopStatus(savedLabel || 'Đã tự lưu'));
registerWebMcpSummaryTool(getActiveClass);
registerSafeServiceWorker();

initRosterDb().then(() => {
  const bridge = resolveInitialRouteBridge(root, plugins, (tabId) => navigateTab(tabId));
  const resumed = consumeResumedTab(plugins);
  activeTabId = resumed ? resumed.tabId : bridge.initialTabId;
  if (resumed) pendingParams = resumed.params;
  bindTabHistoryEvents(plugins, () => activeTabId, (nextId) => navigateTab(nextId, {}, { fromHistory: true }));
  if (!bridge.holdEnglishDoc) {
    persistActiveTab(activeTabId);
    syncTabHistory(findPluginByToken(plugins, activeTabId) || plugins[0], plugins, { replace: true });
    renderShell();
  }
});
