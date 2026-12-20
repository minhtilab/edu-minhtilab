// v7.4.1 Regression Suite (Part 1) — CWE-390 Strict Clear Return, CWE-404 IDB Lifecycle & CWE-362 ZIP + Chrome AI Abort Races
import assert from 'node:assert/strict';
import { polishHomeworkLinesViaChromeAi, polishTeacherCommentViaChromeAi, probeChromeLocalAiStatus } from '../src/core/chrome-local-ai.js';
import { initRosterDb, mutateRoster } from '../src/core/roster-db.js';
import { clearAllWorkPhotos, getPhotoTrashDebugState, idbDeleteWorkPhoto, idbGetWorkPhoto, idbPutWorkPhoto } from '../src/core/roster-photo-idb.js';
import { mount as mountStudentCards } from '../src/plugins/04-student-cards/view.js';
import { installFakePhotoIdb } from './fake-photo-idb.mjs';

function withWindow(fakeWin, fn) {
  const hadW = 'window' in globalThis, prevW = globalThis.window, hadD = 'document' in globalThis, prevD = globalThis.document;
  globalThis.window = fakeWin;
  if (fakeWin.document) globalThis.document = fakeWin.document;
  return Promise.resolve().then(fn).finally(() => {
    if (hadW) globalThis.window = prevW; else delete globalThis.window;
    if (hadD) globalThis.document = prevD; else delete globalThis.document;
  });
}

// 1. [CWE-390] clearAllWorkPhotos returns false on open error / blocked / tx abort, never pollutes trash on abort, and resolves true ONLY after tx.oncomplete
{
  await withWindow({ indexedDB: { open() { const q = {}; setTimeout(() => q.onerror?.(), 0); return q; } } }, async () => {
    assert.equal(await clearAllWorkPhotos({ recoverable: false }), false, 'CWE-390: open error must return false');
  });
  await withWindow({ indexedDB: { open() { const q = {}; setTimeout(() => q.onblocked?.(), 0); return q; } } }, async () => {
    assert.equal(await clearAllWorkPhotos({ recoverable: false }), false, 'CWE-390: blocked open must return false');
  });
  const mkPhotoWin = (onFinishTx) => ({ indexedDB: { open() {
    const q = {};
    setTimeout(() => {
      let tx, fired = false;
      const fire = () => { if (!fired) { fired = true; setTimeout(() => onFinishTx(tx), 5); } };
      q.result = {
        objectStoreNames: { contains: () => true }, onversionchange: null, close() {},
        transaction: () => (tx = { objectStore: () => ({
          get: () => { const r = { result: { dataUrl: 'data:image/jpeg;base64,AA==' } }; setTimeout(() => r.onsuccess?.(), 0); return r; },
          getAllKeys: () => { const r = { result: ['cls_2a3::s1'] }; setTimeout(() => { r.onsuccess?.(); fire(); }, 0); return r; },
          delete: () => { fire(); return {}; },
        }) }),
      };
      q.onsuccess?.();
    }, 0);
    return q;
  } } });
  await withWindow(mkPhotoWin((tx) => tx.onabort?.()), async () => {
    assert.equal(await clearAllWorkPhotos({ recoverable: true }), false, 'CWE-390: aborted tx must return false');
    assert.equal(await idbDeleteWorkPhoto('cls_2a3::s1', { recoverable: true }), false);
    assert.equal(getPhotoTrashDebugState().size, 0, 'CWE-390: aborted delete tx must not stage items into purgedTrash');
  });
  let committed = false;
  await withWindow(mkPhotoWin((tx) => { committed = true; tx.oncomplete?.(); }), async () => {
    assert.equal(await clearAllWorkPhotos({ recoverable: false }), true);
    assert.equal(committed, true, 'CWE-390: must resolve only after tx.oncomplete');
  });
}

// 2. [CWE-404] All EduMinhTiLabDB & EduMinhTiLabPhotosDB connections attach onversionchange and close after every tx
{
  const handles = [], uninstall = installFakePhotoIdb(handles);
  try {
    await initRosterDb();
    mutateRoster((st) => { st.classes[0].teacherName = 'Cô Linh'; });
    await new Promise((r) => setTimeout(r, 120));
    await idbPutWorkPhoto('cls_2a3::s1', { dataUrl: 'data:image/jpeg;base64,AA==' });
    await idbGetWorkPhoto('cls_2a3::s1');
  } finally { uninstall(); }
  assert.ok(handles.some((h) => h.name === 'EduMinhTiLabDB') && handles.some((h) => h.name === 'EduMinhTiLabPhotosDB'));
  for (const h of handles) {
    assert.equal(typeof h.onversionchange, 'function', `CWE-404: ${h.name} missing onversionchange`);
    assert.equal(h.closed, true, `CWE-404: ${h.name} leaked open handle`);
    h.closed = false; h.onversionchange(); assert.equal(h.closed, true);
  }
}

// 3. [CWE-362] Cancel Run #1 + Immediate Restart Run #2 .ZIP Export MUST NOT wipe Run #2 progress state or re-enable export button early
{
  const blobResolvers = [], fakePng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1]), noopGrad = { addColorStop() {} };
  const mockCtx = new Proxy({ measureText: (t) => ({ width: String(t).length * 14 }), createLinearGradient: () => noopGrad }, {
    get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; },
  });
  class MiniEl {
    constructor(tag = 'div') {
      this.tagName = tag.toUpperCase(); this.isConnected = true; this.disabled = false; this.dataset = {};
      this._html = ''; this._ev = new Map(); this._nodes = new Map(); this.classList = { toggle() {}, add() {}, remove() {} };
    }
    set innerHTML(html) {
      this._html = String(html || ''); this._nodes.clear();
      const re = /<([a-z0-9-]+)([^>]*?)\bid="([^"]+)"([^>]*)>/gi;
      let m;
      while ((m = re.exec(this._html))) {
        const el = new MiniEl(m[1]); el.disabled = /\bdisabled\b/i.test(`${m[2]} ${m[4]}`); this._nodes.set(`#${m[3]}`, el);
      }
      const cv = this._nodes.get('#st-canvas');
      if (cv) { cv.width = 1440; cv.height = 1100; cv.clientWidth = 360; cv.getContext = () => mockCtx; }
    }
    get innerHTML() { return this._html; }
    contains() { return false; }
    addEventListener(ev, fn) { this._ev.set(ev, fn); }
    click() { return this._ev.get('click')?.({ currentTarget: this, preventDefault() {} }); }
    querySelector(sel) { return this._nodes.get(sel) || null; }
    querySelectorAll() { return []; }
  }
  const container = new MiniEl('div');
  const fakeDoc = {
    activeElement: null, querySelector: () => null,
    createElement: (tag) => (tag === 'canvas' ? { width: 1440, height: 1100, getContext: () => mockCtx, toBlob: (cb) => blobResolvers.push(() => cb({ size: 9, arrayBuffer: async () => fakePng.buffer })) } : new MiniEl(tag)),
  };
  await withWindow({ document: fakeDoc, addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout }, async () => {
    const unmount = mountStudentCards(container, { showToast() {}, routeParams: { subMode: 'weekly' } });
    try {
      const run1 = container.querySelector('#st-export-zip-btn').click();
      await new Promise((r) => setTimeout(r, 15));
      container.querySelector('#st-zip-cancel-btn').click();
      const run2 = container.querySelector('#st-export-zip-btn').click();
      await new Promise((r) => setTimeout(r, 15));
      blobResolvers.shift()();
      await run1;
      assert.ok(container.querySelector('#st-zip-progress-box'), 'CWE-362: stale Run #1 finally must not clear Run #2 progress');
      assert.equal(container.querySelector('#st-export-zip-btn')?.disabled, true);
      container.querySelector('#st-zip-cancel-btn')?.click();
      while (blobResolvers.length) blobResolvers.shift()();
      await run2;
    } finally { unmount?.(); }
  });
}

// 4. [CWE-362] Chrome AI AbortSignal propagation across probe microtask AND mid-create resolution (02-daily-card & 04-student-cards)
{
  const prevNavDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const prevLm = globalThis.LanguageModel;
  let createCalls = 0, promptCalls = 0, createDelayMs = 0;
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/148.0.0.0', maxTouchPoints: 0 },
  });
  globalThis.LanguageModel = {
    availability: async () => 'available',
    create: () => {
      createCalls++;
      return new Promise((resolve) => setTimeout(() => resolve({
        prompt: async () => { promptCalls++; return JSON.stringify({ lines: ['Bài tập Toán trang 28.'], comment: 'Con chăm ngoan, học bài rất tích cực.' }); },
        destroy() {},
      }), createDelayMs));
    },
  };
  try {
    await probeChromeLocalAiStatus(globalThis.navigator, true);
    // (a) Immediate synchronous abort during memoized probe yield in polishHomeworkLinesViaChromeAi
    const ac1 = new AbortController();
    const p1 = polishHomeworkLinesViaChromeAi(['Làm Toán trang 28'], null, ac1.signal);
    ac1.abort();
    const r1 = await p1;
    assert.equal(r1.ok, false);
    assert.equal(r1.reason, 'ABORTED', 'CWE-362: abort during probeChromeLocalAiStatus must short-circuit homework AI');
    assert.equal(createCalls, 0, 'CWE-362: aborted homework AI must never call LanguageModel.create');

    // (b) Abort mid-create right before session resolves in both polishTeacherCommentViaChromeAi & polishHomeworkLinesViaChromeAi
    createDelayMs = 25;
    const ac2 = new AbortController(), ac3 = new AbortController();
    const p2 = polishTeacherCommentViaChromeAi({ level: 'tieuhoc', studentName: 'Bé Khôi', draftComment: 'Ngoan', externalSignal: ac2.signal });
    const p3 = polishHomeworkLinesViaChromeAi(['Làm Toán trang 28'], null, ac3.signal);
    setTimeout(() => { ac2.abort(); ac3.abort(); }, 10);
    const [r2, r3] = await Promise.all([p2, p3]);
    assert.equal(r2.reason, 'ABORTED');
    assert.equal(r3.reason, 'ABORTED');
    assert.equal(promptCalls, 0, 'CWE-362: mid-create abort must never call session.prompt on a destroyed session');

    // (c) Internal caWithTimeout when externalSignal is NOT aborted must NOT return 'ABORTED' (so UI unlocks & falls back offline)
    const realSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = (fn, ms, ...args) => realSetTimeout(fn, ms >= 10_000 ? 12 : ms, ...args);
    try {
      globalThis.LanguageModel = { availability: async () => 'available', create: async () => ({ prompt: () => new Promise(() => {}), destroy() {} }) };
      await probeChromeLocalAiStatus(globalThis.navigator, true);
      const extA = new AbortController(), extB = new AbortController();
      const [tA, tB] = await Promise.all([
        polishTeacherCommentViaChromeAi({ level: 'tieuhoc', studentName: 'Bé An', draftComment: 'Ngoan', externalSignal: extA.signal }),
        polishHomeworkLinesViaChromeAi(['Làm Toán trang 28'], null, extB.signal),
      ]);
      assert.equal(extA.signal.aborted || extB.signal.aborted, false);
      assert.notEqual(tA.reason, 'ABORTED', 'CWE-755: internal prompt timeout must not masquerade as user ABORTED');
      assert.notEqual(tB.reason, 'ABORTED', 'CWE-755: internal homework timeout must not masquerade as user ABORTED');
    } finally { globalThis.setTimeout = realSetTimeout; }
  } finally {
    if (prevNavDesc) Object.defineProperty(globalThis, 'navigator', prevNavDesc); else delete globalThis.navigator;
    if (prevLm !== undefined) globalThis.LanguageModel = prevLm; else delete globalThis.LanguageModel;
    await probeChromeLocalAiStatus(globalThis.navigator, true).catch(() => {});
  }
}

await import('./test-v741-wipe.mjs');
console.log('ALL V7.4.1 CONCURRENCY & IDB LIFECYCLE HARDENING (CWE-212, CWE-362, CWE-390, CWE-404) TESTS PASSED!');
