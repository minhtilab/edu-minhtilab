// 55-Inch Classroom TV 4-Team Student Star Board v7.3.0 (Zero-CLS 76px Spotlight, Mobile 3+2 Filter Chips & Undo-Preserving Reason Chips)
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, isAbsentOnDate, mutateRoster } from '../../core/roster-db.js';
import { escHtml, normNfc } from '../../core/safe-dom.js';
import { playTvChime } from './tv-audio.js';

export const TV_STAR_REASONS = ['Phát biểu giỏi', 'Chữ sạch đẹp', 'Giúp đỡ bạn', 'Giữ trật tự', 'Làm bài nhanh', 'Lễ phép ngoan'];

export function tvNormalizeGroup(raw) {
  const n = Math.round(Number(raw) || 1);
  return n >= 1 && n <= 4 ? n : 1;
}

export function tvShortName(fullName) {
  const clean = String(fullName || '').trim().replace(/\s+/g, ' ');
  const parts = clean ? clean.split(' ') : [];
  return parts.length >= 3 ? parts.slice(-2).join(' ') : clean;
}

export function applyTvStarAward(student, reason = TV_STAR_REASONS[0]) {
  if (!student) return 0;
  student.stars = Math.min(999, Math.max(0, Math.round(Number(student.stars) || 0) + 1));
  const cleanReason = normNfc(reason || TV_STAR_REASONS[0]).slice(0, 48);
  if (cleanReason) {
    const cur = Array.isArray(student.starReasons) ? student.starReasons : [];
    student.starReasons = [cleanReason, ...cur.filter((x) => x !== cleanReason)].slice(0, 8);
  }
  return student.stars;
}

export function applyTvTeamAward(cls, groupNo, todayIso, reason = TV_STAR_REASONS[0]) {
  const g = tvNormalizeGroup(groupNo);
  const inGroup = (cls?.students || []).filter((s) => tvNormalizeGroup(s.groupNo) === g);
  if (!inGroup.length) return [];
  const presentGroup = todayIso ? inGroup.filter((s) => !isAbsentOnDate(cls, s.id, todayIso)) : inGroup;
  const targets = presentGroup.length ? presentGroup : inGroup;
  targets.forEach((s) => applyTvStarAward(s, reason));
  if (!Array.isArray(cls.teamScores) || cls.teamScores.length < 4) cls.teamScores = [0, 0, 0, 0];
  cls.teamScores[g - 1] = Math.min(9999, Math.max(0, (Number(cls.teamScores[g - 1]) || 0) + 1));
  return targets.map((s) => s.id);
}

export function retagTvAwardReason(cls, targetIds, newReason) {
  const clean = normNfc(newReason || '').slice(0, 48);
  if (!clean || !Array.isArray(targetIds) || !targetIds.length) return 0;
  const idSet = new Set(targetIds);
  let updated = 0;
  for (const s of cls?.students || []) {
    if (!idSet.has(s.id)) continue;
    const cur = Array.isArray(s.starReasons) ? s.starReasons : [];
    s.starReasons = [clean, ...cur.slice(1).filter((x) => x !== clean)].slice(0, 8);
    updated++;
  }
  return updated;
}

export function buildTvSpotlightInnerHtml(cls, spotlight, selectedReason) {
  if (!spotlight) {
    return `<div class="edu-tv-spot-idle">${svgIcon('sparkles', 18)} <span><b>Bảng Vinh Danh Trên TV:</b> Cô chọn lý do tích cực rồi chạm tên học sinh (hoặc <b>+1 Tổ</b>) để phát chuông Ting! và khen trước lớp.</span></div>`;
  }
  const tag = spotlight.reason || selectedReason || TV_STAR_REASONS[0];
  if (spotlight.kind === 'team') {
    return `<div class="edu-tv-spot-active">
      <div class="edu-tv-spot-badge">${svgIcon('award', 16)} VINH DANH CẢ TỔ ${spotlight.groupNo} (+1 SAO & +1 ĐIỂM TỔ)</div>
      <div class="edu-tv-spot-name">Tổ ${spotlight.groupNo} (${spotlight.count} học sinh) • "${escHtml(tag)}"</div>
    </div>`;
  }
  const stu = (cls?.students || []).find((s) => s.id === spotlight.studentId);
  if (!stu) return buildTvSpotlightInnerHtml(cls, null, selectedReason);
  const g = tvNormalizeGroup(stu.groupNo);
  return `<div class="edu-tv-spot-active">
    <div class="edu-tv-spot-badge">${svgIcon('star', 16)} CÔ KHEN NGỢI TRƯỚC LỚP (+1 SAO)</div>
    <div class="edu-tv-spot-name"><span>${escHtml(stu.avatar || '')}</span> ${escHtml(stu.name)} (Tổ ${g}) — "${escHtml(tag)}" • Tổng: ${stu.stars || 0} sao</div>
  </div>`;
}

export function renderTvStarBoardHtml(cls, todayIso, state = {}) {
  if (!cls.students.length) {
    return `<section class="zaui-card"><div class="u-empty-state">Lớp chưa có học sinh. Cô sang mục <b>Lớp Của Cô</b> nạp danh sách trước khi mở Bảng Sao TV nhé!</div></section>`;
  }
  const selectedReason = state.selectedReason || TV_STAR_REASONS[0];
  const activeGroup = state.groupFilter >= 1 && state.groupFilter <= 4 ? state.groupFilter : 0;
  const spotlight = state.spotlight || null;
  const spotIds = new Set(spotlight?.targetIds || (spotlight?.studentId ? [spotlight.studentId] : []));
  const byGroup = [1, 2, 3, 4].map((g) => cls.students.map((st, idx) => ({ st, idx, g: tvNormalizeGroup(st.groupNo) })).filter((x) => x.g === g));
  const groupsToShow = activeGroup > 0 ? [activeGroup] : [1, 2, 3, 4];

  return `<section class="zaui-card">
    <div class="zaui-card-title">
      <span>Bảng Sao 4 Tổ Trên TV 55 Inch (${escHtml(cls.className)} • ${cls.students.length} bé)</span>
      <span class="edu-stat-pill is-blue">Chạm tên bé = +1 Sao & lưu lý do khen</span>
    </div>
    <div class="edu-chip-row u-mb-12" role="toolbar" aria-label="Chọn lý do khen trên TV">
      ${TV_STAR_REASONS.map((tag) => `<button type="button" class="edu-chip ${selectedReason === tag ? 'is-active' : ''}" data-tv-reason="${escHtml(tag)}" aria-pressed="${selectedReason === tag}">${svgIcon('sparkles', 13)} ${escHtml(tag)}</button>`).join('')}
    </div>
    <div id="tv-star-spotlight" class="edu-tv-spotlight ${spotlight ? 'is-lit' : ''} u-mb-12" role="status" aria-live="polite">
      ${buildTvSpotlightInnerHtml(cls, spotlight, selectedReason)}
    </div>
    <div class="edu-group-filter-bar" role="toolbar" aria-label="Lọc Tổ trên Bảng Sao TV">
      <button type="button" class="edu-chip edu-group-chip is-all u-tabular ${activeGroup === 0 ? 'is-active' : ''}" data-tv-group="0" aria-pressed="${activeGroup === 0}">Cả lớp (${cls.students.length})</button>
      ${[1, 2, 3, 4].map((g) => `<button type="button" class="edu-chip edu-group-chip is-team u-tabular ${activeGroup === g ? 'is-active' : ''}" data-tv-group="${g}" aria-pressed="${activeGroup === g}">Tổ ${g} (${byGroup[g - 1].length})</button>`).join('')}
    </div>
    <div class="edu-tv-star-board ${activeGroup > 0 ? 'is-single-group' : ''}">
      ${groupsToShow.map((g) => {
        const list = byGroup[g - 1], presentCnt = list.filter((x) => !isAbsentOnDate(cls, x.st.id, todayIso)).length;
        return `<section class="edu-group-col is-g${g}" aria-label="Bảng sao Tổ ${g}">
          <div class="edu-group-hdr">
            <div><div class="edu-group-title">TỔ ${g}</div><div class="edu-group-stat u-tabular">${presentCnt}/${list.length} có mặt</div></div>
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber u-tabular" data-tv-star-team="${g}" aria-label="Thưởng 1 Sao cho cả Tổ ${g}" ${list.length ? '' : 'disabled'}>${svgIcon('star', 13)} +1 Tổ ${g}</button>
          </div>
          ${!list.length ? `<div class="u-empty-state">Chưa xếp học sinh</div>` : `<div class="edu-tv-stu-grid">
            ${list.map(({ st, idx }) => {
              const stt = String(idx + 1).padStart(2, '0'), isAbs = isAbsentOnDate(cls, st.id, todayIso);
              return `<button type="button" class="edu-tv-stu-btn ${spotIds.has(st.id) ? 'is-spotlight' : ''} ${isAbs ? 'is-absent' : ''}" data-tv-star-stu="${escHtml(st.id)}" title="${escHtml(`${stt}. ${st.name}${isAbs ? ' (Nghỉ hôm nay)' : ''} — Bấm thưởng +1 Sao`)}" aria-label="Thưởng 1 Sao cho ${escHtml(st.name)} (hiện có ${st.stars || 0} sao)">
                <span class="edu-tv-stu-av" aria-hidden="true">${escHtml(st.avatar || stt)}</span>
                <span class="edu-tv-stu-name"><span class="u-tabular">${stt}.</span> ${escHtml(tvShortName(st.name))}</span>
                <span class="edu-tv-stu-score u-tabular">${svgIcon('star', 12)} <span data-tv-star-val>${st.stars || 0}</span></span>
              </button>`;
            }).join('')}
          </div>`}
        </section>`;
      }).join('')}
    </div>
  </section>`;
}

export function patchTvStarDomInPlace(container, cls, spotlight, selectedReason) {
  const spotEl = container.querySelector('#tv-star-spotlight');
  if (!spotEl) return false;
  spotEl.classList.toggle('is-lit', Boolean(spotlight));
  spotEl.innerHTML = buildTvSpotlightInnerHtml(cls, spotlight, selectedReason);
  const litIds = new Set(spotlight?.targetIds || (spotlight?.studentId ? [spotlight.studentId] : []));
  container.querySelectorAll('[data-tv-star-stu]').forEach((btn) => {
    const sid = btn.getAttribute('data-tv-star-stu'), st = cls.students.find((s) => s.id === sid);
    btn.classList.toggle('is-spotlight', litIds.has(sid));
    if (st) {
      const valEl = btn.querySelector('[data-tv-star-val]');
      if (valEl) valEl.textContent = String(st.stars || 0);
      btn.setAttribute('aria-label', `Thưởng 1 Sao cho ${st.name} (hiện có ${st.stars || 0} sao)`);
    }
  });
  if (Array.isArray(cls.teamScores)) {
    container.querySelectorAll('[data-tv-team-score]').forEach((el) => {
      const idx = Number(el.getAttribute('data-tv-team-score'));
      if (Number.isFinite(idx) && cls.teamScores[idx] !== undefined) el.textContent = String(cls.teamScores[idx]);
    });
  }
  return true;
}

export function bindTvStarBoardEvents(container, { today, starState, getMuted, onSyncSession, render }) {
  container.querySelectorAll('[data-tv-reason]').forEach((b) => b.addEventListener('click', () => {
    const nextReason = b.dataset.tvReason || TV_STAR_REASONS[0];
    starState.selectedReason = nextReason;
    container.querySelectorAll('[data-tv-reason]').forEach((chip) => {
      const active = chip.dataset.tvReason === nextReason;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    if (onSyncSession) onSyncSession();
  }));
  container.querySelectorAll('[data-tv-group]').forEach((b) => b.addEventListener('click', () => { starState.groupFilter = Number(b.dataset.tvGroup) || 0; render(); }));
  container.querySelectorAll('[data-tv-star-stu]').forEach((b) => b.addEventListener('click', () => {
    const sid = b.dataset.tvStarStu, stu = getActiveClass().students.find((s) => s.id === sid);
    if (!stu) return;
    mutateRoster((st) => { applyTvStarAward(st.classes.find((x) => x.id === st.activeClassId).students.find((s) => s.id === sid), starState.selectedReason); }, { undoLabel: `Đã thưởng +1 sao (${starState.selectedReason}) cho ${stu.name}` });
    starState.spotlight = { kind: 'student', studentId: sid, targetIds: [sid], reason: starState.selectedReason };
    playTvChime('ting', getMuted());
    if (!patchTvStarDomInPlace(container, getActiveClass(), starState.spotlight, starState.selectedReason)) render();
  }));
  container.querySelectorAll('[data-tv-star-team]').forEach((b) => b.addEventListener('click', () => {
    const g = Number(b.dataset.tvStarTeam) || 1;
    let ids = [];
    mutateRoster((st) => { ids = applyTvTeamAward(st.classes.find((x) => x.id === st.activeClassId), g, today, starState.selectedReason); }, { undoLabel: `Đã thưởng +1 sao (${starState.selectedReason}) cho cả Tổ ${g}` });
    if (!ids.length) return;
    starState.spotlight = { kind: 'team', groupNo: g, count: ids.length, targetIds: ids, reason: starState.selectedReason };
    playTvChime('ting', getMuted());
    if (!patchTvStarDomInPlace(container, getActiveClass(), starState.spotlight, starState.selectedReason)) render();
  }));
}
