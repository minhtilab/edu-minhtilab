// v7.3.0 Regression Suite — 55-Inch Classroom TV Batch 2: Giant Board Directions, +1m/+30s & Offline Focus Music, 12 SGK Quiz Packs & Shuffle, 4-Team TV Star Board & Fair 36-Student Duck Race
import assert from 'node:assert/strict';
import { consumeFreshUndo, getUndoInfo, isAbsentOnDate, migrateRosterState, mutateRoster, performUndo } from '../src/core/roster-db.js';
import { createInitialSeedState } from '../src/core/seed-data.js';
import { STAR_REASON_TAGS } from '../src/plugins/01-roster-hub/star-rewards.js';
import {
  getTvAudioDebugState, isFocusMusicPlaying, readTvSoundMuted,
  startFocusMusic, stopAllTvAudio, toggleFocusMusic, writeTvSoundMuted,
} from '../src/plugins/03-classroom-tv/tv-audio.js';
import {
  BOARD_DIRECTION_TEMPLATES, CLASS_SIGNALS, parseCustomQuizBoxes,
  renderBoardLinesHtml, renderTvModeBodyHtml, splitBoardDirectionLines,
} from '../src/plugins/03-classroom-tv/tv-games.js';
import { pickFairDuckRacers, QUIZ_PRESETS, resolveQuizKey, shuffleBoxOrder } from '../src/plugins/03-classroom-tv/tv-quiz-bank.js';
import {
  applyTvStarAward, applyTvTeamAward, renderTvStarBoardHtml,
  retagTvAwardReason, TV_STAR_REASONS,
} from '../src/plugins/03-classroom-tv/tv-star-board.js';

await Promise.resolve();
await Promise.resolve();

// 1. 12 Grade-2 SGK Quiz Packs (6 Math + 6 Vietnamese) + Preschool + Custom Quiz False-Positive & Duplicate-Lucky Guards
{
  const allKeys = Object.keys(QUIZ_PRESETS);
  const g2MathKeys = allKeys.filter((k) => k.startsWith('g2_toan_'));
  const g2TvKeys = allKeys.filter((k) => k.startsWith('g2_tv_'));
  assert.equal(g2MathKeys.length, 6, 'Must provide 6 Grade-2 Math SGK packs');
  assert.equal(g2TvKeys.length, 6, 'Must provide 6 Grade-2 Vietnamese SGK packs');
  assert.ok(allKeys.includes('mamnon_do'), 'Must preserve Preschool riddle pack');

  for (const [key, pack] of Object.entries(QUIZ_PRESETS)) {
    assert.equal(pack.items.length, 6, `Pack ${key} must have exactly 6 boxes`);
    assert.equal(pack.items.filter((x) => x.lucky).length, 1, `Pack ${key} must have exactly 1 Lucky Box`);
    for (const item of pack.items) {
      assert.ok(item.q.length >= 10 && item.a.length >= 2, `Pack ${key} has empty Q/A`);
    }
  }

  assert.equal(resolveQuizKey('tieuhoc_toan', 'tieuhoc'), 'g2_toan_cong100');
  assert.equal(resolveQuizKey('tieuhoc_tv', 'tieuhoc'), 'g2_tv_sx_chtr');
  assert.equal(resolveQuizKey('', 'mamnon'), 'mamnon_do');

  // Word problem containing "thưởng" MUST NOT become a false-positive Lucky Box, and <6 lines with 1 lucky box MUST NOT duplicate Lucky Boxes
  const customWithThuong = parseCustomQuizBoxes(
    'Cô chia đều 40 quyển vở thưởng cho 5 nhóm. Mỗi nhóm mấy quyển? | 8 quyển\nÔ quà may mắn đặc biệt! | +2 điểm',
    'mamnon_do'
  );
  assert.equal(customWithThuong.length, 6);
  assert.equal(customWithThuong[0].lucky, false, '"thưởng" in math word problem must not auto-reveal answer as Lucky Box');
  assert.equal(customWithThuong.filter((b) => b.lucky).length, 1, '<6 custom lines with 1 lucky box must pad only non-lucky questions');
  assert.ok(customWithThuong.some((b) => b.q.includes('Thỏ') || b.q.includes('Đèn giao thông')), 'Preschool fallback must pad Preschool riddles');

  // Lucky Box MUST move to a different box position on every shuffle click
  const baseBoxes = QUIZ_PRESETS.g2_toan_nhan25.items;
  let order = [0, 1, 2, 3, 4, 5];
  for (let round = 0; round < 30; round++) {
    const prevLuckySlot = order.findIndex((idx) => baseBoxes[idx].lucky);
    const nextOrder = shuffleBoxOrder(order, baseBoxes);
    assert.deepEqual([...nextOrder].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5]);
    const nextLuckySlot = nextOrder.findIndex((idx) => baseBoxes[idx].lucky);
    assert.notEqual(nextLuckySlot, prevLuckySlot, 'Shuffle must relocate Lucky Box so students cannot memorize its slot');
    order = nextOrder;
  }
}

// 2. Unbiased 36-Student Duck Race Sampling & Group Clamp (1..4)
{
  const raw = createInitialSeedState(new Date('2026-12-16T08:00:00Z'));
  raw.classes[0].students[0].groupNo = 7;
  const cls = migrateRosterState(raw).classes[0];
  assert.equal(cls.students[0].groupNo, 4, 'groupNo > 4 in imported JSON must clamp safely to 4');
  const present = cls.students.filter((s) => !isAbsentOnDate(cls, s.id, '2026-12-16'));
  assert.equal(present.length, 34);

  const backHalfIds = new Set(present.slice(17).map((s) => s.id));
  let backHalfPicks = 0, totalPicks = 0;
  for (let t = 0; t < 150; t++) {
    const { racers } = pickFairDuckRacers(present, new Set(), 6);
    assert.equal(racers.length, 6);
    assert.equal(new Set(racers.map((r) => r.id)).size, 6);
    for (const r of racers) {
      totalPicks++;
      if (backHalfIds.has(r.id)) backHalfPicks++;
    }
  }
  const ratio = backHalfPicks / totalPicks;
  assert.ok(ratio > 0.38 && ratio < 0.62, `Expected unbiased ~0.50 back-half sampling across 34 students, got ${ratio.toFixed(3)}`);

  const called = new Set();
  for (let turn = 0; turn < present.length; turn++) {
    const { racers, didResetPool } = pickFairDuckRacers(present, called, 6);
    assert.equal(didResetPool, false);
    assert.ok(racers.every((r) => !called.has(r.id)));
    called.add(racers[0].id);
  }
  assert.equal(called.size, 34);
  const afterAllCalled = pickFairDuckRacers(present, called, 6);
  assert.equal(afterAllCalled.didResetPool, true);
  assert.equal(afterAllCalled.racers.length, 6);
}

// 3. Giant "Nhiệm Vụ Trên Bảng" Persistence, Line Splitting, XSS Escaping & Default Signal Restore
{
  assert.equal(BOARD_DIRECTION_TEMPLATES.length, 3);
  const multi = splitBoardDirectionLines('1. Mở SGK Toán trang 48\n2. Làm Bài 1, Bài 2\n3. Soát lại bài', CLASS_SIGNALS[0].rule);
  assert.deepEqual(multi, ['1. Mở SGK Toán trang 48', '2. Làm Bài 1, Bài 2', '3. Soát lại bài']);
  assert.equal(splitBoardDirectionLines('', CLASS_SIGNALS[2].rule).length, 3);

  const escapedHtml = renderBoardLinesHtml('1. Mở trang 48 <script>alert(1)</script>', '');
  assert.equal(escapedHtml.includes('<script>'), false);
  assert.ok(escapedHtml.includes('&lt;script&gt;'));

  const rawState = createInitialSeedState(new Date('2026-12-16T08:00:00Z'));
  rawState.classes[0].tvDirections = '1. Mở SGK Tiếng Việt trang 62\n2. Luyện đọc đoạn 1 & 2';
  const migrated = migrateRosterState(rawState);
  assert.equal(migrated.classes[0].tvDirections, '1. Mở SGK Tiếng Việt trang 62\n2. Luyện đọc đoạn 1 & 2');

  const sigHtml = renderTvModeBodyHtml({
    tvMode: 'signal', cls: migrated.classes[0], sigIdx: 2, remainSec: 450,
    timerOn: true, focusMusicOn: true, editingDirections: true,
  });
  assert.ok(sigHtml.includes('id="tv-add-1m"') && sigHtml.includes('id="tv-add-30s"') && sigHtml.includes('id="tv-focus-music-btn"'));
  assert.ok(sigHtml.includes('id="tv-dir-inp"') && sigHtml.includes('id="tv-reset-dir-btn"'));
}

// 4. Offline Focus Music Box Lifecycle & Zero-Leak Teardown
{
  const fakeStore = (() => {
    const m = new Map();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  })();
  assert.equal(readTvSoundMuted(fakeStore), false);
  assert.equal(startFocusMusic(false, () => true), true);
  assert.equal(isFocusMusicPlaying(), true);

  writeTvSoundMuted(true, fakeStore);
  assert.equal(readTvSoundMuted(fakeStore), true);
  assert.equal(isFocusMusicPlaying(), false);
  assert.deepEqual(getTvAudioDebugState(), { focusPlaying: false, activeNodes: 0 });

  writeTvSoundMuted(false, fakeStore);
  assert.equal(toggleFocusMusic(false, () => true), true);
  assert.equal(isFocusMusicPlaying(), true);
  stopAllTvAudio();
  assert.equal(isFocusMusicPlaying(), false);
}

// 5. TV 4-Team Student Star Board Sync with v7.2.0 starReasons, Mobile .is-all/.is-team Chips & Undo Preservation
{
  assert.deepEqual(TV_STAR_REASONS, STAR_REASON_TAGS, 'TV Star Board reason tags must match v7.2.0 Roster Hub starReasons');
  const cls = migrateRosterState(createInitialSeedState(new Date('2026-12-16T08:00:00Z'))).classes[0];
  const st0 = cls.students[0];
  const prevStars = st0.stars;

  applyTvStarAward(st0, 'Làm bài nhanh');
  assert.equal(st0.stars, prevStars + 1);
  assert.equal(st0.starReasons[0], 'Làm bài nhanh');

  retagTvAwardReason(cls, [st0.id], 'Giúp đỡ bạn');
  assert.equal(st0.stars, prevStars + 1);
  assert.equal(st0.starReasons[0], 'Giúp đỡ bạn');

  mutateRoster((s) => { applyTvStarAward(s.classes[0].students[0], 'Phát biểu giỏi'); }, { undoLabel: 'Thưởng sao TV' });
  assert.equal(getUndoInfo(), 'Thưởng sao TV');
  consumeFreshUndo();
  performUndo();
  assert.equal(getUndoInfo(), null);

  const prevTeam2Score = cls.teamScores[1];
  const awardedIds = applyTvTeamAward(cls, 2, '2026-12-16', 'Giữ trật tự');
  assert.equal(awardedIds.length, 8);
  assert.equal(cls.teamScores[1], prevTeam2Score + 1);

  const boardHtml = renderTvStarBoardHtml(cls, '2026-12-16', {
    selectedReason: 'Giữ trật tự',
    groupFilter: 0,
    spotlight: { kind: 'student', studentId: st0.id, targetIds: [st0.id], reason: 'Giúp đỡ bạn' },
  });
  assert.equal((boardHtml.match(/data-tv-star-stu="/g) || []).length, 36);
  assert.equal((boardHtml.match(/data-tv-star-team="/g) || []).length, 4);
  assert.ok(boardHtml.includes('edu-group-chip is-all') && boardHtml.includes('edu-group-chip is-team'));
  assert.ok(boardHtml.includes('CÔ KHEN NGỢI TRƯỚC LỚP'));
  assert.ok(renderTvStarBoardHtml({ ...cls, students: [] }, '2026-12-16', {}).includes('u-empty-state'));

  const xssBoard = renderTvStarBoardHtml({
    ...cls,
    students: [{ id: 'x"><svg onload=1>', name: 'Bé <script>Evil</script>', avatar: '<img>', groupNo: 1, stars: 2 }],
  }, '2026-12-16', {});
  assert.equal(xssBoard.includes('<script>') || xssBoard.includes('<svg onload'), false);
}
console.log('ALL V7.3.0 55-INCH CLASSROOM TV (BOARD DIRECTIONS, FOCUS MUSIC, 12 SGK QUIZ PACKS, 4-TEAM STAR BOARD & FAIR DUCK RACE) TESTS PASSED!');
