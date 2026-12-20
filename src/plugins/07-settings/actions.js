// Settings Event Wiring v7.5.0: Exact-Set Level Comment & Theme Sync, 20-Class Cap Guard, Homeroom JSON Backup & Chrome AI
import { probeChromeLocalAiStatus, warmupChromeLocalAi } from '../../core/chrome-local-ai.js';
import { composeDistinctClassComments, isOppositeLevelStockComment } from '../../core/comment-composer.js';
import { setCloudOcrOptIn } from '../../core/doc-media-ingest.js';
import { svgIcon } from '../../core/icons.js';
import { isWipeConfirmed, wipeAllLocalClassData } from '../../core/local-wipe.js';
import { getActiveClass, getRosterState, migrateRosterState, mutateRoster } from '../../core/roster-db.js';
import { clearAllWorkPhotos, purgeOrphanWorkPhotos } from '../../core/roster-photo-idb.js';

const MAX_HOMEROOM_BACKUP_BYTES = 2 * 1024 * 1024;

export function syncClassLevelDefaults(cls, nextLevel) {
  if (!cls || typeof cls !== 'object') return false;
  const target = nextLevel === 'mamnon' ? 'mamnon' : 'tieuhoc';
  cls.level = target;
  cls.isSampleSeed = false;
  if (target === 'mamnon') {
    if (cls.chibiTheme === 'red_scarf') cls.chibiTheme = 'bear_bunny';
    if (cls.weekendTheme === 'teacher_checklist') cls.weekendTheme = '';
  }
  if (!Array.isArray(cls.students) || !cls.students.length) return false;
  const freshPool = composeDistinctClassComments(cls.students, target, cls.commentSeed || 0);
  let replaced = 0;
  cls.students.forEach((s, idx) => {
    if (isOppositeLevelStockComment(s.comment, target)) {
      s.comment = freshPool[idx];
      replaced++;
    }
  });
  return replaced > 0;
}

export function buildHomeroomBackupPayload(state = getRosterState(), cls = getActiveClass()) {
  return {
    schemaVersion: 5,
    exportScope: 'homeroom',
    updatedAt: Date.now(),
    activeClassId: cls.id,
    classes: state.classes,
  };
}

export function applyHomeroomBackupPayload(st, parsed) {
  if (!parsed || typeof parsed !== 'object' || parsed.exportScope === 'extra-only' || !Array.isArray(parsed.classes)) {
    throw new Error('INVALID_HOMEROOM_BACKUP');
  }
  const cleanClasses = parsed.classes.filter((c) => c && typeof c === 'object' && c.level !== 'daythem');
  if (!cleanClasses.length) throw new Error('EMPTY_HOMEROOM_CLASSES');
  const sanitized = migrateRosterState({
    schemaVersion: 5,
    activeClassId: parsed.activeClassId,
    classes: cleanClasses,
  });
  st.schemaVersion = 5;
  st.classes = sanitized.classes;
  st.activeClassId = sanitized.activeClassId;
  st.deletedClasses = [];
  clearAllWorkPhotos().catch(() => {});
  return sanitized.classes.length;
}

export function bindSettingsEvents(container, render, showToast) {
  const cls = getActiveClass();
  const statusEl = container.querySelector('#ca-status-text');
  const warmBtn = container.querySelector('#btn-warmup-chrome-ai');
  const progEl = container.querySelector('#ca-dl-prog');

  const setWarmLabel = (lbl) => { if (warmBtn?.isConnected) warmBtn.innerHTML = `${svgIcon('sparkles', 14)} ${lbl}`; };
  const syncAiStatusDom = (st) => {
    if (statusEl?.isConnected && st?.labelVi) statusEl.textContent = st.labelVi;
    setWarmLabel(st?.textState === 'available' ? 'AI Chrome Máy Tính đã sẵn sàng (Kiểm tra lại)' : 'Kích hoạt / Kiểm tra AI Chrome Máy Tính');
  };
  probeChromeLocalAiStatus().then(syncAiStatusDom).catch(() => {});

  warmBtn?.addEventListener('click', async () => {
    if (warmBtn.disabled) return;
    warmBtn.disabled = true;
    setWarmLabel('Đang kiểm tra / kích hoạt...');
    try {
      const after = await warmupChromeLocalAi((pct) => {
        if (progEl?.isConnected) { progEl.classList.remove('u-hidden'); progEl.value = pct; }
        if (statusEl?.isConnected) statusEl.textContent = `Chrome Máy Tính đang tải mô hình AI miễn phí về máy (${pct}%)...`;
      });
      if (progEl?.isConnected) progEl.classList.add('u-hidden');
      syncAiStatusDom(after);
      showToast(!after.isDesktop
        ? 'AI Chrome chỉ chạy trên Máy Tính (điện thoại đã có sẵn bộ Offline)!'
        : after.textState === 'available'
          ? 'AI Chrome Máy Tính đã sẵn sàng (miễn phí 0đ, 0% gửi mạng)!'
          : 'Chrome Máy Tính này chưa bật Gemini Nano (cần bản 138+/148+).');
    } catch (_) {
      if (progEl?.isConnected) progEl.classList.add('u-hidden');
      syncAiStatusDom(await probeChromeLocalAiStatus().catch(() => null));
      showToast('Không kích hoạt được AI Chrome lúc này — Hệ thống vẫn dùng bộ công cụ Offline chuẩn bình thường!');
    } finally {
      if (warmBtn?.isConnected) warmBtn.disabled = false;
    }
  });

  container.querySelector('#switch-class-sel').addEventListener('change', (e) => {
    mutateRoster((st) => { st.activeClassId = e.target.value; });
    render();
  });

  const createCopy = (emptyStudents) => {
    if (getRosterState().classes.length >= 20) {
      showToast('Sổ đã đạt tối đa 20 lớp học — Cô xóa bớt lớp cũ trước khi tạo thêm nhé!');
      return;
    }
    const newId = `cls_${Date.now()}`;
    mutateRoster((st) => {
      const cloned = JSON.parse(JSON.stringify(cls));
      cloned.id = newId; cloned.isSampleSeed = false;
      cloned.className = emptyStudents ? `Lớp Mới ${st.classes.length + 1}` : `${cls.className} (Bản sao)`;
      cloned.attendance = Object.create(null); cloned.absentOverrides = Object.create(null); cloned.calledIds = [];
      if (emptyStudents) cloned.students = [];
      st.classes.push(cloned); st.activeClassId = newId;
    }, { undoLabel: emptyStudents ? 'Đã tạo lớp trống mới' : 'Đã nhân bản lớp học' });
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
    purgeOrphanWorkPhotos(getRosterState().classes).catch(() => {});
    render();
  });

  container.querySelectorAll('[data-level]').forEach((btn) => btn.addEventListener('click', () => {
    const nextLv = btn.dataset.level === 'mamnon' ? 'mamnon' : 'tieuhoc';
    if (cls.level === nextLv) return;
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      if (c) syncClassLevelDefaults(c, nextLv);
    }, { undoLabel: 'Đã chuyển cấp học & đồng bộ nhận xét mẫu' });
    render();
    showToast(nextLv === 'mamnon' ? 'Đã chuyển sang chế độ Mầm non & đồng bộ mẫu lời khen Bé Ngoan!' : 'Đã chuyển sang chế độ Tiểu học & đồng bộ mẫu nhận xét Thông tư 27!');
  }));

  container.querySelectorAll('[data-grade]').forEach((btn) => btn.addEventListener('click', () => {
    const g = Math.min(5, Math.max(1, Number(btn.dataset.grade) || 2));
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
        if (c) { c[field] = e.target.value.slice(0, 140); c.isSampleSeed = false; }
      });
    });
  }

  container.querySelector('#opt-cloud-ocr-chk')?.addEventListener('change', (e) => {
    setCloudOcrOptIn(e.target.checked);
    showToast(e.target.checked ? 'Đã bật Cloud AI đọc ảnh viết tay (0% lưu trữ, xử lý qua RAM)!' : 'Đã chuyển về chế độ đọc ảnh 100% tại máy cô!');
  });

  container.querySelector('#export-backup-btn').addEventListener('click', async () => {
    const fname = `So_Lop_${cls.className.replace(/\s+/g, '_')}.json`;
    const payload = buildHomeroomBackupPayload(getRosterState(), cls);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const file = new File([blob], fname, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: fname }); return; } catch (_) {}
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = fname; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('Đã tải gói Sổ Lớp chính khóa (không kèm Lớp Học Thêm / VietQR)!');
  });

  container.querySelector('#import-backup-inp').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_HOMEROOM_BACKUP_BYTES) {
      showToast('File sao lưu vượt giới hạn 2MB — Vui lòng kiểm tra lại đúng gói Sổ Lớp (.json)!');
      e.target.value = '';
      return;
    }
    try {
      const parsed = JSON.parse(await file.text());
      mutateRoster((st) => { applyHomeroomBackupPayload(st, parsed); }, { undoLabel: 'Đã nạp gói Sổ Lớp chính khóa' });
      render();
      showToast('Đã nạp Sổ Lớp chính khóa an toàn (giữ nguyên Lớp Học Thêm & VietQR hiện có)!');
    } catch (_) {
      showToast('File không hợp lệ hoặc là gói riêng của mục Lớp Học Thêm.');
    } finally {
      e.target.value = '';
    }
  });

  const wipeInp = container.querySelector('#wipe-confirm-inp'), wipeBtn = container.querySelector('#wipe-all-btn');
  wipeInp?.addEventListener('input', () => { if (wipeBtn) wipeBtn.disabled = !isWipeConfirmed(wipeInp.value); });
  wipeBtn?.addEventListener('click', async () => {
    if (!isWipeConfirmed(wipeInp?.value)) return;
    wipeBtn.disabled = true;
    const ok = await wipeAllLocalClassData();
    if (!ok) { showToast('Chưa xóa hết được dữ liệu — Trang sẽ tải lại, cô đóng các tab khác rồi bấm Xóa lần nữa nhé!'); setTimeout(() => window.location.reload(), 2800); return; }
    showToast('Đã xóa sạch dữ liệu lớp & ảnh bài trên máy này!');
    window.location.hash = '#lop'; window.location.reload();
  });
}
