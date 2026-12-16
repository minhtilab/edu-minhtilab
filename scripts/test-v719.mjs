// v7.1.9 Regression Suite — Verifies All 6 Dual-Track Bugs + All 7 Subagent Critique Edge Cases & Zero-CLS Invariants
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cancelCanvasChibiJob } from '../src/core/chibi-assets.js';
import { MN_DEFAULT_COMMENTS } from '../src/core/comment-composer.js';
import * as geoBridge from '../src/core/geo-bridge.js';
import { consumeFreshUndo, getActiveClass, getUndoInfo, migrateRosterState, mutateRoster } from '../src/core/roster-db.js';
import { createInitialSeedState } from '../src/core/seed-data.js';
import { applyStagingToClass } from '../src/core/smart-staging.js';
import { renderTvModeBodyHtml } from '../src/plugins/03-classroom-tv/tv-games.js';
import { buildStudentCardSpec } from '../src/plugins/04-student-cards/card-specs.js';
import { renderStudentEditorFieldsHtml } from '../src/plugins/04-student-cards/editor-pane.js';
import { buildA4PreviewHtml, buildA4PrintPagesHtml } from '../src/plugins/05-export-print/worksheet-maker.js';
import { syncClassLevelDefaults } from '../src/plugins/07-settings/actions.js';

const PLUGINS = [
  { id: 'roster-hub', hash: 'lop', order: 1 },
  { id: 'daily-card', hash: 'zalo', order: 2 },
  { id: 'classroom-tv', hash: 'tv', order: 3 },
  { id: 'student-cards', hash: 'khen', order: 4 },
  { id: 'export-print', hash: 'in-a4', order: 5 },
  { id: 'extra-class', hash: 'hoc-them', order: 6 },
  { id: 'settings', hash: 'cai-dat', order: 7 },
];

// 1. [Bug #1 + Subagent A #2] Exact-Set Preschool <-> Primary Comment Sync, Preschool Staging Import & Medicine Isolation
{
  const seeded = migrateRosterState(createInitialSeedState());
  const cls = seeded.classes[0];
  cls.students[1].comment = 'Hôm nay Bống rất ngoan, cô muốn tặng thêm 1 Hoa Bé Ngoan riêng cho con!';

  assert.equal(syncClassLevelDefaults(cls, 'mamnon'), true);
  assert.equal(cls.level, 'mamnon');
  assert.equal(cls.students[0].comment.includes('kiến thức trọng tâm'), false);
  assert.equal(cls.students[1].comment, 'Hôm nay Bống rất ngoan, cô muốn tặng thêm 1 Hoa Bé Ngoan riêng cho con!');

  // Test all 4 MN_DEFAULT_COMMENTS convert back cleanly on mamnon -> tieuhoc without touching custom note
  cls.students[0].comment = MN_DEFAULT_COMMENTS[1];
  cls.students[2].comment = MN_DEFAULT_COMMENTS[3];
  assert.equal(syncClassLevelDefaults(cls, 'tieuhoc'), true);
  assert.equal(cls.students[0].comment.includes('khoanh tay chào cô'), false);
  assert.equal(cls.students[2].comment.includes('múa hát'), false);
  assert.equal(cls.students[1].comment, 'Hôm nay Bống rất ngoan, cô muốn tặng thêm 1 Hoa Bé Ngoan riêng cho con!');

  // Staging import into a Preschool class must assign Preschool comments (never Primary TT27)
  syncClassLevelDefaults(cls, 'mamnon');
  applyStagingToClass(cls, [{ checked: true, name: 'Đỗ Gia Hân', dob: '10/10/2021', gender: 'Nữ' }], 'merge');
  const imported = cls.students[cls.students.length - 1];
  assert.equal(imported.comment.includes('kiến thức trọng tâm'), false);

  // Medicine card isolation
  const st0 = cls.students[0];
  st0.mnHygiene = 'Vệ sinh ngoan, vui vẻ';
  st0.comment = 'Cô tặng con Hoa Bé Ngoan tuần này nhé!';
  st0.medName = 'Siro Prospan';
  st0.medFollowUp = 'Bé uống ngoan, sau 30 phút không ho';
  st0.medNote = 'Chiều bố mẹ đón nhớ cho con uống tiếp cữ tối nhé!';
  const medJoined = buildStudentCardSpec(cls, st0, 0, { subMode: 'medicine' }).lines.join('\n');
  assert.equal(medJoined.includes('Vệ sinh ngoan') || medJoined.includes('Hoa Bé Ngoan'), false);
  assert.ok(medJoined.includes('Siro Prospan') && medJoined.includes('sau 30 phút không ho'));
  const medEd = renderStudentEditorFieldsHtml(cls, st0, 'medicine');
  assert.ok(medEd.includes('id="med-followup"') && medEd.includes('id="med-note"'));
}

// 2. [Bugs #2 & #3 + Subagent A #3 & #6] Cross-Tab target="_blank" rel="noopener" Empty sessionStorage + /en/ Studio Launch
{
  const makeStore = () => {
    const m = new Map();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  };
  const tab1Session = makeStore(), sharedLocal = makeStore();
  geoBridge.persistActiveTab('classroom-tv', tab1Session, sharedLocal);
  geoBridge.persistActiveTab('settings', tab1Session, sharedLocal);

  // Simulate brand-new target="_blank" rel="noopener" tab with completely empty sessionStorage
  const newTabEmptySession = makeStore();
  assert.equal(geoBridge.readLastWorkTab(PLUGINS, newTabEmptySession, sharedLocal), 'classroom-tv');

  let launchedTab = null, pushedUrl = null;
  const handlers = new Map();
  const fakeHdr = { className: '', innerHTML: '', querySelector: (sel) => (sel === '#btn-launch-vi-studio' ? { addEventListener: (ev, fn) => handlers.set(ev, fn) } : null) };
  const fakeDoc = { documentElement: { lang: 'en' }, querySelector: () => ({ getAttribute: () => 'https://edu.minhtilab.com/vi/' }), createElement: () => fakeHdr };
  const loc = { origin: 'https://edu.minhtilab.com', pathname: '/en/', search: '', hash: '' };
  const hist = { state: null, pushState(st, _t, url) { this.state = st; pushedUrl = url; const u = new URL(url, loc.origin); loc.pathname = u.pathname; loc.hash = u.hash; } };
  const fakeRoot = { querySelector: (sel) => (sel === 'article' ? { getAttribute: () => '' } : sel === 'main.edu-main' ? { classList: { add() {} }, prepend() {} } : null) };

  const enBridge = geoBridge.resolveInitialRouteBridge(fakeRoot, PLUGINS, (id) => { launchedTab = id; }, { doc: fakeDoc, loc, hist, storage: newTabEmptySession, persistent: sharedLocal });
  assert.equal(enBridge.initialTabId, 'classroom-tv');
  assert.ok(fakeHdr.innerHTML.includes('href="/vi/#tv"'));
  handlers.get('click')();
  assert.equal(launchedTab, 'classroom-tv');
  assert.equal(pushedUrl, '/#tv');
  assert.equal(loc.pathname, '/');

  // Anchor jump on /en/ when Studio was NEVER opened must NOT reload page
  let enReloads = 0;
  const enListeners = new Map();
  const enWin = {
    location: { pathname: '/en/', hash: '#faq', reload: () => { enReloads++; } },
    document: { getElementById: () => null },
    addEventListener: (ev, fn) => enListeners.set(ev, fn),
  };
  geoBridge.bindTabHistoryEvents(PLUGINS, () => 'roster-hub', () => {}, enWin);
  enListeners.get('hashchange')();
  assert.equal(enReloads, 0, 'Hash anchor navigation on static /en/ doc must not reload page');
}

// 3. [Subagent A #1 & Subagent B #1 + #4] Fresh-Undo Consumption & Manual Edit Invalidation + B&W Chibi Cancel
{
  const prevLen = getActiveClass().students.length;
  mutateRoster((st) => { st.classes[0].commentSeed = (st.classes[0].commentSeed || 0) + 1; }, { undoLabel: 'Trộn thử' });
  assert.equal(getUndoInfo(), 'Trộn thử');
  assert.equal(consumeFreshUndo(), true, '1st toast right after undoable mutation consumes fresh flag');
  assert.equal(consumeFreshUndo(), false, 'Subsequent warning toast must NOT hijack undo banner');

  // Destructive delete without synchronous showToast must auto-expire fresh flag on microtask boundary
  mutateRoster((st) => { st.classes[0].commentSeed = (st.classes[0].commentSeed || 0) + 1; }, { undoLabel: 'Đã xóa học sinh "Test"' });
  await Promise.resolve();
  assert.equal(getUndoInfo(), 'Đã xóa học sinh "Test"');
  assert.equal(consumeFreshUndo(), false, 'Later-tick warning toast after silent destructive delete must NEVER hijack undo banner');

  // Non-mutating warning/copy toast in showToast() must stack above .edu-undo-bar instead of wiping undoSnapshot
  const showToastFn = fs.readFileSync('src/main.js', 'utf8').split('function showToast(msg)')[1]?.split('async function navigateTab')[0] || '';
  assert.equal(showToastFn.includes('dismissUndo()'), false, 'showToast() must not destroy active undoSnapshot on non-mutating toasts');

  mutateRoster((st) => { st.classes[0].className = st.classes[0].className; });
  assert.equal(getUndoInfo(), null, 'Non-undoable edit must invalidate prior undoSnapshot');
  assert.equal(getActiveClass().students.length, prevLen);
  assert.equal(typeof cancelCanvasChibiJob, 'function');

  const emptyMnCls = { id: 'cls_empty', level: 'mamnon', grade: 1, schoolName: 'MN Hoa Hồng', className: 'Lớp Chồi 1', teacherName: 'Cô Mai', students: [] };
  const tvEmpty = renderTvModeBodyHtml({ tvMode: 'duck', cls: emptyMnCls, present: [], calledIds: new Set(), racing: false, raceWinner: null, duckProgress: [], quizKey: 'mamnon_do', showCustomEditor: false, boxes: [], openedBoxes: new Set(), activeBoxIdx: null, revealAns: false, sigIdx: 0, remainSec: 300, timerOn: false, micOn: false, noiseDb: 0, quietStars: 0 });
  assert.ok(tvEmpty.includes('u-empty-state') && buildA4PreviewHtml(emptyMnCls, 'slips', 0).includes('u-empty-state'));
  assert.equal(buildA4PrintPagesHtml(emptyMnCls, 'slips', 0), '');
  assert.ok(buildA4PreviewHtml({ ...emptyMnCls, students: [{ id: 'k1', name: 'Bé Mầm' }] }, 'rewards', 0).includes('THẺ TÍCH 20 HOA BÉ NGOAN'));
  assert.ok(fs.readFileSync('vite.config.js', 'utf8').includes("'safari15'"));
  assert.equal(fs.readFileSync('src/styles/print-and-modals.css', 'utf8').includes('90dvh'), false);
}
console.log('ALL V7.1.9 DUAL-TRACK 6-BUG + SUBAGENT CRITIQUE REGRESSION TESTS PASSED!');
