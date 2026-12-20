// Shared Local-First ClassRosterDB v7.5.0 (Pure School Classes + Isolated Extra-Class Store + Clean IDB Connection Lifecycle)
import { getClassYm, getEffectiveAbsentDays, getMonthAbsentDates, getTodayIso, isAbsentOnDate, migrateRosterState, setEffectiveAbsentDays, toggleAttendanceOnDate } from './attendance-store.js';
import { clearAllWorkPhotos, clearPurgedWorkPhotoTrash, purgeOrphanWorkPhotos, restorePurgedWorkPhotos } from './roster-photo-idb.js';
import { parseTsvRows } from './safe-dom.js';
import { createInitialSeedState, pickNonDuplicateComment } from './seed-data.js';

export { getTodayIso, getClassYm, migrateRosterState, isAbsentOnDate, getMonthAbsentDates, getEffectiveAbsentDays, setEffectiveAbsentDays, toggleAttendanceOnDate };

const STORAGE_KEY = 'edu_minhtilab_roster_v3', LEGACY_V2 = 'edu_minhtilab_roster_v2', LEGACY_V1 = 'edu_minhtilab_roster_v1';
const IDB_NAME = 'EduMinhTiLabDB', IDB_STORE = 'roster_state';

let memState = null, undoSnapshot = null, undoSeq = 0, idbTimer = null, seededFresh = false, wiped = false;
const listeners = new Set();

function safeReadLocal() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_V2) || window.localStorage.getItem(LEGACY_V1);
    return raw ? migrateRosterState(JSON.parse(raw)) : null;
  } catch (_) {
    return null;
  }
}

function safeWriteLocal(state) {
  try {
    if (wiped || typeof window === 'undefined' || !window.localStorage) return !wiped;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (_) {
    return false;
  }
}

const closeDbQuietly = (db) => { try { db?.close?.(); } catch {} };

function openIdb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) return resolve(null);
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
    };
    req.onsuccess = () => {
      const db = req.result;
      if (db) db.onversionchange = () => closeDbQuietly(db);
      resolve(db);
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => resolve(null);
  });
}

async function flushIndexedDbNow(state) {
  if (wiped) return false;
  let db = null;
  try {
    db = await openIdb();
    if (!db || wiped) { closeDbQuietly(db); return false; }
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.oncomplete = () => { closeDbQuietly(db); resolve(true); };
      tx.onerror = () => { closeDbQuietly(db); resolve(false); };
      tx.onabort = () => { closeDbQuietly(db); resolve(false); };
      tx.objectStore(IDB_STORE).put(JSON.parse(JSON.stringify(state)), 'current');
    });
  } catch (_) {
    closeDbQuietly(db);
    return false;
  }
}

export function freezeRosterPersistence() { wiped = true; clearTimeout(idbTimer); }

export async function initRosterDb() {
  let idbOk = false, db = null;
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }
    db = await openIdb();
    if (!db) return getRosterState();
    const idbRecord = await new Promise((resolve) => {
      let val = undefined;
      const tx = db.transaction(IDB_STORE, 'readonly');
      tx.oncomplete = () => { closeDbQuietly(db); resolve(val); };
      tx.onerror = () => { closeDbQuietly(db); resolve(undefined); };
      tx.onabort = () => { closeDbQuietly(db); resolve(undefined); };
      const req = tx.objectStore(IDB_STORE).get('current');
      req.onsuccess = () => { val = req.result || null; };
    });
    idbOk = idbRecord !== undefined;
    if (wiped) return getRosterState();
    if (idbRecord) {
      seededFresh = false;
      const migrated = migrateRosterState(idbRecord);
      if (!memState || (migrated.updatedAt || 0) >= (memState.updatedAt || 0)) {
        memState = migrated;
        safeWriteLocal(memState);
        notify('Đã nạp sổ từ bộ nhớ máy');
      }
    } else if (memState) {
      await flushIndexedDbNow(memState);
    }
  } catch (_) { closeDbQuietly(db); }
  if (idbOk && !wiped) (seededFresh ? clearAllWorkPhotos({ recoverable: false }) : purgeOrphanWorkPhotos(getRosterState().classes, { recoverable: false })).catch(() => {});
  return getRosterState();
}

export function getRosterState() {
  if (!memState) {
    const saved = safeReadLocal();
    seededFresh = !saved;
    memState = saved || createInitialSeedState();
    safeWriteLocal(memState);
  }
  return memState;
}

export function getActiveClass() {
  const st = getRosterState();
  return st.classes.find((c) => c.id === st.activeClassId) || st.classes[0];
}

export function getActiveExtraClass() {
  const st = getRosterState();
  return st.extraClasses.find((e) => e.id === st.activeExtraId) || st.extraClasses[0];
}

export function subscribeRoster(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify(savedLabel = 'Đã tự lưu') {
  for (const fn of listeners) fn(memState, savedLabel);
}

export function mutateRoster(mutator, { undoLabel = null, preserveUndo = false } = {}) {
  const current = getRosterState();
  if (undoLabel) {
    const snapId = ++undoSeq;
    undoSnapshot = { id: snapId, label: undoLabel, state: JSON.parse(JSON.stringify(current)), fresh: true };
    queueMicrotask(() => { if (undoSnapshot?.id === snapId) undoSnapshot.fresh = false; });
    clearPurgedWorkPhotoTrash();
  } else if (!preserveUndo) {
    undoSnapshot = null;
    clearPurgedWorkPhotoTrash();
  }
  mutator(current);
  current.updatedAt = Date.now();
  const okLocal = safeWriteLocal(current);
  clearTimeout(idbTimer);
  idbTimer = setTimeout(async () => {
    const okIdb = await flushIndexedDbNow(current);
    if (!okLocal && !okIdb) notify('⚠️ Bộ nhớ trình duyệt đầy — Cô tải gói Sao lưu ngay!');
    else if (!okLocal && okIdb) notify('Đã tự lưu (IndexedDB)');
  }, 80);
  notify(okLocal ? 'Đã tự lưu' : 'Đang lưu dự phòng...');
}

export function getUndoInfo() { return undoSnapshot ? undoSnapshot.label : null; }
export function getUndoId() { return undoSnapshot ? undoSnapshot.id : 0; }
export function consumeFreshUndo() {
  if (!undoSnapshot?.fresh) return false;
  undoSnapshot.fresh = false;
  return true;
}

export function performUndo() {
  if (!undoSnapshot) return false;
  memState = migrateRosterState(undoSnapshot.state);
  undoSnapshot = null;
  restorePurgedWorkPhotos(memState.classes).then((n) => { if (n < 0) notify('Đã hoàn tác sổ (ảnh bài quá nhiều nên không khôi phục được)'); }).catch(() => {});
  safeWriteLocal(memState);
  flushIndexedDbNow(memState);
  notify('Đã hoàn tác');
  return true;
}

export function dismissUndo() { undoSnapshot = null; clearPurgedWorkPhotoTrash(); notify(); }

export function parseBulkStudentLines(rawText = '') {
  return parseTsvRows(rawText).slice(0, 120).map((parts, idx) => ({
    id: `s_${Date.now()}_${idx}`,
    name: (parts[0] || '').slice(0, 120),
    dob: (parts[1] || '').slice(0, 24),
    gender: (parts[2] || '').slice(0, 16),
    groupNo: (idx % 4) + 1,
    stars: 0,
    parentZalo: (parts[3] || '').slice(0, 120),
    privateNote: (parts[4] || '').slice(0, 600),
    levelCode: 'T',
    math: '9',
    viet: '9',
    eng: '9',
    competency: 'Tự giác học tập, lễ phép và hòa đồng cùng bạn',
    comment: pickNonDuplicateComment('T', idx),
    absentDays: 0,
    weightKg: '',
    heightCm: '',
  }));
}

export function parseBulkExtraStudents(rawText = '', defaultSess = 8) {
  return parseTsvRows(rawText).slice(0, 120).map((parts, idx) => ({
    id: `ex_${Date.now()}_${idx}`,
    name: (parts[0] || '').slice(0, 120),
    parentZalo: (parts[1] || '').slice(0, 120),
    privateNote: (parts[2] || '').slice(0, 600),
    attendedSessions: defaultSess,
    testScore: '9.0',
    hwStatus: 'Làm đủ BTVN',
    comment: 'Em nắm chắc kiến thức trọng tâm và làm bài tập đầy đủ.',
    feeAdjust: 0,
    feeAdjustNote: '',
  }));
}
