// Calm Single-Row First-Time Welcome Strip v7.2.0 (Accurate Sample vs Manual Student Count + 1-Tap Clean Real Import)
import { CSDL_GRADE2_DEMO_TSV } from '../../core/grade2-tt27.js';
import { svgIcon } from '../../core/icons.js';
import { mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { parseDelimitedTextGrid } from '../../core/sheet-parser.js';
import { openSmartImportModal } from '../../core/staging-modal-ui.js';

export function renderGrade2OnboardingHtml(cls) {
  if (!cls.isSampleSeed) return '';
  const sampleCnt = cls.students.filter((s) => s.isSample !== false).length;
  if (!sampleCnt) return '';
  const manualCnt = cls.students.length - sampleCnt;
  return `
    <section class="edu-onboard-strip" aria-label="Hướng dẫn dùng thử nhanh">
      <div class="u-grow">
        <div class="edu-st-name">Đang mở sổ mẫu ${escHtml(cls.className)} (${sampleCnt} bé mẫu • 4 Tổ • Khối ${cls.grade || 2}) để cô trải nghiệm nhanh</div>
        <div class="edu-st-meta">Khi cô nạp Excel / Word / PDF / Ảnh thật của lớp mình, ${sampleCnt} bé mẫu sẽ tự động thay sạch trong 1 chạm${manualCnt > 0 ? ` (giữ nguyên ${manualCnt} bé cô đã nhập tay)` : ''}.</div>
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
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      c.isSampleSeed = false;
      c.students.forEach((s) => { s.isSample = false; });
    });
    render();
  });
  container.querySelector('#ob-open-import')?.addEventListener('click', () => {
    openSmartImportModal({ isDemoCsdl: false, onCommitted: render, showToast });
  });
  container.querySelector('#ob-try-csdl')?.addEventListener('click', () => {
    openSmartImportModal({
      initialParsed: parseDelimitedTextGrid(CSDL_GRADE2_DEMO_TSV),
      isDemoCsdl: true,
      onCommitted: render,
      showToast,
    });
  });
}
