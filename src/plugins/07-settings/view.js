// Dedicated Homeroom Settings v6.5 (School/Class/Grade-2 Profile, Desktop Chrome Built-in AI Activation, Isolated Backup & Opt-In OCR)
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
              <span>1. Trường, Khối Lớp & Cô Chủ Nhiệm</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="zaui-btn zaui-btn-sm" id="dup-class-btn">Nhân bản</button>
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
                    ${[1, 2, 3, 4, 5].map((g) => `<button type="button" class="zaui-seg-pill ${curGrade === g ? 'is-active' : ''}" data-grade="${g}">Khối ${g}${g === 2 ? ' ★' : ''}</button>`).join('')}
                  </div>
                </div>` : ''}

              <label class="zaui-field"><span class="zaui-label">Tên Trường</span>
                <input id="inp-school" class="zaui-input" value="${escHtml(cls.schoolName)}" />
              </label>
              <div style="display:grid;grid-template-columns:1fr 1.3fr;gap:10px;">
                <label class="zaui-field"><span class="zaui-label">Tên Lớp</span>
                  <input id="inp-class" class="zaui-input" value="${escHtml(cls.className)}" />
                </label>
                <label class="zaui-field"><span class="zaui-label">Tên Cô giáo (in trên sổ & chân phiếu)</span>
                  <input id="inp-teacher" class="zaui-input" value="${escHtml(cls.teacherName)}" />
                </label>
              </div>
              ${state.classes.length > 1 ? `<div style="padding-top:4px;"><button type="button" class="zaui-btn zaui-btn-sm" id="del-class-btn" style="color:var(--danger-red);border-color:#fecaca;background:var(--danger-soft);">${svgIcon('trash', 14)} Xóa lớp "${escHtml(cls.className)}" (có Hoàn tác)</button></div>` : ''}
            </div>
          </section>

          <section class="zaui-card">
            <div class="zaui-card-title"><span>2. Sao Lưu Sổ Lớp, AI Chrome Máy Tính (0đ) & Quyền Riêng Tư Đọc Ảnh</span></div>
            <p style="margin:0 0 12px;font-size:13.5px;color:var(--ink-muted);">Gói <b>So_Lop_*.json</b> chỉ chứa lớp chính khóa (tách rời 100% khỏi Lớp Học Thêm & tài khoản VietQR) để cô chuyển máy qua <b>Cloud của tôi</b> trên Zalo an toàn:</p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
              <button type="button" class="zaui-btn zaui-btn-primary" id="export-backup-btn">${svgIcon('share', 15)} Gửi / Tải gói Sổ Lớp</button>
              <label class="zaui-btn" style="cursor:pointer;">${svgIcon('upload', 15)} Mở gói Sổ Lớp từ máy khác<input type="file" id="import-backup-inp" accept=".json" style="display:none;" /></label>
            </div>
            <div style="padding:11px 12px;background:#eff6ff;border:1.5px solid #bfdbfe;border-radius:10px;margin-bottom:10px;font-size:12.5px;color:#1e3a8a;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                <b>💻 AI Miễn Phí Có Sẵn Trong Chrome (Chỉ dùng trên Máy Tính PC/Laptop • 0đ)</b>
                <span style="font-size:11px;font-weight:700;background:#dbeafe;color:#1d4ed8;padding:2px 8px;border-radius:999px;">0% gửi dữ liệu lên mạng</span>
              </div>
              <div id="ca-status-text" style="color:#334155;line-height:1.45;margin-bottom:8px;">⏳ Đang kiểm tra AI cục bộ trên trình duyệt của cô...</div>
              <progress id="ca-dl-prog" max="100" value="0" style="display:none;width:100%;height:8px;margin-bottom:8px;"></progress>
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
                <button type="button" class="zaui-btn zaui-btn-sm" id="btn-warmup-chrome-ai" style="background:#ffffff;border-color:#60a5fa;color:#1d4ed8;">⚡ Kích hoạt / Kiểm tra AI Chrome Máy Tính</button>
                <span style="font-size:11.5px;color:#475569;">Chạy trên Chrome Máy Tính (Windows / macOS / Linux); không chạy trên Điện thoại, iPad hay Zalo.</span>
              </div>
            </div>
            <label style="display:flex;align-items:flex-start;gap:8px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:12.5px;color:#334155;cursor:pointer;">
              <input type="checkbox" id="opt-cloud-ocr-chk" style="margin-top:2px;" ${cloudOcrOn ? 'checked' : ''} />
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
