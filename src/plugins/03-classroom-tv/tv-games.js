// Classroom TV Quiz Banks, 6 Visual Signals, Web Audio Chimes & TV Sub-Panel HTML Renderers v7.1.9
import { svgIcon } from '../../core/icons.js';
import { escHtml } from '../../core/safe-dom.js';

export const QUIZ_PRESETS = {
  tieuhoc_toan: {
    label: 'Toán Tiểu Học (Nhẩm nhanh)',
    items: [
      { q: 'Tính nhẩm nhanh:  27 + 15 = ?', a: '42' },
      { q: 'Một tuần lễ có 7 ngày. Hỏi 3 tuần lễ có tất cả bao nhiêu ngày?', a: '21 ngày (7 × 3 = 21)' },
      { q: 'Ô QUÀ MAY MẮN! Cả tổ được thưởng ngay +2 điểm và một tràng pháo tay!', a: 'Chúc mừng cả tổ! (+2 điểm)', lucky: true },
      { q: 'Điền số thích hợp:  64 − 28 = ?', a: '36' },
      { q: 'Hình tứ giác có mấy cạnh và mấy đỉnh?', a: '4 cạnh và 4 đỉnh' },
      { q: 'Đồng hồ chỉ 8 giờ rưỡi tối, tức là bao nhiêu giờ theo hệ 24 giờ?', a: '20 giờ 30 phút' },
    ],
  },
  tieuhoc_tv: {
    label: 'Tiếng Việt (Chính tả & Từ vựng)',
    items: [
      { q: 'Chọn từ viết đúng chính tả:  "xinh xắn"  hay  "sinh sắn"?', a: 'xinh xắn' },
      { q: 'Tìm 2 từ chỉ đặc điểm có trong câu: "Bông hoa hồng đỏ thắm, thơm ngát."', a: 'đỏ thắm, thơm ngát' },
      { q: 'Đặt một câu kể theo mẫu "Ai thế nào?" nói về người mẹ thân yêu.', a: 'Ví dụ: Mẹ em rất dịu dàng và đảm đang.' },
      { q: 'Ô SAO VÀNG! Cả lớp cùng vỗ tay khen tổ mình và nhận +2 điểm!', a: 'Thưởng nóng +2 điểm thi đua!', lucky: true },
      { q: 'Từ trái nghĩa với từ "chăm chỉ" là từ nào?', a: 'lười biếng (hoặc biếng nhác)' },
      { q: 'Điền chữ c hay k:  "...iên trì"  và  "...ính trọng"?', a: 'kiên trì  •  kính trọng (đứng trước i, e, ê dùng k)' },
    ],
  },
  mamnon_do: {
    label: 'Đố Vui Mầm Non & Tiền Tiểu Học',
    items: [
      { q: 'Con gì tai dài, mắt hồng, thích ăn cà rốt và nhảy rất nhanh?', a: 'Con Thỏ trắng!' },
      { q: 'Đèn giao thông màu ĐỎ báo hiệu chúng mình phải làm gì?', a: 'Dừng lại ngay ngắn!' },
      { q: 'HỘP KẸO VUI VẺ! Cô tặng cả lớp một tràng pháo tay thật to!', a: 'Ngoan quá! Thưởng +2 Hoa Bé Ngoan!', lucky: true },
      { q: 'Trước khi ăn cơm và sau khi đi vệ sinh, bé cần làm gì cho sạch khuẩn?', a: 'Rửa tay sạch bằng xà phòng!' },
      { q: 'Đếm xem trên bàn tay phải của con có mấy ngón tay xinh?', a: '5 ngón tay xinh!' },
      { q: 'Quả gì vỏ xanh ruột đỏ, hạt đen nho nhỏ, ăn mát mùa hè?', a: 'Quả Dưa Hấu!' },
    ],
  },
};

export const CLASS_SIGNALS = [
  { id: 'read', title: 'ĐỌC THẦM & TỰ HỌC', rule: 'Giữ yên lặng tuyệt đối • Mắt dõi theo trang sách', mins: 15, callout: 'edu-callout-info' },
  { id: 'group', title: 'THẢO LUẬN NHÓM ĐÔI / 4', rule: 'Nói khẽ vừa đủ nghe trong nhóm • Tôn trọng ý kiến bạn', mins: 5, callout: 'edu-callout-emerald' },
  { id: 'write', title: 'LÀM BÀI CÁ NHÂN VÀO VỞ', rule: 'Lưng thẳng • Ngực không tì vào bàn • Viết chữ nắn nót', mins: 10, callout: 'edu-callout-amber' },
  { id: 'listen', title: 'LẮNG NGHE CÔ GIẢNG BÀI', rule: 'Khoanh tay đẹp trên bàn • Mắt hướng lên bảng lớp', mins: 3, callout: 'edu-callout-rose' },
  { id: 'hand', title: 'GIƠ TAY PHÁT BIỂU', rule: 'Giơ tay ngay ngắn • Không nói leo đồng thanh', mins: 5, callout: 'edu-callout-info' },
  { id: 'break', title: 'GIẢI LAO TẠI CHỖ & UỐNG NƯỚC', rule: 'Vươn vai thư giãn nhẹ nhàng • Xếp ghế gọn gàng', mins: 2, callout: 'edu-callout-emerald' },
];

export function parseCustomQuizBoxes(rawText = '', fallbackKey = 'tieuhoc_toan') {
  const rows = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => {
    const [q, ...rest] = line.split('|');
    return { q: q.trim(), a: rest.join('|').trim() || 'Cô nhận xét trực tiếp trên lớp', lucky: /may mắn|thưởng/i.test(q) };
  });
  const base = QUIZ_PRESETS[fallbackKey]?.items || QUIZ_PRESETS.tieuhoc_toan.items;
  if (!rows.length) return base.slice(0, 6);
  const out = [...rows];
  while (out.length < 6) out.push(base[out.length % base.length]);
  return out.slice(0, 6);
}

let sharedAudioCtx = null;
export function playTvChime(kind = 'win', muted = false) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') sharedAudioCtx = new AC();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();
    const notes = kind === 'win' ? [523.25, 659.25, 783.99, 1046.5] : kind === 'alarm' ? [880, 659.25, 880] : [587.33];
    notes.forEach((freq, i) => {
      const osc = sharedAudioCtx.createOscillator(), gain = sharedAudioCtx.createGain();
      osc.type = 'triangle'; osc.frequency.value = freq;
      const t0 = sharedAudioCtx.currentTime + i * 0.1;
      gain.gain.setValueAtTime(0.14, t0); gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain); gain.connect(sharedAudioCtx.destination);
      osc.start(t0); osc.stop(t0 + 0.23);
    });
  } catch (_) {}
}

export function renderTvModeBodyHtml({ tvMode, cls, present, calledIds, racing, raceWinner, duckProgress, quizKey, showCustomEditor, boxes, openedBoxes, activeBoxIdx, revealAns, sigIdx, remainSec, timerOn, micOn, noiseDb, quietStars }) {
  if (tvMode === 'duck') {
    const laneData = duckProgress.length ? duckProgress : present.slice(0, 6).map((st) => ({ st, pos: 4 }));
    const lanes = laneData.length
      ? laneData.map((d) => `
        <div class="edu-tv-lane">
          <div data-duck-lane class="edu-tv-racer" style="left:${d.pos}%;">
            ${svgIcon('duck', 18, '#d97706')} ${escHtml(d.st.name)}
          </div>
        </div>`).join('')
      : `<div class="u-empty-state">Chưa có học sinh nào ở trạng thái <b>Có mặt</b> hôm nay. Cô sang mục <b>Lớp Của Cô</b> để thêm danh sách nhé!</div>`;
    return `<section class="zaui-card">
      <div class="zaui-card-title">
        <span>Đường Đua Vịt Gọi Tên Trên Lớp (Đã gọi ${calledIds.size}/${present.length} bé có mặt)</span>
        <div class="u-flex-wrap">
          <button type="button" class="zaui-btn zaui-btn-sm" id="duck-reset-btn">${svgIcon('refresh', 14)} Làm mới lượt gọi</button>
          <button type="button" class="zaui-btn zaui-btn-primary" id="duck-go-btn" ${racing ? 'disabled' : ''}>${svgIcon('sparkles', 15)} Bắt Đầu Đua Ngay</button>
        </div>
      </div>
      ${raceWinner ? `<div class="edu-callout edu-callout-amber u-mb-12 u-text-center">
        <div class="u-text-amber">VỀ ĐÍCH ĐẦU TIÊN — CÔ MỜI CON:</div>
        <div class="edu-topbar-title u-mb-8">${escHtml(raceWinner.name)} (Tổ ${raceWinner.groupNo || 1})</div>
        <div class="u-flex-center">
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="duck-star-btn">${svgIcon('star', 14)} Thưởng +1 Sao cho ${escHtml(raceWinner.name.split(' ').slice(-1)[0])}</button>
          <button type="button" class="zaui-btn zaui-btn-sm" data-team-inc="${(raceWinner.groupNo || 1) - 1}">${svgIcon('award', 14)} +1 Điểm Tổ ${raceWinner.groupNo || 1}</button>
        </div>
      </div>` : ''}
      <div class="edu-tv-pond">${lanes}</div>
    </section>`;
  }

  if (tvMode === 'gift') {
    return `<section class="zaui-card">
      <div class="zaui-card-title">
        <span>Mở Hộp Quà Bí Mật Khởi Động Đầu Giờ</span>
        <div class="u-flex-wrap">
          <select id="tv-quiz-sel" class="zaui-select u-w-auto" aria-label="Chọn bộ câu hỏi">
            ${Object.entries(QUIZ_PRESETS).map(([k, v]) => `<option value="${k}" ${quizKey === k ? 'selected' : ''}>${escHtml(v.label)}</option>`).join('')}
            <option value="custom" ${quizKey === 'custom' ? 'selected' : ''}>Bộ câu hỏi cô tự soạn</option>
          </select>
          <button type="button" class="zaui-btn zaui-btn-sm" id="tv-edit-quiz-btn">${svgIcon('edit', 14)} Soạn câu hỏi</button>
          <button type="button" class="zaui-btn zaui-btn-sm" id="tv-reset-gift-btn">${svgIcon('refresh', 14)} Đóng lại 6 hộp</button>
        </div>
      </div>
      ${showCustomEditor ? `<div class="edu-callout u-mb-12">
        <div class="zaui-label u-mb-8">Gõ mỗi dòng 1 hộp theo mẫu: <code>Câu hỏi | Đáp án</code></div>
        <textarea id="tv-custom-raw" class="zaui-textarea" rows="3" placeholder="Tính nhẩm 35 + 17 = ? | 52">${escHtml(cls.quizCustomRaw || '')}</textarea>
      </div>` : ''}
      ${activeBoxIdx !== null ? `<div class="edu-callout edu-callout-amber u-mb-12 u-text-center">
        <div class="u-text-amber">HỘP QUÀ SỐ ${activeBoxIdx + 1}</div>
        <div class="edu-topbar-title u-mb-8">${escHtml(boxes[activeBoxIdx].q)}</div>
        ${revealAns ? `<div class="edu-stat-pill is-emerald u-mb-8">Đáp án: ${escHtml(boxes[activeBoxIdx].a)}</div>` : ''}
        <div class="u-flex-center">
          ${!revealAns ? `<button type="button" class="zaui-btn zaui-btn-primary" id="tv-show-ans">${svgIcon('eye', 15)} Hiện đáp án</button>` : ''}
          ${[0, 1, 2, 3].map((t) => `<button type="button" class="zaui-btn zaui-btn-sm" data-gift-award="${t}">+${boxes[activeBoxIdx].lucky ? 2 : 1} Tổ ${t + 1}</button>`).join('')}
          <button type="button" class="zaui-btn zaui-btn-sm" id="tv-close-box">Đóng hộp</button>
        </div>
      </div>` : ''}
      <div class="edu-tv-gift-grid">
        ${boxes.map((_, i) => {
          const opened = openedBoxes.has(i);
          return `<button type="button" class="edu-tv-gift-btn ${opened ? 'is-opened' : ''}" data-open-box="${i}">
            <div>${svgIcon(opened ? 'check' : 'gift', 28)}</div>
            <div class="edu-st-name u-mt-12">Hộp Quà ${i + 1}</div>
            <div class="edu-st-meta">${opened ? 'Đã mở' : 'Bấm mở câu hỏi'}</div>
          </button>`;
        }).join('')}
      </div>
    </section>`;
  }

  const sig = CLASS_SIGNALS[sigIdx] || CLASS_SIGNALS[0];
  const mm = String(Math.floor(remainSec / 60)).padStart(2, '0'), ss = String(remainSec % 60).padStart(2, '0');
  return `<section class="zaui-card">
    <div class="edu-chip-row u-mb-12">
      ${CLASS_SIGNALS.map((s, i) => `<button type="button" class="edu-chip ${sigIdx === i ? 'is-active' : ''}" data-sig-idx="${i}">${escHtml(s.title)}</button>`).join('')}
    </div>
    <div class="edu-callout ${sig.callout} u-text-center">
      <div class="edu-topbar-title">${escHtml(sig.title)}</div>
      <div class="edu-st-meta">${escHtml(sig.rule)}</div>
      <div id="tv-clock-readout" class="edu-tv-clock">${mm}:${ss}</div>
      <div class="u-flex-center">
        <button type="button" class="zaui-btn zaui-btn-primary" id="tv-timer-toggle">${timerOn ? 'Tạm dừng' : 'Bắt đầu đếm ngược'}</button>
        ${[2, 5, 10, 15].map((m) => `<button type="button" class="zaui-btn zaui-btn-sm" data-set-min="${m}">${m} phút</button>`).join('')}
        <button type="button" class="zaui-btn zaui-btn-sm" id="tv-mic-btn">${svgIcon('mic', 15)} ${micOn ? 'Tắt Micro đo ồn' : 'Bật Đèn Trật Tự (Micro)'}</button>
      </div>
      ${micOn ? `<div class="edu-callout u-mt-12">
        <div id="tv-noise-lbl" class="edu-st-name u-mb-8">Lớp rất trật tự (${quietStars} Sao yên lặng)</div>
        <progress id="tv-noise-bar" max="100" value="${noiseDb}" class="u-canvas-fluid"></progress>
      </div>` : ''}
    </div>
  </section>`;
}
