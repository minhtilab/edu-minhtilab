// Shared-Device Full Local Wipe v7.5.0 (CWE-212): Pre-Freeze Storage Pulse + BroadcastChannel + Verified Zero-Record IDB Purge
import { freezeRosterPersistence } from './roster-db.js';
import { clearAllWorkPhotos, idbCountWorkPhotosStrict } from './roster-photo-idb.js';

export const WIPE_CONFIRM_WORD = 'XOA';
export const WIPE_PULSE_KEY = 'edu_minhtilab_wipe_pulse';
const WIPE_CHANNEL = 'edu-minhtilab-wipe';
const wipingWins = new WeakSet();

export function listenForCrossTabWipe(win = globalThis.window) {
  if (!win?.addEventListener) return;
  let reloaded = false, safetyTimer = null;
  const triggerReload = (delayMs) => {
    if (reloaded) return;
    reloaded = true;
    clearTimeout(safetyTimer);
    setTimeout(() => win.location.reload(), delayMs);
  };
  const armFreeze = () => {
    freezeRosterPersistence();
    if (!reloaded && !safetyTimer) safetyTimer = setTimeout(() => triggerReload(0), 20000);
  };
  win.addEventListener('storage', (e) => {
    if (wipingWins.has(win)) return;
    if (e.key === WIPE_PULSE_KEY) armFreeze();
    else if (e.key === null) { freezeRosterPersistence(); triggerReload(150); }
  });
  try {
    const bc = new win.BroadcastChannel(WIPE_CHANNEL);
    bc.onmessage = (m) => { if (m.data === 'wipe' && !wipingWins.has(win)) armFreeze(); };
  } catch { /* legacy Safari/WebKit: storage WIPE_PULSE_KEY freezes immediately before IDB deletes */ }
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
        db.onversionchange = () => { try { db.close(); } catch {} };
        try {
          const tx = db.transaction('roster_state', 'readwrite');
          tx.oncomplete = () => { db.close(); resolve(true); };
          tx.onerror = () => { db.close(); resolve(false); };
          tx.onabort = () => { db.close(); resolve(false); };
          tx.objectStore('roster_state').delete('current');
        } catch { db.close(); resolve(false); }
      };
      q.onerror = () => resolve(false);
    } catch { resolve(false); }
  });
}

export async function wipeAllLocalClassData(win = globalThis.window) {
  if (!win || typeof win !== 'object') return false;
  wipingWins.add(win);
  freezeRosterPersistence();
  try { win.localStorage?.setItem(WIPE_PULSE_KEY, String(Date.now())); } catch { /* private mode */ }
  try { const bc = new win.BroadcastChannel(WIPE_CHANNEL); bc.postMessage('wipe'); bc.close(); } catch { /* no BroadcastChannel */ }
  await new Promise((r) => setTimeout(r, 120));
  await clearAllWorkPhotos({ recoverable: false }).catch(() => {});
  const rosterGone = win.indexedDB ? await deleteRosterRecord(win) : true;
  try { win.localStorage?.clear(); } catch { /* private mode */ }
  try { win.sessionStorage?.clear(); } catch { /* private mode */ }
  try { await win.navigator?.clipboard?.writeText?.(''); } catch { /* best-effort OS clipboard scrub */ }
  const photosLeft = win.indexedDB ? await idbCountWorkPhotosStrict().catch(() => -1) : 0;
  let lsClean = false;
  try { lsClean = !win.localStorage || (!win.localStorage.getItem('edu_minhtilab_roster_v3') && !win.localStorage.getItem(WIPE_PULSE_KEY)); } catch { lsClean = false; }
  const rosterGoneFinal = win.indexedDB ? await deleteRosterRecord(win) : true;
  return Boolean(rosterGone && rosterGoneFinal && lsClean && photosLeft === 0);
}
