// Individual Kawaii Chibi Student Cards View v6.5 (4 Watercolor Themes, Desktop Chrome AI Polisher, Bé Ngoan & TT27 — 0% Tuition/QR)
import { copyOrShareCard, renderStandardCard } from '../../core/card-renderer.js';
import { CHIBI_THEME_LIST } from '../../core/chibi-assets.js';
import { polishTeacherCommentViaChromeAi } from '../../core/chrome-local-ai.js';
import { composeDistinctClassComments } from '../../core/comment-composer.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { pickNonDuplicateComment } from '../../core/seed-data.js';
import { buildStudentCardSpec, stripAccents } from './card-specs.js';
import { bindStudentEditorEvents, renderStudentEditorFieldsHtml } from './editor-pane.js';

export function mount(container, { showToast, routeParams = {} }) {
  let subMode = ['periodic', 'medicine'].includes(routeParams.subMode) ? routeParams.subMode : 'weekly';
  let selectedIdx = Number.isInteger(routeParams.studentIdx) ? routeParams.studentIdx : 0;
  let bwPrint = false, includeScores = true, activeAiAbort = null;
  const copiedMap = { weekly: new Set(), periodic: new Set(), medicine: new Set() };

  function render() {
    activeAiAbort?.abort();
    activeAiAbort = null;
    const cls = getActiveClass();
    if (!cls.students.length) {
      container.innerHTML = `<div class="zaui-card">Lớp chưa có học sinh. Cô quay sang mục <b>Lớp Của Cô</b> để dán danh sách nhé!</div>`;
      return;
    }
    if (cls.level !== 'mamnon' && subMode === 'medicine') subMode = 'weekly';
    if (selectedIdx < 0 || selectedIdx >= cls.students.length) selectedIdx = 0;
    const activeStudent = cls.students[selectedIdx];
    const copiedIds = copiedMap[subMode] || copiedMap.weekly;
    const shortName = activeStudent.name.split(' ').slice(-1)[0];
    const curTheme = cls.chibiTheme || 'pink_aodai';
    const tab1Label = cls.level === 'mamnon' ? '🌸 1. Phiếu Bé Ngoan & Ăn Ngủ' : '🌸 1. Phiếu Khen Chibi Tuần';
    const tab2Label = cls.level === 'mamnon' ? '📊 2. Sổ Bé Ngoan & WHO' : '📘 2. Kết Quả Định Kỳ (TT27)';

    container.innerHTML = `
      <section class="zaui-card" data-webmcp-tool="generate_private_per_student_cards">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
          <div class="zaui-seg-row">
            <button type="button" class="zaui-seg-pill ${subMode === 'weekly' ? 'is-active' : ''}" data-submode="weekly">${escHtml(tab1Label)}</button>
            <button type="button" class="zaui-seg-pill ${subMode === 'periodic' ? 'is-active' : ''}" data-submode="periodic">${escHtml(tab2Label)}</button>
            ${cls.level === 'mamnon' ? `<button type="button" class="zaui-seg-pill ${subMode === 'medicine' ? 'is-active' : ''}" data-submode="medicine">💊 3. Xác Nhận Uống Thuốc</button>` : ''}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${cls.level === 'mamnon' ? `<button type="button" class="zaui-btn zaui-btn-sm" id="mn-all-good-btn">✨ Mặc định cả lớp Ăn–Ngủ ngoan (+1 Hoa)</button>` : ''}
            ${subMode === 'periodic' && cls.level === 'tieuhoc' ? `<button type="button" class="zaui-seg-pill ${includeScores ? 'is-active' : ''}" id="st-inc-score-btn">Kèm điểm số: ${includeScores ? 'Bật' : 'Tắt'}</button>` : ''}
            <button type="button" class="zaui-seg-pill ${bwPrint ? 'is-active' : ''}" id="st-bw-btn">Bản trắng đen: ${bwPrint ? 'Bật' : 'Tắt'}</button>
          </div>
        </div>
      </section>

      <div class="bw-workspace-split">
        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>Danh sách bé (${copiedIds.size}/${cls.students.length} đã copy)</span>
            <button type="button" class="zaui-btn zaui-btn-sm" id="mix-tt27-btn">${svgIcon('sparkles', 14)} Trộn câu không trùng</button>
          </div>
          <div>
            ${cls.students.map((st, i) => {
              const isDone = copiedIds.has(st.id), zaloHint = st.parentZalo ? ` • Zalo: ${st.parentZalo}` : '';
              const subTxt = cls.level === 'mamnon'
                ? `${st.avatar || '🌸'} ★ ${st.stars || 0} Hoa bé ngoan${zaloHint}`
                : `Tổ ${st.groupNo || 1} • ★ ${st.stars || 0} sao • Mức ${st.levelCode || 'T'}${zaloHint}`;
              return `
              <div class="bw-student-row" style="background:${i === selectedIdx ? 'var(--zalo-blue-soft)' : '#ffffff'};border-color:${i === selectedIdx ? '#60a5fa' : '#d5e0ec'};">
                <div style="display:flex;align-items:center;gap:9px;min-width:0;cursor:pointer;flex:1;" data-pick-idx="${i}">
                  <span class="bw-stt-badge" style="background:${isDone ? '#dcfce7' : 'var(--zalo-blue-soft)'};color:${isDone ? '#15803d' : 'var(--zalo-blue)'};">${isDone ? '✓' : String(i + 1).padStart(2, '0')}</span>
                  <div style="min-width:0;">
                    <div style="font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(st.name)}${st.nickname ? ` <span style="font-weight:500;font-size:12.5px;color:#ec4899;">(${escHtml(st.nickname)})</span>` : ''}</div>
                    <div style="font-size:12.5px;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(subTxt)}</div>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                  ${cls.level === 'tieuhoc' ? `<select class="zaui-select" style="width:64px;min-height:34px;padding:4px 6px;font-size:13.5px;" data-tier-idx="${i}">
                    <option value="T" ${st.levelCode === 'T' ? 'selected' : ''}>T</option><option value="H" ${st.levelCode === 'H' ? 'selected' : ''}>H</option><option value="C" ${st.levelCode === 'C' ? 'selected' : ''}>C</option>
                  </select>` : ''}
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
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;" role="group" aria-label="Chọn mẫu nhân vật Chibi">
            ${CHIBI_THEME_LIST.map((th) => `<button type="button" class="zaui-seg-pill ${curTheme === th.id && !bwPrint ? 'is-active' : ''}" style="min-height:30px;padding:3px 9px;font-size:12px;" data-chibi-theme="${th.id}">${escHtml(th.label)}</button>`).join('')}
          </div>
          <div class="edu-canvas-mat"><canvas id="st-canvas" style="width:100%;height:auto;border-radius:10px;display:block;"></canvas></div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
            <button type="button" class="zaui-btn" id="st-prev-btn">← Trước</button>
            <button type="button" class="zaui-btn zaui-btn-primary" style="flex:1;" id="st-copy-next">${svgIcon('copy', 16)} Copy ${escHtml(shortName)} & Sang bé kế (${selectedIdx + 1}/${cls.students.length})</button>
            <button type="button" class="zaui-btn" id="st-share-active">${svgIcon('share', 16)} Zalo ĐT</button>
          </div>
        </section>
      </div>`;

    const canvas = container.querySelector('#st-canvas');
    const redrawCanvas = () => {
      const fresh = getActiveClass();
      renderStandardCard(canvas, buildStudentCardSpec(fresh, fresh.students[selectedIdx], selectedIdx, { subMode, bwPrint, includeScores }));
    };
    redrawCanvas();

    container.querySelectorAll('[data-submode]').forEach((b) => b.addEventListener('click', () => { subMode = b.dataset.submode; render(); }));
    container.querySelectorAll('[data-chibi-theme]').forEach((b) => b.addEventListener('click', () => {
      bwPrint = false;
      mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).chibiTheme = b.dataset.chibiTheme; });
      render();
    }));
    container.querySelector('#st-bw-btn').addEventListener('click', () => { bwPrint = !bwPrint; render(); });
    container.querySelector('#st-inc-score-btn')?.addEventListener('click', () => { includeScores = !includeScores; render(); });
    container.querySelector('#mn-all-good-btn')?.addEventListener('click', () => {
      mutateRoster((st) => {
        st.classes.find((x) => x.id === st.activeClassId).students.forEach((s) => {
          s.mnStar = true; s.stars = (s.stars || 0) + 1;
          s.mnEat = 'Ăn hết suất, ngon miệng'; s.mnSleep = 'Ngủ trưa sâu giấc, đúng giờ'; s.mnHygiene = 'Vệ sinh ngoan, vui vẻ';
        });
      }, { undoLabel: 'Đã mặc định cả lớp ăn ngủ ngoan' });
      render(); showToast('Đã đánh dấu cả lớp Ăn ngoan – Ngủ ngoan (+1 Hoa Bé Ngoan)!');
    });

    container.querySelectorAll('[data-pick-idx]').forEach((el) => el.addEventListener('click', () => { selectedIdx = Number(el.dataset.pickIdx); render(); }));
    container.querySelector('#st-prev-btn').addEventListener('click', () => { selectedIdx = (selectedIdx - 1 + cls.students.length) % cls.students.length; render(); });
    container.querySelectorAll('[data-tier-idx]').forEach((sel) => sel.addEventListener('change', (e) => {
      const i = Number(sel.dataset.tierIdx);
      mutateRoster((st) => { const c = st.classes.find((x) => x.id === st.activeClassId); c.students[i].levelCode = e.target.value; c.students[i].comment = pickNonDuplicateComment(e.target.value, i); });
      selectedIdx = i; render();
    }));

    container.querySelector('#mix-tt27-btn').addEventListener('click', () => {
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        c.commentSeed = ((c.commentSeed || 0) + 1) % 64;
        const generated = composeDistinctClassComments(c.students, c.level, c.commentSeed);
        c.students.forEach((s, idx) => { s.comment = generated[idx]; });
      }, { undoLabel: 'Đã trộn nhận xét cả lớp' });
      render(); showToast('Đã ghép lời nhận xét riêng biệt không trùng cho cả lớp!');
    });

    bindStudentEditorEvents(container, () => selectedIdx, redrawCanvas);

    container.querySelector('#btn-chrome-ai-cmt')?.addEventListener('click', async (e) => {
      const aiBtn = e.currentTarget;
      if (aiBtn.disabled) return;
      const targetClassId = cls.id, targetStudentId = activeStudent.id, targetIdx = selectedIdx;
      const initialComment = container.querySelector('#cur-comment')?.value ?? activeStudent.comment ?? '';
      const curComp = container.querySelector('#cur-comp')?.value ?? activeStudent.competency ?? '';
      const myAbort = new AbortController();
      activeAiAbort = myAbort;
      aiBtn.disabled = true;
      aiBtn.textContent = '⏳ AI Chrome PC đang viết...';
      const res = await polishTeacherCommentViaChromeAi({
        level: cls.level, grade: cls.grade || 2, subMode, levelCode: activeStudent.levelCode || 'T',
        studentName: activeStudent.name, competency: curComp, draftComment: initialComment, externalSignal: myAbort.signal,
        onProgress: (pct) => { if (!myAbort.signal.aborted && aiBtn.isConnected) aiBtn.textContent = `⏳ Tải AI Chrome (${pct}%)...`; },
      });
      if (myAbort.signal.aborted || res.reason === 'ABORTED' || !container.isConnected) return;
      const freshCls = getActiveClass(), freshSt = freshCls.students[targetIdx];
      const curBox = container.querySelector('#cur-comment');
      if (freshCls.id !== targetClassId || !freshSt || freshSt.id !== targetStudentId) return;
      if (curBox && curBox.value !== initialComment) {
        showToast('Cô vừa gõ sửa nội dung nên hệ thống giữ nguyên chữ cô mới gõ!');
        render();
        return;
      }
      if (res.ok && res.comment) {
        mutateRoster((st) => {
          const s = st.classes.find((x) => x.id === targetClassId)?.students.find((x) => x.id === targetStudentId);
          if (s) s.comment = res.comment;
        }, { undoLabel: 'Đã trau chuốt nhận xét bằng AI Chrome' });
        render();
        showToast('💻 Đã trau chuốt nhận xét bằng AI Chrome ngay trên máy tính (0% gửi mạng)!');
        return;
      }
      const nextSeed = ((freshCls.commentSeed || 0) + 1 + (Date.now() % 17)) % 64;
      const fallbackCmt = freshCls.level === 'mamnon'
        ? composeDistinctClassComments(freshCls.students, 'mamnon', nextSeed)[targetIdx]
        : pickNonDuplicateComment(freshSt.levelCode || 'T', targetIdx + nextSeed);
      mutateRoster((st) => {
        const s = st.classes.find((x) => x.id === targetClassId)?.students.find((x) => x.id === targetStudentId);
        if (s && fallbackCmt) s.comment = fallbackCmt;
      }, { undoLabel: 'Đã đổi câu nhận xét gợi ý mới' });
      render();
      showToast(res.reason === 'NOT_DESKTOP'
        ? '📱 Nút AI Chrome chỉ dùng trên Máy Tính PC/Laptop — Đã đổi sang câu gợi ý Offline mới cho cô!'
        : '💻 Trình duyệt này chưa bật sẵn Chrome Gemini Nano (xem mục Cài Đặt trên PC) — Đã đổi sang câu gợi ý Offline mới!');
    });

    const doCopyStudent = async (idx, advance = false) => {
      selectedIdx = idx; redrawCanvas();
      const st = getActiveClass().students[idx];
      const msg = await copyOrShareCard(canvas, `Phieu_${stripAccents(st.name).replace(/\s+/g, '_')}.png`, 'copy');
      if (!msg.startsWith('Không')) copiedIds.add(st.id);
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
  return () => { activeAiAbort?.abort(); activeAiAbort = null; };
}
