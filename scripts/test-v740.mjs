// v7.4.0 Regression Suite — Work Photo Inset (0% localStorage + CWE-212 GC), StarReasons (0 Asterisks), Anti-Repeat Mix, CWE-359 Zalo Guard & 36-Card .ZIP
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { hasValidPhotoInset } from '../src/core/card-photo-frame.js';
import { renderStandardCard } from '../src/core/card-renderer.js';
import { tokenizeHighlightedLine } from '../src/core/chibi-renderer.js';
import { composeDistinctClassComments } from '../src/core/comment-composer.js';
import { readZipEntries } from '../src/core/ooxml-zip.js';
import { getUndoInfo, migrateRosterState, mutateRoster } from '../src/core/roster-db.js';
import { clearPurgedWorkPhotoTrash, restorePurgedWorkPhotos } from '../src/core/roster-photo-idb.js';
import { createInitialSeedState } from '../src/core/seed-data.js';
import { applyStagingToClass } from '../src/core/smart-staging.js';
import {
  buildClassCardsZipBytes, buildSafeClassZipFilename, buildSafeStudentZipEntryName, sanitizeZipToken,
} from '../src/plugins/04-student-cards/batch-zip.js';
import { buildStudentCardSpec, formatWeeklyStarHighlight } from '../src/plugins/04-student-cards/card-specs.js';
import {
  clearAllWorkPhotos, getStudentWorkPhoto, hasStudentWorkPhoto, purgeOrphanWorkPhotos,
  removeStudentWorkPhoto, setStudentWorkPhotoData, updateStudentPhotoCaption, validateWorkPhotoFile,
} from '../src/plugins/04-student-cards/photo-store.js';
import {
  buildClipboardGuardSnapshot, buildSafeZaloChatUrl, isDemoSamplePhone, renderZaloDispatchSectionHtml, sanitizeZaloPhoneDigits, studentZaloUrl,
} from '../src/plugins/04-student-cards/zalo-dispatch.js';
import { applyHomeroomBackupPayload } from '../src/plugins/07-settings/actions.js';

const TINY_JPEG_DATA_URL = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';

// 0. Zero Cross-Plugin Imports Across All 7 Plugins
{
  const pluginsRoot = path.resolve('src/plugins');
  for (const dir of fs.readdirSync(pluginsRoot)) {
    const pDir = path.join(pluginsRoot, dir);
    for (const f of fs.readdirSync(pDir).filter((x) => x.endsWith('.js'))) {
      const code = fs.readFileSync(path.join(pDir, f), 'utf8');
      assert.equal(/from\s+['"]\.\.\/(?!\.\.\/core\/)/.test(code), false, `Cross-plugin import forbidden in ${dir}/${f}`);
    }
  }
}

// 1. Local Work Photo Validation, 0-Byte localStorage, Non-Blank Frame Guard, CWE-212 Lifecycle Purge & 132-Slot LRU
{
  assert.throws(() => validateWorkPhotoFile(null), /PHOTO_EMPTY/);
  assert.throws(() => validateWorkPhotoFile({ size: 0, type: 'image/jpeg' }), /PHOTO_EMPTY/);
  assert.throws(() => validateWorkPhotoFile({ size: 16 * 1024 * 1024, type: 'image/jpeg' }), /PHOTO_TOO_LARGE/);
  assert.throws(() => validateWorkPhotoFile({ size: 1024, type: 'image/svg+xml', name: 'xss.svg' }), /PHOTO_UNSUPPORTED_FORMAT/);
  assert.throws(() => validateWorkPhotoFile({ size: 1024, type: '', name: 'exploit.svgz' }), /PHOTO_UNSUPPORTED_FORMAT/);
  assert.equal(validateWorkPhotoFile({ size: 42_000, type: 'image/jpeg', name: 'vo_o_ly.jpg' }), true);
  assert.equal(hasValidPhotoInset({ dataUrl: TINY_JPEG_DATA_URL, img: null }), false, 'Null img must never draw blank Polaroid frame');

  await assert.rejects(() => setStudentWorkPhotoData('__proto__', 's1', { dataUrl: TINY_JPEG_DATA_URL }), /PHOTO_INVALID_DATA/);
  await assert.rejects(() => setStudentWorkPhotoData('cls_2a3', 's1', { dataUrl: 'javascript:alert(1)' }), /PHOTO_INVALID_DATA/);

  const cls = migrateRosterState(createInitialSeedState(new Date('2026-12-16T08:00:00Z'))).classes[0];
  await setStudentWorkPhotoData(cls.id, 's1', { dataUrl: TINY_JPEG_DATA_URL, width: 520, height: 680, caption: 'Bài Toán 10 điểm', img: { naturalWidth: 520, naturalHeight: 680 } });
  assert.equal(hasStudentWorkPhoto(cls.id, 's1'), true);
  assert.equal(JSON.stringify(cls).includes('data:image/'), false);

  await updateStudentPhotoCaption(cls.id, 's1', 'Vở Tập viết sạch đẹp tuần 15');
  const photo = getStudentWorkPhoto(cls.id, 's1');
  assert.equal(photo.caption, 'Vở Tập viết sạch đẹp tuần 15');

  const drawImgCalls = [], textCalls = [];
  const noopGrad = { addColorStop() {} };
  const mockCtx = new Proxy({
    measureText: (t) => ({ width: String(t).length * 18 }),
    createLinearGradient: () => noopGrad,
    drawImage: (_im, dx, dy, dw, dh) => drawImgCalls.push({ dx, dy, dw, dh }),
    fillText: (txt, x, y) => textCalls.push({ txt: String(txt), x, y }),
  }, {
    get(t, k) { return k in t ? t[k] : () => {}; },
    set(t, k, v) { t[k] = v; return true; },
  });

  const colorCv = { width: 0, height: 0, getContext: () => mockCtx };
  renderStandardCard(colorCv, buildStudentCardSpec(cls, cls.students[0], 0, { subMode: 'weekly', bwPrint: false, photoInset: photo }));
  assert.equal(colorCv.width, 1440);
  assert.equal(drawImgCalls.length, 1);
  assert.ok(drawImgCalls[0].dx >= 952 && drawImgCalls[0].dy >= 378);
  assert.equal(textCalls.some((c) => c.txt.includes('*')), false, 'F1: 1440px Color card must never draw literal * asterisks');

  drawImgCalls.length = 0; textCalls.length = 0;
  const bwCv = { width: 0, height: 0, getContext: () => mockCtx };
  renderStandardCard(bwCv, buildStudentCardSpec(cls, cls.students[0], 0, { subMode: 'weekly', bwPrint: true, photoInset: photo }));
  assert.equal(bwCv.width, 1080);
  assert.ok(drawImgCalls[0].dx >= 668 && textCalls.some((c) => c.txt.includes('GÓC BÀI LÀM CỦA CON')));

  // Verify 120-student full class fits in RAM LRU without self-evicting s1
  for (let i = 1; i <= 120; i++) {
    await setStudentWorkPhotoData('cls_big', `k${i}`, { dataUrl: TINY_JPEG_DATA_URL, width: 320, height: 400, img: { naturalWidth: 320, naturalHeight: 400 } });
  }
  assert.ok(getStudentWorkPhoto('cls_big', 'k1') && getStudentWorkPhoto('cls_big', 'k120'));

  // CWE-212: Class replace, orphan purge, and Homeroom JSON backup restore purge stale photos
  await purgeOrphanWorkPhotos([cls]);
  assert.equal(hasStudentWorkPhoto('cls_big', 'k1'), false);
  const cloneCls = JSON.parse(JSON.stringify(cls));
  applyStagingToClass(cloneCls, [{ checked: true, name: 'Đặng Thảo Nguyên', dob: '18/09/2019' }], 'replace');
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(hasStudentWorkPhoto(cls.id, 's1'), false);

  await setStudentWorkPhotoData('cls_2a3', 's1', { dataUrl: TINY_JPEG_DATA_URL, img: { naturalWidth: 200, naturalHeight: 200 } });
  const fullSt = migrateRosterState(createInitialSeedState());
  applyHomeroomBackupPayload(fullSt, { schemaVersion: 5, activeClassId: 'cls_2a3', classes: [{ id: 'cls_2a3', className: 'Lớp Mới', students: [{ id: 's1', name: 'Bé Khác' }] }] });
  assert.equal(hasStudentWorkPhoto('cls_2a3', 's1'), false);
  await clearAllWorkPhotos();
  await removeStudentWorkPhoto(cls.id, 's1');
}

// 2. Weekly StarReasons (Zero Asterisk Leak), Anti-Repeat prevComment Mixer & preserveUndo Bookkeeping
{
  assert.equal(tokenizeHighlightedLine('Đạt (*Phát biểu giỏi • Chữ sạch đẹp*)').some((t) => t.text.includes('*')), false);
  const cls = migrateRosterState(createInitialSeedState(new Date('2026-12-16T08:00:00Z'))).classes[0];
  const st0 = cls.students[0];
  st0.starReasons = ['Phát biểu giỏi', 'Chữ sạch đẹp'];
  assert.equal(formatWeeklyStarHighlight(st0, true), 'Phát biểu giỏi • Chữ sạch đẹp');
  const specOn = buildStudentCardSpec(cls, st0, 0, { subMode: 'weekly', includeStarReasons: true });
  assert.ok(specOn.lines[0].includes('(Phát biểu giỏi • Chữ sạch đẹp)') && !specOn.lines[0].includes('(*'));

  const week1Comments = cls.students.map((s) => s.comment);
  cls.students.forEach((s, i) => { s.prevComment = week1Comments[i]; });
  cls.commentSeed = (cls.commentSeed + 1) % 64;
  const draftA = composeDistinctClassComments(cls.students, 'tieuhoc', cls.commentSeed, { avoidCurrent: true });
  cls.students.forEach((s, i) => { s.comment = draftA[i]; });
  cls.commentSeed = (cls.commentSeed + 1) % 64;
  const draftB = composeDistinctClassComments(cls.students, 'tieuhoc', cls.commentSeed, { avoidCurrent: true });
  assert.equal(new Set(draftB).size, 36);
  cls.students.forEach((_s, i) => {
    assert.notEqual(draftB[i], week1Comments[i], 'Double-shuffle must still avoid last week exported prevComment');
    assert.notEqual(draftB[i], draftA[i], 'Double-shuffle must also avoid draft #1');
  });

  mutateRoster((st) => { st.classes[0].commentSeed = (st.classes[0].commentSeed || 0) + 1; }, { undoLabel: 'Đã trộn thử' });
  mutateRoster((st) => { st.classes[0].students[0].prevComment = st.classes[0].students[0].comment; }, { preserveUndo: true });
  assert.equal(getUndoInfo(), 'Đã trộn thử', 'preserveUndo must keep active Undo banner alive across card copy');
  mutateRoster((st) => { st.classes[0].className = st.classes[0].className; });
}

// 3. Strict https://zalo.me/<10-digits> Sanitizer & CWE-359 Cross-Student / Cross-SubMode / Cross-Class Clipboard Guard
{
  assert.equal(sanitizeZaloPhoneDigits('0912 345.678'), '0912345678');
  assert.equal(sanitizeZaloPhoneDigits('+84 987-654-321'), '0987654321');
  assert.equal(buildSafeZaloChatUrl('0912345678'), 'https://zalo.me/0912345678');
  for (const bad of ['', 'javascript:alert(1)', '0912345678/../../evil', '0912345678?text=hi', '0123456789', '02438223344', '999']) {
    assert.equal(buildSafeZaloChatUrl(bad), '');
  }

  const cls = migrateRosterState(createInitialSeedState(new Date('2026-12-16T08:00:00Z'))).classes[0];
  const snap0 = buildClipboardGuardSnapshot(cls.students[0], 0, { classId: cls.id, subMode: 'weekly' });
  const mismatchHtml = renderZaloDispatchSectionHtml({
    activeStudent: cls.students[1], selectedIdx: 1, totalCount: 36, lastCopied: snap0, classId: cls.id, subMode: 'weekly',
  });
  assert.ok(mismatchHtml.includes('Chốt chống dán nhầm PH:') && mismatchHtml.includes('href="https://zalo.me/0912345678"'));

  const crossModeHtml = renderZaloDispatchSectionHtml({
    activeStudent: cls.students[0], selectedIdx: 0, totalCount: 36, lastCopied: snap0, classId: cls.id, subMode: 'periodic',
  });
  assert.ok(crossModeHtml.includes('Chốt chống dán nhầm PH:'), 'Cross-subMode switch must warn that clipboard holds old card type');
}

// 4. Sequential Single-Canvas STORE .ZIP Export of 36 Students (Duplicate Names, Path Traversal Guard & Abort Teardown)
{
  assert.equal(sanitizeZipToken('../../etc/passwd\x00'), 'etc_passwd');
  const used = new Set();
  assert.equal(buildSafeStudentZipEntryName(0, 'Trần Bảo Ngọc', used), '01_Tran_Bao_Ngoc.png');
  assert.equal(buildSafeStudentZipEntryName(14, 'Trần Bảo Ngọc', used), '15_Tran_Bao_Ngoc.png');
  assert.equal(buildSafeStudentZipEntryName(0, '../Trần Bảo Ngọc\\evil', used), '01_Tran_Bao_Ngoc_evil.png');

  const cls = migrateRosterState(createInitialSeedState(new Date('2026-12-16T08:00:00Z'))).classes[0];
  cls.students[14].name = cls.students[1].name;
  assert.equal(buildSafeClassZipFilename(cls, 'weekly', '2026-12-16'), 'Phieu_Khen_Tuan_Lop_2A3_2026-12-16.zip');

  let canvasesAllocated = 0, lastWorkCanvas = null;
  const fakePngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01, 0x02]);
  const zipRes = await buildClassCardsZipBytes({
    cls, subMode: 'weekly',
    createCanvasFn: () => { canvasesAllocated++; lastWorkCanvas = { width: 1440, height: 1120 }; return lastWorkCanvas; },
    renderCardFn: (cv, spec) => { assert.ok(spec.title.includes('PHIẾU KHEN TUẦN')); cv.width = 1440; cv.height = 1100; },
    toPngBytesFn: async () => fakePngHeader,
    yieldFn: async () => {},
  });
  assert.equal(canvasesAllocated, 1);
  assert.equal(lastWorkCanvas.width, 0);
  assert.equal(zipRes.fileCount, 36);
  const dv = new DataView(zipRes.zipBytes.buffer, zipRes.zipBytes.byteOffset, zipRes.zipBytes.byteLength);
  assert.equal(dv.getUint16(8, true), 0);
  const unpacked = await readZipEntries(zipRes.zipBytes, { maxArchiveBytes: 64 * 1024 * 1024, maxTotalBytes: 64 * 1024 * 1024 });
  assert.equal(unpacked.size, 36);

  const abortCtrl = new AbortController();
  let abortCanvas = null;
  const cancelled = await buildClassCardsZipBytes({
    cls, signal: abortCtrl.signal,
    createCanvasFn: () => { abortCanvas = { width: 1440, height: 1120 }; return abortCanvas; },
    renderCardFn: () => {}, toPngBytesFn: async () => fakePngHeader, yieldFn: async () => {},
    onProgress: (done) => { if (done === 5) abortCtrl.abort(); },
  });
  assert.equal(cancelled.aborted, true);
  assert.equal(abortCanvas.width, 0);
}

await import('./test-v740-hardening.mjs');
console.log('ALL V7.4.0 WORK-PHOTO INSET + CWE-212 GC + STAR-REASONS + ANTI-REPEAT + CWE-359 ZALO GUARD + 36-CARD .ZIP TESTS PASSED!');
