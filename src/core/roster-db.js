// Shared Local-First ClassRosterDB v2 (IndexedDB Primary + Snapshot + Undo Stack)
import {
  getClassYm,
  getEffectiveAbsentDays,
  getMonthAbsentDates,
  getTodayIso,
  isAbsentOnDate,
  migrateRosterState,
  setEffectiveAbsentDays,
  toggleAttendanceOnDate,
} from './attendance-store.js';
import { parseTsvRows } from './safe-dom.js';
import { createInitialSeedState, pickNonDuplicateComment } from './seed-data.js';

export {
  getTodayIso,
  getClassYm,
  migrateRosterState,
  isAbsentOnDate,
  getMonthAbsentDates,
  getEffectiveAbsentDays,
  setEffectiveAbsentDays,
  toggleAttendanceOnDate,
};

const STORAGE_KEY = 'edu_minhtilab_roster_v2';
const LEGACY_KEY = 'edu_minhtilab_roster_v1';
const IDB_NAME = 'EduMinhTiLabDB';
const IDB_STORE = 'roster_state';

let memState = null;
let undoSnapshot = null;
let idbTimer = null;
const listeners = new Set();

function safeReadLocal() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_KEY);
    return raw ? migrateRosterState(JSON.parse(raw)) : null;
  } catch (_) {
    return null;
  }
}

function safeWriteLocal(state) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch (_) {}
}

function openIdb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) return resolve(null);
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function flushIndexedDbNow(state) {
  try {
    const db = await openIdb();
    if (!db) return;
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(JSON.parse(JSON.stringify(state)), 'current');
  } catch (_) {}
}

export async function initRosterDb() {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }
    const db = await openIdb();
    if (!db) return getRosterState();
    const idbRecord = await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get('current');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    if (idbRecord) {
      const migrated = migrateRosterState(idbRecord);
      if (!memState || (migrated.updatedAt || 0) >= (memState.updatedAt || 0)) {
        memState = migrated;
        safeWriteLocal(memState);
        notify('Đã nạp sổ từ bộ nhớ máy');
      }
    } else if (memState) {
      await flushIndexedDbNow(memState);
    }
  } catch (_) {}
  return getRosterState();
}

export function getRosterState() {
  if (!memState) {
    memState = safeReadLocal() || createInitialSeedState();
    safeWriteLocal(memState);
  }
  return memState;
}

export function getActiveClass() {
  const st = getRosterState();
  return st.classes.find((c) => c.id === st.activeClassId) || st.classes[0];
}

export function subscribeRoster(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify(savedLabel = 'Đã tự lưu') {
  for (const fn of listeners) fn(memState, savedLabel);
}

export function mutateRoster(mutator, { undoLabel = null } = {}) {
  const current = getRosterState();
  if (undoLabel) {
    undoSnapshot = { label: undoLabel, state: JSON.parse(JSON.stringify(current)) };
  }
  mutator(current);
  current.updatedAt = Date.now();
  safeWriteLocal(current);
  clearTimeout(idbTimer);
  idbTimer = setTimeout(() => flushIndexedDbNow(current), 80);
  notify('Đã tự lưu');
}

export function getUndoInfo() { return undoSnapshot ? undoSnapshot.label : null; }

export function performUndo() {
  if (!undoSnapshot) return false;
  memState = migrateRosterState(undoSnapshot.state);
  undoSnapshot = null;
  safeWriteLocal(memState);
  flushIndexedDbNow(memState);
  notify('Đã hoàn tác');
  return true;
}

export function dismissUndo() { undoSnapshot = null; notify(); }

export function parseBulkStudentLines(rawText = '') {
  return parseTsvRows(rawText).map((parts, idx) => ({
    id: `s_${Date.now()}_${idx}`,
    name: parts[0],
    dob: parts[1] || '',
    gender: parts[2] || '',
    parentZalo: parts[3] || '',
    privateNote: parts[4] || '',
    levelCode: 'T',
    math: '9',
    viet: '9',
    comment: pickNonDuplicateComment('T', idx),
    absentDays: 0,
    hasBoarding: true,
    feeAdjust: 0,
    feeAdjustNote: '',
    tutorSessions: 8,
    weightKg: '',
    heightCm: '',
  }));
}
