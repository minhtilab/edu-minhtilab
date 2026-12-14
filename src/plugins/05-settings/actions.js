// Settings Event Wiring: Class CRUD, Bank Inputs & Validated v1->v2 Migration on JSON Import
import {
  getActiveClass,
  getRosterState,
  migrateRosterState,
  mutateRoster,
} from '../../core/roster-db.js';

export function bindSettingsEvents(container, render, showToast) {
  const cls = getActiveClass();

  container.querySelector('#switch-class-sel').addEventListener('change', (e) => {
    mutateRoster((st) => { st.activeClassId = e.target.value; });
    render();
  });

  const createCopy = (emptyStudents) => {
    const newId = `cls_${Date.now()}`;
    mutateRoster(
      (st) => {
        const cloned = JSON.parse(JSON.stringify(cls));
        cloned.id = newId;
        cloned.className = emptyStudents ? `Lớp Mới ${st.classes.length + 1}` : `${cls.className} (Bản sao)`;
        cloned.attendance = {};
        cloned.absentOverrides = {};
        if (emptyStudents) cloned.students = [];
        st.classes.push(cloned);
        st.activeClassId = newId;
      },
      { undoLabel: 'Đã tạo lớp mới' }
    );
    render();
    showToast(emptyStudents ? 'Đã tạo lớp trống mới (giữ nguyên cấu hình trường & ngân hàng)!' : 'Đã nhân bản lớp học!');
  };

  container.querySelector('#add-class-btn').addEventListener('click', () => createCopy(true));
  container.querySelector('#dup-class-btn').addEventListener('click', () => createCopy(false));

  const delBtn = container.querySelector('#del-class-btn');
  if (delBtn) {
    delBtn.addEventListener('click', () => {
      const oldName = cls.className;
      mutateRoster(
        (st) => {
          st.deletedClasses = [cls, ...(st.deletedClasses || [])].slice(0, 5);
          st.classes = st.classes.filter((x) => x.id !== cls.id);
          st.activeClassId = st.classes[0].id;
        },
        { undoLabel: `Đã xóa lớp "${oldName}"` }
      );
      render();
    });
  }

  container.querySelectorAll('[data-level]').forEach((btn) =>
    btn.addEventListener('click', () => {
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        if (c) c.level = btn.dataset.level;
      });
      render();
    })
  );

  for (const [sel, field, isNum] of [
    ['#inp-school', 'schoolName', false],
    ['#inp-class', 'className', false],
    ['#inp-teacher', 'teacherName', false],
    ['#inp-bank-code', 'bankCode', false],
    ['#inp-bank-acc', 'bankAccount', false],
    ['#inp-bank-owner', 'bankOwner', false],
    ['#fee-base', 'baseTuition', true],
    ['#fee-meal', 'mealPerDay', true],
    ['#fee-days', 'mealDays', true],
    ['#fee-session', 'sessionRate', true],
    ['#fee-tot-sess', 'totalSessions', true],
  ]) {
    const el = container.querySelector(sel);
    if (!el) continue;
    el.addEventListener('input', (e) => {
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        if (c) c[field] = isNum ? Math.max(0, Number(e.target.value) || 0) : e.target.value;
      });
    });
  }

  container.querySelector('#export-backup-btn').addEventListener('click', async () => {
    const fname = `So_Lop_${cls.className.replace(/\s+/g, '_')}.json`;
    const blob = new Blob([JSON.stringify(getRosterState(), null, 2)], { type: 'application/json' });
    const file = new File([blob], fname, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: fname });
        return;
      } catch (_) {}
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fname;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('Đã tải gói Sổ Lớp! Cô gửi vào Zalo Cloud của tôi để mở trên điện thoại nhé.');
  });

  // BUG-01 Fix: pass imported JSON strictly through migrateRosterState() to sanitize types & upgrade v1 backups
  container.querySelector('#import-backup-inp').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed?.classes) || !parsed.classes.length) {
        throw new Error('Empty classes');
      }
      const sanitized = migrateRosterState(parsed);
      mutateRoster(
        (st) => {
          Object.keys(st).forEach((k) => delete st[k]);
          Object.assign(st, sanitized);
        },
        { undoLabel: 'Đã nạp gói Sổ Lớp mới' }
      );
      render();
      showToast('Đã nạp và kiểm tra an toàn toàn bộ danh sách lớp!');
    } catch (_) {
      showToast('File không hợp lệ hoặc không có lớp học nào.');
    }
  });
}
