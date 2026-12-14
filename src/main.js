// MinhTiLab Edu Shell — Smooth Ocean-Blue Sidebar + IndexedDB Boot + Zalo WebView Guard
import { svgIcon } from './core/icons.js';
import { getRegisteredPlugins } from './core/registry.js';
import {
  dismissUndo,
  getActiveClass,
  getUndoInfo,
  initRosterDb,
  performUndo,
  subscribeRoster,
} from './core/roster-db.js';
import { escHtml, isZaloWebView } from './core/safe-dom.js';

const plugins = getRegisteredPlugins();
let activeTabId = plugins[0]?.id || 'roster-hub';
let pendingParams = {};
let toastTimer = null;
let hideZaloWarn = false;

const root = document.getElementById('edu-app');

function showToast(msg) {
  let el = document.getElementById('edu-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'edu-toast';
    el.style.cssText =
      'position:fixed;left:50%;bottom:80px;transform:translateX(-50%);z-index:80;background:#0f172a;color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;font-weight:600;box-shadow:0 8px 24px rgba(15,23,42,0.22);max-width:92vw;text-align:center;';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.display = 'none';
  }, 3000);
}

async function navigateTab(tabId, params = {}) {
  activeTabId = tabId;
  pendingParams = params;
  await renderShell();
}

function renderUndoBanner() {
  const host = document.getElementById('edu-undo-slot');
  if (!host) return;
  const undoMsg = getUndoInfo();
  if (!undoMsg) {
    host.innerHTML = '';
    return;
  }
  host.innerHTML = `
    <div class="edu-undo-bar">
      <span>${escHtml(undoMsg)}</span>
      <div style="display:flex;gap:8px;">
        <button type="button" class="zaui-btn zaui-btn-sm" id="btn-do-undo" style="background:#fff;color:#0f172a;border:0;">
          ${svgIcon('undo', 14)} Hoàn tác
        </button>
        <button type="button" class="zaui-btn zaui-btn-sm" id="btn-hide-undo" style="background:transparent;color:#cbd5e1;border:0;">✕</button>
      </div>
    </div>
  `;
  host.querySelector('#btn-do-undo').addEventListener('click', () => {
    if (performUndo()) renderShell();
  });
  host.querySelector('#btn-hide-undo').addEventListener('click', () => {
    dismissUndo();
    renderUndoBanner();
  });
}

function updateTopStatus(saveText = 'Đã tự lưu') {
  const cls = getActiveClass();
  const titleEl = document.getElementById('edu-top-cls');
  const pillEl = document.getElementById('edu-save-pill');
  if (titleEl && cls) titleEl.textContent = `${cls.className} • ${cls.schoolName}`;
  if (pillEl) pillEl.innerHTML = `${svgIcon('check', 13)} ${escHtml(saveText)}`;
  renderUndoBanner();
}

async function renderShell() {
  const cls = getActiveClass();
  const currentPlugin = plugins.find((p) => p.id === activeTabId) || plugins[0];
  const dailyPlugins = plugins.filter((p) => !p.isSettings);
  const settingsPlugin = plugins.find((p) => p.isSettings);
  const showZaloTip = !hideZaloWarn && isZaloWebView();

  root.innerHTML = `
    <div class="edu-shell">
      <aside class="edu-sidebar" aria-label="Menu chức năng">
        <div class="bw-sidebar-brand">
          <span class="bw-brand-mark">${svgIcon('book', 21)}</span>
          <div>
            <div style="font-weight:700;font-size:17.5px;letter-spacing:-0.01em;color:#ffffff;">Sổ Cô Giáo</div>
            <div style="font-size:12px;color:rgba(219,234,254,0.88);">edu.minhtilab.com</div>
          </div>
        </div>

        <button type="button" class="bw-sidebar-class-pill" data-nav-tab="settings" title="Đổi lớp hoặc sửa thông tin trường">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
            <span style="font-weight:700;font-size:14px;">${escHtml(cls.className)}</span>
            <span style="font-size:11.5px;background:rgba(255,255,255,0.2);padding:2px 8px;border-radius:999px;">${cls.students.length} bé</span>
          </div>
          <div style="font-size:12px;color:rgba(219,234,254,0.9);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            ${escHtml(cls.teacherName)}
          </div>
        </button>

        <nav style="flex:1;">
          ${dailyPlugins
            .map(
              (p) => `
            <button type="button" class="bw-nav-btn ${p.id === currentPlugin.id ? 'is-active' : ''}" data-nav-tab="${escHtml(p.id)}">
              ${svgIcon(p.icon, 19)}
              <span>${escHtml(p.navLabel.vi)}</span>
            </button>`
            )
            .join('')}
        </nav>

        ${
          settingsPlugin
            ? `<div style="border-top:1px solid rgba(255,255,255,0.18);padding-top:12px;margin-top:8px;">
                 <button type="button" class="bw-nav-btn ${settingsPlugin.id === currentPlugin.id ? 'is-active' : ''}" style="margin-bottom:0;" data-nav-tab="${escHtml(settingsPlugin.id)}">
                   ${svgIcon(settingsPlugin.icon, 19)}
                   <span>${escHtml(settingsPlugin.navLabel.vi)}</span>
                 </button>
               </div>`
            : ''
        }
      </aside>

      <main class="edu-main">
        ${
          showZaloTip
            ? `<div style="background:#fffbeb;border:1.5px solid #f59e0b;color:#92400e;border-radius:12px;padding:10px 14px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13.5px;">
                 <span><b>Lưu ý an toàn sổ lớp:</b> Cô đang mở bên trong Zalo (dễ bị Zalo tự xóa bộ nhớ tạm). Hãy bấm <b>⋯ góc phải trên → Mở bằng trình duyệt Safari / Chrome</b> để lưu sổ bền vững nhé!</span>
                 <button type="button" class="zaui-btn zaui-btn-sm" id="btn-close-zalo-tip">Đã hiểu</button>
               </div>`
            : ''
        }
        <header class="edu-topbar">
          <div style="min-width:0;">
            <div id="edu-top-cls" style="font-weight:700;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${escHtml(cls.className)} • ${escHtml(cls.schoolName)}
            </div>
            <div style="font-size:12.5px;color:var(--ink-muted);">${escHtml(cls.teacherName)} — ${escHtml(currentPlugin.navLabel.vi)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
            <span id="edu-save-pill" class="edu-autosave-pill">${svgIcon('check', 13)} Đã tự lưu</span>
            ${
              currentPlugin.id !== 'settings'
                ? `<button type="button" class="zaui-btn zaui-btn-sm" data-nav-tab="settings" title="Cài đặt lớp, VietQR & Sao lưu">
                     ${svgIcon('settings', 15)} Cài đặt
                   </button>`
                : ''
            }
          </div>
        </header>

        <div id="edu-undo-slot"></div>
        <div id="edu-plugin-stage"></div>
      </main>
    </div>

    <nav class="edu-bottom-nav" aria-label="Điều hướng di động">
      ${plugins
        .map(
          (p) => `
        <button type="button" class="edu-tab-btn ${p.id === currentPlugin.id ? 'is-active' : ''}" data-nav-tab="${escHtml(p.id)}">
          ${svgIcon(p.icon, 19)}
          <span>${escHtml(p.navLabel.vi)}</span>
        </button>`
        )
        .join('')}
    </nav>
  `;

  const closeZaloBtn = root.querySelector('#btn-close-zalo-tip');
  if (closeZaloBtn) {
    closeZaloBtn.addEventListener('click', () => {
      hideZaloWarn = true;
      renderShell();
    });
  }

  root.querySelectorAll('[data-nav-tab]').forEach((btn) => {
    btn.addEventListener('click', () => navigateTab(btn.dataset.navTab));
  });

  renderUndoBanner();
  const stage = document.getElementById('edu-plugin-stage');
  const mod = await currentPlugin.loadView();
  mod.mount(stage, { navigateTab, showToast, routeParams: pendingParams });
  pendingParams = {};
}

subscribeRoster((_, savedLabel) => updateTopStatus(savedLabel || 'Đã tự lưu'));

if (typeof navigator !== 'undefined' && navigator.modelContext?.registerTool) {
  try {
    navigator.modelContext.registerTool({
      name: 'get_active_classroom_summary',
      description: 'Return active local classroom name and student count on MinhTiLab Edu.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        const c = getActiveClass();
        return { className: c.className, schoolName: c.schoolName, studentCount: c.students.length };
      },
    });
  } catch (_) {}
}

initRosterDb().then(() => renderShell());
