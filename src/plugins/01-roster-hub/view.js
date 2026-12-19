// Homeroom Roster Hub v7.2.0: 36-Student 4-Group Grid <-> List, ClassDojo Star Reasons & Gift Redeem, Pair Rules & Compact ? Help
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, getClassYm, getTodayIso, isAbsentOnDate, mutateRoster, toggleAttendanceOnDate } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { openSmartImportModal } from '../../core/staging-modal-ui.js';
import { bindClassroomToolsEvents, renderClassroomToolsHtml } from './classroom-tools.js';
import { openStudentEditModal } from './modals.js';
import { bindGrade2OnboardingEvents, renderGrade2OnboardingHtml } from './onboarding-bar.js';
import {
  filterRosterStudents, hasActiveMonthOverride, normalizeGroupNo, patchGridTileInPlace, patchRosterQuickStatsDom,
  readRosterViewPref, renderRosterGridHtml, renderRosterListHtml, resolveEffectiveRosterView, writeRosterViewPref,
} from './roster-grid.js';
import { bindSeatingMapEvents, renderSeatingMapHtml } from './seating-map.js';
import { applyStarDeltaToStudent, awardTeamStars, isStarSoundEnabled, openStarStudioModal, playStarChime, setStarSoundEnabled } from './star-rewards.js';

const VIEW_STATE_BY_CLASS = new Map();
function getSavedViewState(cls) {
  const today = getTodayIso(), initYm = getClassYm(cls), defDate = initYm === today.slice(0, 7) ? today : `${initYm}-01`;
  if (!VIEW_STATE_BY_CLASS.has(cls.id)) VIEW_STATE_BY_CLASS.set(cls.id, { attendDate: defDate, groupFilter: 0, helpOpen: false, toolMode: '' });
  return VIEW_STATE_BY_CLASS.get(cls.id);
}

export function mount(container, { navigateTab, showToast }) {
  let query = '', explicitViewPref = readRosterViewPref();
  const initCls = getActiveClass(), initSaved = getSavedViewState(initCls);
  let lastClassId = initCls.id, attendDate = initSaved.attendDate, groupFilter = initSaved.groupFilter, helpOpen = initSaved.helpOpen;
  const toolState = { mode: initSaved.toolMode || '', pickedId: null, groupPreview: false, swapId: null, seatHelp: false };
  const saveMem = () => VIEW_STATE_BY_CLASS.set(lastClassId, { attendDate, groupFilter, helpOpen, toolMode: toolState.mode });

  function buildRosterBodyHtml(cls) {
    const viewMode = resolveEffectiveRosterView(cls, explicitViewPref), visible = filterRosterStudents(cls, query);
    return viewMode === 'grid'
      ? renderRosterGridHtml(cls, visible, { attendDate, groupFilter, hasQuery: Boolean(query.trim()) })
      : renderRosterListHtml(cls, visible, { attendDate });
  }

  function refreshListInPlace() {
    explicitViewPref = readRosterViewPref();
    const cls = getActiveClass(), listEl = container.querySelector('#roster-list-body');
    if (!listEl || toolState.mode === 'caller') { render(); return; }
    const viewMode = resolveEffectiveRosterView(cls, explicitViewPref);
    listEl.classList.toggle('is-grid-mode', viewMode === 'grid');
    listEl.innerHTML = buildRosterBodyHtml(cls);
    bindRosterListEvents(listEl);
    patchRosterQuickStatsDom(container, cls, attendDate);
  }

  const openStarModal = (opts = {}) => openStarStudioModal({ ...opts, attendDate, onUpdated: refreshListInPlace, showToast });

  function bindRosterListEvents(listEl) {
    if (!listEl) return;
    listEl.querySelectorAll('[data-group-filter]').forEach((b) => b.addEventListener('click', () => {
      groupFilter = Number(b.dataset.groupFilter) || 0; saveMem(); refreshListInPlace();
    }));
    listEl.querySelectorAll('[data-team-star]').forEach((b) => b.addEventListener('click', () => {
      const g = Number(b.dataset.teamStar);
      let rewarded = 0;
      mutateRoster((st) => { rewarded = awardTeamStars(st.classes.find((x) => x.id === st.activeClassId), g, attendDate, `Thi đua Tổ ${g}`); }, { undoLabel: `Đã thưởng +1 sao cho cả Tổ ${g}` });
      if (!rewarded) return;
      playStarChime('award');
      const cls = getActiveClass();
      if (toolState.mode !== 'caller' && resolveEffectiveRosterView(cls, explicitViewPref) === 'grid') {
        cls.students.forEach((s, idx) => { if (normalizeGroupNo(s.groupNo) === g) patchGridTileInPlace(container, cls, idx, attendDate); });
      } else refreshListInPlace();
      showToast(`Đã thưởng +1 sao thi đua cho ${rewarded} bé có mặt của Tổ ${g}!`);
    }));
    listEl.querySelectorAll('[data-star-idx]').forEach((b) => b.addEventListener('click', () => {
      const idx = Number(b.dataset.starIdx);
      mutateRoster((st) => { applyStarDeltaToStudent(st.classes.find((x) => x.id === st.activeClassId).students[idx], 1); });
      playStarChime('award');
      const cls = getActiveClass();
      if (toolState.mode !== 'caller' && resolveEffectiveRosterView(cls, explicitViewPref) === 'grid' && patchGridTileInPlace(container, cls, idx, attendDate)) return;
      refreshListInPlace();
    }));
    listEl.querySelectorAll('[data-att-idx]').forEach((b) => b.addEventListener('click', () => {
      const idx = Number(b.dataset.attIdx);
      mutateRoster((st) => { const c = st.classes.find((x) => x.id === st.activeClassId); toggleAttendanceOnDate(c, c.students[idx], attendDate); });
      const cls = getActiveClass();
      if (toolState.mode !== 'caller' && resolveEffectiveRosterView(cls, explicitViewPref) === 'grid' && patchGridTileInPlace(container, cls, idx, attendDate)) return;
      refreshListInPlace();
    }));
    listEl.querySelectorAll('[data-slip-idx]').forEach((b) => b.addEventListener('click', () => navigateTab('student-cards', { studentIdx: Number(b.dataset.slipIdx) })));
    listEl.querySelectorAll('[data-edit-st]').forEach((b) => b.addEventListener('click', () => openStudentEditModal(b.dataset.editSt, render, showToast, {
      onOpenSlip: (sIdx) => navigateTab('student-cards', { studentIdx: sIdx }),
      onOpenStarStudio: (sid) => openStarModal({ initialStudentId: sid }),
    })));
  }

  function render() {
    const cls = getActiveClass();
    explicitViewPref = readRosterViewPref();
    if (cls.id !== lastClassId) {
      lastClassId = cls.id;
      const st = getSavedViewState(cls);
      attendDate = st.attendDate; groupFilter = st.groupFilter; helpOpen = st.helpOpen;
    }
    if (groupFilter > 0 && !cls.students.some((s) => normalizeGroupNo(s.groupNo) === groupFilter)) groupFilter = 0;
    const total = cls.students.length, ym = attendDate.slice(0, 7), viewMode = resolveEffectiveRosterView(cls, explicitViewPref);
    const onboardingHtml = renderGrade2OnboardingHtml(cls), hasOnboard = Boolean(onboardingHtml);
    const absentCount = cls.students.filter((s) => isAbsentOnDate(cls, s.id, attendDate)).length;
    const showAllPresent = total > 0 && (absentCount > 0 || hasActiveMonthOverride(cls, ym)), soundOn = isStarSoundEnabled();
    const quickItems = [
      { id: 'daily', label: 'Dặn Dò Hằng Ngày', tone: 'is-rose', icon: 'megaphone' },
      { id: 'weekend', label: 'Phiếu Cuối Tuần', tone: 'is-violet', icon: 'calendar' },
      { id: 'tv', label: 'Chiếu TV Lớp', tone: 'is-blue', icon: 'tv' },
      { id: 'praise', label: cls.level === 'mamnon' ? 'Phiếu Bé Ngoan' : 'Thiệp Khen Riêng', tone: 'is-emerald', icon: 'award' },
    ];

    container.innerHTML = `
      ${onboardingHtml}
      <div class="edu-quick-strip" role="navigation" aria-label="Lối tắt công cụ chủ nhiệm" data-webmcp-tool="manage_local_classroom_roster">
        ${quickItems.map((c) => `<button type="button" class="bw-circle-item" data-quick-action="${escHtml(c.id)}"><span class="bw-circle-icon ${c.tone}">${svgIcon(c.icon, 20)}</span><span class="bw-circle-label">${escHtml(c.label)}</span></button>`).join('')}
      </div>
      ${toolState.mode === 'seating' ? renderSeatingMapHtml(cls, toolState.swapId, toolState.seatHelp) : ''}
      ${toolState.mode === 'caller' ? renderClassroomToolsHtml(cls, attendDate, toolState.pickedId, toolState.groupPreview) : ''}
      <section class="zaui-card">
        <div class="zaui-card-title">
          <div class="u-flex-wrap">
            <span>Điểm danh & Tích sao (${escHtml(cls.className)})</span>
            ${!hasOnboard ? `<button type="button" class="zaui-btn zaui-btn-sm edu-help-btn" id="btn-roster-help" aria-expanded="${helpOpen}" aria-label="Xem hướng dẫn nhanh sổ lớp" title="Hướng dẫn nhanh">?</button>` : ''}
          </div>
          <div class="u-flex-wrap">
            <input type="date" id="att-date-inp" class="zaui-input u-w-auto" aria-label="Ngày điểm danh" value="${escHtml(attendDate)}" />
            <span id="stat-total" class="edu-stat-pill is-blue">Sĩ số: ${total}</span>
            <span id="stat-present" class="edu-stat-pill is-emerald">Có mặt: ${Math.max(0, total - absentCount)}</span>
            <span id="stat-absent" class="edu-stat-pill ${absentCount ? 'is-amber' : ''}">Nghỉ ${escHtml(attendDate.slice(8, 10))}/${escHtml(attendDate.slice(5, 7))}: ${absentCount}</span>
          </div>
        </div>
        ${!hasOnboard && helpOpen ? `<div class="edu-callout edu-callout-info u-mb-12"><b>Mẹo đứng lớp nhanh:</b> Bấm <b>+1 Tổ</b> hoặc nút Sao trên thẻ để thưởng nóng; mở <b>Khen & Đổi quà</b> để gắn thẻ lý do tích cực, trừ 1 sao bấm nhầm hoặc đổi 10–20 sao nhận quà; mở <b>Sơ đồ chỗ / Gọi tên</b> để đặt luật tách cặp nói chuyện riêng.</div>` : ''}
        <div class="edu-roster-toolbar">
          <div class="edu-search-wrap"><span class="edu-search-icon">${svgIcon('search', 16)}</span><input type="search" id="roster-search-inp" class="zaui-input edu-search-inp" aria-label="Tìm học sinh trong lớp" value="${escHtml(query)}" placeholder="Tìm tên bé, SĐT, Mã ĐD, Tổ 1–4…" /></div>
          <div class="zaui-seg-row edu-view-toggle" role="group" aria-label="Chế độ hiển thị danh sách lớp">
            <button type="button" class="zaui-seg-pill ${viewMode === 'grid' ? 'is-active' : ''}" data-roster-view="grid" aria-pressed="${viewMode === 'grid'}">${svgIcon('grid', 14)} Lưới 4 Tổ</button>
            <button type="button" class="zaui-seg-pill ${viewMode === 'list' ? 'is-active' : ''}" data-roster-view="list" aria-pressed="${viewMode === 'list'}">${svgIcon('list', 14)} Danh sách</button>
          </div>
          <div class="u-flex-actions">
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber" id="btn-open-star-studio">${svgIcon('star', 14)} Khen & Đổi quà</button>
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" id="btn-star-sound" aria-pressed="${soundOn}" aria-label="${soundOn ? 'Tắt chuông thưởng sao' : 'Bật chuông thưởng sao'}" title="${soundOn ? 'Đang bật chuông Ting!' : 'Đang tắt chuông'}">${svgIcon(soundOn ? 'volume' : 'mute', 15)}</button>
            <button type="button" class="zaui-btn zaui-btn-sm ${toolState.mode === 'seating' ? 'zaui-btn-soft' : ''}" aria-expanded="${toolState.mode === 'seating'}" data-quick-action="seating">${svgIcon('users', 14)} Sơ đồ chỗ</button>
            <button type="button" class="zaui-btn zaui-btn-sm ${toolState.mode === 'caller' ? 'zaui-btn-soft' : ''}" aria-expanded="${toolState.mode === 'caller'}" id="btn-toggle-caller">${svgIcon('shuffle', 14)} Gọi tên</button>
            <button type="button" class="zaui-btn zaui-btn-sm" id="btn-all-present" ${showAllPresent ? '' : 'disabled'}>${svgIcon('check', 14)} Đủ cả lớp</button>
            ${!hasOnboard ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-soft" data-quick-action="paste">${svgIcon('upload', 14)} Nạp Excel / Ảnh</button>` : ''}
            <button type="button" class="zaui-btn zaui-btn-sm ${hasOnboard ? 'zaui-btn-soft' : 'zaui-btn-primary'}" id="btn-add-one">${svgIcon('plus', 14)} Thêm bé</button>
          </div>
        </div>
        <div class="edu-roster-list ${viewMode === 'grid' ? 'is-grid-mode' : ''}" id="roster-list-body">${buildRosterBodyHtml(cls)}</div>
      </section>`;

    bindGrade2OnboardingEvents(container, render, showToast);
    if (toolState.mode === 'seating') bindSeatingMapEvents(container, toolState, render, showToast);
    if (toolState.mode === 'caller') bindClassroomToolsEvents(container, attendDate, toolState, render, showToast);

    container.querySelector('#btn-roster-help')?.addEventListener('click', () => { helpOpen = !helpOpen; saveMem(); render(); });
    container.querySelector('#btn-open-star-studio')?.addEventListener('click', () => openStarModal({ initialGroupNo: groupFilter }));
    container.querySelector('#btn-star-sound')?.addEventListener('click', (e) => {
      const next = setStarSoundEnabled(!isStarSoundEnabled()), btn = e.currentTarget;
      btn.setAttribute('aria-pressed', String(next));
      btn.setAttribute('aria-label', next ? 'Tắt chuông thưởng sao' : 'Bật chuông thưởng sao');
      btn.setAttribute('title', next ? 'Đang bật chuông Ting!' : 'Đang tắt chuông');
      btn.innerHTML = svgIcon(next ? 'volume' : 'mute', 15);
      if (next) playStarChime('award');
      showToast(next ? 'Đã bật tiếng chuông "Ting!" khi thưởng sao!' : 'Đã tắt tiếng chuông thưởng sao.');
    });
    container.querySelectorAll('[data-roster-view]').forEach((btn) => btn.addEventListener('click', () => {
      const next = btn.dataset.rosterView === 'list' ? 'list' : 'grid';
      explicitViewPref = next; writeRosterViewPref(next);
      container.querySelectorAll('[data-roster-view]').forEach((el) => { const on = el.dataset.rosterView === next; el.classList.toggle('is-active', on); el.setAttribute('aria-pressed', String(on)); });
      refreshListInPlace();
    }));
    container.querySelector('#btn-toggle-caller').addEventListener('click', () => { toolState.mode = toolState.mode === 'caller' ? '' : 'caller'; saveMem(); render(); });
    container.querySelector('#att-date-inp').addEventListener('change', (e) => {
      if (e.target.value) { attendDate = e.target.value; saveMem(); mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).activeYm = attendDate.slice(0, 7); }); render(); }
    });
    container.querySelectorAll('[data-quick-action]').forEach((btn) => btn.addEventListener('click', () => {
      const act = btn.dataset.quickAction;
      if (act === 'daily') navigateTab('daily-card', { kind: 'daily' });
      else if (act === 'weekend') navigateTab('daily-card', { kind: 'weekend' });
      else if (act === 'tv') navigateTab('classroom-tv');
      else if (act === 'seating') { toolState.mode = toolState.mode === 'seating' ? '' : 'seating'; saveMem(); render(); }
      else if (act === 'praise') navigateTab('student-cards');
      else if (act === 'paste') openSmartImportModal({ onCommitted: render, showToast });
    }));
    const listBody = container.querySelector('#roster-list-body');
    bindRosterListEvents(listBody);
    container.querySelector('#roster-search-inp').addEventListener('input', (e) => {
      query = e.target.value;
      if (listBody) { listBody.innerHTML = buildRosterBodyHtml(getActiveClass()); bindRosterListEvents(listBody); }
    });
    container.querySelector('#btn-all-present')?.addEventListener('click', () => {
      if (!getActiveClass().students.length) { showToast('Lớp chưa có học sinh để điểm danh!'); return; }
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId), day = attendDate.slice(8, 10);
        const attYm = c.attendance && Object.hasOwn(c.attendance, ym) ? c.attendance[ym] : null;
        if (c.absentOverrides && Object.hasOwn(c.absentOverrides, ym)) c.absentOverrides[ym] = Object.create(null);
        c.students.forEach((s) => {
          if (attYm && Object.hasOwn(attYm, s.id) && Array.isArray(attYm[s.id])) attYm[s.id] = attYm[s.id].filter((d) => d !== day);
          s.absentDays = attYm && Object.hasOwn(attYm, s.id) && Array.isArray(attYm[s.id]) ? attYm[s.id].length : 0;
        });
      }, { undoLabel: 'Đã đánh dấu Có mặt đủ cả lớp' });
      refreshListInPlace(); showToast('Đã đánh dấu Có mặt đủ cả lớp!');
    });
    container.querySelector('#btn-add-one').addEventListener('click', () => openStudentEditModal(null, render, showToast));
  }
  render();
}
