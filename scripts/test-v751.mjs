// v7.5.1 Regression Suite — Desktop Sticky Praise Preview, Compact Mobile Toast/Undo, 2x2 TV & 6-Reason Grids, Tight Landscape Polaroid, WCAG >=3:1 Borders & HSTS
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Worker } from 'node:worker_threads';
import { drawKawaiiPhotoPanel, hasValidPhotoInset } from '../src/core/card-photo-frame.js';
import { ensureChibiImagesLoaded, getChibiTheme } from '../src/core/chibi-assets.js';
import { renderKawaiiCard } from '../src/core/chibi-renderer.js';
import { renderTvTopChromeHtml } from '../src/plugins/03-classroom-tv/tv-games.js';
import { renderStudentEditorFieldsHtml } from '../src/plugins/04-student-cards/editor-pane.js';
import { renderTechFaqSectionHtml } from '../src/plugins/07-settings/tech-faq.js';
import workerApp, { handleFeedbackRequest, handleSmartOcrRequest } from '../src/worker/index.mjs';

function relLuminance(hex) {
  const clean = String(hex).trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = Number.parseInt(full, 16);
  const [r, g, b] = [(num >> 16) & 255, (num >> 8) & 255, num & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const l1 = relLuminance(hexA), l2 = relLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// 1. [Item 5 — HSTS & SW v7.5.1] public/_headers & Worker responses enforce Strict-Transport-Security while keeping /sw.js no-cache & CSP intact
{
  const headersTxt = fs.readFileSync('public/_headers', 'utf8');
  assert.match(headersTxt, /\/sw\.js\s+Cache-Control:\s*no-cache,\s*no-store,\s*must-revalidate/);
  assert.ok(headersTxt.includes('Strict-Transport-Security: max-age=31536000; includeSubDomains'), 'public/_headers must include HSTS');
  assert.ok(headersTxt.includes('https://static.cloudflareinsights.com') && headersTxt.includes('https://cloudflareinsights.com'));
  assert.equal(headersTxt.includes('tessdata.projectnaptha.com'), false);

  const expectedHsts = 'max-age=31536000; includeSubDomains';
  const r403 = await handleFeedbackRequest(new Request('https://edu.minhtilab.com/api/feedback', { method: 'POST', body: '{}' }), {});
  const rOpt = await handleFeedbackRequest(new Request('https://edu.minhtilab.com/api/feedback', { method: 'OPTIONS', headers: { Origin: 'https://edu.minhtilab.com' } }), {});
  const rOcr = await handleSmartOcrRequest(new Request('https://edu.minhtilab.com/api/smart-ocr', { method: 'POST', headers: { Origin: 'https://edu.minhtilab.com' }, body: '{}' }), {});
  const r404 = await workerApp.fetch(new Request('https://edu.minhtilab.com/missing-route'), {});
  for (const [lbl, res] of [['feedback 403', r403], ['feedback OPTIONS', rOpt], ['smart-ocr', rOcr], ['worker 404', r404]]) {
    assert.equal(res.headers.get('Strict-Transport-Security'), expectedHsts, `Worker ${lbl} missing HSTS header`);
  }
  assert.ok(fs.readFileSync('public/sw.js', 'utf8').includes("CACHE_NAME = 'edu-minhtilab-v7.5.1'"));
}

// 2. [Items 1..3 + Checker HIGH-01, MEDIUM-01..03, LOW-02] Sticky Preview, Compact Undo/Toast, 2x2 TV, All 8 Modals [×], AI/ZIP Abort Guards & Inline Icons
{
  const bwCss = fs.readFileSync('src/styles/brightwheel-components.css', 'utf8');
  const modalsCss = fs.readFileSync('src/styles/print-and-modals.css', 'utf8');
  const cardsView = fs.readFileSync('src/plugins/04-student-cards/view.js', 'utf8');
  const batchZipJs = fs.readFileSync('src/plugins/04-student-cards/batch-zip.js', 'utf8');
  const dailyView = fs.readFileSync('src/plugins/02-daily-card/view.js', 'utf8');
  const dailyIngest = fs.readFileSync('src/plugins/02-daily-card/ingest-enetviet.js', 'utf8');
  const rosterModals = fs.readFileSync('src/plugins/01-roster-hub/modals.js', 'utf8');
  const stagingModal = fs.readFileSync('src/core/staging-modal-ui.js', 'utf8');
  const extraCards = fs.readFileSync('src/plugins/06-extra-class/extra-cards.js', 'utf8');
  const mainJs = fs.readFileSync('src/main.js', 'utf8');
  const starJs = fs.readFileSync('src/plugins/01-roster-hub/star-rewards.js', 'utf8');

  assert.ok(cardsView.includes('edu-sticky-pane'));
  assert.match(bwCss, /@media\s*\(min-width:\s*1120px\)[\s\S]*?\.edu-sticky-pane\s*\{[^}]*position:\s*sticky;[^}]*top:\s*16px;[^}]*max-height:\s*calc\(100svh\s*-\s*32px\);[^}]*overflow-y:\s*auto;/);
  assert.match(modalsCss, /\.edu-toast\s*\{[^}]*border-radius:\s*12px;[^}]*pointer-events:\s*none;/);
  assert.equal(/\.edu-toast\s*\{[^}]*100vw/.test(modalsCss), false);
  assert.match(modalsCss, /\.edu-undo-bar\s*\{[^}]*border-radius:\s*12px;[^}]*flex-wrap:\s*nowrap;/);
  assert.ok(modalsCss.includes('.edu-undo-actions') && mainJs.includes('class="edu-undo-actions"'));

  // [HIGH-01] All 4 previously regressed modals must have icon [×] close button inside .zaui-card-title without multi-button header cramping
  assert.match(rosterModals, /<div class="zaui-card-title">\s*<span>[\s\S]*?<\/span>\s*<button[^>]*zaui-btn-icon[^>]*data-close-modal="1"[\s\S]*?<\/div>/);
  assert.equal((stagingModal.match(/zaui-btn-icon[^>]*id="sm-close"/g) || []).length, 2, 'Both Smart Import steps must use [×] icon close button');
  assert.equal(/<div class="zaui-card-title">[\s\S]*?sm-sheet-sel[\s\S]*?<\/div>/.test(stagingModal.split('${safePreview')[0]), false, 'Staging Step 2 must not cram sheet selector into .zaui-card-title');
  assert.equal((extraCards.match(/<div class="zaui-card-title">[\s\S]*?zaui-btn-icon[^>]*data-close-modal="1"/g) || []).length, 2, 'Both Extra-Class modals must use [×] icon close button');

  // [MEDIUM-01 & LOW-02] 02-daily-card AI session AbortSignal + 04-student-cards batch-zip stale finally render guard
  assert.ok(dailyView.includes('activeAiAbort') && dailyIngest.includes('aiSession') && /polishHomeworkLinesViaChromeAi\([\s\S]*?,\s*sig\)/.test(dailyIngest), '02-daily-card must wire AbortSignal into polishHomeworkLinesViaChromeAi');
  assert.ok(batchZipJs.includes('if (zipController.finish(signal) && container.isConnected) render();'), 'batch-zip finally must not call render() for an already-cancelled session');

  // [MEDIUM-02 & MEDIUM-03] TV top bar safe natural wrap (never forces nowrap overflow at 1380px) & Settings FAQ inline laptop icon
  const tvTopHtml = renderTvTopChromeHtml({ tvMode: 'stars', presentCount: 34, totalCount: 36, soundMuted: false, teams: [12, 15, 11, 14] });
  assert.ok(tvTopHtml.includes('edu-tv-top-bar') && tvTopHtml.includes('edu-tv-mode-nav') && tvTopHtml.includes('class="edu-tv-top-actions"'));
  assert.equal(/\.edu-tv-top-bar\s*\{[^}]*nowrap/.test(bwCss), false, '.edu-tv-top-bar must keep natural wrap so 1380px-1424px never overlaps');
  assert.match(bwCss, /@media\s*\(min-width:\s*1360px\)\s*\{[\s\S]*?\.edu-tv-mode-nav\s*>\s*\.zaui-seg-pill\s*\{[^}]*font-size:\s*12px;/);
  const faqHtml = renderTechFaqSectionHtml();
  assert.ok(faqHtml.includes('class="edu-icon-heading"') && !faqHtml.includes('<b class="u-flex-wrap">'), 'Tech FAQ laptop heading must use .edu-icon-heading');

  const editorHtml = renderStudentEditorFieldsHtml({ level: 'tieuhoc', grade: 2 }, { name: 'Nguyễn Minh Khôi', levelCode: 'T', stars: 5, starReasons: ['Phát biểu giỏi'] }, 'weekly', { includeStarReasons: true });
  assert.ok(editorHtml.includes('edu-reason-grid') && starJs.includes('edu-reason-grid'));
}

// 3. [Item 4 + Checker LOW-03 — Tight Aspect-Ratio Fit & Finite/Positive Bounds for "★ GÓC TỰ HÀO CỦA CON" Polaroid on 1440px Color Cards]
{
  assert.equal(hasValidPhotoInset({ img: { naturalWidth: Infinity, naturalHeight: 500 } }), false, 'Infinity image dimensions must be rejected');
  assert.equal(hasValidPhotoInset({ img: { naturalWidth: -400, naturalHeight: 300 } }), false, 'Negative image dimensions must be rejected');
  assert.equal(hasValidPhotoInset({ img: { naturalWidth: 680, naturalHeight: 0 } }), false, 'Zero naturalHeight must be rejected');
  assert.equal(hasValidPhotoInset({ img: { naturalWidth: 680, naturalHeight: Infinity } }), false, 'Infinity naturalHeight must be rejected');

  const noopGrad = { addColorStop() {} };
  const drawnImages = [];
  const trackCtx = new Proxy({
    measureText: (t) => ({ width: String(t).length * 20 }),
    createLinearGradient: () => noopGrad,
    drawImage: (_im, dx, dy, dw, dh) => drawnImages.push({ dx, dy, dw, dh }),
  }, {
    get: (t, k) => (k in t ? t[k] : () => {}),
    set: (t, k, v) => { t[k] = v; return true; },
  });

  const land169 = drawKawaiiPhotoPanel(trackCtx, 952, 378, 458, 680, {
    width: 680, height: 382, caption: 'Vở Toán sạch đẹp', img: { naturalWidth: 680, naturalHeight: 382 },
  }, getChibiTheme('pink_aodai'));
  assert.ok(land169 && land169.panelH < 450);
  assert.equal(land169.matH - land169.fit.dh, 20);
  assert.ok(land169.panelY >= 378 && land169.panelY + land169.panelH <= 378 + 680);

  // Corrupted negative/Infinity photoInset.width must fall back cleanly to img.naturalWidth without NaN or 1:1 distortion
  const negMeta = drawKawaiiPhotoPanel(trackCtx, 960, 378, 446, 660, {
    width: -680, height: Infinity, caption: 'Bài kiểm tra 10 điểm', img: { naturalWidth: 680, naturalHeight: 510 },
  }, getChibiTheme('red_scarf'));
  assert.ok(negMeta && Number.isFinite(negMeta.fit.dx) && Number.isFinite(negMeta.fit.dw) && negMeta.fit.dw > negMeta.fit.dh);
  assert.equal(negMeta.matH - negMeta.fit.dh, 20);

  const port34 = drawKawaiiPhotoPanel(trackCtx, 960, 378, 446, 640, {
    width: 510, height: 680, caption: 'Trang viết chữ đẹp', img: { naturalWidth: 510, naturalHeight: 680 },
  }, getChibiTheme('red_scarf'));
  assert.ok(port34.panelH <= 640 && port34.matH - port34.fit.dh === 20);

  globalThis.__CHIBI_NODE_IMAGES = { pioneersImg: { naturalWidth: 2480, naturalHeight: 1260 } };
  await ensureChibiImagesLoaded();
  try {
    for (const th of ['red_scarf', 'bear_bunny']) {
      drawnImages.length = 0;
      const cv = { width: 0, height: 0, getContext: () => trackCtx };
      renderKawaiiCard(cv, {
        chibiTheme: th, studentBanner: 'Nguyễn Minh Khôi — Lớp 2A3',
        lines: ['Toán: 10 • Tiếng Việt: 10', 'Phẩm chất chăm chỉ, chữ viết nắn nót', 'Cô khen con hoàn thành xuất sắc bài tập tuần này!'],
        photoInset: { width: 680, height: 420, caption: 'Vở ô ly sạch đẹp', img: { naturalWidth: 680, naturalHeight: 420 } },
      });
      assert.equal(cv.width, 1440);
      assert.ok(drawnImages.some((d) => d.dw >= 360 && d.dh >= 220 && d.dh < 270));
    }
  } finally {
    delete globalThis.__CHIBI_NODE_IMAGES;
    await ensureChibiImagesLoaded();
  }
}

// 4. [Item 5 + Checker LOW-01 — WCAG 1.4.11 >= 3.0:1 Across All Callouts (incl. Dark & Nested inside Rose), Absent Tiles & STT Badges]
{
  const utilCss = fs.readFileSync('src/styles/studio-utilities.css', 'utf8');
  const bwCss = fs.readFileSync('src/styles/brightwheel-components.css', 'utf8');
  assert.ok(utilCss.includes('.edu-callout-dark { background: #242f86; border-color: #828ca8;') && utilCss.includes('border: 1.5px solid #64748b;'));
  assert.equal(/\.bw-stt-badge\s*\{[^}]*var\(--border-line\)/.test(bwCss), false);

  for (const [name, borderHex, innerBg, outerBg] of [
    ['.edu-callout neutral on white', '#64748b', '#f1f4fb', '#ffffff'],
    ['.edu-callout neutral nested inside .edu-callout-rose', '#64748b', '#f1f4fb', '#ffe4ee'],
    ['.edu-callout-dark on white', '#828ca8', '#242f86', '#ffffff'],
    ['.bw-stt-badge / .edu-stat-pill neutral', '#7b88a1', '#f1f4fb', '#ffffff'],
    ['.bw-stt-badge on even row #fafbff / selected #eef1ff', '#7b88a1', '#f1f4fb', '#eef1ff'],
    ['.edu-callout-info / .is-blue', '#4c5bd4', '#eef1ff', '#ffffff'],
    ['.edu-callout-amber / .bw-compact-tile.is-absent on group col', '#b45309', '#fffbeb', '#f1f4fb'],
    ['.edu-callout-emerald / .is-emerald', '#0f766e', '#dcfce7', '#ffffff'],
    ['.edu-callout-rose / .is-rose', '#be123c', '#ffe4ee', '#ffffff'],
  ]) {
    const rIn = contrastRatio(borderHex, innerBg), rOut = contrastRatio(borderHex, outerBg);
    assert.ok(rIn >= 3.0 && rOut >= 3.0, `WCAG 1.4.11 FAIL on ${name}: inner=${rIn.toFixed(2)}:1, outer=${rOut.toFixed(2)}:1`);
  }
}

// 5. [Round-2 Checker CRITICAL & HIGH — Real Populated Photo IDB Purge + Tight Byte-Quota Storage Pulse + Ordering Before Reload Signal]
{
  const wRes = await new Promise((resolve, reject) => {
    const wk = new Worker(`
      import { parentPort } from 'node:worker_threads';
      import { installFakePhotoIdb } from './scripts/fake-photo-idb.mjs';
      import { idbCountWorkPhotosStrict, idbPutWorkPhoto } from './src/core/roster-photo-idb.js';
      import { WIPE_PULSE_KEY, wipeAllLocalClassData } from './src/core/local-wipe.js';
      installFakePhotoIdb();
      await idbPutWorkPhoto('cls_2a3::s1', { dataUrl: 'data:image/jpeg;base64,AA==' });
      await idbPutWorkPhoto('cls_2a3::s2', { dataUrl: 'data:image/jpeg;base64,BB==' });
      const beforeCnt = await idbCountWorkPhotosStrict();
      const events = [], store = new Map([['big_key', 'X'.repeat(80)], ['tiny_tail', '1']]);
      const quotaBytes = 86;
      const bytesUsed = () => [...store].reduce((n, [k, v]) => n + k.length + v.length, 0);
      globalThis.window.localStorage = {
        get length() { return store.size; },
        key: (i) => [...store.keys()][i] ?? null,
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => {
          const prev = store.get(k) || '';
          if (bytesUsed() - prev.length + k.length + String(v).length > quotaBytes) throw new Error('QuotaExceededError');
          store.set(k, String(v));
          if (k === WIPE_PULSE_KEY) events.push('pulse');
        },
        removeItem: (k) => { store.delete(k); },
        clear: () => { store.clear(); events.push('ls-clear'); },
      };
      globalThis.window.sessionStorage = { clear() {} };
      const origOpen = globalThis.window.indexedDB.open.bind(globalThis.window.indexedDB);
      globalThis.window.indexedDB.open = (name, ver) => { events.push('idb:' + name); return origOpen(name, ver); };
      const ok = await wipeAllLocalClassData(globalThis.window);
      const afterCnt = await idbCountWorkPhotosStrict();
      parentPort.postMessage({ beforeCnt, ok, afterCnt, events });
    `, { eval: true, type: 'module' });
    wk.once('message', (m) => { wk.terminate(); resolve(m); });
    wk.once('error', (e) => { wk.terminate(); reject(e); });
  });
  assert.equal(wRes.beforeCnt, 2);
  assert.equal(wRes.ok, true, 'wipeAllLocalClassData must purge populated work_photos store even after freezing new photo writes');
  assert.equal(wRes.afterCnt, 0, 'All student work photos in IndexedDB must be 0 after wipe');
  assert.equal(wRes.events[0], 'pulse', 'Tight byte-quota storage freeze pulse must fire BEFORE any IDB open');
  assert.equal(wRes.events[wRes.events.length - 2], 'ls-clear', 'localStorage.clear() reload signal must fire AFTER all IDB deletions & photo count verification');
}

console.log('ALL V7.5.1 STICKY DESKTOP PREVIEW + COMPACT MOBILE UNDO/TOAST + 2X2 TV/REASON GRIDS + TIGHT POLAROID + WCAG >=3:1 + HSTS TESTS PASSED!');
