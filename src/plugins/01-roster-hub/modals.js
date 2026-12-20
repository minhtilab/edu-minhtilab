// Student Profile Modal v7.4.0 (Per-Student isSample Flag, Work-Photo & Orphaned Ref Cleanup, Praise Card & Star/Gift Shortcuts)
import { pickDefaultStudentComment } from '../../core/comment-composer.js';
import { normalizeExcelDob, normalizeVnPhone, sanitizeStudentV5Fields } from '../../core/grade2-tt27.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, mutateRoster } from '../../core/roster-db.js';
import { deleteWorkPhotoById } from '../../core/roster-photo-idb.js';
import { rsSanitizeSeparatePairs } from '../../core/roster-sanitize.js';
import { escHtml, normNfc, wireDialogModal } from '../../core/safe-dom.js';
import { CUBBY_AVATARS } from '../../core/seed-data.js';
import { openSmartImportModal } from '../../core/staging-modal-ui.js';

export function openBulkPasteModal(onDone, showToast) {
  openSmartImportModal({ onCommitted: onDone, showToast });
}

export function openStudentEditModal(studentId, onDone, showToast, extraActions = {}) {
  const cls = getActiveClass();
  const existingIdx = cls.students.findIndex((s) => s.id === studentId);
  const existing = existingIdx >= 0 ? cls.students[existingIdx] : null;
  const isNew = !existing;
  const init = existing || {
    name: '', nickname: '', avatar: CUBBY_AVATARS[cls.students.length % CUBBY_AVATARS.length],
    moetId: '', parentPhone: '', dob: '', gender: 'Nữ', groupNo: 1, stars: 0, starReasons: [], parentZalo: '', privateNote: '',
  };
  const recentReasons = Array.isArray(init.starReasons) && init.starReasons.length ? init.starReasons.slice(0, 4).join(' • ') : '';

  const wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  wrap.innerHTML = `
    <div class="edu-modal-box">
      <div class="zaui-card-title">
        <span>${isNew ? 'Thêm Học Sinh Mới' : 'Hồ Sơ Học Sinh (Khớp eNetViet & CSDL)'}</span>
        <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" data-close-modal="1" aria-label="Đóng hồ sơ học sinh">${svgIcon('close', 16)}</button>
      </div>
      ${!isNew && (extraActions.onOpenStarStudio || extraActions.onOpenSlip) ? `<div class="u-flex-wrap u-mb-12">
        ${extraActions.onOpenStarStudio ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-amber" id="st-open-star-btn">${svgIcon('gift', 14)} Khen lý do / Đổi quà</button>` : ''}
        ${extraActions.onOpenSlip ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-soft" id="st-open-slip-btn">${svgIcon('award', 14)} Mở phiếu khen</button>` : ''}
      </div>` : ''}
      ${recentReasons ? `<div class="edu-st-meta u-mb-12">Lý do khen gần đây: <b>${escHtml(recentReasons)}</b></div>` : ''}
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

  wrap.querySelector('#st-open-slip-btn')?.addEventListener('click', () => { close(); extraActions.onOpenSlip?.(existingIdx); });
  wrap.querySelector('#st-open-star-btn')?.addEventListener('click', () => { close(); extraActions.onOpenStarStudio?.(studentId); });

  if (!isNew) {
    wrap.querySelector('#st-delete-btn').addEventListener('click', () => {
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        if (!c) return;
        c.students = c.students.filter((s) => s.id !== studentId);
        for (const mapObj of [c.attendance, c.absentOverrides]) {
          if (!mapObj || typeof mapObj !== 'object') continue;
          for (const ym of Object.keys(mapObj)) if (mapObj[ym] && Object.hasOwn(mapObj[ym], studentId)) delete mapObj[ym][studentId];
        }
        c.calledIds = (c.calledIds || []).filter((id) => id !== studentId);
        c.separatePairs = rsSanitizeSeparatePairs(c.separatePairs, new Set(c.students.map((s) => s.id)));
        if (c.students.length && !c.students.some((s) => s.isSample)) c.isSampleSeed = false;
      }, { undoLabel: `Đã xóa học sinh "${init.name}"` });
      deleteWorkPhotoById(cls.id, studentId).catch(() => {}); // AFTER the snapshot: trashed in this undo epoch, restored by "Hoàn tác"
      close(); onDone();
    });
  }

  wrap.querySelector('#st-save-btn').addEventListener('click', () => {
    const nameEl = wrap.querySelector('#st-edit-name'), name = normNfc(nameEl.value.trim()).slice(0, 120);
    if (!name) {
      nameEl.setAttribute('aria-invalid', 'true');
      nameEl.focus();
      showToast?.('Cô vui lòng nhập Họ và tên học sinh nhé!');
      return;
    }
    const patch = {
      isSample: false,
      name,
      nickname: normNfc(wrap.querySelector('#st-edit-nick').value.trim()).slice(0, 80),
      avatar: normNfc(wrap.querySelector('#st-edit-av').value).slice(0, 16),
      dob: normalizeExcelDob(wrap.querySelector('#st-edit-dob').value.trim()),
      gender: normNfc(wrap.querySelector('#st-edit-gender').value).slice(0, 16),
      groupNo: Math.min(4, Math.max(1, Number(wrap.querySelector('#st-edit-group').value) || 1)),
      stars: Math.min(999, Math.max(0, Math.round(Number(wrap.querySelector('#st-edit-stars').value) || 0))),
      moetId: normNfc(wrap.querySelector('#st-edit-moet').value.trim()),
      parentPhone: normalizeVnPhone(wrap.querySelector('#st-edit-phone').value.trim()),
      parentZalo: normNfc(wrap.querySelector('#st-edit-zalo').value.trim()).slice(0, 120),
      privateNote: normNfc(wrap.querySelector('#st-edit-note').value.trim()).slice(0, 600),
    };
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      if (isNew) {
        c.students.push({
          id: `s_${Date.now()}`, ...patch, starReasons: [], levelCode: 'T', math: '9', viet: '9', eng: '',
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
        if (target) Object.assign(target, patch, sanitizeStudentV5Fields({ ...target, ...patch }));
      }
      if (!c.students.some((s) => s.isSample)) c.isSampleSeed = false;
    });
    close(); onDone();
  });
  document.body.appendChild(wrap);
}
