// v7.5.0 Regression Suite — Red-Scarf Pioneers & Pointing-Teacher Checklist Cards + v7.4.1 Concurrency/IDB/Mobile Hardening
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CHIBI_THEME_LIST, CHIBI_THEMES, ensureChibiImagesLoaded } from '../src/core/chibi-assets.js';
import { renderKawaiiCard, tokenizeHighlightedLine } from '../src/core/chibi-renderer.js';
import { detectStickerKind, detectWeekendStickerKind, PIONEER_SPRITE_RECTS } from '../src/core/chibi-stickers.js';
import { renderWeekendKawaiiCard } from '../src/core/chibi-weekend.js';
import { listenForCrossTabWipe, WIPE_PULSE_KEY, wipeAllLocalClassData } from '../src/core/local-wipe.js';
import { migrateRosterState } from '../src/core/roster-db.js';
import { clearAllWorkPhotos } from '../src/core/roster-photo-idb.js';
import { createInitialSeedState } from '../src/core/seed-data.js';
import { syncClassLevelDefaults } from '../src/plugins/07-settings/actions.js';

// 1. pioneers-hd.webp Atlas Integrity, SW Warm Cache Placement & 12 Non-Overlapping Bounds
{
  const atlasBuf = fs.readFileSync('public/chibi/pioneers-hd.webp');
  assert.equal(atlasBuf.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(atlasBuf.subarray(8, 12).toString('ascii'), 'WEBP');
  assert.ok(atlasBuf.byteLength > 200_000 && atlasBuf.byteLength < 900_000);
  const rects = Object.entries(PIONEER_SPRITE_RECTS);
  assert.equal(rects.length, 12);
  for (let i = 0; i < rects.length; i++) {
    const [k1, [x1, y1, w1, h1]] = rects[i];
    assert.ok(x1 >= 0 && y1 >= 0 && x1 + w1 <= 2480 && y1 + h1 <= 1260, `Sprite ${k1} out of 2480x1260 atlas`);
    for (let j = i + 1; j < rects.length; j++) {
      const [k2, [x2, y2, w2, h2]] = rects[j];
      const overlap = x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
      assert.equal(overlap, false, `Atlas overlap between ${k1} and ${k2}`);
    }
  }
  const sw = fs.readFileSync('public/sw.js', 'utf8');
  const precacheBlock = sw.split('const WARM_CHIBI_URLS')[0];
  assert.equal(precacheBlock.includes('pioneers-hd.webp'), false, 'Heavy Chibi WebP must stay out of install PRECACHE_URLS');
  assert.equal(sw.includes("'/chibi/pioneers-hd.webp'"), true, 'pioneers-hd.webp must be warmed in activate WARM_CHIBI_URLS');
}

// 2. Theme Registry, Sanitizer Allowlist & Primary <-> Preschool Level Theme Sync
{
  assert.equal(CHIBI_THEME_LIST.length, 5);
  assert.equal(Boolean(CHIBI_THEMES.red_scarf), true);
  const seed = migrateRosterState(createInitialSeedState(new Date('2026-12-17T08:00:00Z')));
  const cls = seed.classes[0];
  assert.equal(cls.chibiTheme, 'red_scarf');
  assert.equal(cls.weekendTheme, 'teacher_checklist');

  syncClassLevelDefaults(cls, 'mamnon');
  assert.equal(cls.level, 'mamnon');
  assert.equal(cls.chibiTheme, 'bear_bunny', 'Preschool mode must auto-switch red_scarf to bear_bunny');
  assert.equal(cls.weekendTheme, '', 'Preschool mode must clear primary-only teacher_checklist default');

  assert.equal(detectStickerKind('Hoàn thành vở Tập viết ( tuần 15 )'), 'writing');
  assert.equal(detectStickerKind('Hoàn thành phiếu bài tập tăng cường môn Tiếng Việt'), 'exam');
  assert.equal(detectWeekendStickerKind('Hoàn thành phiếu bài tập cuối tuần.'), 'clipboard');
  const hiToks = tokenizeHighlightedLine('1. Hoàn thành VBT Toán ( Bài 30, tiết 1 + 2 )');
  assert.ok(hiToks.some((t) => t.hi && t.text === 'Toán'), 'Subject name must highlight crimson');
  assert.ok(hiToks.filter((t) => t.text.includes('30')).every((t) => !t.hi), 'Parenthesized lesson span must stay deep navy');
}

// 3. Both New 1440px Kawaii Chibi Renderers (red_scarf Daily/Praise/Photo/QR & teacher_checklist Weekend)
{
  const texts = [], sprites = [];
  const noopGrad = { addColorStop() {} };
  globalThis.__CHIBI_NODE_IMAGES = { pioneersImg: { naturalWidth: 2480, naturalHeight: 1260 } };
  await ensureChibiImagesLoaded();
  try {
    const mockCtx = new Proxy({
      measureText: (t) => ({ width: String(t).length * 22 }),
      createLinearGradient: () => noopGrad,
      fillText: (txt) => texts.push(String(txt)),
      drawImage: (_img, sx, sy, sw, sh) => sprites.push([sx, sy, sw, sh]),
    }, {
      get(t, k) { return k in t ? t[k] : () => {}; },
      set(t, k, v) { t[k] = v; return true; },
    });

    const dailyCv = { width: 0, height: 0, getContext: () => mockCtx };
    renderKawaiiCard(dailyCv, {
      chibiTheme: 'red_scarf', signBadge: 'Dặn dò', ribbonDate: 'Thứ Năm, ngày 17/12/2026', teacherShort: 'Cô Hương',
      wishText: 'Các con cố gắng hoàn thành đầy đủ nhé!',
      lines: [
        'Hoàn thành VBT Toán ( Bài 30, tiết 1 + 2 )',
        'Hoàn thành VBT Tiếng Việt ( hết bài 4, trang 85 )',
        'Hoàn thành vở Tập viết ( tuần 15 )',
        'Hoàn thành phiếu bài tập tăng cường môn Tiếng Việt',
      ],
    });
    assert.equal(dailyCv.width, 1440);
    assert.ok(dailyCv.height >= 1400 && dailyCv.height <= 2200);
    assert.ok(texts.includes('Thứ Năm') && texts.includes('ngày 17/12/2026'), 'Wooden board must split Thứ / ngày lines cleanly');
    assert.ok(sprites.length >= 7, 'Must draw teacher_hold, sticky_note, 4 subject stickers, and 2 pioneer desk pairs');

    texts.length = 0; sprites.length = 0;
    const wkFull = { width: 0, height: 0, getContext: () => mockCtx };
    const wkNoPrep = { width: 0, height: 0, getContext: () => mockCtx };
    renderWeekendKawaiiCard(wkFull, {
      weekendTheme: 'teacher_checklist', signTop: 'Dặn dò', signBottom: 'Cuối tuần',
      lines: ['Hoàn thành VBT Toán ( Bài 31, tiết 1 )', 'Hoàn thành VBT Tiếng Việt ( hết trang 86 )', 'Hoàn thành phiếu bài tập cuối tuần.'],
      prepTitle: 'Chuẩn bị bài mới:', prepLines: ['Đọc và trả lời câu hỏi bài “Cánh cửa nhớ bà” ( SGK TV, trang 123 - 124 )'],
      wishText: 'Chúc các con học tốt!',
    });
    renderWeekendKawaiiCard(wkNoPrep, {
      weekendTheme: 'teacher_checklist', signTop: 'Dặn dò', signBottom: 'Cuối tuần',
      lines: ['Hoàn thành VBT Toán ( Bài 31, tiết 1 )', 'Hoàn thành VBT Tiếng Việt ( hết trang 86 )', 'Hoàn thành phiếu bài tập cuối tuần.'],
      prepLines: [],
    });
    assert.equal(wkFull.width, 1440);
    assert.ok(texts.includes('1') && texts.includes('2') && texts.includes('3') && texts.includes('4'), 'Checklist must render 1..4 badges');
    assert.ok(texts.includes('Các con hãy nhớ thực hiện nhé!') && texts.includes('Chuẩn bị bài mới:'));
    assert.ok(wkFull.height - wkNoPrep.height >= 240, 'Empty prepLines must omit row 4 and shrink card snugly');
  } finally {
    delete globalThis.__CHIBI_NODE_IMAGES;
    await ensureChibiImagesLoaded();
  }
}

// 4. v7.4.1 Audit Hardening Verifications (Safari Pre-Wipe Storage Pulse, clearAllWorkPhotos False Fallback & Mobile CSS Rules)
{
  // Unavailability of IndexedDB in Node returns fallback false (never a false positive true)
  assert.equal(await clearAllWorkPhotos({ recoverable: false }), false);

  let tabBReloaded = false;
  const storageHandlers = [];
  const fakeTabB = {
    addEventListener: (ev, fn) => { if (ev === 'storage') storageHandlers.push(fn); },
    location: { reload: () => { tabBReloaded = true; } },
  };
  listenForCrossTabWipe(fakeTabB);

  const pulseOrder = [];
  const fakeStore = new Map([['edu_minhtilab_roster_v3', '{"schemaVersion":5}']]);
  const fakeTabA = {
    localStorage: {
      getItem: (k) => fakeStore.get(k) ?? null,
      setItem: (k, v) => {
        fakeStore.set(k, String(v));
        if (k === WIPE_PULSE_KEY) {
          pulseOrder.push('pulse');
          for (const h of storageHandlers) h({ key: WIPE_PULSE_KEY });
        }
      },
      clear: () => {
        fakeStore.clear();
        pulseOrder.push('clear');
        for (const h of storageHandlers) h({ key: null });
      },
    },
    sessionStorage: { clear: () => {} },
  };
  const wipeOk = await wipeAllLocalClassData(fakeTabA);
  assert.equal(wipeOk, true);
  assert.deepEqual(pulseOrder, ['pulse', 'clear'], 'Safari storage freeze pulse must fire BEFORE IDB delete & localStorage.clear');
  await new Promise((r) => setTimeout(r, 180));
  assert.equal(tabBReloaded, true, 'Peer Safari tab must reload cleanly after storage clear');

  const modalsCss = fs.readFileSync('src/styles/print-and-modals.css', 'utf8');
  const bwCss = fs.readFileSync('src/styles/brightwheel-components.css', 'utf8');
  const utilCss = fs.readFileSync('src/styles/studio-utilities.css', 'utf8');
  assert.ok(modalsCss.includes('.edu-modal-box > .zaui-card-title { flex-wrap: nowrap;') && modalsCss.includes('border-radius: 14px;'));
  assert.ok(bwCss.includes('.zaui-btn-danger:disabled') && utilCss.includes('.edu-icon-heading'));
}
console.log('ALL V7.5.0 KAWAII CHIBI RED-SCARF PIONEERS + CHECKLIST WEEKEND + V7.4.1 HARDENING TESTS PASSED!');
