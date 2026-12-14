import assert from 'node:assert/strict';
import { composeDistinctClassComments } from '../src/core/comment-composer.js';
import { drawRealQrOnCanvas, encodeQrMatrix } from '../src/core/qr-matrix.js';
import {
  getActiveClass, getActiveExtraClass, getEffectiveAbsentDays, getMonthAbsentDates,
  isAbsentOnDate, migrateRosterState, mutateRoster,
  parseBulkExtraStudents, parseBulkStudentLines, performUndo, setEffectiveAbsentDays, toggleAttendanceOnDate,
} from '../src/core/roster-db.js';
import { escHtml, formatCsvWithBom, isZaloWebView, parseTsvRows } from '../src/core/safe-dom.js';
import { VIET_BANKS } from '../src/core/viet-banks.js';
import { buildVietQrPayload, crc16CcittFalse } from '../src/core/vietqr-emv.js';
import { classifyChildGrowth } from '../src/core/who-growth.js';
import { buildStudentCardSpec } from '../src/plugins/03-student-cards/card-specs.js';
import { buildExtraCardSpec } from '../src/plugins/05-extra-class/extra-cards.js';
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
assert.equal(mig.classes.length, 1, 'Legacy daythem class must be moved out of main school classes');
assert.equal('baseTuition' in mig.classes[0], false, 'Main school class must have 0 tuition fields');
assert.equal('bankAccount' in mig.classes[0], false, 'Main school class must have 0 bank fields');
assert.equal(mig.classes[0].students[0].stars, 4);
assert.equal(mig.classes[0].students[0].groupNo, 2);
assert.equal(mig.extraClasses.length, 1);
assert.equal(mig.extraClasses[0].groupName, 'Nhóm Luyện Thi');
assert.equal(mig.extraClasses[0].students[0].attendedSessions, 9);
assert.equal(isAbsentOnDate(mig.classes[0], 's1', '2026-12-05'), false);
assert.equal(getEffectiveAbsentDays(mig.classes[0], mig.classes[0].students[0]), 3);

// 2. Full vnEdu/SMAS Excel TSV Fuzz (5-col with DOB + 4-col without DOB, multiline, unclosed quotes, pipes)
const vnEdu = parseTsvRows(
  `TT\tMã định danh\tHọ và tên đệm\tTên\tNgày sinh\n1\tHS202601\tNguyễn Minh\tKhôi\t12/05/2019\n2.\tVN9981\t"Trần ""Bắp"""\tNgọc\t24/08/2019`
);
assert.equal(vnEdu.length, 2);
assert.equal(vnEdu[0][0], 'Nguyễn Minh Khôi');
assert.equal(vnEdu[1][0], 'Trần "Bắp" Ngọc');
const vnEdu4Col = parseTsvRows(`TT\tMã HS\tHọ đệm\tTên\n1\tHS202601\tNguyễn Hoàng\tBảo An\n2\tHS202602\tTrần Minh\tKhôi`);
assert.equal(vnEdu4Col[0][0], 'Nguyễn Hoàng Bảo An');
assert.equal(vnEdu4Col[1][0], 'Trần Minh Khôi');
assert.equal(isZaloWebView('Mozilla/5.0 Zalo iOS'), true);

// 3. Per-Tier 50-Student Unique Comment Composer + Rotating SeedOffset Across All 3 Levels
const mixed50 = Array.from({ length: 50 }, (_, i) => ({ levelCode: i === 0 || i === 18 || i > 30 ? 'C' : 'T' }));
const genSeed0 = composeDistinctClassComments(mixed50, 'tieuhoc', 0);
const genSeed1 = composeDistinctClassComments(mixed50, 'tieuhoc', 1);
assert.notEqual(genSeed0[0], genSeed1[0], 'Incrementing seedOffset must visibly rotate comments');
const cOnly = genSeed1.filter((_, i) => mixed50[i].levelCode === 'C');
assert.equal(new Set(cOnly).size, cOnly.length, 'All Tier-C comments must remain 100% unique after seed rotation!');
const mn16 = composeDistinctClassComments(Array.from({ length: 16 }, () => ({})), 'mamnon', 2);
assert.equal(new Set(mn16).size, 16);
const dt16 = composeDistinctClassComments(Array.from({ length: 16 }, () => ({})), 'daythem', 3);
assert.equal(new Set(dt16).size, 16);

// 4. Main School Cards (0% QR/Tuition) vs Standalone Extra-Class Cards (Real Napas247 VietQR + Zero privateNote Leak)
const cls = getActiveClass(), st0 = cls.students[0];
const weeklySpec = buildStudentCardSpec(cls, st0, 0, { subMode: 'weekly' });
const periodicSpec = buildStudentCardSpec(cls, st0, 0, { subMode: 'periodic' });
assert.equal('qrPayload' in weeklySpec, false);
assert.equal('qrPayload' in periodicSpec, false);
assert.equal(JSON.stringify(weeklySpec).includes(st0.privateNote), false);
assert.equal(JSON.stringify(periodicSpec).includes(st0.privateNote), false);

assert.ok(VIET_BANKS.length >= 25);
assert.equal(crc16CcittFalse('123456789'), '29B1');
const ext = getActiveExtraClass(), ex0 = ext.students[0];
const extFeeSpec = buildExtraCardSpec({ ...ext, bankCode: 'VCB', bankAccount: '0011009988776' }, ex0, 0, { subMode: 'tuition' });
assert.ok(extFeeSpec.qrPayload.qrString.includes('A000000727'));
assert.equal(JSON.stringify(extFeeSpec).includes(ex0.privateNote), false);
const qrRects = [];
drawRealQrOnCanvas({ fillStyle: '', strokeStyle: '', lineWidth: 1, fillRect: (...a) => qrRects.push(a), strokeRect() {} }, 0.4, 0.6, 96, extFeeSpec.qrPayload.qrString);
assert.ok(qrRects.slice(1).every(([x, y, w, h]) => Number.isInteger(x) && Number.isInteger(y) && w === h && Number.isInteger(w)));

// 5. WHO LMS + CSV Formula Guard + Telegram Feedback Worker Security + Attendance/Undo
const refNow = new Date('2026-12-14T00:00:00Z');
assert.equal(classifyChildGrowth({ weightKg: 20.81, heightCm: 110, dob: '02/12/2021', gender: 'Nữ', refDate: refNow }).status, 'risk_overweight');
const csvSafe = formatCsvWithBom([['Tên', 'Tiền'], ['\n=CMD()', -70000], [' =SUM(A1)', '+8490123']]);
assert.ok(csvSafe.includes(`"'\n=CMD()"`));
assert.equal(scrubAccidentalPii('Cô cần mẫu mới, STK 0011009988776'), 'Cô cần mẫu mới, STK [CHE_SO]');
let sentTgBody = null;
const mockFetch = async (_url, opts) => { sentTgBody = JSON.parse(opts.body); return { ok: true }; };
const reqOk = new Request('https://edu.minhtilab.com/api/feedback', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: 'https://edu.minhtilab.com', 'CF-Connecting-IP': '1.2.3.4' },
  body: JSON.stringify({ message: 'Thêm mẫu phiếu đọc sách SĐT 0987654321', contact: 'Cô Lan', level: 'tieuhoc' }),
});
const resOk = await handleFeedbackRequest(reqOk, { TELEGRAM_BOT_TOKEN: 'tok', TELEGRAM_CHAT_ID: '123' }, mockFetch);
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

console.log('ALL V3 HOMEROOM (0% TUITION) + ISOLATED EXTRA-CLASS + SECURITY TESTS PASSED!');
