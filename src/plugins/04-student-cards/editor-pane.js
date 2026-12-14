// Right-hand Pedagogical Student Editor Form (Stars, TT27 Competency, Preschool Habits & Medicine Log — 0% Tuition)
import { COMMENT_CHIPS } from '../../core/comment-composer.js';
import { mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';

const COMPETENCY_CHIPS = [
  'Tự chủ & Tự học tốt, chuẩn bị bài chu đáo',
  'Giao tiếp lễ phép, tích cực hợp tác nhóm',
  'Chăm chỉ, chữ viết nắn nót sạch đẹp',
  'Giải quyết vấn đề nhanh nhạy, sáng tạo',
];

function getQuickChipsForLevel(cls, st) {
  if (cls.level === 'mamnon') return COMMENT_CHIPS.mamnon.chips.slice(0, 4);
  const tier = COMMENT_CHIPS.tieuhoc[st.levelCode || 'T'] || COMMENT_CHIPS.tieuhoc.T;
  return [tier.attitude[0], tier.skill[0], tier.wish[0]];
}

export function renderStudentEditorFieldsHtml(cls, st, subMode) {
  const chipsHtml = getQuickChipsForLevel(cls, st)
    .map((c) => `<button type="button" class="zaui-seg-pill" style="min-height:28px;padding:3px 9px;font-size:12px;" data-add-chip="${escHtml(c)}">+ ${escHtml(c.slice(0, 26))}…</button>`)
    .join('');

  if (cls.level === 'mamnon' && subMode === 'medicine') {
    return `
      <div class="zaui-form-stack" style="margin-bottom:12px;">
        <label class="zaui-field"><span class="zaui-label">💊 Tên thuốc phụ huynh gửi cô</span>
          <input id="med-name" class="zaui-input" value="${escHtml(st.medName || '')}" placeholder="Siro ho Prospan / Men tiêu hóa..." />
        </label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <label class="zaui-field"><span class="zaui-label">Liều lượng đã uống</span>
            <input id="med-dose" class="zaui-input" value="${escHtml(st.medDose || '')}" placeholder="5ml sau ăn trưa" />
          </label>
          <label class="zaui-field"><span class="zaui-label">Giờ cô cho bé uống</span>
            <input id="med-time" class="zaui-input" value="${escHtml(st.medTime || '')}" placeholder="11:15 trưa" />
          </label>
        </div>
        <label class="zaui-field"><span class="zaui-label">Theo dõi sức khỏe sau khi uống</span>
          <input id="mn-hygiene" class="zaui-input" value="${escHtml(st.mnHygiene || 'Bé uống ngoan, không nôn trớ, chơi vui')}" />
        </label>
        <label class="zaui-field"><span class="zaui-label">💌 Lời cô nhắn bố mẹ</span>
          <textarea id="cur-comment" class="zaui-textarea" rows="2" style="min-height:64px;">${escHtml(st.comment || '')}</textarea>
        </label>
      </div>`;
  }

  if (cls.level === 'mamnon') {
    return `
      <div class="zaui-form-stack" style="margin-bottom:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <label style="display:inline-flex;align-items:center;gap:7px;font-size:13.5px;font-weight:700;color:#b45309;cursor:pointer;">
            <input type="checkbox" id="mn-star-chk" ${st.mnStar !== false ? 'checked' : ''} /> ★ Tặng Phiếu Khen Bé Ngoan Chibi
          </label>
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="font-size:12.5px;font-weight:600;color:#64748b;">Hoa bé ngoan:</span>
            <input type="number" min="0" id="cur-stars" class="zaui-input" style="width:72px;min-height:34px;padding:4px 8px;" value="${st.stars || 0}" />
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <label class="zaui-field"><span class="zaui-label">Bữa ăn hôm nay</span>
            <input id="mn-eat" class="zaui-input" value="${escHtml(st.mnEat || 'Ăn hết suất, ngon miệng')}" />
          </label>
          <label class="zaui-field"><span class="zaui-label">Giấc ngủ trưa</span>
            <input id="mn-sleep" class="zaui-input" value="${escHtml(st.mnSleep || 'Ngủ trưa sâu giấc')}" />
          </label>
        </div>
        <label class="zaui-field"><span class="zaui-label">Vệ sinh & Sức khỏe</span>
          <input id="mn-hygiene" class="zaui-input" value="${escHtml(st.mnHygiene || 'Vệ sinh ngoan, tự giác')}" />
        </label>
        <div style="display:flex;flex-wrap:wrap;gap:5px;">${chipsHtml}</div>
        <label class="zaui-field"><span class="zaui-label">💌 Lời cô khen / nhắn phụ huynh (Ghi chú riêng 🔒 đã khóa kín)</span>
          <textarea id="cur-comment" class="zaui-textarea" rows="2" style="min-height:64px;">${escHtml(st.comment || '')}</textarea>
        </label>
      </div>`;
  }

  return `
    <div class="zaui-form-stack" style="margin-bottom:12px;">
      ${
        subMode === 'periodic'
          ? `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
               <label class="zaui-field"><span class="zaui-label">Điểm Toán</span><input id="cur-math" class="zaui-input" value="${escHtml(st.math || '')}" placeholder="10" /></label>
               <label class="zaui-field"><span class="zaui-label">Tiếng Việt</span><input id="cur-viet" class="zaui-input" value="${escHtml(st.viet || '')}" placeholder="9" /></label>
               <label class="zaui-field"><span class="zaui-label">Tiếng Anh / Khác</span><input id="cur-eng" class="zaui-input" value="${escHtml(st.eng || '')}" placeholder="10" /></label>
             </div>`
          : `<div style="display:grid;grid-template-columns:0.8fr 1.2fr;gap:8px;">
               <label class="zaui-field"><span class="zaui-label">Sao thi đua tuần (★)</span><input type="number" min="0" id="cur-stars" class="zaui-input" value="${st.stars || 0}" /></label>
               <label class="zaui-field"><span class="zaui-label">Gợi ý nhanh Phẩm chất – Năng lực</span>
                 <select id="comp-preset-sel" class="zaui-select">
                   <option value="">— Chọn nhanh phẩm chất nổi bật —</option>
                   ${COMPETENCY_CHIPS.map((c) => `<option value="${escHtml(c)}">${escHtml(c)}</option>`).join('')}
                 </select>
               </label>
             </div>`
      }
      <label class="zaui-field"><span class="zaui-label">Phẩm chất & Năng lực (Thông tư 27)</span>
        <input id="cur-comp" class="zaui-input" value="${escHtml(st.competency || 'Tự giác học tập, lễ phép và hòa đồng cùng bạn')}" />
      </label>
      <div style="display:flex;flex-wrap:wrap;gap:5px;">${chipsHtml}</div>
      <label class="zaui-field"><span class="zaui-label">💌 Lời nhận xét in lên phiếu (Ghi chú riêng 🔒 đã khóa kín)</span>
        <textarea id="cur-comment" class="zaui-textarea" rows="2" style="min-height:64px;">${escHtml(st.comment || '')}</textarea>
      </label>
    </div>`;
}

export function bindStudentEditorEvents(container, getSelectedIdx, redrawCanvas) {
  const bindField = (sel, key, isNum = false) => {
    const el = container.querySelector(sel);
    if (!el) return;
    el.addEventListener('input', (e) => {
      const idx = getSelectedIdx();
      mutateRoster((st) => {
        st.classes.find((x) => x.id === st.activeClassId).students[idx][key] = isNum ? Math.max(0, Number(e.target.value) || 0) : e.target.value;
      });
      redrawCanvas();
    });
  };
  for (const [sel, key, isNum] of [
    ['#cur-math', 'math'], ['#cur-viet', 'viet'], ['#cur-eng', 'eng'], ['#cur-stars', 'stars', true],
    ['#cur-comp', 'competency'], ['#cur-comment', 'comment'], ['#mn-eat', 'mnEat'], ['#mn-sleep', 'mnSleep'],
    ['#mn-hygiene', 'mnHygiene'], ['#med-name', 'medName'], ['#med-dose', 'medDose'], ['#med-time', 'medTime'],
  ]) bindField(sel, key, Boolean(isNum));

  const compSel = container.querySelector('#comp-preset-sel');
  if (compSel) compSel.addEventListener('change', (e) => {
    if (!e.target.value) return;
    const idx = getSelectedIdx(), inp = container.querySelector('#cur-comp');
    if (inp) inp.value = e.target.value;
    mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[idx].competency = e.target.value; });
    redrawCanvas();
  });

  const starChk = container.querySelector('#mn-star-chk');
  if (starChk) starChk.addEventListener('change', (e) => {
    const idx = getSelectedIdx();
    mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[idx].mnStar = e.target.checked; });
    redrawCanvas();
  });

  container.querySelectorAll('[data-add-chip]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const idx = getSelectedIdx(), box = container.querySelector('#cur-comment');
      if (!box) return;
      const cur = box.value.trim();
      const next = cur ? `${cur.replace(/[.!]+$/, '')}. ${btn.dataset.addChip}` : btn.dataset.addChip;
      box.value = next;
      mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[idx].comment = next; });
      redrawCanvas();
    })
  );
}
