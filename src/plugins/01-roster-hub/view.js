// Homeroom Roster Hub v7.0: 4-Tile Quick Ribbon, 1-Line Search+Tools Bar, Divided Rows & IME-Safe Vietnamese Live Search
import { svgIcon } from '../../core/icons.js';
import {
  getActiveClass, getClassYm, getMonthAbsentDates, getTodayIso,
  isAbsentOnDate, mutateRoster, toggleAttendanceOnDate,
} from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { openSmartImportModal } from '../../core/staging-modal-ui.js';
import { bindClassroomToolsEvents, renderClassroomToolsHtml } from './classroom-tools.js';
import { openStudentEditModal } from './modals.js';
import { bindGrade2OnboardingEvents, renderGrade2OnboardingHtml } from './onboarding-bar.js';
import { bindSeatingMapEvents, renderSeatingMapHtml } from './seating-map.js';

const TONE_CLASSES = ['is-rose', 'is-blue', 'is-emerald', 'is-amber', 'is-violet'];

export function mount(container, { navigateTab, showToast }) {
  let query = '';
  const today = getTodayIso(), initYm = getClassYm(getActiveClass());
  let attendDate = initYm === today.slice(0, 7) ? today : `${initYm}-01`;
  const toolState = { mode: '', pickedId: null, groupPreview: false, swapId: null };

  function buildRosterRowsHtml(cls) {
    const ym = attendDate.slice(0, 7), qLow = query.trim().toLowerCase();
    const visible = cls.students
      .map((st, idx) => ({ st, idx }))
      .filter(({ st }) => !qLow || [st.name, st.nickname, st.moetId, st.parentPhone, st.parentZalo, st.privateNote, `tổ ${st.groupNo || 1}`].some((x) => (x || '').toLowerCase().includes(qLow)));

    if (!visible.length) return `<div class="u-empty-state">Không tìm thấy học sinh phù hợp với từ khóa tìm kiếm.</div>`;

    return visible.map(({ st, idx }) => {
      const tone = TONE_CLASSES[idx % TONE_CLASSES.length];
      const isAbs = isAbsentOnDate(cls, st.id, attendDate), monthDates = getMonthAbsentDates(cls, st.id, ym);
      const contactTag = st.parentPhone ? `eNetViet: ${st.parentPhone}` : (st.parentZalo ? `Zalo: ${st.parentZalo}` : st.dob);
      const subMeta = [
        `Tổ ${st.groupNo || 1}`,
        contactTag,
        monthDates.length ? `Nghỉ T${ym.slice(5, 7)}: ${monthDates.join(', ')}` : null,
        st.privateNote ? `Ghi chú riêng: ${st.privateNote}` : null,
      ].filter(Boolean).join(' • ');

      return `
        <div class="bw-student-row ${isAbs ? 'is-absent' : ''}">
          <div class="u-flex-row">
            <span class="bw-stt-badge is-cubby ${tone}" title="Ký hiệu cá nhân">${escHtml(st.avatar || String(idx + 1).padStart(2, '0'))}</span>
            <div class="u-grow">
              <div class="edu-st-name">
                <span class="u-tabular">${String(idx + 1).padStart(2, '0')}.</span> ${escHtml(st.name)}${st.nickname ? `<span class="edu-st-nick">(${escHtml(st.nickname)})</span>` : ''}
              </div>
              <div class="edu-st-meta u-tabular">${escHtml(subMeta)}</div>
            </div>
          </div>
          <div class="u-flex-actions">
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber u-tabular" data-star-idx="${idx}" title="Cộng 1 Sao thi đua">${svgIcon('star', 14)} ${st.stars || 0}</button>
            <button type="button" class="zaui-btn zaui-btn-sm ${isAbs ? 'zaui-btn-amber' : 'zaui-btn-emerald'}" data-att-idx="${idx}">
              ${isAbs ? 'Nghỉ phép' : `${svgIcon('check', 14)} Có mặt`}
            </button>
            <button type="button" class="zaui-btn zaui-btn-sm" data-slip-idx="${idx}">Phiếu</button>
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" aria-label="Sửa hồ sơ ${escHtml(st.name)}" data-edit-st="${escHtml(st.id)}">${svgIcon('edit', 15)}</button>
          </div>
        </div>`;
    }).join('');
  }

  function bindRosterListEvents(listEl) {
    if (!listEl) return;
    listEl.querySelectorAll('[data-star-idx]').forEach((b) => b.addEventListener('click', () => {
      mutateRoster((st) => { const s = st.classes.find((x) => x.id === st.activeClassId).students[Number(b.dataset.starIdx)]; s.stars = (s.stars || 0) + 1; });
      render();
    }));
    listEl.querySelectorAll('[data-att-idx]').forEach((b) => b.addEventListener('click', () => {
      mutateRoster((st) => { const c = st.classes.find((x) => x.id === st.activeClassId); toggleAttendanceOnDate(c, c.students[Number(b.dataset.attIdx)], attendDate); });
      render();
    }));
    listEl.querySelectorAll('[data-slip-idx]').forEach((b) => b.addEventListener('click', () => navigateTab('student-cards', { studentIdx: Number(b.dataset.slipIdx) })));
    listEl.querySelectorAll('[data-edit-st]').forEach((b) => b.addEventListener('click', () => openStudentEditModal(b.dataset.editSt, render, showToast)));
  }

  function render() {
    const cls = getActiveClass(), total = cls.students.length, ym = attendDate.slice(0, 7);
    const onboardingHtml = renderGrade2OnboardingHtml(cls), hasOnboard = Boolean(onboardingHtml);
    const absentCount = cls.students.filter((s) => isAbsentOnDate(cls, s.id, attendDate)).length;
    const ymOv = cls.absentOverrides && Object.hasOwn(cls.absentOverrides, ym) ? cls.absentOverrides[ym] : null;
    const hasOverrideInMonth = Boolean(ymOv && Object.keys(ymOv).length);
    const presentCount = Math.max(0, total - absentCount);
    const quickItems = [
      { id: 'daily', label: 'Dặn Dò Hằng Ngày', tone: 'is-rose', icon: 'megaphone' },
      { id: 'weekend', label: 'Phiếu Cuối Tuần', tone: 'is-violet', icon: 'calendar' },
      { id: 'tv', label: 'Chiếu TV Lớp', tone: 'is-blue', icon: 'tv' },
      { id: 'praise', label: cls.level === 'mamnon' ? 'Phiếu Bé Ngoan' : 'Thiệp Khen Riêng', tone: 'is-emerald', icon: 'award' },
    ];

    container.innerHTML = `
      ${onboardingHtml}
      <div class="edu-quick-strip" role="navigation" aria-label="Lối tắt công cụ chủ nhiệm" data-webmcp-tool="manage_local_classroom_roster">
        ${quickItems.map((c) => `
          <button type="button" class="bw-circle-item" data-quick-action="${escHtml(c.id)}">
            <span class="bw-circle-icon ${c.tone}">${svgIcon(c.icon, 20)}</span>
            <span class="bw-circle-label">${escHtml(c.label)}</span>
          </button>`).join('')}
      </div>

      ${toolState.mode === 'seating' ? renderSeatingMapHtml(cls, toolState.swapId) : ''}
      ${toolState.mode === 'caller' ? renderClassroomToolsHtml(cls, attendDate, toolState.pickedId, toolState.groupPreview) : ''}

      <section class="zaui-card">
        <div class="zaui-card-title">
          <span>Điểm danh & Tích sao (${escHtml(cls.className)})</span>
          <div class="u-flex-wrap">
            <input type="date" id="att-date-inp" class="zaui-input u-w-auto" aria-label="Ngày điểm danh" value="${escHtml(attendDate)}" />
            <span class="edu-stat-pill is-blue">Sĩ số: ${total}</span>
            <span class="edu-stat-pill is-emerald">Có mặt: ${presentCount}</span>
            <span class="edu-stat-pill ${absentCount ? 'is-amber' : ''}">Nghỉ ${escHtml(attendDate.slice(8, 10))}/${escHtml(attendDate.slice(5, 7))}: ${absentCount}</span>
          </div>
        </div>

        <div class="edu-roster-toolbar">
          <div class="edu-search-wrap">
            <span class="edu-search-icon">${svgIcon('search', 16)}</span>
            <input type="search" id="roster-search-inp" class="zaui-input edu-search-inp" aria-label="Tìm học sinh trong lớp" value="${escHtml(query)}" placeholder="Tìm nhanh họ tên bé, SĐT eNetViet, Mã định danh, Tổ 1–4 hoặc Zalo…" />
          </div>
          <div class="u-flex-actions">
            <button type="button" class="zaui-btn zaui-btn-sm ${toolState.mode === 'seating' ? 'zaui-btn-soft' : ''}" aria-expanded="${toolState.mode === 'seating'}" data-quick-action="seating">${svgIcon('users', 14)} Sơ đồ chỗ</button>
            <button type="button" class="zaui-btn zaui-btn-sm ${toolState.mode === 'caller' ? 'zaui-btn-soft' : ''}" aria-expanded="${toolState.mode === 'caller'}" id="btn-toggle-caller">${svgIcon('shuffle', 14)} Gọi tên</button>
            ${absentCount > 0 || hasOverrideInMonth ? `<button type="button" class="zaui-btn zaui-btn-sm" id="btn-all-present">${svgIcon('check', 14)} Đủ cả lớp</button>` : ''}
            ${!hasOnboard ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-soft" data-quick-action="paste">${svgIcon('upload', 14)} Nạp Excel / Word / Ảnh</button>` : ''}
            <button type="button" class="zaui-btn zaui-btn-sm ${hasOnboard ? 'zaui-btn-soft' : 'zaui-btn-primary'}" id="btn-add-one">${svgIcon('plus', 14)} Thêm bé</button>
          </div>
        </div>

        <div class="edu-roster-list" id="roster-list-body">
          ${buildRosterRowsHtml(cls)}
        </div>
      </section>`;

    bindGrade2OnboardingEvents(container, render, showToast);
    if (toolState.mode === 'seating') bindSeatingMapEvents(container, toolState, render, showToast);
    if (toolState.mode === 'caller') bindClassroomToolsEvents(container, attendDate, toolState, render, showToast);

    container.querySelector('#btn-toggle-caller').addEventListener('click', () => { toolState.mode = toolState.mode === 'caller' ? '' : 'caller'; render(); });
    container.querySelector('#att-date-inp').addEventListener('change', (e) => {
      if (e.target.value) { attendDate = e.target.value; mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).activeYm = attendDate.slice(0, 7); }); render(); }
    });
    container.querySelectorAll('[data-quick-action]').forEach((btn) => btn.addEventListener('click', () => {
      const act = btn.dataset.quickAction;
      if (act === 'daily') navigateTab('daily-card', { kind: 'daily' });
      else if (act === 'weekend') navigateTab('daily-card', { kind: 'weekend' });
      else if (act === 'tv') navigateTab('classroom-tv');
      else if (act === 'seating') { toolState.mode = toolState.mode === 'seating' ? '' : 'seating'; render(); }
      else if (act === 'praise') navigateTab('student-cards');
      else if (act === 'paste') openSmartImportModal({ onCommitted: render, showToast });
    }));

    const listBody = container.querySelector('#roster-list-body');
    bindRosterListEvents(listBody);
    container.querySelector('#roster-search-inp').addEventListener('input', (e) => {
      query = e.target.value;
      if (listBody) {
        listBody.innerHTML = buildRosterRowsHtml(getActiveClass());
        bindRosterListEvents(listBody);
      }
    });

    container.querySelector('#btn-all-present')?.addEventListener('click', () => {
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId), day = attendDate.slice(8, 10);
        const attYm = c.attendance && Object.hasOwn(c.attendance, ym) ? c.attendance[ym] : null;
        const ovYm = c.absentOverrides && Object.hasOwn(c.absentOverrides, ym) ? c.absentOverrides[ym] : null;
        c.students.forEach((s) => {
          if (attYm && Object.hasOwn(attYm, s.id) && Array.isArray(attYm[s.id])) attYm[s.id] = attYm[s.id].filter((d) => d !== day);
          if (ovYm && Object.hasOwn(ovYm, s.id)) delete ovYm[s.id];
          s.absentDays = attYm && Object.hasOwn(attYm, s.id) && Array.isArray(attYm[s.id]) ? attYm[s.id].length : 0;
        });
      }, { undoLabel: 'Đã đánh dấu Có mặt đủ cả lớp' });
      render(); showToast('Đã đánh dấu Có mặt đủ cả lớp!');
    });
    container.querySelector('#btn-add-one').addEventListener('click', () => openStudentEditModal(null, render, showToast));
  }

  render();
}
