import { copyOrShareCard, renderStandardCard } from '../../core/card-renderer.js';
import { composeDistinctClassComments } from '../../core/comment-composer.js';
import { svgIcon } from '../../core/icons.js';
import {
  getActiveClass, getClassYm, getEffectiveAbsentDays, mutateRoster, setEffectiveAbsentDays,
} from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { pickNonDuplicateComment } from '../../core/seed-data.js';
import { buildStudentCardSpec, stripAccents } from './card-specs.js';
import { bindStudentEditorEvents, renderStudentEditorFieldsHtml } from './editor-pane.js';

export function mount(container, { navigateTab, showToast, routeParams = {} }) {
  let subMode = routeParams.subMode === 'tuition' ? 'tuition' : 'scores';
  let selectedIdx = Number.isInteger(routeParams.studentIdx) ? routeParams.studentIdx : 0;
  let bwPrint = false;
  let includeScores = true;
  const copiedMap = { scores: new Set(), tuition: new Set() };
  const fmtVnd = (n) => `${(Number(n) || 0).toLocaleString('vi-VN')}đ`;

  function render() {
    const cls = getActiveClass();
    if (!cls.students.length) {
      container.innerHTML = `<div class="zaui-card">Lớp chưa có học sinh. Cô quay sang mục <b>Lớp Của Cô</b> để dán danh sách nhé!</div>`;
      return;
    }
    if (selectedIdx < 0 || selectedIdx >= cls.students.length) selectedIdx = 0;
    const activeStudent = cls.students[selectedIdx];
    const copiedIds = copiedMap[subMode];
    const ym = getClassYm(cls);
    const shortName = activeStudent.name.split(' ').slice(-1)[0];
    const praiseTabLabel = cls.level === 'mamnon' ? '1. Phiếu Bé Ngoan & Sinh Hoạt' : '1. Thiệp Khen & Báo Điểm';
    const safeBase = Number.isFinite(Number(cls.baseTuition)) ? Math.max(0, Number(cls.baseTuition)) : 1200000;
    const safeMealRate = Number.isFinite(Number(cls.mealPerDay)) ? Math.max(0, Number(cls.mealPerDay)) : 35000;
    const safeMealDays = Number.isFinite(Number(cls.mealDays)) ? Math.max(0, Number(cls.mealDays)) : 22;
    const defSess = Number.isFinite(Number(cls.totalSessions)) ? Math.max(0, Number(cls.totalSessions)) : 8;

    container.innerHTML = `
      <section class="zaui-card" data-webmcp-tool="generate_private_per_student_cards">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
          <div class="zaui-seg-row">
            <button type="button" class="zaui-seg-pill ${subMode === 'scores' ? 'is-active' : ''}" data-submode="scores">${escHtml(praiseTabLabel)} (${cls.students.length} bé)</button>
            <button type="button" class="zaui-seg-pill ${subMode === 'tuition' ? 'is-active' : ''}" data-submode="tuition">2. Phiếu Học Phí VietQR (T${escHtml(ym.slice(5, 7))})</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${subMode === 'scores' && cls.level === 'tieuhoc' ? `<button type="button" class="zaui-seg-pill ${includeScores ? 'is-active' : ''}" id="st-inc-score-btn">Kèm điểm định kỳ: ${includeScores ? 'Bật' : 'Tắt'}</button>` : ''}
            <button type="button" class="zaui-seg-pill ${bwPrint ? 'is-active' : ''}" id="st-bw-btn">Bản trắng đen: ${bwPrint ? 'Bật' : 'Tắt'}</button>
          </div>
        </div>
      </section>

      <div class="bw-workspace-split">
        <section class="zaui-card">
          ${
            subMode === 'scores'
              ? `<div class="zaui-card-title">
                   <span>Danh sách bé (${copiedIds.size}/${cls.students.length} đã copy)</span>
                   <button type="button" class="zaui-btn zaui-btn-sm" id="mix-tt27-btn">${svgIcon('sparkles', 14)} Trộn câu không trùng</button>
                 </div>`
              : `<div class="zaui-card-title">
                   <span>Danh sách thu T${escHtml(ym.slice(5, 7))} (${copiedIds.size}/${cls.students.length} đã copy)</span>
                   <button type="button" class="zaui-btn zaui-btn-sm" id="go-fee-settings">${svgIcon('settings', 14)} Đổi định mức & QR</button>
                 </div>
                 <div style="background:var(--bg-subtle);border:1px solid var(--border-line);border-radius:11px;padding:9px 12px;margin-bottom:12px;font-size:13px;color:#334155;">
                   ${cls.level === 'daythem' ? `Đơn giá: <b>${fmtVnd(cls.sessionRate || 120000)}/buổi</b>` : `Học phí <b>${fmtVnd(safeBase)}</b> • Ăn <b>${fmtVnd(safeMealRate)}</b> × ${safeMealDays} buổi`} • TK <b>${escHtml(cls.bankCode)} ${escHtml(cls.bankAccount || 'Chưa cài')}</b>
                 </div>`
          }
          <div>
            ${cls.students.map((st, i) => {
              const isDone = copiedIds.has(st.id);
              const zaloHint = st.parentZalo ? ` • Zalo: ${st.parentZalo}` : '';
              const effAbs = getEffectiveAbsentDays(cls, st, ym);
              const sessNum = Number.isFinite(Number(st.tutorSessions)) ? Math.max(0, Number(st.tutorSessions)) : defSess;
              return `
              <div class="bw-student-row" style="background:${i === selectedIdx ? 'var(--zalo-blue-soft)' : '#ffffff'};border-color:${i === selectedIdx ? '#60a5fa' : '#d5e0ec'};">
                <div style="display:flex;align-items:center;gap:9px;min-width:0;cursor:pointer;flex:1;" data-pick-idx="${i}">
                  <span class="bw-stt-badge" style="background:${isDone ? '#dcfce7' : 'var(--zalo-blue-soft)'};color:${isDone ? '#15803d' : 'var(--zalo-blue)'};">${isDone ? '✓' : String(i + 1).padStart(2, '0')}</span>
                  <div style="min-width:0;">
                    <div style="font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(st.name)}</div>
                    <div style="font-size:12.5px;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" data-row-sub="${i}">
                      ${subMode === 'scores' ? escHtml(`${cls.level === 'mamnon' ? 'Bé ngoan' : `Mức ${st.levelCode || 'T'}`}${zaloHint}`) : escHtml(`${cls.level === 'daythem' ? `${sessNum} buổi` : `Nghỉ ${effAbs} buổi`}${zaloHint}`)}
                    </div>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                  ${
                    subMode === 'scores' && cls.level !== 'mamnon'
                      ? `<select class="zaui-select" style="width:64px;min-height:34px;padding:4px 6px;font-size:13.5px;" data-tier-idx="${i}">
                           <option value="T" ${st.levelCode === 'T' ? 'selected' : ''}>T</option>
                           <option value="H" ${st.levelCode === 'H' ? 'selected' : ''}>H</option>
                           <option value="C" ${st.levelCode === 'C' ? 'selected' : ''}>C</option>
                         </select>`
                      : subMode === 'tuition' && cls.level !== 'daythem'
                        ? `<input type="number" min="0" max="31" class="zaui-input" style="width:64px;min-height:34px;padding:4px 7px;font-size:13.5px;" value="${effAbs}" data-abs-idx="${i}" title="Số buổi nghỉ tháng ${escHtml(ym)}" />`
                        : ''
                  }
                  <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" data-copy-idx="${i}">Copy ${escHtml(st.name.split(' ').slice(-1)[0])}</button>
                </div>
              </div>`;
            }).join('')}
          </div>
        </section>

        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>#${String(selectedIdx + 1).padStart(2, '0')} ${escHtml(activeStudent.name)}</span>
            <span style="font-size:12.5px;color:var(--zalo-blue);font-weight:700;">${activeStudent.parentZalo ? `Zalo: ${escHtml(activeStudent.parentZalo)}` : `Bé ${selectedIdx + 1}/${cls.students.length}`}</span>
          </div>
          ${renderStudentEditorFieldsHtml(cls, activeStudent, subMode)}
          <div class="edu-canvas-mat">
            <canvas id="st-canvas" style="width:100%;height:auto;border-radius:10px;display:block;"></canvas>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
            <button type="button" class="zaui-btn" id="st-prev-btn">← Trước</button>
            <button type="button" class="zaui-btn zaui-btn-primary" style="flex:1;" id="st-copy-next">${svgIcon('copy', 16)} Copy ${escHtml(shortName)} & Sang bé kế (${selectedIdx + 1}/${cls.students.length})</button>
            <button type="button" class="zaui-btn" id="st-share-active">${svgIcon('share', 16)} Zalo ĐT</button>
          </div>
        </section>
      </div>
    `;

    const canvas = container.querySelector('#st-canvas');
    const redrawCanvas = () => {
      const fresh = getActiveClass();
      renderStandardCard(canvas, buildStudentCardSpec(fresh, fresh.students[selectedIdx], selectedIdx, { subMode, bwPrint, includeScores }));
    };
    redrawCanvas();

    container.querySelectorAll('[data-submode]').forEach((b) => b.addEventListener('click', () => { subMode = b.dataset.submode; render(); }));
    container.querySelector('#st-bw-btn').addEventListener('click', () => { bwPrint = !bwPrint; render(); });
    const incBtn = container.querySelector('#st-inc-score-btn');
    if (incBtn) incBtn.addEventListener('click', () => { includeScores = !includeScores; render(); });
    container.querySelectorAll('[data-pick-idx]').forEach((el) => el.addEventListener('click', () => { selectedIdx = Number(el.dataset.pickIdx); render(); }));
    container.querySelector('#st-prev-btn').addEventListener('click', () => { selectedIdx = (selectedIdx - 1 + cls.students.length) % cls.students.length; render(); });

    container.querySelectorAll('[data-tier-idx]').forEach((sel) => sel.addEventListener('change', (e) => {
      const i = Number(sel.dataset.tierIdx);
      mutateRoster((st) => { const c = st.classes.find((x) => x.id === st.activeClassId); c.students[i].levelCode = e.target.value; c.students[i].comment = pickNonDuplicateComment(e.target.value, i); });
      selectedIdx = i; render();
    }));
    container.querySelectorAll('[data-abs-idx]').forEach((inp) => inp.addEventListener('input', (e) => {
      const i = Number(inp.dataset.absIdx);
      mutateRoster((st) => { const c = st.classes.find((x) => x.id === st.activeClassId); setEffectiveAbsentDays(c, c.students[i], e.target.value, ym); });
      selectedIdx = i;
      const fresh = getActiveClass(), s = fresh.students[i];
      const subEl = container.querySelector(`[data-row-sub="${i}"]`);
      if (subEl) subEl.textContent = `Nghỉ ${getEffectiveAbsentDays(fresh, s, ym)} buổi${s.parentZalo ? ` • Zalo: ${s.parentZalo}` : ''}`;
      redrawCanvas();
    }));

    const mixBtn = container.querySelector('#mix-tt27-btn');
    if (mixBtn) mixBtn.addEventListener('click', () => {
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        c.commentSeed = ((c.commentSeed || 0) + 1) % 64;
        const generated = composeDistinctClassComments(c.students, c.level, c.commentSeed);
        c.students.forEach((s, idx) => { s.comment = generated[idx]; });
      }, { undoLabel: 'Đã trộn nhận xét cả lớp' });
      render(); showToast('Đã ghép lời nhận xét riêng biệt không trùng cho cả lớp!');
    });

    bindStudentEditorEvents(container, cls, () => selectedIdx, redrawCanvas);
    const feeSetBtn = container.querySelector('#go-fee-settings');
    if (feeSetBtn) feeSetBtn.addEventListener('click', () => navigateTab('settings'));

    const doCopyStudent = async (idx, advance = false) => {
      selectedIdx = idx; redrawCanvas();
      const st = getActiveClass().students[idx];
      const msg = await copyOrShareCard(canvas, `Phieu_${stripAccents(st.name).replace(/\s+/g, '_')}.png`, 'copy');
      if (!msg.startsWith('Không')) copiedMap[subMode].add(st.id);
      const zaloTarget = st.parentZalo ? ` → Dán cho Zalo: ${st.parentZalo}` : '';
      if (advance && idx < getActiveClass().students.length - 1) selectedIdx = idx + 1;
      render(); showToast(`${msg}${zaloTarget}`);
    };
    container.querySelectorAll('[data-copy-idx]').forEach((b) => b.addEventListener('click', () => doCopyStudent(Number(b.dataset.copyIdx), false)));
    container.querySelector('#st-copy-next').addEventListener('click', () => doCopyStudent(selectedIdx, true));
    container.querySelector('#st-share-active').addEventListener('click', async () => {
      const st = getActiveClass().students[selectedIdx];
      showToast(await copyOrShareCard(canvas, `Phieu_${stripAccents(st.name).replace(/\s+/g, '_')}.png`, 'share'));
    });
  }

  render();
}
