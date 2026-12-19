// Interactive Classroom Teaching Skills v7.2.0: Non-Repeat Random Picker (+1 Star Ting!), Pair-Safe Group Divider & Empty-Class Guards
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, isAbsentOnDate, mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { assignGroupsRespectingPairs, bindPairRuleBarEvents, renderPairRuleBarHtml } from './pair-rules.js';
import { applyStarDeltaToStudent, playStarChime } from './star-rewards.js';

export function renderClassroomToolsHtml(cls, attendDate, pickedId, groupPreview) {
  const present = cls.students.filter((s) => !isAbsentOnDate(cls, s.id, attendDate));
  const called = new Set(cls.calledIds || []);
  const remaining = present.filter((s) => !called.has(s.id)).length;
  const picked = cls.students.find((s) => s.id === pickedId) || null;

  return `
    <section class="zaui-card">
      <div class="u-flex-between u-mb-12">
        <div class="edu-st-name">
          ${svgIcon('shuffle', 16)} Gọi tên & chia nhóm trên lớp (${present.length} bé có mặt • còn ${remaining} bé chưa gọi)
        </div>
        <div class="u-flex-wrap">
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-pick-random">${svgIcon('shuffle', 14)} Gọi tên ngẫu nhiên</button>
          <button type="button" class="zaui-btn zaui-btn-sm" id="btn-reset-called">Đặt lại lượt gọi</button>
          <button type="button" class="zaui-btn zaui-btn-sm" id="btn-divide-4">Chia đều 4 Tổ</button>
          <button type="button" class="zaui-btn zaui-btn-sm" id="btn-shuffle-groups">Xáo nhóm thảo luận</button>
        </div>
      </div>

      ${renderPairRuleBarHtml(cls)}

      ${picked ? `
        <div class="edu-callout edu-callout-info u-flex-between">
          <div>
            <div class="u-text-accent">Mời học sinh phát biểu / lên bảng</div>
            <div class="edu-topbar-title">${escHtml(picked.name)} <span class="edu-st-meta u-tabular">(Tổ ${picked.groupNo || 1} • ${picked.stars || 0} sao)</span></div>
          </div>
          <div class="u-flex-wrap">
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber" id="btn-reward-picked">${svgIcon('star', 14)} Khen +1 sao (${(picked.stars || 0) + 1})</button>
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-pick-again">Gọi bé tiếp ${svgIcon('arrowRight', 14)}</button>
          </div>
        </div>` : ''}

      ${groupPreview ? `
        <div class="u-grid-4 u-mt-12">
          ${[1, 2, 3, 4].map((g) => {
            const members = present.filter((s) => (s.groupNo || 1) === g);
            return `<div class="edu-callout">
              <div class="u-text-accent u-mb-8">Tổ / Nhóm ${g} (${members.length} bé)</div>
              <div>${members.length ? members.map((m) => escHtml(m.name)).join(', ') : '<i>Trống</i>'}</div>
            </div>`;
          }).join('')}
        </div>` : ''}
    </section>`;
}

export function bindClassroomToolsEvents(container, attendDate, state, rerender, showToast) {
  bindPairRuleBarEvents(container, rerender, showToast);

  const ensureStudents = () => {
    if (!getActiveClass().students.length) {
      showToast('Lớp chưa có học sinh — Cô thêm học sinh vào danh sách trước nhé!');
      return false;
    }
    return true;
  };

  const pickNext = () => {
    const cls = getActiveClass();
    if (!cls.students.length) { showToast('Lớp chưa có học sinh — Cô thêm học sinh vào danh sách trước nhé!'); return; }
    const present = cls.students.filter((s) => !isAbsentOnDate(cls, s.id, attendDate));
    if (!present.length) { showToast('Hôm nay chưa có học sinh nào ở trạng thái Có mặt!'); return; }
    let called = Array.isArray(cls.calledIds) ? [...cls.calledIds] : [];
    let pool = present.filter((s) => !called.includes(s.id));
    if (!pool.length) { called = []; pool = present; }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    state.pickedId = chosen.id;
    mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).calledIds = [...called, chosen.id]; });
    rerender();
  };

  container.querySelector('#btn-pick-random')?.addEventListener('click', pickNext);
  container.querySelector('#btn-pick-again')?.addEventListener('click', pickNext);

  container.querySelector('#btn-reset-called')?.addEventListener('click', () => {
    if (!ensureStudents()) return;
    state.pickedId = null;
    mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).calledIds = []; });
    rerender();
    showToast('Đã đặt lại lượt gọi tên cho cả lớp!');
  });

  container.querySelector('#btn-reward-picked')?.addEventListener('click', () => {
    mutateRoster((st) => {
      const target = st.classes.find((x) => x.id === st.activeClassId).students.find((s) => s.id === state.pickedId);
      applyStarDeltaToStudent(target, 1, 'Phát biểu giỏi');
    });
    playStarChime('award');
    rerender();
    showToast('Đã thưởng +1 sao "Phát biểu giỏi"!');
  });

  container.querySelector('#btn-divide-4')?.addEventListener('click', () => {
    if (!ensureStudents()) return;
    state.groupPreview = true;
    let info = { unresolvedCount: 0 };
    mutateRoster((st) => {
      info = assignGroupsRespectingPairs(st.classes.find((x) => x.id === st.activeClassId), 4, { shuffle: false });
    }, { undoLabel: 'Đã chia đều 4 Tổ' });
    rerender();
    showToast(info.unresolvedCount ? `Đã chia 4 Tổ — còn ${info.unresolvedCount} cặp chưa thể tách nhóm do sĩ số ít!` : 'Đã chia đều danh sách lớp vào 4 Tổ (đảm bảo tách cặp nói chuyện riêng)!');
  });

  container.querySelector('#btn-shuffle-groups')?.addEventListener('click', () => {
    if (!ensureStudents()) return;
    state.groupPreview = true;
    let info = { unresolvedCount: 0 };
    mutateRoster((st) => {
      info = assignGroupsRespectingPairs(st.classes.find((x) => x.id === st.activeClassId), 4, { shuffle: true });
    }, { undoLabel: 'Đã xáo nhóm thảo luận' });
    rerender();
    showToast(info.unresolvedCount ? `Đã xáo 4 nhóm — còn ${info.unresolvedCount} cặp chưa thể tách tuyệt đối!` : 'Đã xáo ngẫu nhiên 4 nhóm thảo luận (đã tách các cặp nói chuyện riêng)!');
  });
}
