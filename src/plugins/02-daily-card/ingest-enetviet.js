// Daily & Weekend Card Helpers v6.5: Import Word/PDF/Photo + Desktop Chrome Built-in AI Homework Polisher + 1-Tap eNetViet Copy
import { polishHomeworkLinesViaChromeAi } from '../../core/chrome-local-ai.js';
import { ingestAnyTeacherFile } from '../../core/doc-media-ingest.js';
import { formatEnetVietNoticeText, GRADE2_KNTT_WEEKLY_TEMPLATES } from '../../core/grade2-tt27.js';
import { escHtml } from '../../core/safe-dom.js';
import { stripBulletPrefix } from './weekend-pane.js';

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

export function splitImportedWeekendLines(rawLines = []) {
  const prepHeaderRe = /^(?:♥\s*)?(?:chuẩn bị(?:\s+(?:bài(?:\s+mới)?|cho\s+thứ\s+hai|tuần\s+mới))?|bài mới|tuần tới|đọc trước|xem trước)\s*[:：\-]?\s*(.*)$/iu;
  const tasks = [], prep = [];
  let inPrep = false, prepTitle = '';
  for (const raw of rawLines) {
    const clean = stripBulletPrefix(raw);
    if (clean.length < 3 || /^(?:phiếu\s+)?dặn\s+dò\s+cuối\s+tuần$/iu.test(clean)) continue;
    const m = clean.match(prepHeaderRe);
    if (!inPrep && m) {
      inPrep = true;
      prepTitle = clean.includes(':') ? `${clean.split(':')[0].trim()}:` : 'Chuẩn bị bài mới:';
      if (m[1] && m[1].trim().length >= 4) prep.push(stripBulletPrefix(m[1]));
      continue;
    }
    if (inPrep) prep.push(clean);
    else tasks.push(clean);
  }
  return { tasks: tasks.slice(0, 8), prep: prep.slice(0, 6), prepTitle };
}

export function formatWeekendEnetVietText({ level, schoolName, className, teacherName, signTop, signBottom, tasks, prepTitle, prep }) {
  const cleanStr = (s) => String(s || '').replace(/\*([^*]+)\*/g, '$1').trim();
  const parts = [`【${cleanStr(signTop).toUpperCase()} ${cleanStr(signBottom).toUpperCase()} — ${className.toUpperCase()}】`, `Trường: ${schoolName}`];
  if (tasks.length) {
    parts.push('', level === 'mamnon' ? '✅ 1. RÈN NỀ NẾP & VUI CHƠI CUỐI TUẦN:' : '✅ 1. BÀI TẬP HOÀN THÀNH CUỐI TUẦN:');
    tasks.forEach((t, i) => parts.push(`  ${i + 1}. ${cleanStr(t)}`));
  }
  if (prep.length) {
    parts.push('', `⭐ 2. ${cleanStr(prepTitle || 'Chuẩn bị bài mới:').toUpperCase()}`);
    prep.forEach((p) => parts.push(`  - ${cleanStr(p)}`));
  }
  parts.push('', `Trân trọng — ${teacherName} (${className}).`);
  return parts.join('\n');
}

export function renderDailyIngestToolbarHtml(cls, cardKind = 'daily') {
  const g2Chips = cls.level === 'tieuhoc' && cardKind === 'daily'
    ? GRADE2_KNTT_WEEKLY_TEMPLATES.map((t) =>
        `<button type="button" class="zaui-seg-pill" style="min-height:28px;padding:3px 9px;font-size:12px;background:#fff0f6;border-color:#f9a8d4;color:#be185d;" data-g2-tpl="${escHtml(t.id)}">✨ ${escHtml(t.label)}</button>`
      ).join('')
    : `<span style="font-size:12px;color:#64748b;">💡 Tự tách 2 phần nếu file có mục "Chuẩn bị bài mới"</span>`;
  return `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
      <div style="display:flex;flex-wrap:wrap;gap:5px;">${g2Chips}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <button type="button" class="zaui-btn zaui-btn-sm" id="dc-chrome-ai-btn" style="border-color:#93c5fd;color:#1d4ed8;background:#eff6ff;" title="Chỉ chạy trên Chrome Máy Tính PC/Laptop (0% gửi mạng)">💻 AI Chrome gọn lời dặn (Chỉ PC • 0đ)</button>
        <label class="zaui-btn zaui-btn-sm" style="cursor:pointer;border-color:#60a5fa;color:#1d4ed8;background:#eff6ff;">
          📥 Lấy chữ từ Word / PDF / Ảnh
          <input type="file" id="dc-doc-inp" accept=".docx,.pdf,.xlsx,.xls,.txt,image/*" style="display:none;" />
        </label>
      </div>
    </div>`;
}

export function bindDailyIngestAndEnetViet(container, { cls, state, getCardKind, onUpdated, showToast }) {
  container.querySelectorAll('[data-g2-tpl]').forEach((btn) => btn.addEventListener('click', () => {
    const found = GRADE2_KNTT_WEEKLY_TEMPLATES.find((t) => t.id === btn.dataset.g2Tpl);
    if (!found) return;
    state.signBadge = found.signBadge; state.linesRaw = found.lines.join('\n');
    onUpdated(); showToast(`Đã nạp mẫu "${found.label}"!`);
  }));

  container.querySelector('#dc-chrome-ai-btn')?.addEventListener('click', async (e) => {
    const aiBtn = e.currentTarget;
    if (aiBtn.disabled) return;
    const isWk = getCardKind() === 'weekend';
    const rawSnapshot = isWk ? state.wkTasksRaw : state.linesRaw;
    const rawLines = String(rawSnapshot || '').split(/\r?\n/).map(stripBulletPrefix).filter(Boolean);
    if (!rawLines.length) { showToast('Cô hãy gõ vài dòng dặn dò trước khi bấm làm gọn nhé!'); return; }
    const origText = aiBtn.textContent;
    aiBtn.disabled = true;
    aiBtn.textContent = '⏳ AI Chrome PC đang gọn câu...';
    const res = await polishHomeworkLinesViaChromeAi(rawLines, (pct) => {
      if (aiBtn.isConnected) aiBtn.textContent = `⏳ Tải AI Chrome (${pct}%)...`;
    });
    if (!container.isConnected) return;
    const curRaw = isWk ? state.wkTasksRaw : state.linesRaw;
    if ((getCardKind() === 'weekend') !== isWk || curRaw !== rawSnapshot) {
      aiBtn.disabled = false; aiBtn.textContent = origText;
      showToast('Cô vừa sửa tay nội dung nên hệ thống giữ nguyên chữ cô mới gõ!');
      return;
    }
    if (res.ok && res.lines?.length) {
      if (isWk) state.wkTasksRaw = res.lines.join('\n');
      else state.linesRaw = res.lines.join('\n');
      onUpdated();
      showToast('💻 Đã chỉnh gọn lời dặn bằng AI Chrome ngay trên máy tính (0% gửi mạng)!');
      return;
    }
    aiBtn.disabled = false;
    aiBtn.textContent = origText;
    showToast(res.reason === 'NOT_DESKTOP'
      ? '📱 Nút AI Chrome chỉ dùng trên Máy Tính PC/Laptop — Trên điện thoại cô chọn các mẫu SGK 1 chạm phía trên nhé!'
      : '💻 Trình duyệt này chưa bật sẵn Chrome Gemini Nano (cô xem mục Cài Đặt trên Chrome Máy Tính nhé)!');
  });

  container.querySelector('#dc-doc-inp')?.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    showToast(`Đang đọc nội dung từ "${f.name}"...`);
    try {
      const parsed = await ingestAnyTeacherFile(f);
      const raw = (parsed.lines?.length ? parsed.lines : (parsed.sheets?.[0]?.grid || []).map((r) => r.filter(Boolean).join(' — ')))
        .map((l) => String(l).trim()).filter((l) => l.length >= 3).slice(0, 16);
      if (!raw.length) { showToast('Chưa tìm thấy dòng chữ rõ ràng — Cô thử file khác nhé!'); return; }
      if (getCardKind() === 'weekend') {
        const sp = splitImportedWeekendLines(raw);
        if (sp.tasks.length) state.wkTasksRaw = sp.tasks.join('\n');
        state.wkPrepRaw = sp.prep.join('\n');
        if (sp.prepTitle) state.wkPrepTitle = sp.prepTitle;
      } else {
        state.linesRaw = raw.map(stripBulletPrefix).filter((l) => l.length >= 4).slice(0, 8).join('\n');
      }
      onUpdated();
      showToast('Đã bóc nội dung vào khung soạn thảo — Cô duyệt & sửa trước khi gửi nhé!');
    } catch (_) {
      showToast('Không đọc được file này — Cô thử file Word (.docx), PDF hoặc Ảnh rõ nét nhé!');
    } finally {
      e.target.value = '';
    }
  });

  container.querySelector('#dc-enetviet-btn')?.addEventListener('click', async () => {
    const txt = getCardKind() === 'weekend'
      ? formatWeekendEnetVietText({
          level: cls.level, schoolName: cls.schoolName, className: cls.className, teacherName: cls.teacherName,
          signTop: state.wkSignTop, signBottom: state.wkSignBottom,
          tasks: state.wkTasksRaw.split(/\r?\n/).map(stripBulletPrefix).filter(Boolean),
          prepTitle: state.wkPrepTitle,
          prep: state.wkPrepRaw.split(/\r?\n/).map(stripBulletPrefix).filter(Boolean),
        })
      : formatEnetVietNoticeText({
          schoolName: cls.schoolName, className: cls.className, teacherName: cls.teacherName,
          title: `${state.signBadge.toUpperCase()} HẰNG NGÀY`, ribbonDate: state.ribbonDate,
          lines: state.linesRaw.split(/\r?\n/).map(stripBulletPrefix).filter(Boolean), wishText: state.wishText,
        });
    const ok = await copyPlainTextSafe(txt);
    showToast(ok ? 'Đã copy bản chữ chuẩn Thông báo eNetViet — Cô mở eNetViet dán gửi kèm ảnh nhé!' : 'Trình duyệt chặn copy tự động');
  });
}
