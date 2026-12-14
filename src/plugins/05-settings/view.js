// Dedicated Semester Settings, Full Class CRUD, 26 Napas Banks, Zalo Backup & Feedback Box
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, getRosterState } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { VIET_BANKS } from '../../core/seed-data.js';
import { bindSettingsEvents } from './actions.js';
import { bindFeedbackBoxEvents, renderFeedbackBoxHtml } from './feedback-box.js';

export function mount(container, { showToast }) {
  function render() {
    const state = getRosterState();
    const cls = getActiveClass();
    const safeBase = Number.isFinite(Number(cls.baseTuition)) ? Math.max(0, Number(cls.baseTuition)) : 1200000;
    const safeMeal = Number.isFinite(Number(cls.mealPerDay)) ? Math.max(0, Number(cls.mealPerDay)) : 35000;
    const safeDays = Number.isFinite(Number(cls.mealDays)) ? Math.max(0, Number(cls.mealDays)) : 22;
    const safeSessRate = Number.isFinite(Number(cls.sessionRate)) ? Math.max(0, Number(cls.sessionRate)) : 120000;
    const safeTotSess = Number.isFinite(Number(cls.totalSessions)) ? Math.max(0, Number(cls.totalSessions)) : 8;

    container.innerHTML = `
      <div class="bw-workspace-split" data-webmcp-tool="configure_classroom_vietqr_and_backup">
        <div>
          <section class="zaui-card">
            <div class="zaui-card-title">
              <span>1. Trường, Lớp & Cô chủ nhiệm</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="zaui-btn zaui-btn-sm" id="dup-class-btn" title="Nhân bản cấu hình cho ca dạy mới">Nhân bản</button>
                <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="add-class-btn">${svgIcon('plus', 14)} Thêm lớp</button>
              </div>
            </div>
            <div class="zaui-form-stack">
              <label class="zaui-field">
                <span class="zaui-label">Đang chọn lớp (${state.classes.length} lớp trên máy)</span>
                <select id="switch-class-sel" class="zaui-select">
                  ${state.classes
                    .map((c) => `<option value="${escHtml(c.id)}" ${c.id === cls.id ? 'selected' : ''}>${escHtml(c.className)} — ${escHtml(c.schoolName)} (${c.students.length} bé)</option>`)
                    .join('')}
                </select>
              </label>

              <div class="zaui-field">
                <span class="zaui-label">Cấp học (tự động đổi đúng mẫu phiếu & công thức thu tiền)</span>
                <div class="zaui-seg-row">
                  ${[
                    ['tieuhoc', 'Cấp Tiểu Học'],
                    ['mamnon', 'Cấp Mầm Non'],
                    ['daythem', 'Lớp Dạy Thêm'],
                  ]
                    .map(([code, lbl]) => `<button type="button" class="zaui-seg-pill ${cls.level === code ? 'is-active' : ''}" data-level="${code}">${lbl}</button>`)
                    .join('')}
                </div>
              </div>

              <label class="zaui-field">
                <span class="zaui-label">Tên Trường / Cơ sở</span>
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
            <div class="zaui-card-title"><span>3. Gửi Sao Lưu Sổ Lớp Qua Zalo (Cloud của tôi)</span></div>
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
          <section class="zaui-card">
            <div class="zaui-card-title">
              <span>2. Định mức Học phí & Ngân hàng VietQR (${VIET_BANKS.length} NH)</span>
              <span style="font-size:12px;color:var(--teal-save);font-weight:700;">Quét thật Napas247</span>
            </div>
            <div class="zaui-form-stack">
              ${
                cls.level === 'daythem'
                  ? `<div style="display:grid;grid-template-columns:1.2fr 1fr;gap:10px;">
                       <label class="zaui-field"><span class="zaui-label">Học phí / buổi (đ)</span>
                         <input type="number" min="0" id="fee-session" class="zaui-input" value="${safeSessRate}" />
                       </label>
                       <label class="zaui-field"><span class="zaui-label">Số buổi mặc định / đợt</span>
                         <input type="number" min="0" id="fee-tot-sess" class="zaui-input" value="${safeTotSess}" />
                       </label>
                     </div>`
                  : `<div style="display:grid;grid-template-columns:1.2fr 1fr 0.8fr;gap:8px;">
                       <label class="zaui-field"><span class="zaui-label">Học phí / tháng (đ)</span>
                         <input type="number" min="0" id="fee-base" class="zaui-input" value="${safeBase}" />
                       </label>
                       <label class="zaui-field"><span class="zaui-label">Ăn / buổi (đ)</span>
                         <input type="number" min="0" id="fee-meal" class="zaui-input" value="${safeMeal}" />
                       </label>
                       <label class="zaui-field"><span class="zaui-label">Số buổi</span>
                         <input type="number" min="0" id="fee-days" class="zaui-input" value="${safeDays}" />
                       </label>
                     </div>`
              }
              <label class="zaui-field">
                <span class="zaui-label">Ngân hàng nhận học phí / bán trú</span>
                <select id="inp-bank-code" class="zaui-select">
                  ${VIET_BANKS.map((b) => `<option value="${escHtml(b.code)}" ${cls.bankCode === b.code ? 'selected' : ''}>${escHtml(b.name)} (${escHtml(b.code)} - ${b.bin})</option>`).join('')}
                </select>
              </label>
              <div style="display:grid;grid-template-columns:1fr 1.15fr;gap:10px;">
                <label class="zaui-field"><span class="zaui-label">Số tài khoản</span>
                  <input id="inp-bank-acc" class="zaui-input" value="${escHtml(cls.bankAccount || '')}" placeholder="0123456789" />
                </label>
                <label class="zaui-field"><span class="zaui-label">Chủ tài khoản (không dấu)</span>
                  <input id="inp-bank-owner" class="zaui-input" value="${escHtml(cls.bankOwner || '')}" placeholder="NGUYEN THU HUONG" />
                </label>
              </div>
            </div>
          </section>

          ${renderFeedbackBoxHtml()}
        </div>
      </div>
    `;

    bindSettingsEvents(container, render, showToast);
    bindFeedbackBoxEvents(container, showToast);
  }

  render();
}
