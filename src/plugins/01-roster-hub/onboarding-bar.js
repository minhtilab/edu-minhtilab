// Calm Single-Row First-Time Welcome Strip v7.0 (Low Cognitive Load, <=3 Decisions, Zero Nested Clutter)
import { CSDL_GRADE2_DEMO_TSV } from '../../core/grade2-tt27.js';
import { svgIcon } from '../../core/icons.js';
import { mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { parseDelimitedTextGrid } from '../../core/sheet-parser.js';
import { openSmartImportModal } from '../../core/staging-modal-ui.js';

export function renderGrade2OnboardingHtml(cls) {
  if (!cls.isSampleSeed) return '';
  return `
    <section class="edu-onboard-strip" aria-label="Hướng dẫn dùng thử nhanh">
      <div class="u-grow">
        <div class="edu-st-name">Đang mở sổ mẫu ${escHtml(cls.className)} (Khối ${cls.grade || 2}) để cô trải nghiệm nhanh</div>
        <div class="edu-st-meta">Cô có thể nạp danh sách Excel / Word / PDF / Ảnh thật của lớp mình hoặc bấm xem thử Bảng Nháp 3 Màu chuẩn CSDL Hà Nội.</div>
      </div>
      <div class="u-flex-wrap">
        <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="ob-open-import">${svgIcon('upload', 15)} Nạp danh sách lớp cô</button>
        <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber" id="ob-try-csdl">${svgIcon('sparkles', 15)} Xem thử mẫu CSDL</button>
        <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" id="ob-dismiss-btn" aria-label="Ẩn thanh hướng dẫn dùng thử" title="Ẩn hướng dẫn">${svgIcon('close', 16)}</button>
      </div>
    </section>`;
}

export function bindGrade2OnboardingEvents(container, render, showToast) {
  container.querySelector('#ob-dismiss-btn')?.addEventListener('click', () => {
    mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).isSampleSeed = false; });
    render();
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
