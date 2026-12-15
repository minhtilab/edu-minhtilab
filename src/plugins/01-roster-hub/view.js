// Homeroom Roster Hub v6.4: Multi-Format Staging Import, Attendance, Stars, Cubby Symbols & 4-Team Seating Chart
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

const TONES = [['#fff0f6', '#db2777'], ['#e8f2ff', '#0062eb'], ['#e6f9f1', '#059669'], ['#fef5e6', '#d97706'], ['#f3e8ff', '#7c3aed']];

export function mount(container, { navigateTab, showToast }) {
  let query = '';
  const today = getTodayIso(), initYm = getClassYm(getActiveClass());
  let attendDate = initYm === today.slice(0, 7) ? today : `${initYm}-01`;
  const toolState = { mode: '', pickedId: null, groupPreview: false, swapId: null };

  function render() {
    const cls = getActiveClass(), total = cls.students.length, ym = attendDate.slice(0, 7);
    const absentCount = cls.students.filter((s) => isAbsentOnDate(cls, s.id, attendDate)).length;
    const ymOv = cls.absentOverrides && Object.hasOwn(cls.absentOverrides, ym) ? cls.absentOverrides[ym] : null;
    const hasOverrideInMonth = Boolean(ymOv && Object.keys(ymOv).length);
    const presentCount = Math.max(0, total - absentCount);
    const circles = [
      { id: 'daily', label: 'Dặn Dò Hằng Ngày', bg: '#fff0f6', fg: '#ee2a7b', icon: 'megaphone' },
      { id: 'weekend', label: 'Phiếu Cuối Tuần', bg: '#f5ecff', fg: '#7c3aed', icon: 'calendar' },
      { id: 'tv', label: 'Chiếu TV Lớp (Game)', bg: '#e8f2ff', fg: '#0068ff', icon: 'tv' },
      { id: 'seating', label: toolState.mode === 'seating' ? 'Đóng Sơ Đồ Lớp' : 'Sơ Đồ Chỗ Ngồi', bg: '#fef5e6', fg: '#d97706', icon: 'users' },
      { id: 'praise', label: cls.level === 'mamnon' ? 'Phiếu Bé Ngoan' : 'Thiệp Khen Riêng', bg: '#e6f9f1', fg: '#059669', icon: 'award' },
    ];

    const qLow = query.trim().toLowerCase();
    const visibleStudents = cls.students
      .map((st, idx) => ({ st, idx }))
      .filter(({ st }) => !qLow || [st.name, st.nickname, st.moetId, st.parentPhone, st.parentZalo, st.privateNote, `tổ ${st.groupNo || 1}`].some((x) => (x || '').toLowerCase().includes(qLow)));

    container.innerHTML = `
      ${renderGrade2OnboardingHtml(cls)}
      <section class="zaui-card" data-webmcp-tool="manage_local_classroom_roster">
        <div class="zaui-card-title">
          <span>Công cụ chủ nhiệm hằng ngày</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:12.5px;">
            <span style="background:var(--zalo-blue-soft);color:var(--zalo-blue);padding:4px 10px;border-radius:999px;">Sĩ số: ${total} bé</span>
            <span style="background:#ecfdf5;color:#047857;padding:4px 10px;border-radius:999px;">Có mặt: ${presentCount}</span>
            <span style="background:${absentCount ? '#fffbeb' : '#f1f5f9'};color:${absentCount ? '#b45309' : '#64748b'};padding:4px 10px;border-radius:999px;">Nghỉ ${escHtml(attendDate.slice(8, 10))}/${escHtml(attendDate.slice(5, 7))}: ${absentCount}</span>
          </div>
        </div>
        <div class="bw-circle-grid">
          ${circles.map((c) => `
            <button type="button" class="bw-circle-item" data-quick-action="${escHtml(c.id)}">
              <span class="bw-circle-icon" style="background:${c.bg};color:${c.fg};">${svgIcon(c.icon, 23)}</span>
              <span class="bw-circle-label">${escHtml(c.label)}</span>
            </button>`).join('')}
        </div>
        ${toolState.mode === 'seating' ? renderSeatingMapHtml(cls, toolState.swapId) : ''}
        ${toolState.mode === 'caller' ? renderClassroomToolsHtml(cls, attendDate, toolState.pickedId, toolState.groupPreview) : ''}
      </section>

      <section class="zaui-card">
        <div class="zaui-card-title">
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;">
            <span>Điểm danh & Tích sao (${escHtml(cls.className)})</span>
            <input type="date" id="att-date-inp" class="zaui-input" style="width:auto;min-height:34px;padding:4px 10px;font-size:13.5px;" value="${escHtml(attendDate)}" />
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <button type="button" class="zaui-btn zaui-btn-sm" id="btn-toggle-caller">${svgIcon('shuffle', 14)} Gọi tên nhanh</button>
            ${absentCount > 0 || hasOverrideInMonth ? `<button type="button" class="zaui-btn zaui-btn-sm" id="btn-all-present">${svgIcon('check', 14)} Đủ cả lớp</button>` : ''}
            <button type="button" class="zaui-btn zaui-btn-sm" data-quick-action="paste" style="border-color:#60a5fa;color:#1d4ed8;background:#eff6ff;">${svgIcon('upload', 14)} Nạp Excel / Word / PDF / Ảnh</button>
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-add-one">${svgIcon('plus', 14)} Thêm bé</button>
          </div>
        </div>

        <div style="position:relative;margin-bottom:14px;">
          <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#64748b;display:flex;">${svgIcon('search', 16)}</span>
          <input id="roster-search-inp" class="zaui-input" style="padding-left:38px;min-height:42px;background:#f8fafc;" value="${escHtml(query)}" placeholder="Tìm nhanh tên bé, SĐT eNetViet, Mã định danh, Tổ 1..4, Zalo phụ huynh..." />
        </div>

        <div class="bw-roster-grid">
          ${visibleStudents.length ? visibleStudents.map(({ st, idx }) => {
            const [avBg, avFg] = TONES[idx % TONES.length];
            const isAbs = isAbsentOnDate(cls, st.id, attendDate), monthDates = getMonthAbsentDates(cls, st.id, ym);
            const nick = st.nickname ? ` (${st.nickname})` : '';
            const contactTag = st.parentPhone ? `eNetViet: ${st.parentPhone}` : (st.parentZalo ? `Zalo: ${st.parentZalo}` : st.dob);
            const subMeta = [`Tổ ${st.groupNo || 1}`, contactTag, monthDates.length ? `Nghỉ T${ym.slice(5, 7)}: ${monthDates.join(', ')}` : null, st.privateNote ? `🔒 ${st.privateNote}` : null].filter(Boolean).join(' • ');
            return `
              <div class="bw-student-row" style="margin-bottom:0;background:${isAbs ? '#fffdf7' : '#ffffff'};border-color:${isAbs ? '#fcd34d' : '#d5e0ec'};">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                  <span class="bw-stt-badge" style="background:${avBg};color:${avFg};width:38px;height:38px;font-size:19px;" title="Ký hiệu tủ đồ">${escHtml(st.avatar || '🌸')}</span>
                  <div style="min-width:0;">
                    <div style="font-weight:700;font-size:15px;color:var(--ink-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${idx + 1}. ${escHtml(st.name)}${escHtml(nick)}</div>
                    <div style="font-size:12.5px;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${escHtml(subMeta)}">${escHtml(subMeta)}</div>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
                  <button type="button" class="zaui-btn zaui-btn-sm" data-star-idx="${idx}" style="border-radius:999px;background:#fffbeb;color:#b45309;border-color:#fde68a;padding:5px 9px;">★ ${st.stars || 0}</button>
                  <button type="button" class="zaui-btn zaui-btn-sm" data-att-idx="${idx}" style="border-radius:999px;background:${isAbs ? '#fef3c7' : '#ecfdf5'};color:${isAbs ? '#b45309' : '#047857'};border-color:${isAbs ? '#fcd34d' : '#a7f3d0'};">${isAbs ? 'Nghỉ phép' : '✓ Có mặt'}</button>
                  <button type="button" class="zaui-btn zaui-btn-sm" data-slip-idx="${idx}">Phiếu</button>
                  <button type="button" class="zaui-btn zaui-btn-sm" style="padding:5px 8px;color:#475569;" data-edit-st="${escHtml(st.id)}">${svgIcon('edit', 14)}</button>
                </div>
              </div>`;
          }).join('') : `<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--ink-muted);font-size:14.5px;">Không tìm thấy học sinh phù hợp.</div>`}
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
    container.querySelector('#roster-search-inp').addEventListener('input', (e) => {
      query = e.target.value; const pos = e.target.selectionStart; render();
      const nextInp = container.querySelector('#roster-search-inp'); nextInp.focus(); nextInp.setSelectionRange(pos, pos);
    });
    container.querySelector('#btn-all-present')?.addEventListener('click', () => {
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId), day = attendDate.slice(8, 10);
        const attYm = c.attendance && Object.hasOwn(c.attendance, ym) ? c.attendance[ym] : null;
        const ovYm = c.absentOverrides && Object.hasOwn(c.absentOverrides, ym) ? c.absentOverrides[ym] : null;
        c.students.forEach((s) => {
          if (attYm && Object.hasOwn(attYm, s.id) && Array.isArray(attYm[s.id])) {
            attYm[s.id] = attYm[s.id].filter((d) => d !== day);
          }
          if (ovYm && Object.hasOwn(ovYm, s.id)) delete ovYm[s.id];
          s.absentDays = attYm && Object.hasOwn(attYm, s.id) && Array.isArray(attYm[s.id]) ? attYm[s.id].length : 0;
        });
      });
      render(); showToast('Đã đánh dấu Có mặt đủ cả lớp!');
    });
    container.querySelector('#btn-add-one').addEventListener('click', () => openStudentEditModal(null, render));
    container.querySelectorAll('[data-star-idx]').forEach((b) => b.addEventListener('click', () => {
      mutateRoster((st) => { const s = st.classes.find((x) => x.id === st.activeClassId).students[Number(b.dataset.starIdx)]; s.stars = (s.stars || 0) + 1; }); render();
    }));
    container.querySelectorAll('[data-att-idx]').forEach((b) => b.addEventListener('click', () => {
      mutateRoster((st) => { const c = st.classes.find((x) => x.id === st.activeClassId); toggleAttendanceOnDate(c, c.students[Number(b.dataset.attIdx)], attendDate); }); render();
    }));
    container.querySelectorAll('[data-slip-idx]').forEach((b) => b.addEventListener('click', () => navigateTab('student-cards', { studentIdx: Number(b.dataset.slipIdx) })));
    container.querySelectorAll('[data-edit-st]').forEach((b) => b.addEventListener('click', () => openStudentEditModal(b.dataset.editSt, render)));
  }

  render();
}
