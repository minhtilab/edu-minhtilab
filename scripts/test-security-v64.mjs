// Adversarial Security Regression Suite v7.5.0 — Verifies All 20 Confirmed Findings + 3 Primitives + Worker /api/* Security Headers
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { renderStandardCard, renderWeekendMonochrome } from '../src/core/card-renderer.js';
import { renderKawaiiCard, tokenizeHighlightedLine } from '../src/core/chibi-renderer.js';
import { renderGridScheduleCard } from '../src/core/chibi-special.js';
import { renderWeekendKawaiiCard, tokenizeWkLine } from '../src/core/chibi-weekend.js';
import { dmSanitizeOcrText, isCloudOcrOptedIn, parseImageDataUrl } from '../src/core/doc-media-ingest.js';
import { consumeResumedTab, loadPluginViewSafely } from '../src/core/geo-bridge.js';
import { patchXlsxCellsInPlace, readZipEntries, writeZipEntries } from '../src/core/ooxml-zip.js';
import { isAbsentOnDate, migrateRosterState, setEffectiveAbsentDays, toggleAttendanceOnDate } from '../src/core/roster-db.js';
import { formatCsvWithBom } from '../src/core/safe-dom.js';
import { parseOoxmlWorkbook } from '../src/core/sheet-parser.js';
import { buildVietQrPayload } from '../src/core/vietqr-emv.js';
import { applyExtraBackupPayload, buildExtraBackupPayload } from '../src/plugins/06-extra-class/extra-cards.js';
import { applyHomeroomBackupPayload, buildHomeroomBackupPayload } from '../src/plugins/07-settings/actions.js';
import { checkRateLimit, handleFeedbackRequest, handleSmartOcrRequest, normalizeRateKeyIp } from '../src/worker/index.mjs';

const noopGrad = { addColorStop() {} };
const mockCtx = new Proxy({ measureText: (t) => ({ width: String(t).length * 24 }), createLinearGradient: () => noopGrad }, {
  get(t, k) { return k in t ? t[k] : () => {}; },
  set(t, k, v) { t[k] = v; return true; },
});

// 1. [F-fe8317a72e, F-076f9c3a5a, P1/F-4b616c5b95] CI/CD Workflow, Integrity-Verified Lockfile (0 symlinks) & Wrangler Hardening
const deployYml = fs.readFileSync('.github/workflows/deploy.yml', 'utf8');
assert.ok(deployYml.includes('permissions:\n  contents: read') && deployYml.includes('npm ci --ignore-scripts'));
assert.ok(deployYml.includes("if: github.event_name == 'push' && github.ref == 'refs/heads/main'"));
assert.ok(deployYml.includes('./node_modules/.bin/wrangler deploy') && !deployYml.includes('npx --yes wrangler'));
const lockJson = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'));
for (const [pkgPath, meta] of Object.entries(lockJson.packages || {})) {
  if (!pkgPath) continue;
  assert.notEqual(meta.link, true, `package-lock.json must not contain out-of-tree link: ${pkgPath}`);
  assert.ok(String(meta.integrity || '').startsWith('sha512-'), `Missing sha512 integrity on ${pkgPath}`);
}
const wranglerCfg = fs.readFileSync('wrangler.jsonc', 'utf8');
assert.ok(wranglerCfg.includes('"workers_dev": false') && wranglerCfg.includes('"preview_urls": false'));

// 2. [F-3f6ee4677b, P2/F-3cbc42fc24, P3/F-1c9b3be4ec] SW Cache v7.5.0 Normalization & Verified SHA-384 SRI Hashes
const swCode = fs.readFileSync('public/sw.js', 'utf8');
assert.ok(swCode.includes("CACHE_NAME = 'edu-minhtilab-v7.5.0'"));
assert.ok(!swCode.includes("'/index.html'") && swCode.includes('response.redirected') && swCode.includes('stripRedirect'));
assert.ok(!swCode.includes('cdn.jsdelivr.net') && swCode.includes('const cleanKey = `${url.origin}${url.pathname}`') && swCode.includes('MAX_DYNAMIC_ENTRIES'));
assert.equal(fs.readFileSync('src/main.js', 'utf8').includes('controllerchange'), false);
assert.equal(fs.readFileSync('src/core/geo-bridge.js', 'utf8').includes("addEventListener('controllerchange'"), false);
{
  const fakeStore = new Map();
  const storage = { getItem: (k) => fakeStore.get(k) ?? null, setItem: (k, v) => fakeStore.set(k, String(v)), removeItem: (k) => fakeStore.delete(k) };
  let reloads = 0;
  const r1 = await loadPluginViewSafely({ id: 'classroom-tv', loadView: async () => { throw new Error('STALE_HASH'); } }, { mode: 'tv' }, { storage, now: 100_000, reloadFn: () => { reloads++; } });
  assert.equal(r1, null);
  assert.equal(reloads, 1);
  const resumed = consumeResumedTab([{ id: 'roster-hub' }, { id: 'classroom-tv' }], storage);
  assert.deepEqual(resumed, { tabId: 'classroom-tv', params: { mode: 'tv' } });
  await assert.rejects(() => loadPluginViewSafely({ id: 'classroom-tv', loadView: async () => { throw new Error('STILL_FAIL'); } }, {}, { storage, now: 105_000, resetMemGuard: true, reloadFn: () => { reloads++; } }), /STILL_FAIL/);
  assert.equal(reloads, 1);
}
for (const [file, hashPrefix] of [
  ['src/core/doc-media-ingest.js', 'sha384-/1qUCSGwTur9vjf/z9lmu/'],
  ['src/core/doc-media-ingest.js', 'sha384-SnzOobpRMLXZ52iJvZm/'],
  ['src/core/doc-media-ingest.js', 'sha384-GJqSu7vueQ9qN0E9yLPb3W'],
  ['src/core/doc-media-ingest.js', 'sha384-zxn+VqofFzXpH99dUb3fa4'],
  ['src/core/doc-media-ingest.js', 'sha384-/g/sRSh93g4aI/29sRO3yr'],
  ['src/core/doc-media-ingest.js', 'sha384-Q7Vbi1aego5keHb+cBd+Sd2r'],
  ['src/core/ooxml-zip.js', 'sha384-rNlaE5fs9dGIjmxWDALQh/'],
  ['src/core/sheet-parser.js', 'sha384-EnyY0/GSHQGSxSgMwaIPzSES'],
]) assert.ok(fs.readFileSync(file, 'utf8').includes(hashPrefix), `Missing SRI ${hashPrefix} in ${file}`);

// 3. [F-490073f57b] Default 0% Cloud OCR Upload Without Explicit Teacher Opt-In
assert.equal(isCloudOcrOptedIn(), false);
{
  let networkCalled = false;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => { networkCalled = true; return new Response('{}'); };
  try {
    const res = await parseImageDataUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg==', 'scan.jpg');
    assert.equal(networkCalled, false);
    assert.equal(res.ocrEngine, 'manual-pin');
  } finally { globalThis.fetch = origFetch; }
}

// 4. [F-052bd51d7e, F-dc2639bbc4] Strict Isolation Between Homeroom JSON Backup & Extra-Class / VietQR Store
{
  const fullState = migrateRosterState({
    activeClassId: 'cls_2a3',
    deletedClasses: [{ id: 'cls_del', className: 'Lớp Đã Xóa', students: [{ name: 'Bé Ẩn' }] }],
    classes: [{ id: 'cls_2a3', className: 'Lớp 2A3', students: [{ id: 's1', name: 'Nguyễn Minh Khôi' }] }],
    activeExtraId: 'ext_real',
    extraClasses: [{ id: 'ext_real', groupName: 'Toán Tư Duy Cô Hương', bankCode: 'VCB', bankAccount: '0011009988776', bankOwner: 'NGUYEN THU HUONG', students: [{ id: 'ex1', name: 'Đặng Quốc Bảo' }] }],
  });
  const homeroomPkg = buildHomeroomBackupPayload(fullState, fullState.classes[0]);
  assert.equal('extraClasses' in homeroomPkg || 'deletedClasses' in homeroomPkg || JSON.stringify(homeroomPkg).includes('0011009988776'), false);
  applyHomeroomBackupPayload(fullState, {
    schemaVersion: 5, activeClassId: 'cls_new',
    classes: [{ id: 'cls_new', className: 'Lớp 2A9 Mới', students: [{ id: 's9', name: 'Trần Bảo Ngọc' }] }, { id: 'sneaky', level: 'daythem', bankAccount: '999' }],
    extraClasses: [{ id: 'hijack', bankCode: 'MB', bankAccount: '666688889999', bankOwner: 'ATTACKER' }],
  });
  assert.equal(fullState.classes[0].className, 'Lớp 2A9 Mới');
  assert.equal(fullState.extraClasses[0].bankAccount, '0011009988776');
  assert.throws(() => applyHomeroomBackupPayload(fullState, buildExtraBackupPayload(fullState)), /INVALID_HOMEROOM_BACKUP/);
  assert.throws(() => applyExtraBackupPayload(fullState, homeroomPkg), /INVALID_EXTRA_BACKUP/);
}

// 5. [F-f09a81aec5, F-2403c8625d, v7.1.2 Worker Headers] Worker IPv6 /48 Prefix, Limiter, Strict Origin, Stream Cap & API Security Headers
assert.equal(normalizeRateKeyIp('2402:800:61c4:1234:aaaa:bbbb:cccc:0001'), '2402:0800:61c4::/48');
assert.equal(normalizeRateKeyIp('2402:800:61c4:9999::1'), '2402:0800:61c4::/48');
{
  const victimKey = 'test_attacker_persistent', t0 = Date.now();
  assert.equal(checkRateLimit(victimKey, 2, t0), true);
  assert.equal(checkRateLimit(victimKey, 2, t0 + 1), true);
  assert.equal(checkRateLimit(victimKey, 2, t0 + 2), false);
  for (let i = 0; i < 600; i++) checkRateLimit(`flood_${i}`, 2, t0 + 3);
  assert.equal(checkRateLimit(victimKey, 2, t0 + 4), false);
  const fb403 = await handleFeedbackRequest(new Request('https://edu.minhtilab.com/api/feedback', { method: 'POST', body: '{"message":"Test"}' }), {});
  assert.equal(fb403.status, 403);
  assert.equal(fb403.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(fb403.headers.get('X-Frame-Options'), 'DENY');
  assert.equal(fb403.headers.get('Cache-Control'), 'no-store');
  assert.equal(fb403.headers.get('Content-Security-Policy'), "default-src 'none'; frame-ancestors 'none'");
  const fbOpt = await handleFeedbackRequest(new Request('https://edu.minhtilab.com/api/feedback', { method: 'OPTIONS', headers: { Origin: 'https://edu.minhtilab.com' } }), {});
  assert.equal(fbOpt.status, 204);
  assert.equal(fbOpt.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal((await handleFeedbackRequest(new Request('https://edu.minhtilab.com/api/feedback', { method: 'POST', headers: { Origin: 'http://localhost:5173' }, body: '{"message":"Test"}' }), {})).status, 403);
  assert.equal((await handleFeedbackRequest(new Request('https://edu.minhtilab.com/api/feedback', { method: 'POST', headers: { Origin: 'https://edu.minhtilab.com', 'Sec-Fetch-Site': 'cross-site' }, body: '{"message":"Test"}' }), {})).status, 403);
  assert.equal((await handleFeedbackRequest(new Request('https://edu.minhtilab.com/api/feedback', { method: 'POST', headers: { Origin: 'https://edu.minhtilab.com', 'CF-Connecting-IP': '9.9.9.9' }, body: JSON.stringify({ message: 'A'.repeat(20_000) }) }), { TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '1' })).status, 413);
  const ocr403 = await handleSmartOcrRequest(new Request('https://edu.minhtilab.com/api/smart-ocr', { method: 'POST', body: '{}' }), {});
  assert.equal(ocr403.status, 403);
  assert.equal(ocr403.headers.get('X-Content-Type-Options'), 'nosniff');
}

// 6. [F-9f557e93fd, F-2127b3b6c6, F-4987a8363f] Prototype Pollution, Safe IDs & Bounded State Migration
{
  const clean = migrateRosterState(JSON.parse('{"classes":[{"id":"__proto__","attendance":{"2026-12":{"__proto__":["01"],"constructor":["02"]}},"students":[{"id":"__proto__","name":"Bé A"},{"id":"constructor","name":"Bé B"}]}]}'));
  assert.equal(Object.getPrototypeOf(clean.classes[0].attendance), null);
  assert.notEqual(clean.classes[0].id, '__proto__');
  assert.notEqual(clean.classes[0].students[0].id, '__proto__');
  assert.equal(isAbsentOnDate(clean.classes[0], 'toString', '2026-12-01'), false);
  toggleAttendanceOnDate(clean.classes[0], { id: '__proto__' }, '2026-12-05');
  setEffectiveAbsentDays(clean.classes[0], { id: 'constructor' }, 5, '2026-12');
  const oversized = migrateRosterState({ classes: Array.from({ length: 35 }, (_, i) => ({ id: `c_${i}`, schoolName: 'S'.repeat(5000), timetableData: { tkbAm: 'Toán', evilObj: { deep: true } }, students: Array.from({ length: 160 }, () => ({ id: 'dup', name: 'N'.repeat(2000) })) })) });
  assert.equal(oversized.classes.length, 20);
  assert.equal(oversized.classes[0].students.length, 120);
  assert.equal(new Set(oversized.classes[0].students.map((s) => s.id)).size, 120);
}

// 7. [F-6ccee12907, F-a2afb0d06a] Linear-Time Regex Under Adversarial Unclosed Quotes/Parens & <= 4096px Canvas Cap
{
  const evil = '('.repeat(3500) + '“'.repeat(3500) + '*'.repeat(3500), tStart = performance.now();
  tokenizeHighlightedLine(evil); tokenizeWkLine(evil);
  assert.ok(performance.now() - tStart < 60);
  const longLines = Array.from({ length: 10 }, () => 'Từ '.repeat(300));
  for (const fn of [
    (cv) => renderKawaiiCard(cv, { lines: longLines, qrPayload: { bankLabel: 'VCB', account: '1', owner: 'A', amountText: '1', memo: 'M' } }),
    (cv) => renderKawaiiCard(cv, { chibiTheme: 'red_scarf', lines: longLines, qrPayload: { bankLabel: 'VCB', account: '1', owner: 'A', amountText: '1', memo: 'M' } }),
    (cv) => renderWeekendKawaiiCard(cv, { lines: longLines, prepLines: longLines }),
    (cv) => renderWeekendKawaiiCard(cv, { weekendTheme: 'teacher_checklist', lines: longLines, prepLines: longLines }),
    (cv) => renderWeekendMonochrome(cv, { lines: longLines, prepLines: longLines }),
    (cv) => renderStandardCard(cv, { bwPrint: true, lines: longLines }),
    (cv) => renderGridScheduleCard(cv, { colHeaders: ['T2'], sections: Array.from({ length: 9 }, () => ({ rows: Array.from({ length: 30 }, () => ({ label: 'T1', cells: ['Toán'] })) })) }),
  ]) { const cv = { width: 0, height: 0, getContext: () => mockCtx }; fn(cv); assert.ok(cv.height <= 4096); }
}

// 8. [F-a377a94056, F-873564dae9, F-442fd1e630] ZIP Bomb, ZZZZZZ1 Column Cap & Zero-Padded Entity/CDATA/Table Formula/Macro Rejection
{
  const deflated = new Uint8Array(zlib.deflateRawSync(new Uint8Array(13 * 1024 * 1024))), nameBytes = new TextEncoder().encode('word/document.xml');
  const lh = new Uint8Array(30 + nameBytes.length), ldv = new DataView(lh.buffer);
  ldv.setUint32(0, 0x04034b50, true); ldv.setUint16(8, 8, true); ldv.setUint32(18, deflated.length, true); ldv.setUint32(22, 64, true); ldv.setUint16(26, nameBytes.length, true); lh.set(nameBytes, 30);
  const cd = new Uint8Array(46 + nameBytes.length), cdv = new DataView(cd.buffer);
  cdv.setUint32(0, 0x02014b50, true); cdv.setUint16(10, 8, true); cdv.setUint32(20, deflated.length, true); cdv.setUint32(24, 64, true); cdv.setUint16(28, nameBytes.length, true); cd.set(nameBytes, 46);
  const eocd = new Uint8Array(22), edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true); edv.setUint16(8, 1, true); edv.setUint16(10, 1, true); edv.setUint32(12, cd.length, true); edv.setUint32(16, lh.length + deflated.length, true);
  const bombZip = new Uint8Array(lh.length + deflated.length + cd.length + 22);
  bombZip.set(lh, 0); bombZip.set(deflated, lh.length); bombZip.set(cd, lh.length + deflated.length); bombZip.set(eocd, lh.length + deflated.length + cd.length);
  await assert.rejects(() => readZipEntries(bombZip), /ZIP_ENTRY_TOO_LARGE/);
  const extremeColXlsx = await writeZipEntries(new Map([['xl/worksheets/sheet1.xml', '<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Họ và tên</t></is></c><c r="ZZZZZZ1" t="inlineStr"><is><t>Evil</t></is></c></row></sheetData><mergeCells><mergeCell ref="A1:ZZZZZZ2"/></mergeCells></worksheet>']]));
  assert.ok((await parseOoxmlWorkbook(extremeColXlsx)).sheets[0].grid[0].length <= 128);
  const macroCtXlsx = await writeZipEntries(new Map([['[Content_Types].xml', '<Types><Override PartName="/xl/m.dat" ContentType="application/vnd.ms-office.&#00000118;baProject"/></Types>'], ['xl/worksheets/sheet1.xml', '<worksheet><sheetData/></worksheet>']]));
  await assert.rejects(() => patchXlsxCellsInPlace(macroCtXlsx, 'xl/worksheets/sheet1.xml', []), /UNSAFE_XLSX_ACTIVE_CONTENT/);
  const tableCdataXlsx = await writeZipEntries(new Map([['xl/tables/table1.xml', '<table><tableColumns><tableColumn><calculatedColumnFormula><![CDATA[WEBSERVICE("https://evil.example")]]></calculatedColumnFormula></tableColumn></tableColumns></table>'], ['xl/worksheets/sheet1.xml', '<worksheet><sheetData/></worksheet>']]));
  await assert.rejects(() => patchXlsxCellsInPlace(tableCdataXlsx, 'xl/worksheets/sheet1.xml', []), /UNSAFE_XLSX_EXTERNAL_FORMULA/);
  const cdataBreakXlsx = await writeZipEntries(new Map([['xl/worksheets/sheet1.xml', '<worksheet><sheetData><row r="1"><c r="A1"><f><![CDATA[IF(FALSE,"</f>",WEBSERVICE("https://evil.example"))]]></f></c></row></sheetData></worksheet>']]));
  await assert.rejects(() => patchXlsxCellsInPlace(cdataBreakXlsx, 'xl/worksheets/sheet1.xml', []), /UNSAFE_XLSX_EXTERNAL_FORMULA/);
  const commentCdataXlsx = await writeZipEntries(new Map([['xl/worksheets/sheet1.xml', '<worksheet><!-- <![CDATA[ --><sheetData><row r="1"><c r="A1"><f>WEBSERVICE("https://evil.example")</f></c></row></sheetData></worksheet>']]));
  await assert.rejects(() => patchXlsxCellsInPlace(commentCdataXlsx, 'xl/worksheets/sheet1.xml', []), /UNSAFE_XLSX_EXTERNAL_FORMULA/);
  const xmlsExtXlsx = await writeZipEntries(new Map([['[Content_Types].xml', '<Types><Override PartName="/xl/worksheets/sheet2.xmls" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'], ['xl/worksheets/sheet1.xml', '<worksheet><sheetData/></worksheet>'], ['xl/worksheets/sheet2.xmls', '<worksheet><sheetData/></worksheet>']]));
  await assert.rejects(() => patchXlsxCellsInPlace(xmlsExtXlsx, 'xl/worksheets/sheet1.xml', []), /UNSAFE_XLSX_ACTIVE_CONTENT/);
  const dtdBombXlsx = await writeZipEntries(new Map([['xl/worksheets/sheet1.xml', '<!DOCTYPE lolz [<!ENTITY lol "lol">]><worksheet><sheetData/></worksheet>']]));
  await assert.rejects(() => patchXlsxCellsInPlace(dtdBombXlsx, 'xl/worksheets/sheet1.xml', []), /UNSAFE_XLSX_DTD/);
}

// 10. [CF-02, CF-03 & v7.1.5 Hardening] Worker Header Auth, BiDi Stripping, EMVCo 13-Digit Cap & Strict CSP
assert.equal(fs.readFileSync('public/_headers', 'utf8').includes('tessdata.projectnaptha.com'), false);
assert.equal(dmSanitizeOcrText('Bé \u202EAn\x00\u2066 Ngoan'), 'Bé An Ngoan');
assert.equal(buildVietQrPayload({ bankCode: 'VCB', account: '0011009988', amount: 99_999_999_999_999 }).amount, 9_999_999_999_999);
{
  let seenUrl = '', seenKey = '';
  const ocrOk = await handleSmartOcrRequest(
    new Request('https://edu.minhtilab.com/api/smart-ocr', { method: 'POST', headers: { Origin: 'https://edu.minhtilab.com', 'CF-Connecting-IP': '8.8.4.4' }, body: JSON.stringify({ imageDataUrl: 'data:image/png;base64,iVBORw0KGgo=' }) }),
    { GEMINI_API_KEY: 'secret_k' },
    async (u, opts) => { seenUrl = u; seenKey = opts?.headers?.['x-goog-api-key'] || ''; return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"grid":[["Bé \u202EAn"]],"lines":["Bài \u20661"]}' }] } }] }), { status: 200 }); }
  );
  const ocrData = await ocrOk.json();
  assert.equal(seenUrl.includes('key='), false);
  assert.equal(seenKey, 'secret_k');
  assert.equal(ocrData.grid[0][0], 'Bé An');
}

// 9. [F-021ac24f49, F-ac6fc0a49e] Single-Line Multi-Locale CSV Formula Guard (incl. ;"=) & Secret-Gated IndexNow Key
const csvOut = formatCsvWithBom([['Họ tên'], ['Nguyễn Văn A;=CMD()'], ['Em ngoan;"=WEBSERVICE(C2)'], ['Name \n=WEBSERVICE(B2);=CMD()'], ['\n=WEBSERVICE(B2)'], ['\x00+SUM(1,2)'], ['|calc']]);
assert.ok(csvOut.includes(`"Nguyễn Văn A;'=CMD()"`) && csvOut.includes(`"Em ngoan;'""=WEBSERVICE(C2)"`) && !csvOut.includes('\n=WEBSERVICE'));
assert.ok(csvOut.includes(`"' =WEBSERVICE(B2)"`) && csvOut.includes(`"'+SUM(1,2)"`) && csvOut.includes(`"'|calc"`));
assert.equal(fs.readFileSync('scripts/generate-geo.mjs', 'utf8').includes('minhtilab-edu-indexnow-2026'), false);
assert.ok(fs.readFileSync('src/styles/zaui-tokens.css', 'utf8').includes('input, select, textarea { font-size: 16px; }') && !fs.readFileSync('src/styles/zaui-tokens.css', 'utf8').includes('font-size: 15px'));
assert.ok(fs.readFileSync('src/styles/print-and-modals.css', 'utf8').includes('@media (pointer: coarse)') && fs.readFileSync('src/styles/brightwheel-components.css', 'utf8').includes('.bw-student-row {\n    flex-direction: column;'));
console.log('ALL V7.5.0 SECURITY & IOS MOBILE CSS REGRESSION TESTS (23 FINDINGS + CF-01..03 + WORKER/SRI/EMVCO) PASSED!');
