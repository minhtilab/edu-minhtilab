// Right-hand Adaptive Student Editor Form + Preschool Hygiene/Star + Quick Praise Chips
import { COMMENT_CHIPS } from '../../core/comment-composer.js';
import { mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';

function getQuickChipsForLevel(cls, st) {
  if (cls.level === 'mamnon') return COMMENT_CHIPS.mamnon.chips.slice(0, 4);
  if (cls.level === 'daythem') return COMMENT_CHIPS.daythem.chips;
  const tier = COMMENT_CHIPS.tieuhoc[st.levelCode || 'T'] || COMMENT_CHIPS.tieuhoc.T;
  return [tier.attitude[0], tier.skill[0], tier.wish[0]];
}

export function renderStudentEditorFieldsHtml(cls, st, subMode) {
  const defSess = Number.isFinite(Number(cls.totalSessions)) ? Math.max(0, Number(cls.totalSessions)) : 8;
  const safeTutorSess = Number.isFinite(Number(st.tutorSessions)) ? Math.max(0, Number(st.tutorSessions)) : defSess;

  if (subMode === 'tuition') {
    return `
      <div class="zaui-form-stack" style="margin-bottom:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          ${
            cls.level !== 'daythem'
              ? `<label style="display:inline-flex;align-items:center;gap:7px;font-size:13.5px;font-weight:600;cursor:pointer;">
                   <input type="checkbox" id="st-has-boarding" ${st.hasBoarding !== false ? 'checked' : ''} /> Có đăng ký ăn bán trú
                 </label>`
              : `<label class="zaui-field" style="flex:1;"><span class="zaui-label">Số buổi học thực tế</span>
                   <input type="number" min="0" id="st-tutor-sess" class="zaui-input" value="${safeTutorSess}" />
                 </label>`
          }
        </div>
        <div style="display:grid;grid-template-columns:1fr 1.25fr;gap:8px;">
          <label class="zaui-field"><span class="zaui-label">Cộng / Trừ riêng (+/- đ)</span>
            <input type="number" step="10000" id="fee-adj-val" class="zaui-input" value="${Number(st.feeAdjust) || 0}" />
          </label>
          <label class="zaui-field"><span class="zaui-label">Lý do cộng / trừ</span>
            <input id="fee-adj-note" class="zaui-input" value="${escHtml(st.feeAdjustNote || '')}" placeholder="VD: Quỹ lớp / Giảm trừ" />
          </label>
        </div>
      </div>`;
  }

  const chipsHtml = getQuickChipsForLevel(cls, st)
    .map((c) => `<button type="button" class="zaui-seg-pill" style="min-height:28px;padding:3px 9px;font-size:12px;" data-add-chip="${escHtml(c)}">+ ${escHtml(c.slice(0, 26))}…</button>`)
    .join('');

  if (cls.level === 'mamnon') {
    return `
      <div class="zaui-form-stack" style="margin-bottom:12px;">
        <label style="display:inline-flex;align-items:center;gap:7px;font-size:13.5px;font-weight:700;color:#b45309;cursor:pointer;">
          <input type="checkbox" id="mn-star-chk" ${st.mnStar !== false ? 'checked' : ''} /> ★ Tặng danh hiệu Phiếu Khen Bé Ngoan
        </label>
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
        <label class="zaui-field"><span class="zaui-label">💌 Lời cô khen / nhắn phụ huynh</span>
          <textarea id="cur-comment" class="zaui-textarea" rows="2" style="min-height:68px;">${escHtml(st.comment || '')}</textarea>
        </label>
      </div>`;
  }

  return `
    <div class="zaui-form-stack" style="margin-bottom:12px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <label class="zaui-field"><span class="zaui-label">${cls.level === 'daythem' ? 'Điểm bài Test' : 'Điểm Toán'}</span>
          <input id="cur-math" class="zaui-input" value="${escHtml(st.math || '')}" />
        </label>
        <label class="zaui-field"><span class="zaui-label">${cls.level === 'daythem' ? 'Số buổi học' : 'Điểm Tiếng Việt'}</span>
          <input id="cur-viet" class="zaui-input" value="${cls.level === 'daythem' ? safeTutorSess : escHtml(st.viet || '')}" />
        </label>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;">${chipsHtml}</div>
      <label class="zaui-field"><span class="zaui-label">💌 Lời nhận xét in lên phiếu (Ghi chú riêng 🔒 đã khóa kín)</span>
        <textarea id="cur-comment" class="zaui-textarea" rows="2" style="min-height:68px;">${escHtml(st.comment || '')}</textarea>
      </label>
    </div>`;
}

export function bindStudentEditorEvents(container, cls, getSelectedIdx, redrawCanvas) {
  const bindField = (sel, key, isNum = false) => {
    const el = container.querySelector(sel);
    if (!el) return;
    el.addEventListener('input', (e) => {
      const idx = getSelectedIdx();
      mutateRoster((st) => {
        st.classes.find((x) => x.id === st.activeClassId).students[idx][key] = isNum ? Number(e.target.value) || 0 : e.target.value;
      });
      redrawCanvas();
    });
  };
  bindField('#cur-math', 'math');
  bindField('#cur-viet', cls.level === 'daythem' ? 'tutorSessions' : 'viet', cls.level === 'daythem');
  bindField('#cur-comment', 'comment');
  bindField('#mn-eat', 'mnEat');
  bindField('#mn-sleep', 'mnSleep');
  bindField('#mn-hygiene', 'mnHygiene');
  bindField('#st-tutor-sess', 'tutorSessions', true);
  bindField('#fee-adj-val', 'feeAdjust', true);
  bindField('#fee-adj-note', 'feeAdjustNote');

  const starChk = container.querySelector('#mn-star-chk');
  if (starChk) {
    starChk.addEventListener('change', (e) => {
      const idx = getSelectedIdx();
      mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[idx].mnStar = e.target.checked; });
      redrawCanvas();
    });
  }

  container.querySelectorAll('[data-add-chip]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const idx = getSelectedIdx();
      const box = container.querySelector('#cur-comment');
      if (!box) return;
      const cur = box.value.trim();
      const next = cur ? `${cur.replace(/[.!]+$/, '')}. ${btn.dataset.addChip}` : btn.dataset.addChip;
      box.value = next;
      mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[idx].comment = next; });
      redrawCanvas();
    })
  );

  const boardChk = container.querySelector('#st-has-boarding');
  if (boardChk) {
    boardChk.addEventListener('change', (e) => {
      const idx = getSelectedIdx();
      mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[idx].hasBoarding = e.target.checked; });
      redrawCanvas();
    });
  }
}
