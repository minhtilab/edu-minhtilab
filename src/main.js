// MinhTiLab Edu Shell v7.2.0 — Zero-CLS Persistent Shell, Single-Bar Coalesced Toast/Undo & renderSeq Guard
import { bindTabHistoryEvents, consumeResumedTab, findPluginByToken, loadPluginViewSafely, persistActiveTab, registerSafeServiceWorker, registerWebMcpSummaryTool, resolveInitialRouteBridge, syncTabHistory } from './core/geo-bridge.js';
import { svgIcon } from './core/icons.js';
import { listenForCrossTabWipe } from './core/local-wipe.js';
import { getRegisteredPlugins } from './core/registry.js';
import { consumeFreshUndo, dismissUndo, getActiveClass, getActiveExtraClass, getUndoId, getUndoInfo, initRosterDb, performUndo, subscribeRoster } from './core/roster-db.js';
import { escHtml, isZaloWebView } from './core/safe-dom.js';

const plugins = getRegisteredPlugins();
let activeTabId = plugins[0]?.id || 'roster-hub';
let pendingParams = {};
let toastTimer = null, undoTimer = null, renderedUndoId = 0, hideZaloWarn = false, activeUnmount = null, renderSeq = 0;

const root = document.getElementById('edu-app');
if (root && typeof location !== 'undefined' && !/^\/en(?:\/|$)/.test(location.pathname || '/')) {
  root.querySelector('article')?.classList.add('u-hidden');
}

function scheduleUndoAutoHide() {
  clearTimeout(undoTimer);
  undoTimer = setTimeout(() => { dismissUndo(); renderUndoBanner(); }, 6500);
}

function showToast(msg) {
  const isFreshUndo = consumeFreshUndo();
  const undoBar = getUndoInfo() ? document.querySelector('.edu-undo-bar') : null;
  const undoBarMsg = document.getElementById('edu-undo-msg');
  let el = document.getElementById('edu-toast');
  if (undoBar && undoBarMsg) {
    el?.classList.add('u-hidden');
    clearTimeout(toastTimer);
    if (isFreshUndo) {
      undoBar.classList.remove('has-notice');
      undoBarMsg.textContent = msg;
      scheduleUndoAutoHide();
    } else {
      const baseUndo = getUndoInfo();
      undoBar.classList.add('has-notice');
      undoBarMsg.textContent = msg;
      toastTimer = setTimeout(() => {
        if (getUndoInfo() === baseUndo && document.getElementById('edu-undo-msg')) {
          undoBar.classList.remove('has-notice');
          document.getElementById('edu-undo-msg').textContent = baseUndo;
        }
      }, 2800);
    }
    return;
  }
  if (!el) {
    el = document.createElement('div');
    el.id = 'edu-toast'; el.className = 'edu-toast';
    el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.style.removeProperty('bottom');
  el.textContent = msg; el.classList.remove('u-hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.classList.add('u-hidden'); }, 3200);
}

async function navigateTab(tabId, params = {}, opts = {}) {
  const target = findPluginByToken(plugins, tabId) || plugins[0];
  if (target.id !== activeTabId) {
    clearTimeout(toastTimer);
    document.getElementById('edu-toast')?.classList.add('u-hidden');
    if (getUndoInfo()) { clearTimeout(undoTimer); dismissUndo(); }
  }
  activeTabId = target.id;
  pendingParams = params;
  persistActiveTab(activeTabId);
  if (!opts.fromHistory) syncTabHistory(target, plugins, { replace: Boolean(opts.replaceHistory) });
  await renderShell();
}

function renderUndoBanner() {
  const host = document.getElementById('edu-undo-slot');
  if (!host) return;
  const undoId = getUndoId(), undoMsg = getUndoInfo();
  if (!undoMsg) { renderedUndoId = 0; clearTimeout(undoTimer); host.innerHTML = ''; document.getElementById('edu-toast')?.style.removeProperty('bottom'); return; }
  if (renderedUndoId === undoId && host.querySelector('#edu-undo-msg')) return;
  renderedUndoId = undoId;
  clearTimeout(toastTimer);
  document.getElementById('edu-toast')?.classList.add('u-hidden');
  host.innerHTML = `<div class="edu-undo-bar" role="status" aria-live="polite"><span id="edu-undo-msg">${escHtml(undoMsg)}</span><div class="edu-undo-actions"><button type="button" class="zaui-btn zaui-btn-sm" id="btn-do-undo">${svgIcon('undo', 14)} Hoàn tác</button><button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" id="btn-hide-undo" aria-label="Đóng thông báo hoàn tác">${svgIcon('close', 15)}</button></div></div>`;
  scheduleUndoAutoHide();
  host.querySelector('#btn-do-undo').addEventListener('click', () => {
    if (performUndo()) { renderUndoBanner(); showToast('Đã hoàn tác thao tác vừa rồi!'); renderShell(); }
  });
  host.querySelector('#btn-hide-undo').addEventListener('click', () => { dismissUndo(); renderUndoBanner(); });
}

function getHeaderTitle() {
  if (activeTabId === 'extra-class') {
    const ext = getActiveExtraClass();
    return { main: `${ext.groupName} • ${ext.scheduleNote}`, sub: `${ext.teacherName} — Lớp Học Thêm Riêng (${ext.students.length} HS)` };
  }
  const cls = getActiveClass(), cur = plugins.find((p) => p.id === activeTabId) || plugins[0];
  return { main: `${cls.className} • ${cls.schoolName}`, sub: `${cls.teacherName} — ${cur.navLabel.vi}` };
}

function updateTopStatus(saveText = 'Đã tự lưu') {
  const hdr = getHeaderTitle(), cNow = getActiveClass();
  const scEl = document.getElementById('edu-side-cls'), snEl = document.getElementById('edu-side-cnt'), ssEl = document.getElementById('edu-side-sch');
  const titleEl = document.getElementById('edu-top-cls'), subEl = document.getElementById('edu-top-sub'), pillEl = document.getElementById('edu-save-pill');
  if (scEl) scEl.textContent = cNow.className;
  if (snEl) snEl.textContent = `${cNow.students.length} bé`;
  if (ssEl) ssEl.textContent = cNow.schoolName;
  if (titleEl) titleEl.textContent = hdr.main;
  if (subEl) subEl.textContent = hdr.sub;
  if (pillEl) pillEl.innerHTML = `${svgIcon('check', 13)} ${escHtml(saveText)}`;
  renderUndoBanner();
}

function ensureShellDom() {
  if (document.getElementById('edu-plugin-stage')) return;
  const cls = getActiveClass(), hdr = getHeaderTitle();
  const schoolPlugins = plugins.filter((p) => !p.isSettings && !p.isExtraClass);
  const extraPlugin = plugins.find((p) => p.isExtraClass), settingsPlugin = plugins.find((p) => p.isSettings);

  root.innerHTML = `
    <div class="edu-shell">
      <aside class="edu-sidebar" aria-label="Menu chức năng">
        <div class="bw-sidebar-brand"><span class="bw-brand-mark">${svgIcon('book', 20)}</span><div><div class="bw-brand-title">Sổ Cô Giáo</div><div class="bw-brand-domain">edu.minhtilab.com</div></div></div>
        <button type="button" class="bw-sidebar-class-pill" data-nav-pill="settings" title="Đổi lớp chính trên trường">
          <div class="u-flex-between"><strong id="edu-side-cls">${escHtml(cls.className)}</strong><span id="edu-side-cnt" class="bw-sidebar-count">${cls.students.length} bé</span></div>
          <div id="edu-side-sch" class="bw-sidebar-school">${escHtml(cls.schoolName)}</div>
        </button>
        <nav class="u-grow">
          <div class="bw-nav-section-lbl">LỚP CHÍNH TRÊN TRƯỜNG</div>
          ${schoolPlugins.map((p) => `<button type="button" class="bw-nav-btn" data-nav-tab="${escHtml(p.id)}">${svgIcon(p.icon, 18)}<span>${escHtml(p.navLabel.vi)}</span></button>`).join('')}
          ${extraPlugin ? `<div class="bw-nav-divider"><div class="bw-nav-section-lbl">CHỨC NĂNG RIÊNG</div><button type="button" class="bw-nav-btn" data-nav-tab="${escHtml(extraPlugin.id)}">${svgIcon(extraPlugin.icon, 18)}<span>${escHtml(extraPlugin.navLabel.vi)}</span></button></div>` : ''}
        </nav>
        ${settingsPlugin ? `<div class="bw-nav-divider"><button type="button" class="bw-nav-btn" data-nav-tab="${escHtml(settingsPlugin.id)}">${svgIcon(settingsPlugin.icon, 18)}<span>${escHtml(settingsPlugin.navLabel.vi)}</span></button></div>` : ''}
      </aside>
      <main class="edu-main">
        <div id="edu-zalo-tip-slot"></div>
        <header class="edu-topbar">
          <div class="u-grow">
            <h1 id="edu-top-cls" class="edu-topbar-title">${escHtml(hdr.main)}</h1>
            <div class="edu-topbar-meta"><div id="edu-top-sub" class="edu-topbar-sub">${escHtml(hdr.sub)}</div><span id="edu-save-pill" class="edu-autosave-pill" role="status" aria-live="polite">${svgIcon('check', 13)} Đã tự lưu</span></div>
          </div>
          <div class="edu-topbar-actions">
            ${extraPlugin ? `<button type="button" class="zaui-btn zaui-btn-sm u-mobile-only" data-nav-tab="extra-class">${svgIcon('graduation', 15)} Học thêm</button>` : ''}
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-soft" id="btn-top-feedback">${svgIcon('chat', 15)} Góp ý</button>
            <button type="button" class="zaui-btn zaui-btn-sm u-mobile-only" data-nav-tab="settings">${svgIcon('settings', 15)} Cài đặt</button>
          </div>
        </header>
        <div id="edu-undo-slot"></div>
        <div id="edu-plugin-stage"></div>
      </main>
    </div>
    <nav class="edu-bottom-nav" aria-label="Điều hướng di động">
      ${schoolPlugins.map((p) => `<button type="button" class="edu-tab-btn" data-nav-tab="${escHtml(p.id)}">${svgIcon(p.icon, 18)}<span>${escHtml(p.mobileLabel || p.navLabel.vi)}</span></button>`).join('')}
    </nav>`;

  root.querySelector('[data-nav-pill]')?.addEventListener('click', () => navigateTab('settings'));
  root.querySelectorAll('[data-nav-tab]').forEach((btn) => btn.addEventListener('click', () => navigateTab(btn.dataset.navTab)));
  root.querySelector('#btn-top-feedback')?.addEventListener('click', () => navigateTab('settings', { focusFeedback: true }));
}

function syncShellNavState(currentId) {
  const zaloSlot = document.getElementById('edu-zalo-tip-slot');
  if (zaloSlot) {
    zaloSlot.innerHTML = !hideZaloWarn && isZaloWebView()
      ? `<div class="edu-callout edu-callout-amber u-flex-between u-mb-12"><span><b>Lưu ý an toàn sổ lớp:</b> Cô đang mở trong Zalo. Hãy bấm <b>⋯ góc phải trên → Mở bằng Safari / Chrome</b> để lưu sổ bền vững nhé!</span><button type="button" class="zaui-btn zaui-btn-sm" id="btn-close-zalo-tip">Đã hiểu</button></div>` : '';
    zaloSlot.querySelector('#btn-close-zalo-tip')?.addEventListener('click', () => { hideZaloWarn = true; syncShellNavState(activeTabId); });
  }
  root.querySelectorAll('[data-nav-tab]').forEach((btn) => {
    const isAct = btn.dataset.navTab === currentId;
    btn.classList.toggle(btn.classList.contains('u-mobile-only') ? 'zaui-btn-primary' : 'is-active', isAct);
    if (isAct) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
  });
  updateTopStatus();
}

async function renderShell() {
  const seq = ++renderSeq;
  if (typeof activeUnmount === 'function') { try { activeUnmount(); } catch (_) {} activeUnmount = null; }
  if (typeof document !== 'undefined' && document.documentElement) document.documentElement.lang = 'vi';
  const currentPlugin = plugins.find((p) => p.id === activeTabId) || plugins[0];
  if (typeof document !== 'undefined') document.title = `${currentPlugin.navLabel.vi} — Sổ Cô Giáo | MinhTiLab Edu`;
  ensureShellDom();
  syncShellNavState(currentPlugin.id);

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
  try { activeUnmount = mod.mount(stage, { navigateTab, showToast, routeParams: routeSnapshot }) || null; }
  catch (err) { console.error('[edu] plugin mount error:', err); }
}

subscribeRoster((_, savedLabel) => updateTopStatus(savedLabel || 'Đã tự lưu'));
registerWebMcpSummaryTool(getActiveClass);
registerSafeServiceWorker();
listenForCrossTabWipe();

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
