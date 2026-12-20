// Shared-Device Full Local Wipe v7.5.1 (CWE-212/404): immediate BroadcastChannel + quota-safe storage freeze before IDB wipe, verified 0% leftover
import { freezeRosterPersistence } from './roster-db.js';
import { clearAllWorkPhotos, freezeWorkPhotoPersistence, idbCountWorkPhotosStrict } from './roster-photo-idb.js';

export const WIPE_CONFIRM_WORD = 'XOA';
export const WIPE_PULSE_KEY = 'edu_minhtilab_wipe_pulse';
export const WIPE_SIGNAL_KEY = WIPE_PULSE_KEY;
const WIPE_CHANNEL = 'edu-minhtilab-wipe';
const ROSTER_KEYS = ['edu_minhtilab_roster_v3', 'edu_minhtilab_roster_v2', 'edu_minhtilab_roster_v1'];
const wipingWins = new WeakSet();

function freezeAllLocalPersistence() {
  freezeRosterPersistence();
  freezeWorkPhotoPersistence();
}

export function listenForCrossTabWipe(win = globalThis.window) {
  if (!win?.addEventListener) return;
  let armed = false, safetyTimer = null;
  const reloadOnce = (delayMs) => {
    if (armed) return;
    armed = true;
    clearTimeout(safetyTimer);
    setTimeout(() => win.location.reload(), delayMs);
  };
  const armFreeze = () => {
    freezeAllLocalPersistence();
    if (!armed && !safetyTimer) safetyTimer = setTimeout(() => reloadOnce(0), 20000);
  };
  win.addEventListener('storage', (e) => {
    if (wipingWins.has(win)) return;
    if ((e.key === WIPE_PULSE_KEY && e.newValue !== null) || (ROSTER_KEYS.includes(e.key) && e.newValue === null)) {
      armFreeze();
    } else if (e.key === null || (e.key === WIPE_PULSE_KEY && e.newValue === null)) {
      freezeAllLocalPersistence();
      reloadOnce(150);
    }
  });
  try {
    if (typeof win.BroadcastChannel === 'function') {
      const bc = new win.BroadcastChannel(WIPE_CHANNEL);
      bc.onmessage = (m) => {
        if (wipingWins.has(win)) return;
        if (m.data === 'wipe') armFreeze();
        else if (m.data === 'wipe-done') { freezeAllLocalPersistence(); reloadOnce(150); }
      };
    }
  } catch { /* legacy WebKit/WebView: storage WIPE_PULSE_KEY above already froze immediately */ }
}

export function isWipeConfirmed(raw = '') {
  return String(raw).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').trim().toUpperCase() === WIPE_CONFIRM_WORD;
}

function deleteRosterRecord(win) {
  return new Promise((resolve) => {
    try {
      const q = win.indexedDB.open('EduMinhTiLabDB', 1);
      q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('roster_state')) q.result.createObjectStore('roster_state'); };
      q.onsuccess = () => {
        const db = q.result;
        if (db) db.onversionchange = () => { try { db.close(); } catch { /* ignore */ } };
        let settled = false;
        const done = (ok) => { if (!settled) { settled = true; try { db.close(); } catch { /* ignore */ } resolve(ok); } };
        try {
          const tx = db.transaction('roster_state', 'readwrite');
          tx.oncomplete = () => done(true);
          tx.onerror = () => done(false);
          tx.onabort = () => done(false);
          tx.objectStore('roster_state').delete('current');
        } catch { done(false); }
      };
      q.onerror = () => resolve(false);
      q.onblocked = () => resolve(false);
    } catch { resolve(false); }
  });
}

function emitImmediateStorageFreezeSignal(ls) {
  if (!ls) return;
  const ts = String(Date.now());
  for (const rk of ROSTER_KEYS) ls.removeItem?.(rk);
  try { ls.setItem?.(WIPE_PULSE_KEY, ts); }
  catch {
    for (let i = (ls.length || 0) - 1; i >= 0; i--) {
      const k = ls.key?.(i);
      if (k && k !== WIPE_PULSE_KEY) ls.removeItem?.(k);
    }
    ls.setItem?.(WIPE_PULSE_KEY, ts);
  }
}

export async function wipeAllLocalClassData(win = globalThis.window) {
  if (!win || typeof win !== 'object') return false;
  wipingWins.add(win);
  freezeAllLocalPersistence();
  try { if (typeof win.BroadcastChannel === 'function') { const bc = new win.BroadcastChannel(WIPE_CHANNEL); bc.postMessage('wipe'); bc.close(); } } catch { /* no BroadcastChannel */ }
  try { emitImmediateStorageFreezeSignal(win.localStorage); } catch { /* private mode */ }
  await new Promise((r) => setTimeout(r, 120));
  const photosCleared = win.indexedDB ? await clearAllWorkPhotos({ recoverable: false, win }).catch(() => false) : true;
  const rosterGone = win.indexedDB ? await deleteRosterRecord(win) : true;
  const rosterGoneFinal = win.indexedDB ? await deleteRosterRecord(win) : true;
  const photosLeft = win.indexedDB ? await idbCountWorkPhotosStrict(win).catch(() => -1) : 0;
  try {
    const clipP = win.navigator?.clipboard?.writeText?.('');
    if (clipP && typeof clipP.then === 'function') {
      let timer = null;
      await Promise.race([clipP.catch(() => {}), new Promise((r) => { timer = setTimeout(r, 150); })]).finally(() => clearTimeout(timer));
    }
  } catch { /* best-effort OS clipboard scrub */ }
  try { win.localStorage?.clear?.(); win.localStorage?.removeItem?.(WIPE_PULSE_KEY); } catch { /* private mode */ }
  try { win.sessionStorage?.clear?.(); } catch { /* private mode */ }
  let lsClean = false;
  try { lsClean = !win.localStorage || (!ROSTER_KEYS.some((k) => win.localStorage.getItem(k)) && !win.localStorage.getItem(WIPE_PULSE_KEY)); } catch { lsClean = false; }
  try { if (typeof win.BroadcastChannel === 'function') { const bc = new win.BroadcastChannel(WIPE_CHANNEL); bc.postMessage('wipe-done'); bc.close(); } } catch { /* no BroadcastChannel */ }
  return Boolean(photosCleared && rosterGone && rosterGoneFinal && lsClean && photosLeft === 0);
}
