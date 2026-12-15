// Hanoi CSDL / eNetViet 2-Tier Merged-Header Column Detector & Positional Row Extractor
import { normalizeExcelDob, normalizeVnPhone } from './grade2-tt27.js';
import { normNfc } from './safe-dom.js';
import { stripAccentsAscii } from './vietqr-emv.js';

export function ssKey(s = '') {
  return stripAccentsAscii(normNfc(s)).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function detectSchoolColumns(grid = [], row1Numbers = []) {
  let headerIdx = -1, bestHits = 0;
  for (let r = 0; r < Math.min(grid.length, 18); r++) {
    const joined = grid[r].map(ssKey).join(' | ');
    let hits = 0;
    if (/\b(ho va ten|ho ten|ho dem|ten hoc sinh)\b/.test(joined)) hits += 3;
    if (/\b(ngay sinh|nam sinh|gioi tinh)\b/.test(joined)) hits += 2;
    if (/\b(ma dinh danh|ma bo gd|ma hoc sinh|ma hs|stt)\b/.test(joined)) hits += 2;
    if (/\b(toan|tieng viet|diem|muc dat|nhan xet|sdt|dien thoai)\b/.test(joined)) hits += 2;
    if (hits > bestHits) { bestHits = hits; headerIdx = r; }
  }

  const colMap = {};
  if (headerIdx >= 0 && bestHits >= 3) {
    const nextRow = grid[headerIdx + 1] || [];
    const nextJoined = nextRow.map(ssKey).join(' | ');
    const hasTwoTier = /\b(muc dat|diem ktdk|diem kt|noi dung nhan xet)\b/.test(nextJoined) && !/^\d+$/.test((nextRow[0] || '').trim());
    const dataStartIdx = hasTwoTier ? headerIdx + 2 : headerIdx + 1;
    const width = Math.max(grid[headerIdx].length, nextRow.length);

    for (let c = 0; c < width; c++) {
      const top = ssKey(grid[headerIdx][c] || ''), sub = hasTwoTier ? ssKey(nextRow[c] || '') : '';
      const full = `${top} ${sub}`.trim();
      if (!full) continue;
      if (colMap.moetId === undefined && /\b(ma dinh danh|ma bo|ma hoc sinh|ma hs)\b/.test(full)) colMap.moetId = c;
      else if (colMap.lastName === undefined && /\b(ho dem|ho va ten dem|ho lot)\b/.test(full)) colMap.lastName = c;
      else if (colMap.firstName === undefined && (top === 'ten' || sub === 'ten') && colMap.lastName !== undefined) colMap.firstName = c;
      else if (colMap.fullName === undefined && /\b(ho va ten|ho ten|ten hoc sinh|hoc sinh)\b/.test(full)) colMap.fullName = c;
      else if (colMap.dob === undefined && /\b(ngay sinh|sinh ngay|nam sinh)\b/.test(full)) colMap.dob = c;
      else if (colMap.gender === undefined && /\b(gioi tinh|nam nu)\b/.test(full)) colMap.gender = c;
      else if (colMap.femaleMark === undefined && (top === 'nu' || sub === 'nu')) colMap.femaleMark = c;
      else if (colMap.parentPhone === undefined && /\b(sdt|so dien thoai|dien thoai|nhan tin|enetviet)\b/.test(full)) colMap.parentPhone = c;
      else if (colMap.parentZalo === undefined && /\b(phu huynh|ho ten cha|ho ten me|zalo)\b/.test(full)) colMap.parentZalo = c;
      else if (/\b(tieng viet|mon tv)\b/.test(top) || /\bdiem tieng viet\b/.test(full)) {
        if (/\bmuc\b/.test(sub) && colMap.vietTier === undefined) colMap.vietTier = c;
        else if (/\bnhan xet\b/.test(sub) && colMap.vietComment === undefined) colMap.vietComment = c;
        else if (colMap.vietScore === undefined && (/\bdiem\b/.test(full) || !hasTwoTier)) colMap.vietScore = c;
      } else if (/\btoan\b/.test(top) || /\bdiem toan\b/.test(full)) {
        if (/\bmuc\b/.test(sub) && colMap.mathTier === undefined) colMap.mathTier = c;
        else if (/\bnhan xet\b/.test(sub) && colMap.mathComment === undefined) colMap.mathComment = c;
        else if (colMap.mathScore === undefined && (/\bdiem\b/.test(full) || !hasTwoTier)) colMap.mathScore = c;
      } else if (colMap.levelCode === undefined && /\b(muc dat|xep loai|danh gia)\b/.test(full)) colMap.levelCode = c;
      else if (colMap.comment === undefined && /\b(nhan xet)\b/.test(full)) colMap.comment = c;
    }
    return { headerIdx, dataStartIdx, colMap, row1Numbers };
  }
  return { headerIdx: -1, dataStartIdx: 0, colMap: { autoInfer: true }, row1Numbers };
}

export function ssExtractRowFields(cells, colMap) {
  if (colMap.autoInfer) {
    const clean = cells.map((x) => normNfc(x)).filter(Boolean);
    let name = '', dob = '', gender = '', parentPhone = '', moetId = '';
    for (const token of clean) {
      const stripped = token.replace(/^\d+[.)]\s*/, '').trim();
      if (!stripped || /^\d{1,2}$/.test(stripped)) continue;
      if (!moetId && /^\d{10,12}$/.test(stripped) && !/^0[35789]/.test(stripped)) moetId = stripped;
      else if (!parentPhone && normalizeVnPhone(stripped)) parentPhone = normalizeVnPhone(stripped);
      else if (!dob && (/^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}$/.test(stripped) || /^\d{5}$/.test(stripped))) dob = normalizeExcelDob(stripped);
      else if (!gender && /^(nam|nữ|nu)$/i.test(stripped)) gender = /^nữ|nu$/i.test(stripped) ? 'Nữ' : 'Nam';
      else if (!name && /\p{L}/u.test(stripped)) name = stripped;
    }
    return { name, dob, gender, parentPhone, parentZalo: '', moetId, viet: '', math: '', levelCode: '', comment: '' };
  }

  const pick = (k) => (colMap[k] !== undefined ? normNfc(cells[colMap[k]] || '') : '');
  const full = colMap.lastName !== undefined && colMap.firstName !== undefined
    ? `${pick('lastName')} ${pick('firstName')}`.replace(/\s+/g, ' ').trim()
    : pick('fullName');
  let dob = normalizeExcelDob(pick('dob')), gender = pick('gender');
  const femVal = pick('femaleMark');
  if (femVal) {
    if (!gender) gender = 'Nữ';
    if (!dob && /\d/.test(femVal)) dob = normalizeExcelDob(femVal);
  } else if (!gender && colMap.femaleMark !== undefined && full) gender = 'Nam';
  if (/^nu|nữ|f$/i.test(gender)) gender = 'Nữ';
  else if (/^nam|m$/i.test(gender)) gender = 'Nam';

  const tierRaw = (pick('levelCode') || pick('vietTier') || pick('mathTier')).toUpperCase();
  const levelCode = ['T', 'H', 'C'].includes(tierRaw) ? tierRaw : (tierRaw === 'HTT' ? 'T' : tierRaw === 'HT' ? 'H' : tierRaw === 'CHT' ? 'C' : '');
  return {
    moetId: pick('moetId').replace(/\s+/g, ''),
    name: full.replace(/^\d+[.)]\s*/, '').trim(),
    dob, gender,
    parentPhone: normalizeVnPhone(pick('parentPhone')),
    parentZalo: pick('parentZalo'),
    viet: pick('vietScore'),
    math: pick('mathScore'),
    levelCode,
    comment: pick('comment') || pick('vietComment') || pick('mathComment'),
  };
}
