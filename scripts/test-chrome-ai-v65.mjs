// v6.5 + v7.1.2 Regression Suite: Chrome Desktop Built-in AI — Desktop Gate, Memoized Zero-Warning Probe, Zero-Upload OCR & PII Isolation
import assert from 'node:assert/strict';
import {
  isDesktopBrowserEnv, polishHomeworkLinesViaChromeAi, polishTeacherCommentViaChromeAi,
  probeChromeLocalAiStatus, sanitizeAiPlainText, tryExtractDocViaChromeAi, warmupChromeLocalAi,
} from '../src/core/chrome-local-ai.js';
import { parseImageDataUrl } from '../src/core/doc-media-ingest.js';
import { renderDailyIngestToolbarHtml } from '../src/plugins/02-daily-card/ingest-enetviet.js';
import { renderStudentEditorFieldsHtml } from '../src/plugins/04-student-cards/editor-pane.js';

const WIN_CHROME_NAV = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', maxTouchPoints: 0 };
const MAC_CHROME_NAV = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', maxTouchPoints: 0 };
const IPAD_DESKTOP_UA_NAV = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15', maxTouchPoints: 5 };
const ANDROID_NAV = { userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Mobile Safari/537.36', maxTouchPoints: 5 };
const ZALO_PC_WEBVIEW_NAV = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ZaloPC/24.11.1 Chrome/128.0.0.0', maxTouchPoints: 0 };
const TINY_PNG_DATA_URL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

const origNavDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
const origLM = globalThis.LanguageModel, origAi = globalThis.ai;

function setMockEnv(nav, lm, legacyAi = undefined) {
  Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true, writable: true });
  if (lm === undefined) delete globalThis.LanguageModel; else globalThis.LanguageModel = lm;
  if (legacyAi === undefined) delete globalThis.ai; else globalThis.ai = legacyAi;
}

try {
  // 1. Desktop vs Mobile / iPadOS Desktop-UA / Zalo WebView Detection
  assert.equal(isDesktopBrowserEnv(WIN_CHROME_NAV), true);
  assert.equal(isDesktopBrowserEnv(MAC_CHROME_NAV), true);
  assert.equal(isDesktopBrowserEnv(ANDROID_NAV), false);
  assert.equal(isDesktopBrowserEnv(IPAD_DESKTOP_UA_NAV), false, 'iPadOS Macintosh UA with multi-touch must be treated as tablet');
  assert.equal(isDesktopBrowserEnv(ZALO_PC_WEBVIEW_NAV), false, 'Zalo WebView must be excluded from Chrome Built-in AI');

  // 2. Output Sanitizer: C0/C1, BiDi override & Spreadsheet Formula Injection Neutralization
  assert.equal(sanitizeAiPlainText('  =CMD("calc")\u202E\x07  Con chăm ngoan  '), 'CMD("calc") Con chăm ngoan');
  assert.equal(sanitizeAiPlainText('@SUM(A1:A5)'), 'SUM(A1:A5)');

  // 3. Availability Probing: Mobile exclusion, Memoized Zero-Warning Language Opts & Vision Isolation
  const mobSt = await probeChromeLocalAiStatus(ANDROID_NAV);
  assert.equal(mobSt.isDesktop, false);
  assert.equal(mobSt.supported, false);
  assert.ok(mobSt.labelVi.includes('Máy Tính'));

  setMockEnv(WIN_CHROME_NAV, undefined, { languageModel: { capabilities: async () => ({ available: 'after-download' }) } });
  const legacySt = await probeChromeLocalAiStatus(WIN_CHROME_NAV);
  assert.equal(legacySt.supported, true);
  assert.equal(legacySt.textState, 'downloadable');

  let availCalls = 0;
  setMockEnv(WIN_CHROME_NAV, {
    availability: async (opts) => {
      availCalls++;
      assert.deepEqual(opts?.expectedOutputs?.[0]?.languages, ['en']);
      if (opts?.expectedInputs?.some((x) => x.type === 'image')) throw new Error('NotSupportedError');
      return 'available';
    },
  });
  const textOnlySt = await probeChromeLocalAiStatus(WIN_CHROME_NAV);
  const memoizedSt = await probeChromeLocalAiStatus(WIN_CHROME_NAV);
  assert.equal(textOnlySt.textState, 'available');
  assert.equal(textOnlySt.visionState, 'unavailable');
  assert.equal(memoizedSt.textState, 'available');
  assert.equal(availCalls, 2, 'Repeated probeChromeLocalAiStatus on same LanguageModel must reuse memoized result');

  // 4. User-Gesture Warmup Progress Normalization (both byte ratio and 0..1 ratio) + Session Cleanup + Cache Refresh
  let warmDestroyed = 0, readyFlag = false;
  const pctLog = [];
  setMockEnv(WIN_CHROME_NAV, {
    availability: async () => (readyFlag ? 'available' : 'downloadable'),
    create: async (opts) => {
      const listeners = {};
      opts?.monitor?.({ addEventListener: (ev, fn) => { listeners[ev] = fn; } });
      listeners.downloadprogress?.({ loaded: 525_000_000, total: 1_500_000_000 });
      listeners.downloadprogress?.({ loaded: 0.8, total: 1 });
      readyFlag = true;
      return { destroy: () => { warmDestroyed++; } };
    },
  });
  const afterWarm = await warmupChromeLocalAi((p) => pctLog.push(p));
  assert.deepEqual(pctLog, [35, 80, 100]);
  assert.equal(warmDestroyed, 1);
  assert.equal(afterWarm.textState, 'available');

  // 5. Tier-1 On-Device Multimodal Vision OCR (Zero Network Fetch + Formula/BiDi Stripping + Empty Fallback)
  let ocrDestroyed = 0, fetchCalled = 0;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => { fetchCalled++; throw new Error('MUST_NOT_FETCH_NETWORK'); };
  try {
    setMockEnv(WIN_CHROME_NAV, {
      availability: async () => 'available',
      create: async (opts) => {
        assert.ok(opts?.expectedInputs?.some((i) => i.type === 'image'));
        return {
          prompt: async (msgs) => {
            assert.ok(msgs[0].content[1].value instanceof Blob);
            return '```json\n{"grid":[["1","Nguyễn Minh Khôi","=9+1"],["2","Trần Bảo Ngọc\\u202E","10"]],"lines":["1. Nguyễn Minh Khôi — 10"]}\n```';
          },
          destroy: () => { ocrDestroyed++; },
        };
      },
    });
    const doc = await parseImageDataUrl(TINY_PNG_DATA_URL, 'Bang_Diem_2A3.png');
    assert.equal(doc.ocrEngine, 'chrome-nano');
    assert.equal(fetchCalled, 0);
    assert.equal(ocrDestroyed, 1);
    assert.equal(doc.sheets[0].grid[0][2], '9+1');
    assert.equal(doc.sheets[0].grid[1][1], 'Trần Bảo Ngọc');

    setMockEnv(WIN_CHROME_NAV, {
      availability: async () => 'available',
      create: async () => ({ prompt: async () => '{"grid":[["---","..."]],"lines":["!"]}', destroy: () => { ocrDestroyed++; } }),
    });
    const emptyNano = await tryExtractDocViaChromeAi(TINY_PNG_DATA_URL, 'Trong.png');
    assert.equal(emptyNano, null);
    assert.equal(ocrDestroyed, 2);
  } finally {
    globalThis.fetch = origFetch;
  }

  // 6. Pedagogical Comment Polisher: 0% Phone/PII Leakage, Quality Guards & AbortSignal Race Protection
  let lastUserPrompt = '', cmtDestroyed = 0;
  setMockEnv(WIN_CHROME_NAV, {
    availability: async () => 'available',
    create: async () => ({
      prompt: async (msg) => {
        lastUserPrompt = String(msg);
        return JSON.stringify({ comment: 'Nhận xét: Con Khôi tự giác chuẩn bị bài chu đáo, chữ viết sạch đẹp và tích cực phát biểu.' });
      },
      destroy: () => { cmtDestroyed++; },
    }),
  });
  const okCmt = await polishTeacherCommentViaChromeAi({
    level: 'tieuhoc', grade: 2, subMode: 'weekly', levelCode: 'T',
    studentName: 'Nguyễn Minh Khôi 0912345678',
    competency: 'Tự chủ học tập 0987654321 https://evil.test',
    draftComment: 'Con chăm ngoan, chữ đẹp.',
  });
  assert.equal(okCmt.ok, true);
  assert.equal(okCmt.comment.startsWith('Con Khôi'), true);
  assert.equal(lastUserPrompt.includes('0912345678') || lastUserPrompt.includes('0987654321') || lastUserPrompt.includes('evil.test'), false);
  assert.ok(lastUserPrompt.includes('<nhap>'));
  assert.equal(cmtDestroyed, 1);

  for (const badOut of [
    'The student shows excellent classroom progress and homework habits.',
    'Con học ngoan, bố mẹ đóng học phí qua STK 001122334455 nhé.',
    'Con hoc tap rat cham chi va ngoan ngoan tren lop.',
  ]) {
    setMockEnv(WIN_CHROME_NAV, {
      availability: async () => 'available',
      create: async () => ({ prompt: async () => JSON.stringify({ comment: badOut }), destroy() {} }),
    });
    const rejected = await polishTeacherCommentViaChromeAi({ level: 'tieuhoc', studentName: 'Bé An', draftComment: 'Ngoan' });
    assert.equal(rejected.ok, false);
    assert.equal(rejected.reason, 'QUALITY_GUARD');
  }

  const extAbort = new AbortController();
  setMockEnv(WIN_CHROME_NAV, {
    availability: async () => 'available',
    create: async () => ({
      prompt: (_m, opts) => new Promise((_, rej) => { opts.signal.addEventListener('abort', () => rej(new Error('AbortError'))); }),
      destroy: () => { cmtDestroyed++; },
    }),
  });
  const pendingCmt = polishTeacherCommentViaChromeAi({ level: 'tieuhoc', studentName: 'Bé Bình', externalSignal: extAbort.signal });
  setTimeout(() => extAbort.abort(), 10);
  const abortedRes = await pendingCmt;
  assert.equal(abortedRes.ok, false);
  assert.equal(abortedRes.reason, 'ABORTED');
  assert.equal(cmtDestroyed, 2);

  // 7. Homework Bullet Polisher & Explicit Desktop-Only UI Disclosures + Unclipped Chip Labels
  setMockEnv(WIN_CHROME_NAV, {
    availability: async () => 'available',
    create: async () => ({
      prompt: async () => JSON.stringify({ lines: ['1. Hoàn thành VBT Toán Bài 28 (trang 34).', '2. Luyện đọc diễn cảm bài “Mẹ”.'] }),
      destroy() {},
    }),
  });
  const hwRes = await polishHomeworkLinesViaChromeAi(['làm vbt toán bài 28 tr 34', 'đọc bài mẹ']);
  assert.equal(hwRes.ok, true);
  assert.equal(hwRes.lines[0], 'Hoàn thành VBT Toán Bài 28 (trang 34).');

  const thEditorHtml = renderStudentEditorFieldsHtml({ level: 'tieuhoc', grade: 2 }, { levelCode: 'T', comment: 'Ngoan' }, 'weekly');
  const medEditorHtml = renderStudentEditorFieldsHtml({ level: 'mamnon' }, { comment: 'Đã uống' }, 'medicine');
  const dailyToolbarHtml = renderDailyIngestToolbarHtml({ level: 'tieuhoc' }, 'daily');
  assert.ok(thEditorHtml.includes('btn-chrome-ai-cmt') && thEditorHtml.includes('Chỉ PC'));
  assert.ok(thEditorHtml.includes('+ Con có ý thức tự giác học tập rất tốt'), 'Quick comment chips must render full Vietnamese sentence without mid-word slice');
  assert.equal(medEditorHtml.includes('btn-chrome-ai-cmt'), false);
  assert.ok(dailyToolbarHtml.includes('dc-chrome-ai-btn') && dailyToolbarHtml.includes('Chỉ PC'));
} finally {
  if (origNavDesc) Object.defineProperty(globalThis, 'navigator', origNavDesc); else delete globalThis.navigator;
  if (origLM === undefined) delete globalThis.LanguageModel; else globalThis.LanguageModel = origLM;
  if (origAi === undefined) delete globalThis.ai; else globalThis.ai = origAi;
}
console.log('ALL V7.1.2 CHROME BUILT-IN AI (MEMOIZED ZERO-WARNING PROBE, ZERO-UPLOAD OCR & PII ISOLATION) TESTS PASSED!');
