// Printable A4 Studio v7.1.9: 4-Up Parent Slips, Worksheets, Cubby Labels, Preschool 20-Flower Cards & Empty-State Guides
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
    ? `<div>• Sinh hoạt: <b>${escHtml(st.mnEat || 'Ăn hết suất')}</b> • <b>${escHtml(st.mnSleep || 'Ngủ sâu giấc')}</b> (${st.stars || 0} Hoa)</div>`
    : `<div>• Mức TT27: <b>${escHtml(st.levelCode || 'T')}</b> | TV: <b>${escHtml(st.viet || '-')}</b> | Toán: <b>${escHtml(st.math || '-')}</b>${(cls.grade || 2) <= 2 ? ` | TN&amp;XH: <b>${escHtml(st.subjectsTHC?.tnxh || st.levelCode || 'T')}</b>` : (st.eng ? ` | TA: <b>${escHtml(st.eng)}</b>` : '')}</div>`;
  return `<div class="edu-print-slip">
    <div class="edu-ws-slip-hdr"><span>${escHtml(cls.schoolName.toUpperCase())} • ${escHtml(cls.className.toUpperCase())}</span><span>Phiếu #${i + 1}</span></div>
    <div class="edu-ws-slip-name">${cls.level === 'mamnon' ? 'Bé' : 'Học sinh'}: ${escHtml(st.name)} <span class="edu-ws-slip-sub">(Tổ ${st.groupNo || 1})</span></div>
    ${bodyLine}
    <div class="edu-ws-slip-cmt">• Nhận xét của cô: ${escHtml(st.comment || '')}</div>
    <div class="edu-ws-slip-sign">GV: ${escHtml(cls.teacherName)}</div>
  </div>`;
}

function renderLabelCard(cls, st, i) {
  const av = st.avatar || CUBBY_AVATARS[i % CUBBY_AVATARS.length];
  const isMn = cls.level === 'mamnon';
  return `<div class="edu-print-slip edu-ws-label-card">
    <div class="u-flex-row">
      <div class="edu-ws-avatar">${escHtml(av)}</div>
      <div class="u-grow">
        <div class="edu-ws-school">${escHtml(cls.schoolName.toUpperCase())}</div>
        <div class="edu-ws-slip-name">${escHtml(st.name)}${st.nickname ? ` (${escHtml(st.nickname)})` : ''}</div>
        <div>Lớp: <b>${escHtml(cls.className)}</b> ${isMn ? '• Thẻ Tủ Đồ & Ca Cốc' : '• Vở: ............................'}</div>
        ${isMn ? '' : '<div class="edu-ws-slip-sub">Năm học: 2026 – 2027</div>'}
      </div>
    </div>
  </div>`;
}

function renderRewardCard(cls, st, i) {
  const isMn = cls.level === 'mamnon';
  const sym = isMn ? '✿' : '☆';
  const unit = isMn ? 'hoa' : 'sao';
  const cells = Array.from({ length: 20 }, (_, k) => `<span class="edu-ws-star-box">${sym} ${k + 1}</span>`).join('');
  return `<div class="edu-print-slip edu-ws-reward-card">
    <div class="edu-ws-slip-hdr"><span>${isMn ? 'THẺ TÍCH 20 HOA BÉ NGOAN' : 'THẺ TÍCH 20 SAO ĐỔI QUÀ'}</span><span>${escHtml(cls.className)} (#${i + 1})</span></div>
    <div class="edu-ws-slip-name">Con: ${escHtml(st.name)} <span class="edu-ws-slip-sub">(${escHtml(cls.teacherName)})</span></div>
    <div class="edu-ws-star-grid">${cells}</div>
    <div class="edu-ws-slip-sub"><b>Mốc 10 ${unit}:</b> Sticker khen • <b>Đủ 20 ${unit}:</b> Đổi quà đặc biệt của cô!</div>
  </div>`;
}

function renderWorksheetBody(cls, kind, seed) {
  const hdr = `<div class="edu-ws-hdr">
    <div><b>${escHtml(cls.schoolName)} • ${escHtml(cls.className)}</b><br/>Họ và tên con: ........................................................</div>
    <div class="edu-ws-hdr-right"><b>PHIẾU BÀI TẬP RÈN LUYỆN (Đề #${seed + 1})</b><br/>Ngày ...... / ...... / 2026 • Điểm / Nhận xét: ...............</div>
  </div>`;

  if (kind === 'ws_count') {
    const items = Array.from({ length: 6 }, (_, i) => {
      const cnt = seededInt(seed + 1, i + 1, 2, 9);
      const ic = WS_ICONS[(seed + i) % WS_ICONS.length];
      const opts = [...new Set([cnt, Math.max(1, cnt - 1), Math.min(10, cnt + 1), cnt === 9 ? 7 : 9])].slice(0, 3).sort((a, b) => a - b);
      return `<div class="edu-ws-box">
        <div class="edu-ws-box-title">Bài ${i + 1}: Đếm hình và khoanh tròn số đúng</div>
        <div class="edu-ws-icons">${ic.repeat(cnt)}</div>
        <div class="edu-ws-opts">${opts.map((n) => `<span class="edu-ws-circle">${n}</span>`).join('')}</div>
      </div>`;
    }).join('');
    return `${hdr}<div class="edu-ws-grid-2">${items}</div>
      <div class="edu-ws-dashed"><b>Bài tập tô nét số:</b>   1   2   3   4   5   6   7   8   9   10</div>`;
  }

  if (kind === 'ws_viet') {
    const boxes = VIET_SETS[seed % VIET_SETS.length].map(([pair, ...words], idx) => `
      <div class="edu-ws-box">
        <div class="edu-ws-box-title">Câu ${idx + 1}: Điền chữ (${escHtml(pair)}) vào chỗ chấm</div>
        ${words.map((w) => `<div class="edu-ws-line">• ${escHtml(w)}</div>`).join('')}
      </div>`).join('');
    return `${hdr}<div class="edu-ws-grid-2">${boxes}</div>
      <div class="edu-ws-dashed">
        <b>Luyện viết dòng sạch đẹp:</b><br/>Em yêu trường em với bao bạn thân và cô giáo hiền.<br/>........................................................................................................................
      </div>`;
  }

  const probs = Array.from({ length: 12 }, (_, i) => {
    const isAdd = (i + seed) % 2 === 0;
    const a = seededInt(seed + 2, i + 3, 4, 12), b = seededInt(seed + 5, i + 7, 2, 8);
    const expr = isAdd ? `${a} + ${b}` : `${a + b} − ${a}`;
    return `<div class="edu-ws-math-cell"><span>${expr} =</span><span>[ &nbsp;&nbsp;&nbsp;&nbsp; ]</span></div>`;
  }).join('');
  return `${hdr}<div class="edu-ws-box-title">Phần 1: Tính nhẩm thật nhanh và viết kết quả vào ô trống</div>
    <div class="edu-ws-grid-3">${probs}</div>
    <div class="edu-ws-box u-mt-12">
      <b>Phần 2 (Toán có lời văn):</b> Tổ 1 trồng được <b>${7 + (seed % 5)}</b> cây hoa, Tổ 2 trồng được <b>${6 + (seed % 4)}</b> cây hoa. Hỏi cả hai tổ trồng được tất cả bao nhiêu cây hoa?<br/><br/>
      Bài giải: ...............................................................................................................<br/>
      Phép tính: [ &nbsp;&nbsp;&nbsp; ]  +  [ &nbsp;&nbsp;&nbsp; ]  =  [ &nbsp;&nbsp;&nbsp; ] (cây) &nbsp;&nbsp;•&nbsp;&nbsp; Đáp số: .............. cây hoa.
    </div>`;
}

export function buildA4PrintPagesHtml(cls, printKind = 'slips', wsSeed = 0) {
  if (printKind.startsWith('ws_')) {
    return `<section class="edu-print-page is-block">${renderWorksheetBody(cls, printKind, wsSeed)}</section>`;
  }
  if (!cls.students.length) return '';
  const perPage = printKind === 'labels' ? 8 : 4;
  const renderer = printKind === 'labels' ? renderLabelCard : printKind === 'rewards' ? renderRewardCard : renderParentSlip;
  const pages = [];
  for (let i = 0; i < cls.students.length; i += perPage) {
    const chunk = cls.students.slice(i, i + perPage);
    const modCls = printKind === 'labels' ? ' is-labels' : '';
    pages.push(`<section class="edu-print-page${modCls}">${chunk.map((st, k) => renderer(cls, st, i + k)).join('')}</section>`);
  }
  return pages.join('');
}

export function buildA4PreviewHtml(cls, printKind = 'slips', wsSeed = 0) {
  if (printKind.startsWith('ws_')) {
    return `<div class="edu-ws-preview-sheet">${renderWorksheetBody(cls, printKind, wsSeed)}</div>`;
  }
  if (!cls.students.length) {
    return `<div class="edu-callout u-empty-state">Lớp chưa có học sinh để tạo phiếu in riêng từng bé. Cô thêm học sinh ở mục <b>Lớp Của Cô</b> (hoặc chọn các mẫu Bài Tập 2, 3, 4 ở trên để in ngay) nhé!</div>`;
  }
  const renderer = printKind === 'labels' ? renderLabelCard : printKind === 'rewards' ? renderRewardCard : renderParentSlip;
  return `<div class="edu-ws-preview-grid">
    ${cls.students.slice(0, 4).map((st, i) => `<div class="edu-ws-preview-cell">${renderer(cls, st, i)}</div>`).join('')}
  </div>`;
}
