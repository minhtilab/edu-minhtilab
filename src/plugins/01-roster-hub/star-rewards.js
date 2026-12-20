// ClassDojo-Style Star Rewards v7.2.0: Offline Web Audio "Ting!", Positive Reason Tags, Award Team/Multiple & -1 / Redeem 10-20 Stars
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, isAbsentOnDate, mutateRoster } from '../../core/roster-db.js';
import { escHtml, normNfc, wireDialogModal } from '../../core/safe-dom.js';
import { normalizeGroupNo } from './roster-grid.js';

export const STAR_SOUND_PREF_KEY = 'edu_star_sound_muted';
export const STAR_REASON_TAGS = ['Phát biểu giỏi', 'Chữ sạch đẹp', 'Giúp đỡ bạn', 'Giữ trật tự', 'Làm bài nhanh', 'Lễ phép ngoan'];

let sharedAudioCtx = null;

export function isStarSoundEnabled(storage = globalThis.localStorage) {
  try { return storage?.getItem?.(STAR_SOUND_PREF_KEY) !== '1'; } catch { return true; }
}

export function setStarSoundEnabled(enabled, storage = globalThis.localStorage) {
  try {
    if (enabled) storage?.removeItem?.(STAR_SOUND_PREF_KEY);
    else storage?.setItem?.(STAR_SOUND_PREF_KEY, '1');
  } catch { /* ignore private mode */ }
  return Boolean(enabled);
}

export function playStarChime(kind = 'award') {
  if (!isStarSoundEnabled()) return false;
  try {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctx) return false;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') sharedAudioCtx = new Ctx();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume().catch(() => {});
    const now = sharedAudioCtx.currentTime;
    const notes = kind === 'redeem' ? [1046.5, 1318.5, 1568.0] : [1318.5, 1975.5];
    notes.forEach((freq, i) => {
      const osc = sharedAudioCtx.createOscillator(), gain = sharedAudioCtx.createGain(), t0 = now + i * 0.065;
      osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
      osc.connect(gain); gain.connect(sharedAudioCtx.destination);
      osc.start(t0); osc.stop(t0 + 0.25);
    });
    return true;
  } catch { return false; }
}

export function applyStarDeltaToStudent(student, delta, reason = '') {
  if (!student) return 0;
  const prev = Math.max(0, Math.round(Number(student.stars) || 0));
  const next = Math.min(999, Math.max(0, prev + Math.round(Number(delta) || 0)));
  student.stars = next;
  const cleanReason = normNfc(reason).slice(0, 48);
  if (delta > 0 && cleanReason) {
    const cur = Array.isArray(student.starReasons) ? student.starReasons : [];
    student.starReasons = [cleanReason, ...cur.filter((x) => x !== cleanReason)].slice(0, 8);
  }
  return next - prev;
}

export function awardTeamStars(cls, groupNo, attendDate, reason = '') {
  const g = normalizeGroupNo(groupNo);
  const inGroup = (cls?.students || []).filter((s) => normalizeGroupNo(s.groupNo) === g);
  if (!inGroup.length) return 0;
  const presentGroup = attendDate ? inGroup.filter((s) => !isAbsentOnDate(cls, s.id, attendDate)) : inGroup;
  const targets = presentGroup.length ? presentGroup : inGroup;
  targets.forEach((s) => applyStarDeltaToStudent(s, 1, reason));
  if (Array.isArray(cls.teamScores) && cls.teamScores.length >= g) {
    cls.teamScores[g - 1] = Math.min(9999, Math.max(0, (cls.teamScores[g - 1] || 0) + 1));
  }
  return targets.length;
}

export function redeemStudentStars(student, cost) {
  const need = Math.round(Number(cost) || 0);
  if (!student || need <= 0 || (student.stars || 0) < need) return false;
  student.stars = Math.max(0, (student.stars || 0) - need);
  return true;
}

export function openStarStudioModal({ initialStudentId = '', initialGroupNo = 0, attendDate = '', onUpdated, showToast }) {
  const initCls = getActiveClass();
  if (!initCls.students.length) { showToast('Lớp chưa có học sinh để khen thưởng hoặc đổi quà!'); return; }
  document.querySelector('.edu-modal-backdrop')?.remove();
  const wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  const close = wireDialogModal(wrap);

  let selectedReason = STAR_REASON_TAGS[0];
  let targetId = initCls.students.some((s) => s.id === initialStudentId) ? initialStudentId : initCls.students[0].id;
  const pickedIds = new Set();
  const pickWhere = (cls, fn) => { pickedIds.clear(); cls.students.filter(fn).forEach((s) => pickedIds.add(s.id)); };
  if (initialGroupNo >= 1 && initialGroupNo <= 4) {
    pickWhere(initCls, (s) => normalizeGroupNo(s.groupNo) === initialGroupNo && (!attendDate || !isAbsentOnDate(initCls, s.id, attendDate)));
  } else if (initialStudentId && initCls.students.some((s) => s.id === initialStudentId)) {
    pickedIds.add(initialStudentId);
  } else {
    pickWhere(initCls, (s) => !attendDate || !isAbsentOnDate(initCls, s.id, attendDate));
  }

  function renderModal() {
    const cls = getActiveClass(), stu = cls.students.find((s) => s.id === targetId) || cls.students[0];
    if (stu) targetId = stu.id;
    const curStars = stu?.stars || 0;
    const recentTags = Array.isArray(stu?.starReasons) && stu.starReasons.length ? stu.starReasons.slice(0, 3).join(', ') : 'Chưa gắn thẻ lý do';

    wrap.innerHTML = `
      <div class="edu-modal-box edu-star-sheet">
        <div class="zaui-card-title">
          <span>${svgIcon('star', 18)} Khen Sao Lý Do & Đổi Quà (${escHtml(cls.className)})</span>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" data-close-modal="1" aria-label="Đóng bảng khen sao">${svgIcon('close', 16)}</button>
        </div>
        <div class="zaui-form-stack">
          <div>
            <div class="zaui-label u-mb-8">1. Chọn thẻ lý do khen tích cực (Lưu vào hồ sơ bé cho Thiệp Khen tuần):</div>
            <div class="edu-reason-grid">${STAR_REASON_TAGS.map((tag) => `<button type="button" class="edu-chip ${selectedReason === tag ? 'is-active' : ''}" data-sr-reason="${escHtml(tag)}" aria-pressed="${selectedReason === tag}">${svgIcon('sparkles', 13)} ${escHtml(tag)}</button>`).join('')}</div>
          </div>
          <div>
            <div class="u-flex-between u-mb-8">
              <span class="zaui-label">2. Chọn nhanh Tổ hoặc nhiều bé để thưởng +1 Sao (${pickedIds.size} bé):</span>
              <div class="u-flex-wrap">
                ${[1, 2, 3, 4].map((g) => `<button type="button" class="zaui-btn zaui-btn-sm" data-sr-pick-group="${g}">Tổ ${g}</button>`).join('')}
                <button type="button" class="zaui-btn zaui-btn-sm" id="sr-pick-present">Có mặt</button>
                <button type="button" class="zaui-btn zaui-btn-sm" id="sr-pick-none">Bỏ chọn</button>
              </div>
            </div>
            <div class="edu-star-pick-grid">${cls.students.map((s, idx) => { const on = pickedIds.has(s.id); return `<button type="button" class="edu-chip u-tabular ${on ? 'is-active' : ''}" data-sr-stu="${escHtml(s.id)}" aria-pressed="${on}">${String(idx + 1).padStart(2, '0')}. ${escHtml(s.name.split(' ').slice(-2).join(' '))} (${s.stars || 0})</button>`; }).join('')}</div>
            <div class="u-flex-end u-mt-12"><button type="button" class="zaui-btn zaui-btn-primary" id="sr-award-multi" ${pickedIds.size ? '' : 'disabled'}>${svgIcon('star', 15)} Thưởng +1 Sao "${escHtml(selectedReason)}" (${pickedIds.size} bé)</button></div>
          </div>
          <div class="u-pt-divider">
            <div class="zaui-label u-mb-8">3. Trừ -1 Sao (khi bấm nhầm) hoặc Đổi 10 / 20 Sao nhận quà:</div>
            <select id="sr-target-sel" class="zaui-select u-mb-8" aria-label="Chọn học sinh để trừ sao hoặc đổi quà">${cls.students.map((s, idx) => `<option value="${escHtml(s.id)}" ${s.id === targetId ? 'selected' : ''}>${String(idx + 1).padStart(2, '0')}. ${escHtml(s.name)} — Hiện có ${s.stars || 0} sao (Tổ ${normalizeGroupNo(s.groupNo)})</option>`).join('')}</select>
            <div class="edu-st-meta u-mb-8">Lý do khen gần nhất: <b>${escHtml(recentTags)}</b></div>
            <div class="u-flex-wrap">
              <button type="button" class="zaui-btn zaui-btn-sm" id="sr-minus-one" ${curStars >= 1 ? '' : 'disabled'}>Trừ -1 sao (Bấm nhầm)</button>
              <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber" id="sr-redeem-10" ${curStars >= 10 ? '' : 'disabled'}>${svgIcon('gift', 14)} Đổi 10 sao nhận quà</button>
              <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-emerald" id="sr-redeem-20" ${curStars >= 20 ? '' : 'disabled'}>${svgIcon('award', 14)} Đổi 20 sao nhận quà</button>
            </div>
          </div>
        </div>
      </div>`;

    wrap.querySelector('[data-close-modal]')?.addEventListener('click', close);
    wrap.querySelectorAll('[data-sr-reason]').forEach((b) => b.addEventListener('click', () => { selectedReason = b.dataset.srReason; renderModal(); }));
    wrap.querySelectorAll('[data-sr-stu]').forEach((b) => b.addEventListener('click', () => { const id = b.dataset.srStu; if (pickedIds.has(id)) pickedIds.delete(id); else pickedIds.add(id); renderModal(); }));
    wrap.querySelectorAll('[data-sr-pick-group]').forEach((b) => b.addEventListener('click', () => { const g = Number(b.dataset.srPickGroup); pickWhere(cls, (s) => normalizeGroupNo(s.groupNo) === g && (!attendDate || !isAbsentOnDate(cls, s.id, attendDate))); renderModal(); }));
    wrap.querySelector('#sr-pick-present')?.addEventListener('click', () => { pickWhere(cls, (s) => !attendDate || !isAbsentOnDate(cls, s.id, attendDate)); renderModal(); });
    wrap.querySelector('#sr-pick-none')?.addEventListener('click', () => { pickedIds.clear(); renderModal(); });
    wrap.querySelector('#sr-target-sel')?.addEventListener('change', (e) => { targetId = e.target.value; renderModal(); });

    wrap.querySelector('#sr-award-multi')?.addEventListener('click', () => {
      if (!pickedIds.size) return;
      let cnt = 0;
      mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students.forEach((s) => { if (pickedIds.has(s.id)) { applyStarDeltaToStudent(s, 1, selectedReason); cnt++; } }); }, { undoLabel: `Đã thưởng +1 sao (${selectedReason}) cho ${pickedIds.size} bé` });
      playStarChime('award'); close(); onUpdated?.(); showToast(`Đã thưởng +1 sao "${selectedReason}" cho ${cnt} học sinh!`);
    });
    wrap.querySelector('#sr-minus-one')?.addEventListener('click', () => {
      if (!stu || (stu.stars || 0) < 1) return;
      mutateRoster((st) => { applyStarDeltaToStudent(st.classes.find((x) => x.id === st.activeClassId).students.find((x) => x.id === targetId), -1); }, { undoLabel: `Đã trừ 1 sao của ${stu.name}` });
      onUpdated?.(); renderModal(); showToast(`Đã trừ 1 sao của ${stu.name} (còn ${Math.max(0, curStars - 1)} sao)!`);
    });
    for (const [sel, cost] of [['#sr-redeem-10', 10], ['#sr-redeem-20', 20]]) {
      wrap.querySelector(sel)?.addEventListener('click', () => {
        if (!stu || (stu.stars || 0) < cost) return;
        mutateRoster((st) => { redeemStudentStars(st.classes.find((x) => x.id === st.activeClassId).students.find((x) => x.id === targetId), cost); }, { undoLabel: `${stu.name} đổi ${cost} sao nhận quà` });
        playStarChime('redeem'); onUpdated?.(); renderModal(); showToast(`Chúc mừng ${stu.name} đã đổi ${cost} sao nhận quà (còn ${curStars - cost} sao)!`);
      });
    }
  }

  document.body.appendChild(wrap);
  wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  renderModal();
}
