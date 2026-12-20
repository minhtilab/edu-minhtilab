// Adaptive Human-in-the-Loop Staging Modal v7.2.0 (In-Place Input Patching, Lossless 1-Tap Sample Replace & Demo Guard)
import { compressImageFileToDataUrl, ingestAnyTeacherFile, isCloudOcrOptedIn, parseImageDataUrl, setCloudOcrOptIn } from './doc-media-ingest.js';
import { CSDL_GRADE2_DEMO_TSV } from './grade2-tt27.js';
import { svgIcon } from './icons.js';
import { getActiveClass, mutateRoster } from './roster-db.js';
import { escHtml, wireDialogModal } from './safe-dom.js';
import { parseDelimitedTextGrid } from './sheet-parser.js';
import { applyStagingToClass, buildStagingDraft, recomputeStagingRowStatus, rematchStagingRows } from './smart-staging.js';

const SM_EDITABLE_FIELDS = new Set(['name', 'dob', 'gender', 'parentPhone', 'viet', 'math']);
const SM_SAFE_DATA_IMG_RE = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function openSmartImportModal({ initialParsed = null, isDemoCsdl = false, onCommitted, showToast }) {
  document.querySelector('.edu-modal-backdrop')?.remove();
  const wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  let demoFlag = Boolean(isDemoCsdl);
  const buildDraftFor = (doc) => {
    const cur = getActiveClass();
    const base = cur.isSampleSeed && !demoFlag ? { grade: cur.grade, level: cur.level, students: cur.students.filter((s) => s.isSample === false) } : cur;
    return buildStagingDraft(doc, base);
  };
  let parsedDoc = initialParsed, draft = parsedDoc ? buildDraftFor(parsedDoc) : null;
  let filterMode = 'all', statusMsg = '', zoomImg = false;

  const closeModal = wireDialogModal(wrap, () => window.removeEventListener('paste', onPasteImage));
  const loadParsed = async (doc, asDemo = false) => { demoFlag = asDemo; parsedDoc = doc; draft = buildDraftFor(parsedDoc); filterMode = 'all'; statusMsg = ''; renderModal(); };

  async function onPasteImage(e) {
    if (draft) return;
    for (const it of e.clipboardData?.items || []) {
      if (it.type.startsWith('image/')) {
        e.preventDefault();
        const file = it.getAsFile();
        if (!file) return;
        if (file.size > 15 * 1024 * 1024) { showToast('Ảnh dán quá lớn (>15MB) — Cô cắt gọn ảnh trước nhé!'); return; }
        statusMsg = 'Đang nén và đọc chữ từ ảnh dán Ctrl+V…'; renderModal();
        const dataUrl = await compressImageFileToDataUrl(file);
        await loadParsed(await parseImageDataUrl(dataUrl, 'Anh_Zalo_CtrlV.jpg', (m) => { statusMsg = m; renderModal(); }), false);
        return;
      }
    }
  }
  window.addEventListener('paste', onPasteImage);

  function renderSourceStep(cls) {
    wrap.innerHTML = `
      <div class="edu-modal-box edu-staging-sheet">
        <div class="zaui-card-title">
          <span>${svgIcon('upload', 18)} Nạp Dữ Liệu Đa Định Dạng Vào ${escHtml(cls.className)}</span>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" id="sm-close" aria-label="Đóng cửa sổ nạp dữ liệu">${svgIcon('close', 16)}</button>
        </div>
        <div class="edu-dropzone">
          <div class="edu-st-name u-mb-8">Thả file Excel (.xlsx/.xls), Word (.docx), PDF hoặc Ảnh chụp danh sách lớp</div>
          <div class="edu-st-meta u-mb-12">Ấn <b>Ctrl + V</b> dán ảnh màn hình eNetViet / Zalo${cls.isSampleSeed ? ' • <b>Tự động thay sạch học sinh mẫu trong 1 chạm!</b>' : ' • <b>Chỉ trên Chrome Máy Tính:</b> Đọc ảnh miễn phí 0đ (0% gửi mạng)!'}</div>
          <div class="u-flex-wrap">
            <label class="zaui-btn zaui-btn-primary u-pointer">${svgIcon('fileText', 16)} Chọn File Excel / Word / PDF / Ảnh<input type="file" id="sm-file-inp" accept=".xlsx,.xls,.csv,.tsv,.txt,.docx,.pdf,image/*" class="u-hidden" /></label>
            <button type="button" class="zaui-btn zaui-btn-amber" id="sm-demo-csdl">${svgIcon('sparkles', 15)} Nạp thử File Mẫu CSDL Lớp 2</button>
          </div>
          <label class="edu-check-row u-mt-12"><input type="checkbox" id="sm-cloud-ocr-chk" ${isCloudOcrOptedIn() ? 'checked' : ''} /><span>Dùng thêm Cloud AI khi đọc ảnh chữ viết tay khó (xử lý qua RAM, 0% lưu trữ; tắt = 100% xử lý tại máy)</span></label>
          ${statusMsg ? `<div class="u-text-accent u-mt-12" role="status" aria-live="polite">${escHtml(statusMsg)}</div>` : ''}
        </div>
        <label class="zaui-field"><span class="zaui-label">Hoặc dán trực tiếp bảng copy từ Excel / Zalo / văn bản chọn từ ảnh:</span><textarea id="sm-raw-paste" class="zaui-textarea" rows="4" placeholder="1. Nguyễn Minh Khôi | 12/12/2019 | Nam | 0912345678…"></textarea></label>
        <div class="u-flex-end u-mt-12"><button type="button" class="zaui-btn zaui-btn-primary" id="sm-parse-text">Tiếp tục sang Bảng Cô Duyệt ${svgIcon('arrowRight', 15)}</button></div>
      </div>`;
    wrap.querySelector('#sm-close').addEventListener('click', closeModal);
    wrap.querySelector('#sm-cloud-ocr-chk').addEventListener('change', (e) => setCloudOcrOptIn(e.target.checked));
    wrap.querySelector('#sm-demo-csdl').addEventListener('click', () => loadParsed(parseDelimitedTextGrid(CSDL_GRADE2_DEMO_TSV), true));
    wrap.querySelector('#sm-parse-text').addEventListener('click', () => {
      const raw = wrap.querySelector('#sm-raw-paste').value.trim();
      if (!raw) { showToast('Cô hãy chọn file, dán ảnh Ctrl+V hoặc dán danh sách chữ nhé!'); return; }
      loadParsed(parseDelimitedTextGrid(raw), false);
    });
    wrap.querySelector('#sm-file-inp').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      statusMsg = `Đang đọc file "${f.name}"…`; renderModal();
      try { await loadParsed(await ingestAnyTeacherFile(f, (m) => { statusMsg = m; renderModal(); }), false); }
      catch (err) {
        statusMsg = '';
        showToast(err?.message === 'FILE_TOO_LARGE' ? 'File vượt giới hạn an toàn (tối đa 10MB tài liệu / 15MB ảnh)!' : 'Không đọc được file này — Cô thử lưu dạng .xlsx hoặc dán chữ nhé!');
        renderModal();
      }
    });
  }

  function syncDraftCountsDom(cls, rows, autoReplaceSample) {
    const warnCnt = rows.filter((r) => r.status === 'warn').length, mergeCnt = rows.filter((r) => r.status === 'merge').length;
    const newCnt = rows.filter((r) => r.status === 'new').length, checkedCnt = rows.filter((r) => r.checked && r.name.trim()).length;
    const setTxt = (sel, t) => { const el = wrap.querySelector(sel); if (el) el.textContent = t; };
    setTxt('[data-smf="all"]', `Tất cả (${rows.length})`);
    setTxt('[data-smf="warn"]', `Cần kiểm tra (${warnCnt})`);
    setTxt('[data-smf="merge"]', `Khớp bé cũ (${mergeCnt})`);
    setTxt('[data-smf="new"]', `Bé mới (${newCnt})`);
    setTxt('#sm-commit-replace', autoReplaceSample ? `Gộp thêm vào lớp mẫu (${checkedCnt} bé)` : `Thay mới toàn bộ lớp (${checkedCnt} bé)`);
    const pBtn = wrap.querySelector('#sm-commit-merge');
    if (pBtn) pBtn.innerHTML = `${svgIcon('check', 15)} ${autoReplaceSample ? `Đồng ý nạp ${checkedCnt} bé (Thay sạch lớp mẫu)` : `Đồng ý gộp & lưu ${checkedCnt} bé vào ${escHtml(cls.className)}`}`;
    return checkedCnt;
  }

  function renderModal() {
    const cls = getActiveClass();
    if (!draft) { renderSourceStep(cls); return; }
    const rows = draft.rows, autoReplaceSample = Boolean(cls.isSampleSeed && !demoFlag);
    const hasRounding = rows.some((r) => r.roundedViet || r.roundedMath);
    const visible = rows.filter((r) => filterMode === 'all' || r.status === filterMode);
    const safePreview = SM_SAFE_DATA_IMG_RE.test(String(parsedDoc.previewDataUrl || '')) ? parsedDoc.previewDataUrl : '';
    const ocrTag = parsedDoc.ocrEngine === 'chrome-nano' ? ' • Đọc bằng AI Chrome tại máy' : '';

    wrap.innerHTML = `
      <div class="edu-modal-box edu-staging-sheet">
        <div class="zaui-card-title">
          <div><div>Bảng Nháp Để Cô Duyệt & Sửa Trước Khi Lưu (${escHtml(cls.className)})</div><div class="edu-st-meta">${autoReplaceSample ? 'Đang ở sổ mẫu: Bấm nút xanh bên dưới để tự động thay sạch danh sách mẫu bằng lớp thật của cô!' : 'Xanh lá: Gộp an toàn (giữ nguyên Sao & Ghi chú riêng) • Vàng: Cần cô liếc mắt kiểm tra'}</div></div>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" id="sm-close" aria-label="Đóng cửa sổ nạp dữ liệu">${svgIcon('close', 16)}</button>
        </div>
        ${safePreview ? `<div class="edu-callout edu-callout-dark u-mb-12"><div class="u-flex-between u-mb-8"><span>${svgIcon('image', 15)} Ảnh gốc đối chiếu (${escHtml(parsedDoc.filename || 'Ảnh chụp')}${ocrTag})</span><button type="button" class="zaui-btn zaui-btn-sm" id="sm-zoom-btn">${zoomImg ? 'Thu gọn ảnh' : 'Phóng to ảnh'}</button></div><div style="max-height:${zoomImg ? '300px' : '125px'};overflow:auto;"><img src="${escHtml(safePreview)}" alt="Ảnh gốc đối chiếu" class="u-canvas-fluid" /></div></div>` : ''}
        <div class="u-flex-between u-mb-8">
          <div class="zaui-seg-row">
            <button type="button" class="zaui-seg-pill ${filterMode === 'all' ? 'is-active' : ''}" data-smf="all"></button>
            <button type="button" class="zaui-seg-pill ${filterMode === 'warn' ? 'is-active' : ''}" data-smf="warn"></button>
            <button type="button" class="zaui-seg-pill ${filterMode === 'merge' ? 'is-active' : ''}" data-smf="merge"></button>
            <button type="button" class="zaui-seg-pill ${filterMode === 'new' ? 'is-active' : ''}" data-smf="new"></button>
          </div>
          <div class="u-flex-wrap">
            ${parsedDoc.sheets?.length > 1 ? `<select id="sm-sheet-sel" class="zaui-select u-w-auto" aria-label="Chọn trang bảng tính">${parsedDoc.sheets.map((s, idx) => `<option value="${idx}" ${idx === (parsedDoc.activeSheetIdx || 0) ? 'selected' : ''}>Sheet: ${escHtml(s.name)}</option>`).join('')}</select>` : ''}
            <button type="button" class="zaui-btn zaui-btn-sm" id="sm-back-src">${svgIcon('arrowLeft', 14)} Chọn file khác</button>
            ${hasRounding ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber" id="sm-round-all">${svgIcon('sparkles', 14)} Làm tròn điểm lẻ chuẩn TT27</button>` : ''}
            <button type="button" class="zaui-btn zaui-btn-sm" id="sm-add-row">${svgIcon('plus', 14)} Thêm dòng</button>
          </div>
        </div>
        <div class="edu-staging-list">
          ${!visible.length ? `<div class="u-empty-state">Không có dòng nào trong bộ lọc này. Cô có thể bấm "Thêm dòng" để gõ bổ sung.</div>` : visible.map((r) => {
            const realIdx = rows.indexOf(r), rowCls = r.status === 'warn' ? 'is-warn' : r.status === 'merge' ? 'is-merge' : '';
            const badge = r.status === 'warn' ? r.warnings.join(' • ') : r.status === 'merge' ? r.matchedLabel : 'Học sinh mới';
            const txtCls = r.status === 'warn' ? 'u-text-amber' : r.status === 'merge' ? 'u-text-emerald' : 'u-text-accent';
            return `<div class="edu-staging-row ${rowCls}" data-sm-row="${realIdx}">
              <div class="u-flex-between u-mb-8"><label class="u-flex-wrap"><input type="checkbox" data-sm-chk="${realIdx}" ${r.checked ? 'checked' : ''} /><span class="${txtCls}" data-sm-badge="${realIdx}">${escHtml(badge)}</span></label>${r.moetId ? `<span class="edu-stat-pill u-tabular">Mã ĐD: ${escHtml(r.moetId)}</span>` : ''}</div>
              <div class="edu-staging-fields">
                <input class="zaui-input" value="${escHtml(r.name)}" placeholder="Họ và tên…" aria-label="Họ và tên dòng ${realIdx + 1}" data-sm-f="name" data-sm-i="${realIdx}" />
                <input class="zaui-input u-tabular" value="${escHtml(r.dob)}" placeholder="dd/mm/yyyy" aria-label="Ngày sinh dòng ${realIdx + 1}" data-sm-f="dob" data-sm-i="${realIdx}" />
                <input class="zaui-input" value="${escHtml(r.gender)}" placeholder="Nam/Nữ" aria-label="Giới tính dòng ${realIdx + 1}" data-sm-f="gender" data-sm-i="${realIdx}" />
                <input class="zaui-input u-tabular" value="${escHtml(r.parentPhone)}" inputmode="tel" placeholder="SĐT eNetViet" aria-label="Số điện thoại dòng ${realIdx + 1}" data-sm-f="parentPhone" data-sm-i="${realIdx}" />
                <input class="zaui-input u-tabular" value="${escHtml(r.viet)}" inputmode="numeric" placeholder="Đ.TV" aria-label="Điểm Tiếng Việt dòng ${realIdx + 1}" data-sm-f="viet" data-sm-i="${realIdx}" />
                <input class="zaui-input u-tabular" value="${escHtml(r.math)}" inputmode="numeric" placeholder="Đ.Toán" aria-label="Điểm Toán dòng ${realIdx + 1}" data-sm-f="math" data-sm-i="${realIdx}" />
              </div>
            </div>`;
          }).join('')}
        </div>
        <div class="u-flex-between u-mt-12">
          <button type="button" class="zaui-btn zaui-btn-sm" id="sm-commit-replace"></button>
          <div class="u-flex-wrap"><button type="button" class="zaui-btn" id="sm-cancel-btn">Hủy</button><button type="button" class="zaui-btn zaui-btn-primary" id="sm-commit-merge"></button></div>
        </div>
      </div>`;
    syncDraftCountsDom(cls, rows, autoReplaceSample);

    wrap.querySelector('#sm-close').addEventListener('click', closeModal);
    wrap.querySelector('#sm-cancel-btn').addEventListener('click', closeModal);
    wrap.querySelector('#sm-back-src').addEventListener('click', () => { demoFlag = false; draft = null; parsedDoc = null; renderModal(); });
    wrap.querySelector('#sm-zoom-btn')?.addEventListener('click', () => { zoomImg = !zoomImg; renderModal(); });
    wrap.querySelector('#sm-sheet-sel')?.addEventListener('change', (e) => { parsedDoc.activeSheetIdx = Number(e.target.value); draft = buildDraftFor(parsedDoc); renderModal(); });
    wrap.querySelectorAll('[data-smf]').forEach((b) => b.addEventListener('click', () => { filterMode = b.dataset.smf; renderModal(); }));
    wrap.querySelectorAll('[data-sm-chk]').forEach((chk) => chk.addEventListener('change', (e) => { const t = rows[Number(chk.dataset.smChk)]; if (t) { t.checked = e.target.checked; syncDraftCountsDom(cls, rows, autoReplaceSample); } }));
    wrap.querySelectorAll('[data-sm-f]').forEach((inp) => inp.addEventListener('input', (e) => {
      const fKey = inp.dataset.smF, idx = Number(inp.dataset.smI), r = rows[idx];
      if (!r || !SM_EDITABLE_FIELDS.has(fKey)) return;
      r[fKey] = e.target.value.trim().slice(0, 120); recomputeStagingRowStatus(r, cls.grade || 2);
      const rowEl = wrap.querySelector(`[data-sm-row="${idx}"]`), badgeEl = wrap.querySelector(`[data-sm-badge="${idx}"]`);
      if (rowEl) { rowEl.classList.toggle('is-warn', r.status === 'warn'); rowEl.classList.toggle('is-merge', r.status === 'merge'); }
      if (badgeEl) {
        badgeEl.className = r.status === 'warn' ? 'u-text-amber' : r.status === 'merge' ? 'u-text-emerald' : 'u-text-accent';
        badgeEl.textContent = r.status === 'warn' ? r.warnings.join(' • ') : r.status === 'merge' ? r.matchedLabel : 'Học sinh mới';
      }
      syncDraftCountsDom(cls, rows, autoReplaceSample);
    }));
    wrap.querySelector('#sm-round-all')?.addEventListener('click', () => {
      rows.forEach((r) => { if (r.roundedViet) r.viet = r.roundedViet; if (r.roundedMath) r.math = r.roundedMath; recomputeStagingRowStatus(r, cls.grade || 2); });
      renderModal(); showToast('Đã làm tròn điểm số nguyên chuẩn Thông tư 27 / CSDL!');
    });
    wrap.querySelector('#sm-add-row').addEventListener('click', () => {
      rows.push({ draftId: `dr_${rows.length}`, checked: true, status: 'new', matchedId: '', matchedLabel: 'Học sinh mới', warnings: [], name: '', dob: '', gender: '', parentPhone: '', parentZalo: '', moetId: '', viet: '', math: '', levelCode: 'T', comment: '' });
      filterMode = 'all'; renderModal();
    });
    const doCommit = (mode) => {
      const checkedCnt = rows.filter((r) => r.checked && r.name.trim()).length;
      if (!checkedCnt) { showToast('Cô hãy tích chọn và nhập họ tên ít nhất 1 học sinh trước khi lưu nhé!'); return; }
      if (mode === 'merge' && autoReplaceSample) rematchStagingRows(rows, cls);
      let total = 0;
      mutateRoster((st) => {
        const targetCls = st.classes.find((x) => x.id === st.activeClassId);
        total = applyStagingToClass(targetCls, rows, mode, { keepSampleSeed: Boolean(demoFlag && targetCls.isSampleSeed) });
      }, { undoLabel: `Đã duyệt nạp ${checkedCnt} học sinh` });
      closeModal(); if (onCommitted) onCommitted(); showToast(`Đã duyệt và cập nhật ${total} học sinh vào sổ lớp thành công!`);
    };
    wrap.querySelector('#sm-commit-merge').addEventListener('click', () => doCommit(autoReplaceSample ? 'replace' : 'merge'));
    wrap.querySelector('#sm-commit-replace').addEventListener('click', () => doCommit(autoReplaceSample ? 'merge' : 'replace'));
  }

  document.body.appendChild(wrap);
  wrap.addEventListener('click', (e) => { if (e.target === wrap) closeModal(); });
  renderModal();
}
