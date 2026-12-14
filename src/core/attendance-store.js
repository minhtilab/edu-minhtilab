// Roster v2 Schema Migration & Single-Source-of-Truth Monthly Attendance Helpers
import { normNfc } from './safe-dom.js';
import { createInitialSeedState, pickNonDuplicateComment } from './seed-data.js';

export function getTodayIso(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sanitizeAttendanceMap(rawAtt) {
  const out = {};
  if (!rawAtt || typeof rawAtt !== 'object') return out;
  for (const [ym, byStu] of Object.entries(rawAtt)) {
    if (!/^\d{4}-\d{2}$/.test(ym) || !byStu || typeof byStu !== 'object') continue;
    out[ym] = {};
    for (const [sid, days] of Object.entries(byStu)) {
      if (!Array.isArray(days)) continue;
      out[ym][sid] = [...new Set(days.map((d) => String(d).padStart(2, '0')).filter((d) => /^\d{2}$/.test(d)))].sort();
    }
  }
  return out;
}

function sanitizeOverridesMap(rawOv) {
  const out = {};
  if (!rawOv || typeof rawOv !== 'object') return out;
  for (const [ym, byStu] of Object.entries(rawOv)) {
    if (!/^\d{4}-\d{2}$/.test(ym) || !byStu || typeof byStu !== 'object') continue;
    out[ym] = {};
    for (const [sid, val] of Object.entries(byStu)) {
      if (Number.isFinite(Number(val)) && Number(val) >= 0) {
        out[ym][sid] = Math.min(31, Math.round(Number(val)));
      }
    }
  }
  return out;
}

export function migrateRosterState(raw) {
  if (!raw || !Array.isArray(raw.classes) || !raw.classes.length) {
    return createInitialSeedState();
  }
  const curYm = getTodayIso().slice(0, 7);
  const isV1 = !raw.schemaVersion || Number(raw.schemaVersion) < 2;

  const classes = raw.classes.map((c, cIdx) => {
    const attendance = sanitizeAttendanceMap(c.attendance);
    const absentOverrides = sanitizeOverridesMap(c.absentOverrides);
    const activeYm = /^\d{4}-\d{2}$/.test(c.activeYm) ? c.activeYm : curYm;
    const totalSess = Number.isFinite(Number(c.totalSessions)) ? Math.max(0, Number(c.totalSessions)) : 8;

    const students = (Array.isArray(c.students) ? c.students : []).map((s, sIdx) => {
      const sid = String(s.id || `s_${sIdx}`);
      const legAbs = Math.max(0, Math.round(Number(s.absentDays) || 0));
      if (isV1 && legAbs > 0 && !attendance[activeYm]?.[sid]?.length && absentOverrides[activeYm]?.[sid] === undefined) {
        if (!absentOverrides[activeYm]) absentOverrides[activeYm] = {};
        absentOverrides[activeYm][sid] = Math.min(31, legAbs);
      }
      return {
        id: sid,
        name: normNfc(s.name || `Học sinh ${sIdx + 1}`),
        dob: normNfc(s.dob || ''),
        gender: normNfc(s.gender || ''),
        parentZalo: normNfc(s.parentZalo || ''),
        privateNote: normNfc(s.privateNote ?? s.note ?? ''),
        levelCode: ['T', 'H', 'C'].includes(s.levelCode) ? s.levelCode : 'T',
        math: normNfc(s.math ?? ''),
        viet: normNfc(s.viet ?? ''),
        comment: normNfc(s.comment || pickNonDuplicateComment('T', sIdx)),
        absentDays: legAbs,
        hasBoarding: s.hasBoarding !== false,
        feeAdjust: Number.isFinite(Number(s.feeAdjust)) ? Number(s.feeAdjust) : 0,
        feeAdjustNote: normNfc(s.feeAdjustNote || ''),
        mnEat: normNfc(s.mnEat || 'Ăn hết suất, ngon miệng'),
        mnSleep: normNfc(s.mnSleep || 'Ngủ trưa sâu giấc, đúng giờ'),
        mnHygiene: normNfc(s.mnHygiene || 'Vệ sinh ngoan, tự giác'),
        mnStar: s.mnStar !== false,
        tutorSessions: Number.isFinite(Number(s.tutorSessions)) ? Math.max(0, Number(s.tutorSessions)) : totalSess,
        tutorHw: normNfc(s.tutorHw || 'Làm đủ BTVN'),
        weightKg: normNfc(s.weightKg ?? ''),
        heightCm: normNfc(s.heightCm ?? ''),
      };
    });

    return {
      id: String(c.id || `cls_${cIdx}`),
      level: ['tieuhoc', 'mamnon', 'daythem'].includes(c.level) ? c.level : 'tieuhoc',
      textbook: ['kntt', 'canhdieu', 'ctst'].includes(c.textbook) ? c.textbook : 'kntt',
      schoolName: normNfc(c.schoolName || 'Trường Tiểu học'),
      className: normNfc(c.className || `Lớp ${cIdx + 1}`),
      teacherName: normNfc(c.teacherName || 'Cô giáo chủ nhiệm'),
      bankCode: String(c.bankCode || 'VCB'),
      bankAccount: normNfc(c.bankAccount || ''),
      bankOwner: normNfc(c.bankOwner || ''),
      baseTuition: Number.isFinite(Number(c.baseTuition)) ? Math.max(0, Number(c.baseTuition)) : 1200000,
      mealPerDay: Number.isFinite(Number(c.mealPerDay)) ? Math.max(0, Number(c.mealPerDay)) : 35000,
      mealDays: Number.isFinite(Number(c.mealDays)) ? Math.max(0, Number(c.mealDays)) : 22,
      sessionRate: Number.isFinite(Number(c.sessionRate)) ? Math.max(0, Number(c.sessionRate)) : 120000,
      totalSessions: totalSess,
      measuredStandingUnder24m: Boolean(c.measuredStandingUnder24m),
      activeYm,
      attendance,
      absentOverrides,
      students,
    };
  });

  const activeExists = classes.some((c) => c.id === raw.activeClassId);
  return {
    schemaVersion: 2,
    updatedAt: Number(raw.updatedAt) || Date.now(),
    activeClassId: activeExists ? raw.activeClassId : classes[0].id,
    deletedClasses: Array.isArray(raw.deletedClasses) ? raw.deletedClasses.slice(0, 5) : [],
    classes,
  };
}

export function getClassYm(cls) {
  return /^\d{4}-\d{2}$/.test(cls?.activeYm) ? cls.activeYm : getTodayIso().slice(0, 7);
}

export function isAbsentOnDate(cls, studentId, dateIso = getTodayIso()) {
  const ym = dateIso.slice(0, 7), day = dateIso.slice(8, 10);
  const arr = cls?.attendance?.[ym]?.[studentId];
  return Array.isArray(arr) && arr.includes(day);
}

export function getMonthAbsentDates(cls, studentId, ym = getClassYm(cls)) {
  const arr = cls?.attendance?.[ym]?.[studentId];
  const days = Array.isArray(arr) ? arr : [];
  const mm = ym.slice(5, 7);
  return [...days].sort().map((d) => `${d}/${mm}`);
}

export function getEffectiveAbsentDays(cls, student, ym = getClassYm(cls)) {
  const ov = cls?.absentOverrides?.[ym]?.[student.id];
  if (Number.isFinite(ov) && ov >= 0) return ov;
  return getMonthAbsentDates(cls, student.id, ym).length;
}

export function setEffectiveAbsentDays(cls, student, count, ym = getClassYm(cls)) {
  if (!cls.absentOverrides || typeof cls.absentOverrides !== 'object') cls.absentOverrides = {};
  if (!cls.absentOverrides[ym]) cls.absentOverrides[ym] = {};
  const clean = Math.max(0, Math.min(31, Math.round(Number(count) || 0)));
  cls.absentOverrides[ym][student.id] = clean;
  student.absentDays = clean;
}

export function toggleAttendanceOnDate(cls, student, dateIso = getTodayIso()) {
  const ym = dateIso.slice(0, 7), day = dateIso.slice(8, 10);
  cls.activeYm = ym;
  if (!cls.attendance || typeof cls.attendance !== 'object') cls.attendance = {};
  if (!cls.attendance[ym]) cls.attendance[ym] = {};
  const prev = Array.isArray(cls.attendance[ym][student.id]) ? cls.attendance[ym][student.id] : [];
  const cur = new Set(prev);
  if (cur.has(day)) cur.delete(day); else cur.add(day);
  cls.attendance[ym][student.id] = [...cur].sort();
  if (cls.absentOverrides?.[ym]) delete cls.absentOverrides[ym][student.id];
  student.absentDays = cls.attendance[ym][student.id].length;
}
