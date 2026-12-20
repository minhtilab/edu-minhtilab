// Right-hand Pedagogical Student Editor Form v7.4.0 (Weekly Star-Reasons Strip, Local Work Photo Attach & Coalesced Typing)
import { COMMENT_CHIPS } from '../../core/comment-composer.js';
import { validateGrade2Score } from '../../core/grade2-tt27.js';
import { svgIcon } from '../../core/icons.js';
import { mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';

const COMPETENCY_CHIPS = [
  'Tự chủ & Tự học tốt, chuẩn bị bài chu đáo',
  'Giao tiếp lễ phép, tích cực hợp tác nhóm',
  'Chăm chỉ, chữ viết nắn nót sạch đẹp',
  'Giải quyết vấn đề nhanh nhạy, tính toán cẩn thận',
];

const QUICK_STAR_TAGS = ['Phát biểu giỏi', 'Chữ sạch đẹp', 'Giúp đỡ bạn', 'Giữ trật tự', 'Làm bài nhanh', 'Lễ phép ngoan'];

function getQuickChipsForLevel(cls, st) {
  if (cls.level === 'mamnon') return COMMENT_CHIPS.mamnon.chips.slice(0, 4);
  const tier = COMMENT_CHIPS.tieuhoc[st.levelCode || 'T'] || COMMENT_CHIPS.tieuhoc.T;
  return [tier.attitude[0], tier.skill[0], tier.wish[0]];
}

function renderCommentFieldHtml(label, val, allowAi) {
  return `
    <div class="zaui-field">
      <div class="u-flex-between">
        <label class="zaui-label" for="cur-comment">${label}</label>
        ${allowAi ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-soft" id="btn-chrome-ai-cmt" title="Chỉ chạy trên Chrome Máy Tính PC/Laptop (0% gửi mạng)">${svgIcon('laptop', 14)} AI Chrome viết mượt (Chỉ PC • 0đ)</button>` : ''}
      </div>
      <textarea id="cur-comment" class="zaui-textarea" rows="2">${escHtml(val || '')}</textarea>
      ${allowAi ? `<span class="u-text-muted">Nút AI Chrome chỉ dùng trên <b>Máy Tính PC/Laptop</b> (0% gửi mạng • Trên điện thoại cô dùng nút "Trộn câu không trùng").</span>` : ''}
    </div>`;
}

function renderStarReasonsBoxHtml(st, includeStarReasons) {
  const activeReasons = Array.isArray(st.starReasons) ? st.starReasons : [];
  return `
    <div class="edu-callout edu-callout-amber">
      <div class="u-flex-between u-mb-8">
        <label class="u-flex-wrap"><input type="checkbox" id="st-inc-reasons-chk" ${includeStarReasons ? 'checked' : ''} /> <strong>Tự ghép Điểm sáng Sao tuần lên thiệp</strong></label>
        ${activeReasons.length ? `<button type="button" class="zaui-btn zaui-btn-sm" id="st-clear-stu-reasons">${svgIcon('refresh', 13)} Xóa lý do bé này</button>` : ''}
      </div>
      <div class="edu-reason-grid" role="group" aria-label="Điểm sáng khen sao trong tuần">
        ${QUICK_STAR_TAGS.map((tag) => {
          const on = activeReasons.includes(tag);
          return `<button type="button" class="edu-chip ${on ? 'is-active' : ''}" data-toggle-reason="${escHtml(tag)}" aria-pressed="${on}">${on ? svgIcon('check', 12) : '+'} ${escHtml(tag)}</button>`;
        }).join('')}
      </div>
    </div>`;
}

function renderPhotoAttachBoxHtml(st, photoInset) {
  return `
    <div class="edu-callout edu-callout-info edu-photo-attach-box">
      <div class="u-flex-between">
        <div class="u-grow">
          <strong>${svgIcon('camera', 15)} Đính 1 ảnh bài vở / chữ đẹp của ${escHtml(String(st?.name || 'bé').trim().split(/\s+/).slice(-1)[0] || 'bé')} lên thiệp</strong>
          <div class="u-text-muted">Nén tại máy (lột sạch GPS/EXIF, 0% gửi mạng, 0 byte vào localStorage) • Ấn <b>Ctrl + V</b> để dán nhanh</div>
        </div>
        <div class="u-flex-wrap">
          <label class="zaui-btn zaui-btn-sm zaui-btn-soft u-pointer">
            ${svgIcon('image', 14)} ${photoInset ? 'Đổi ảnh khác' : 'Chọn / Chụp ảnh bài'}
            <input type="file" id="st-photo-inp" accept="image/jpeg,image/png,image/webp,image/bmp" class="u-hidden" />
          </label>
          ${photoInset ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-danger" id="st-photo-remove">${svgIcon('trash', 14)} Gỡ ảnh</button>` : ''}
        </div>
      </div>
      ${photoInset ? `
        <div class="edu-photo-preview-row u-mt-12">
          <img src="${escHtml(photoInset.dataUrl)}" alt="Ảnh bài làm đính kèm" class="edu-photo-thumb" />
          <label class="zaui-field u-grow">
            <span class="zaui-label">Chú thích dưới khung ảnh trên thiệp:</span>
            <input id="st-photo-caption" class="zaui-input" value="${escHtml(photoInset.caption || 'Ảnh bài vở sạch đẹp của con')}" maxlength="58" />
          </label>
        </div>` : ''}
    </div>`;
}

export function renderStudentEditorFieldsHtml(cls, st, subMode, { includeStarReasons = true, photoInset = null } = {}) {
  const chipsHtml = getQuickChipsForLevel(cls, st)
    .map((c) => `<button type="button" class="edu-chip" data-add-chip="${escHtml(c)}">+ ${escHtml(c)}</button>`)
    .join('');

  if (cls.level === 'mamnon' && subMode === 'medicine') {
    return `
      <div class="zaui-form-stack u-mb-12">
        <label class="zaui-field"><span class="zaui-label">Tên thuốc phụ huynh gửi cô</span>
          <input id="med-name" class="zaui-input" value="${escHtml(st.medName || '')}" placeholder="Siro ho Prospan / Men tiêu hóa…" />
        </label>
        <div class="u-grid-2">
          <label class="zaui-field"><span class="zaui-label">Liều lượng đã uống</span><input id="med-dose" class="zaui-input" value="${escHtml(st.medDose || '')}" placeholder="5ml sau ăn trưa…" /></label>
          <label class="zaui-field"><span class="zaui-label">Giờ cô cho bé uống</span><input id="med-time" class="zaui-input u-tabular" value="${escHtml(st.medTime || '')}" placeholder="10h30 (Sau ăn)…" /></label>
        </div>
        <label class="zaui-field"><span class="zaui-label">Theo dõi sức khỏe sau khi uống</span>
          <input id="med-followup" class="zaui-input" value="${escHtml(st.medFollowUp || 'Bé uống thuốc ngoan, không nôn trớ, theo dõi sau uống ổn định')}" />
        </label>
        <div class="zaui-field">
          <label class="zaui-label" for="med-note">Lời cô nhắn bố mẹ (riêng phiếu thuốc)</label>
          <textarea id="med-note" class="zaui-textarea" rows="2">${escHtml(st.medNote || 'Cô đã cho con uống đúng liều phụ huynh gửi, chiều bố mẹ theo dõi thêm giúp cô nhé!')}</textarea>
        </div>
      </div>`;
  }

  if (cls.level === 'mamnon') {
    return `
      <div class="zaui-form-stack u-mb-12">
        <div class="u-flex-between">
          <label class="u-flex-wrap"><input type="checkbox" id="mn-star-chk" ${st.mnStar !== false ? 'checked' : ''} /> <strong class="u-text-amber">Tặng Phiếu Khen Bé Ngoan Chibi</strong></label>
          <label class="u-flex-wrap"><span class="zaui-label">Hoa bé ngoan:</span><input type="number" min="0" id="cur-stars" class="zaui-input u-w-num u-tabular" value="${st.stars || 0}" /></label>
        </div>
        <div class="u-grid-2">
          <label class="zaui-field"><span class="zaui-label">Bữa ăn hôm nay</span><input id="mn-eat" class="zaui-input" value="${escHtml(st.mnEat || 'Ăn hết suất, ngon miệng')}" /></label>
          <label class="zaui-field"><span class="zaui-label">Giấc ngủ trưa</span><input id="mn-sleep" class="zaui-input" value="${escHtml(st.mnSleep || 'Ngủ trưa sâu giấc')}" /></label>
        </div>
        <label class="zaui-field"><span class="zaui-label">Vệ sinh & Sức khỏe</span><input id="mn-hygiene" class="zaui-input" value="${escHtml(st.mnHygiene || 'Vệ sinh ngoan, tự giác')}" /></label>
        ${subMode === 'weekly' ? renderStarReasonsBoxHtml(st, includeStarReasons) : ''}
        ${renderPhotoAttachBoxHtml(st, photoInset)}
        <div class="edu-chip-row">${chipsHtml}</div>
        ${renderCommentFieldHtml('Lời cô khen / nhắn phụ huynh (Ghi chú riêng đã khóa kín)', st.comment, true)}
      </div>`;
  }

  const isGrade12 = (cls.grade || 2) <= 2;
  const vWarn = validateGrade2Score(st.viet, cls.grade || 2).warn, mWarn = validateGrade2Score(st.math, cls.grade || 2).warn;
  const thc = st.subjectsTHC || {};

  return `
    <div class="zaui-form-stack u-mb-12">
      ${
        subMode === 'periodic'
          ? `<div>
               <div class="u-grid-score-3">
                 <label class="zaui-field"><span class="zaui-label">Điểm Tiếng Việt (1–10)</span><input id="cur-viet" class="zaui-input u-tabular" inputmode="numeric" value="${escHtml(st.viet || '')}" placeholder="9" /></label>
                 <label class="zaui-field"><span class="zaui-label">Điểm Toán (1–10)</span><input id="cur-math" class="zaui-input u-tabular" inputmode="numeric" value="${escHtml(st.math || '')}" placeholder="10" /></label>
                 ${isGrade12
                   ? `<label class="zaui-field"><span class="zaui-label">TN&XH / HĐTN (Mức)</span><select id="cur-tnxh-tier" class="zaui-select"><option value="T" ${(thc.tnxh || 'T') === 'T' ? 'selected' : ''}>T (Hoàn thành tốt)</option><option value="H" ${thc.tnxh === 'H' ? 'selected' : ''}>H (Hoàn thành)</option><option value="C" ${thc.tnxh === 'C' ? 'selected' : ''}>C (Cần cố gắng)</option></select></label>`
                   : `<label class="zaui-field"><span class="zaui-label">Tiếng Anh / Khác</span><input id="cur-eng" class="zaui-input u-tabular" inputmode="numeric" value="${escHtml(st.eng || '')}" placeholder="10" /></label>`}
               </div>
               ${vWarn || mWarn ? `<div class="u-text-amber u-mt-12">Lưu ý CSDL/Thông tư 27: ${escHtml(vWarn || mWarn)}</div>` : ''}
             </div>`
          : `<div class="u-grid-ext-3">
               <label class="zaui-field"><span class="zaui-label">Sao tuần</span><input type="number" min="0" id="cur-stars" class="zaui-input u-tabular" value="${st.stars || 0}" /></label>
               <label class="zaui-field u-span-2"><span class="zaui-label">Mẫu nhanh Phẩm chất – Năng lực Lớp ${cls.grade || 2}</span>
                 <select id="comp-preset-sel" class="zaui-select">
                   <option value="">— Chọn nhanh phẩm chất nổi bật —</option>
                   ${COMPETENCY_CHIPS.map((c) => `<option value="${escHtml(c)}">${escHtml(c)}</option>`).join('')}
                 </select>
               </label>
             </div>
             ${renderStarReasonsBoxHtml(st, includeStarReasons)}`
      }
      <label class="zaui-field"><span class="zaui-label">5 Phẩm chất & 8 Năng lực (Thông tư 27 Lớp ${cls.grade || 2})</span>
        <input id="cur-comp" class="zaui-input" value="${escHtml(st.competency || 'Tự giác học tập, lễ phép và hòa đồng cùng bạn')}" />
      </label>
      ${renderPhotoAttachBoxHtml(st, photoInset)}
      <div class="edu-chip-row">${chipsHtml}</div>
      ${renderCommentFieldHtml('Lời nhận xét in lên phiếu & đồng bộ eNetViet (Ghi chú riêng đã khóa kín)', st.comment, true)}
    </div>`;
}

export function bindStudentEditorEvents(container, getSelectedIdx, redrawNow, redrawTyping = redrawNow) {
  const bindField = (sel, key, isNum = false) => {
    const el = container.querySelector(sel);
    if (!el) return;
    el.addEventListener('input', (e) => {
      const idx = getSelectedIdx();
      mutateRoster((st) => {
        st.classes.find((x) => x.id === st.activeClassId).students[idx][key] = isNum ? Math.max(0, Number(e.target.value) || 0) : e.target.value;
      });
      redrawTyping();
    });
  };
  for (const [sel, key, isNum] of [
    ['#cur-math', 'math'], ['#cur-viet', 'viet'], ['#cur-eng', 'eng'], ['#cur-stars', 'stars', true],
    ['#cur-comp', 'competency'], ['#cur-comment', 'comment'], ['#mn-eat', 'mnEat'], ['#mn-sleep', 'mnSleep'],
    ['#mn-hygiene', 'mnHygiene'], ['#med-name', 'medName'], ['#med-dose', 'medDose'], ['#med-time', 'medTime'],
    ['#med-followup', 'medFollowUp'], ['#med-note', 'medNote'],
  ]) bindField(sel, key, Boolean(isNum));

  container.querySelector('#cur-tnxh-tier')?.addEventListener('change', (e) => {
    const idx = getSelectedIdx();
    mutateRoster((st) => {
      const s = st.classes.find((x) => x.id === st.activeClassId).students[idx];
      if (!s.subjectsTHC) s.subjectsTHC = {};
      s.subjectsTHC.tnxh = e.target.value;
    });
    redrawNow();
  });

  container.querySelector('#comp-preset-sel')?.addEventListener('change', (e) => {
    if (!e.target.value) return;
    const idx = getSelectedIdx(), inp = container.querySelector('#cur-comp');
    if (inp) inp.value = e.target.value;
    mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[idx].competency = e.target.value; });
    redrawNow();
  });

  container.querySelector('#mn-star-chk')?.addEventListener('change', (e) => {
    const idx = getSelectedIdx();
    mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[idx].mnStar = e.target.checked; });
    redrawNow();
  });

  container.querySelectorAll('[data-add-chip]').forEach((btn) => btn.addEventListener('click', () => {
    const idx = getSelectedIdx(), box = container.querySelector('#cur-comment');
    if (!box) return;
    const cur = box.value.trim(), next = cur ? `${cur.replace(/[.!]+$/, '')}. ${btn.dataset.addChip}` : btn.dataset.addChip;
    box.value = next;
    mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[idx].comment = next; });
    redrawNow();
  }));
}
