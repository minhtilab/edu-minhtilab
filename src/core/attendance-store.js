// Roster v5/v6 Schema Migration: Grade-2 eNetViet/CSDL Compatibility + Multi-Theme Chibi + Isolated Extra-Class
import { normalizeExcelDob, sanitizeStudentV5Fields } from './grade2-tt27.js';
import { normNfc } from './safe-dom.js';
import { CUBBY_AVATARS, createDefaultExtraClass, createInitialSeedState, pickNonDuplicateComment } from './seed-data.js';

export function getTodayIso(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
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
      if (Number.isFinite(Number(val)) && Number(val) >= 0) out[ym][sid] = Math.min(31, Math.round(Number(val)));
    }
  }
  return out;
}

function sanitizeExtraClass(ec, idx) {
  const totSess = Number.isFinite(Number(ec.totalSessions)) ? Math.max(1, Math.round(Number(ec.totalSessions))) : 8;
  const students = (Array.isArray(ec.students) ? ec.students : []).map((s, sIdx) => ({
    id: String(s.id || `ex_${sIdx}`),
    name: normNfc(s.name || `Học sinh ${sIdx + 1}`),
    parentZalo: normNfc(s.parentZalo || ''),
    privateNote: normNfc(s.privateNote ?? s.note ?? ''),
    attendedSessions: Number.isFinite(Number(s.attendedSessions ?? s.tutorSessions))
      ? Math.max(0, Math.round(Number(s.attendedSessions ?? s.tutorSessions)))
      : totSess,
    testScore: normNfc(s.testScore ?? s.math ?? ''),
    hwStatus: normNfc(s.hwStatus ?? s.tutorHw ?? 'Làm đủ BTVN'),
    comment: normNfc(s.comment || 'Em nắm chắc kiến thức trọng tâm và làm bài tập đầy đủ.'),
    feeAdjust: Number.isFinite(Number(s.feeAdjust)) ? Number(s.feeAdjust) : 0,
    feeAdjustNote: normNfc(s.feeAdjustNote || ''),
  }));
  return {
    id: String(ec.id || `ext_${idx}`),
    groupName: normNfc(ec.groupName || ec.className || `Nhóm Học Thêm ${idx + 1}`),
    scheduleNote: normNfc(ec.scheduleNote || ec.schoolName || 'Ca dạy ngoài giờ'),
    teacherName: normNfc(ec.teacherName || 'Giáo viên phụ trách'),
    sessionRate: Number.isFinite(Number(ec.sessionRate)) ? Math.max(0, Number(ec.sessionRate)) : 120000,
    totalSessions: totSess,
    bankCode: String(ec.bankCode || 'VCB'),
    bankAccount: normNfc(ec.bankAccount || ''),
    bankOwner: normNfc(ec.bankOwner || ''),
    commentSeed: Number(ec.commentSeed) || 0,
    students,
  };
}

function sanitizeSchoolClass(c, cIdx, curYm, isV1) {
  const attendance = sanitizeAttendanceMap(c.attendance);
  const absentOverrides = sanitizeOverridesMap(c.absentOverrides);
  const activeYm = /^\d{4}-\d{2}$/.test(c.activeYm) ? c.activeYm : curYm;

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
      nickname: normNfc(s.nickname || ''),
      avatar: normNfc(s.avatar || CUBBY_AVATARS[sIdx % CUBBY_AVATARS.length]),
      dob: normalizeExcelDob(normNfc(s.dob || '')),
      gender: normNfc(s.gender || ''),
      groupNo: Math.min(8, Math.max(1, Math.round(Number(s.groupNo) || ((sIdx % 4) + 1)))),
      stars: Math.min(999, Math.max(0, Math.round(Number(s.stars) || 0))),
      parentZalo: normNfc(s.parentZalo || ''),
      privateNote: normNfc(s.privateNote ?? s.note ?? ''),
      levelCode: ['T', 'H', 'C'].includes(s.levelCode) ? s.levelCode : 'T',
      math: normNfc(s.math ?? ''),
      viet: normNfc(s.viet ?? ''),
      eng: normNfc(s.eng ?? ''),
      competency: normNfc(s.competency || 'Tự giác học tập, lễ phép và hòa đồng cùng bạn'),
      comment: normNfc(s.comment || pickNonDuplicateComment('T', sIdx)),
      absentDays: legAbs,
      mnEat: normNfc(s.mnEat || 'Ăn hết suất, ngon miệng'),
      mnSleep: normNfc(s.mnSleep || 'Ngủ trưa sâu giấc, đúng giờ'),
      mnHygiene: normNfc(s.mnHygiene || 'Vệ sinh ngoan, vui vẻ'),
      mnStar: s.mnStar !== false,
      medName: normNfc(s.medName || ''),
      medDose: normNfc(s.medDose || ''),
      medTime: normNfc(s.medTime || '10h30 (Sau ăn)'),
      weightKg: normNfc(s.weightKg ?? ''),
      heightCm: normNfc(s.heightCm ?? ''),
      ...sanitizeStudentV5Fields(s),
    };
  });

  const rawTeams = Array.isArray(c.teamScores) && c.teamScores.length === 4 ? c.teamScores : [10, 10, 10, 10];
  const parsedGrade = Math.min(5, Math.max(1, Math.round(Number(c.grade) || 2)));
  return {
    id: String(c.id || `cls_${cIdx}`),
    level: c.level === 'mamnon' ? 'mamnon' : 'tieuhoc',
    grade: parsedGrade,
    isSampleSeed: Boolean(c.isSampleSeed),
    textbook: ['kntt', 'canhdieu', 'ctst'].includes(c.textbook) ? c.textbook : 'kntt',
    chibiTheme: ['pink_aodai', 'sunflower_aodai', 'bear_bunny', 'astro_star'].includes(c.chibiTheme) ? c.chibiTheme : 'pink_aodai',
    weekendTheme: ['student_duo', 'pink_aodai', 'sunflower_aodai', 'bear_bunny', 'astro_star'].includes(c.weekendTheme) ? c.weekendTheme : '',
    schoolName: normNfc(c.schoolName || 'Trường Tiểu học'),
    className: normNfc(c.className || `Lớp ${parsedGrade}A`),
    teacherName: normNfc(c.teacherName || 'Cô giáo chủ nhiệm'),
    measuredStandingUnder24m: Boolean(c.measuredStandingUnder24m),
    commentSeed: Number(c.commentSeed) || 0,
    calledIds: Array.isArray(c.calledIds) ? c.calledIds.map(String) : [],
    teamScores: rawTeams.map((n) => Math.max(0, Math.round(Number(n) || 0))),
    quizCustomRaw: normNfc(c.quizCustomRaw || ''),
    timetableData: c.timetableData && typeof c.timetableData === 'object' ? c.timetableData : null,
    activeYm,
    attendance,
    absentOverrides,
    students,
  };
}

export function migrateRosterState(raw) {
  if (!raw || (!Array.isArray(raw.classes) && !Array.isArray(raw.extraClasses))) return createInitialSeedState();
  const curYm = getTodayIso().slice(0, 7);
  const isV1 = !raw.schemaVersion || Number(raw.schemaVersion) < 2;
  const rawClasses = Array.isArray(raw.classes) ? raw.classes : [];
  const migratedExtra = Array.isArray(raw.extraClasses) ? [...raw.extraClasses] : [];

  const schoolSource = [];
  for (const c of rawClasses) {
    if (c && c.level === 'daythem') migratedExtra.push(c);
    else if (c) schoolSource.push(c);
  }
  const seed = createInitialSeedState();
  if (!schoolSource.length) schoolSource.push(seed.classes[0]);

  const classes = schoolSource.map((c, cIdx) => sanitizeSchoolClass(c, cIdx, curYm, isV1));
  const deletedClasses = (Array.isArray(raw.deletedClasses) ? raw.deletedClasses : [])
    .filter((c) => c && c.level !== 'daythem')
    .slice(0, 5)
    .map((c, idx) => sanitizeSchoolClass(c, idx, curYm, false));
  const extraClasses = (migratedExtra.length ? migratedExtra : [createDefaultExtraClass()]).map(sanitizeExtraClass);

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
  const arr = cls?.attendance?.[dateIso.slice(0, 7)]?.[studentId];
  return Array.isArray(arr) && arr.includes(dateIso.slice(8, 10));
}

export function getMonthAbsentDates(cls, studentId, ym = getClassYm(cls)) {
  const arr = cls?.attendance?.[ym]?.[studentId];
  return [...(Array.isArray(arr) ? arr : [])].sort().map((d) => `${d}/${ym.slice(5, 7)}`);
}

export function getEffectiveAbsentDays(cls, student, ym = getClassYm(cls)) {
  const ov = cls?.absentOverrides?.[ym]?.[student.id];
  return Number.isFinite(ov) && ov >= 0 ? ov : getMonthAbsentDates(cls, student.id, ym).length;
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
  const cur = new Set(Array.isArray(cls.attendance[ym][student.id]) ? cls.attendance[ym][student.id] : []);
  if (cur.has(day)) cur.delete(day); else cur.add(day);
  cls.attendance[ym][student.id] = [...cur].sort();
  if (cls.absentOverrides?.[ym]) delete cls.absentOverrides[ym][student.id];
  student.absentDays = cls.attendance[ym][student.id].length;
}
