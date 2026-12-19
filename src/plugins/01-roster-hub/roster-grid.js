// 4-Group Compact Tile Grid, Detailed List Renderer & Zero-CLS Surgical DOM Patcher v7.2.0 (<=220 lines)
import { svgIcon } from '../../core/icons.js';
import { getMonthAbsentDates, isAbsentOnDate } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';

export const ROSTER_VIEW_PREF_KEY = 'edu_roster_view_mode';
export const AUTO_GRID_THRESHOLD = 16;
const TONE_CLASSES = ['is-rose', 'is-blue', 'is-emerald', 'is-amber', 'is-violet'];

export function normalizeGroupNo(rawGroup) {
  const n = Math.round(Number(rawGroup) || 1);
  return n >= 1 && n <= 4 ? n : 1;
}

export function readRosterViewPref(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem?.(ROSTER_VIEW_PREF_KEY) || '';
    return raw === 'grid' || raw === 'list' ? raw : '';
  } catch { return ''; }
}

export function writeRosterViewPref(mode, storage = globalThis.localStorage) {
  try {
    if (mode === 'grid' || mode === 'list') storage?.setItem?.(ROSTER_VIEW_PREF_KEY, mode);
    else storage?.removeItem?.(ROSTER_VIEW_PREF_KEY);
  } catch { /* ignore storage quota or private mode */ }
}

export function resolveEffectiveRosterView(cls, explicitPref = readRosterViewPref()) {
  if (explicitPref === 'grid' || explicitPref === 'list') return explicitPref;
  return (cls?.students?.length || 0) >= AUTO_GRID_THRESHOLD ? 'grid' : 'list';
}

export function shortStudentTileName(fullName) {
  const clean = String(fullName || '').trim().replace(/\s+/g, ' ');
  const parts = clean ? clean.split(' ') : [];
  return parts.length >= 3 ? parts.slice(-2).join(' ') : clean;
}

export function filterRosterStudents(cls, query = '') {
  const qLow = String(query || '').trim().toLowerCase();
  return (cls?.students || [])
    .map((st, idx) => ({ st, idx, groupNo: normalizeGroupNo(st.groupNo) }))
    .filter(({ st, groupNo }) => !qLow || [
      st.name, st.nickname, st.moetId, st.parentPhone, st.parentZalo, st.privateNote,
      `tổ ${groupNo}`, ...(Array.isArray(st.starReasons) ? st.starReasons : []),
    ].some((x) => String(x || '').toLowerCase().includes(qLow)));
}

export function countVisibleByGroup(visibleItems) {
  const counts = [0, 0, 0, 0];
  for (const item of visibleItems) counts[item.groupNo - 1]++;
  return counts;
}

export function hasActiveMonthOverride(cls, ym) {
  const ymOv = cls?.absentOverrides && Object.hasOwn(cls.absentOverrides, ym) ? cls.absentOverrides[ym] : null;
  return Boolean(ymOv && (cls?.students || []).some((s) => Object.hasOwn(ymOv, s.id)));
}

export function renderRosterListHtml(cls, visibleItems, { attendDate }) {
  if (!cls.students.length) {
    return `<div class="u-empty-state">Lớp chưa có học sinh. Cô bấm <b>Nạp Excel / Word / Ảnh</b> hoặc <b>Thêm bé</b> để bắt đầu nhé!</div>`;
  }
  if (!visibleItems.length) return `<div class="u-empty-state">Không tìm thấy học sinh phù hợp với từ khóa tìm kiếm.</div>`;
  const ym = attendDate.slice(0, 7);
  return visibleItems.map(({ st, idx, groupNo }) => {
    const tone = TONE_CLASSES[idx % TONE_CLASSES.length];
    const isAbs = isAbsentOnDate(cls, st.id, attendDate), monthDates = getMonthAbsentDates(cls, st.id, ym);
    const contactTag = st.parentPhone ? `eNetViet: ${st.parentPhone}` : (st.parentZalo ? `Zalo: ${st.parentZalo}` : st.dob);
    const lastReason = Array.isArray(st.starReasons) && st.starReasons[0] ? `Khen: ${st.starReasons[0]}` : null;
    const subMeta = [
      `Tổ ${groupNo}`, contactTag, lastReason,
      monthDates.length ? `Nghỉ T${ym.slice(5, 7)}: ${monthDates.join(', ')}` : null,
      st.privateNote ? `Ghi chú riêng: ${st.privateNote}` : null,
    ].filter(Boolean).join(' • ');
    return `
      <div class="bw-student-row ${isAbs ? 'is-absent' : ''}" data-row-idx="${idx}">
        <div class="u-flex-row">
          <span class="bw-stt-badge is-cubby ${tone}" title="Ký hiệu cá nhân">${escHtml(st.avatar || String(idx + 1).padStart(2, '0'))}</span>
          <div class="u-grow">
            <div class="edu-st-name"><span class="u-tabular">${String(idx + 1).padStart(2, '0')}.</span> ${escHtml(st.name)}${st.nickname ? `<span class="edu-st-nick">(${escHtml(st.nickname)})</span>` : ''}</div>
            <div class="edu-st-meta u-tabular">${escHtml(subMeta)}</div>
          </div>
        </div>
        <div class="u-flex-actions">
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber u-tabular" data-star-idx="${idx}" title="Cộng 1 Sao thi đua">${svgIcon('star', 14)} ${st.stars || 0}</button>
          <button type="button" class="zaui-btn zaui-btn-sm ${isAbs ? 'zaui-btn-amber' : 'zaui-btn-emerald'}" data-att-idx="${idx}">${isAbs ? 'Nghỉ phép' : `${svgIcon('check', 14)} Có mặt`}</button>
          <button type="button" class="zaui-btn zaui-btn-sm" data-slip-idx="${idx}">Phiếu</button>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" aria-label="Sửa hồ sơ ${escHtml(st.name)}" data-edit-st="${escHtml(st.id)}">${svgIcon('edit', 15)}</button>
        </div>
      </div>`;
  }).join('');
}

export function renderRosterGridHtml(cls, visibleItems, { attendDate, groupFilter = 0, hasQuery = false }) {
  if (!cls.students.length) {
    return `<div class="u-empty-state">Lớp chưa có học sinh. Cô bấm <b>Nạp Excel / Word / Ảnh</b> hoặc <b>Thêm bé</b> để bắt đầu nhé!</div>`;
  }
  if (!visibleItems.length) return `<div class="u-empty-state">Không tìm thấy học sinh phù hợp với từ khóa tìm kiếm.</div>`;

  const gCounts = countVisibleByGroup(visibleItems), activeGroup = groupFilter >= 1 && groupFilter <= 4 ? groupFilter : 0;
  const chipBar = `
    <div class="edu-group-filter-bar" role="toolbar" aria-label="Chọn nhanh theo Tổ">
      <button type="button" class="edu-chip edu-group-chip is-all u-tabular ${activeGroup === 0 ? 'is-active' : ''}" data-group-filter="0" aria-pressed="${activeGroup === 0}">Cả lớp (${visibleItems.length})</button>
      ${[1, 2, 3, 4].map((g) => `<button type="button" class="edu-chip edu-group-chip is-team u-tabular ${activeGroup === g ? 'is-active' : ''}" data-group-filter="${g}" aria-pressed="${activeGroup === g}">Tổ ${g} (${gCounts[g - 1]})</button>`).join('')}
    </div>`;

  if (activeGroup > 0 && gCounts[activeGroup - 1] === 0) {
    return `${chipBar}<div class="u-empty-state">Tổ ${activeGroup} không có học sinh khớp điều kiện lọc. Cô bấm <b>Cả lớp (${visibleItems.length})</b> để xem các tổ khác nhé!</div>`;
  }

  const colsHtml = (activeGroup > 0 ? [activeGroup] : [1, 2, 3, 4]).map((g) => {
    const wholeGroup = cls.students.filter((s) => normalizeGroupNo(s.groupNo) === g);
    const presentWhole = wholeGroup.filter((s) => !isAbsentOnDate(cls, s.id, attendDate)).length;
    const groupItems = visibleItems.filter((x) => x.groupNo === g);
    const emptyMsg = hasQuery && wholeGroup.length ? 'Không có bé khớp tìm kiếm' : 'Chưa xếp học sinh';
    const tilesHtml = !groupItems.length
      ? `<div class="u-empty-state">${emptyMsg}</div>`
      : `<div class="edu-group-tiles">${groupItems.map(({ st, idx }) => {
        const isAbs = isAbsentOnDate(cls, st.id, attendDate), stt = String(idx + 1).padStart(2, '0');
        const reasonHint = Array.isArray(st.starReasons) && st.starReasons[0] ? ` • Khen: ${st.starReasons[0]}` : '';
        const fullLabel = `${stt}. ${st.name}${st.nickname ? ` (${st.nickname})` : ''} • Tổ ${g}${reasonHint}`;
        return `
          <div class="bw-compact-tile ${isAbs ? 'is-absent' : ''}" data-tile-idx="${idx}" data-tile-group="${g}">
            <button type="button" class="bw-tile-head" data-edit-st="${escHtml(st.id)}" title="${escHtml(fullLabel)}" aria-label="Sửa hồ sơ ${escHtml(fullLabel)}">
              <span class="bw-tile-av" aria-hidden="true">${escHtml(st.avatar || stt)}</span>
              <span class="bw-tile-name"><span class="u-tabular">${stt}.</span> ${escHtml(shortStudentTileName(st.name))}</span>
            </button>
            <div class="bw-tile-actions">
              <button type="button" class="bw-tile-btn ${isAbs ? 'is-amber' : 'is-emerald'}" data-att-idx="${idx}" aria-pressed="${!isAbs}" title="Điểm danh ${escHtml(st.name)}">${isAbs ? 'Nghỉ' : `${svgIcon('check', 12)} Có mặt`}</button>
              <button type="button" class="bw-tile-btn is-star u-tabular" data-star-idx="${idx}" title="Cộng 1 Sao thi đua cho ${escHtml(st.name)}" aria-label="Cộng 1 Sao cho ${escHtml(st.name)} (hiện có ${st.stars || 0} sao)">${svgIcon('star', 12)} <span data-star-val>${st.stars || 0}</span></button>
              <button type="button" class="bw-tile-btn is-icon u-hide-mobile" data-slip-idx="${idx}" title="Mở phiếu khen ${escHtml(st.name)}" aria-label="Mở phiếu khen ${escHtml(st.name)}">${svgIcon('award', 13)}</button>
            </div>
          </div>`;
      }).join('')}</div>`;
    return `
      <section class="edu-group-col is-g${g}" data-group-col="${g}" aria-label="Danh sách Tổ ${g}">
        <div class="edu-group-hdr">
          <div><span class="edu-group-title">TỔ ${g}</span> <span class="edu-group-stat u-tabular" data-group-stat="${g}">${presentWhole}/${wholeGroup.length}</span></div>
          ${wholeGroup.length ? `<button type="button" class="bw-group-star-btn" data-team-star="${g}" title="Thưởng +1 Sao cho cả Tổ ${g}" aria-label="Thưởng 1 Sao cho cả Tổ ${g}">${svgIcon('star', 11)} +1 Tổ</button>` : ''}
        </div>
        ${tilesHtml}
      </section>`;
  }).join('');

  return `${chipBar}<div class="edu-four-groups ${activeGroup > 0 ? 'is-single-group' : ''}">${colsHtml}</div>`;
}

export function patchRosterQuickStatsDom(container, cls, attendDate) {
  const total = cls.students.length, ym = attendDate.slice(0, 7);
  const absentCount = cls.students.filter((s) => isAbsentOnDate(cls, s.id, attendDate)).length;
  const pTot = container.querySelector('#stat-total'), pPres = container.querySelector('#stat-present'), pAbs = container.querySelector('#stat-absent');
  if (pTot) pTot.textContent = `Sĩ số: ${total}`;
  if (pPres) pPres.textContent = `Có mặt: ${Math.max(0, total - absentCount)}`;
  if (pAbs) {
    pAbs.textContent = `Nghỉ ${attendDate.slice(8, 10)}/${attendDate.slice(5, 7)}: ${absentCount}`;
    pAbs.classList.toggle('is-amber', absentCount > 0);
  }
  for (const g of [1, 2, 3, 4]) {
    const gStat = container.querySelector(`[data-group-stat="${g}"]`);
    if (gStat) {
      const wg = cls.students.filter((s) => normalizeGroupNo(s.groupNo) === g);
      gStat.textContent = `${wg.filter((s) => !isAbsentOnDate(cls, s.id, attendDate)).length}/${wg.length}`;
    }
  }
  const allBtn = container.querySelector('#btn-all-present');
  if (allBtn) allBtn.disabled = !(total > 0 && (absentCount > 0 || hasActiveMonthOverride(cls, ym)));
}

export function patchGridTileInPlace(container, cls, idx, attendDate) {
  const tile = container.querySelector(`[data-tile-idx="${idx}"]`), st = cls.students[idx];
  if (!tile || !st) return false;
  const isAbs = isAbsentOnDate(cls, st.id, attendDate);
  tile.classList.toggle('is-absent', isAbs);
  const attBtn = tile.querySelector(`[data-att-idx="${idx}"]`);
  if (attBtn) {
    attBtn.classList.toggle('is-amber', isAbs);
    attBtn.classList.toggle('is-emerald', !isAbs);
    attBtn.setAttribute('aria-pressed', String(!isAbs));
    attBtn.innerHTML = isAbs ? 'Nghỉ' : `${svgIcon('check', 12)} Có mặt`;
  }
  const starBtn = tile.querySelector(`[data-star-idx="${idx}"]`);
  const starVal = starBtn?.querySelector('[data-star-val]');
  if (starVal) starVal.textContent = String(st.stars || 0);
  if (starBtn) starBtn.setAttribute('aria-label', `Cộng 1 Sao cho ${st.name} (hiện có ${st.stars || 0} sao)`);
  patchRosterQuickStatsDom(container, cls, attendDate);
  return true;
}
