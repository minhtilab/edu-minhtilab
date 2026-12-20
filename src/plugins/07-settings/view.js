// Dedicated Homeroom Settings v7.5.0 (Inline Icon Heading, Desktop Chrome Built-in AI Activation, Isolated Backup & Opt-In OCR)
import { isCloudOcrOptedIn } from '../../core/doc-media-ingest.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, getRosterState } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { bindSettingsEvents } from './actions.js';
import { bindFeedbackBoxEvents, renderFeedbackBoxHtml } from './feedback-box.js';
import { renderTechFaqSectionHtml } from './tech-faq.js';

export function mount(container, { showToast, routeParams = {} }) {
  function render() {
    const state = getRosterState(), cls = getActiveClass();
    const curGrade = cls.grade || 2, cloudOcrOn = isCloudOcrOptedIn();

    container.innerHTML = `
      <div class="bw-workspace-split" data-webmcp-tool="configure_homeroom_profile_and_backup">
        <div>
          <section class="zaui-card">
            <div class="zaui-card-title">
              <span>1. Trường, Lớp & Cô Chủ Nhiệm</span>
              <div class="u-flex-actions">
                <button type="button" class="zaui-btn zaui-btn-sm" id="dup-class-btn">${svgIcon('copy', 14)} Nhân bản</button>
                <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="add-class-btn">${svgIcon('plus', 14)} Thêm lớp</button>
              </div>
            </div>
            <div class="zaui-form-stack">
              <label class="zaui-field">
                <span class="zaui-label">Đang chọn lớp trên trường (${state.classes.length} lớp trên máy)</span>
                <select id="switch-class-sel" class="zaui-select">
                  ${state.classes.map((c) => `<option value="${escHtml(c.id)}" ${c.id === cls.id ? 'selected' : ''}>${escHtml(c.className)} — ${escHtml(c.schoolName)} (${c.students.length} bé)</option>`).join('')}
                </select>
              </label>

              <div class="zaui-field">
                <span class="zaui-label">Cấp học chính khóa</span>
                <div class="zaui-seg-row">
                  ${[['tieuhoc', 'Cấp Tiểu Học (Thông tư 27)'], ['mamnon', 'Cấp Mầm Non (Bé Ngoan & WHO)']]
                    .map(([code, lbl]) => `<button type="button" class="zaui-seg-pill ${cls.level === code ? 'is-active' : ''}" data-level="${code}">${lbl}</button>`).join('')}
                </div>
              </div>

              ${cls.level === 'tieuhoc' ? `
                <div class="zaui-field">
                  <span class="zaui-label">Khối lớp (Khối 1–2 tự khóa chuẩn 2 môn điểm nguyên Toán – Tiếng Việt theo TT27)</span>
                  <div class="zaui-seg-row">
                    ${[1, 2, 3, 4, 5].map((g) => `<button type="button" class="zaui-seg-pill ${curGrade === g ? 'is-active' : ''}" data-grade="${g}">Khối ${g}${g === 2 ? ' • Chuẩn' : ''}</button>`).join('')}
                  </div>
                </div>` : ''}

              <label class="zaui-field"><span class="zaui-label">Tên Trường</span>
                <input id="inp-school" class="zaui-input" value="${escHtml(cls.schoolName)}" />
              </label>
              <div class="u-grid-ext-2">
                <label class="zaui-field"><span class="zaui-label">Tên Lớp</span>
                  <input id="inp-class" class="zaui-input" value="${escHtml(cls.className)}" />
                </label>
                <label class="zaui-field"><span class="zaui-label">Tên Cô giáo (in trên sổ & chân phiếu)</span>
                  <input id="inp-teacher" class="zaui-input" value="${escHtml(cls.teacherName)}" />
                </label>
              </div>
              ${state.classes.length > 1 ? `<div><button type="button" class="zaui-btn zaui-btn-sm zaui-btn-danger" id="del-class-btn">${svgIcon('trash', 14)} Xóa lớp "${escHtml(cls.className)}" (có Hoàn tác)</button></div>` : ''}
            </div>
          </section>

          <section class="zaui-card">
            <div class="zaui-card-title"><span>2. Sao Lưu Sổ Lớp, AI Chrome Máy Tính (0đ) & Quyền Riêng Tư Đọc Ảnh</span></div>
            <p class="u-text-muted u-mb-12">Gói <b>So_Lop_*.json</b> chỉ chứa lớp chính khóa (tách rời 100% khỏi Lớp Học Thêm & tài khoản VietQR) để cô chuyển máy qua <b>Cloud của tôi</b> trên Zalo an toàn:</p>
            <div class="u-flex-wrap u-mb-12">
              <button type="button" class="zaui-btn zaui-btn-primary" id="export-backup-btn">${svgIcon('share', 15)} Gửi / Tải gói Sổ Lớp</button>
              <label class="zaui-btn u-pointer">${svgIcon('upload', 15)} Mở gói Sổ Lớp từ máy khác<input type="file" id="import-backup-inp" accept=".json" class="u-hidden" /></label>
            </div>
            <div class="edu-callout edu-callout-amber u-mb-12" id="wipe-box">
              <div class="u-grow">
                <b>Máy dùng chung / máy trường?</b> Xóa vĩnh viễn toàn bộ sổ lớp, Lớp Học Thêm và ảnh bài làm của học sinh trên trình duyệt này (không hoàn tác được — cô tải gói Sổ Lớp ở trên trước nhé). Các file ZIP/PNG/JSON đã tải về nằm trong thư mục Tải xuống, cô tự xóa thêm.
                <label class="zaui-field u-mt-12"><span class="zaui-label">Gõ chữ XOA để xác nhận</span><input id="wipe-confirm-inp" class="zaui-input" autocomplete="off" placeholder="XOA" /></label>
                <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-danger u-mt-12" id="wipe-all-btn" disabled>${svgIcon('trash', 14)} Xóa toàn bộ dữ liệu trên máy này</button>
              </div>
            </div>
            <div class="edu-callout edu-callout-info u-mb-12">
              <div class="u-flex-between u-mb-8">
                <b class="edu-icon-heading">${svgIcon('laptop', 16)}<span>AI Miễn Phí Có Sẵn Trong Chrome (Chỉ dùng trên Máy Tính PC/Laptop • 0đ)</span></b>
                <span class="edu-stat-pill is-blue">0% gửi dữ liệu lên mạng</span>
              </div>
              <div id="ca-status-text" class="u-mb-8">Đang kiểm tra AI cục bộ trên trình duyệt của cô...</div>
              <progress id="ca-dl-prog" max="100" value="0" class="u-progress-bar u-hidden"></progress>
              <div class="u-flex-wrap">
                <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-soft" id="btn-warmup-chrome-ai">${svgIcon('sparkles', 14)} Kích hoạt / Kiểm tra AI Chrome Máy Tính</button>
                <span class="u-text-muted">Chạy trên Chrome Máy Tính (Windows / macOS / Linux); không chạy trên Điện thoại, iPad hay Zalo.</span>
              </div>
            </div>
            <label class="edu-check-row">
              <input type="checkbox" id="opt-cloud-ocr-chk" ${cloudOcrOn ? 'checked' : ''} />
              <span><b>Cho phép Cloud AI hỗ trợ đọc ảnh chụp chữ viết tay / PDF scan:</b> Mặc định <b>Tắt</b> (đọc 100% trên trình duyệt máy cô, 0 byte gửi đi). Khi bật, ảnh chỉ xử lý qua RAM để bóc chữ Tiếng Việt rồi xóa ngay, không lưu trữ.</span>
            </label>
          </section>
        </div>

        <div>${renderFeedbackBoxHtml()}</div>
        ${renderTechFaqSectionHtml()}
      </div>`;

    bindSettingsEvents(container, render, showToast);
    bindFeedbackBoxEvents(container, showToast);
    if (routeParams.focusFeedback) {
      setTimeout(() => container.querySelector('#edu-feedback-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
    }
  }

  render();
}
