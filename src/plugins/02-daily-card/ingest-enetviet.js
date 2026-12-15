// Daily Card Helpers: Import Homework/Timetable from Word/PDF/Chalkboard Photo + 1-Tap Copy for eNetViet Push Notice
import { ingestAnyTeacherFile } from '../../core/doc-media-ingest.js';
import { formatEnetVietNoticeText, GRADE2_KNTT_WEEKLY_TEMPLATES } from '../../core/grade2-tt27.js';
import { escHtml } from '../../core/safe-dom.js';

export function copyPlainTextSafe(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackExecCopy(text));
  }
  return Promise.resolve(fallbackExecCopy(text));
}

function fallbackExecCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (_) {
    return false;
  }
}

export function renderDailyIngestToolbarHtml(cls) {
  const g2Chips = cls.level === 'tieuhoc'
    ? GRADE2_KNTT_WEEKLY_TEMPLATES.map((t) =>
        `<button type="button" class="zaui-seg-pill" style="min-height:28px;padding:3px 9px;font-size:12px;background:#fff0f6;border-color:#f9a8d4;color:#be185d;" data-g2-tpl="${escHtml(t.id)}">✨ ${escHtml(t.label)}</button>`
      ).join('')
    : '';
  return `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
      <div style="display:flex;flex-wrap:wrap;gap:5px;">${g2Chips}</div>
      <label class="zaui-btn zaui-btn-sm" style="cursor:pointer;border-color:#60a5fa;color:#1d4ed8;background:#eff6ff;">
        📥 Lấy chữ từ Word / PDF / Ảnh chụp
        <input type="file" id="dc-doc-inp" accept=".docx,.pdf,.xlsx,.xls,.txt,image/*" style="display:none;" />
      </label>
    </div>`;
}

export function bindDailyIngestAndEnetViet(container, { cls, state, onUpdated, showToast }) {
  container.querySelectorAll('[data-g2-tpl]').forEach((btn) => btn.addEventListener('click', () => {
    const found = GRADE2_KNTT_WEEKLY_TEMPLATES.find((t) => t.id === btn.dataset.g2Tpl);
    if (!found) return;
    state.signBadge = found.signBadge;
    state.linesRaw = found.lines.join('\n');
    onUpdated();
    showToast(`Đã nạp mẫu "${found.label}"!`);
  }));

  container.querySelector('#dc-doc-inp')?.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    showToast(`Đang đọc nội dung từ "${f.name}"...`);
    try {
      const parsed = await ingestAnyTeacherFile(f);
      const rawLines = (parsed.lines?.length ? parsed.lines : (parsed.sheets?.[0]?.grid || []).map((r) => r.filter(Boolean).join(' — ')))
        .map((l) => String(l).replace(/^[-•*+\d.)]+\s*/, '').trim())
        .filter((l) => l.length >= 4)
        .slice(0, 8);
      if (!rawLines.length) {
        showToast('Chưa tìm thấy dòng chữ rõ ràng — Cô thử gõ hoặc chọn file khác nhé!');
        return;
      }
      state.linesRaw = rawLines.join('\n');
      onUpdated();
      showToast(`Đã bóc ${rawLines.length} dòng vào ô soạn thảo — Cô kiểm tra & chỉnh lại trước khi gửi nhé!`);
    } catch (_) {
      showToast('Không đọc được file này — Cô thử file Word (.docx), PDF hoặc Ảnh rõ nét nhé!');
    }
  });

  container.querySelector('#dc-enetviet-btn')?.addEventListener('click', async () => {
    const lines = state.linesRaw.split(/\r?\n/).map((s) => s.replace(/^[-•*+\d.)]+\s*/, '').trim()).filter(Boolean);
    const txt = formatEnetVietNoticeText({
      schoolName: cls.schoolName,
      className: cls.className,
      teacherName: cls.teacherName,
      title: `${state.signBadge.toUpperCase()} HẰNG NGÀY`,
      ribbonDate: state.ribbonDate,
      lines,
      wishText: state.wishText,
    });
    const ok = await copyPlainTextSafe(txt);
    showToast(ok ? 'Đã copy bản chữ chuẩn Thông báo eNetViet — Cô mở eNetViet dán gửi kèm ảnh nhé!' : 'Trình duyệt chặn copy tự động');
  });
}
