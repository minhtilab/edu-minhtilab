// Dedicated IndexedDB Store & Lifecycle Garbage Collector for Student Work Photos v7.4.1 (0 Bytes in localStorage, CWE-212/390/404 Safe)
// Hardening: (1) every photo IDB op runs through ONE serial queue (no put/delete/restore races);
// (2) purged records go to a RAM-only trash bound to the CURRENT undo epoch, committed only on tx.oncomplete;
// (3) cross-tab wipe freezes writes immediately, attaches onversionchange, and never returns false-positive true.
import { rsIsSafeId } from './roster-sanitize.js';

export const PHOTO_IDB_NAME = 'EduMinhTiLabPhotosDB';
export const PHOTO_IDB_STORE = 'work_photos';
export const MAX_PHOTO_TRASH = 160;

const purgeListeners = new Set();
const purgedTrash = new Map();
let trashEpoch = 0, trashOverflow = false, photosFrozen = false, photoQueue = Promise.resolve();

export function freezeWorkPhotoPersistence() {
  photosFrozen = true;
  clearPurgedWorkPhotoTrash();
}

function enqueue(fn) {
  const run = photoQueue.then(fn, fn);
  photoQueue = run.catch(() => {});
  return run;
}

export function makeWorkPhotoKey(classId, studentId) {
  if (!rsIsSafeId(classId) || !rsIsSafeId(studentId)) return '';
  return `${classId}::${studentId}`;
}

export function registerWorkPhotoPurgeHook(fn) {
  if (typeof fn === 'function') purgeListeners.add(fn);
  return () => purgeListeners.delete(fn);
}

function notifyPhotoPurge(action) {
  for (const fn of purgeListeners) {
    try { fn(action); } catch { /* ignore listener errors */ }
  }
}

function openPhotosIdb(win = globalThis.window) {
  return new Promise((resolve) => {
    try {
      const w = win || (typeof window !== 'undefined' ? window : null);
      if (!w?.indexedDB) { resolve(null); return; }
      const req = w.indexedDB.open(PHOTO_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(PHOTO_IDB_STORE)) db.createObjectStore(PHOTO_IDB_STORE);
      };
      req.onsuccess = () => {
        const db = req.result;
        if (db) db.onversionchange = () => { try { db.close(); } catch { /* ignore */ } };
        resolve(db);
      };
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
}

async function runTx(mode, body, fallback, { abortIfFrozen = false, win } = {}) {
  if (abortIfFrozen && photosFrozen) return fallback;
  const db = await openPhotosIdb(win);
  if (!db) return fallback;
  if (abortIfFrozen && photosFrozen) { try { db.close(); } catch { /* ignore */ } return fallback; }
  return new Promise((resolve) => {
    let out = fallback, settled = false, onCommit = null;
    const finish = (val, ok) => {
      if (settled) return;
      settled = true;
      try { db.close(); } catch { /* ignore */ }
      if (ok && onCommit) onCommit();
      resolve(val);
    };
    try {
      const tx = db.transaction(PHOTO_IDB_STORE, mode);
      tx.oncomplete = () => finish(out, true);
      tx.onerror = () => finish(fallback, false);
      tx.onabort = () => finish(fallback, false);
      body(tx.objectStore(PHOTO_IDB_STORE), (v) => { out = v; }, (fn) => { onCommit = fn; });
    } catch { finish(fallback, false); }
  });
}

const listKeysRaw = () => runTx('readonly', (s, set) => {
  const r = s.getAllKeys();
  r.onsuccess = () => set(Array.isArray(r.result) ? r.result.map(String) : []);
}, []);

// epoch === null => permanent delete (teacher-initiated "Gỡ ảnh", boot GC, fresh-seed wipe)
function trashThenDelete(store, keys, epoch, armCommit) {
  const staged = [];
  for (const k of keys) {
    if (epoch !== null) {
      const g = store.get(k);
      g.onsuccess = () => { if (g.result) staged.push([k, g.result]); };
    }
    store.delete(k);
  }
  if (epoch !== null && armCommit) {
    armCommit(() => {
      if (photosFrozen || epoch !== trashEpoch) return;
      for (const [k, val] of staged) {
        if (purgedTrash.size < MAX_PHOTO_TRASH) purgedTrash.set(k, val);
        else trashOverflow = true;
      }
    });
  }
}

function collectValidKeys(validClasses) {
  const validKeys = new Set();
  for (const c of Array.isArray(validClasses) ? validClasses : []) {
    if (!c || !rsIsSafeId(c.id)) continue;
    for (const s of Array.isArray(c.students) ? c.students : []) {
      const k = makeWorkPhotoKey(c.id, s?.id);
      if (k) validKeys.add(k);
    }
  }
  return validKeys;
}

export function clearPurgedWorkPhotoTrash() { trashEpoch++; purgedTrash.clear(); trashOverflow = false; }
export function getPhotoTrashDebugState() { return { epoch: trashEpoch, size: purgedTrash.size, overflow: trashOverflow }; }

// Returns restored count, or -1 when the trash overflowed (all-or-nothing: never a silent partial restore)
export function restorePurgedWorkPhotos(validClasses = []) {
  if (photosFrozen) return Promise.resolve(0);
  const epoch = trashEpoch;
  return enqueue(async () => {
    if (photosFrozen || epoch !== trashEpoch) return 0;
    const overflow = trashOverflow, validKeys = collectValidKeys(validClasses);
    const back = [...purgedTrash].filter(([k]) => validKeys.has(k));
    clearPurgedWorkPhotoTrash();
    if (overflow) return -1;
    if (!back.length) return 0;
    const existing = new Set(await listKeysRaw());
    const todo = back.filter(([k]) => !existing.has(k)); // never overwrite a newer photo
    if (!todo.length || photosFrozen) return 0;
    const n = await runTx('readwrite', (s, set) => { for (const [k, rec] of todo) s.put(rec, k); set(todo.length); }, 0, { abortIfFrozen: true });
    if (n) notifyPhotoPurge({ type: 'restored', keys: todo.map(([k]) => k) });
    return n;
  });
}

export function idbPutWorkPhoto(key, record) {
  if (!key || photosFrozen) return Promise.resolve(false);
  return enqueue(() => (photosFrozen ? false : runTx('readwrite', (s, set) => { s.put(record, key); set(true); }, false, { abortIfFrozen: true })));
}

export function idbGetWorkPhoto(key) {
  if (!key) return Promise.resolve(null);
  return enqueue(() => runTx('readonly', (s, set) => { const r = s.get(key); r.onsuccess = () => set(r.result || null); }, null));
}

export function idbDeleteWorkPhoto(key, { recoverable = true } = {}) {
  if (!key) return Promise.resolve(false);
  const epoch = recoverable ? trashEpoch : null;
  return enqueue(() => runTx('readwrite', (s, set, arm) => { trashThenDelete(s, [key], epoch, arm); set(true); }, false));
}

export function idbListWorkPhotoKeys() { return enqueue(listKeysRaw); }

// Strict count for wipe verification: -1 when the photo DB cannot be opened/read (never a false "0 left")
export function idbCountWorkPhotosStrict(win) {
  return enqueue(() => runTx('readonly', (s, set) => { const r = s.count(); r.onsuccess = () => set(r.result); }, -1, { win }));
}

export function deleteWorkPhotoById(classId, studentId, { recoverable = true } = {}) {
  const key = makeWorkPhotoKey(classId, studentId);
  if (!key) return Promise.resolve(false);
  notifyPhotoPurge({ type: 'keys', keys: [key] });
  return idbDeleteWorkPhoto(key, { recoverable });
}

export function clearAllWorkPhotos({ recoverable = true, win } = {}) {
  notifyPhotoPurge({ type: 'all' });
  const epoch = recoverable ? trashEpoch : null;
  return enqueue(() => runTx('readwrite', (s, set, arm) => {
    const kr = s.getAllKeys();
    kr.onsuccess = () => { trashThenDelete(s, (kr.result || []).map(String), epoch, arm); set(true); };
    kr.onerror = () => set(false);
  }, false, { win }));
}

function purgeStaleKeys(pickStale, epoch) {
  return enqueue(async () => {
    const stale = (await listKeysRaw()).filter(pickStale);
    if (!stale.length) return 0;
    return runTx('readwrite', (s, set, arm) => { trashThenDelete(s, stale, epoch, arm); set(stale.length); }, 0);
  });
}

export function purgeClassOrphanWorkPhotos(classId, keepStudentIds, { recoverable = true } = {}) {
  if (!rsIsSafeId(classId)) return Promise.resolve(0);
  const keep = keepStudentIds instanceof Set ? keepStudentIds : new Set(keepStudentIds || []);
  const prefix = `${classId}::`;
  notifyPhotoPurge({ type: 'class_keep', classId, keep });
  return purgeStaleKeys((k) => k.startsWith(prefix) && !keep.has(k.slice(prefix.length)), recoverable ? trashEpoch : null);
}

export function purgeOrphanWorkPhotos(validClasses = [], { recoverable = true } = {}) {
  const validKeys = collectValidKeys(validClasses);
  notifyPhotoPurge({ type: 'valid_set', validKeys });
  return purgeStaleKeys((k) => !validKeys.has(k), recoverable ? trashEpoch : null);
}
