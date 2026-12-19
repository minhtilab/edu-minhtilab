// v7.4.0 Hardening Regression (imported by test-v740.mjs): Undo-Epoch Photo Trash + Serial IDB Queue + Demo-Phone Zalo Block
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { dismissUndo, getRosterState, migrateRosterState, mutateRoster, performUndo } from '../src/core/roster-db.js';
import {
  clearAllWorkPhotos, clearPurgedWorkPhotoTrash, deleteWorkPhotoById, getPhotoTrashDebugState, idbGetWorkPhoto,
  idbListWorkPhotoKeys, idbPutWorkPhoto, MAX_PHOTO_TRASH, restorePurgedWorkPhotos,
} from '../src/core/roster-photo-idb.js';
import { createInitialSeedState } from '../src/core/seed-data.js';
import { removeStudentWorkPhoto, setStudentWorkPhotoData } from '../src/plugins/04-student-cards/photo-store.js';
import {
  buildClipboardGuardSnapshot, isDemoSamplePhone, renderZaloDispatchSectionHtml, studentZaloUrl,
} from '../src/plugins/04-student-cards/zalo-dispatch.js';
import { installFakePhotoIdb } from './fake-photo-idb.mjs';
import { isWipeConfirmed } from '../src/core/local-wipe.js';

// 5. Security Hardening Behaviour
{
  const cls = migrateRosterState(createInitialSeedState(new Date('2026-12-16T08:00:00Z'))).classes[0];
  assert.equal(isDemoSamplePhone(cls.students[0]) && studentZaloUrl(cls.students[0]) === '', true);
  assert.equal(studentZaloUrl({ ...cls.students[0], isSample: false }), '', 'Demo phone stays blocked even after isSample flips');
  assert.equal(studentZaloUrl({ ...cls.students[0], parentPhone: '0399888777' }), 'https://zalo.me/0399888777');
  const blocked = buildClipboardGuardSnapshot(cls.students[0], 0, { classId: cls.id, blockZalo: true });
  assert.equal(blocked.zaloUrl + blocked.phoneDigits, '');
  assert.ok(!renderZaloDispatchSectionHtml({ activeStudent: cls.students[1], selectedIdx: 1, totalCount: 36, lastCopied: blocked, classId: cls.id }).includes('zalo.me/'));
  const rdb = fs.readFileSync('src/core/roster-db.js', 'utf8');
  assert.ok(rdb.includes('purgeOrphanWorkPhotos(getRosterState().classes, { recoverable: false })') && rdb.includes('clearAllWorkPhotos({ recoverable: false })'), 'Boot GC');
  const uninstall = installFakePhotoIdb();
  assert.ok(isWipeConfirmed(' xóa ') && isWipeConfirmed('XOA') && !isWipeConfirmed('XO') && !isWipeConfirmed(''), 'Typed-confirm gate for shared-device wipe');
  try {
    const P = (c) => ({ dataUrl: `data:image/jpeg;base64,${c}`, img: { naturalWidth: 9, naturalHeight: 9 } });
    const idbVal = async (k) => (await idbGetWorkPhoto(k))?.dataUrl || null;
    const cid = getRosterState().activeClassId, sid = getRosterState().classes.find((c) => c.id === cid).students[0].id, key = `${cid}::${sid}`;
    // (a) Delete student -> Hoàn tác restores the photo
    await setStudentWorkPhotoData(cid, sid, P('AAAA'));
    mutateRoster((st) => { const c = st.classes.find((x) => x.id === cid); c.students = c.students.filter((s) => s.id !== sid); }, { undoLabel: 'Đã xóa học sinh' });
    deleteWorkPhotoById(cid, sid);
    assert.deepEqual(await idbListWorkPhotoKeys(), []);
    assert.equal(performUndo(), true);
    assert.equal(await idbVal(key), 'data:image/jpeg;base64,AAAA', 'Undo must restore deleted child photo');
    // (b) Repro A: teacher "Gỡ ảnh" P1, attaches P2, +1 star (undo), Hoàn tác -> P2 stays, P1 never resurrected
    await removeStudentWorkPhoto(cid, sid);
    await setStudentWorkPhotoData(cid, sid, P('BBBB'));
    mutateRoster((st) => { st.classes.find((x) => x.id === cid).students[0].stars += 1; }, { undoLabel: '+1 sao' });
    performUndo(); await idbListWorkPhotoKeys();
    assert.equal(await idbVal(key), 'data:image/jpeg;base64,BBBB');
    // (c) Repro B: restore-wipe, then plain typing (epoch change), then a new undoable action -> Undo restores nothing
    mutateRoster(() => { clearAllWorkPhotos(); }, { undoLabel: 'Đã nạp gói Sổ Lớp chính khóa' });
    mutateRoster((st) => { st.classes[0].className = `${st.classes[0].className}`; });
    mutateRoster((st) => { st.classes[0].students[0].stars += 1; }, { undoLabel: '+1 sao' });
    performUndo(); await idbListWorkPhotoKeys();
    assert.deepEqual(await idbListWorkPhotoKeys(), [], 'Trash from an old undo epoch must never be restored');
    assert.equal(getPhotoTrashDebugState().size, 0);
    // (d) Overflow is all-or-nothing (no silent partial restore)
    for (let i = 0; i <= MAX_PHOTO_TRASH; i++) await idbPutWorkPhoto(`${cid}::x${i}`, { dataUrl: 'data:image/jpeg;base64,QQ==' });
    mutateRoster(() => { clearAllWorkPhotos(); }, { undoLabel: 'wipe' });
    await idbListWorkPhotoKeys();
    assert.equal(await restorePurgedWorkPhotos(getRosterState().classes), -1);
    dismissUndo(); clearPurgedWorkPhotoTrash();
  } finally { uninstall(); }
}
console.log('ALL V7.4.0 HARDENING (UNDO-EPOCH PHOTO TRASH, SERIAL IDB QUEUE, DEMO-PHONE ZALO BLOCK) TESTS PASSED!');
