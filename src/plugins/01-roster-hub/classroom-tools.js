// Interactive Classroom Teaching Skills: Non-Repeat Random Student Picker (+1 Star) & 1-Tap Group Divider
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, isAbsentOnDate, mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';

export function renderClassroomToolsHtml(cls, attendDate, pickedId, groupPreview) {
  const present = cls.students.filter((s) => !isAbsentOnDate(cls, s.id, attendDate));
  const called = new Set(cls.calledIds || []);
  const remaining = present.filter((s) => !called.has(s.id)).length;
  const picked = cls.students.find((s) => s.id === pickedId) || null;

  return `
    <div style="background:linear-gradient(135deg,#f0f7ff 0%,#f8fafc 100%);border:1.5px solid #bfdbfe;border-radius:14px;padding:14px;margin-top:12px;">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
        <div style="font-weight:700;font-size:14.5px;color:#0c4a6e;">
          🎯 Công cụ giảng dạy trên lớp (${present.length} bé có mặt • còn ${remaining} bé chưa gọi lượt này)
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-pick-random">
            ${svgIcon('shuffle', 14)} Gọi tên ngẫu nhiên
          </button>
          <button type="button" class="zaui-btn zaui-btn-sm" id="btn-reset-called">Đặt lại lượt gọi</button>
          <button type="button" class="zaui-btn zaui-btn-sm" id="btn-divide-4">Chia đều 4 Tổ</button>
          <button type="button" class="zaui-btn zaui-btn-sm" id="btn-shuffle-groups">Xáo nhóm thảo luận</button>
        </div>
      </div>

      ${picked ? `
        <div style="background:#ffffff;border:2px solid #0068ff;border-radius:12px;padding:12px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <div style="font-size:12px;font-weight:700;color:#0068ff;text-transform:uppercase;">Mời học sinh phát biểu / lên bảng</div>
            <div style="font-size:21px;font-weight:700;color:#0f172a;margin-top:2px;">${escHtml(picked.name)} <span style="font-size:13.5px;color:#64748b;font-weight:600;">(Tổ ${picked.groupNo || 1} • ★ ${picked.stars || 0} sao)</span></div>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="zaui-btn zaui-btn-sm" style="background:#fffbeb;border-color:#fcd34d;color:#b45309;font-weight:700;" id="btn-reward-picked">
              ★ Khen +1 sao (${(picked.stars || 0) + 1})
            </button>
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-pick-again">Gọi bé tiếp →</button>
          </div>
        </div>` : ''}

      ${groupPreview ? `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:10px;">
          ${[1, 2, 3, 4].map((g) => {
            const members = present.filter((s) => (s.groupNo || 1) === g);
            return `<div style="background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:9px 11px;">
              <div style="font-weight:700;font-size:13px;color:#0369a1;margin-bottom:4px;">Tổ / Nhóm ${g} (${members.length} bé có mặt)</div>
              <div style="font-size:13px;color:#334155;line-height:1.45;">${members.length ? members.map((m) => escHtml(m.name)).join(', ') : '<i>Trống</i>'}</div>
            </div>`;
          }).join('')}
        </div>` : ''}
    </div>`;
}

export function bindClassroomToolsEvents(container, attendDate, state, rerender, showToast) {
  const pickNext = () => {
    const cls = getActiveClass();
    const present = cls.students.filter((s) => !isAbsentOnDate(cls, s.id, attendDate));
    if (!present.length) { showToast('Hôm nay chưa có học sinh nào ở trạng thái Có mặt!'); return; }
    let called = Array.isArray(cls.calledIds) ? [...cls.calledIds] : [];
    let pool = present.filter((s) => !called.includes(s.id));
    if (!pool.length) {
      called = [];
      pool = present;
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    state.pickedId = chosen.id;
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      c.calledIds = [...called, chosen.id];
    });
    rerender();
  };

  const pickBtn = container.querySelector('#btn-pick-random');
  if (pickBtn) pickBtn.addEventListener('click', pickNext);
  const againBtn = container.querySelector('#btn-pick-again');
  if (againBtn) againBtn.addEventListener('click', pickNext);

  const resetBtn = container.querySelector('#btn-reset-called');
  if (resetBtn) resetBtn.addEventListener('click', () => {
    state.pickedId = null;
    mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).calledIds = []; });
    rerender();
    showToast('Đã đặt lại lượt gọi tên cho cả lớp!');
  });

  const rewardBtn = container.querySelector('#btn-reward-picked');
  if (rewardBtn) rewardBtn.addEventListener('click', () => {
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      const target = c.students.find((s) => s.id === state.pickedId);
      if (target) target.stars = (target.stars || 0) + 1;
    });
    rerender();
    showToast('Đã thưởng +1 sao thi đua!');
  });

  const divBtn = container.querySelector('#btn-divide-4');
  if (divBtn) divBtn.addEventListener('click', () => {
    state.groupPreview = true;
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      c.students.forEach((s, i) => { s.groupNo = (i % 4) + 1; });
    }, { undoLabel: 'Đã chia đều 4 Tổ' });
    rerender();
    showToast('Đã chia đều danh sách lớp vào 4 Tổ!');
  });

  const shufBtn = container.querySelector('#btn-shuffle-groups');
  if (shufBtn) shufBtn.addEventListener('click', () => {
    state.groupPreview = true;
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      const order = c.students.map((_, i) => i).sort(() => Math.random() - 0.5);
      order.forEach((stuIdx, pos) => { c.students[stuIdx].groupNo = (pos % 4) + 1; });
    }, { undoLabel: 'Đã xáo nhóm thảo luận' });
    rerender();
    showToast('Đã xáo ngẫu nhiên 4 nhóm thảo luận!');
  });
}
