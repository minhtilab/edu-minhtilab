// Extra-Class Card Builders, Isolated Extra-Only JSON Backup/Restore & Accessible Student Modals v7.0
import { svgIcon } from '../../core/icons.js';
import { getActiveExtraClass, getRosterState, migrateRosterState, mutateRoster, parseBulkExtraStudents } from '../../core/roster-db.js';
import { escHtml, wireDialogModal } from '../../core/safe-dom.js';
import { buildVietQrPayload, stripAccentsAscii } from '../../core/vietqr-emv.js';

export const stripAccents = stripAccentsAscii;

export function fmtVnd(num) {
  const n = Math.round(Number(num) || 0);
  return `${n < 0 ? '-' : ''}${Math.abs(n).toLocaleString('vi-VN')} đ`;
}

export function buildExtraBackupPayload(state = getRosterState(), ext = getActiveExtraClass()) {
  return {
    schemaVersion: 5,
    exportScope: 'extra-only',
    updatedAt: Date.now(),
    activeExtraId: ext.id,
    extraClasses: state.extraClasses,
  };
}

export function applyExtraBackupPayload(st, parsed) {
  if (!parsed || typeof parsed !== 'object' || parsed.exportScope === 'homeroom' || !Array.isArray(parsed.extraClasses) || !parsed.extraClasses.length) {
    throw new Error('INVALID_EXTRA_BACKUP');
  }
  const sanitized = migrateRosterState({
    schemaVersion: 5,
    activeExtraId: parsed.activeExtraId,
    extraClasses: parsed.extraClasses,
  });
  st.extraClasses = sanitized.extraClasses;
  st.activeExtraId = sanitized.activeExtraId;
  return sanitized.extraClasses.length;
}

export function buildExtraCardSpec(ext, st, idx, { subMode = 'progress', bwPrint = false } = {}) {
  const defSess = Number.isFinite(Number(ext.totalSessions)) ? Math.max(0, Number(ext.totalSessions)) : 8;
  const attended = Number.isFinite(Number(st.attendedSessions)) ? Math.max(0, Number(st.attendedSessions)) : defSess;

  if (subMode === 'tuition') {
    const rate = Number.isFinite(Number(ext.sessionRate)) ? Math.max(0, Number(ext.sessionRate)) : 120000;
    const adjust = Number(st.feeAdjust) || 0;
    const grandTotal = Math.max(0, attended * rate + adjust);
    const qr = buildVietQrPayload({
      bankCode: ext.bankCode,
      account: ext.bankAccount,
      amount: grandTotal,
      memo: `HP ${st.name} ${ext.groupName}`,
    });
    const lines = [`Số buổi thực học trong đợt: ${attended} buổi × ${fmtVnd(rate)} = ${fmtVnd(attended * rate)}`];
    if (adjust !== 0) {
      lines.push(`Khoản cộng/trừ riêng (${st.feeAdjustNote || 'Tài liệu / Giảm trừ'}): ${adjust > 0 ? '+' : ''}${fmtVnd(adjust)}`);
    }
    lines.push(`Tổng học phí kính gửi Quý Phụ huynh: ${fmtVnd(grandTotal)}`);
    return {
      topHeader: `${ext.groupName} • ${ext.scheduleNote}`,
      subHeader: `PHIẾU BÁO BUỔI HỌC & HỌC PHÍ RIÊNG • MÃ HS #${String(idx + 1).padStart(2, '0')}`,
      title: `BÁO HỌC PHÍ ĐỢT HỌC: ${st.name.toUpperCase()}`,
      lines,
      qrPayload: {
        qrString: qr.ok ? qr.payload : '',
        bankLabel: `${qr.bank.name} (${qr.bank.code})`,
        account: qr.cleanAccount || 'Chưa cài STK (Mở Cài đặt nhóm)',
        owner: ext.bankOwner || ext.teacherName,
        amountText: fmtVnd(grandTotal),
        memo: qr.cleanMemo,
      },
      footerSign: `Kính gửi Phụ huynh em ${st.name} — ${ext.teacherName}`,
      accentColor: '#047857',
      bwPrint,
    };
  }

  return {
    topHeader: `${ext.groupName} • ${ext.scheduleNote}`,
    subHeader: `PHIẾU BÁO BÀI & KẾT QUẢ RIÊNG • #${String(idx + 1).padStart(2, '0')}`,
    title: `KẾT QUẢ HỌC TẬP — ${st.name.toUpperCase()}`,
    lines: [
      `Chuyên cần & Bài tập về nhà: Đã học ${attended} buổi • ${st.hwStatus || 'Làm đủ BTVN'}`,
      `Điểm bài kiểm tra / Đánh giá chuyên đề: ${st.testScore || '-'} điểm`,
      `Nhận xét chi tiết của giáo viên: ${st.comment || 'Em nắm chắc phương pháp giải và làm bài rất cẩn thận.'}`,
    ],
    footerSign: `Giáo viên phụ trách: ${ext.teacherName}`,
    accentColor: '#1d4ed8',
    bwPrint,
  };
}

export function openExtraPasteModal(onDone, showToast) {
  const ext = getActiveExtraClass();
  const wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  wrap.innerHTML = `
    <div class="edu-modal-box">
      <div class="zaui-card-title"><span>Dán Danh Sách Nhóm Học Thêm (${escHtml(ext.groupName)})</span><button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" data-close-modal="1" aria-label="Đóng bảng dán danh sách">${svgIcon('close', 16)}</button></div>
      <p class="u-text-muted u-mb-12">
        Danh sách này độc lập 100% với lớp trên trường (Mỗi dòng: <b>Họ tên | Tên Zalo PH | Ghi chú riêng</b>):
      </p>
      <textarea id="ext-paste-area" class="zaui-textarea" rows="6" placeholder="Đặng Quốc Bảo | Mẹ Quốc Bảo | Thi lớp chọn&#10;Lương Mai Chi | Chị Hạnh&#10;Ngô Tuấn Kiệt"></textarea>
      <div class="u-flex-end u-mt-12">
        <button type="button" class="zaui-btn" data-close-modal="1">Đóng</button>
        <button type="button" class="zaui-btn" id="ext-append-btn">Thêm nối tiếp</button>
        <button type="button" class="zaui-btn zaui-btn-primary" id="ext-replace-btn">Thay danh sách nhóm</button>
      </div>
    </div>`;
  const close = wireDialogModal(wrap);
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close-modal]')) close(); });
  const apply = (replaceAll) => {
    const list = parseBulkExtraStudents(wrap.querySelector('#ext-paste-area').value, ext.totalSessions || 8);
    if (!list.length) { showToast('Cô hãy dán ít nhất 1 tên học sinh nhé!'); return; }
    mutateRoster((st) => {
      const g = st.extraClasses.find((x) => x.id === st.activeExtraId);
      if (g) g.students = (replaceAll ? list : [...g.students, ...list]).slice(0, 120);
    }, { undoLabel: `Đã cập nhật nhóm học thêm (${list.length} HS)` });
    close(); onDone();
  };
  wrap.querySelector('#ext-append-btn').addEventListener('click', () => apply(false));
  wrap.querySelector('#ext-replace-btn').addEventListener('click', () => apply(true));
  document.body.appendChild(wrap);
}

export function openExtraStudentModal(studentId, onDone, showToast) {
  const ext = getActiveExtraClass();
  const existing = ext.students.find((s) => s.id === studentId);
  const isNew = !existing;
  const init = existing || { name: '', parentZalo: '', privateNote: '' };
  const wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  wrap.innerHTML = `
    <div class="edu-modal-box">
      <div class="zaui-card-title"><span>${isNew ? 'Thêm Học Sinh Nhóm Dạy Thêm' : 'Sửa Học Sinh Nhóm Dạy Thêm'}</span><button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" data-close-modal="1" aria-label="Đóng hồ sơ học sinh">${svgIcon('close', 16)}</button></div>
      <div class="zaui-form-stack">
        <label class="zaui-field"><span class="zaui-label">Họ và tên học sinh *</span>
          <input id="ex-name" class="zaui-input" value="${escHtml(init.name)}" placeholder="Ví dụ: Đặng Quốc Bảo" />
        </label>
        <label class="zaui-field"><span class="zaui-label">Tên Zalo Phụ huynh</span>
          <input id="ex-zalo" class="zaui-input" value="${escHtml(init.parentZalo || '')}" placeholder="Ví dụ: Mẹ Quốc Bảo" />
        </label>
        <label class="zaui-field edu-callout edu-callout-amber">
          <span class="zaui-label">${svgIcon('lock', 13)} Ghi chú riêng (Không in lên phiếu phụ huynh)</span>
          <input id="ex-note" class="zaui-input" value="${escHtml(init.privateNote || '')}" placeholder="Mục tiêu điểm, phần kiến thức hổng..." />
        </label>
      </div>
      <div class="u-flex-between u-mt-12">
        <div>${!isNew ? `<button type="button" class="zaui-btn zaui-btn-sm zaui-btn-danger" id="ex-del">${svgIcon('trash', 14)} Xóa khỏi nhóm</button>` : ''}</div>
        <div class="u-flex-actions">
          <button type="button" class="zaui-btn" data-close-modal="1">Đóng</button>
          <button type="button" class="zaui-btn zaui-btn-primary" id="ex-save">Lưu</button>
        </div>
      </div>
    </div>`;
  const close = wireDialogModal(wrap);
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close-modal]')) close(); });
  if (!isNew) {
    wrap.querySelector('#ex-del').addEventListener('click', () => {
      mutateRoster((st) => { const g = st.extraClasses.find((x) => x.id === st.activeExtraId); g.students = g.students.filter((s) => s.id !== studentId); }, { undoLabel: `Đã xóa "${init.name}"` });
      close(); onDone();
    });
  }
  wrap.querySelector('#ex-save').addEventListener('click', () => {
    const nameEl = wrap.querySelector('#ex-name'), name = nameEl.value.trim().slice(0, 120);
    if (!name) {
      nameEl.setAttribute('aria-invalid', 'true');
      nameEl.focus();
      showToast?.('Cô vui lòng nhập Họ và tên học sinh nhé!');
      return;
    }
    const parentZalo = wrap.querySelector('#ex-zalo').value.trim().slice(0, 120);
    const privateNote = wrap.querySelector('#ex-note').value.trim().slice(0, 600);
    mutateRoster((st) => {
      const g = st.extraClasses.find((x) => x.id === st.activeExtraId);
      if (isNew && g.students.length < 120) {
        g.students.push({ id: `ex_${Date.now()}`, name, parentZalo, privateNote, attendedSessions: g.totalSessions || 8, testScore: '9.0', hwStatus: 'Làm đủ BTVN', comment: 'Em nắm chắc kiến thức trọng tâm và làm bài cẩn thận.', feeAdjust: 0, feeAdjustNote: '' });
      } else if (!isNew) {
        const t = g.students.find((s) => s.id === studentId);
        if (t) Object.assign(t, { name, parentZalo, privateNote });
      }
    });
    close(); onDone();
  });
  document.body.appendChild(wrap);
}
