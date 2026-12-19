// Roster v5/v7.2.0 Schema Migration (Lossless Auto-Upgrade of Untouched 5-Student Sample Seed -> 36-Student Grade-2 Class)
import {
  RS_MAX_CLASSES,
  rsIsSafeId,
  rsSanitizeExtraClass,
  rsSanitizeSchoolClass,
} from './roster-sanitize.js';
import { createDefaultExtraClass, createInitialSeedState } from './seed-data.js';

export function getTodayIso(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

const LEGACY_5_NAMES = 'Nguyễn Minh Khôi|Trần Bảo Ngọc|Lê Hoàng Bách|Phạm Hà My|Vũ Gia Hưng';

function isLegacyShortSampleSeed(c) {
  return Boolean(
    c &&
    c.isSampleSeed === true &&
    c.id === 'cls_2a3' &&
    c.level !== 'mamnon' &&
    (!c.className || c.className === 'Lớp 2A3') &&
    (!c.schoolName || c.schoolName === 'Trường Tiểu học Kim Đồng') &&
    Array.isArray(c.students) &&
    c.students.length === 5 &&
    c.students.map((s) => String(s?.name || '').trim()).join('|') === LEGACY_5_NAMES
  );
}

export function migrateRosterState(raw) {
  if (!raw || typeof raw !== 'object' || (!Array.isArray(raw.classes) && !Array.isArray(raw.extraClasses))) {
    return createInitialSeedState();
  }
  const curYm = getTodayIso().slice(0, 7);
  const isV1 = !raw.schemaVersion || Number(raw.schemaVersion) < 2;
  const rawClasses = Array.isArray(raw.classes) ? raw.classes.slice(0, RS_MAX_CLASSES * 2) : [];
  const migratedExtra = Array.isArray(raw.extraClasses) ? [...raw.extraClasses.slice(0, RS_MAX_CLASSES)] : [];
  const seed = createInitialSeedState();

  const schoolSource = [];
  for (const c of rawClasses) {
    if (!c || typeof c !== 'object') continue;
    if (c.level === 'daythem') {
      if (migratedExtra.length < RS_MAX_CLASSES) migratedExtra.push(c);
    } else if (schoolSource.length < RS_MAX_CLASSES) {
      schoolSource.push(isLegacyShortSampleSeed(c) ? seed.classes[0] : c);
    }
  }
  if (!schoolSource.length) schoolSource.push(seed.classes[0]);

  const usedClassIds = new Set();
  const classes = schoolSource.map((c, cIdx) => rsSanitizeSchoolClass(c, cIdx, curYm, isV1, usedClassIds));

  const usedDeletedIds = new Set();
  const deletedClasses = (Array.isArray(raw.deletedClasses) ? raw.deletedClasses : [])
    .filter((c) => c && typeof c === 'object' && c.level !== 'daythem')
    .slice(0, 5)
    .map((c, idx) => rsSanitizeSchoolClass(c, idx, curYm, false, usedDeletedIds));

  const usedExtraIds = new Set();
  const extraClasses = (migratedExtra.length ? migratedExtra : [createDefaultExtraClass()])
    .slice(0, RS_MAX_CLASSES)
    .map((ec, idx) => rsSanitizeExtraClass(ec, idx, usedExtraIds));

  return {
    schemaVersion: 5,
    updatedAt: Number(raw.updatedAt) || Date.now(),
    activeClassId: classes.some((c) => c.id === raw.activeClassId) ? raw.activeClassId : classes[0].id,
    deletedClasses,
    classes,
    activeExtraId: extraClasses.some((e) => e.id === raw.activeExtraId) ? raw.activeExtraId : extraClasses[0].id,
    extraClasses,
  };
}

export function getClassYm(cls) {
  return /^\d{4}-\d{2}$/.test(cls?.activeYm) ? cls.activeYm : getTodayIso().slice(0, 7);
}

export function isAbsentOnDate(cls, studentId, dateIso = getTodayIso()) {
  const ym = String(dateIso || '').slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(ym) || !rsIsSafeId(studentId)) return false;
  const ymMap = cls?.attendance && Object.hasOwn(cls.attendance, ym) ? cls.attendance[ym] : null;
  const arr = ymMap && Object.hasOwn(ymMap, studentId) ? ymMap[studentId] : null;
  return Array.isArray(arr) && arr.includes(String(dateIso).slice(8, 10));
}

export function getMonthAbsentDates(cls, studentId, ym = getClassYm(cls)) {
  if (!/^\d{4}-\d{2}$/.test(ym) || !rsIsSafeId(studentId)) return [];
  const ymMap = cls?.attendance && Object.hasOwn(cls.attendance, ym) ? cls.attendance[ym] : null;
  const arr = ymMap && Object.hasOwn(ymMap, studentId) ? ymMap[studentId] : null;
  return [...(Array.isArray(arr) ? arr : [])].sort().map((d) => `${d}/${ym.slice(5, 7)}`);
}

export function getEffectiveAbsentDays(cls, student, ym = getClassYm(cls)) {
  const sid = student?.id;
  if (!/^\d{4}-\d{2}$/.test(ym) || !rsIsSafeId(sid)) return 0;
  const ymOv = cls?.absentOverrides && Object.hasOwn(cls.absentOverrides, ym) ? cls.absentOverrides[ym] : null;
  const ov = ymOv && Object.hasOwn(ymOv, sid) ? ymOv[sid] : undefined;
  return Number.isFinite(ov) && ov >= 0 ? ov : getMonthAbsentDates(cls, sid, ym).length;
}

export function setEffectiveAbsentDays(cls, student, count, ym = getClassYm(cls)) {
  const sid = student?.id;
  if (!cls || !/^\d{4}-\d{2}$/.test(ym) || !rsIsSafeId(sid)) return;
  if (!cls.absentOverrides || typeof cls.absentOverrides !== 'object') cls.absentOverrides = Object.create(null);
  if (!Object.hasOwn(cls.absentOverrides, ym) || !cls.absentOverrides[ym]) cls.absentOverrides[ym] = Object.create(null);
  const clean = Math.max(0, Math.min(31, Math.round(Number(count) || 0)));
  cls.absentOverrides[ym][sid] = clean;
  student.absentDays = clean;
}

export function toggleAttendanceOnDate(cls, student, dateIso = getTodayIso()) {
  const sid = student?.id;
  const ym = String(dateIso || '').slice(0, 7), day = String(dateIso || '').slice(8, 10);
  if (!cls || !/^\d{4}-\d{2}$/.test(ym) || !/^(0[1-9]|[12]\d|3[01])$/.test(day) || !rsIsSafeId(sid)) return;
  cls.activeYm = ym;
  if (!cls.attendance || typeof cls.attendance !== 'object') cls.attendance = Object.create(null);
  if (!Object.hasOwn(cls.attendance, ym) || !cls.attendance[ym]) cls.attendance[ym] = Object.create(null);
  const prev = Object.hasOwn(cls.attendance[ym], sid) && Array.isArray(cls.attendance[ym][sid]) ? cls.attendance[ym][sid] : [];
  const cur = new Set(prev);
  if (cur.has(day)) cur.delete(day); else cur.add(day);
  cls.attendance[ym][sid] = [...cur].sort();
  if (cls.absentOverrides && Object.hasOwn(cls.absentOverrides, ym) && cls.absentOverrides[ym]) {
    delete cls.absentOverrides[ym][sid];
  }
  student.absentDays = cls.attendance[ym][sid].length;
}
