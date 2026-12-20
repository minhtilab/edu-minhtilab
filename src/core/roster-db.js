// Shared Local-First ClassRosterDB v7.4.1 (Pure School Classes + Isolated Extra-Class Store + Zero-Leak IDB Lifecycle)
import {
  getClassYm, getEffectiveAbsentDays, getMonthAbsentDates, getTodayIso,
  isAbsentOnDate, migrateRosterState, setEffectiveAbsentDays, toggleAttendanceOnDate,
} from './attendance-store.js';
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
  } catch { return null; }
}

function safeWriteLocal(state) {
  try {
    if (wiped || typeof window === 'undefined' || !window.localStorage) return !wiped; // frozen after wipe => report NOT saved
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch { return false; }
}

function openIdb() {
  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined' || !window.indexedDB) { resolve(null); return; }
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE); };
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

async function runRosterTx(mode, body, fallback, abortIfWiped = false) {
  if (abortIfWiped && wiped) return fallback;
  const db = await openIdb();
  if (!db) return fallback;
  if (abortIfWiped && wiped) { try { db.close(); } catch { /* ignore */ } return fallback; }
  return new Promise((resolve) => {
    let out = fallback, settled = false;
    const done = (val) => { if (!settled) { settled = true; try { db.close(); } catch { /* ignore */ } resolve(val); } };
    try {
      const tx = db.transaction(IDB_STORE, mode);
      tx.oncomplete = () => done(out);
      tx.onerror = () => done(fallback);
      tx.onabort = () => done(fallback);
      body(tx.objectStore(IDB_STORE), (v) => { out = v; });
    } catch { done(fallback); }
  });
}

const flushIndexedDbNow = (state) => runRosterTx('readwrite', (s, set) => {
  s.put(JSON.parse(JSON.stringify(state)), 'current');
  set(true);
}, false, true);

export function freezeRosterPersistence() { wiped = true; clearTimeout(idbTimer); } // shared-device wipe (core/local-wipe.js): block later writes until reload

export async function initRosterDb() {
  let idbOk = false; // boot GC runs ONLY after a successful IDB read (never on a transient open/read failure)
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) navigator.storage.persist().catch(() => {});
    const idbRecord = await runRosterTx('readonly', (s, set) => {
      const req = s.get('current');
      req.onsuccess = () => set(req.result || null);
      req.onerror = () => set(undefined);
    }, undefined);
    if (wiped) return getRosterState();
    idbOk = idbRecord !== undefined;
    if (idbRecord) {
      seededFresh = false;
      const migrated = migrateRosterState(idbRecord);
      if (!memState || (migrated.updatedAt || 0) >= (memState.updatedAt || 0)) {
        memState = migrated;
        safeWriteLocal(memState);
        notify('Đã nạp sổ từ bộ nhớ máy');
      }
    } else if (idbOk && memState) {
      await flushIndexedDbNow(memState);
    }
  } catch { /* ignore */ }
  // Boot GC (permanent): fresh sample seed => wipe every stale photo (sample ids s1..s36 must never inherit an old child's photo)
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
    clearPurgedWorkPhotoTrash(); // new undo epoch: photos purged from now on belong to THIS snapshot only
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
