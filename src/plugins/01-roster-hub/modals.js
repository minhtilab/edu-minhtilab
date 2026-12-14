// Clean ZaUI Modals for Bulk School Roster Paste & Student Profile (Group, Stars & Sealed Private Note)
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, mutateRoster, parseBulkStudentLines } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { pickNonDuplicateComment } from '../../core/seed-data.js';

export function openBulkPasteModal(onDone, showToast) {
  const wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  wrap.innerHTML = `
    <div class="edu-modal-box">
      <h3 class="zaui-card-title">Dán Danh Sách Lớp Từ vnEdu / SMAS / Zalo</h3>
      <p style="margin:0 0 10px;font-size:13.5px;color:var(--ink-muted);">
        Mỗi học sinh 1 dòng (Họ tên, hoặc copy thẳng bảng Excel: <b>Họ tên | Ngày sinh | Giới tính | Tên Zalo PH</b>):
      </p>
      <textarea id="bulk-paste-area" class="zaui-textarea" rows="7" placeholder="Nguyễn Minh Khôi | 12/05/2019 | Nam | Mẹ Minh Khôi&#10;Trần Bảo Ngọc | 24/08/2019 | Nữ | Chị Lan (Mẹ Ngọc)&#10;Lê Hoàng Bách"></textarea>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;justify-content:flex-end;">
        <button type="button" class="zaui-btn" data-close-modal="1">Đóng</button>
        <button type="button" class="zaui-btn" id="bulk-append-btn">Thêm nối tiếp</button>
        <button type="button" class="zaui-btn zaui-btn-primary" id="bulk-replace-btn">Thay danh sách lớp</button>
      </div>
    </div>`;
  const close = () => wrap.remove();
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close-modal]')) close(); });

  const applyList = (replaceAll) => {
    const list = parseBulkStudentLines(wrap.querySelector('#bulk-paste-area').value);
    if (!list.length) { showToast('Cô hãy dán ít nhất 1 tên học sinh nhé!'); return; }
    mutateRoster((st) => {
      const cls = st.classes.find((c) => c.id === st.activeClassId);
      if (cls) cls.students = replaceAll ? list : [...cls.students, ...list];
    }, { undoLabel: replaceAll ? `Đã thay danh sách (${list.length} học sinh)` : `Đã thêm ${list.length} học sinh` });
    close(); onDone();
  };
  wrap.querySelector('#bulk-append-btn').addEventListener('click', () => applyList(false));
  wrap.querySelector('#bulk-replace-btn').addEventListener('click', () => applyList(true));
  document.body.appendChild(wrap);
}

export function openStudentEditModal(studentId, onDone) {
  const cls = getActiveClass();
  const existing = cls.students.find((s) => s.id === studentId);
  const isNew = !existing;
  const init = existing || { name: '', dob: '', gender: 'Nữ', groupNo: 1, stars: 0, parentZalo: '', privateNote: '' };

  const wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  wrap.innerHTML = `
    <div class="edu-modal-box">
      <h3 class="zaui-card-title">${isNew ? 'Thêm Học Sinh Mới' : 'Hồ Sơ Học Sinh Trên Lớp'}</h3>
      <div class="zaui-form-stack">
        <label class="zaui-field">
          <span class="zaui-label">Họ và tên học sinh *</span>
          <input id="st-edit-name" class="zaui-input" value="${escHtml(init.name)}" placeholder="Ví dụ: Nguyễn Minh Anh" />
        </label>
        <div style="display:grid;grid-template-columns:1.1fr 0.9fr 0.8fr 0.8fr;gap:8px;">
          <label class="zaui-field">
            <span class="zaui-label">Ngày sinh (WHO)</span>
            <input id="st-edit-dob" class="zaui-input" value="${escHtml(init.dob || '')}" placeholder="15/08/2019" />
          </label>
          <label class="zaui-field">
            <span class="zaui-label">Giới tính</span>
            <select id="st-edit-gender" class="zaui-select">
              <option value="Nữ" ${init.gender === 'Nữ' ? 'selected' : ''}>Nữ</option>
              <option value="Nam" ${init.gender === 'Nam' ? 'selected' : ''}>Nam</option>
            </select>
          </label>
          <label class="zaui-field">
            <span class="zaui-label">Tổ</span>
            <select id="st-edit-group" class="zaui-select">
              ${[1, 2, 3, 4].map((g) => `<option value="${g}" ${(init.groupNo || 1) === g ? 'selected' : ''}>Tổ ${g}</option>`).join('')}
            </select>
          </label>
          <label class="zaui-field">
            <span class="zaui-label">Sao (★)</span>
            <input type="number" min="0" id="st-edit-stars" class="zaui-input" value="${init.stars || 0}" />
          </label>
        </div>
        <label class="zaui-field">
          <span class="zaui-label">Tên Zalo Phụ huynh (nhắc cô khi dán phiếu riêng)</span>
          <input id="st-edit-zalo" class="zaui-input" value="${escHtml(init.parentZalo || '')}" placeholder="Ví dụ: Mẹ Bắp / Anh Tuấn (Bố Bách)" />
        </label>
        <label class="zaui-field" style="background:#fffbeb;border:1px solid #fde68a;padding:10px;border-radius:11px;">
          <span class="zaui-label" style="color:#92400e;">🔒 Ghi chú sư phạm riêng của cô (KHÔNG BAO GIỜ hiện lên phiếu phụ huynh)</span>
          <input id="st-edit-note" class="zaui-input" value="${escHtml(init.privateNote || '')}" placeholder="Dị ứng thực phẩm, thị lực, tâm lý, lưu ý chỗ ngồi..." />
        </label>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:18px;">
        <div>
          ${!isNew ? `<button type="button" class="zaui-btn zaui-btn-sm" id="st-delete-btn" style="color:var(--danger-red);border-color:#fecaca;background:var(--danger-soft);">${svgIcon('trash', 14)} Xóa khỏi lớp</button>` : ''}
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="zaui-btn" data-close-modal="1">Đóng</button>
          <button type="button" class="zaui-btn zaui-btn-primary" id="st-save-btn">Lưu thông tin</button>
        </div>
      </div>
    </div>`;
  const close = () => wrap.remove();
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
    const name = wrap.querySelector('#st-edit-name').value.trim();
    if (!name) return;
    const dob = wrap.querySelector('#st-edit-dob').value.trim();
    const gender = wrap.querySelector('#st-edit-gender').value;
    const groupNo = Number(wrap.querySelector('#st-edit-group').value) || 1;
    const stars = Math.max(0, Math.round(Number(wrap.querySelector('#st-edit-stars').value) || 0));
    const parentZalo = wrap.querySelector('#st-edit-zalo').value.trim();
    const privateNote = wrap.querySelector('#st-edit-note').value.trim();
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      if (isNew) {
        c.students.push({
          id: `s_${Date.now()}`, name, dob, gender, groupNo, stars, parentZalo, privateNote,
          levelCode: 'T', math: '9', viet: '9', eng: '9',
          competency: 'Tự giác học tập, lễ phép và hòa đồng cùng bạn',
          comment: pickNonDuplicateComment('T', c.students.length),
          absentDays: 0, weightKg: '', heightCm: '',
        });
      } else {
        const target = c.students.find((x) => x.id === studentId);
        if (target) Object.assign(target, { name, dob, gender, groupNo, stars, parentZalo, privateNote });
      }
    });
    close(); onDone();
  });
  document.body.appendChild(wrap);
}
