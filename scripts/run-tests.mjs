import assert from 'node:assert/strict';
import { shortTeacherBookLabel } from '../src/core/chibi-character.js';
import { tokenizeHighlightedLine } from '../src/core/chibi-renderer.js';
import { renderBirthdayMonthCard, renderGridScheduleCard, renderHolidayCalendarCard } from '../src/core/chibi-special.js';
import { detectStickerKind } from '../src/core/chibi-stickers.js';
import { composeDistinctClassComments } from '../src/core/comment-composer.js';
import { drawRealQrOnCanvas } from '../src/core/qr-matrix.js';
import {
  getActiveClass, getActiveExtraClass, getEffectiveAbsentDays, getMonthAbsentDates,
  isAbsentOnDate, migrateRosterState, mutateRoster,
  parseBulkExtraStudents, parseBulkStudentLines, performUndo, setEffectiveAbsentDays, toggleAttendanceOnDate,
} from '../src/core/roster-db.js';
import { escHtml, formatCsvWithBom, isZaloWebView, parseTsvRows } from '../src/core/safe-dom.js';
import { formatVnFullDate } from '../src/core/seed-data.js';
import { VIET_BANKS } from '../src/core/viet-banks.js';
import { crc16CcittFalse } from '../src/core/vietqr-emv.js';
import { classifyChildGrowth } from '../src/core/who-growth.js';
import { parseCustomQuizBoxes } from '../src/plugins/03-classroom-tv/tv-games.js';
import { buildStudentCardSpec } from '../src/plugins/04-student-cards/card-specs.js';
import { buildA4PrintPagesHtml } from '../src/plugins/05-export-print/worksheet-maker.js';
import { buildExtraCardSpec } from '../src/plugins/06-extra-class/extra-cards.js';
import { handleFeedbackRequest, scrubAccidentalPii } from '../src/worker/index.mjs';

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
assert.equal(mig.classes.length, 1);
assert.equal('baseTuition' in mig.classes[0], false);
assert.equal('bankAccount' in mig.classes[0], false);
assert.equal(Array.isArray(mig.classes[0].teamScores), true);
assert.equal(mig.extraClasses.length, 1);
assert.equal(isAbsentOnDate(mig.classes[0], 's1', '2026-12-05'), false);
assert.equal(getEffectiveAbsentDays(mig.classes[0], mig.classes[0].students[0]), 3);

// 2. Kawaii Chibi Diacritic-Safe Teacher Label, Crimson Highlighting & Subject Sticker Auto-Detection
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

// 3. Full vnEdu/SMAS Excel TSV + Per-Tier 50-Student Unique Comment Composer
const vnEdu = parseTsvRows(`TT\tMã định danh\tHọ và tên đệm\tTên\tNgày sinh\n1\tHS202601\tNguyễn Minh\tKhôi\t12/05/2019\n2.\tVN9981\t"Trần ""Bắp"""\tNgọc\t24/08/2019`);
assert.equal(vnEdu[0][0], 'Nguyễn Minh Khôi');
assert.equal(vnEdu[1][0], 'Trần "Bắp" Ngọc');
const vnEdu4Col = parseTsvRows(`TT\tMã HS\tHọ đệm\tTên\n1\tHS202601\tNguyễn Hoàng\tBảo An`);
assert.equal(vnEdu4Col[0][0], 'Nguyễn Hoàng Bảo An');
assert.equal(isZaloWebView('Mozilla/5.0 Zalo iOS'), true);

const mixed50 = Array.from({ length: 50 }, (_, i) => ({ levelCode: i === 0 || i === 18 || i > 30 ? 'C' : 'T' }));
const genSeed0 = composeDistinctClassComments(mixed50, 'tieuhoc', 0);
const genSeed1 = composeDistinctClassComments(mixed50, 'tieuhoc', 1);
assert.notEqual(genSeed0[0], genSeed1[0]);
const cOnly = genSeed1.filter((_, i) => mixed50[i].levelCode === 'C');
assert.equal(new Set(cOnly).size, cOnly.length);

// 4. Main School Kawaii Cards (0% QR/Tuition + Zero privateNote Leak) + TV Quiz + A4 Worksheets
const cls = getActiveClass(), st0 = cls.students[0];
const weeklySpec = buildStudentCardSpec(cls, st0, 0, { subMode: 'weekly' });
const medSpec = buildStudentCardSpec({ ...cls, level: 'mamnon' }, st0, 0, { subMode: 'medicine' });
assert.equal(weeklySpec.signBadge, 'Phiếu khen');
assert.equal(medSpec.signBadge, 'Uống thuốc');
assert.equal('qrPayload' in weeklySpec, false);
assert.equal(JSON.stringify(weeklySpec).includes(st0.privateNote), false);
assert.equal(parseCustomQuizBoxes('12 + 8 = ? | 20').length, 6);
const a4Slips = buildA4PrintPagesHtml(cls, 'slips', 0);
assert.equal(a4Slips.includes(st0.privateNote), false, 'A4 printouts must never leak privateNote');
assert.ok(buildA4PrintPagesHtml(cls, 'ws_count', 1).includes('Đếm hình'));
assert.ok(buildA4PrintPagesHtml(cls, 'rewards', 0).includes('THẺ TÍCH 20 SAO'));

// 5. Standalone Extra-Class VietQR + WHO LMS + CSV Guard + Worker PII Scrubber + Undo
assert.ok(VIET_BANKS.length >= 25);
assert.equal(crc16CcittFalse('123456789'), '29B1');
const ext = getActiveExtraClass(), ex0 = ext.students[0];
const extFeeSpec = buildExtraCardSpec({ ...ext, bankCode: 'VCB', bankAccount: '0011009988776' }, ex0, 0, { subMode: 'tuition' });
assert.ok(extFeeSpec.qrPayload.qrString.includes('A000000727'));
assert.equal(JSON.stringify(extFeeSpec).includes(ex0.privateNote), false);
const qrRects = [];
drawRealQrOnCanvas({ fillStyle: '', strokeStyle: '', lineWidth: 1, fillRect: (...a) => qrRects.push(a), strokeRect() {} }, 0.4, 0.6, 96, extFeeSpec.qrPayload.qrString);
assert.ok(qrRects.slice(1).every(([x, y, w, h]) => Number.isInteger(x) && Number.isInteger(y) && w === h));

const refNow = new Date('2026-12-14T00:00:00Z');
assert.equal(classifyChildGrowth({ weightKg: 20.81, heightCm: 110, dob: '02/12/2021', gender: 'Nữ', refDate: refNow }).status, 'risk_overweight');
assert.ok(formatCsvWithBom([['Tên'], ['\n=CMD()']]).includes(`"'\n=CMD()"`));
assert.equal(scrubAccidentalPii('Cô cần mẫu mới, STK 0011009988776'), 'Cô cần mẫu mới, STK [CHE_SO]');
let sentTgBody = null;
const resOk = await handleFeedbackRequest(
  new Request('https://edu.minhtilab.com/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://edu.minhtilab.com', 'CF-Connecting-IP': '1.2.3.4' },
    body: JSON.stringify({ message: 'Thêm mẫu phiếu SĐT 0987654321', contact: 'Cô Lan', level: 'tieuhoc' }),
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

console.log('ALL V4.0 KAWAII CHIBI + CLASSROOM TV + A4 WORKSHEETS + ISOLATED EXTRA-CLASS TESTS PASSED!');
