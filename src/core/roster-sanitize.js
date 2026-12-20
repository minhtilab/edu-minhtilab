// Roster Schema Sanitizer v7.5.0: Null-Prototype Maps, Safe ID Allowlist, Red-Scarf & Checklist Themes, Star Reasons & TV Directions
import { normalizeExcelDob, sanitizeStudentV5Fields } from './grade2-tt27.js';
import { normNfc } from './safe-dom.js';
import { CUBBY_AVATARS, pickNonDuplicateComment } from './seed-data.js';

export const RS_SAFE_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const RS_PROTO_KEYS = new Set(Object.getOwnPropertyNames(Object.prototype));
export const RS_MAX_CLASSES = 20;
export const RS_MAX_STUDENTS = 120;
const RS_MAX_MONTHS = 48;
const MN_DEFAULT_COMMENTS = [
  'Con đến lớp vui vẻ, ăn hết suất ngon miệng và ngủ trưa sâu giấc. Cô tặng con Hoa Bé Ngoan tuần này nhé!',
  'Con ngoan ngoãn, biết khoanh tay chào cô lễ phép và hòa đồng chơi vui cùng các bạn!',
  'Con tự xúc ăn gọn gàng, biết cất đồ chơi đúng nơi quy định và vận động ngoài trời rất khỏe!',
  'Con mạnh dạn múa hát, thích nghe cô kể chuyện và nề nếp sinh hoạt ở lớp rất đáng khen!',
];

export function rsIsSafeId(val) {
  return typeof val === 'string' && RS_SAFE_ID_RE.test(val) && !RS_PROTO_KEYS.has(val);
}

export function rsCleanId(rawId, prefix, idx, usedSet) {
  const s = typeof rawId === 'string' || typeof rawId === 'number' ? String(rawId).trim() : '';
  if (rsIsSafeId(s) && (!usedSet || !usedSet.has(s))) {
    if (usedSet) usedSet.add(s);
    return s;
  }
  let candidate = `${prefix}_${idx}`, seq = 1;
  while (usedSet && usedSet.has(candidate)) candidate = `${prefix}_${idx}_${seq++}`;
  if (usedSet) usedSet.add(candidate);
  return candidate;
}

export function rsCleanStr(val, maxLen = 600) {
  return normNfc(val ?? '').slice(0, maxLen);
}

export function rsSanitizeTimetable(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out = Object.create(null);
  let count = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (count >= 12) break;
    if (!/^[A-Za-z0-9_]{1,32}$/.test(k) || RS_PROTO_KEYS.has(k)) continue;
    if (typeof v === 'string') { out[k] = rsCleanStr(v, 1500); count++; }
    else if (typeof v === 'number' && Number.isFinite(v)) { out[k] = v; count++; }
    else if (typeof v === 'boolean') { out[k] = v; count++; }
  }
  return count > 0 ? out : null;
}

export function rsSanitizeAttendanceMap(rawAtt) {
  const out = Object.create(null);
  if (!rawAtt || typeof rawAtt !== 'object' || Array.isArray(rawAtt)) return out;
  const validEntries = Object.entries(rawAtt).filter(([ym, v]) => /^\d{4}-\d{2}$/.test(ym) && v && typeof v === 'object' && !Array.isArray(v));
  validEntries.sort((a, b) => a[0].localeCompare(b[0]));
  for (const [ym, byStu] of validEntries.slice(-RS_MAX_MONTHS)) {
    const bucket = Object.create(null);
    let sCnt = 0;
    for (const [sid, days] of Object.entries(byStu)) {
      if (sCnt >= RS_MAX_STUDENTS) break;
      if (!rsIsSafeId(sid) || !Array.isArray(days)) continue;
      bucket[sid] = [...new Set(days.slice(0, 35).map((d) => String(d).padStart(2, '0')).filter((d) => /^(0[1-9]|[12]\d|3[01])$/.test(d)))].sort();
      sCnt++;
    }
    out[ym] = bucket;
  }
  return out;
}

export function rsSanitizeOverridesMap(rawOv) {
  const out = Object.create(null);
  if (!rawOv || typeof rawOv !== 'object' || Array.isArray(rawOv)) return out;
  const validEntries = Object.entries(rawOv).filter(([ym, v]) => /^\d{4}-\d{2}$/.test(ym) && v && typeof v === 'object' && !Array.isArray(v));
  validEntries.sort((a, b) => a[0].localeCompare(b[0]));
  for (const [ym, byStu] of validEntries.slice(-RS_MAX_MONTHS)) {
    const bucket = Object.create(null);
    let sCnt = 0;
    for (const [sid, val] of Object.entries(byStu)) {
      if (sCnt >= RS_MAX_STUDENTS) break;
      if (!rsIsSafeId(sid)) continue;
      const num = Number(val);
      if (Number.isFinite(num) && num >= 0) { bucket[sid] = Math.min(31, Math.round(num)); sCnt++; }
    }
    out[ym] = bucket;
  }
  return out;
}

export function rsSanitizeSeparatePairs(rawPairs, validStuIds = null) {
  if (!Array.isArray(rawPairs)) return [];
  const seen = new Set(), out = [];
  for (const item of rawPairs) {
    if (out.length >= 60 || !Array.isArray(item) || item.length < 2) continue;
    const a = String(item[0] || '').trim(), b = String(item[1] || '').trim();
    if (!rsIsSafeId(a) || !rsIsSafeId(b) || a === b) continue;
    if (validStuIds && (!validStuIds.has(a) || !validStuIds.has(b))) continue;
    const [p1, p2] = a < b ? [a, b] : [b, a], key = `${p1}|${p2}`;
    if (!seen.has(key)) { seen.add(key); out.push([p1, p2]); }
  }
  return out;
}

export function rsSanitizeExtraClass(ec = {}, idx = 0, usedClassIds = null) {
  const totSess = Number.isFinite(Number(ec.totalSessions)) ? Math.min(365, Math.max(1, Math.round(Number(ec.totalSessions)))) : 8;
  const usedStuIds = new Set();
  const students = (Array.isArray(ec.students) ? ec.students : []).slice(0, RS_MAX_STUDENTS).map((s, sIdx) => ({
    id: rsCleanId(s?.id, 'ex', sIdx, usedStuIds),
    name: rsCleanStr(s?.name || `Học sinh ${sIdx + 1}`, 120),
    parentZalo: rsCleanStr(s?.parentZalo || '', 120),
    privateNote: rsCleanStr(s?.privateNote ?? s?.note ?? '', 600),
    attendedSessions: Number.isFinite(Number(s?.attendedSessions ?? s?.tutorSessions))
      ? Math.min(365, Math.max(0, Math.round(Number(s?.attendedSessions ?? s?.tutorSessions))))
      : totSess,
    testScore: rsCleanStr(s?.testScore ?? s?.math ?? '', 32),
    hwStatus: rsCleanStr(s?.hwStatus ?? s?.tutorHw ?? 'Làm đủ BTVN', 160),
    comment: rsCleanStr(s?.comment || 'Em nắm chắc kiến thức trọng tâm và làm bài tập đầy đủ.', 600),
    feeAdjust: Number.isFinite(Number(s?.feeAdjust)) ? Math.min(50_000_000, Math.max(-50_000_000, Math.round(Number(s.feeAdjust)))) : 0,
    feeAdjustNote: rsCleanStr(s?.feeAdjustNote || '', 200),
  }));
  return {
    id: rsCleanId(ec.id, 'ext', idx, usedClassIds),
    groupName: rsCleanStr(ec.groupName || ec.className || `Nhóm Học Thêm ${idx + 1}`, 140),
    scheduleNote: rsCleanStr(ec.scheduleNote || ec.schoolName || 'Ca dạy ngoài giờ', 160),
    teacherName: rsCleanStr(ec.teacherName || 'Giáo viên phụ trách', 120),
    sessionRate: Number.isFinite(Number(ec.sessionRate)) ? Math.min(50_000_000, Math.max(0, Math.round(Number(ec.sessionRate)))) : 120000,
    totalSessions: totSess,
    bankCode: rsCleanStr(ec.bankCode || 'VCB', 24),
    bankAccount: rsCleanStr(ec.bankAccount || '', 40),
    bankOwner: rsCleanStr(ec.bankOwner || '', 120),
    commentSeed: Math.max(0, Math.min(1024, Math.round(Number(ec.commentSeed) || 0))),
    students,
  };
}

export function rsSanitizeSchoolClass(c = {}, cIdx = 0, curYm = '2026-12', isV1 = false, usedClassIds = null) {
  const attendance = rsSanitizeAttendanceMap(c.attendance), absentOverrides = rsSanitizeOverridesMap(c.absentOverrides);
  const activeYm = /^\d{4}-\d{2}$/.test(c.activeYm) ? c.activeYm : curYm;
  const isMn = c.level === 'mamnon', isClsSample = Boolean(c.isSampleSeed), usedStuIds = new Set();

  const students = (Array.isArray(c.students) ? c.students : []).slice(0, RS_MAX_STUDENTS).map((s, sIdx) => {
    const sid = rsCleanId(s?.id, 's', sIdx, usedStuIds);
    const legAbs = Math.min(31, Math.max(0, Math.round(Number(s?.absentDays) || 0)));
    const curAtt = attendance[activeYm] && Object.hasOwn(attendance[activeYm], sid) ? attendance[activeYm][sid] : null;
    const hasOv = absentOverrides[activeYm] && Object.hasOwn(absentOverrides[activeYm], sid);
    if (isV1 && legAbs > 0 && !curAtt?.length && !hasOv) {
      if (!absentOverrides[activeYm]) absentOverrides[activeYm] = Object.create(null);
      absentOverrides[activeYm][sid] = legAbs;
    }
    const defComment = isMn ? MN_DEFAULT_COMMENTS[sIdx % MN_DEFAULT_COMMENTS.length] : pickNonDuplicateComment('T', sIdx);
    const reasons = Array.isArray(s?.starReasons) ? [...new Set(s.starReasons.slice(0, 8).map((x) => rsCleanStr(x, 48)).filter(Boolean))] : [];
    return {
      id: sid,
      isSample: s?.isSample !== undefined ? Boolean(s.isSample) : isClsSample,
      name: rsCleanStr(s?.name || `Học sinh ${sIdx + 1}`, 120),
      nickname: rsCleanStr(s?.nickname || '', 80),
      avatar: rsCleanStr(s?.avatar || CUBBY_AVATARS[sIdx % CUBBY_AVATARS.length], 16),
      dob: normalizeExcelDob(rsCleanStr(s?.dob || '', 24)),
      gender: rsCleanStr(s?.gender || '', 16),
      groupNo: Math.min(4, Math.max(1, Math.round(Number(s?.groupNo) || ((sIdx % 4) + 1)))),
      stars: Math.min(999, Math.max(0, Math.round(Number(s?.stars) || 0))),
      starReasons: reasons,
      parentZalo: rsCleanStr(s?.parentZalo || '', 120),
      privateNote: rsCleanStr(s?.privateNote ?? s?.note ?? '', 600),
      levelCode: ['T', 'H', 'C'].includes(s?.levelCode) ? s.levelCode : 'T',
      math: rsCleanStr(s?.math ?? '', 16),
      viet: rsCleanStr(s?.viet ?? '', 16),
      eng: rsCleanStr(s?.eng ?? '', 16),
      competency: rsCleanStr(s?.competency || 'Tự giác học tập, lễ phép và hòa đồng cùng bạn', 600),
      comment: rsCleanStr(s?.comment || defComment, 600),
      prevComment: rsCleanStr(s?.prevComment || '', 600),
      absentDays: legAbs,
      mnEat: rsCleanStr(s?.mnEat || 'Ăn hết suất, ngon miệng', 200),
      mnSleep: rsCleanStr(s?.mnSleep || 'Ngủ trưa sâu giấc, đúng giờ', 200),
      mnHygiene: rsCleanStr(s?.mnHygiene || 'Vệ sinh ngoan, vui vẻ', 200),
      mnStar: s?.mnStar !== false,
      medName: rsCleanStr(s?.medName || '', 200),
      medDose: rsCleanStr(s?.medDose || '', 200),
      medTime: rsCleanStr(s?.medTime || '10h30 (Sau ăn)', 120),
      medFollowUp: rsCleanStr(s?.medFollowUp || 'Bé uống thuốc ngoan, không nôn trớ, theo dõi sau uống ổn định', 240),
      medNote: rsCleanStr(s?.medNote || 'Cô đã cho con uống đúng liều phụ huynh gửi, chiều bố mẹ theo dõi thêm giúp cô nhé!', 400),
      weightKg: rsCleanStr(s?.weightKg ?? '', 16),
      heightCm: rsCleanStr(s?.heightCm ?? '', 16),
      ...sanitizeStudentV5Fields(s || {}),
    };
  });

  const rawTeams = Array.isArray(c.teamScores) && c.teamScores.length === 4 ? c.teamScores : [10, 10, 10, 10];
  const parsedGrade = Math.min(5, Math.max(1, Math.round(Number(c.grade) || 2)));
  return {
    id: rsCleanId(c.id, 'cls', cIdx, usedClassIds),
    level: isMn ? 'mamnon' : 'tieuhoc',
    grade: parsedGrade,
    isSampleSeed: isClsSample,
    textbook: ['kntt', 'canhdieu', 'ctst'].includes(c.textbook) ? c.textbook : 'kntt',
    chibiTheme: ['red_scarf', 'pink_aodai', 'sunflower_aodai', 'bear_bunny', 'astro_star'].includes(c.chibiTheme) ? c.chibiTheme : 'pink_aodai',
    weekendTheme: ['teacher_checklist', 'student_duo', 'red_scarf', 'pink_aodai', 'sunflower_aodai', 'bear_bunny', 'astro_star'].includes(c.weekendTheme) ? c.weekendTheme : '',
    schoolName: rsCleanStr(c.schoolName || (isMn ? 'Trường Mầm non' : 'Trường Tiểu học'), 140),
    className: rsCleanStr(c.className || (isMn ? 'Lớp Mẫu giáo' : `Lớp ${parsedGrade}A`), 100),
    teacherName: rsCleanStr(c.teacherName || 'Cô giáo chủ nhiệm', 120),
    measuredStandingUnder24m: Boolean(c.measuredStandingUnder24m),
    commentSeed: Math.max(0, Math.min(1024, Math.round(Number(c.commentSeed) || 0))),
    calledIds: Array.isArray(c.calledIds) ? c.calledIds.slice(0, 200).map(String).filter((id) => rsIsSafeId(id) && usedStuIds.has(id)) : [],
    separatePairs: rsSanitizeSeparatePairs(c.separatePairs, usedStuIds),
    teamScores: rawTeams.map((n) => Math.min(9999, Math.max(0, Math.round(Number(n) || 0)))),
    quizCustomRaw: rsCleanStr(c.quizCustomRaw || '', 4000),
    tvDirections: rsCleanStr(c.tvDirections || '', 600),
    timetableData: rsSanitizeTimetable(c.timetableData),
    activeYm,
    attendance,
    absentOverrides,
    students,
  };
}
