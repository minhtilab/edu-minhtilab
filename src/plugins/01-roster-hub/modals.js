// Student Profile Modal v7.1.9 (Level-Aware Preschool/Primary Default Comment, Escape/Focus Dialog & Validation)
import { pickDefaultStudentComment } from '../../core/comment-composer.js';
import { normalizeExcelDob, normalizeVnPhone, sanitizeStudentV5Fields } from '../../core/grade2-tt27.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, mutateRoster } from '../../core/roster-db.js';
import { escHtml, wireDialogModal } from '../../core/safe-dom.js';
import { CUBBY_AVATARS } from '../../core/seed-data.js';
import { openSmartImportModal } from '../../core/staging-modal-ui.js';

export function openBulkPasteModal(onDone, showToast) {
  openSmartImportModal({ onCommitted: onDone, showToast });
}

export function openStudentEditModal(studentId, onDone, showToast) {
  const cls = getActiveClass();
  const existing = cls.students.find((s) => s.id === studentId);
  const isNew = !existing;
  const init = existing || {
    name: '', nickname: '', avatar: CUBBY_AVATARS[cls.students.length % CUBBY_AVATARS.length],
    moetId: '', parentPhone: '', dob: '', gender: 'Nữ', groupNo: 1, stars: 0, parentZalo: '', privateNote: '',
  };

  const wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  wrap.innerHTML = `
    <div class="edu-modal-box">
      <h2 class="zaui-card-title">${isNew ? 'Thêm Học Sinh Mới' : 'Hồ Sơ Học Sinh (Khớp eNetViet & CSDL)'}</h2>
      <div class="zaui-form-stack">
        <div class="u-grid-3">
          <label class="zaui-field"><span class="zaui-label">Họ và tên học sinh *</span>
            <input id="st-edit-name" class="zaui-input" autocomplete="off" value="${escHtml(init.name)}" placeholder="Nguyễn Minh Anh…" />
          </label>
          <label class="zaui-field"><span class="zaui-label">Tên ở nhà</span>
            <input id="st-edit-nick" class="zaui-input" autocomplete="off" value="${escHtml(init.nickname || '')}" placeholder="Bống…" />
          </label>
          <label class="zaui-field"><span class="zaui-label">Ký hiệu</span>
            <select id="st-edit-av" class="zaui-select">
              ${CUBBY_AVATARS.map((a) => `<option value="${a}" ${init.avatar === a ? 'selected' : ''}>${a}</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="u-grid-4">
          <label class="zaui-field"><span class="zaui-label">Ngày sinh</span>
            <input id="st-edit-dob" class="zaui-input u-tabular" autocomplete="off" value="${escHtml(init.dob || '')}" placeholder="15/12/2019" />
          </label>
          <label class="zaui-field"><span class="zaui-label">Giới tính</span>
            <select id="st-edit-gender" class="zaui-select">
              <option value="Nữ" ${init.gender === 'Nữ' ? 'selected' : ''}>Nữ</option>
              <option value="Nam" ${init.gender === 'Nam' ? 'selected' : ''}>Nam</option>
            </select>
          </label>
          <label class="zaui-field"><span class="zaui-label">Tổ</span>
            <select id="st-edit-group" class="zaui-select">
              ${[1, 2, 3, 4].map((g) => `<option value="${g}" ${(init.groupNo || 1) === g ? 'selected' : ''}>Tổ ${g}</option>`).join('')}
            </select>
          </label>
          <label class="zaui-field"><span class="zaui-label">${cls.level === 'mamnon' ? 'Hoa Bé Ngoan' : 'Sao thi đua'}</span>
            <input type="number" min="0" id="st-edit-stars" class="zaui-input u-tabular" value="${init.stars || 0}" />
          </label>
        </div>
        <div class="u-grid-2">
          <label class="zaui-field"><span class="zaui-label">Mã định danh Bộ GD&ĐT (CSDL)</span>
            <input id="st-edit-moet" class="zaui-input u-tabular" inputmode="numeric" autocomplete="off" value="${escHtml(init.moetId || '')}" placeholder="012019001581…" />
          </label>
          <label class="zaui-field"><span class="zaui-label">SĐT nhận tin eNetViet</span>
            <input id="st-edit-phone" class="zaui-input u-tabular" type="tel" inputmode="tel" autocomplete="off" value="${escHtml(init.parentPhone || '')}" placeholder="0912345678…" />
          </label>
        </div>
        <label class="zaui-field"><span class="zaui-label">Tên gợi nhớ Zalo Phụ huynh</span>
          <input id="st-edit-zalo" class="zaui-input" autocomplete="off" value="${escHtml(init.parentZalo || '')}" placeholder="Mẹ Bắp / Anh Tuấn (Bố Bách)…" />
        </label>
        <label class="zaui-field edu-callout edu-callout-amber">
          <span class="zaui-label">${svgIcon('lock', 14)} Ghi chú riêng của cô (Không bao giờ hiện lên phiếu phụ huynh & Excel)</span>
          <input id="st-edit-note" class="zaui-input" autocomplete="off" value="${escHtml(init.privateNote || '')}" placeholder="Dị ứng thực phẩm, thị lực, tâm lý, chỗ ngồi…" />
        </label>
      </div>
      <div class="u-flex-between u-mt-12">
        <div>${!isNew ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-danger" id="st-delete-btn">${svgIcon('trash', 14)} Xóa khỏi lớp</button>` : ''}</div>
        <div class="u-flex-wrap">
          <button type="button" class="zaui-btn" data-close-modal="1">Đóng</button>
          <button type="button" class="zaui-btn zaui-btn-primary" id="st-save-btn">Lưu thông tin</button>
        </div>
      </div>
    </div>`;
  const close = wireDialogModal(wrap);
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close-modal]')) close(); });

  if (!isNew) {
    wrap.querySelector('#st-delete-btn').addEventListener('click', () => {
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        if (c) c.students = c.students.filter((s) => s.id !== studentId);
      }, { undoLabel: `Đã xóa học sinh "${init.name}"` });
      close(); onDone();
    });
  }

  wrap.querySelector('#st-save-btn').addEventListener('click', () => {
    const nameEl = wrap.querySelector('#st-edit-name'), name = nameEl.value.trim();
    if (!name) {
      nameEl.setAttribute('aria-invalid', 'true');
      nameEl.focus();
      showToast?.('Cô vui lòng nhập Họ và tên học sinh nhé!');
      return;
    }
    const patch = {
      name,
      nickname: wrap.querySelector('#st-edit-nick').value.trim(),
      avatar: wrap.querySelector('#st-edit-av').value,
      dob: normalizeExcelDob(wrap.querySelector('#st-edit-dob').value.trim()),
      gender: wrap.querySelector('#st-edit-gender').value,
      groupNo: Number(wrap.querySelector('#st-edit-group').value) || 1,
      stars: Math.max(0, Math.round(Number(wrap.querySelector('#st-edit-stars').value) || 0)),
      moetId: wrap.querySelector('#st-edit-moet').value.trim(),
      parentPhone: normalizeVnPhone(wrap.querySelector('#st-edit-phone').value.trim()),
      parentZalo: wrap.querySelector('#st-edit-zalo').value.trim(),
      privateNote: wrap.querySelector('#st-edit-note').value.trim(),
    };
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      if (isNew) {
        c.students.push({
          id: `s_${Date.now()}`, ...patch, levelCode: 'T', math: '9', viet: '9', eng: '',
          competency: 'Tự giác học tập, lễ phép và hòa đồng cùng bạn',
          comment: pickDefaultStudentComment(c.level, 'T', c.students.length),
          mnEat: 'Ăn hết suất, ngon miệng', mnSleep: 'Ngủ trưa sâu giấc', mnHygiene: 'Vệ sinh ngoan, vui vẻ', mnStar: true,
          medName: '', medDose: '', medTime: '10h30 (Sau ăn)',
          medFollowUp: 'Bé uống thuốc ngoan, không nôn trớ, theo dõi sau uống ổn định',
          medNote: 'Cô đã cho con uống đúng liều phụ huynh gửi, chiều bố mẹ theo dõi thêm giúp cô nhé!',
          absentDays: 0, weightKg: '', heightCm: '', ...sanitizeStudentV5Fields(patch),
        });
      } else {
        const target = c.students.find((x) => x.id === studentId);
        if (target) Object.assign(target, patch);
      }
    });
    close(); onDone();
  });
  document.body.appendChild(wrap);
}
