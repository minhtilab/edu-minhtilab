// v7.2.0 Batch-1 Complete Regression Suite — 36-Student Seed, Dual Grid/List, ClassDojo Star Reasons & Gift Redeem, Don't-Group-Together & ? Help
import assert from 'node:assert/strict';
import { migrateRosterState } from '../src/core/roster-db.js';
import { createInitialSeedState } from '../src/core/seed-data.js';
import { parseDelimitedTextGrid } from '../src/core/sheet-parser.js';
import { applyStagingToClass, buildStagingDraft } from '../src/core/smart-staging.js';
import { classifyChildGrowth } from '../src/core/who-growth.js';
import {
  addSeparatePairToClass, areStudentsSeparated, arrangeDoubleDesksRespectingPairs,
  assignGroupsRespectingPairs, removeSeparatePairFromClass,
} from '../src/plugins/01-roster-hub/pair-rules.js';
import {
  countVisibleByGroup, filterRosterStudents, hasActiveMonthOverride, readRosterViewPref,
  renderRosterGridHtml, resolveEffectiveRosterView, shortStudentTileName, writeRosterViewPref,
} from '../src/plugins/01-roster-hub/roster-grid.js';
import { renderSeatingMapHtml } from '../src/plugins/01-roster-hub/seating-map.js';
import {
  applyStarDeltaToStudent, awardTeamStars, isStarSoundEnabled,
  playStarChime, redeemStudentStars, setStarSoundEnabled, STAR_REASON_TAGS,
} from '../src/plugins/01-roster-hub/star-rewards.js';
import { drawSpecialCardToCanvas } from '../src/plugins/02-daily-card/special-panes.js';
import { buildA4PrintPagesHtml } from '../src/plugins/05-export-print/worksheet-maker.js';

const noopGrad = { addColorStop() {} };

// 1. 36-Student Grade-2 Sample Seed (4 Tổ x 9, Balanced Gender 4-5 Nam/Nữ per Tổ, 12 Birthday Months x 3, Per-Subject TT27, Future-Date Guard)
{
  const seed = migrateRosterState(createInitialSeedState(new Date('2027-01-03T08:00:00Z')));
  const cls = seed.classes[0];
  assert.equal(cls.id, 'cls_2a3');
  assert.equal(cls.isSampleSeed, true);
  assert.equal(cls.students.length, 36);

  for (const g of [1, 2, 3, 4]) {
    const gKids = cls.students.filter((s) => s.groupNo === g);
    assert.equal(gKids.length, 9);
    const boys = gKids.filter((s) => s.gender === 'Nam').length;
    assert.ok(boys >= 4 && boys <= 5, `Tổ ${g} must have balanced 4-5 Nam / 4-5 Nữ (got ${boys} Nam)`);
  }

  const janAtt = cls.attendance['2027-01'] || {};
  for (const days of Object.values(janAtt)) {
    assert.ok(days.every((d) => Number(d) <= 3), `No future-dated absences allowed after day 03: ${days}`);
  }

  for (let m = 1; m <= 12; m++) {
    const bdayKids = cls.students.filter((s) => Number(s.dob.split('/')[1]) === m);
    assert.equal(bdayKids.length, 3);
    const drawnTexts = [];
    const mockCtx = new Proxy({ measureText: (t) => ({ width: String(t).length * 22 }), createLinearGradient: () => noopGrad, fillText: (t) => drawnTexts.push(String(t)) }, {
      get(t, k) { return k in t ? t[k] : () => {}; }, set(t, k, v) { t[k] = v; return true; },
    });
    drawSpecialCardToCanvas({ width: 0, height: 0, getContext: () => mockCtx }, 'birthday', cls, { bdayMonth: m, bdayWish: 'Chúc mừng sinh nhật!' });
    for (const k of bdayKids) assert.ok(drawnTexts.some((t) => t.includes(k.name)));
  }

  const s5 = cls.students[4]; // Vũ Gia Hưng: math 9, viet 8
  assert.equal(s5.subjectsTHC.mathTier, 'T');
  assert.equal(s5.subjectsTHC.vietTier, 'H');
  assert.ok(classifyChildGrowth({ weightKg: Number(s5.weightKg), heightCm: Number(s5.heightCm), dob: s5.dob, gender: s5.gender, refDate: new Date('2026-12-16T00:00:00Z') }).status);
  assert.equal((buildA4PrintPagesHtml(cls, 'slips', 0).match(/class="edu-print-page"/g) || []).length, 9);
}

// 2. Lossless Legacy Upgrade, Manual Added Real-Student Protection, Demo-CSDL Flag & View-Pref Reset
{
  const legacy5 = migrateRosterState({
    schemaVersion: 5, activeClassId: 'cls_2a3',
    classes: [{ id: 'cls_2a3', isSampleSeed: true, level: 'tieuhoc', className: 'Lớp 2A3', schoolName: 'Trường Tiểu học Kim Đồng', students: [
      { id: 's1', name: 'Nguyễn Minh Khôi' }, { id: 's2', name: 'Trần Bảo Ngọc' }, { id: 's3', name: 'Lê Hoàng Bách' }, { id: 's4', name: 'Phạm Hà My' }, { id: 's5', name: 'Vũ Gia Hưng' },
    ] }],
  });
  assert.equal(legacy5.classes[0].students.length, 36);

  const cls = migrateRosterState(createInitialSeedState(new Date('2026-12-16T08:00:00Z'))).classes[0];
  applyStagingToClass(cls, [{ checked: true, name: 'Đỗ Ngọc Trâm', dob: '11/11/2019', gender: 'Nữ' }], 'merge', { keepSampleSeed: true });
  assert.equal(cls.isSampleSeed, true);
  assert.equal(cls.students.length, 37);

  cls.students.push({ ...cls.students[0], id: 's_real_manual', isSample: false, name: 'Lê Gia Huy', privateNote: 'Dị ứng hải sản', stars: 8 });
  const draft = buildStagingDraft(parseDelimitedTextGrid('STT\tHọ và tên\tNgày sinh\n1\tNguyễn Minh Khôi\t02/05/2019\n2\tĐặng Thảo Nguyên\t18/09/2019'), { grade: 2, level: 'tieuhoc', students: cls.students.filter((s) => !s.isSample) });
  applyStagingToClass(cls, draft.rows, 'replace');
  assert.equal(cls.isSampleSeed, false);
  assert.equal(cls.students.length, 3);
  assert.equal(cls.students[0].name, 'Lê Gia Huy');
  assert.equal(cls.students[0].privateNote, 'Dị ứng hải sản');
  assert.equal(cls.students[1].moetId, '');
}

// 3. ClassDojo Star Reasons, Team +1 Star, Offline Web Audio Toggle & -1 / Redeem 10-20 Stars
{
  const fakeStore = (() => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; })();
  assert.equal(isStarSoundEnabled(fakeStore), true);
  setStarSoundEnabled(false, fakeStore);
  assert.equal(isStarSoundEnabled(fakeStore), false);
  assert.equal(playStarChime('award'), false);

  const cls = migrateRosterState(createInitialSeedState(new Date('2026-12-16T08:00:00Z'))).classes[0];
  const st0 = cls.students[0];
  st0.stars = 19;
  st0.starReasons = [];
  applyStarDeltaToStudent(st0, 1, STAR_REASON_TAGS[1]);
  applyStarDeltaToStudent(st0, 1, STAR_REASON_TAGS[0]);
  assert.equal(st0.stars, 21);
  assert.deepEqual(st0.starReasons.slice(0, 2), ['Phát biểu giỏi', 'Chữ sạch đẹp']);

  applyStarDeltaToStudent(st0, -1);
  assert.equal(st0.stars, 20);
  assert.equal(redeemStudentStars(st0, 25), false);
  assert.equal(redeemStudentStars(st0, 20), true);
  assert.equal(st0.stars, 0);
  assert.equal(st0.starReasons[0], 'Phát biểu giỏi', 'Redeeming stars must preserve positive praise tags for weekly cards');

  const teamBefore = cls.teamScores[0];
  const rewardedG1 = awardTeamStars(cls, 1, '2026-12-16', 'Thi đua Tổ 1');
  assert.equal(rewardedG1, 9);
  assert.equal(cls.teamScores[0], teamBefore + 1);
}

// 4. "Don't Group Together" ("Tách cặp hay nói chuyện riêng") Bounded Solver & Compact ? Help on Real Classes
{
  const cls = migrateRosterState(createInitialSeedState(new Date('2026-12-16T08:00:00Z'))).classes[0];
  cls.isSampleSeed = false;
  assert.equal(addSeparatePairToClass(cls, 's1', 's1').ok, false);
  assert.equal(addSeparatePairToClass(cls, 's1', 's2').ok, true);
  assert.equal(addSeparatePairToClass(cls, 's2', 's1').ok, false);
  assert.equal(addSeparatePairToClass(cls, 's3', 's7').ok, true);
  assert.equal(addSeparatePairToClass(cls, 's10', 's14').ok, true);
  assert.equal(areStudentsSeparated(cls, 's2', 's1'), true);

  const grpRes = assignGroupsRespectingPairs(cls, 4, { shuffle: true });
  assert.equal(grpRes.unresolvedCount, 0);
  for (const [a, b] of [['s1', 's2'], ['s3', 's7'], ['s10', 's14']]) {
    const gA = cls.students.find((s) => s.id === a).groupNo;
    const gB = cls.students.find((s) => s.id === b).groupNo;
    assert.notEqual(gA, gB, `Separated pair ${a}-${b} must land in different discussion groups`);
  }

  const deskRes = arrangeDoubleDesksRespectingPairs(cls, { alternateGender: true });
  assert.equal(deskRes.unresolvedDeskCount, 0);
  for (const g of [1, 2, 3, 4]) {
    const gList = cls.students.filter((s) => s.groupNo === g);
    for (let p = 0; p < gList.length; p += 2) {
      if (gList[p + 1]) assert.equal(areStudentsSeparated(cls, gList[p].id, gList[p + 1].id), false);
    }
  }

  const tinyStudents = cls.students.slice(0, 3).map((s) => ({ ...s }));
  const [idA, idB, idC] = tinyStudents.map((s) => s.id);
  const tinyCls = { ...cls, students: tinyStudents, separatePairs: [[idA, idB], [idB, idC], [idA, idC]] };
  const impRes = assignGroupsRespectingPairs(tinyCls, 2, { shuffle: true });
  assert.ok(impRes.unresolvedCount >= 1);

  removeSeparatePairFromClass(cls, 's1|s2');
  assert.equal(areStudentsSeparated(cls, 's1', 's2'), false);

  const seatCollapsed = renderSeatingMapHtml(cls, null, false);
  assert.ok(seatCollapsed.includes('id="btn-seat-help"') && !seatCollapsed.includes('Góc nhìn từ bục giảng'));
  assert.ok(renderSeatingMapHtml(cls, null, true).includes('Góc nhìn từ bục giảng'));

  cls.absentOverrides = Object.assign(Object.create(null), { '2026-12': Object.assign(Object.create(null), { ghost_deleted_id: 2 }) });
  assert.equal(hasActiveMonthOverride(cls, '2026-12'), false);

  const fakeStore = (() => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; })();
  assert.equal(resolveEffectiveRosterView(cls, readRosterViewPref(fakeStore)), 'grid');
  writeRosterViewPref('list', fakeStore);
  assert.equal(resolveEffectiveRosterView(cls, readRosterViewPref(fakeStore)), 'list');
  assert.equal(shortStudentTileName('Nguyễn Minh Khôi'), 'Minh Khôi');
  const filtered = filterRosterStudents(cls, 'Nguyễn');
  const gridFilteredHtml = renderRosterGridHtml(cls, filtered, { attendDate: '2026-12-16', groupFilter: 0, hasQuery: true });
  assert.ok(!gridFilteredHtml.includes('0/0') && gridFilteredHtml.includes('data-team-star="'));
  assert.equal(countVisibleByGroup(filterRosterStudents(cls, '')).reduce((a, b) => a + b, 0), 36);
}
console.log('ALL V7.2.0 BATCH-1 (36-STUDENT SEED + 4-GROUP GRID + CLASSDOJO STARS/REDEEM + PAIR SEPARATION + COMPACT HELP) TESTS PASSED!');
