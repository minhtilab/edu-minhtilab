import assert from 'node:assert/strict';
import { composeDistinctClassComments } from '../src/core/comment-composer.js';
import { drawRealQrOnCanvas, encodeQrMatrix } from '../src/core/qr-matrix.js';
import {
  getActiveClass, getEffectiveAbsentDays, getMonthAbsentDates,
  isAbsentOnDate, migrateRosterState, mutateRoster,
  parseBulkStudentLines, performUndo, setEffectiveAbsentDays, toggleAttendanceOnDate,
} from '../src/core/roster-db.js';
import { escHtml, isZaloWebView, parseTsvRows } from '../src/core/safe-dom.js';
import { VIET_BANKS } from '../src/core/viet-banks.js';
import { buildVietQrPayload, crc16CcittFalse } from '../src/core/vietqr-emv.js';
import { classifyChildGrowth } from '../src/core/who-growth.js';
import { buildStudentCardSpec } from '../src/plugins/03-student-cards/card-specs.js';
import { formatCsvWithBom } from '../src/plugins/04-export-print/view.js';
import { handleFeedbackRequest, scrubAccidentalPii } from '../src/worker/index.mjs';

// 1. XSS + Malformed attendance TypeError Guard + v1 absentDays & 0đ baseTuition Migration
assert.equal(
  escHtml(`Trường MN "Hoa Hồng" <script>alert('xss')</script>`),
  'Trường MN &quot;Hoa Hồng&quot; &lt;script&gt;alert(&#39;xss&#39;)&lt;/script&gt;'
);
const mig = migrateRosterState({
  activeClassId: 'missing',
  classes: [{
    id: 'c1', level: 'tieuhoc', baseTuition: 0, totalSessions: 12,
    mealDays: '<img src=x>',
    attendance: { '2026-12': { s1: 12345 } },
    students: [{ id: 's1', name: 'Bé An', note: 'Bố mẹ ly thân', absentDays: 3, tutorSessions: '"><svg>' }],
  }],
});
assert.equal(mig.classes[0].baseTuition, 0);
assert.equal(mig.classes[0].students[0].tutorSessions, 12);
assert.equal(isAbsentOnDate(mig.classes[0], 's1', '2026-12-05'), false);
assert.equal(getEffectiveAbsentDays(mig.classes[0], mig.classes[0].students[0]), 3);

// 2. Full vnEdu/SMAS Excel TSV Fuzz (5-col with DOB + 4-col without DOB, multiline, unclosed quotes, pipes)
const vnEdu = parseTsvRows(
  `TT\tMã định danh\tHọ và tên đệm\tTên\tNgày sinh\n1\tHS202601\tNguyễn Minh\tKhôi\t12/05/2019\n2.\tVN9981\t"Trần ""Bắp"""\tNgọc\t24/08/2019`
);
assert.equal(vnEdu.length, 2);
assert.equal(vnEdu[0][0], 'Nguyễn Minh Khôi');
assert.equal(vnEdu[0][1], '12/05/2019');
assert.equal(vnEdu[1][0], 'Trần "Bắp" Ngọc');

const vnEdu4Col = parseTsvRows(`TT\tMã HS\tHọ đệm\tTên\n1\tHS202601\tNguyễn Hoàng\tBảo An\n2\tHS202602\tTrần Minh\tKhôi`);
assert.equal(vnEdu4Col.length, 2);
assert.equal(vnEdu4Col[0][0], 'Nguyễn Hoàng Bảo An');
assert.equal(vnEdu4Col[1][0], 'Trần Minh Khôi');

const unclosed1Col = parseTsvRows(`1. Nguyễn Văn A\n2. "Trần Bảo Ngọc\n3. Lê Hoàng Bách\n36`);
assert.equal(unclosed1Col.length, 3);
assert.equal(unclosed1Col[1][0], 'Trần Bảo Ngọc');
assert.equal(unclosed1Col[2][0], 'Lê Hoàng Bách');

const multiLineExcel = parseTsvRows(`1\t7 Hằng\t12/05/2019\t"Nữ\n(Bán trú)"\tMẹ Hằng`);
assert.equal(multiLineExcel.length, 1);
assert.equal(multiLineExcel[0][0], '7 Hằng');
assert.equal(multiLineExcel[0][2], 'Nữ (Bán trú)');

const csvPipes = parseTsvRows(`Nguyễn Văn A, 12/05/2019, "Toán 9 | Việt 10 | Anh 10"`);
assert.equal(csvPipes[0][0], 'Nguyễn Văn A');
assert.equal(isZaloWebView('Mozilla/5.0 Zalo iOS'), true);

// 3. Per-Tier 50-Student Unique Comment Composer (Including Mixed Tier C at idx 0 & idx 18 + DayThem)
const mixed50 = Array.from({ length: 50 }, (_, i) => ({ levelCode: i === 0 || i === 18 || i > 30 ? 'C' : 'T' }));
const gen50 = composeDistinctClassComments(mixed50, 'tieuhoc');
assert.notEqual(gen50[0], gen50[18]);
const cOnly = gen50.filter((_, i) => mixed50[i].levelCode === 'C');
assert.equal(new Set(cOnly).size, cOnly.length, 'All Tier-C comments in 50-student class must be 100% unique!');
const dt16 = composeDistinctClassComments(Array.from({ length: 16 }, () => ({})), 'daythem');
assert.equal(new Set(dt16).size, 16);

// 4. Real Napas247 VietQR + Strict Integer-Pixel QR Canvas + WHO LMS + Newline CSV Formula Guard
assert.ok(VIET_BANKS.length >= 25);
assert.equal(crc16CcittFalse('123456789'), '29B1');
const vqr = buildVietQrPayload({ bankCode: 'VCB', account: '0011 0099-88776', amount: 1900000, memo: 'HP Bé Nguyễn Minh Khôi 2A3' });
assert.ok(encodeQrMatrix(vqr.payload).length >= 41);
const qrRects = [];
drawRealQrOnCanvas({ fillStyle: '', strokeStyle: '', lineWidth: 1, fillRect: (...a) => qrRects.push(a), strokeRect() {} }, 0.4, 0.6, 96, vqr.payload);
assert.ok(qrRects.slice(1).every(([x, y, w, h]) => Number.isInteger(x) && Number.isInteger(y) && w === h && Number.isInteger(w)));

const refNow = new Date('2026-12-14T00:00:00Z');
assert.equal(classifyChildGrowth({ weightKg: 20.81, heightCm: 110, dob: '02/12/2021', gender: 'Nữ', refDate: refNow }).status, 'risk_overweight');

const csvSafe = formatCsvWithBom([['Tên', 'Tiền'], ['\n=CMD()', -70000], [' =SUM(A1)', '+8490123']]);
assert.ok(csvSafe.includes(`"'\n=CMD()"`));
assert.ok(csvSafe.includes(`","-70000"`));
assert.ok(csvSafe.includes(`"' =SUM(A1)"`));

// 5. Stage 3 Cloudflare Worker Telegram Proxy Security (PII Scrubber + Honeypot + Secret Forward)
assert.equal(scrubAccidentalPii('Cô cần mẫu mới, STK 0011009988776'), 'Cô cần mẫu mới, STK [CHE_SO]');
let sentTgBody = null;
const mockFetch = async (_url, opts) => { sentTgBody = JSON.parse(opts.body); return { ok: true }; };
const reqOk = new Request('https://edu.minhtilab.com/api/feedback', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: 'https://edu.minhtilab.com', 'CF-Connecting-IP': '1.2.3.4' },
  body: JSON.stringify({ message: 'Thêm mẫu phiếu lễ tổng kết SĐT 0987654321', contact: 'Cô Lan', level: 'mamnon' }),
});
const resOk = await handleFeedbackRequest(reqOk, { TELEGRAM_BOT_TOKEN: 'tok', TELEGRAM_CHAT_ID: '123' }, mockFetch);
assert.equal(resOk.status, 200);
assert.ok(sentTgBody.text.includes('[CHE_SO]'));

// Attendance & Undo sanity
const cls = getActiveClass(), st0 = cls.students[0];
toggleAttendanceOnDate(cls, st0, '2026-12-04');
setEffectiveAbsentDays(cls, st0, 2, '2026-12');
assert.equal(getEffectiveAbsentDays(cls, st0, '2026-12'), 2);
assert.ok(getMonthAbsentDates(cls, st0.id, '2026-12').includes('04/12'));
const scoreSpec = buildStudentCardSpec(cls, st0, 0, { subMode: 'scores' });
assert.equal(JSON.stringify(scoreSpec).includes(st0.privateNote), false);
assert.equal(parseBulkStudentLines('1. Hoàng Bảo Châu | 10/10/2019 | Nữ | Mẹ Châu')[0].parentZalo, 'Mẹ Châu');
const n0 = getActiveClass().students.length;
mutateRoster((s) => { s.classes[0].students.pop(); }, { undoLabel: 'Xóa' });
performUndo();
assert.equal(getActiveClass().students.length, n0);

console.log('ALL STAGE 1 + STAGE 2 + STAGE 3 FINAL AUDIT TESTS PASSED!');
