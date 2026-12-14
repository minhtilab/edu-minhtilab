// Dedicated Homeroom Settings (School/Class/Level Profile, Zalo Backup, Feedback & Q&A — 0% Tuition/Bank Inputs)
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, getRosterState } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { bindSettingsEvents } from './actions.js';
import { bindFeedbackBoxEvents, renderFeedbackBoxHtml } from './feedback-box.js';

export function mount(container, { showToast }) {
  function render() {
    const state = getRosterState();
    const cls = getActiveClass();

    container.innerHTML = `
      <div class="bw-workspace-split" data-webmcp-tool="configure_homeroom_profile_and_backup">
        <div>
          <section class="zaui-card">
            <div class="zaui-card-title">
              <span>1. Trường, Lớp Chính & Cô Chủ Nhiệm</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="zaui-btn zaui-btn-sm" id="dup-class-btn" title="Nhân bản cấu hình lớp">Nhân bản</button>
                <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="add-class-btn">${svgIcon('plus', 14)} Thêm lớp</button>
              </div>
            </div>
            <div class="zaui-form-stack">
              <label class="zaui-field">
                <span class="zaui-label">Đang chọn lớp trên trường (${state.classes.length} lớp trên máy)</span>
                <select id="switch-class-sel" class="zaui-select">
                  ${state.classes
                    .map((c) => `<option value="${escHtml(c.id)}" ${c.id === cls.id ? 'selected' : ''}>${escHtml(c.className)} — ${escHtml(c.schoolName)} (${c.students.length} bé)</option>`)
                    .join('')}
                </select>
              </label>

              <div class="zaui-field">
                <span class="zaui-label">Cấp học chính khóa (tự động đổi mẫu phiếu khen & sổ theo dõi)</span>
                <div class="zaui-seg-row">
                  ${[
                    ['tieuhoc', 'Cấp Tiểu Học (Thông tư 27)'],
                    ['mamnon', 'Cấp Mầm Non (Bé Ngoan & WHO)'],
                  ]
                    .map(([code, lbl]) => `<button type="button" class="zaui-seg-pill ${cls.level === code ? 'is-active' : ''}" data-level="${code}">${lbl}</button>`)
                    .join('')}
                </div>
              </div>

              <label class="zaui-field">
                <span class="zaui-label">Tên Trường</span>
                <input id="inp-school" class="zaui-input" value="${escHtml(cls.schoolName)}" />
              </label>
              <div style="display:grid;grid-template-columns:1fr 1.3fr;gap:10px;">
                <label class="zaui-field">
                  <span class="zaui-label">Tên Lớp</span>
                  <input id="inp-class" class="zaui-input" value="${escHtml(cls.className)}" />
                </label>
                <label class="zaui-field">
                  <span class="zaui-label">Tên Cô giáo (ký chân phiếu)</span>
                  <input id="inp-teacher" class="zaui-input" value="${escHtml(cls.teacherName)}" />
                </label>
              </div>
              ${
                state.classes.length > 1
                  ? `<div style="padding-top:4px;">
                       <button type="button" class="zaui-btn zaui-btn-sm" id="del-class-btn" style="color:var(--danger-red);border-color:#fecaca;background:var(--danger-soft);">
                         ${svgIcon('trash', 14)} Xóa lớp "${escHtml(cls.className)}" (có Hoàn tác)
                       </button>
                     </div>`
                  : ''
              }
            </div>
          </section>

          <section class="zaui-card">
            <div class="zaui-card-title"><span>2. Gửi Sao Lưu Sổ Lớp Qua Zalo (Cloud của tôi)</span></div>
            <p style="margin:0 0 12px;font-size:13.5px;color:var(--ink-muted);">
              Bấm gửi thẳng gói sao lưu vào <b>Cloud của tôi</b> trên Zalo để chuyển danh sách sang điện thoại hoặc máy tính khác:
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button type="button" class="zaui-btn zaui-btn-primary" id="export-backup-btn">${svgIcon('share', 15)} Gửi / Tải gói Sổ Lớp</button>
              <label class="zaui-btn" style="cursor:pointer;">
                ${svgIcon('upload', 15)} Mở gói Sổ Lớp từ máy khác
                <input type="file" id="import-backup-inp" accept=".json" style="display:none;" />
              </label>
            </div>
          </section>
        </div>

        <div>
          ${renderFeedbackBoxHtml()}

          <section class="zaui-card">
            <div class="zaui-card-title">
              <span>4. Hỏi đáp & Cam kết bảo mật tại máy</span>
              <span style="font-size:12px;color:var(--teal-save);font-weight:700;">0% Tải lên Server</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;font-size:13.5px;color:#334155;line-height:1.5;">
              <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
                <b>• Dữ liệu học sinh lưu ở đâu?</b><br/>
                100% danh sách học sinh, điểm số và ghi chú riêng (🔒) chỉ nằm trong bộ nhớ trình duyệt trên máy của cô, tắt mạng vẫn dùng bình thường.
              </div>
              <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
                <b>• Nhóm dạy thêm ngoài giờ nằm ở đâu?</b><br/>
                Được tách riêng hoàn toàn ở mục <b>Lớp Học Thêm</b> trên thanh bên trái để không bao giờ lẫn với hồ sơ lớp chính khóa trên trường.
              </div>
            </div>
          </section>
        </div>
      </div>`;

    bindSettingsEvents(container, render, showToast);
    bindFeedbackBoxEvents(container, showToast);
  }

  render();
}
