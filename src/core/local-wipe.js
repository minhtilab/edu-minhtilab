// Shared-Device Full Local Wipe v7.4.0 (CWE-212): roster + extra classes + prefs + every work photo — permanent, 0% network
import { freezeRosterPersistence } from './roster-db.js';
import { clearAllWorkPhotos, idbCountWorkPhotosStrict } from './roster-photo-idb.js';

export const WIPE_CONFIRM_WORD = 'XOA';
const WIPE_CHANNEL = 'edu-minhtilab-wipe';

// Every open tab: BroadcastChannel 'wipe' => freeze writes at once; reload ONLY after localStorage is really cleared
// (storage key===null fires after the roster/photo deletes), plus a long safety reload. The wiping tab ignores its own message.
let wipingSelf = false;
export function listenForCrossTabWipe(win = globalThis.window) {
  if (!win?.addEventListener) return;
  let armed = false;
  const reloadOnce = (delayMs) => { if (!armed) { armed = true; setTimeout(() => win.location.reload(), delayMs); } };
  win.addEventListener('storage', (e) => { if (e.key === null && !wipingSelf) { freezeRosterPersistence(); reloadOnce(150); } });
  try {
    const bc = new win.BroadcastChannel(WIPE_CHANNEL);
    bc.onmessage = (m) => { if (m.data === 'wipe' && !wipingSelf) { freezeRosterPersistence(); setTimeout(() => reloadOnce(0), 20000); } };
  } catch { /* old Safari: storage event still covers it */ }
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
  if (!win) return false;
  wipingSelf = true;
  freezeRosterPersistence();
  try { const bc = new win.BroadcastChannel(WIPE_CHANNEL); bc.postMessage('wipe'); bc.close(); } catch { /* no BroadcastChannel */ }
  await new Promise((r) => setTimeout(r, 120)); // let other tabs freeze before deleting
  await clearAllWorkPhotos({ recoverable: false }).catch(() => {});
  const rosterGone = win.indexedDB ? await deleteRosterRecord(win) : true;
  try { win.localStorage?.clear(); } catch { /* private mode */ }
  try { win.sessionStorage?.clear(); } catch { /* private mode */ }
  try { await win.navigator?.clipboard?.writeText?.(''); } catch { /* best-effort: drop last copied card from OS clipboard */ }
  const photosLeft = win.indexedDB ? await idbCountWorkPhotosStrict().catch(() => -1) : 0; // -1 = DB unreadable => NOT verified
  let lsClean = false;
  try { lsClean = !win.localStorage || !win.localStorage.getItem('edu_minhtilab_roster_v3'); } catch { lsClean = false; }
  const rosterGoneFinal = win.indexedDB ? await deleteRosterRecord(win) : true; // idempotent re-delete closes any late flush window
  return Boolean(rosterGone && rosterGoneFinal && lsClean && photosLeft === 0); // verified, never a false "đã xóa sạch"
}
