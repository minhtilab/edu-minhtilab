import assert from 'node:assert/strict';
import { shortTeacherBookLabel } from '../src/core/chibi-character.js';
import { tokenizeHighlightedLine } from '../src/core/chibi-renderer.js';
import { renderBirthdayMonthCard, renderGridScheduleCard, renderHolidayCalendarCard } from '../src/core/chibi-special.js';
import { detectStickerKind } from '../src/core/chibi-stickers.js';
import { composeDistinctClassComments } from '../src/core/comment-composer.js';
import { parseDocxBuffer } from '../src/core/doc-media-ingest.js';
import { CSDL_GRADE2_DEMO_TSV, formatEnetVietNoticeText, normalizeExcelDob, normalizeVnPhone, validateGrade2Score } from '../src/core/grade2-tt27.js';
import { patchXlsxCellsInPlace, readZipEntries, writeZipEntries } from '../src/core/ooxml-zip.js';
import { drawRealQrOnCanvas } from '../src/core/qr-matrix.js';
import {
  getActiveClass, getActiveExtraClass, getEffectiveAbsentDays, getMonthAbsentDates,
  isAbsentOnDate, migrateRosterState, mutateRoster,
  parseBulkExtraStudents, parseBulkStudentLines, performUndo, setEffectiveAbsentDays, toggleAttendanceOnDate,
} from '../src/core/roster-db.js';
import { escHtml, formatCsvWithBom, isZaloWebView, parseTsvRows } from '../src/core/safe-dom.js';
import { formatVnFullDate } from '../src/core/seed-data.js';
import { parseDelimitedTextGrid, parseHtmlTableSpreadsheet, parseOoxmlWorkbook } from '../src/core/sheet-parser.js';
import { applyStagingToClass, buildCsdlRoundTripUpdates, buildStagingDraft } from '../src/core/smart-staging.js';
import { VIET_BANKS } from '../src/core/viet-banks.js';
import { crc16CcittFalse } from '../src/core/vietqr-emv.js';
import { classifyChildGrowth } from '../src/core/who-growth.js';
import { parseCustomQuizBoxes } from '../src/plugins/03-classroom-tv/tv-games.js';
import { buildStudentCardSpec } from '../src/plugins/04-student-cards/card-specs.js';
import { generateSampleCsdlGrade2Xlsx } from '../src/plugins/05-export-print/csdl-roundtrip.js';
import { buildA4PrintPagesHtml } from '../src/plugins/05-export-print/worksheet-maker.js';
import { buildExtraCardSpec } from '../src/plugins/06-extra-class/extra-cards.js';
import { handleFeedbackRequest, handleSmartOcrRequest, scrubAccidentalPii } from '../src/worker/index.mjs';
// 1. XSS + Strict Separation Between Main School Classes (0% Tuition/Bank) & Standalone ExtraClasses
assert.equal(
  escHtml(`Trường MN "Hoa Hồng" <script>alert('xss')</script>`),
  'Trường MN &quot;Hoa Hồng&quot; &lt;script&gt;alert(&#39;xss&#39;)&lt;/script&gt;'
);
const mig = migrateRosterState({
  activeClassId: 'c1',
  classes: [
    {
      id: 'c1', level: 'tieuhoc', baseTuition: 1200000, bankAccount: '0011',
      attendance: { '2026-12': { s1: 12345 } },
      students: [{ id: 's1', name: 'Bé An', note: 'Bố mẹ ly thân', absentDays: 3, stars: 4, groupNo: 2 }],
    },
    {
      id: 'legacy_tutor', level: 'daythem', className: 'Nhóm Luyện Thi', sessionRate: 150000, totalSessions: 10,
      students: [{ id: 't1', name: 'Em Bình', tutorSessions: 9, math: '9.5' }],
    },
  ],
});
assert.equal(mig.schemaVersion, 5);
assert.equal(mig.classes.length, 1);
assert.equal('baseTuition' in mig.classes[0], false);
assert.equal('bankAccount' in mig.classes[0], false);
assert.equal(mig.classes[0].grade, 2);
assert.equal(mig.extraClasses.length, 1);
assert.equal(isAbsentOnDate(mig.classes[0], 's1', '2026-12-05'), false);
assert.equal(getEffectiveAbsentDays(mig.classes[0], mig.classes[0].students[0]), 3);
// 2. Kawaii Chibi Diacritic-Safe Teacher Label, Crimson Highlighting & Mock Canvas Renderers
assert.equal(shortTeacherBookLabel('Cô Nguyễn Thu Hương'), 'Cô Hương');
assert.equal(shortTeacherBookLabel('Cô Linh'), 'Cô Linh');
assert.equal(formatVnFullDate('2026-12-14'), 'Thứ Hai, ngày 14/12/2026');
const toks = tokenizeHighlightedLine('Luyện đọc lại bài “ Mẹ ” và học thuộc 6 dòng thơ cuối.');
assert.ok(toks.some((t) => t.hi && t.text === 'Mẹ'));
assert.ok(toks.some((t) => t.hi && t.text === 'cuối'));
assert.equal(detectStickerKind('Hoàn thành VBT Toán ( Bài 28 )'), 'math');
assert.equal(detectStickerKind('Luyện đọc lại bài “ Mẹ ”'), 'reading');
assert.equal(detectStickerKind('Hoàn thành phiếu bài tập Tiếng Việt.'), 'viet');
assert.equal(detectStickerKind('Hoàn thành đề ôn tập Toán (Đề 1).'), 'exam');
const noopGrad = { addColorStop() {} };
const mockCtx = new Proxy({ measureText: (t) => ({ width: String(t).length * 10 }), createLinearGradient: () => noopGrad }, {
  get(t, k) { return k in t ? t[k] : () => {}; },
  set(t, k, v) { t[k] = v; return true; },
});
const mockCanvas = { width: 0, height: 0, getContext: () => mockCtx };
renderHolidayCalendarCard(mockCanvas, { ribbonDate: 'Tháng 01/2026', teacherName: 'Cô Hương', notes: ['Nghỉ Tết Dương lịch'] });
assert.equal(mockCanvas.width, 1080);
renderGridScheduleCard(mockCanvas, { ribbonDate: 'TKB', colHeaders: ['T2'], sections: [{ title: 'SÁNG', rows: [{ label: 'T1', cells: ['Toán'] }] }] });
renderBirthdayMonthCard(mockCanvas, { month: 12, kids: [{ name: 'Bé Bi', dob: '12/12/2019' }] });
// 3. v5.0 7-Trap CSDL Hà Nội / eNetViet Parser, 3-Color Staging Diff & Surgical Round-Trip .xlsx Patcher
assert.equal(normalizeVnPhone('912345678'), '0912345678');
assert.equal(normalizeVnPhone('+84987654321'), '0987654321');
assert.equal(normalizeExcelDob('43823'), '24/12/2019');
assert.equal(validateGrade2Score('8.5', 2).rounded, '9');
assert.ok(validateGrade2Score('8.5', 2).warn.includes('điểm nguyên'));
const demoParsed = parseDelimitedTextGrid(CSDL_GRADE2_DEMO_TSV);
const cls = getActiveClass();
const draft = buildStagingDraft(demoParsed, cls);
assert.equal(draft.rows.length, 6, 'Must skip header titles and junk footer signature row');
assert.equal(draft.rows[0].name, 'Nguyễn Minh Khôi');
assert.equal(draft.rows[0].parentPhone, '0912345678', 'Must restore missing leading 0 on eNetViet phone');
assert.equal(draft.rows[1].dob, '24/12/2019', 'Must convert Excel Serial Date 43823 to dd/mm/yyyy');
assert.equal(draft.rows[2].status, 'warn', 'Decimal score 8.5 in Grade 2 must trigger Amber warning');
assert.equal(draft.rows[2].roundedMath, '9');
assert.equal(draft.rows[0].status, 'merge', 'Existing MOET ID / student must Smart-Merge in Green');
assert.equal(draft.rows[5].status, 'new', '6th student Đỗ Ngọc Trâm must be detected as New');
// Verify Duplicate-Name Trap Protection (Two students named "Nguyễn Minh Khôi" without DOB/MOET ID must NOT blindly merge!)
const clsWithDup = JSON.parse(JSON.stringify(cls));
clsWithDup.students.push({ ...clsWithDup.students[0], id: 's_dup', moetId: '', dob: '01/01/2019' });
const dupDraft = buildStagingDraft(parseDelimitedTextGrid('STT\tHọ và tên\n1\tNguyễn Minh Khôi'), clsWithDup);
assert.equal(dupDraft.rows[0].status, 'warn');
assert.equal(dupDraft.rows[0].matchedId, '');
// Verify HTML-Disguised .xls & Word .docx Extraction
const htmlXls = parseHtmlTableSpreadsheet('<table><tr><th>Họ và tên</th><th>Ngày sinh</th></tr><tr><td>Lê Bảo Châu</td><td>05/06/2019</td></tr></table>');
assert.equal(htmlXls.sheets[0].grid[1][0], 'Lê Bảo Châu');
const fakeDocxZip = await writeZipEntries(new Map([
  ['word/document.xml', '<w:document><w:body><w:p><w:r><w:t>Hoàn thành VBT Toán Bài 28</w:t></w:r></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Họ và tên</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>'],
]));
const parsedDocx = await parseDocxBuffer(fakeDocxZip);
assert.equal(parsedDocx.lines[0], 'Hoàn thành VBT Toán Bài 28');
assert.equal(parsedDocx.sheets[0].grid[0][0], 'Họ và tên');
// Verify Surgical Round-Trip 2-Tier Merged-Header CSDL .xlsx Patching
const sampleXlsx = await generateSampleCsdlGrade2Xlsx(cls);
const wbBefore = await parseOoxmlWorkbook(sampleXlsx);
const rtInfo = buildCsdlRoundTripUpdates(wbBefore, cls);
assert.equal(rtInfo.matchedCount, 5);
const patchedXlsx = await patchXlsxCellsInPlace(sampleXlsx, rtInfo.sheetPath, rtInfo.updates);
const rawEntriesAfter = await readZipEntries(patchedXlsx);
const rawSheetXmlAfter = new TextDecoder().decode(rawEntriesAfter.get('xl/worksheets/sheet1.xml'));
assert.ok(rawSheetXmlAfter.includes('<mergeCell ref="E4:G4"/>'), 'Surgical patch must preserve original CSDL merged cells');
const wbAfter = await parseOoxmlWorkbook(patchedXlsx);
assert.equal(wbAfter.sheets[0].grid[4][5], '9', 'Tiếng Việt score must land in col F (index 5)');
assert.equal(wbAfter.sheets[0].grid[4][8], '10', 'Toán score must land in col I (index 8) without colliding with Tiếng Việt');
// Regression test: self-closing <c r="F4" s="3"/>, trailing <c r="L6"/>, comma score "8,5" & "$&" comment in real Excel XML
const realExcelEntries = await readZipEntries(sampleXlsx);
let s1Xml = new TextDecoder().decode(realExcelEntries.get('xl/worksheets/sheet1.xml'));
s1Xml = s1Xml.replace('<c r="E5" t="inlineStr"><is><t>Mức đạt được</t></is></c>', '<c r="E5" t="inlineStr"><is><t>Mức đạt được</t></is></c><c r="K5" s="3"/>');
s1Xml = s1Xml.replace(/<c r="[E-J]6"[^>]*><is><t><\/t><\/is><\/c>/g, '<c r="F6" s="4"/>');
s1Xml = s1Xml.replace(/(<row r="6">[\s\S]*?)(<\/row>)/, '$1<c r="L6" s="7" t="inlineStr"><is><t>Ghi chú trường</t></is></c>$2');
realExcelEntries.set('xl/worksheets/sheet1.xml', new TextEncoder().encode(s1Xml));
const trickyXlsx = await writeZipEntries(realExcelEntries);
const clsComma = JSON.parse(JSON.stringify(cls));
clsComma.students[0].viet = '8,5';
clsComma.students[0].comment = 'Con tiến bộ rõ ($& thưởng sao)!';
const wbTricky = await parseOoxmlWorkbook(trickyXlsx);
const rtTricky = buildCsdlRoundTripUpdates(wbTricky, clsComma);
const patchedTricky = await patchXlsxCellsInPlace(trickyXlsx, rtTricky.sheetPath, rtTricky.updates);
const xmlTrickyAfter = new TextDecoder().decode((await readZipEntries(patchedTricky)).get('xl/worksheets/sheet1.xml'));
assert.equal(xmlTrickyAfter.includes('NaN'), false, 'Comma decimal must never emit <v>NaN</v>');
assert.ok(xmlTrickyAfter.includes('($&amp; thưởng sao)'), 'Comment with $& must not corrupt regex replacement');
assert.ok(xmlTrickyAfter.includes('Ghi chú trường'), 'Trailing L6 cell must not be swallowed by self-closing <c/>');
const row6Match = xmlTrickyAfter.match(/<row r="6">([\s\S]*?)<\/row>/);
const row6Refs = [...row6Match[1].matchAll(/\br="([A-Z]+)6"/g)].map((m) => m[1]);
assert.deepEqual(row6Refs, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'L'], 'Cells in <row> must stay strictly ascending ECMA-376');
// Verify Smart Merge preserves stars & privateNote 🔒
const origNote = cls.students[0].privateNote, origStars = cls.students[0].stars;
const cloneCls = JSON.parse(JSON.stringify(cls));
draft.rows[2].math = '9';
applyStagingToClass(cloneCls, draft.rows, 'merge');
assert.equal(cloneCls.students.length, 6);
assert.equal(cloneCls.students[0].privateNote, origNote);
assert.equal(cloneCls.students[0].stars, origStars);
assert.ok(formatEnetVietNoticeText({ className: 'Lớp 2A3', schoolName: 'TH Kim Đồng', teacherName: 'Cô Linh', lines: ['Ôn Toán *Đề 1*'] }).includes('1. Ôn Toán Đề 1'));
// 4. Legacy vnEdu TSV, 50-Student Comment Composer, Cards (0% QR/privateNote), Extra-Class VietQR, WHO & Worker Security
const vnEdu = parseTsvRows(`TT\tMã định danh\tHọ và tên đệm\tTên\tNgày sinh\n1\tHS202601\tNguyễn Minh\tKhôi\t12/05/2019`);
assert.equal(vnEdu[0][0], 'Nguyễn Minh Khôi');
assert.equal(isZaloWebView('Mozilla/5.0 Zalo iOS'), true);
const mixed50 = Array.from({ length: 50 }, (_, i) => ({ levelCode: i > 30 ? 'C' : 'T' }));
const cOnly = composeDistinctClassComments(mixed50, 'tieuhoc', 1).filter((_, i) => mixed50[i].levelCode === 'C');
assert.equal(new Set(cOnly).size, cOnly.length);
const st0 = cls.students[0];
const periodicSpec = buildStudentCardSpec(cls, st0, 0, { subMode: 'periodic' });
assert.equal('qrPayload' in periodicSpec, false);
assert.equal(JSON.stringify(periodicSpec).includes(st0.privateNote), false);
assert.ok(periodicSpec.lines.some((l) => l.includes('TN&XH')), 'Grade-2 periodic card must show TN&XH tier instead of English numeric score');
assert.equal(parseCustomQuizBoxes('12 + 8 = ? | 20').length, 6);
assert.equal(buildA4PrintPagesHtml(cls, 'slips', 0).includes(st0.privateNote), false);
assert.ok(VIET_BANKS.length >= 25);
assert.equal(crc16CcittFalse('123456789'), '29B1');
const ext = getActiveExtraClass(), ex0 = ext.students[0];
const extFeeSpec = buildExtraCardSpec({ ...ext, bankCode: 'VCB', bankAccount: '0011009988776' }, ex0, 0, { subMode: 'tuition' });
assert.ok(extFeeSpec.qrPayload.qrString.includes('A000000727'));
const qrRects = [];
drawRealQrOnCanvas({ fillStyle: '', strokeStyle: '', lineWidth: 1, fillRect: (...a) => qrRects.push(a), strokeRect() {} }, 0.4, 0.6, 96, extFeeSpec.qrPayload.qrString);
assert.ok(qrRects.slice(1).every(([x, y, w, h]) => Number.isInteger(x) && Number.isInteger(y) && w === h));
assert.equal(classifyChildGrowth({ weightKg: 20.81, heightCm: 110, dob: '02/12/2021', gender: 'Nữ', refDate: new Date('2026-12-14T00:00:00Z') }).status, 'risk_overweight');
assert.ok(formatCsvWithBom([['Tên'], ['\n=CMD()']]).includes(`"'\n=CMD()"`));
assert.equal(scrubAccidentalPii('Cô cần mẫu mới, STK 0011009988776'), 'Cô cần mẫu mới, STK [CHE_SO]');
const ocrFallbackRes = await handleSmartOcrRequest(
  new Request('https://edu.minhtilab.com/api/smart-ocr', { method: 'POST', headers: { Origin: 'https://edu.minhtilab.com' }, body: '{}' }),
  {}
);
assert.equal((await ocrFallbackRes.json()).fallback, 'client');
let sentTgBody = null;
const resOk = await handleFeedbackRequest(
  new Request('https://edu.minhtilab.com/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://edu.minhtilab.com', 'CF-Connecting-IP': '1.2.3.4' },
    body: JSON.stringify({ message: 'Thêm mẫu phiếu SĐT 0987654321', contact: 'Cô Linh', level: 'tieuhoc_k2' }),
  }),
  { TELEGRAM_BOT_TOKEN: 'tok', TELEGRAM_CHAT_ID: '123' },
  async (_u, opts) => { sentTgBody = JSON.parse(opts.body); return { ok: true }; }
);
assert.equal(resOk.status, 200);
assert.ok(sentTgBody.text.includes('[CHE_SO]'));
toggleAttendanceOnDate(cls, st0, '2026-12-04');
setEffectiveAbsentDays(cls, st0, 2, '2026-12');
assert.equal(getEffectiveAbsentDays(cls, st0, '2026-12'), 2);
assert.ok(getMonthAbsentDates(cls, st0.id, '2026-12').includes('04/12'));
assert.equal(parseBulkStudentLines('1. Hoàng Bảo Châu | 10/10/2019 | Nữ | Mẹ Châu')[0].parentZalo, 'Mẹ Châu');
assert.equal(parseBulkExtraStudents('1. Đặng Quốc Bảo | Mẹ Bảo')[0].parentZalo, 'Mẹ Bảo');
const n0 = getActiveClass().students.length;
mutateRoster((s) => { s.classes[0].students.pop(); }, { undoLabel: 'Xóa' });
performUndo();
assert.equal(getActiveClass().students.length, n0);
console.log('ALL V5.0 GRADE-2 + ENETVIET/CSDL ROUND-TRIP + 4-FORMAT STAGING + SECURITY TESTS PASSED!');
