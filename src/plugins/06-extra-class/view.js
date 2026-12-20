// Standalone Extra-Class Workspace v7.1.9 (Empty-Group & 20-Cap Guards, Coalesced Typing, Isolated Backup & VietQR)
import { flushCardRedraw, scheduleCardRedraw } from '../../core/card-primitives.js';
import { copyOrShareCard, renderStandardCard } from '../../core/card-renderer.js';
import { composeDistinctClassComments } from '../../core/comment-composer.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveExtraClass, getRosterState, mutateRoster } from '../../core/roster-db.js';
import { escHtml, formatCsvWithBom } from '../../core/safe-dom.js';
import { VIET_BANKS } from '../../core/seed-data.js';
import { applyExtraBackupPayload, buildExtraBackupPayload, buildExtraCardSpec, fmtVnd, openExtraPasteModal, openExtraStudentModal, stripAccents } from './extra-cards.js';

export function mount(container, { showToast }) {
  let subMode = 'progress', selectedIdx = 0, showConfig = false, bwPrint = false;
  const copiedMap = { progress: new Set(), tuition: new Set() };

  function render() {
    const state = getRosterState(), ext = getActiveExtraClass();
    if (selectedIdx >= ext.students.length) selectedIdx = Math.max(0, ext.students.length - 1);
    const activeSt = ext.students[selectedIdx] || null, copiedIds = copiedMap[subMode];
    const rate = Number.isFinite(Number(ext.sessionRate)) ? Math.max(0, Number(ext.sessionRate)) : 120000;

    container.innerHTML = `
      <section class="zaui-card" data-webmcp-tool="manage_standalone_extra_class_tutoring">
        <div class="u-flex-between">
          <div class="u-flex-wrap">
            <select id="ext-group-sel" class="zaui-select u-w-auto" aria-label="Chọn nhóm học thêm">
              ${state.extraClasses.map((g) => `<option value="${escHtml(g.id)}" ${g.id === ext.id ? 'selected' : ''}>${escHtml(g.groupName)} (${g.students.length} HS)</option>`).join('')}
            </select>
            <button type="button" class="zaui-btn zaui-btn-sm" id="ext-new-grp">${svgIcon('plus', 14)} Nhóm mới</button>
            <button type="button" class="zaui-btn zaui-btn-sm ${showConfig ? 'zaui-btn-primary' : ''}" id="ext-cfg-btn">${svgIcon('settings', 14)} Cài ca dạy & VietQR</button>
          </div>
          <div class="u-flex-actions">
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-emerald" id="ext-plus-sess">+1 Buổi cả nhóm</button>
            <button type="button" class="zaui-btn zaui-btn-sm" id="ext-paste-btn">${svgIcon('upload', 14)} Dán DS</button>
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="ext-add-st">${svgIcon('plus', 14)} Thêm HS</button>
            <button type="button" class="zaui-btn zaui-btn-sm" id="ext-csv-btn">${svgIcon('download', 14)} Xuất CSV</button>
          </div>
        </div>

        ${showConfig ? `
          <div class="edu-callout u-mt-12">
            <div class="u-grid-auto">
              <label class="zaui-field"><span class="zaui-label">Tên nhóm học thêm</span><input id="cfg-gname" class="zaui-input" value="${escHtml(ext.groupName)}" /></label>
              <label class="zaui-field"><span class="zaui-label">Khung giờ / Ca học</span><input id="cfg-sched" class="zaui-input" value="${escHtml(ext.scheduleNote)}" /></label>
              <label class="zaui-field"><span class="zaui-label">Giáo viên phụ trách</span><input id="cfg-tname" class="zaui-input" value="${escHtml(ext.teacherName)}" /></label>
              <label class="zaui-field"><span class="zaui-label">Học phí / 1 buổi (đ)</span><input type="number" min="0" id="cfg-rate" class="zaui-input u-tabular" value="${rate}" /></label>
              <label class="zaui-field"><span class="zaui-label">Ngân hàng VietQR (${VIET_BANKS.length} NH)</span>
                <select id="cfg-bank" class="zaui-select">${VIET_BANKS.map((b) => `<option value="${escHtml(b.code)}" ${ext.bankCode === b.code ? 'selected' : ''}>${escHtml(b.name)} (${escHtml(b.code)})</option>`).join('')}</select>
              </label>
              <label class="zaui-field"><span class="zaui-label">Số tài khoản nhận</span><input id="cfg-acc" class="zaui-input u-tabular" value="${escHtml(ext.bankAccount || '')}" placeholder="0123456789" /></label>
              <label class="zaui-field"><span class="zaui-label">Chủ tài khoản (không dấu)</span><input id="cfg-owner" class="zaui-input" value="${escHtml(ext.bankOwner || '')}" placeholder="NGUYEN THU HUONG" /></label>
            </div>
            <div class="u-flex-between u-mt-12">
              <div class="u-flex-wrap">
                <button type="button" class="zaui-btn zaui-btn-sm" id="ext-json-exp">${svgIcon('share', 14)} Sao lưu riêng Học Thêm (.json)</button>
                <label class="zaui-btn zaui-btn-sm u-pointer">${svgIcon('upload', 14)} Mở gói Học Thêm (.json)<input type="file" id="ext-json-imp" accept=".json" class="u-hidden" /></label>
              </div>
              ${state.extraClasses.length > 1 ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-danger" id="ext-del-grp">${svgIcon('trash', 14)} Xóa nhóm "${escHtml(ext.groupName)}"</button>` : ''}
            </div>
          </div>` : ''}

        <div class="u-flex-between u-pt-divider">
          <div class="zaui-seg-row">
            <button type="button" class="zaui-seg-pill ${subMode === 'progress' ? 'is-active' : ''}" data-ext-mode="progress">1. Phiếu Báo Bài & Điểm Test</button>
            <button type="button" class="zaui-seg-pill ${subMode === 'tuition' ? 'is-active' : ''}" data-ext-mode="tuition">2. Phiếu Báo Buổi & Học Phí VietQR</button>
          </div>
          <div class="u-flex-actions">
            <button type="button" class="zaui-btn zaui-btn-sm" id="ext-mix-btn">${svgIcon('sparkles', 14)} Trộn nhận xét</button>
            <button type="button" class="zaui-btn zaui-btn-sm ${bwPrint ? 'zaui-btn-primary' : ''}" id="ext-bw-btn">${svgIcon('printer', 14)} Trắng đen: ${bwPrint ? 'Bật' : 'Tắt'}</button>
          </div>
        </div>
      </section>

      ${!activeSt ? `<div class="zaui-card u-empty-state">Nhóm chưa có học sinh. Cô bấm <b>Dán DS</b> hoặc <b>Thêm HS</b> ở trên nhé!</div>` : `
      <div class="bw-workspace-split">
        <section class="zaui-card">
          <div class="zaui-card-title">
            <span class="u-tabular">Danh sách nhóm (${copiedIds.size}/${ext.students.length} đã copy)</span>
            <span id="ext-rate-sub" class="u-text-muted u-tabular">${fmtVnd(rate)}/buổi • Tách rời lớp chính</span>
          </div>
          <div class="edu-roster-list">
            ${ext.students.map((st, i) => {
              const isDone = copiedIds.has(st.id);
              const subInfo = `${st.attendedSessions} buổi • Test ${st.testScore || '-'}${st.parentZalo ? ` • Zalo: ${st.parentZalo}` : ''}${st.privateNote ? ` • Riêng: ${st.privateNote}` : ''}`;
              return `<div class="bw-student-row ${i === selectedIdx ? 'is-selected' : ''}">
                <div class="u-flex-row u-pointer" role="button" tabindex="0" data-ext-pick="${i}">
                  <span class="bw-stt-badge u-tabular ${isDone ? 'is-done' : 'is-blue'}">${isDone ? svgIcon('check', 14) : String(i + 1).padStart(2, '0')}</span>
                  <div class="u-grow">
                    <div class="edu-st-name">${escHtml(st.name)}</div>
                    <div class="edu-st-meta u-tabular">${escHtml(subInfo)}</div>
                  </div>
                </div>
                <div class="u-flex-actions">
                  <button type="button" class="zaui-btn zaui-btn-icon" aria-label="Sửa học sinh ${escHtml(st.name)}" data-ext-edit="${escHtml(st.id)}">${svgIcon('edit', 14)}</button>
                  <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary u-btn-copy-col" data-ext-copy="${i}">Copy ${escHtml(st.name.split(' ').slice(-1)[0])}</button>
                </div>
              </div>`;
            }).join('')}
          </div>
        </section>

        <section class="zaui-card edu-sticky-pane">
          <div class="zaui-card-title">
            <span class="u-tabular">#${String(selectedIdx + 1).padStart(2, '0')} ${escHtml(activeSt.name)}</span>
            <span class="u-text-accent u-tabular">${activeSt.parentZalo ? `Zalo: ${escHtml(activeSt.parentZalo)}` : `HS ${selectedIdx + 1}/${ext.students.length}`}</span>
          </div>
          <div class="zaui-form-stack u-mb-12">
            <div class="u-grid-ext-3">
              <label class="zaui-field"><span class="zaui-label">Số buổi học</span><input type="number" min="0" id="ex-inp-sess" class="zaui-input u-tabular" value="${activeSt.attendedSessions}" /></label>
              <label class="zaui-field"><span class="zaui-label">Điểm Test</span><input id="ex-inp-score" class="zaui-input u-tabular" value="${escHtml(activeSt.testScore || '')}" /></label>
              <label class="zaui-field"><span class="zaui-label">Bài tập về nhà</span><input id="ex-inp-hw" class="zaui-input" value="${escHtml(activeSt.hwStatus || '')}" /></label>
            </div>
            ${subMode === 'tuition'
              ? `<div class="u-grid-ext-2"><label class="zaui-field"><span class="zaui-label">Cộng / Trừ riêng (+/- đ)</span><input type="number" step="10000" id="ex-inp-adj" class="zaui-input u-tabular" value="${Number(activeSt.feeAdjust) || 0}" /></label><label class="zaui-field"><span class="zaui-label">Lý do điều chỉnh</span><input id="ex-inp-adjnote" class="zaui-input" value="${escHtml(activeSt.feeAdjustNote || '')}" placeholder="Tài liệu in / Giảm trừ" /></label></div>`
              : `<label class="zaui-field"><span class="zaui-label">Nhận xét sau buổi học</span><textarea id="ex-inp-cmt" class="zaui-textarea" rows="2">${escHtml(activeSt.comment || '')}</textarea></label>`}
          </div>
          <div class="edu-canvas-mat"><canvas id="ext-canvas" class="u-canvas-fluid"></canvas></div>
          <div class="u-flex-wrap u-mt-12">
            <button type="button" class="zaui-btn zaui-btn-primary u-grow" id="ext-copy-next">${svgIcon('copy', 16)} Copy ${escHtml(activeSt.name.split(' ').slice(-1)[0])} & Sang em kế (${selectedIdx + 1}/${ext.students.length})</button>
            <button type="button" class="zaui-btn" id="ext-share-btn">${svgIcon('share', 16)} Zalo ĐT</button>
          </div>
        </section>
      </div>`}`;

    const canvas = container.querySelector('#ext-canvas');
    const redraw = () => { const g = getActiveExtraClass(); if (canvas && g.students[selectedIdx]) renderStandardCard(canvas, buildExtraCardSpec(g, g.students[selectedIdx], selectedIdx, { subMode, bwPrint })); };
    redraw();

    container.querySelector('#ext-group-sel').addEventListener('change', (e) => { mutateRoster((st) => { st.activeExtraId = e.target.value; }); selectedIdx = 0; render(); });
    container.querySelector('#ext-new-grp').addEventListener('click', () => {
      if (getRosterState().extraClasses.length >= 20) { showToast('Đã đạt tối đa 20 nhóm học thêm — Cô xóa bớt nhóm cũ trước nhé!'); return; }
      const id = `ext_${Date.now()}`;
      mutateRoster((st) => { st.extraClasses.push({ id, groupName: `Nhóm Học Thêm ${st.extraClasses.length + 1}`, scheduleNote: 'Ca ngoài giờ', teacherName: ext.teacherName, sessionRate: rate, totalSessions: 8, bankCode: ext.bankCode, bankAccount: ext.bankAccount, bankOwner: ext.bankOwner, students: [] }); st.activeExtraId = id; }, { undoLabel: 'Đã tạo nhóm học thêm mới' });
      showConfig = true; render(); showToast('Đã tạo nhóm học thêm trống mới!');
    });
    container.querySelector('#ext-cfg-btn').addEventListener('click', () => { showConfig = !showConfig; render(); });
    container.querySelector('#ext-plus-sess').addEventListener('click', () => {
      if (!getActiveExtraClass().students.length) { showToast('Nhóm chưa có học sinh — Cô bấm Dán DS hoặc Thêm HS trước nhé!'); return; }
      mutateRoster((st) => { st.extraClasses.find((x) => x.id === st.activeExtraId).students.forEach((s) => { s.attendedSessions = Math.min(365, (Number(s.attendedSessions) || 0) + 1); }); }, { undoLabel: 'Đã cộng +1 buổi cho cả nhóm' });
      render(); showToast('Đã cộng +1 buổi học cho toàn bộ nhóm!');
    });
    container.querySelector('#ext-paste-btn').addEventListener('click', () => openExtraPasteModal(render, showToast));
    container.querySelector('#ext-add-st').addEventListener('click', () => openExtraStudentModal(null, render, showToast));
    container.querySelector('#ext-csv-btn').addEventListener('click', () => {
      const g = getActiveExtraClass(), r = Number(g.sessionRate) || 0;
      if (!g.students.length) { showToast('Nhóm chưa có học sinh để xuất bảng CSV!'); return; }
      const rows = [['STT', 'Họ và tên', 'Zalo Phụ huynh', 'Số buổi học', 'Điểm Test', 'BTVN', 'Điều chỉnh', 'Tổng học phí'], ...g.students.map((s, i) => [i + 1, s.name, s.parentZalo || '', s.attendedSessions, s.testScore || '', s.hwStatus || '', Number(s.feeAdjust) || 0, Math.max(0, s.attendedSessions * r + (Number(s.feeAdjust) || 0))])];
      const url = URL.createObjectURL(new Blob([formatCsvWithBom(rows)], { type: 'text/csv;charset=utf-8;' }));
      const a = document.createElement('a'); a.href = url; a.download = `Nhom_Hoc_Them_${g.groupName.replace(/\s+/g, '_')}.csv`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500); showToast('Đã tải bảng kê nhóm học thêm chuẩn UTF-8!');
    });

    for (const [sel, key, isNum] of [['#cfg-gname', 'groupName'], ['#cfg-sched', 'scheduleNote'], ['#cfg-tname', 'teacherName'], ['#cfg-rate', 'sessionRate', true], ['#cfg-bank', 'bankCode'], ['#cfg-acc', 'bankAccount'], ['#cfg-owner', 'bankOwner']]) {
      const el = container.querySelector(sel);
      if (!el) continue;
      const isSelect = el.tagName === 'SELECT';
      el.addEventListener(isSelect ? 'change' : 'input', (e) => {
        mutateRoster((st) => { st.extraClasses.find((x) => x.id === st.activeExtraId)[key] = isNum ? Math.max(0, Number(e.target.value) || 0) : e.target.value.slice(0, 140); });
        const g = getActiveExtraClass(), opt = container.querySelector(`#ext-group-sel option[value="${CSS.escape(g.id)}"]`);
        if (opt) opt.textContent = `${g.groupName} (${g.students.length} HS)`;
        const rSub = container.querySelector('#ext-rate-sub'); if (rSub) rSub.textContent = `${fmtVnd(g.sessionRate)}/buổi • Tách rời lớp chính`;
        if (isSelect) redraw(); else scheduleCardRedraw(canvas, redraw);
      });
    }
    container.querySelector('#ext-json-exp')?.addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(buildExtraBackupPayload(), null, 2)], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = `Nhom_Hoc_Them_${ext.groupName.replace(/\s+/g, '_')}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500); showToast('Đã tải gói sao lưu riêng Nhóm Học Thêm (.json)!');
    });
    container.querySelector('#ext-json-imp')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) { showToast('File sao lưu vượt giới hạn 2MB!'); e.target.value = ''; return; }
      try {
        const parsed = JSON.parse(await f.text());
        mutateRoster((st) => { applyExtraBackupPayload(st, parsed); }, { undoLabel: 'Đã nạp gói Nhóm Học Thêm' });
        selectedIdx = 0; render(); showToast('Đã nạp riêng danh sách Nhóm Học Thêm (giữ nguyên Sổ Lớp chính khóa)!');
      } catch (_) { showToast('File không phải gói sao lưu Nhóm Học Thêm hợp lệ.'); }
      finally { e.target.value = ''; }
    });
    container.querySelector('#ext-del-grp')?.addEventListener('click', () => { mutateRoster((st) => { st.extraClasses = st.extraClasses.filter((x) => x.id !== ext.id); st.activeExtraId = st.extraClasses[0].id; }, { undoLabel: `Đã xóa "${ext.groupName}"` }); render(); });

    container.querySelectorAll('[data-ext-mode]').forEach((b) => b.addEventListener('click', () => { flushCardRedraw(canvas); subMode = b.dataset.extMode; render(); }));
    container.querySelector('#ext-bw-btn').addEventListener('click', () => {
      bwPrint = !bwPrint;
      const bwBtn = container.querySelector('#ext-bw-btn');
      if (bwBtn) { bwBtn.classList.toggle('zaui-btn-primary', bwPrint); bwBtn.innerHTML = `${svgIcon('printer', 14)} Trắng đen: ${bwPrint ? 'Bật' : 'Tắt'}`; }
      redraw();
    });
    container.querySelector('#ext-mix-btn').addEventListener('click', () => {
      if (!getActiveExtraClass().students.length) { showToast('Nhóm chưa có học sinh — Cô bấm Dán DS hoặc Thêm HS trước nhé!'); return; }
      mutateRoster((st) => { const g = st.extraClasses.find((x) => x.id === st.activeExtraId); g.commentSeed = ((g.commentSeed || 0) + 1) % 64; const list = composeDistinctClassComments(g.students, 'daythem', g.commentSeed); g.students.forEach((s, i) => { s.comment = list[i]; }); }, { undoLabel: 'Đã trộn nhận xét nhóm dạy thêm' });
      render(); showToast('Đã trộn lời nhận xét không trùng cho cả nhóm!');
    });

    container.querySelectorAll('[data-ext-pick]').forEach((el) => {
      const pick = () => { flushCardRedraw(canvas); selectedIdx = Number(el.dataset.extPick); render(); };
      el.addEventListener('click', pick);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
    container.querySelectorAll('[data-ext-edit]').forEach((b) => b.addEventListener('click', () => openExtraStudentModal(b.dataset.extEdit, render, showToast)));
    for (const [sel, key, isNum] of [['#ex-inp-sess', 'attendedSessions', true], ['#ex-inp-score', 'testScore'], ['#ex-inp-hw', 'hwStatus'], ['#ex-inp-adj', 'feeAdjust', true], ['#ex-inp-adjnote', 'feeAdjustNote'], ['#ex-inp-cmt', 'comment']]) {
      container.querySelector(sel)?.addEventListener('input', (e) => { mutateRoster((st) => { st.extraClasses.find((x) => x.id === st.activeExtraId).students[selectedIdx][key] = isNum ? Number(e.target.value) || 0 : e.target.value.slice(0, 600); }); scheduleCardRedraw(canvas, redraw); });
    }

    const doCopy = async (idx, adv) => {
      flushCardRedraw(canvas);
      selectedIdx = idx; redraw();
      const s = getActiveExtraClass().students[idx], msg = await copyOrShareCard(canvas, `Phieu_${stripAccents(s.name).replace(/\s+/g, '_')}.png`, 'copy');
      if (!msg.startsWith('Không')) copiedMap[subMode].add(s.id);
      if (adv && idx < getActiveExtraClass().students.length - 1) selectedIdx = idx + 1;
      render(); showToast(`${msg}${s.parentZalo ? ` → Zalo: ${s.parentZalo}` : ''}`);
    };
    container.querySelectorAll('[data-ext-copy]').forEach((b) => b.addEventListener('click', () => doCopy(Number(b.dataset.extCopy), false)));
    container.querySelector('#ext-copy-next')?.addEventListener('click', () => doCopy(selectedIdx, true));
    container.querySelector('#ext-share-btn')?.addEventListener('click', async () => { flushCardRedraw(canvas); const s = getActiveExtraClass().students[selectedIdx]; showToast(await copyOrShareCard(canvas, `Phieu_${stripAccents(s.name).replace(/\s+/g, '_')}.png`, 'share')); });
  }

  render();
}
