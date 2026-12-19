// 3-Color Staging Diff Engine v7.4.0 (Lossless 1-Tap Sample-Seed Replacement, Work-Photo Orphan Purge & CSDL .xlsx Updater)
import { detectSchoolColumns, ssExtractRowFields, ssKey } from './column-mapper.js';
import { pickDefaultStudentComment } from './comment-composer.js';
import { normalizeExcelDob, normalizeVnPhone, sanitizeStudentV5Fields, validateGrade2Score } from './grade2-tt27.js';
import { purgeClassOrphanWorkPhotos } from './roster-photo-idb.js';
import { rsSanitizeSeparatePairs } from './roster-sanitize.js';
import { normNfc } from './safe-dom.js';
import { CUBBY_AVATARS } from './seed-data.js';

export { detectSchoolColumns };

const SS_JUNK_ROW_RE = /^(tổng\s*(số|cộng)|danh\s*sách\s*có|người\s*lập|hiệu\s*trưởng|giáo\s*viên\s*chủ\s*nhiệm|ký\s*tên|ngày\s*\.\.\.|hà\s*nội,\s*ngày)/i;

export function recomputeStagingRowStatus(r, grade = 2) {
  if (r.matchedId && !r.matchedByMoet && r.matchedNameKey && ssKey(r.name) !== r.matchedNameKey) {
    r.matchedId = ''; r.matchedLabel = 'Học sinh mới';
  }
  const normDob = r.dob ? normalizeExcelDob(r.dob) : '';
  const warns = r.dupWarn ? [r.dupWarn] : [];
  if (r.name.trim().split(/\s+/).length < 2) warns.push('Tên chỉ có 1 từ — Cô kiểm tra Họ đệm');
  if (normDob && !/^\d{2}\/\d{2}\/\d{4}$/.test(normDob)) warns.push('Ngày sinh chuẩn dd/mm/yyyy');
  const vC = validateGrade2Score(r.viet, grade), mC = validateGrade2Score(r.math, grade);
  if (vC.warn) warns.push(`TV (${r.viet}): ${vC.warn}`);
  if (mC.warn) warns.push(`Toán (${r.math}): ${mC.warn}`);
  r.warnings = warns; r.roundedViet = vC.rounded || ''; r.roundedMath = mC.rounded || '';
  r.status = warns.length ? 'warn' : (r.matchedId ? 'merge' : 'new');
}

export function rematchStagingRows(rows, cls) {
  const byMoet = new Map(cls.students.filter((s) => s.moetId).map((s) => [s.moetId, s.id]));
  const byName = new Map(cls.students.map((s) => [ssKey(s.name), s.id]));
  rows.forEach((r) => { if (!r.matchedId) r.matchedId = (r.moetId && byMoet.get(r.moetId)) || byName.get(ssKey(r.name)) || ''; });
}

export function buildStagingDraft(parsedDoc, existingClass) {
  const sh = parsedDoc.sheets?.[parsedDoc.activeSheetIdx || 0] || { grid: [], row1Numbers: [] };
  const { dataStartIdx, colMap } = detectSchoolColumns(sh.grid, sh.row1Numbers);
  const existing = existingClass?.students || [], grade = existingClass?.grade || 2;
  const existingNameCounts = new Map();
  for (const s of existing) { const nk = ssKey(s.name); existingNameCounts.set(nk, (existingNameCounts.get(nk) || 0) + 1); }

  const rawExtracted = [];
  for (let r = dataStartIdx; r < sh.grid.length; r++) {
    const rowCells = sh.grid[r], joined = rowCells.join(' ').trim();
    if (!joined || SS_JUNK_ROW_RE.test(joined)) continue;
    const item = ssExtractRowFields(rowCells, colMap);
    if (!item.name || /^\d+$/.test(item.name) || /^(stt|họ và tên|họ đệm)$/i.test(item.name)) continue;
    rawExtracted.push({ ...item, srcRow: r + 1 });
  }

  const incomingNameCounts = new Map();
  for (const it of rawExtracted) { const nk = ssKey(it.name); incomingNameCounts.set(nk, (incomingNameCounts.get(nk) || 0) + 1); }

  const rows = rawExtracted.map((it, idx) => {
    const warnings = [], nk = ssKey(it.name);
    let matched = (it.moetId && existing.find((s) => s.moetId && s.moetId === it.moetId)) || null;
    if (!matched && it.dob) matched = existing.find((s) => ssKey(s.name) === nk && s.dob === it.dob) || null;
    const dupAmbiguous = (existingNameCounts.get(nk) || 0) > 1 || (incomingNameCounts.get(nk) || 0) > 1;
    if (!matched && !dupAmbiguous) matched = existing.find((s) => ssKey(s.name) === nk) || null;
    if (!matched && dupAmbiguous && existingNameCounts.has(nk)) warnings.push('Trùng họ tên trong lớp — Cô kiểm tra Ngày sinh / Mã ĐD để tránh gộp nhầm bé');
    if (it.name.split(/\s+/).length < 2) warnings.push('Tên chỉ có 1 từ — Cô kiểm tra lại Họ đệm');
    if (it.dob && !/^\d{2}\/\d{2}\/\d{4}$/.test(it.dob)) warnings.push('Ngày sinh chưa đúng chuẩn dd/mm/yyyy');
    const vCheck = validateGrade2Score(it.viet, grade), mCheck = validateGrade2Score(it.math, grade);
    if (vCheck.warn) warnings.push(`Tiếng Việt (${it.viet}): ${vCheck.warn}`);
    if (mCheck.warn) warnings.push(`Toán (${it.math}): ${mCheck.warn}`);
    return {
      draftId: `dr_${idx}`, checked: true, status: warnings.length ? 'warn' : (matched ? 'merge' : 'new'),
      matchedId: matched?.id || '', matchedNameKey: matched ? ssKey(matched.name) : '',
      matchedByMoet: Boolean(matched && it.moetId && matched.moetId === it.moetId),
      matchedLabel: matched ? `Khớp bé cũ (${matched.stars || 0}★ được giữ nguyên)` : 'Học sinh mới',
      dupWarn: (!matched && dupAmbiguous && existingNameCounts.has(nk)) ? 'Trùng họ tên trong lớp — Cô kiểm tra Ngày sinh / Mã ĐD' : '',
      warnings, roundedViet: vCheck.rounded || '', roundedMath: mCheck.rounded || '', ...it,
    };
  });
  return { sheetName: sh.name, colMap, rows };
}

function ssNewBlankStudent(i, idx, isSample = false) {
  return {
    id: `s_${Date.now()}_${idx}`, isSample, nickname: '', avatar: CUBBY_AVATARS[i % CUBBY_AVATARS.length],
    groupNo: (i % 4) + 1, stars: 0, starReasons: [], privateNote: '', absentDays: 0, eng: '',
    competency: 'Tự giác học tập, lễ phép và hòa đồng cùng bạn',
    mnEat: 'Ăn hết suất, ngon miệng', mnSleep: 'Ngủ trưa sâu giấc', mnHygiene: 'Vệ sinh ngoan, vui vẻ', mnStar: true,
    medName: '', medDose: '', medTime: '10h30 (Sau ăn)',
    medFollowUp: 'Bé uống thuốc ngoan, không nôn trớ, theo dõi sau uống ổn định',
    medNote: 'Cô đã cho con uống đúng liều phụ huynh gửi, chiều bố mẹ theo dõi thêm giúp cô nhé!',
    weightKg: '', heightCm: '',
  };
}

function pruneRemovedClassRefs(cls) {
  const keepIds = new Set(cls.students.map((s) => s.id));
  for (const mapObj of [cls.attendance, cls.absentOverrides]) {
    if (!mapObj || typeof mapObj !== 'object') continue;
    for (const ym of Object.keys(mapObj)) {
      const bucket = mapObj[ym];
      if (bucket && typeof bucket === 'object') for (const sid of Object.keys(bucket)) if (!keepIds.has(sid)) delete bucket[sid];
    }
  }
  cls.calledIds = (cls.calledIds || []).filter((id) => keepIds.has(id));
  cls.separatePairs = rsSanitizeSeparatePairs(cls.separatePairs, keepIds);
  purgeClassOrphanWorkPhotos(cls.id, keepIds).catch(() => {});
}

export function applyStagingToClass(cls, draftRows, mode = 'merge', opts = {}) {
  const selected = draftRows.filter((r) => r.checked && normNfc(r.name));
  const wasSampleSeed = Boolean(cls.isSampleSeed), keepSampleSeed = Boolean(opts.keepSampleSeed && wasSampleSeed);
  const byId = new Map(cls.students.map((s) => [s.id, s]));

  if (mode === 'replace') {
    const preservedReal = wasSampleSeed ? cls.students.filter((s) => s.isSample === false) : [], matchedRealIds = new Set();
    const imported = selected.map((r, i) => {
      const cand = r.matchedId ? byId.get(r.matchedId) : null;
      const prev = cand && (!wasSampleSeed || cand.isSample === false) ? cand : null;
      if (prev) matchedRealIds.add(prev.id);
      const tier = ['T', 'H', 'C'].includes(r.levelCode) ? r.levelCode : (prev?.levelCode || 'T');
      return {
        ...(prev || ssNewBlankStudent(preservedReal.length + i, i, false)), isSample: false,
        ...sanitizeStudentV5Fields({ ...(prev || {}), moetId: r.moetId || prev?.moetId || '', parentPhone: r.parentPhone || prev?.parentPhone || '', levelCode: tier }),
        name: normNfc(r.name), dob: normalizeExcelDob(r.dob || prev?.dob || ''), gender: normNfc(r.gender || prev?.gender || ''),
        parentZalo: normNfc(r.parentZalo || prev?.parentZalo || ''), viet: normNfc(r.viet || prev?.viet || ''), math: normNfc(r.math || prev?.math || ''),
        levelCode: tier, comment: normNfc(r.comment || prev?.comment || pickDefaultStudentComment(cls.level, tier, i)),
      };
    });
    cls.students = [...preservedReal.filter((s) => !matchedRealIds.has(s.id)), ...imported];
    cls.isSampleSeed = false;
    pruneRemovedClassRefs(cls);
    if (wasSampleSeed) { try { globalThis.localStorage?.removeItem?.('edu_roster_view_mode'); } catch { /* ignore */ } }
    return imported.length;
  }

  let changed = 0;
  selected.forEach((r, idx) => {
    const target = r.matchedId ? byId.get(r.matchedId) : null;
    if (target) {
      if (!keepSampleSeed) target.isSample = false;
      target.name = normNfc(r.name);
      if (r.moetId) target.moetId = normNfc(r.moetId);
      if (r.dob) target.dob = normalizeExcelDob(r.dob);
      if (r.gender) target.gender = normNfc(r.gender);
      if (r.parentPhone) target.parentPhone = normalizeVnPhone(r.parentPhone);
      if (r.parentZalo) target.parentZalo = normNfc(r.parentZalo);
      if (r.viet) target.viet = normNfc(r.viet);
      if (r.math) target.math = normNfc(r.math);
      if (['T', 'H', 'C'].includes(r.levelCode)) target.levelCode = r.levelCode;
      if (r.comment) target.comment = normNfc(r.comment);
    } else {
      const i = cls.students.length, tier = ['T', 'H', 'C'].includes(r.levelCode) ? r.levelCode : 'T';
      cls.students.push({
        ...ssNewBlankStudent(i, idx, keepSampleSeed), name: normNfc(r.name), dob: normalizeExcelDob(r.dob), gender: normNfc(r.gender),
        parentZalo: normNfc(r.parentZalo), viet: normNfc(r.viet), math: normNfc(r.math), levelCode: tier,
        comment: normNfc(r.comment || pickDefaultStudentComment(cls.level, tier, i)),
        ...sanitizeStudentV5Fields({ moetId: r.moetId, parentPhone: r.parentPhone, levelCode: tier }),
      });
    }
    changed++;
  });
  cls.isSampleSeed = keepSampleSeed;
  return changed;
}

export function buildCsdlRoundTripUpdates(parsedWb, cls) {
  const sh = parsedWb.sheets?.[parsedWb.activeSheetIdx || 0];
  if (!sh || !sh.path) throw new Error('NOT_OOXML_XLSX');
  const { dataStartIdx, colMap, row1Numbers } = detectSchoolColumns(sh.grid, sh.row1Numbers);
  const updates = [], matchedIds = new Set(), nameCnt = new Map();
  for (const s of cls.students) { const k = ssKey(s.name); nameCnt.set(k, (nameCnt.get(k) || 0) + 1); }
  const parseIntScore = (raw) => { const n = Number(String(raw ?? '').trim().replace(',', '.')); return Number.isFinite(n) && n >= 1 && n <= 10 ? Math.round(n) : ''; };

  for (let r = dataStartIdx; r < sh.grid.length; r++) {
    const row1 = row1Numbers[r], extr = ssExtractRowFields(sh.grid[r], colMap);
    if (!extr.name && !extr.moetId) continue;
    const nk = ssKey(extr.name);
    const st = (extr.moetId && cls.students.find((s) => s.moetId === extr.moetId))
      || (extr.dob && cls.students.find((s) => ssKey(s.name) === nk && s.dob === extr.dob))
      || ((nameCnt.get(nk) || 0) === 1 ? cls.students.find((s) => ssKey(s.name) === nk) : null);
    if (!st) continue;
    matchedIds.add(st.id);
    const pushIf = (colKey, val, isNum = false) => {
      if (colMap[colKey] !== undefined && val !== '' && val !== undefined) updates.push({ row1, colIdx: colMap[colKey], value: val, isNumber: isNum });
    };
    pushIf('vietTier', st.subjectsTHC?.vietTier || st.levelCode || 'T');
    pushIf('vietScore', parseIntScore(st.viet), true);
    pushIf('vietComment', st.comment);
    pushIf('mathTier', st.subjectsTHC?.mathTier || st.levelCode || 'T');
    pushIf('mathScore', parseIntScore(st.math), true);
    pushIf('mathComment', st.comment);
    pushIf('levelCode', st.levelCode || 'T');
    pushIf('comment', st.comment);
  }
  return { sheetPath: sh.path, sheetName: sh.name, matchedCount: matchedIds.size, updates };
}
