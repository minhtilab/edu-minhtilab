// Standalone Extra-Class Workspace (100% Separated From Main School Class — Session Counter, Test Cards & VietQR)
import { copyOrShareCard, renderStandardCard } from '../../core/card-renderer.js';
import { composeDistinctClassComments } from '../../core/comment-composer.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveExtraClass, getRosterState, mutateRoster } from '../../core/roster-db.js';
import { escHtml, formatCsvWithBom } from '../../core/safe-dom.js';
import { VIET_BANKS } from '../../core/seed-data.js';
import { buildExtraCardSpec, fmtVnd, openExtraPasteModal, openExtraStudentModal, stripAccents } from './extra-cards.js';

export function mount(container, { showToast }) {
  let subMode = 'progress';
  let selectedIdx = 0;
  let showConfig = false;
  let bwPrint = false;
  const copiedMap = { progress: new Set(), tuition: new Set() };

  function render() {
    const state = getRosterState();
    const ext = getActiveExtraClass();
    if (selectedIdx >= ext.students.length) selectedIdx = Math.max(0, ext.students.length - 1);
    const activeSt = ext.students[selectedIdx] || null;
    const copiedIds = copiedMap[subMode];
    const rate = Number.isFinite(Number(ext.sessionRate)) ? Math.max(0, Number(ext.sessionRate)) : 120000;

    container.innerHTML = `
      <section class="zaui-card" data-webmcp-tool="manage_standalone_extra_class_tutoring">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
            <select id="ext-group-sel" class="zaui-select" style="width:auto;min-height:38px;font-weight:700;">
              ${state.extraClasses.map((g) => `<option value="${escHtml(g.id)}" ${g.id === ext.id ? 'selected' : ''}>${escHtml(g.groupName)} (${g.students.length} HS)</option>`).join('')}
            </select>
            <button type="button" class="zaui-btn zaui-btn-sm" id="ext-new-grp">${svgIcon('plus', 14)} Nhóm mới</button>
            <button type="button" class="zaui-btn zaui-btn-sm ${showConfig ? 'zaui-btn-primary' : ''}" id="ext-cfg-btn">${svgIcon('settings', 14)} Cài ca dạy & VietQR</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <button type="button" class="zaui-btn zaui-btn-sm" id="ext-plus-sess" style="background:#ecfdf5;color:#047857;border-color:#a7f3d0;">+1 Buổi cả nhóm</button>
            <button type="button" class="zaui-btn zaui-btn-sm" id="ext-paste-btn">${svgIcon('upload', 14)} Dán DS</button>
            <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="ext-add-st">${svgIcon('plus', 14)} Thêm HS</button>
            <button type="button" class="zaui-btn zaui-btn-sm" id="ext-csv-btn">${svgIcon('download', 14)} Xuất CSV</button>
          </div>
        </div>

        ${showConfig ? `
          <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:12px;padding:14px;margin-top:12px;">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">
              <label class="zaui-field"><span class="zaui-label">Tên nhóm học thêm</span><input id="cfg-gname" class="zaui-input" value="${escHtml(ext.groupName)}" /></label>
              <label class="zaui-field"><span class="zaui-label">Khung giờ / Ca học</span><input id="cfg-sched" class="zaui-input" value="${escHtml(ext.scheduleNote)}" /></label>
              <label class="zaui-field"><span class="zaui-label">Giáo viên phụ trách</span><input id="cfg-tname" class="zaui-input" value="${escHtml(ext.teacherName)}" /></label>
              <label class="zaui-field"><span class="zaui-label">Học phí / 1 buổi (đ)</span><input type="number" min="0" id="cfg-rate" class="zaui-input" value="${rate}" /></label>
              <label class="zaui-field"><span class="zaui-label">Ngân hàng VietQR (${VIET_BANKS.length} NH)</span>
                <select id="cfg-bank" class="zaui-select">${VIET_BANKS.map((b) => `<option value="${escHtml(b.code)}" ${ext.bankCode === b.code ? 'selected' : ''}>${escHtml(b.name)} (${escHtml(b.code)})</option>`).join('')}</select>
              </label>
              <label class="zaui-field"><span class="zaui-label">Số tài khoản nhận</span><input id="cfg-acc" class="zaui-input" value="${escHtml(ext.bankAccount || '')}" placeholder="0123456789" /></label>
              <label class="zaui-field"><span class="zaui-label">Chủ tài khoản (không dấu)</span><input id="cfg-owner" class="zaui-input" value="${escHtml(ext.bankOwner || '')}" placeholder="NGUYEN THU HUONG" /></label>
            </div>
            ${state.extraClasses.length > 1 ? `<div style="margin-top:10px;"><button type="button" class="zaui-btn zaui-btn-sm" id="ext-del-grp" style="color:var(--danger-red);background:var(--danger-soft);border-color:#fecaca;">${svgIcon('trash', 14)} Xóa nhóm "${escHtml(ext.groupName)}"</button></div>` : ''}
          </div>` : ''}

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid #e2e8f0;">
          <div class="zaui-seg-row">
            <button type="button" class="zaui-seg-pill ${subMode === 'progress' ? 'is-active' : ''}" data-ext-mode="progress">1. Phiếu Báo Bài & Điểm Test</button>
            <button type="button" class="zaui-seg-pill ${subMode === 'tuition' ? 'is-active' : ''}" data-ext-mode="tuition">2. Phiếu Báo Buổi & Học Phí VietQR</button>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="zaui-btn zaui-btn-sm" id="ext-mix-btn">✨ Trộn nhận xét</button>
            <button type="button" class="zaui-seg-pill ${bwPrint ? 'is-active' : ''}" id="ext-bw-btn">Trắng đen: ${bwPrint ? 'Bật' : 'Tắt'}</button>
          </div>
        </div>
      </section>

      ${!activeSt ? `<div class="zaui-card">Nhóm chưa có học sinh. Cô bấm <b>Dán DS</b> hoặc <b>+ Thêm HS</b> ở trên nhé!</div>` : `
      <div class="bw-workspace-split">
        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>Danh sách nhóm (${copiedIds.size}/${ext.students.length} đã copy)</span>
            <span id="ext-rate-sub" style="font-size:12.5px;color:var(--ink-muted);">${fmtVnd(rate)}/buổi • Tách rời lớp chính</span>
          </div>
          <div>
            ${ext.students.map((st, i) => {
              const isDone = copiedIds.has(st.id);
              const subInfo = `${st.attendedSessions} buổi • Test ${st.testScore || '-'}${st.parentZalo ? ` • Zalo: ${st.parentZalo}` : ''}${st.privateNote ? ` • 🔒 ${st.privateNote}` : ''}`;
              return `<div class="bw-student-row" style="background:${i === selectedIdx ? 'var(--zalo-blue-soft)' : '#ffffff'};border-color:${i === selectedIdx ? '#60a5fa' : '#d5e0ec'};">
                <div style="display:flex;align-items:center;gap:9px;min-width:0;cursor:pointer;flex:1;" data-ext-pick="${i}">
                  <span class="bw-stt-badge" style="background:${isDone ? '#dcfce7' : 'var(--zalo-blue-soft)'};color:${isDone ? '#15803d' : 'var(--zalo-blue)'};">${isDone ? '✓' : String(i + 1).padStart(2, '0')}</span>
                  <div style="min-width:0;">
                    <div style="font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(st.name)}</div>
                    <div style="font-size:12.5px;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(subInfo)}</div>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
                  <button type="button" class="zaui-btn zaui-btn-sm" style="padding:5px 7px;" data-ext-edit="${escHtml(st.id)}">${svgIcon('edit', 13)}</button>
                  <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" data-ext-copy="${i}">Copy ${escHtml(st.name.split(' ').slice(-1)[0])}</button>
                </div>
              </div>`;
            }).join('')}
          </div>
        </section>

        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>#${String(selectedIdx + 1).padStart(2, '0')} ${escHtml(activeSt.name)}</span>
            <span style="font-size:12.5px;color:var(--zalo-blue);font-weight:700;">${activeSt.parentZalo ? `Zalo: ${escHtml(activeSt.parentZalo)}` : `HS ${selectedIdx + 1}/${ext.students.length}`}</span>
          </div>
          <div class="zaui-form-stack" style="margin-bottom:12px;">
            <div style="display:grid;grid-template-columns:0.8fr 0.8fr 1.4fr;gap:8px;">
              <label class="zaui-field"><span class="zaui-label">Số buổi học</span><input type="number" min="0" id="ex-inp-sess" class="zaui-input" value="${activeSt.attendedSessions}" /></label>
              <label class="zaui-field"><span class="zaui-label">Điểm Test</span><input id="ex-inp-score" class="zaui-input" value="${escHtml(activeSt.testScore || '')}" /></label>
              <label class="zaui-field"><span class="zaui-label">Bài tập về nhà</span><input id="ex-inp-hw" class="zaui-input" value="${escHtml(activeSt.hwStatus || '')}" /></label>
            </div>
            ${subMode === 'tuition' ? `
              <div style="display:grid;grid-template-columns:1fr 1.3fr;gap:8px;">
                <label class="zaui-field"><span class="zaui-label">Cộng / Trừ riêng (+/- đ)</span><input type="number" step="10000" id="ex-inp-adj" class="zaui-input" value="${Number(activeSt.feeAdjust) || 0}" /></label>
                <label class="zaui-field"><span class="zaui-label">Lý do điều chỉnh</span><input id="ex-inp-adjnote" class="zaui-input" value="${escHtml(activeSt.feeAdjustNote || '')}" placeholder="Tài liệu in / Giảm trừ" /></label>
              </div>` : `
              <label class="zaui-field"><span class="zaui-label">💌 Nhận xét sau buổi học</span><textarea id="ex-inp-cmt" class="zaui-textarea" rows="2" style="min-height:64px;">${escHtml(activeSt.comment || '')}</textarea></label>`}
          </div>
          <div class="edu-canvas-mat"><canvas id="ext-canvas" style="width:100%;height:auto;border-radius:10px;display:block;"></canvas></div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
            <button type="button" class="zaui-btn zaui-btn-primary" style="flex:1;" id="ext-copy-next">${svgIcon('copy', 16)} Copy ${escHtml(activeSt.name.split(' ').slice(-1)[0])} & Sang em kế (${selectedIdx + 1}/${ext.students.length})</button>
            <button type="button" class="zaui-btn" id="ext-share-btn">${svgIcon('share', 16)} Zalo ĐT</button>
          </div>
        </section>
      </div>`}`;

    const canvas = container.querySelector('#ext-canvas');
    const redraw = () => {
      const g = getActiveExtraClass();
      if (canvas && g.students[selectedIdx]) renderStandardCard(canvas, buildExtraCardSpec(g, g.students[selectedIdx], selectedIdx, { subMode, bwPrint }));
    };
    redraw();

    container.querySelector('#ext-group-sel').addEventListener('change', (e) => { mutateRoster((st) => { st.activeExtraId = e.target.value; }); selectedIdx = 0; render(); });
    container.querySelector('#ext-new-grp').addEventListener('click', () => {
      const id = `ext_${Date.now()}`;
      mutateRoster((st) => {
        st.extraClasses.push({ id, groupName: `Nhóm Học Thêm ${st.extraClasses.length + 1}`, scheduleNote: 'Ca ngoài giờ', teacherName: ext.teacherName, sessionRate: rate, totalSessions: 8, bankCode: ext.bankCode, bankAccount: ext.bankAccount, bankOwner: ext.bankOwner, students: [] });
        st.activeExtraId = id;
      }, { undoLabel: 'Đã tạo nhóm học thêm mới' });
      showConfig = true; render();
    });
    container.querySelector('#ext-cfg-btn').addEventListener('click', () => { showConfig = !showConfig; render(); });
    container.querySelector('#ext-plus-sess').addEventListener('click', () => {
      mutateRoster((st) => { st.extraClasses.find((x) => x.id === st.activeExtraId).students.forEach((s) => { s.attendedSessions = (Number(s.attendedSessions) || 0) + 1; }); }, { undoLabel: 'Đã +1 buổi cho cả nhóm' });
      render(); showToast('Đã cộng +1 buổi học cho toàn bộ nhóm!');
    });
    container.querySelector('#ext-paste-btn').addEventListener('click', () => openExtraPasteModal(render, showToast));
    container.querySelector('#ext-add-st').addEventListener('click', () => openExtraStudentModal(null, render));
    container.querySelector('#ext-csv-btn').addEventListener('click', () => {
      const g = getActiveExtraClass(), r = Number(g.sessionRate) || 0;
      const rows = [['STT', 'Họ và tên', 'Zalo Phụ huynh', 'Số buổi học', 'Điểm Test', 'BTVN', 'Điều chỉnh', 'Tổng học phí'], ...g.students.map((s, i) => [i + 1, s.name, s.parentZalo || '', s.attendedSessions, s.testScore || '', s.hwStatus || '', Number(s.feeAdjust) || 0, Math.max(0, s.attendedSessions * r + (Number(s.feeAdjust) || 0))])];
      const url = URL.createObjectURL(new Blob([formatCsvWithBom(rows)], { type: 'text/csv;charset=utf-8;' }));
      const a = document.createElement('a'); a.href = url; a.download = `Nhom_Hoc_Them_${g.groupName.replace(/\s+/g, '_')}.csv`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('Đã tải bảng kê nhóm học thêm chuẩn UTF-8!');
    });

    for (const [sel, key, isNum] of [['#cfg-gname', 'groupName'], ['#cfg-sched', 'scheduleNote'], ['#cfg-tname', 'teacherName'], ['#cfg-rate', 'sessionRate', true], ['#cfg-bank', 'bankCode'], ['#cfg-acc', 'bankAccount'], ['#cfg-owner', 'bankOwner']]) {
      const el = container.querySelector(sel);
      if (!el) continue;
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', (e) => {
        mutateRoster((st) => { st.extraClasses.find((x) => x.id === st.activeExtraId)[key] = isNum ? Math.max(0, Number(e.target.value) || 0) : e.target.value; });
        const g = getActiveExtraClass();
        const opt = container.querySelector(`#ext-group-sel option[value="${CSS.escape(g.id)}"]`);
        if (opt) opt.textContent = `${g.groupName} (${g.students.length} HS)`;
        const rSub = container.querySelector('#ext-rate-sub');
        if (rSub) rSub.textContent = `${fmtVnd(g.sessionRate)}/buổi • Tách rời lớp chính`;
        redraw();
      });
    }
    const delGrp = container.querySelector('#ext-del-grp');
    if (delGrp) delGrp.addEventListener('click', () => { mutateRoster((st) => { st.extraClasses = st.extraClasses.filter((x) => x.id !== ext.id); st.activeExtraId = st.extraClasses[0].id; }, { undoLabel: `Đã xóa "${ext.groupName}"` }); render(); });

    container.querySelectorAll('[data-ext-mode]').forEach((b) => b.addEventListener('click', () => { subMode = b.dataset.extMode; render(); }));
    container.querySelector('#ext-bw-btn').addEventListener('click', () => { bwPrint = !bwPrint; render(); });
    container.querySelector('#ext-mix-btn').addEventListener('click', () => {
      mutateRoster((st) => {
        const g = st.extraClasses.find((x) => x.id === st.activeExtraId);
        g.commentSeed = ((g.commentSeed || 0) + 1) % 64;
        const list = composeDistinctClassComments(g.students, 'daythem', g.commentSeed);
        g.students.forEach((s, i) => { s.comment = list[i]; });
      }, { undoLabel: 'Đã trộn nhận xét nhóm dạy thêm' });
      render(); showToast('Đã trộn lời nhận xét không trùng cho cả nhóm!');
    });

    container.querySelectorAll('[data-ext-pick]').forEach((el) => el.addEventListener('click', () => { selectedIdx = Number(el.dataset.extPick); render(); }));
    container.querySelectorAll('[data-ext-edit]').forEach((b) => b.addEventListener('click', () => openExtraStudentModal(b.dataset.extEdit, render)));
    for (const [sel, key, isNum] of [['#ex-inp-sess', 'attendedSessions', true], ['#ex-inp-score', 'testScore'], ['#ex-inp-hw', 'hwStatus'], ['#ex-inp-adj', 'feeAdjust', true], ['#ex-inp-adjnote', 'feeAdjustNote'], ['#ex-inp-cmt', 'comment']]) {
      const el = container.querySelector(sel);
      if (el) el.addEventListener('input', (e) => { mutateRoster((st) => { st.extraClasses.find((x) => x.id === st.activeExtraId).students[selectedIdx][key] = isNum ? Number(e.target.value) || 0 : e.target.value; }); redraw(); });
    }

    const doCopy = async (idx, adv) => {
      selectedIdx = idx; redraw();
      const s = getActiveExtraClass().students[idx];
      const msg = await copyOrShareCard(canvas, `Phieu_${stripAccents(s.name).replace(/\s+/g, '_')}.png`, 'copy');
      if (!msg.startsWith('Không')) copiedMap[subMode].add(s.id);
      if (adv && idx < getActiveExtraClass().students.length - 1) selectedIdx = idx + 1;
      render(); showToast(`${msg}${s.parentZalo ? ` → Zalo: ${s.parentZalo}` : ''}`);
    };
    container.querySelectorAll('[data-ext-copy]').forEach((b) => b.addEventListener('click', () => doCopy(Number(b.dataset.extCopy), false)));
    const nextBtn = container.querySelector('#ext-copy-next');
    if (nextBtn) nextBtn.addEventListener('click', () => doCopy(selectedIdx, true));
    const shBtn = container.querySelector('#ext-share-btn');
    if (shBtn) shBtn.addEventListener('click', async () => { const s = getActiveExtraClass().students[selectedIdx]; showToast(await copyOrShareCard(canvas, `Phieu_${stripAccents(s.name).replace(/\s+/g, '_')}.png`, 'share')); });
  }

  render();
}
