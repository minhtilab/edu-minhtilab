// Unit & Edge-Case Tests for v6.2 Standalone 2-Section Weekend Homework Kawaii Chibi Cards
import assert from 'node:assert/strict';
import { detectWeekendStickerKind } from '../src/core/chibi-stickers.js';
import { renderWeekendKawaiiCard, tokenizeWkLine } from '../src/core/chibi-weekend.js';
import { formatWeekendEnetVietText, splitImportedWeekendLines } from '../src/plugins/02-daily-card/ingest-enetviet.js';
import { getInitialWeekendFields, stripBulletPrefix } from '../src/plugins/02-daily-card/weekend-pane.js';

// 1. 3-Tier Semantic Highlighting (Crimson Toán, Magenta Tiếng Việt & Quotes, Purple Phiếu cuối tuần, Navy Parentheses)
const tMath = tokenizeWkLine('Hoàn thành VBT Toán ( Bài 24, tiết 1 )');
assert.ok(tMath.some((t) => t.text === 'Toán' && t.col === '#e11d2e'), 'Toán must highlight crimson');
assert.ok(tMath.filter((t) => t.text.includes('24')).every((t) => t.col === '#102a68'), 'Parentheses must stay deep navy');

const tViet = tokenizeWkLine('Hoàn thành VBT Tiếng Việt ( hết tuần 13 )');
assert.ok(tViet.some((t) => t.text === 'Việt' && t.col === '#d81b60'), 'Tiếng Việt must highlight rose-magenta');

const tSheet = tokenizeWkLine('Hoàn thành phiếu cuối tuần.');
assert.ok(tSheet.some((t) => t.text === 'phiếu' && t.col === '#7e22ce'), 'phiếu cuối tuần must highlight purple');

const tQuote = tokenizeWkLine('Đọc bài “Sự tích hoa tỉ muội” và trả lời câu hỏi.');
assert.ok(tQuote.some((t) => t.text.includes('muội') && t.col === '#d81b60'), 'Quoted lesson title must highlight magenta');

// 2. Weekend Sticker Detection & Bullet Stripping
assert.equal(detectWeekendStickerKind('Hoàn thành VBT Toán ( Bài 24, tiết 1 )'), 'math_blue');
assert.equal(detectWeekendStickerKind('Hoàn thành VBT Tiếng Việt ( hết tuần 13 )'), 'viet_book');
assert.equal(detectWeekendStickerKind('Hoàn thành phiếu cuối tuần.'), 'clipboard');
assert.equal(detectWeekendStickerKind('Uống sữa tươi tại nhà'), 'milk');
assert.equal(stripBulletPrefix('✅ [✓] 1. Hoàn thành VBT Toán'), 'Hoàn thành VBT Toán');
assert.equal(stripBulletPrefix('⭐ ★ Đọc bài mới'), 'Đọc bài mới');

// 3. Smart 2-Section Word/PDF/OCR Splitter & eNetViet 2-Part Formatter
const split = splitImportedWeekendLines([
  'Phiếu dặn dò cuối tuần',
  '✅ 1. Hoàn thành VBT Toán Bài 24',
  '✓ 2. Hoàn thành phiếu cuối tuần',
  '♥ Chuẩn bị bài mới:',
  '★ Đọc bài “Sự tích hoa tỉ muội”',
  '⭐ Xem trước Bài 25 Toán',
]);
assert.equal(split.tasks.length, 2);
assert.equal(split.prep.length, 2);
assert.equal(split.tasks[0], 'Hoàn thành VBT Toán Bài 24');
assert.equal(split.prep[0], 'Đọc bài “Sự tích hoa tỉ muội”');

const enetTxt = formatWeekendEnetVietText({
  schoolName: 'TH Kim Đồng', className: 'Lớp 2A3', teacherName: 'Cô Linh',
  signTop: 'Dặn dò', signBottom: 'Cuối tuần',
  tasks: split.tasks, prepTitle: 'Chuẩn bị bài mới:', prep: split.prep,
});
assert.ok(enetTxt.includes('1. BÀI TẬP HOÀN THÀNH CUỐI TUẦN'));
assert.ok(enetTxt.includes('2. CHUẨN BỊ BÀI MỚI'));

// 4. Preschool vs Primary Level Defaults & 4 Layout Edge Cases (Full, 0-Prep, Prep-Only, B&W Laser Print)
assert.equal(getInitialWeekendFields({ level: 'tieuhoc', textbook: 'kntt' }).wkPrepTitle, 'Chuẩn bị bài mới:');
assert.equal(getInitialWeekendFields({ level: 'mamnon' }).wkPrepTitle, 'Chuẩn bị sáng Thứ Hai:');

const noopGrad = { addColorStop() {} };
const mockCtx = new Proxy({ measureText: (t) => ({ width: String(t).length * 24 }), createLinearGradient: () => noopGrad }, {
  get(t, k) { return k in t ? t[k] : () => {}; },
  set(t, k, v) { t[k] = v; return true; },
});
const cvFull = { width: 0, height: 0, getContext: () => mockCtx };
const cvNoPrep = { width: 0, height: 0, getContext: () => mockCtx };
const cvPrepOnly = { width: 0, height: 0, getContext: () => mockCtx };
const cvBw = { width: 0, height: 0, getContext: () => mockCtx };

renderWeekendKawaiiCard(cvFull, { lines: ['Bài 1', 'Bài 2', 'Bài 3'], prepLines: ['Đọc bài 1', 'Xem bài 2'] });
renderWeekendKawaiiCard(cvNoPrep, { lines: ['Bài 1', 'Bài 2', 'Bài 3'], prepLines: [] });
renderWeekendKawaiiCard(cvPrepOnly, { lines: [], prepLines: ['Đọc bài 1', 'Xem bài 2'] });
renderWeekendKawaiiCard(cvBw, { lines: ['Bài 1', 'Bài 2'], prepLines: ['Đọc bài 1'], bwPrint: true });

assert.equal(cvFull.width, 1440);
assert.ok(cvFull.height > 1400, '2-section Weekend card must have tall portrait height');
assert.ok(cvFull.height - cvNoPrep.height >= 260, 'Clearing Next-Week Prep must hide cloud and shrink height');
assert.ok(cvFull.height - cvPrepOnly.height >= 550, 'Prep-only card must omit upper [✓] boxes without dummy placeholder');
assert.equal(cvBw.width, 1080, 'Monochrome print mode must render 1080px Canon 2900 sheet');
console.log('ALL V6.2 STANDALONE 2-SECTION WEEKEND CARD TESTS PASSED!');
