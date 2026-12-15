// 30-Second First-Time Trial Banner for Grade-2 Homeroom Teachers (Cô Linh Pilot + 1-Tap CSDL Demo Import)
import { CSDL_GRADE2_DEMO_TSV } from '../../core/grade2-tt27.js';
import { mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { parseDelimitedTextGrid } from '../../core/sheet-parser.js';
import { openSmartImportModal } from '../../core/staging-modal-ui.js';

export function renderGrade2OnboardingHtml(cls) {
  if (!cls.isSampleSeed) return '';
  return `
    <section class="zaui-card" style="background:linear-gradient(135deg,#fff1f2 0%,#eff6ff 100%);border:1.5px solid #93c5fd;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <div>
          <div style="font-weight:800;font-size:16px;color:#1e3a8a;">🌸 Chào Cô Giáo Khối ${cls.grade || 2} — Dùng Thử Nhanh 10 Giây (Tương Thích eNetViet & CSDL)</div>
          <div style="font-size:13px;color:#334155;margin-top:2px;">Cô điền tên mình hoặc bấm nạp thử file mẫu CSDL Hà Nội (có sẵn Bảng Nháp 3 Màu để cô duyệt & sửa trước khi lưu):</div>
        </div>
        <button type="button" class="zaui-btn zaui-btn-sm" id="ob-dismiss-btn" style="min-height:28px;padding:2px 9px;font-size:12px;">Ẩn khung này</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <input id="ob-cls-inp" class="zaui-input" style="width:125px;min-height:38px;background:#fff;font-weight:700;" value="${escHtml(cls.className)}" placeholder="Lớp 2A..." />
        <input id="ob-tch-inp" class="zaui-input" style="width:215px;min-height:38px;background:#fff;font-weight:700;" value="${escHtml(cls.teacherName)}" placeholder="Cô Linh..." />
        <button type="button" class="zaui-btn zaui-btn-sm" id="ob-save-quick" style="min-height:38px;background:#fff;">✓ Lưu tên Cô & Lớp</button>
        <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="ob-open-import" style="min-height:38px;">📥 Nạp Excel / Word / PDF / Ảnh</button>
        <button type="button" class="zaui-btn zaui-btn-sm" id="ob-try-csdl" style="min-height:38px;background:#fef3c7;border-color:#f59e0b;color:#92400e;">✨ Duyệt thử File Mẫu CSDL Lớp 2</button>
      </div>
    </section>`;
}

export function bindGrade2OnboardingEvents(container, render, showToast) {
  container.querySelector('#ob-dismiss-btn')?.addEventListener('click', () => {
    mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).isSampleSeed = false; });
    render();
  });
  container.querySelector('#ob-save-quick')?.addEventListener('click', () => {
    const cn = container.querySelector('#ob-cls-inp')?.value.trim();
    const tn = container.querySelector('#ob-tch-inp')?.value.trim();
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      if (cn) c.className = cn;
      if (tn) c.teacherName = tn;
      c.isSampleSeed = false;
    });
    render();
    showToast('Đã cập nhật tên Lớp & Cô giáo lên toàn bộ phôi phiếu Chibi!');
  });
  container.querySelector('#ob-open-import')?.addEventListener('click', () => {
    openSmartImportModal({ onCommitted: render, showToast });
  });
  container.querySelector('#ob-try-csdl')?.addEventListener('click', () => {
    openSmartImportModal({
      initialParsed: parseDelimitedTextGrid(CSDL_GRADE2_DEMO_TSV),
      onCommitted: render,
      showToast,
    });
  });
}
