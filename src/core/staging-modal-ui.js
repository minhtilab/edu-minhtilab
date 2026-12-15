// Adaptive Human-in-the-Loop Staging Modal v6.5 (Chrome Desktop Built-in AI Badge, Opt-In Cloud Toggle & Safe Allowlist)
import { compressImageFileToDataUrl, ingestAnyTeacherFile, isCloudOcrOptedIn, parseImageDataUrl, setCloudOcrOptIn } from './doc-media-ingest.js';
import { CSDL_GRADE2_DEMO_TSV, validateGrade2Score } from './grade2-tt27.js';
import { getActiveClass, mutateRoster } from './roster-db.js';
import { escHtml } from './safe-dom.js';
import { parseDelimitedTextGrid } from './sheet-parser.js';
import { applyStagingToClass, buildStagingDraft } from './smart-staging.js';

const SM_EDITABLE_FIELDS = new Set(['name', 'dob', 'gender', 'parentPhone', 'viet', 'math']);
const SM_SAFE_DATA_IMG_RE = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function openSmartImportModal({ initialParsed = null, onCommitted, showToast }) {
  document.querySelector('.edu-modal-backdrop')?.remove();
  const wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  let parsedDoc = initialParsed, draft = parsedDoc ? buildStagingDraft(parsedDoc, getActiveClass()) : null;
  let filterMode = 'all', statusMsg = '', zoomImg = false;

  const closeModal = () => { window.removeEventListener('paste', onPasteImage); wrap.remove(); };
  const loadParsed = async (doc) => { parsedDoc = doc; draft = buildStagingDraft(parsedDoc, getActiveClass()); filterMode = 'all'; statusMsg = ''; renderModal(); };

  async function onPasteImage(e) {
    for (const it of e.clipboardData?.items || []) {
      if (it.type.startsWith('image/')) {
        e.preventDefault();
        const file = it.getAsFile();
        if (!file) return;
        if (file.size > 15 * 1024 * 1024) { showToast('Ảnh dán quá lớn (>15MB) — Cô cắt gọn ảnh trước nhé!'); return; }
        statusMsg = 'Đang nén và đọc chữ từ ảnh dán Ctrl+V...'; renderModal();
        const dataUrl = await compressImageFileToDataUrl(file);
        await loadParsed(await parseImageDataUrl(dataUrl, 'Anh_Zalo_CtrlV.jpg', (m) => { statusMsg = m; renderModal(); }));
        return;
      }
    }
  }
  window.addEventListener('paste', onPasteImage);

  function recomputeRowStatus(r) {
    const grade = getActiveClass().grade || 2, warns = r.dupWarn ? [r.dupWarn] : [];
    if (r.name.trim().split(/\s+/).length < 2) warns.push('Tên chỉ có 1 từ — Cô kiểm tra Họ đệm');
    if (r.dob && !/^\d{2}\/\d{2}\/\d{4}$/.test(r.dob)) warns.push('Ngày sinh chuẩn dd/mm/yyyy');
    const vC = validateGrade2Score(r.viet, grade), mC = validateGrade2Score(r.math, grade);
    if (vC.warn) warns.push(`TV (${r.viet}): ${vC.warn}`);
    if (mC.warn) warns.push(`Toán (${r.math}): ${mC.warn}`);
    r.warnings = warns; r.roundedViet = vC.rounded || ''; r.roundedMath = mC.rounded || '';
    r.status = warns.length ? 'warn' : (r.matchedId ? 'merge' : 'new');
  }

  function renderSourceStep(cls) {
    wrap.innerHTML = `
      <div class="edu-modal-box edu-staging-sheet" style="max-width:680px;">
        <div class="zaui-card-title">
          <span>📥 Nạp Dữ Liệu Đa Định Dạng Vào ${escHtml(cls.className)}</span>
          <button type="button" class="zaui-btn zaui-btn-sm" id="sm-close">Đóng</button>
        </div>
        <div style="border:2px dashed #3b82f6;background:#eff6ff;border-radius:14px;padding:18px;text-align:center;margin-bottom:12px;">
          <div style="font-size:15px;font-weight:700;color:#1e3a8a;margin-bottom:6px;">Thả file Excel (.xlsx/.xls), Word (.docx), PDF hoặc Ảnh chụp danh sách lớp</div>
          <div style="font-size:12.5px;color:#475569;margin-bottom:12px;">Ấn <b>Ctrl + V</b> dán ảnh màn hình eNetViet / Zalo • 💻 <b>Chỉ trên Chrome Máy Tính:</b> Tự dùng AI có sẵn của Chrome đọc ảnh miễn phí 0đ (0% gửi mạng)!</div>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            <label class="zaui-btn zaui-btn-primary" style="cursor:pointer;">📂 Chọn File Excel / Word / PDF / Ảnh<input type="file" id="sm-file-inp" accept=".xlsx,.xls,.csv,.tsv,.txt,.docx,.pdf,image/*" style="display:none;" /></label>
            <button type="button" class="zaui-btn" id="sm-demo-csdl">✨ Nạp thử File Mẫu CSDL Lớp 2 (1 chạm)</button>
          </div>
          <label style="display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-size:12px;color:#334155;cursor:pointer;">
            <input type="checkbox" id="sm-cloud-ocr-chk" ${isCloudOcrOptedIn() ? 'checked' : ''} />
            <span>Dùng thêm Cloud AI khi đọc ảnh chữ viết tay khó (xử lý qua RAM, 0% lưu trữ; tắt = 100% xử lý tại máy)</span>
          </label>
          ${statusMsg ? `<div style="margin-top:10px;font-size:13px;font-weight:700;color:#0284c7;">⏳ ${escHtml(statusMsg)}</div>` : ''}
        </div>
        <label class="zaui-field">
          <span class="zaui-label">Hoặc dán trực tiếp bảng copy từ Excel / Zalo / văn bản chọn từ ảnh:</span>
          <textarea id="sm-raw-paste" class="zaui-textarea" rows="4" placeholder="1. Nguyễn Minh Khôi | 12/12/2019 | Nam | 0912345678"></textarea>
        </label>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px;">
          <button type="button" class="zaui-btn zaui-btn-primary" id="sm-parse-text">Tiếp tục sang Bảng Cô Duyệt →</button>
        </div>
      </div>`;
    wrap.querySelector('#sm-close').addEventListener('click', closeModal);
    wrap.querySelector('#sm-cloud-ocr-chk').addEventListener('change', (e) => setCloudOcrOptIn(e.target.checked));
    wrap.querySelector('#sm-demo-csdl').addEventListener('click', () => loadParsed(parseDelimitedTextGrid(CSDL_GRADE2_DEMO_TSV)));
    wrap.querySelector('#sm-parse-text').addEventListener('click', () => {
      const raw = wrap.querySelector('#sm-raw-paste').value.trim();
      if (!raw) { showToast('Cô hãy chọn file, dán ảnh Ctrl+V hoặc dán danh sách chữ nhé!'); return; }
      loadParsed(parseDelimitedTextGrid(raw));
    });
    wrap.querySelector('#sm-file-inp').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      statusMsg = `Đang đọc file "${f.name}"...`; renderModal();
      try { await loadParsed(await ingestAnyTeacherFile(f, (m) => { statusMsg = m; renderModal(); })); }
      catch (err) {
        statusMsg = '';
        showToast(err?.message === 'FILE_TOO_LARGE' ? 'File vượt giới hạn an toàn (tối đa 10MB tài liệu / 15MB ảnh)!' : 'Không đọc được file này — Cô thử lưu dạng .xlsx hoặc dán chữ nhé!');
        renderModal();
      }
    });
  }

  function renderModal() {
    const cls = getActiveClass();
    if (!draft) { renderSourceStep(cls); return; }
    const rows = draft.rows;
    const warnCnt = rows.filter((r) => r.status === 'warn').length, mergeCnt = rows.filter((r) => r.status === 'merge').length;
    const newCnt = rows.filter((r) => r.status === 'new').length, checkedCnt = rows.filter((r) => r.checked).length;
    const hasRounding = rows.some((r) => r.roundedViet || r.roundedMath);
    const visible = rows.filter((r) => filterMode === 'all' || r.status === filterMode);
    const safePreview = SM_SAFE_DATA_IMG_RE.test(String(parsedDoc.previewDataUrl || '')) ? parsedDoc.previewDataUrl : '';
    const ocrTag = parsedDoc.ocrEngine === 'chrome-nano' ? ' • 💻 Đọc bằng AI Chrome tại máy' : '';

    wrap.innerHTML = `
      <div class="edu-modal-box edu-staging-sheet">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin-bottom:8px;">
          <div>
            <div style="font-weight:800;font-size:16px;">🔍 Bảng Nháp Để Cô Duyệt & Sửa Trước Khi Lưu (${escHtml(cls.className)})</div>
            <div style="font-size:12px;color:#475569;">🟢 Xanh: Gộp an toàn (giữ nguyên Sao & Ghi chú 🔒) • 🟡 Vàng: Cần cô liếc mắt kiểm tra</div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            ${parsedDoc.sheets?.length > 1 ? `<select id="sm-sheet-sel" class="zaui-select" style="width:auto;min-height:34px;padding:4px 8px;font-size:12.5px;">${parsedDoc.sheets.map((s, idx) => `<option value="${idx}" ${idx === (parsedDoc.activeSheetIdx || 0) ? 'selected' : ''}>Sheet: ${escHtml(s.name)}</option>`).join('')}</select>` : ''}
            <button type="button" class="zaui-btn zaui-btn-sm" id="sm-back-src">← Chọn file khác</button>
            <button type="button" class="zaui-btn zaui-btn-sm" id="sm-close">✕</button>
          </div>
        </div>
        ${safePreview ? `<div style="background:#0f172a;border-radius:10px;padding:8px;margin-bottom:8px;color:#fff;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:4px;">
            <span>🖼️ Ảnh gốc đối chiếu (${escHtml(parsedDoc.filename || 'Ảnh chụp')}${ocrTag})</span>
            <button type="button" class="zaui-btn zaui-btn-sm" id="sm-zoom-btn" style="min-height:26px;padding:2px 8px;font-size:11.5px;">${zoomImg ? 'Thu gọn ảnh' : 'Phóng to ảnh'}</button>
          </div>
          <div style="max-height:${zoomImg ? '300px' : '125px'};overflow:auto;background:#1e293b;border-radius:6px;text-align:center;"><img src="${escHtml(safePreview)}" alt="Ảnh gốc" style="max-width:100%;height:auto;" /></div>
        </div>` : ''}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
          <div class="zaui-seg-row">
            <button type="button" class="zaui-seg-pill ${filterMode === 'all' ? 'is-active' : ''}" data-smf="all">Tất cả (${rows.length})</button>
            <button type="button" class="zaui-seg-pill ${filterMode === 'warn' ? 'is-active' : ''}" data-smf="warn" style="${warnCnt ? 'border-color:#f59e0b;color:#b45309;background:#fffbeb;' : ''}">⚠️ Cần kiểm tra (${warnCnt})</button>
            <button type="button" class="zaui-seg-pill ${filterMode === 'merge' ? 'is-active' : ''}" data-smf="merge">🟢 Khớp bé cũ (${mergeCnt})</button>
            <button type="button" class="zaui-seg-pill ${filterMode === 'new' ? 'is-active' : ''}" data-smf="new">➕ Bé mới (${newCnt})</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${hasRounding ? `<button type="button" class="zaui-btn zaui-btn-sm" id="sm-round-all" style="background:#fef3c7;border-color:#f59e0b;color:#92400e;">✨ Làm tròn điểm lẻ chuẩn TT27</button>` : ''}
            <button type="button" class="zaui-btn zaui-btn-sm" id="sm-add-row">+ Thêm dòng</button>
          </div>
        </div>
        <div style="max-height:50vh;overflow:auto;border:1px solid #cbd5e1;border-radius:12px;padding:6px;background:#f8fafc;">
          ${!visible.length ? `<div style="padding:18px;text-align:center;color:#64748b;font-size:13.5px;">Không có dòng nào trong bộ lọc này. Cô có thể bấm "+ Thêm dòng" để gõ bổ sung.</div>` : visible.map((r) => {
            const realIdx = rows.indexOf(r);
            const bg = r.status === 'warn' ? '#fffbeb' : r.status === 'merge' ? '#f0fdf4' : '#ffffff';
            const bd = r.status === 'warn' ? '#f59e0b' : r.status === 'merge' ? '#86efac' : '#cbd5e1';
            const badge = r.status === 'warn' ? `⚠️ ${escHtml(r.warnings.join(' • '))}` : r.status === 'merge' ? `🟢 ${escHtml(r.matchedLabel)}` : '➕ Học sinh mới';
            return `<div style="background:${bg};border:1.5px solid ${bd};border-radius:10px;padding:8px;margin-bottom:6px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;flex-wrap:wrap;">
                <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;cursor:pointer;"><input type="checkbox" data-sm-chk="${realIdx}" ${r.checked ? 'checked' : ''} /><span style="color:${r.status === 'warn' ? '#b45309' : r.status === 'merge' ? '#15803d' : '#1d4ed8'};">${badge}</span></label>
                ${r.moetId ? `<span style="font-size:11px;color:#475569;background:#e2e8f0;padding:1px 7px;border-radius:999px;">Mã ĐD: ${escHtml(r.moetId)}</span>` : ''}
              </div>
              <div class="edu-staging-fields">
                <input class="zaui-input" style="min-height:34px;padding:4px 8px;font-size:13.5px;font-weight:700;" value="${escHtml(r.name)}" placeholder="Họ và tên" data-sm-f="name" data-sm-i="${realIdx}" />
                <input class="zaui-input" style="min-height:34px;padding:4px 8px;font-size:13px;" value="${escHtml(r.dob)}" placeholder="Ngày sinh dd/mm/yyyy" data-sm-f="dob" data-sm-i="${realIdx}" />
                <input class="zaui-input" style="min-height:34px;padding:4px 8px;font-size:13px;" value="${escHtml(r.gender)}" placeholder="Nam/Nữ" data-sm-f="gender" data-sm-i="${realIdx}" />
                <input class="zaui-input" style="min-height:34px;padding:4px 8px;font-size:13px;" value="${escHtml(r.parentPhone)}" placeholder="SĐT eNetViet" data-sm-f="parentPhone" data-sm-i="${realIdx}" />
                <input class="zaui-input" style="min-height:34px;padding:4px 8px;font-size:13px;" value="${escHtml(r.viet)}" placeholder="Đ.TV" data-sm-f="viet" data-sm-i="${realIdx}" />
                <input class="zaui-input" style="min-height:34px;padding:4px 8px;font-size:13px;" value="${escHtml(r.math)}" placeholder="Đ.Toán" data-sm-f="math" data-sm-i="${realIdx}" />
              </div>
            </div>`;
          }).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button type="button" class="zaui-btn zaui-btn-sm" id="sm-commit-replace">Thay mới toàn bộ lớp (${checkedCnt} bé)</button>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="zaui-btn" id="sm-cancel-btn">Hủy</button>
            <button type="button" class="zaui-btn zaui-btn-primary" style="white-space:normal;text-align:center;" id="sm-commit-merge">✓ Đồng ý gộp & lưu ${checkedCnt} bé vào ${escHtml(cls.className)}</button>
          </div>
        </div>
      </div>`;

    wrap.querySelector('#sm-close').addEventListener('click', closeModal);
    wrap.querySelector('#sm-cancel-btn').addEventListener('click', closeModal);
    wrap.querySelector('#sm-back-src').addEventListener('click', () => { draft = null; parsedDoc = null; renderModal(); });
    wrap.querySelector('#sm-zoom-btn')?.addEventListener('click', () => { zoomImg = !zoomImg; renderModal(); });
    wrap.querySelector('#sm-sheet-sel')?.addEventListener('change', (e) => { parsedDoc.activeSheetIdx = Number(e.target.value); draft = buildStagingDraft(parsedDoc, getActiveClass()); renderModal(); });
    wrap.querySelectorAll('[data-smf]').forEach((b) => b.addEventListener('click', () => { filterMode = b.dataset.smf; renderModal(); }));
    wrap.querySelectorAll('[data-sm-chk]').forEach((chk) => chk.addEventListener('change', (e) => { const t = rows[Number(chk.dataset.smChk)]; if (t) { t.checked = e.target.checked; renderModal(); } }));
    wrap.querySelectorAll('[data-sm-f]').forEach((inp) => inp.addEventListener('change', (e) => {
      const fKey = inp.dataset.smF, r = rows[Number(inp.dataset.smI)];
      if (!r || !SM_EDITABLE_FIELDS.has(fKey)) return;
      r[fKey] = e.target.value.trim().slice(0, 120); recomputeRowStatus(r); renderModal();
    }));
    wrap.querySelector('#sm-round-all')?.addEventListener('click', () => {
      rows.forEach((r) => { if (r.roundedViet) r.viet = r.roundedViet; if (r.roundedMath) r.math = r.roundedMath; recomputeRowStatus(r); });
      renderModal(); showToast('Đã làm tròn điểm số nguyên chuẩn Thông tư 27 / CSDL!');
    });
    wrap.querySelector('#sm-add-row').addEventListener('click', () => {
      rows.push({ draftId: `dr_${rows.length}`, checked: true, status: 'new', matchedId: '', matchedLabel: 'Học sinh mới', warnings: [], name: '', dob: '', gender: '', parentPhone: '', parentZalo: '', moetId: '', viet: '', math: '', levelCode: 'T', comment: '' });
      filterMode = 'all'; renderModal();
    });
    const doCommit = (mode) => {
      let total = 0;
      mutateRoster((st) => { total = applyStagingToClass(st.classes.find((x) => x.id === st.activeClassId), rows, mode); }, { undoLabel: `Đã duyệt nạp ${checkedCnt} học sinh (bấm Hoàn tác nếu nhầm)` });
      closeModal(); if (onCommitted) onCommitted(); showToast(`Đã duyệt và cập nhật ${total} học sinh vào sổ lớp thành công!`);
    };
    wrap.querySelector('#sm-commit-merge').addEventListener('click', () => doCommit('merge'));
    wrap.querySelector('#sm-commit-replace').addEventListener('click', () => doCommit('replace'));
  }

  document.body.appendChild(wrap);
  wrap.addEventListener('click', (e) => { if (e.target === wrap) closeModal(); });
  renderModal();
}
