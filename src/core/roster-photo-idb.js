// Dedicated IndexedDB Store & Lifecycle Garbage Collector for Student Work Photos v7.4.0 (0 Bytes in localStorage, CWE-212 Purge Safe)
// Hardening: (1) every photo IDB op runs through ONE serial queue (no put/delete/restore races);
// (2) purged records go to a RAM-only trash bound to the CURRENT undo epoch, so "Hoàn tác" restores them,
//     while ANY undo-snapshot change bumps the epoch and drops the trash (no cross-context / cross-child restore).
import { rsIsSafeId } from './roster-sanitize.js';

export const PHOTO_IDB_NAME = 'EduMinhTiLabPhotosDB';
export const PHOTO_IDB_STORE = 'work_photos';
export const MAX_PHOTO_TRASH = 160;

const purgeListeners = new Set();
const purgedTrash = new Map();
let trashEpoch = 0, trashOverflow = false, photoQueue = Promise.resolve();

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

function openPhotosIdb() {
  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined' || !window.indexedDB) { resolve(null); return; }
      const req = window.indexedDB.open(PHOTO_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(PHOTO_IDB_STORE)) db.createObjectStore(PHOTO_IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
}

async function runTx(mode, body, fallback) {
  const db = await openPhotosIdb();
  if (!db) return fallback;
  return new Promise((resolve) => {
    let out = fallback;
    try {
      const tx = db.transaction(PHOTO_IDB_STORE, mode);
      tx.oncomplete = () => { db.close(); resolve(out); };
      tx.onerror = () => { db.close(); resolve(fallback); };
      tx.onabort = () => { db.close(); resolve(fallback); };
      body(tx.objectStore(PHOTO_IDB_STORE), (v) => { out = v; });
    } catch { db.close(); resolve(fallback); }
  });
}

const listKeysRaw = () => runTx('readonly', (s, set) => {
  const r = s.getAllKeys();
  r.onsuccess = () => set(Array.isArray(r.result) ? r.result.map(String) : []);
}, []);

// epoch === null => permanent delete (teacher-initiated "Gỡ ảnh", boot GC, fresh-seed wipe)
function trashThenDelete(store, keys, epoch) {
  for (const k of keys) {
    if (epoch !== null) {
      const g = store.get(k);
      g.onsuccess = () => {
        if (!g.result || epoch !== trashEpoch) return;
        if (purgedTrash.size < MAX_PHOTO_TRASH) purgedTrash.set(k, g.result); else trashOverflow = true;
      };
    }
    store.delete(k);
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
  const epoch = trashEpoch;
  return enqueue(async () => {
    if (epoch !== trashEpoch) return 0;
    const overflow = trashOverflow, validKeys = collectValidKeys(validClasses);
    const back = [...purgedTrash].filter(([k]) => validKeys.has(k));
    clearPurgedWorkPhotoTrash();
    if (overflow) return -1;
    if (!back.length) return 0;
    const existing = new Set(await listKeysRaw());
    const todo = back.filter(([k]) => !existing.has(k)); // never overwrite a newer photo
    if (!todo.length) return 0;
    const n = await runTx('readwrite', (s, set) => { for (const [k, rec] of todo) s.put(rec, k); set(todo.length); }, 0);
    if (n) notifyPhotoPurge({ type: 'restored', keys: todo.map(([k]) => k) });
    return n;
  });
}

export function idbPutWorkPhoto(key, record) {
  if (!key) return Promise.resolve(false);
  return enqueue(() => runTx('readwrite', (s, set) => { s.put(record, key); set(true); }, false));
}

export function idbGetWorkPhoto(key) {
  if (!key) return Promise.resolve(null);
  return enqueue(() => runTx('readonly', (s, set) => { const r = s.get(key); r.onsuccess = () => set(r.result || null); }, null));
}

export function idbDeleteWorkPhoto(key, { recoverable = true } = {}) {
  if (!key) return Promise.resolve(false);
  const epoch = recoverable ? trashEpoch : null;
  return enqueue(() => runTx('readwrite', (s, set) => { trashThenDelete(s, [key], epoch); set(true); }, false));
}

export function idbListWorkPhotoKeys() { return enqueue(listKeysRaw); }

// Strict count for wipe verification: -1 when the photo DB cannot be opened/read (never a false "0 left")
export function idbCountWorkPhotosStrict() {
  return enqueue(() => runTx('readonly', (s, set) => { const r = s.count(); r.onsuccess = () => set(r.result); }, -1));
}

export function deleteWorkPhotoById(classId, studentId, { recoverable = true } = {}) {
  const key = makeWorkPhotoKey(classId, studentId);
  if (!key) return Promise.resolve(false);
  notifyPhotoPurge({ type: 'keys', keys: [key] });
  return idbDeleteWorkPhoto(key, { recoverable });
}

export function clearAllWorkPhotos({ recoverable = true } = {}) {
  notifyPhotoPurge({ type: 'all' });
  const epoch = recoverable ? trashEpoch : null;
  return enqueue(() => runTx('readwrite', (s, set) => {
    const kr = s.getAllKeys();
    kr.onsuccess = () => trashThenDelete(s, (kr.result || []).map(String), epoch);
    set(true);
  }, true));
}

function purgeStaleKeys(pickStale, epoch) {
  return enqueue(async () => {
    const stale = (await listKeysRaw()).filter(pickStale);
    if (!stale.length) return 0;
    return runTx('readwrite', (s, set) => { trashThenDelete(s, stale, epoch); set(stale.length); }, 0);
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
