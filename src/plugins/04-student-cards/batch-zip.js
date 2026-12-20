// Sequential Single-Canvas Batch Class ZIP Exporter v7.4.1 (Pure-JS STORE ZIP, Zero iOS IOSurface Spike, CWE-362 Session-Locked Cancel)
import { renderStandardCard } from '../../core/card-renderer.js';
import { cancelCanvasChibiJob, ensureChibiImagesLoaded } from '../../core/chibi-assets.js';
import { svgIcon } from '../../core/icons.js';
import { writeZipEntries } from '../../core/ooxml-zip.js';
import { getActiveClass, getTodayIso, mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { stripAccentsAscii } from '../../core/vietqr-emv.js';
import { buildStudentCardSpec } from './card-specs.js';
import { ensureStudentWorkPhotoLoaded } from './photo-store.js';

const SAFE_ENTRY_RE = /^\d{2,3}_[A-Za-z0-9_]{1,56}\.png$/;

export function sanitizeZipToken(raw = '', fallback = 'Hoc_Sinh', maxLen = 44) {
  const ascii = stripAccentsAscii(String(raw || '').trim());
  const token = ascii.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, maxLen).replace(/_+$/g, '');
  return token || fallback;
}

export function buildSafeStudentZipEntryName(idx, studentName, usedSet = null) {
  const padLen = idx >= 99 ? 3 : 2;
  const stt = String(Math.max(1, Math.floor(Number(idx) || 0) + 1)).padStart(padLen, '0');
  const baseToken = sanitizeZipToken(studentName, 'Hoc_Sinh', 44);
  let candidate = `${stt}_${baseToken}.png`, seq = 2;
  while (usedSet && usedSet.has(candidate)) candidate = `${stt}_${baseToken.slice(0, 40)}_${seq++}.png`;
  if (!SAFE_ENTRY_RE.test(candidate)) candidate = `${stt}_Hoc_Sinh.png`;
  if (usedSet) usedSet.add(candidate);
  return candidate;
}

export function buildSafeClassZipFilename(cls, subMode = 'weekly', dateIso = getTodayIso()) {
  const kindToken = subMode === 'periodic' ? 'Ket_Qua_Dinh_Ky' : subMode === 'medicine' ? 'Xac_Nhan_Thuoc' : 'Phieu_Khen_Tuan';
  const clsToken = sanitizeZipToken(cls?.className || 'Lop', 'Lop', 28);
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(String(dateIso || '')) ? dateIso : '2026-12-16';
  return `${kindToken}_${clsToken}_${safeDate}.zip`;
}

export async function canvasToPngUint8(canvas) {
  if (typeof canvas?.toBlob === 'function') {
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
    if (blob && blob.size > 0) return new Uint8Array(await blob.arrayBuffer());
  }
  if (typeof canvas?.toDataURL === 'function') {
    const b64 = String(canvas.toDataURL('image/png') || '').split(',')[1] || '';
    if (b64) {
      if (typeof atob === 'function') {
        const bin = atob(b64), out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out;
      }
      if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(b64, 'base64'));
    }
  }
  throw new Error('PNG_ENCODE_EMPTY');
}

export async function buildClassCardsZipBytes({
  cls, subMode = 'weekly', bwPrint = false, includeScores = true, includeStarReasons = true,
  getPhotoFn = null, onProgress = null, signal = null,
  createCanvasFn = () => document.createElement('canvas'),
  renderCardFn = renderStandardCard, toPngBytesFn = canvasToPngUint8,
  yieldFn = () => new Promise((r) => setTimeout(r, 0)),
} = {}) {
  const students = Array.isArray(cls?.students) ? cls.students : [];
  if (!students.length) throw new Error('EMPTY_CLASS');
  if (!bwPrint) await ensureChibiImagesLoaded();

  const workCanvas = createCanvasFn();
  const entries = new Map(), usedNames = new Set();
  try {
    for (let i = 0; i < students.length; i++) {
      if (signal?.aborted) return { aborted: true, zipBytes: null, fileCount: i, archiveName: '' };
      const st = students[i];
      if (onProgress && !signal?.aborted) onProgress(i + 1, students.length, st.name);
      const photoInset = subMode !== 'medicine' && getPhotoFn ? await getPhotoFn(cls.id, st.id) : null;
      if (signal?.aborted) return { aborted: true, zipBytes: null, fileCount: i, archiveName: '' };
      renderCardFn(workCanvas, buildStudentCardSpec(cls, st, i, { subMode, bwPrint, includeScores, includeStarReasons, photoInset }));
      const pngU8 = await toPngBytesFn(workCanvas);
      if (signal?.aborted) return { aborted: true, zipBytes: null, fileCount: i, archiveName: '' };
      if (!pngU8 || pngU8.byteLength === 0) throw new Error('PNG_ENCODE_EMPTY');
      entries.set(buildSafeStudentZipEntryName(i, st.name, usedNames), pngU8);
      await yieldFn();
    }
    if (signal?.aborted) return { aborted: true, zipBytes: null, fileCount: entries.size, archiveName: '' };
    const zipBytes = await writeZipEntries(entries, { storeOnly: true });
    return { aborted: false, zipBytes, fileCount: entries.size, archiveName: buildSafeClassZipFilename(cls, subMode) };
  } finally {
    cancelCanvasChibiJob(workCanvas);
    if (workCanvas) { workCanvas.width = 0; workCanvas.height = 0; }
  }
}

export function triggerZipBlobDownload(zipBytes, archiveName) {
  if (!zipBytes || !zipBytes.byteLength || typeof document === 'undefined') return false;
  const blob = new Blob([zipBytes], { type: 'application/zip' });
  if (!blob.size) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = archiveName; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
  return true;
}

export function renderCardsTopToolbarHtml({ cls, subMode, isMed, includeScores, bwPrint, zipState }) {
  const hasAnyReasons = cls.students.some((s) => s.starReasons?.length);
  const tab1Label = cls.level === 'mamnon' ? 'Phiếu Bé Ngoan & Ăn Ngủ' : 'Phiếu Khen Chibi Tuần';
  const tab2Label = cls.level === 'mamnon' ? 'Sổ Bé Ngoan & WHO' : 'Kết Quả Định Kỳ (TT27)';
  return `
    <section class="zaui-card" data-webmcp-tool="generate_private_per_student_cards">
      <div class="u-flex-between">
        <div class="zaui-seg-row">
          <button type="button" class="zaui-seg-pill ${subMode === 'weekly' ? 'is-active' : ''}" data-submode="weekly">${svgIcon('award', 15)} ${escHtml(tab1Label)}</button>
          <button type="button" class="zaui-seg-pill ${subMode === 'periodic' ? 'is-active' : ''}" data-submode="periodic">${svgIcon('book', 15)} ${escHtml(tab2Label)}</button>
          ${cls.level === 'mamnon' ? `<button type="button" class="zaui-seg-pill ${subMode === 'medicine' ? 'is-active' : ''}" data-submode="medicine">${svgIcon('heart', 15)} Xác Nhận Uống Thuốc</button>` : ''}
        </div>
        <div class="u-flex-wrap">
          ${cls.level === 'mamnon' && !isMed ? `<button type="button" class="zaui-btn zaui-btn-sm" id="mn-all-good-btn">${svgIcon('sparkles', 14)} Mặc định cả lớp Ăn–Ngủ ngoan (+1 Hoa)</button>` : ''}
          ${subMode === 'weekly' && !isMed && hasAnyReasons ? `<button type="button" class="zaui-btn zaui-btn-sm" id="st-reset-class-reasons-btn">${svgIcon('refresh', 14)} Làm mới lý do sao tuần</button>` : ''}
          ${subMode === 'periodic' && cls.level === 'tieuhoc' ? `<button type="button" class="zaui-btn zaui-btn-sm ${includeScores ? 'zaui-btn-soft' : ''}" id="st-inc-score-btn">Kèm điểm số: ${includeScores ? 'Bật' : 'Tắt'}</button>` : ''}
          <button type="button" class="zaui-btn zaui-btn-sm ${bwPrint ? 'zaui-btn-primary' : ''}" id="st-bw-btn">${svgIcon('printer', 14)} Bản trắng đen: ${bwPrint ? 'Bật' : 'Tắt'}</button>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-soft" id="st-export-zip-btn" ${zipState ? 'disabled' : ''}>${svgIcon('archive', 14)} Tải gói ZIP cả lớp (.zip)</button>
        </div>
      </div>
      ${zipState ? `
        <div class="edu-callout edu-callout-info edu-zalo-guard u-mt-12" id="st-zip-progress-box" role="status" aria-live="polite">
          <div class="u-grow">
            <div class="u-tabular"><strong id="st-zip-status-txt">Đang đóng gói ${zipState.done}/${zipState.total} phiếu (${escHtml(zipState.name)})…</strong></div>
            <progress id="st-zip-prog" class="u-progress-bar u-mt-12" value="${zipState.done}" max="${zipState.total}"></progress>
          </div>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-danger" id="st-zip-cancel-btn">${svgIcon('close', 14)} Hủy</button>
        </div>` : ''}
    </section>`;
}

export function createZipExportController() {
  let activeAbort = null, state = null;
  return {
    getState: () => state,
    isBusy: () => Boolean(state),
    start: (total, name) => {
      activeAbort?.abort();
      const ac = new AbortController();
      activeAbort = ac;
      state = { done: 1, total, name };
      return ac.signal;
    },
    setProgress: (sig, done, total, name) => {
      if (!sig || sig.aborted || activeAbort?.signal !== sig) return false;
      state = { done, total, name };
      return true;
    },
    abort: () => { activeAbort?.abort(); activeAbort = null; state = null; },
    finish: (sig) => {
      if (!sig || activeAbort?.signal !== sig) return false;
      activeAbort = null;
      state = null;
      return true;
    },
  };
}

export function bindBatchZipToolbarEvents(container, { zipController, getOptions, render, showToast }) {
  container.querySelector('#st-zip-cancel-btn')?.addEventListener('click', () => {
    zipController.abort();
    render();
    showToast('Đã hủy đóng gói ZIP.');
  });
  container.querySelector('#st-export-zip-btn')?.addEventListener('click', async () => {
    if (zipController.isBusy()) return;
    const snapCls = getActiveClass(), opts = getOptions();
    const signal = zipController.start(snapCls.students.length, snapCls.students[0]?.name || '');
    render();
    try {
      const res = await buildClassCardsZipBytes({
        cls: snapCls, ...opts, signal,
        getPhotoFn: (cid, sid) => ensureStudentWorkPhotoLoaded(cid, sid),
        onProgress: (done, total, name) => {
          if (!zipController.setProgress(signal, done, total, name)) return;
          const txt = container.querySelector('#st-zip-status-txt'), prog = container.querySelector('#st-zip-prog');
          if (txt) txt.textContent = `Đang đóng gói ${done}/${total} phiếu (${name})…`;
          if (prog) { prog.value = done; prog.max = total; }
        },
      });
      if (signal.aborted || res.aborted || !container.isConnected) return;
      if (opts.subMode !== 'medicine') {
        mutateRoster((st) => { st.classes.find((x) => x.id === snapCls.id)?.students.forEach((s) => { if (s.comment) s.prevComment = s.comment; }); }, { preserveUndo: true });
      }
      triggerZipBlobDownload(res.zipBytes, res.archiveName);
      showToast(`Đã tải gói ${res.archiveName} (${res.fileCount} phiếu PNG)!`);
    } catch {
      if (!signal.aborted && container.isConnected) showToast('Không thể đóng gói ZIP lúc này — Cô thử lại nhé!');
    } finally {
      if (zipController.finish(signal) && container.isConnected) render();
    }
  });
}
