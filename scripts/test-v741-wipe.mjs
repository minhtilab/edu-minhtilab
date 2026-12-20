// v7.4.1 Regression Suite (Part 2) — CWE-212 Cross-Tab Wipe Freeze, CWE-694 Bundle Compile Gate, B6 Zalo Hold Modal & CWE-755 Warmup Recovery
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { Worker } from 'node:worker_threads';
import { copyOrShareCard } from '../src/core/card-primitives.js';
import { probeChromeLocalAiStatus } from '../src/core/chrome-local-ai.js';
import { mount as mountSettings } from '../src/plugins/07-settings/view.js';

const workerB = new Worker(`
  import { parentPort } from 'node:worker_threads';
  import { listenForCrossTabWipe } from './src/core/local-wipe.js';
  import { mutateRoster } from './src/core/roster-db.js';
  import { idbDeleteWorkPhoto, idbPutWorkPhoto, restorePurgedWorkPhotos } from './src/core/roster-photo-idb.js';
  const evs = new Map(), stats = { local: 0, idb: 0, photoTx: 0 }, resumeQueue = [], inFlightHs = [];
  let probing = false, holdPhotoOpen = false;
  globalThis.window = {
    BroadcastChannel: undefined, location: { reload() { parentPort.postMessage({ type: 'reloaded' }); } },
    addEventListener: (e, fn) => evs.set(e, fn),
    localStorage: { getItem: () => null, setItem() { if (probing) stats.local++; }, removeItem() {}, clear() {} },
    indexedDB: { open(name) {
      const q = {};
      const finishOpen = () => {
        let tx;
        const mk = (v) => { const r = { result: v }; setTimeout(() => { r.onsuccess?.(); tx.oncomplete?.(); }, 0); return r; };
        const h = {
          closed: false, onversionchange: null, objectStoreNames: { contains: () => true }, close() { this.closed = true; },
          transaction: (_st, mode) => {
            if (name === 'EduMinhTiLabPhotosDB' && probing && mode === 'readwrite') stats.photoTx++;
            else if (name !== 'EduMinhTiLabPhotosDB' && probing) stats.idb++;
            return (tx = { objectStore: () => ({ get: () => mk({ dataUrl: 'data:image/jpeg;base64,AA==' }), getAllKeys: () => mk([]), delete: () => mk(undefined), put: () => mk(true) }) });
          },
        };
        if (holdPhotoOpen && name === 'EduMinhTiLabPhotosDB') inFlightHs.push(h);
        q.result = h; q.onsuccess?.();
      };
      if (holdPhotoOpen && name === 'EduMinhTiLabPhotosDB') resumeQueue.push(finishOpen);
      else setTimeout(finishOpen, 0);
      return q;
    } },
  };
  listenForCrossTabWipe(globalThis.window);
  await idbDeleteWorkPhoto('cls_2a3::s1', { recoverable: true });
  holdPhotoOpen = true;
  const inFlightRestore = restorePurgedWorkPhotos([{ id: 'cls_2a3', students: [{ id: 's1' }] }]);
  const inFlightPhotoPut = idbPutWorkPhoto('cls_2a3::s1', { dataUrl: 'data:image/jpeg;base64,AA==' });
  await new Promise((r) => setTimeout(r, 10));
  parentPort.on('message', async (m) => {
    if (m.type === 'storage') evs.get('storage')?.(m);
    else if (m.type === 'probe') {
      probing = true; while (resumeQueue.length) resumeQueue.shift()();
      const [rIn, pIn] = await Promise.all([inFlightRestore, inFlightPhotoPut]);
      mutateRoster((st) => { st.classes[0].className = 'Trễ'; });
      const p = await idbPutWorkPhoto('cls_2a3::s2', { dataUrl: 'data:image/jpeg;base64,AA==' });
      await new Promise((r) => setTimeout(r, 110));
      parentPort.postMessage({ type: 'res', stats, p: Boolean(p || pIn || rIn), inFlightClosed: inFlightHs.length >= 1 && inFlightHs.every((h) => h.closed) });
    }
  });
  parentPort.postMessage({ type: 'ready' });
`, { eval: true, type: 'module' });

await new Promise((res, rej) => {
  const onReady = (m) => { if (m?.type === 'ready') { workerB.off('error', onErr); res(); } };
  const onErr = (e) => { workerB.off('message', onReady); rej(e); };
  workerB.once('message', onReady);
  workerB.once('error', onErr);
});

const workerA = new Worker(`
  import { parentPort } from 'node:worker_threads';
  import { wipeAllLocalClassData } from './src/core/local-wipe.js';
  const ls = new Map([['edu_minhtilab_roster_v2', 'FULL_QUOTA_LEGACY'], ['other_origin_key', 'FULL']]), handles = [];
  let probed = false, quotaLocked = true, earlyClear = false;
  const winA = {
    BroadcastChannel: undefined,
    // Simulate a hanging clipboard permission prompt (never settles on its own!)
    navigator: { clipboard: { writeText: () => new Promise(() => {}) } },
    sessionStorage: { clear() {} },
    localStorage: {
      get length() { return ls.size; },
      key: (i) => [...ls.keys()][i] ?? null,
      getItem: (k) => (ls.has(k) ? ls.get(k) : null),
      setItem: (k, v) => {
        if (quotaLocked && ls.size >= 2 && !ls.has(k)) throw new Error('QuotaExceededError');
        ls.set(k, String(v)); parentPort.postMessage({ type: 'storage', key: k, newValue: String(v) });
      },
      removeItem: (k) => { if (ls.has(k)) { ls.delete(k); if (ls.size < 2) quotaLocked = false; parentPort.postMessage({ type: 'storage', key: k, newValue: null }); } },
      clear: () => {
        if (!probed) earlyClear = true;
        if (ls.size) { ls.clear(); quotaLocked = false; parentPort.postMessage({ type: 'storage', key: null, newValue: null }); }
      },
    },
    indexedDB: { open(name) { const q = {}; setTimeout(async () => {
      if (!probed) { probed = true; await new Promise((r) => { parentPort.once('message', r); parentPort.postMessage({ type: 'askProbe' }); }); }
      const mk = (v) => { const r = { result: v }; setTimeout(() => { r.onsuccess?.(); tx.oncomplete?.(); }, 0); return r; };
      let tx; const h = { name, closed: false, onversionchange: null, objectStoreNames: { contains: () => true }, close() { this.closed = true; }, transaction: () => (tx = { objectStore: () => ({ getAllKeys: () => mk([]), delete: () => mk(undefined), count: () => mk(0) }) }) };
      handles.push(h); q.result = h; q.onsuccess?.();
    }, 0); return q; } },
  };
  globalThis.window = winA;
  parentPort.ref();
  const t0 = Date.now();
  const ok = await Promise.race([
    wipeAllLocalClassData(winA),
    new Promise((r) => setTimeout(() => r('HUNG_ON_CLIPBOARD'), 900)),
  ]);
  parentPort.postMessage({
    type: 'done', ok, earlyClear, elapsed: Date.now() - t0,
    cleanHandles: handles.length >= 3 && handles.every((h) => h.closed && typeof h.onversionchange === 'function'),
  });
  parentPort.unref();
`, { eval: true, type: 'module' });

try {
  let probe = null;
  workerA.on('message', (m) => {
    if (m.type === 'storage') workerB.postMessage(m);
    else if (m.type === 'askProbe') {
      const onRes = (r) => { if (r?.type === 'res') { workerB.off('message', onRes); probe = r; workerA.postMessage({ type: 'ack' }); } };
      workerB.on('message', onRes);
      workerB.postMessage({ type: 'probe' });
    }
  });
  const done = await new Promise((res, rej) => {
    workerA.on('message', (m) => { if (m.type === 'done') res(m); });
    workerA.once('error', rej);
    workerB.once('error', rej);
  });
  assert.equal(done.ok, true, `wipeAllLocalClassData must succeed without hanging on clipboard (got ${done.ok})`);
  assert.equal(done.earlyClear, false, 'localStorage.clear() must not run before IDB deletion');
  assert.equal(done.cleanHandles, true);
  assert.deepEqual(probe.stats, { local: 0, idb: 0, photoTx: 0 }, 'CWE-212: Tab B must freeze BEFORE first IDB delete');
  assert.equal(probe.p, false);
  assert.equal(probe.inFlightClosed, true, 'CWE-404: in-flight openPhotosIdb aborted by freeze must close DB handle');
} finally {
  await Promise.all([workerA.terminate(), workerB.terminate()]);
}

// 5. [CWE-694] scripts/bundle-canvas.mjs generated IIFE must compile cleanly via vm.Script (0 duplicate top-level identifiers)
{
  const bSrc = fs.readFileSync('scripts/bundle-canvas.mjs', 'utf8');
  const coreJs = new Function('fs', 'path', 'vm', bSrc.replace(/^import .*$/gm, '').replace(/fs\.mkdirSync[\s\S]*$/, 'return coreJs;'))(fs, path, vm);
  assert.doesNotThrow(() => new vm.Script(`(() => {\n${coreJs}\n})();`), 'CWE-694: bundle-canvas coreJs must parse without duplicate identifiers');
  assert.ok(bSrc.includes('v7.5.1'), 'bundle-canvas.mjs version stamp must match v7.5.1');
}

// 6. [B6] openZaloHoldSheet in Zalo WebView mounts .edu-modal-box > .zaui-card-title with top-right [×] close button
{
  const prevNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator'), prevWin = globalThis.window, prevDoc = globalThis.document;
  let appendedModal = null;
  try {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Zalo/24.1' } });
    globalThis.document = {
      activeElement: null, body: { appendChild(el) { appendedModal = el; } },
      createElement: () => ({ className: '', innerHTML: '', tabIndex: 0, hasAttribute: () => false, setAttribute() {}, focus() {}, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, remove() {} }),
    };
    globalThis.window = { addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout };
    const msg = await copyOrShareCard({ toBlob: (cb) => cb(new Blob(['png'], { type: 'image/png' })) }, 'Thiep_Khen.png', 'copy');
    assert.ok(msg.includes('Zalo') && appendedModal, 'Zalo WebView must open hold-to-save sheet');
    assert.match(appendedModal.innerHTML, /<div class="edu-modal-box[^"]*">\s*<div class="zaui-card-title">[\s\S]*?zaui-btn-icon[^>]*data-close-sheet="1"[^>]*aria-label="Đóng"/);
  } finally {
    if (prevNav) Object.defineProperty(globalThis, 'navigator', prevNav); else delete globalThis.navigator;
    if (prevWin !== undefined) globalThis.window = prevWin; else delete globalThis.window;
    if (prevDoc !== undefined) globalThis.document = prevDoc; else delete globalThis.document;
  }
}

// 7. [CWE-755] Settings #btn-warmup-chrome-ai restores button label/icon & status text on warmup failure/timeout
{
  const prevNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator'), prevLm = globalThis.LanguageModel, prevWin = globalThis.window;
  const nodes = new Map(), mkNode = (id = '') => {
    const ev = new Map();
    return {
      id, isConnected: true, disabled: false, value: '', textContent: '', _html: '', classList: { add() {}, remove() {}, toggle() {} },
      set innerHTML(v) { this._html = String(v); this.textContent = this._html.replace(/<[^>]+>/g, '').trim(); }, get innerHTML() { return this._html; },
      addEventListener(k, fn) { ev.set(k, fn); }, click() { return ev.get('click')?.(); },
    };
  };
  const root = {
    _html: '', get innerHTML() { return this._html; }, querySelector: (s) => nodes.get(s) || null, querySelectorAll: () => [],
    set innerHTML(v) {
      this._html = String(v); nodes.clear();
      for (const [, id] of this._html.matchAll(/\bid="([^"]+)"/g)) nodes.set(`#${id}`, mkNode(id));
    },
  };
  try {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/148.0.0.0', maxTouchPoints: 0 } });
    globalThis.LanguageModel = { availability: async () => 'downloadable', create: async (opts) => { opts?.monitor?.({ addEventListener: (_e, fn) => fn({ loaded: 42, total: 100 }) }); throw new Error('CA_TIMEOUT'); } };
    globalThis.window = { setTimeout, clearTimeout };
    await probeChromeLocalAiStatus(globalThis.navigator, true);
    mountSettings(root, { showToast() {} });
    await new Promise((r) => setTimeout(r, 10));
    await nodes.get('#btn-warmup-chrome-ai').click();
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(nodes.get('#btn-warmup-chrome-ai').disabled, false);
    assert.ok(!nodes.get('#btn-warmup-chrome-ai').textContent.includes('Đang kiểm tra'), 'CWE-755: warmup button label must not stick on loading text after failure');
    assert.ok(nodes.get('#btn-warmup-chrome-ai').innerHTML.includes('<svg'), 'CWE-755: warmup button sparkles icon must be preserved');
    assert.ok(!nodes.get('#ca-status-text').textContent.includes('đang tải mô hình'), 'CWE-755: status text must reset from downloading progress after failure');
  } finally {
    if (prevNav) Object.defineProperty(globalThis, 'navigator', prevNav); else delete globalThis.navigator;
    if (prevLm !== undefined) globalThis.LanguageModel = prevLm; else delete globalThis.LanguageModel;
    if (prevWin !== undefined) globalThis.window = prevWin; else delete globalThis.window;
    await probeChromeLocalAiStatus(globalThis.navigator, true).catch(() => {});
  }
}
