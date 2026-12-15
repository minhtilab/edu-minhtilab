// Printable A4 Studio: 4-Up Parent Slips, Pre-Primary / Grade 1-2 Worksheets, Cubby/Notebook Labels & 20-Star Reward Cards
import { escHtml } from '../../core/safe-dom.js';
import { CUBBY_AVATARS } from '../../core/seed-data.js';

const WS_ICONS = ['🍎', '⭐', '🐰', '🍓', '🌸', '🦆', '🐟', '🎈'];
const VIET_SETS = [
  [
    ['a / ă / â', 'Con n...i vàng', 'Vầng tr...ng tròn', 'Cái c...n đòn', 'Cây tre tr...m đốt'],
    ['b / d / đ', 'Quả ...óng tròn', 'Con ...ê trắng', 'Đèn ...ỏ dừng lại', 'Cặp ...a đi học'],
    ['o / ô / ơ', 'Con ...ng chăm chỉ', 'Bắp ng... non', 'Sợi t... hồng', 'Chùm nh... chín'],
    ['c / k / q', 'Con ...á vàng', 'Cái ...éo nhỏ', 'Hộp ...uà xinh', 'Cây ...ầu vồng'],
  ],
  [
    ['a / ă / â', 'Hoa m...i vàng', 'Búp m...ng tre', 'Đám m...y trắng', 'Đôi ch...n xinh'],
    ['b / d / đ', 'Con ...ướm xinh', 'Quả ...ưa hấu', 'Con ...ường làng', 'Bông ...èo trôi'],
    ['o / ô / ơ', 'Con v...i lớn', 'Cái x... nước', 'Quả m... vàng', 'Chiếc n... xinh'],
    ['c / k / q', 'Con ...ò trắng', 'Viên ...ẹo ngọt', 'Quả ...uýt chín', 'Dòng ...ênh xanh'],
  ],
];

function seededInt(seed, step, min, max) {
  const x = Math.abs(Math.sin(seed * 97 + step * 31) * 10000);
  return min + (Math.floor(x) % (max - min + 1));
}

function renderParentSlip(cls, st, i) {
  const bodyLine = cls.level === 'mamnon'
    ? `<div>• Sinh hoạt: <b>${escHtml(st.mnEat || 'Ăn hết suất')}</b> • <b>${escHtml(st.mnSleep || 'Ngủ sâu giấc')}</b> (★ ${st.stars || 0} Hoa)</div>`
    : `<div>• Mức TT27: <b>${escHtml(st.levelCode || 'T')}</b> | TV: <b>${escHtml(st.viet || '-')}</b> | Toán: <b>${escHtml(st.math || '-')}</b>${(cls.grade || 2) <= 2 ? ` | TN&amp;XH: <b>${escHtml(st.subjectsTHC?.tnxh || st.levelCode || 'T')}</b>` : (st.eng ? ` | TA: <b>${escHtml(st.eng)}</b>` : '')}</div>`;
  return `<div class="edu-print-slip">
    <div style="font-weight:700;font-size:12px;border-bottom:1px solid #000;padding-bottom:4px;margin-bottom:6px;">${escHtml(cls.schoolName.toUpperCase())} • ${escHtml(cls.className.toUpperCase())} (Phiếu #${i + 1})</div>
    <div style="font-weight:700;font-size:15px;margin-bottom:5px;">Học sinh: ${escHtml(st.name)} <span style="font-weight:400;font-size:12px;">(Tổ ${st.groupNo || 1})</span></div>
    ${bodyLine}
    <div style="margin-top:4px;">• Nhận xét của cô: ${escHtml(st.comment || '')}</div>
    <div style="margin-top:8px;text-align:right;font-style:italic;font-size:12px;">GV: ${escHtml(cls.teacherName)}</div>
  </div>`;
}

function renderLabelCard(cls, st, i) {
  const av = st.avatar || CUBBY_AVATARS[i % CUBBY_AVATARS.length];
  const isMn = cls.level === 'mamnon';
  return `<div class="edu-print-slip" style="border:2px solid #0f172a;border-radius:12px;padding:10px;">
    <div style="display:flex;align-items:center;gap:10px;">
      <div style="font-size:32px;line-height:1;border:1.5px dashed #64748b;border-radius:10px;padding:6px;">${escHtml(av)}</div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:10.5px;font-weight:700;color:#334155;">${escHtml(cls.schoolName.toUpperCase())}</div>
        <div style="font-size:15.5px;font-weight:800;color:#000;margin:2px 0;">${escHtml(st.name)}${st.nickname ? ` (${escHtml(st.nickname)})` : ''}</div>
        <div style="font-size:12px;font-weight:600;">Lớp: <b>${escHtml(cls.className)}</b> ${isMn ? '• Thẻ Tủ Đồ & Ca Cốc' : '• Vở: ............................'}</div>
        ${isMn ? '' : '<div style="font-size:11.5px;margin-top:2px;">Năm học: 2026 – 2027</div>'}
      </div>
    </div>
  </div>`;
}

function renderRewardCard(cls, st, i) {
  const stars20 = Array.from({ length: 20 }, (_, k) =>
    `<span style="display:inline-flex;align-items:center;justify-content:center;border:1.5px solid #0f172a;border-radius:6px;padding:3px 0;font-size:11.5px;font-weight:700;">☆ ${k + 1}</span>`
  ).join('');
  return `<div class="edu-print-slip" style="border:2px dashed #0f172a;border-radius:12px;padding:11px;">
    <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-weight:800;font-size:13px;border-bottom:1px solid #000;padding-bottom:4px;margin-bottom:6px;">
      <span>🌟 THẺ TÍCH 20 SAO ĐỔI QUÀ</span><span>${escHtml(cls.className)} (#${i + 1})</span>
    </div>
    <div style="font-weight:800;font-size:15px;margin-bottom:6px;">Con: ${escHtml(st.name)} <span style="font-weight:500;font-size:12px;">(${escHtml(cls.teacherName)})</span></div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:6px;">${stars20}</div>
    <div style="font-size:11px;font-weight:600;">🎁 Mốc 10 sao: Sticker khen • 🏆 Đủ 20 sao: Đổi quà bí mật của cô!</div>
  </div>`;
}

function renderWorksheetBody(cls, kind, seed) {
  const hdr = `<div style="border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:12px;display:flex;justify-content:space-between;font-size:13px;">
    <div><b>${escHtml(cls.schoolName)} • ${escHtml(cls.className)}</b><br/>Họ và tên con: ........................................................</div>
    <div style="text-align:right;"><b>PHIẾU BÀI TẬP RÈN LUYỆN (Đề #${seed + 1})</b><br/>Ngày ...... / ...... / 2026 • Điểm / Nhận xét: ...............</div>
  </div>`;

  if (kind === 'ws_count') {
    const items = Array.from({ length: 6 }, (_, i) => {
      const cnt = seededInt(seed + 1, i + 1, 2, 9);
      const ic = WS_ICONS[(seed + i) % WS_ICONS.length];
      const opts = [...new Set([cnt, Math.max(1, cnt - 1), Math.min(10, cnt + 1), cnt === 9 ? 7 : 9])].slice(0, 3).sort((a, b) => a - b);
      return `<div style="border:1.5px solid #000;border-radius:10px;padding:10px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:6px;">Bài ${i + 1}: Đếm hình và khoanh tròn số đúng</div>
        <div style="font-size:24px;letter-spacing:4px;min-height:38px;margin-bottom:8px;">${ic.repeat(cnt)}</div>
        <div style="display:flex;gap:14px;">${opts.map((n) => `<span style="border:1.8px solid #000;border-radius:999px;width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;">${n}</span>`).join('')}</div>
      </div>`;
    }).join('');
    return `${hdr}<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">${items}</div>
      <div style="margin-top:12px;border:1.5px dashed #000;border-radius:10px;padding:10px;font-size:14px;"><b>Bài tập tô nét số:</b>   1   2   3   4   5   6   7   8   9   10</div>`;
  }

  if (kind === 'ws_viet') {
    const boxes = VIET_SETS[seed % VIET_SETS.length].map(([pair, ...words], idx) => `
      <div style="border:1.5px solid #000;border-radius:10px;padding:10px;">
        <div style="font-weight:800;font-size:13.5px;margin-bottom:6px;">Câu ${idx + 1}: Điền chữ (${escHtml(pair)}) vào chỗ chấm</div>
        ${words.map((w) => `<div style="font-size:14.5px;line-height:1.9;">• ${escHtml(w)}</div>`).join('')}
      </div>`).join('');
    return `${hdr}<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">${boxes}</div>
      <div style="margin-top:12px;border:1.5px dashed #000;border-radius:10px;padding:10px;font-size:14px;line-height:2.1;">
        <b>Luyện viết dòng sạch đẹp:</b><br/>Em yêu trường em với bao bạn thân và cô giáo hiền.<br/>........................................................................................................................
      </div>`;
  }

  const probs = Array.from({ length: 12 }, (_, i) => {
    const isAdd = (i + seed) % 2 === 0;
    const a = seededInt(seed + 2, i + 3, 4, 12), b = seededInt(seed + 5, i + 7, 2, 8);
    const expr = isAdd ? `${a} + ${b}` : `${a + b} − ${a}`;
    return `<div style="border:1.5px solid #000;border-radius:8px;padding:9px 12px;font-size:16px;font-weight:700;display:flex;justify-content:space-between;"><span>${expr} =</span><span>[ &nbsp;&nbsp;&nbsp;&nbsp; ]</span></div>`;
  }).join('');
  return `${hdr}<div style="font-weight:700;margin-bottom:8px;">Phần 1: Tính nhẩm thật nhanh và viết kết quả vào ô trống</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">${probs}</div>
    <div style="margin-top:12px;border:1.5px solid #000;border-radius:10px;padding:10px;font-size:14px;">
      <b>Phần 2 (Toán có lời văn):</b> Tổ 1 trồng được <b>${7 + (seed % 5)}</b> cây hoa, Tổ 2 trồng được <b>${6 + (seed % 4)}</b> cây hoa. Hỏi cả hai tổ trồng được tất cả bao nhiêu cây hoa?<br/><br/>
      Bài giải: ...............................................................................................................<br/>
      Phép tính: [ &nbsp;&nbsp;&nbsp; ]  +  [ &nbsp;&nbsp;&nbsp; ]  =  [ &nbsp;&nbsp;&nbsp; ] (cây) &nbsp;&nbsp;•&nbsp;&nbsp; Đáp số: .............. cây hoa.
    </div>`;
}

export function buildA4PrintPagesHtml(cls, printKind = 'slips', wsSeed = 0) {
  if (printKind.startsWith('ws_')) {
    return `<section class="edu-print-page" style="display:block;">${renderWorksheetBody(cls, printKind, wsSeed)}</section>`;
  }
  const perPage = printKind === 'labels' ? 8 : 4;
  const renderer = printKind === 'labels' ? renderLabelCard : printKind === 'rewards' ? renderRewardCard : renderParentSlip;
  const pages = [];
  for (let i = 0; i < cls.students.length; i += perPage) {
    const chunk = cls.students.slice(i, i + perPage);
    const rowRule = printKind === 'labels' ? ' style="grid-template-rows:repeat(4,1fr);"' : '';
    pages.push(`<section class="edu-print-page"${rowRule}>${chunk.map((st, k) => renderer(cls, st, i + k)).join('')}</section>`);
  }
  return pages.join('');
}

export function buildA4PreviewHtml(cls, printKind = 'slips', wsSeed = 0) {
  if (printKind.startsWith('ws_')) {
    return `<div style="border:1.5px solid #334155;border-radius:10px;padding:12px;background:#fff;color:#000;">${renderWorksheetBody(cls, printKind, wsSeed)}</div>`;
  }
  const renderer = printKind === 'labels' ? renderLabelCard : printKind === 'rewards' ? renderRewardCard : renderParentSlip;
  return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
    ${cls.students.slice(0, 4).map((st, i) => `<div style="background:#fff;color:#000;font-size:12px;">${renderer(cls, st, i)}</div>`).join('')}
  </div>`;
}
