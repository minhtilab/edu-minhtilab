// Classroom TV Quiz Banks, 6 Visual Signals, Web Audio Chimes & TV Sub-Panel HTML Renderers
import { escHtml } from '../../core/safe-dom.js';

export const QUIZ_PRESETS = {
  tieuhoc_toan: {
    label: 'Toán Tiểu Học (Nhẩm nhanh)',
    items: [
      { q: 'Tính nhẩm nhanh:  27 + 15 = ?', a: '42' },
      { q: 'Một tuần lễ có 7 ngày. Hỏi 3 tuần lễ có tất cả bao nhiêu ngày?', a: '21 ngày (7 × 3 = 21)' },
      { q: '🎉 Ô QUÀ MAY MẮN! Cả tổ được thưởng ngay +2 điểm và một tràng pháo tay!', a: 'Chúc mừng cả tổ! (+2 điểm)', lucky: true },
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
      { q: '🎉 Ô SAO VÀNG! Cả lớp cùng vỗ tay khen tổ mình và nhận +2 điểm!', a: 'Thưởng nóng +2 điểm thi đua!', lucky: true },
      { q: 'Từ trái nghĩa với từ "chăm chỉ" là từ nào?', a: 'lười biếng (hoặc biếng nhác)' },
      { q: 'Điền chữ c hay k:  "...iên trì"  và  "...ính trọng"?', a: 'kiên trì  •  kính trọng (đứng trước i, e, ê dùng k)' },
    ],
  },
  mamnon_do: {
    label: 'Đố Vui Mầm Non & Tiền Tiểu Học',
    items: [
      { q: 'Con gì tai dài, mắt hồng, thích ăn cà rốt và nhảy rất nhanh?', a: '🐰 Con Thỏ trắng!' },
      { q: 'Đèn giao thông màu ĐỎ báo hiệu chúng mình phải làm gì?', a: '🛑 Dừng lại ngay ngắn!' },
      { q: '🎉 HỘP KẸO VUI VẺ! Cô tặng cả lớp một tràng pháo tay thật to!', a: '🌟 Ngoan quá! Thưởng +2 Hoa Bé Ngoan!', lucky: true },
      { q: 'Trước khi ăn cơm và sau khi đi vệ sinh, bé cần làm gì cho sạch khuẩn?', a: '🧼 Rửa tay sạch bằng xà phòng!' },
      { q: 'Đếm xem trên bàn tay phải của con có mấy ngón tay xinh?', a: '🖐️ 5 ngón tay xinh!' },
      { q: 'Quả gì vỏ xanh ruột đỏ, hạt đen nho nhỏ, ăn mát mùa hè?', a: '🍉 Quả Dưa Hấu!' },
    ],
  },
};

export const CLASS_SIGNALS = [
  { id: 'read', icon: '📖', title: 'ĐỌC THẦM & TỰ HỌC', rule: 'Giữ yên lặng tuyệt đối • Mắt dõi theo trang sách', mins: 15, bg: '#eff6ff', border: '#3b82f6' },
  { id: 'group', icon: '🤝', title: 'THẢO LUẬN NHÓM ĐÔI / 4', rule: 'Nói khẽ vừa đủ nghe trong nhóm • Tôn trọng ý kiến bạn', mins: 5, bg: '#f0fdf4', border: '#16a34a' },
  { id: 'write', icon: '✍️', title: 'LÀM BÀI CÁ NHÂN VÀO VỞ', rule: 'Lưng thẳng • Ngực không tì vào bàn • Viết chữ nắn nót', mins: 10, bg: '#fefce8', border: '#eab308' },
  { id: 'listen', icon: '👂', title: 'LẮNG NGHE CÔ GIẢNG BÀI', rule: 'Khoanh tay đẹp trên bàn • Mắt hướng lên bảng lớp', mins: 3, bg: '#fdf2f8', border: '#ec4899' },
  { id: 'hand', icon: '🙋', title: 'GIƠ TAY PHÁT BIỂU', rule: 'Giơ tay ngay ngắn • Không nói leo đồng thanh', mins: 5, bg: '#f5f3ff', border: '#8b5cf6' },
  { id: 'break', icon: '🧘', title: 'GIẢI LAO TẠI CHỖ & UỐNG NƯỚC', rule: 'Vươn vai thư giãn nhẹ nhàng • Xếp ghế gọn gàng', mins: 2, bg: '#ecfeff', border: '#06b6d4' },
];

const GIFT_COLORS = [
  { bg: '#ffe4e6', border: '#f43f5e', ribbon: '#e11d48', emoji: '🎁' },
  { bg: '#fef3c7', border: '#f59e0b', ribbon: '#d97706', emoji: '🎀' },
  { bg: '#dcfce7', border: '#22c55e', ribbon: '#15803d', emoji: '🍀' },
  { bg: '#dbeafe', border: '#3b82f6', ribbon: '#1d4ed8', emoji: '💎' },
  { bg: '#f3e8ff', border: '#a855f7', ribbon: '#7e22ce', emoji: '🌟' },
  { bg: '#ffedd5', border: '#fb923c', ribbon: '#c2410c', emoji: '🎈' },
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
    const lanes = (duckProgress.length ? duckProgress : present.slice(0, 6).map((st) => ({ st, pos: 4 }))).map((d) => `
      <div style="position:relative;height:44px;border-bottom:1.5px dashed rgba(255,255,255,0.7);display:flex;align-items:center;">
        <div data-duck-lane style="position:absolute;left:${d.pos}%;transition:left 80ms linear;display:inline-flex;align-items:center;gap:6px;background:#fff;border:2px solid #0284c7;border-radius:999px;padding:3px 11px;font-weight:700;font-size:14px;white-space:nowrap;">
          <span style="font-size:19px;">🦆</span> ${escHtml(d.st.name)}
        </div>
        <span style="position:absolute;right:8px;font-size:18px;">🏁</span>
      </div>`).join('');
    return `<section class="zaui-card">
      <div class="zaui-card-title">
        <span>🦆 Đường Đua Vịt Vàng Gọi Tên (Đã gọi ${calledIds.size}/${present.length} bé có mặt)</span>
        <div style="display:flex;gap:8px;">
          <button type="button" class="zaui-btn zaui-btn-sm" id="duck-reset-btn">↺ Làm mới lượt gọi</button>
          <button type="button" class="zaui-btn zaui-btn-primary" id="duck-go-btn" ${racing ? 'disabled' : ''}>🏁 Bấm Đua Vịt Ngay!</button>
        </div>
      </div>
      ${raceWinner ? `<div style="background:#fef3c7;border:2.5px solid #f59e0b;border-radius:16px;padding:15px;text-align:center;margin-bottom:12px;">
        <div style="font-size:13.5px;font-weight:700;color:#b45309;">🎉 VỊT VỀ ĐÍCH ĐẦU TIÊN — CÔ MỜI CON:</div>
        <div style="font-size:29px;font-weight:800;color:#1e293b;margin:4px 0;">${escHtml(raceWinner.avatar || '🦆')} ${escHtml(raceWinner.name)} <span style="font-size:17px;color:#0284c7;">(Tổ ${raceWinner.groupNo || 1})</span></div>
        <div style="display:flex;justify-content:center;gap:8px;margin-top:8px;flex-wrap:wrap;">
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="duck-star-btn">★ Thưởng +1 Sao cho ${escHtml(raceWinner.name.split(' ').slice(-1)[0])}</button>
          <button type="button" class="zaui-btn zaui-btn-sm" data-team-inc="${(raceWinner.groupNo || 1) - 1}">🏆 +1 Điểm Tổ ${raceWinner.groupNo || 1}</button>
        </div>
      </div>` : ''}
      <div style="background:linear-gradient(180deg,#bae6fd 0%,#7dd3fc 100%);border:2px solid #38bdf8;border-radius:16px;padding:12px;overflow:hidden;">${lanes}</div>
    </section>`;
  }

  if (tvMode === 'gift') {
    return `<section class="zaui-card">
      <div class="zaui-card-title" style="flex-wrap:wrap;gap:8px;">
        <span>🎁 Mở Hộp Quà Bí Mật Khởi Động Đầu Giờ</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <select id="tv-quiz-sel" class="zaui-select" style="width:auto;min-height:36px;padding:4px 10px;">
            ${Object.entries(QUIZ_PRESETS).map(([k, v]) => `<option value="${k}" ${quizKey === k ? 'selected' : ''}>${escHtml(v.label)}</option>`).join('')}
            <option value="custom" ${quizKey === 'custom' ? 'selected' : ''}>✏️ Bộ câu hỏi cô tự soạn</option>
          </select>
          <button type="button" class="zaui-btn zaui-btn-sm" id="tv-edit-quiz-btn">✏️ Soạn câu hỏi</button>
          <button type="button" class="zaui-btn zaui-btn-sm" id="tv-reset-gift-btn">↺ Đóng lại 6 hộp</button>
        </div>
      </div>
      ${showCustomEditor ? `<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:12px;padding:10px;margin-bottom:12px;">
        <div style="font-size:12.5px;font-weight:700;margin-bottom:4px;">Gõ mỗi dòng 1 hộp theo mẫu: <code>Câu hỏi | Đáp án</code></div>
        <textarea id="tv-custom-raw" class="zaui-textarea" rows="3" placeholder="Tính nhẩm 35 + 17 = ? | 52">${escHtml(cls.quizCustomRaw || '')}</textarea>
      </div>` : ''}
      ${activeBoxIdx !== null ? `<div style="background:#fffbeb;border:2.5px solid #f59e0b;border-radius:16px;padding:16px;text-align:center;margin-bottom:14px;">
        <div style="font-size:13px;font-weight:700;color:#b45309;">HỘP QUÀ SỐ ${activeBoxIdx + 1}</div>
        <div style="font-size:24px;font-weight:800;color:#0f172a;margin:8px 0;">${escHtml(boxes[activeBoxIdx].q)}</div>
        ${revealAns ? `<div style="font-size:20px;font-weight:800;color:#15803d;background:#dcfce7;display:inline-block;padding:5px 16px;border-radius:999px;margin-bottom:10px;">✅ Đáp án: ${escHtml(boxes[activeBoxIdx].a)}</div>` : ''}
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
          ${!revealAns ? `<button type="button" class="zaui-btn zaui-btn-primary" id="tv-show-ans">👁 Hiện đáp án</button>` : ''}
          ${[0, 1, 2, 3].map((t) => `<button type="button" class="zaui-btn zaui-btn-sm" data-gift-award="${t}">+${boxes[activeBoxIdx].lucky ? 2 : 1} Tổ ${t + 1}</button>`).join('')}
          <button type="button" class="zaui-btn zaui-btn-sm" id="tv-close-box">Đóng hộp</button>
        </div>
      </div>` : ''}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;">
        ${boxes.map((_, i) => {
          const gc = GIFT_COLORS[i % GIFT_COLORS.length], opened = openedBoxes.has(i);
          return `<button type="button" data-open-box="${i}" style="cursor:pointer;border:2.5px solid ${opened ? '#cbd5e1' : gc.border};background:${opened ? '#f1f5f9' : gc.bg};border-radius:16px;padding:18px 10px;text-align:center;">
            <div style="font-size:36px;">${opened ? '📭' : gc.emoji}</div>
            <div style="font-weight:800;font-size:16.5px;color:${opened ? '#64748b' : gc.ribbon};margin-top:4px;">Hộp Quà ${i + 1}</div>
            <div style="font-size:12px;color:#64748b;">${opened ? 'Đã mở' : 'Bấm mở bất ngờ'}</div>
          </button>`;
        }).join('')}
      </div>
    </section>`;
  }

  const sig = CLASS_SIGNALS[sigIdx] || CLASS_SIGNALS[0];
  const mm = String(Math.floor(remainSec / 60)).padStart(2, '0'), ss = String(remainSec % 60).padStart(2, '0');
  return `<section class="zaui-card">
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
      ${CLASS_SIGNALS.map((s, i) => `<button type="button" class="zaui-seg-pill ${sigIdx === i ? 'is-active' : ''}" data-sig-idx="${i}">${s.icon} ${escHtml(s.title)}</button>`).join('')}
    </div>
    <div style="background:${sig.bg};border:3px solid ${sig.border};border-radius:18px;padding:20px;text-align:center;">
      <div style="font-size:42px;">${sig.icon}</div>
      <div style="font-size:27px;font-weight:800;color:#0f172a;margin:4px 0;">${escHtml(sig.title)}</div>
      <div style="font-size:16.5px;font-weight:600;color:#334155;margin-bottom:10px;">${escHtml(sig.rule)}</div>
      <div id="tv-clock-readout" style="font-size:54px;font-weight:800;color:#1e293b;font-variant-numeric:tabular-nums;">${mm}:${ss}</div>
      <div style="display:flex;justify-content:center;gap:8px;margin-top:12px;flex-wrap:wrap;">
        <button type="button" class="zaui-btn zaui-btn-primary" id="tv-timer-toggle">${timerOn ? '⏸ Tạm dừng' : '▶ Bắt đầu đếm ngược'}</button>
        ${[2, 5, 10, 15].map((m) => `<button type="button" class="zaui-btn zaui-btn-sm" data-set-min="${m}">${m} phút</button>`).join('')}
        <button type="button" class="zaui-btn zaui-btn-sm" id="tv-mic-btn">${micOn ? '🛑 Tắt Micro đo ồn' : '🎤 Bật Đèn Trật Tự (Micro)'}</button>
      </div>
      ${micOn ? `<div style="max-width:460px;margin:14px auto 0;background:#fff;border:1.5px solid #cbd5e1;border-radius:12px;padding:10px;">
        <div id="tv-noise-lbl" style="font-weight:700;font-size:14px;margin-bottom:6px;">🌟 Lớp rất trật tự (${quietStars} Sao yên lặng)</div>
        <div style="height:14px;background:#e2e8f0;border-radius:999px;overflow:hidden;"><div id="tv-noise-bar" style="height:100%;width:${noiseDb}%;background:#16a34a;transition:width 90ms;"></div></div>
      </div>` : ''}
    </div>
  </section>`;
}
