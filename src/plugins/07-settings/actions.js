// Settings Event Wiring: Pure School Class CRUD, Grade 1-5 Switch & Validated JSON Backup/Import
import { getActiveClass, getRosterState, migrateRosterState, mutateRoster } from '../../core/roster-db.js';

export function bindSettingsEvents(container, render, showToast) {
  const cls = getActiveClass();

  container.querySelector('#switch-class-sel').addEventListener('change', (e) => {
    mutateRoster((st) => { st.activeClassId = e.target.value; });
    render();
  });

  const createCopy = (emptyStudents) => {
    const newId = `cls_${Date.now()}`;
    mutateRoster((st) => {
      const cloned = JSON.parse(JSON.stringify(cls));
      cloned.id = newId;
      cloned.isSampleSeed = false;
      cloned.className = emptyStudents ? `Lớp Mới ${st.classes.length + 1}` : `${cls.className} (Bản sao)`;
      cloned.attendance = {}; cloned.absentOverrides = {}; cloned.calledIds = [];
      if (emptyStudents) cloned.students = [];
      st.classes.push(cloned); st.activeClassId = newId;
    }, { undoLabel: 'Đã tạo lớp mới' });
    render();
    showToast(emptyStudents ? 'Đã tạo lớp trống mới (giữ nguyên thông tin trường)!' : 'Đã nhân bản lớp học!');
  };

  container.querySelector('#add-class-btn').addEventListener('click', () => createCopy(true));
  container.querySelector('#dup-class-btn').addEventListener('click', () => createCopy(false));

  container.querySelector('#del-class-btn')?.addEventListener('click', () => {
    const oldName = cls.className;
    mutateRoster((st) => {
      st.deletedClasses = [cls, ...(st.deletedClasses || [])].slice(0, 5);
      st.classes = st.classes.filter((x) => x.id !== cls.id);
      st.activeClassId = st.classes[0].id;
    }, { undoLabel: `Đã xóa lớp "${oldName}"` });
    render();
  });

  container.querySelectorAll('[data-level]').forEach((btn) => btn.addEventListener('click', () => {
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      if (c) { c.level = btn.dataset.level; c.isSampleSeed = false; }
    });
    render();
  }));

  container.querySelectorAll('[data-grade]').forEach((btn) => btn.addEventListener('click', () => {
    const g = Number(btn.dataset.grade) || 2;
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      if (c) { c.grade = g; c.isSampleSeed = false; }
    });
    render();
    showToast(`Đã chuyển chuẩn đánh giá Thông tư 27 sang Khối ${g}!`);
  }));

  for (const [sel, field] of [['#inp-school', 'schoolName'], ['#inp-class', 'className'], ['#inp-teacher', 'teacherName']]) {
    container.querySelector(sel)?.addEventListener('input', (e) => {
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        if (c) { c[field] = e.target.value; c.isSampleSeed = false; }
      });
    });
  }

  container.querySelector('#export-backup-btn').addEventListener('click', async () => {
    const fname = `So_Lop_${cls.className.replace(/\s+/g, '_')}.json`;
    const blob = new Blob([JSON.stringify(getRosterState(), null, 2)], { type: 'application/json' });
    const file = new File([blob], fname, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: fname }); return; } catch (_) {}
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = fname; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('Đã tải gói Sổ Lớp! Cô gửi vào Zalo Cloud của tôi để mở trên điện thoại nhé.');
  });

  container.querySelector('#import-backup-inp').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed?.classes) && !Array.isArray(parsed?.extraClasses)) throw new Error('Empty backup');
      const sanitized = migrateRosterState(parsed);
      mutateRoster((st) => { Object.keys(st).forEach((k) => delete st[k]); Object.assign(st, sanitized); }, { undoLabel: 'Đã nạp gói Sổ Lớp mới' });
      render(); showToast('Đã nạp và kiểm tra an toàn toàn bộ danh sách lớp!');
    } catch (_) {
      showToast('File không hợp lệ hoặc không có dữ liệu lớp học.');
    }
  });
}
