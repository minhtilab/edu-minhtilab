// Individual Kawaii Chibi Student Cards View v7.5.0 (Red-Scarf Theme, Signal-Guarded Batch .ZIP Cancel & Compact Mobile Toast)
import { flushCardRedraw, scheduleCardRedraw } from '../../core/card-primitives.js';
import { renderStandardCard } from '../../core/card-renderer.js';
import { CHIBI_THEME_LIST } from '../../core/chibi-assets.js';
import { polishTeacherCommentViaChromeAi } from '../../core/chrome-local-ai.js';
import { composeDistinctClassComments } from '../../core/comment-composer.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { bindBatchZipToolbarEvents, renderCardsTopToolbarHtml } from './batch-zip.js';
import { buildStudentCardSpec } from './card-specs.js';
import { bindStudentEditorEvents, renderStudentEditorFieldsHtml } from './editor-pane.js';
import {
  attachStudentWorkPhoto, getStudentWorkPhoto, hasStudentWorkPhoto,
  hydrateClassWorkPhotos, removeStudentWorkPhoto, updateStudentPhotoCaption,
} from './photo-store.js';
import {
  bindZaloDispatchEvents, getLastCopiedCard, renderCardsStudentListPaneHtml,
  renderZaloDispatchSectionHtml, setLastCopiedCard,
} from './zalo-dispatch.js';

const stripLeadEmoji = (s = '') => String(s).replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\s]+/u, '').trim();

export function mount(container, { showToast, routeParams = {} }) {
  let subMode = ['periodic', 'medicine'].includes(routeParams.subMode) ? routeParams.subMode : 'weekly';
  let selectedIdx = Number.isInteger(routeParams.studentIdx) ? routeParams.studentIdx : 0;
  let bwPrint = false, includeScores = true, includeStarReasons = true, showPhonePrompt = false;
  let activeAiAbort = null, activeZipAbort = null, zipState = null, lastCopied = getLastCopiedCard(), hydratedClsId = '';
  const copiedMap = { weekly: new Set(), periodic: new Set(), medicine: new Set() };

  const zipController = {
    isBusy: () => Boolean(zipState),
    start: (total, name) => { const ac = new AbortController(); activeZipAbort = ac; zipState = { done: 1, total, name }; return ac.signal; },
    setProgress: (done, total, name, sig) => { if (!sig?.aborted && (!sig || activeZipAbort?.signal === sig)) zipState = { done, total, name }; },
    abort: () => { activeZipAbort?.abort(); activeZipAbort = null; zipState = null; },
    finish: (sig) => { if (activeZipAbort?.signal !== sig) return false; activeZipAbort = null; zipState = null; return true; },
  };

  async function ingestPhotoForActive(file) {
    const cls = getActiveClass(), st = cls.students[selectedIdx];
    if (!st || !file) return;
    try {
      await attachStudentWorkPhoto(cls.id, st.id, file);
      if (!getActiveClass().students.some((s) => s.id === st.id)) await removeStudentWorkPhoto(cls.id, st.id);
      if (container.isConnected) { render(); showToast(`Đã đính ảnh bài của ${st.name} (lưu tại máy)!`); }
    } catch (err) {
      if (!container.isConnected) return;
      const code = String(err?.message || '');
      showToast(code === 'PHOTO_TOO_LARGE' ? 'Ảnh vượt quá 15MB — Cô chọn ảnh nhẹ hơn nhé!' : code === 'PHOTO_UNSUPPORTED_FORMAT' ? 'Chỉ hỗ trợ ảnh chụp JPG, PNG, WebP hoặc BMP!' : 'Không đọc được ảnh này — Cô thử chọn ảnh chụp khác nhé!');
    }
  }

  function onWindowPaste(e) {
    if (!container.isConnected || (getActiveClass().level === 'mamnon' && subMode === 'medicine')) return;
    if (document.querySelector('.edu-modal-backdrop, [role="dialog"]')) return;
    const t = e.target, inField = t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable);
    const types = Array.from(e.clipboardData?.types || []);
    if (inField && (types.includes('text/plain') || types.includes('text/html'))) return;
    for (const item of e.clipboardData?.items || []) {
      if (item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) { e.preventDefault(); ingestPhotoForActive(f); return; }
      }
    }
  }
  window.addEventListener('paste', onWindowPaste);

  function render() {
    activeAiAbort?.abort(); activeAiAbort = null;
    lastCopied = getLastCopiedCard();
    const cls = getActiveClass();
    if (!cls.students.length) {
      container.innerHTML = `<div class="zaui-card u-empty-state">Lớp chưa có học sinh. Cô quay sang mục <b>Lớp Của Cô</b> để dán danh sách hoặc thêm học sinh nhé!</div>`;
      return;
    }
    if (cls.level !== 'mamnon' && subMode === 'medicine') subMode = 'weekly';
    if (selectedIdx < 0 || selectedIdx >= cls.students.length) selectedIdx = 0;
    const activeStudent = cls.students[selectedIdx];
    if (cls.id !== hydratedClsId) {
      hydratedClsId = cls.id;
      hydrateClassWorkPhotos(cls.id, cls.students.map((s) => s.id), activeStudent.id).then((n) => {
        if (n <= 0 || !container.isConnected) return;
        const ae = document.activeElement;
        if (ae && container.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) {
          const cv = container.querySelector('#st-canvas'), cur = getActiveClass(), st = cur.students[selectedIdx];
          if (cv && st) renderStandardCard(cv, buildStudentCardSpec(cur, st, selectedIdx, { subMode, bwPrint, includeScores, includeStarReasons, photoInset: getStudentWorkPhoto(cur.id, st.id) }));
        } else render();
      });
    }
    const activePhoto = getStudentWorkPhoto(cls.id, activeStudent.id), copiedIds = copiedMap[subMode] || copiedMap.weekly;
    const curTheme = cls.chibiTheme || (cls.level === 'mamnon' ? 'bear_bunny' : 'red_scarf'), isMed = cls.level === 'mamnon' && subMode === 'medicine';

    container.innerHTML = `
      ${renderCardsTopToolbarHtml({ cls, subMode, isMed, includeScores, bwPrint, zipState })}
      <div class="bw-workspace-split">
        ${renderCardsStudentListPaneHtml({ cls, selectedIdx, copiedIds, subMode, isMed, hasPhotoFn: hasStudentWorkPhoto })}
        <section class="zaui-card edu-sticky-pane">
          <div class="zaui-card-title">
            <span class="u-tabular">#${String(selectedIdx + 1).padStart(2, '0')} ${escHtml(activeStudent.name)}</span>
            <span class="u-text-accent u-tabular">${activeStudent.parentZalo ? `Zalo: ${escHtml(activeStudent.parentZalo)}` : `Bé ${selectedIdx + 1}/${cls.students.length}`}</span>
          </div>
          ${renderStudentEditorFieldsHtml(cls, activeStudent, subMode, { includeStarReasons, photoInset: activePhoto })}
          <div class="edu-chip-row u-mb-12" role="group" aria-label="Chọn mẫu nhân vật Chibi">
            ${CHIBI_THEME_LIST.map((th) => `<button type="button" class="edu-chip ${curTheme === th.id && !bwPrint ? 'is-active' : ''}" data-chibi-theme="${th.id}">${escHtml(stripLeadEmoji(th.label))}</button>`).join('')}
          </div>
          <div class="edu-canvas-mat"><canvas id="st-canvas" class="u-canvas-fluid"></canvas></div>
          ${renderZaloDispatchSectionHtml({ activeStudent, selectedIdx, totalCount: cls.students.length, lastCopied, showPhonePrompt, classId: cls.id, subMode })}
        </section>
      </div>`;

    const canvas = container.querySelector('#st-canvas');
    const redrawCanvas = () => {
      const fresh = getActiveClass(), st = fresh.students[selectedIdx];
      if (canvas && st) renderStandardCard(canvas, buildStudentCardSpec(fresh, st, selectedIdx, { subMode, bwPrint, includeScores, includeStarReasons, photoInset: getStudentWorkPhoto(fresh.id, st.id) }));
    };
    const syncVisualControls = () => {
      const cNow = getActiveClass(), activeTh = cNow.chibiTheme || (cNow.level === 'mamnon' ? 'bear_bunny' : 'red_scarf');
      container.querySelectorAll('[data-chibi-theme]').forEach((el) => el.classList.toggle('is-active', !bwPrint && el.dataset.chibiTheme === activeTh));
      const bwBtn = container.querySelector('#st-bw-btn');
      if (bwBtn) { bwBtn.classList.toggle('zaui-btn-primary', bwPrint); bwBtn.innerHTML = `${svgIcon('printer', 14)} Bản trắng đen: ${bwPrint ? 'Bật' : 'Tắt'}`; }
    };
    redrawCanvas();

    container.querySelectorAll('[data-submode]').forEach((b) => b.addEventListener('click', () => { subMode = b.dataset.submode; showPhonePrompt = false; render(); }));
    container.querySelectorAll('[data-chibi-theme]').forEach((b) => b.addEventListener('click', () => {
      bwPrint = false; mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).chibiTheme = b.dataset.chibiTheme; }); syncVisualControls(); redrawCanvas();
    }));
    container.querySelector('#st-bw-btn').addEventListener('click', () => { bwPrint = !bwPrint; syncVisualControls(); redrawCanvas(); });
    container.querySelector('#st-inc-score-btn')?.addEventListener('click', () => { includeScores = !includeScores; render(); });
    container.querySelector('#st-inc-reasons-chk')?.addEventListener('change', (e) => { includeStarReasons = e.target.checked; redrawCanvas(); });

    container.querySelectorAll('[data-toggle-reason]').forEach((btn) => btn.addEventListener('click', () => {
      const tag = btn.dataset.toggleReason;
      mutateRoster((st) => {
        const s = st.classes.find((x) => x.id === st.activeClassId)?.students[selectedIdx];
        if (s) { const cur = Array.isArray(s.starReasons) ? s.starReasons : []; s.starReasons = cur.includes(tag) ? cur.filter((x) => x !== tag) : [tag, ...cur].slice(0, 8); }
      });
      render();
    }));
    container.querySelector('#st-clear-stu-reasons')?.addEventListener('click', () => {
      mutateRoster((st) => { const s = st.classes.find((x) => x.id === st.activeClassId)?.students[selectedIdx]; if (s) s.starReasons = []; }, { undoLabel: `Đã xóa lý do sao của ${activeStudent.name}` });
      render();
    });
    container.querySelector('#st-reset-class-reasons-btn')?.addEventListener('click', () => {
      mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students.forEach((s) => { s.starReasons = []; }); }, { undoLabel: 'Đã làm mới lý do khen sao tuần mới cả lớp' });
      render(); showToast('Đã làm mới lượt lý do khen sao cho tuần mới (có thể Hoàn tác)!');
    });

    container.querySelector('#st-photo-inp')?.addEventListener('change', (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) ingestPhotoForActive(f); });
    container.querySelector('#st-photo-remove')?.addEventListener('click', async () => { await removeStudentWorkPhoto(cls.id, activeStudent.id); if (container.isConnected) { render(); showToast('Đã gỡ ảnh bài làm khỏi thiệp!'); } });
    container.querySelector('#st-photo-caption')?.addEventListener('input', (e) => { updateStudentPhotoCaption(cls.id, activeStudent.id, e.target.value); scheduleCardRedraw(canvas, redrawCanvas); });

    container.querySelector('#mn-all-good-btn')?.addEventListener('click', () => {
      mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students.forEach((s) => { s.mnStar = true; s.stars = (s.stars || 0) + 1; s.mnEat = 'Ăn hết suất, ngon miệng'; s.mnSleep = 'Ngủ trưa sâu giấc, đúng giờ'; s.mnHygiene = 'Vệ sinh ngoan, vui vẻ'; }); }, { undoLabel: 'Đã mặc định cả lớp ăn ngủ ngoan (+1 Hoa)' });
      render(); showToast('Đã đánh dấu cả lớp Ăn ngoan – Ngủ ngoan (+1 Hoa Bé Ngoan)!');
    });

    container.querySelectorAll('[data-pick-idx]').forEach((el) => {
      const pick = () => { flushCardRedraw(canvas); selectedIdx = Number(el.dataset.pickIdx); showPhonePrompt = false; render(); };
      el.addEventListener('click', pick);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
    container.querySelector('#st-prev-btn').addEventListener('click', () => { flushCardRedraw(canvas); selectedIdx = (selectedIdx - 1 + cls.students.length) % cls.students.length; showPhonePrompt = false; render(); });
    container.querySelectorAll('[data-tier-idx]').forEach((sel) => sel.addEventListener('change', (e) => {
      const i = Number(sel.dataset.tierIdx), nextTier = e.target.value;
      mutateRoster((st) => { const c = st.classes.find((x) => x.id === st.activeClassId), s = c.students[i]; if (s) { s.levelCode = nextTier; s.comment = composeDistinctClassComments(c.students, c.level, c.commentSeed || 0, { avoidCurrent: true })[i]; } }, { undoLabel: `Đã đổi mức đánh giá sang ${nextTier}` });
      selectedIdx = i; render();
    }));

    container.querySelector('#mix-tt27-btn')?.addEventListener('click', () => {
      mutateRoster((st) => { const c = st.classes.find((x) => x.id === st.activeClassId); c.commentSeed = ((c.commentSeed || 0) + 1) % 64; const gen = composeDistinctClassComments(c.students, c.level, c.commentSeed, { avoidCurrent: true }); c.students.forEach((s, idx) => { s.comment = gen[idx]; }); }, { undoLabel: 'Đã trộn nhận xét mới không lặp tuần trước' });
      render(); showToast('Đã trộn câu nhận xét mới (không trùng nhau & khác câu tuần trước của từng bé)!');
    });

    bindStudentEditorEvents(container, () => selectedIdx, redrawCanvas, () => scheduleCardRedraw(canvas, redrawCanvas));
    bindBatchZipToolbarEvents(container, { zipController, getOptions: () => ({ subMode, bwPrint, includeScores, includeStarReasons }), render, showToast });
    bindZaloDispatchEvents(container, {
      canvas, copiedIds, subMode, getSelectedIdx: () => selectedIdx, setSelectedIdx: (v) => { selectedIdx = v; },
      setLastCopied: (v) => { lastCopied = v; setLastCopiedCard(v); }, setShowPhonePrompt: (v) => { showPhonePrompt = v; }, redrawCanvas, render, showToast,
    });

    container.querySelector('#btn-chrome-ai-cmt')?.addEventListener('click', async (e) => {
      const aiBtn = e.currentTarget;
      if (aiBtn.disabled) return;
      const targetClassId = cls.id, targetStudentId = activeStudent.id, targetIdx = selectedIdx;
      const initialComment = container.querySelector('#cur-comment')?.value ?? activeStudent.comment ?? '';
      const curComp = container.querySelector('#cur-comp')?.value ?? activeStudent.competency ?? '';
      const myAbort = new AbortController(); activeAiAbort = myAbort;
      aiBtn.disabled = true; aiBtn.textContent = 'AI Chrome PC đang viết…';
      const res = await polishTeacherCommentViaChromeAi({
        level: cls.level, grade: cls.grade || 2, subMode, levelCode: activeStudent.levelCode || 'T', studentName: activeStudent.name,
        competency: curComp, draftComment: initialComment, externalSignal: myAbort.signal,
        onProgress: (pct) => { if (!myAbort.signal.aborted && aiBtn.isConnected) aiBtn.textContent = `Tải AI Chrome (${pct}%)…`; },
      });
      if (myAbort.signal.aborted || res.reason === 'ABORTED' || !container.isConnected) return;
      const freshCls = getActiveClass(), freshSt = freshCls.students[targetIdx], curBox = container.querySelector('#cur-comment');
      if (freshCls.id !== targetClassId || !freshSt || freshSt.id !== targetStudentId) return;
      if (curBox && curBox.value !== initialComment) { showToast('Cô vừa gõ sửa nội dung nên hệ thống giữ nguyên chữ cô mới gõ!'); render(); return; }
      const nextSeed = ((freshCls.commentSeed || 0) + 1 + (Date.now() % 17)) % 64;
      const nextCmt = (res.ok && res.comment) ? res.comment : composeDistinctClassComments(freshCls.students, freshCls.level, nextSeed, { avoidCurrent: true })[targetIdx];
      mutateRoster((st) => { const s = st.classes.find((x) => x.id === targetClassId)?.students.find((x) => x.id === targetStudentId); if (s && nextCmt) s.comment = nextCmt; }, { undoLabel: res.ok ? 'Đã trau chuốt nhận xét bằng AI Chrome' : 'Đã đổi câu nhận xét gợi ý mới' });
      render(); showToast(res.ok ? 'Đã trau chuốt nhận xét bằng AI Chrome ngay trên máy tính (0% gửi mạng)!' : 'Đã đổi sang câu nhận xét gợi ý Offline mới không lặp câu cũ!');
    });
  }

  render();
  return () => { activeAiAbort?.abort(); activeAiAbort = null; zipController.abort(); window.removeEventListener('paste', onWindowPaste); };
}
