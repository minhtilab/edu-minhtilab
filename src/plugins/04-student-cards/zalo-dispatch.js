// Zalo Parent Dispatch, Roster List Pane & Verified Clipboard/Export Anti-Wrong-Parent Guard v7.4.0 (CWE-359 Closed, <=220 lines)
import { flushCardRedraw } from '../../core/card-primitives.js';
import { copyOrShareCard } from '../../core/card-renderer.js';
import { normalizeVnPhone } from '../../core/grade2-tt27.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { SAMPLE_DEMO_PHONES } from '../../core/seed-data-grade2.js';
import { stripAccents } from './card-specs.js';
import { ensureStudentWorkPhotoLoaded, getStudentWorkPhoto, hasStudentWorkPhoto } from './photo-store.js';

const STRICT_VN_MOBILE_RE = /^0[35789]\d{8}$/;
const SUBMODE_LABELS = { weekly: 'Phiếu khen tuần', periodic: 'Phiếu định kỳ', medicine: 'Phiếu uống thuốc' };
let persistentClipboardSnap = null;
let copyInFlight = false;

export function getLastCopiedCard() { return persistentClipboardSnap; }
export function setLastCopiedCard(snap) { persistentClipboardSnap = snap || null; }

export function sanitizeZaloPhoneDigits(rawPhone = '') {
  const trimmed = String(rawPhone || '').trim();
  if (!trimmed || !/^\+?[\d\s.\-()]{9,20}$/.test(trimmed)) return '';
  const normalized = normalizeVnPhone(trimmed);
  return STRICT_VN_MOBILE_RE.test(normalized) ? normalized : '';
}

export function buildSafeZaloChatUrl(rawPhone = '') {
  const digits = sanitizeZaloPhoneDigits(rawPhone);
  return digits ? `https://zalo.me/${digits}` : '';
}

export const isDemoSamplePhone = (st) => Boolean(st && SAMPLE_DEMO_PHONES.has(sanitizeZaloPhoneDigits(st.parentPhone))); // regardless of isSample (onboarding/edit can flip it)
export const studentZaloUrl = (st) => (isDemoSamplePhone(st) ? '' : buildSafeZaloChatUrl(st?.parentPhone));

export function openSafeZaloPopup(rawPhone = '', win = globalThis.window) {
  const url = buildSafeZaloChatUrl(rawPhone);
  if (!url || !win || typeof win.open !== 'function') return { opened: false, url };
  try {
    const handle = win.open(url, '_blank', 'noopener,noreferrer');
    if (handle && typeof handle === 'object') {
      try { handle.opener = null; } catch { /* cross-origin safe */ }
    }
    return { opened: Boolean(handle), url };
  } catch { return { opened: false, url }; }
}

export function buildClipboardGuardSnapshot(student, idx, { classId = '', subMode = 'weekly', viaClipboard = true, blockZalo = false } = {}) {
  if (!student) return null;
  const shortName = String(student.name || '').trim().split(/\s+/).slice(-1)[0] || 'Bé';
  return {
    classId, subMode, subModeLabel: SUBMODE_LABELS[subMode] || SUBMODE_LABELS.weekly, viaClipboard: Boolean(viaClipboard),
    studentId: student.id, idx, stt: String(idx + 1).padStart(2, '0'),
    name: student.name, shortName, parentZalo: student.parentZalo || '',
    phoneDigits: blockZalo ? '' : sanitizeZaloPhoneDigits(student.parentPhone),
    zaloUrl: blockZalo ? '' : buildSafeZaloChatUrl(student.parentPhone),
  };
}

export function renderCardsStudentListPaneHtml({ cls, selectedIdx, copiedIds, subMode, isMed, hasPhotoFn }) {
  return `
    <section class="zaui-card">
      <div class="zaui-card-title">
        <span class="u-tabular">Danh sách bé (${copiedIds.size}/${cls.students.length} đã copy)</span>
        ${!isMed ? `<button type="button" class="zaui-btn zaui-btn-sm" id="mix-tt27-btn">${svgIcon('sparkles', 14)} Trộn câu không trùng</button>` : `<span class="edu-stat-pill is-blue">Phiếu y tế tách riêng</span>`}
      </div>
      <div class="edu-roster-list">
        ${cls.students.map((st, i) => {
          const isDone = copiedIds.has(st.id), hasPh = hasPhotoFn ? hasPhotoFn(cls.id, st.id) : false;
          const reasonHint = !isMed && subMode === 'weekly' && st.starReasons?.length ? ` • ${st.starReasons.slice(0, 2).join(', ')}` : '';
          const photoTag = hasPh && !isMed ? ' • Kèm ảnh bài' : '';
          const zaloHint = st.parentZalo ? ` • Zalo: ${st.parentZalo}` : '';
          const subTxt = isMed
            ? `${st.medName ? `Thuốc: ${st.medName}` : 'Phiếu xác nhận uống thuốc'}${zaloHint}`
            : cls.level === 'mamnon'
              ? `${st.stars || 0} Hoa bé ngoan${reasonHint}${photoTag}${zaloHint}`
              : `Tổ ${st.groupNo || 1} • ${st.stars || 0} sao • Mức ${st.levelCode || 'T'}${reasonHint}${photoTag}${zaloHint}`;
          return `
            <div class="bw-student-row ${i === selectedIdx ? 'is-selected' : ''}">
              <div class="u-flex-row u-pointer" role="button" tabindex="0" data-pick-idx="${i}">
                <span class="bw-stt-badge ${isDone ? 'is-done' : ''}">${isDone ? svgIcon('check', 15) : String(i + 1).padStart(2, '0')}</span>
                <div class="u-grow">
                  <div class="edu-st-name">${escHtml(st.name)}${st.nickname ? `<span class="edu-st-nick">(${escHtml(st.nickname)})</span>` : ''}</div>
                  <div class="edu-st-meta u-tabular">${escHtml(subTxt)}</div>
                </div>
              </div>
              <div class="u-flex-actions">
                ${cls.level === 'tieuhoc' ? `<select class="zaui-select u-w-auto" aria-label="Mức đánh giá ${escHtml(st.name)}" data-tier-idx="${i}"><option value="T" ${st.levelCode === 'T' ? 'selected' : ''}>Mức T</option><option value="H" ${st.levelCode === 'H' ? 'selected' : ''}>Mức H</option><option value="C" ${st.levelCode === 'C' ? 'selected' : ''}>Mức C</option></select>` : ''}
                <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary u-btn-copy-col" data-copy-idx="${i}">Copy ${escHtml(st.name.split(' ').slice(-1)[0])}</button>
              </div>
            </div>`;
        }).join('')}
      </div>
    </section>`;
}

export function renderZaloDispatchSectionHtml({ activeStudent, selectedIdx, totalCount, lastCopied, showPhonePrompt = false, classId = '', subMode = 'weekly' }) {
  const shortName = String(activeStudent.name || '').trim().split(/\s+/).slice(-1)[0] || 'Bé';
  const activeZaloUrl = studentZaloUrl(activeStudent);
  const activeDigits = activeZaloUrl ? sanitizeZaloPhoneDigits(activeStudent.parentPhone) : '';
  const crossClass = Boolean(lastCopied && classId && lastCopied.classId && lastCopied.classId !== classId);
  const crossMode = Boolean(lastCopied && subMode && lastCopied.subMode && lastCopied.subMode !== subMode);
  const isMismatch = Boolean(lastCopied && (lastCopied.studentId !== activeStudent.id || crossClass || crossMode));

  let guardHtml = '';
  if (lastCopied) {
    const parentTag = lastCopied.parentZalo ? ` (${escHtml(lastCopied.parentZalo)})` : '';
    const kindTag = lastCopied.subModeLabel || 'Phiếu';
    const isClip = lastCopied.viaClipboard !== false;
    const actionBtn = lastCopied.zaloUrl
      ? `<a class="zaui-btn zaui-btn-sm zaui-btn-emerald" href="${escHtml(lastCopied.zaloUrl)}" target="_blank" rel="noopener noreferrer">${svgIcon('chat', 14)} Mở Zalo PH ${escHtml(lastCopied.shortName)} (${escHtml(lastCopied.phoneDigits)})</a>`
      : (!crossClass ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber" data-focus-phone-idx="${lastCopied.idx}">${svgIcon('edit', 14)} Nhập SĐT Zalo PH ${escHtml(lastCopied.shortName)}</button>` : '');
    const readyLead = isClip ? 'Đã copy sẵn trong Clipboard:' : 'Đã tải sẵn ảnh phiếu vừa xuất:';
    const readyHint = isClip ? 'Cô bấm mở Zalo bên cạnh rồi ấn Ctrl+V (hoặc Dán) để gửi ngay.' : 'Cô bấm mở Zalo bên cạnh rồi đính ảnh vừa tải để gửi ngay.';
    const mismatchDetail = lastCopied.studentId !== activeStudent.id || crossClass
      ? `Màn hình đang xem <b>${escHtml(activeStudent.name)}</b> — cô gửi xong cho PH <b>${escHtml(lastCopied.shortName)}</b> rồi mới xuất bé tiếp nhé!`
      : `Màn hình đã đổi sang <b>${escHtml(SUBMODE_LABELS[subMode] || 'mẫu khác')}</b> — cô bấm Copy lại nếu muốn gửi mẫu mới nhé!`;
    guardHtml = `
      <div class="edu-callout ${isMismatch ? 'edu-callout-amber' : 'edu-callout-emerald'} edu-zalo-guard u-mt-12" id="st-clipboard-guard" role="status" aria-live="polite">
        <div class="u-grow">
          <strong>${isMismatch ? 'Chốt chống dán nhầm PH:' : readyLead}</strong>
          ${escHtml(kindTag)} của <b>#${escHtml(lastCopied.stt)} ${escHtml(lastCopied.name)}</b>${parentTag}.
          ${isMismatch ? mismatchDetail : readyHint}
        </div>
        ${actionBtn}
      </div>`;
  }

  const phonePromptHtml = showPhonePrompt
    ? `<div class="edu-callout edu-callout-info edu-zalo-guard u-mt-12" id="st-quick-phone-box">
         <label class="zaui-field u-grow">
           <span class="zaui-label">SĐT Zalo phụ huynh ${escHtml(activeStudent.name)} (10 chữ số di động VN):</span>
           <input type="tel" inputmode="tel" id="st-quick-phone-inp" class="zaui-input u-tabular" value="${escHtml(activeStudent.parentPhone || '')}" placeholder="0912345678…" />
         </label>
         <div class="u-flex-wrap">
           <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-emerald" id="st-save-phone-zalo">${svgIcon('check', 14)} Lưu SĐT, Copy & Mở Zalo</button>
           <button type="button" class="zaui-btn zaui-btn-sm" id="st-cancel-phone-zalo">Ẩn</button>
         </div>
       </div>`
    : '';

  return `
    ${guardHtml}
    ${phonePromptHtml}
    <div class="u-flex-wrap u-mt-12">
      <button type="button" class="zaui-btn" id="st-prev-btn">${svgIcon('arrowLeft', 15)} Trước</button>
      <button type="button" class="zaui-btn zaui-btn-emerald u-grow" id="st-copy-zalo" title="${activeZaloUrl ? `Copy phiếu ${escHtml(activeStudent.name)} và mở chat Zalo ${activeDigits}` : 'Copy phiếu và nhập nhanh SĐT Zalo phụ huynh'}">
        ${svgIcon('chat', 16)} Copy ${escHtml(shortName)} & Mở Zalo PH${activeDigits ? '' : ' (Nhập SĐT)'}
      </button>
      <button type="button" class="zaui-btn zaui-btn-primary u-grow u-tabular" id="st-copy-next">${svgIcon('copy', 16)} Copy ${escHtml(shortName)} & Sang bé kế (${selectedIdx + 1}/${totalCount})</button>
      <button type="button" class="zaui-btn" id="st-share-active">${svgIcon('share', 16)} Zalo ĐT</button>
    </div>`;
}

export function bindZaloDispatchEvents(container, {
  canvas, copiedIds, subMode = 'weekly', getSelectedIdx, setSelectedIdx, setLastCopied, setShowPhonePrompt, redrawCanvas, render, showToast,
}) {
  const stampExported = (cls, st, idx, { wroteClipboard = false, exportedFile = false } = {}) => {
    copiedIds.add(st.id);
    // Never overwrite a real OS-clipboard snapshot with a non-clipboard fallback (CWE-359), while still aiding non-clipboard browsers when no clipboard item exists
    if (wroteClipboard || (exportedFile && !persistentClipboardSnap?.viaClipboard)) {
      const snap = buildClipboardGuardSnapshot(st, idx, { classId: cls.id, subMode, viaClipboard: wroteClipboard, blockZalo: isDemoSamplePhone(st) });
      setLastCopiedCard(snap); setLastCopied(snap);
    }
    if (subMode !== 'medicine' && st.comment && st.prevComment !== st.comment) {
      mutateRoster((r) => { const s = r.classes.find((x) => x.id === cls.id)?.students[idx]; if (s) s.prevComment = s.comment; }, { preserveUndo: true });
    }
  };
  const doCopy = async (idx, { advance = false, openZalo = false } = {}) => {
    if (copyInFlight) return;
    const cls = getActiveClass(), st = cls.students[idx];
    if (!st) return;
    if (openZalo && !studentZaloUrl(st)) {
      setSelectedIdx(idx); setShowPhonePrompt(true); render(); container.querySelector('#st-quick-phone-inp')?.focus();
      showToast(isDemoSamplePhone(st) ? `SĐT của bé mẫu ${st.name} chỉ để minh họa — Cô nhập SĐT Zalo thật của phụ huynh bên dưới nhé!` : `Bé ${st.name} chưa có SĐT Zalo 10 số — Cô nhập nhanh SĐT bên dưới nhé!`);
      return;
    }
    copyInFlight = true;
    try {
      if (openZalo) openSafeZaloPopup(st.parentPhone); // noopener => window.open returns null by spec, so no blocked/opened inference
      if (subMode !== 'medicine' && hasStudentWorkPhoto(cls.id, st.id) && !getStudentWorkPhoto(cls.id, st.id)) await ensureStudentWorkPhotoLoaded(cls.id, st.id);
      flushCardRedraw(canvas); setSelectedIdx(idx); redrawCanvas();
      const msg = await copyOrShareCard(canvas, `Phieu_${stripAccents(st.name).replace(/\s+/g, '_')}.png`, 'copy');
      const wroteClipboard = msg.startsWith('Đã sao chép'), exportedFile = msg.startsWith('Đã tải ảnh') || msg.startsWith('Cô nhấn giữ');
      if (!msg.startsWith('Không') && msg !== 'Đã đóng bảng chia sẻ.') stampExported(cls, st, idx, { wroteClipboard, exportedFile });
      if (advance && !openZalo && idx < getActiveClass().students.length - 1) setSelectedIdx(idx + 1);
      setShowPhonePrompt(false); render();
      if (openZalo) showToast(`Đã xuất phiếu ${st.name} & mở Zalo PH (${sanitizeZaloPhoneDigits(st.parentPhone)})! Nếu tab Zalo chưa hiện, Cô bấm nút xanh "Mở Zalo PH" bên dưới nhé.`);
      else showToast(`${msg}${st.parentZalo ? ` → Gửi cho Zalo: ${st.parentZalo}` : ''}`);
    } finally { copyInFlight = false; }
  };
  container.querySelectorAll('[data-copy-idx]').forEach((b) => b.addEventListener('click', () => doCopy(Number(b.dataset.copyIdx))));
  container.querySelector('#st-copy-next')?.addEventListener('click', () => doCopy(getSelectedIdx(), { advance: true }));
  container.querySelector('#st-copy-zalo')?.addEventListener('click', () => doCopy(getSelectedIdx(), { openZalo: true }));
  container.querySelectorAll('[data-focus-phone-idx]').forEach((b) => b.addEventListener('click', () => {
    setSelectedIdx(Number(b.dataset.focusPhoneIdx) || 0); setShowPhonePrompt(true); render(); container.querySelector('#st-quick-phone-inp')?.focus();
  }));
  container.querySelector('#st-cancel-phone-zalo')?.addEventListener('click', () => { setShowPhonePrompt(false); render(); });
  container.querySelector('#st-save-phone-zalo')?.addEventListener('click', () => {
    const clean = sanitizeZaloPhoneDigits(container.querySelector('#st-quick-phone-inp')?.value || ''), idx = getSelectedIdx();
    if (!clean) { showToast('SĐT Zalo cần đúng 10 chữ số di động Việt Nam (VD: 0912345678)!'); container.querySelector('#st-quick-phone-inp')?.focus(); return; }
    mutateRoster((st) => { const s = st.classes.find((x) => x.id === st.activeClassId)?.students[idx]; if (s) s.parentPhone = normalizeVnPhone(clean); }, { preserveUndo: true });
    doCopy(idx, { openZalo: true });
  });
  container.querySelector('#st-share-active')?.addEventListener('click', async () => {
    if (copyInFlight) return;
    copyInFlight = true;
    try {
      const cls = getActiveClass(), idx = getSelectedIdx(), st = cls.students[idx];
      if (!st) return;
      if (subMode !== 'medicine' && hasStudentWorkPhoto(cls.id, st.id) && !getStudentWorkPhoto(cls.id, st.id)) await ensureStudentWorkPhotoLoaded(cls.id, st.id);
      flushCardRedraw(canvas); redrawCanvas();
      const msg = await copyOrShareCard(canvas, `Phieu_${stripAccents(st.name).replace(/\s+/g, '_')}.png`, 'share');
      if (!msg.startsWith('Không') && msg !== 'Đã đóng bảng chia sẻ.') { stampExported(cls, st, idx); render(); }
      showToast(msg);
    } finally { copyInFlight = false; }
  });
}
