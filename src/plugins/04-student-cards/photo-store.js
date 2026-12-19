// Isolated Student Work Photo Store v7.4.0 (0 Bytes in localStorage, 132-Slot LRU + Known-Key Index, EXIF-Stripping <=680px JPEG)
import {
  clearAllWorkPhotos, deleteWorkPhotoById, idbGetWorkPhoto, idbListWorkPhotoKeys,
  idbPutWorkPhoto, makeWorkPhotoKey, PHOTO_IDB_NAME, PHOTO_IDB_STORE,
  purgeClassOrphanWorkPhotos, purgeOrphanWorkPhotos, registerWorkPhotoPurgeHook,
} from '../../core/roster-photo-idb.js';
import { rsCleanStr, rsIsSafeId } from '../../core/roster-sanitize.js';

export { PHOTO_IDB_NAME, PHOTO_IDB_STORE, clearAllWorkPhotos, purgeClassOrphanWorkPhotos, purgeOrphanWorkPhotos };
export const MAX_RAW_PHOTO_BYTES = 15 * 1024 * 1024;
export const MAX_PHOTO_DIM = 680;
const MAX_MEM_PHOTOS = 132;
const ALLOWED_MIME_RE = /^image\/(?:jpe?g|png|webp|bmp|gif)$/i;
const ALLOWED_EXT_RE = /\.(?:jpe?g|png|webp|bmp|gif)$/i;
const SAFE_DATA_URL_RE = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

const memPhotos = new Map();
const knownPhotoKeys = new Set();
let sharedCompressCanvas = null;

registerWorkPhotoPurgeHook((act) => {
  if (!act) return;
  if (act.type === 'all') { memPhotos.clear(); knownPhotoKeys.clear(); return; }
  if (act.type === 'restored') { for (const k of act.keys || []) knownPhotoKeys.add(k); return; }
  if (act.type === 'keys') {
    for (const k of act.keys || []) { memPhotos.delete(k); knownPhotoKeys.delete(k); }
    return;
  }
  if (act.type === 'class_keep') {
    const prefix = `${act.classId}::`;
    for (const k of [...knownPhotoKeys, ...memPhotos.keys()]) {
      if (k.startsWith(prefix) && !act.keep.has(k.slice(prefix.length))) {
        memPhotos.delete(k); knownPhotoKeys.delete(k);
      }
    }
    return;
  }
  if (act.type === 'valid_set') {
    for (const k of [...knownPhotoKeys, ...memPhotos.keys()]) {
      if (!act.validKeys.has(k)) { memPhotos.delete(k); knownPhotoKeys.delete(k); }
    }
  }
});

function setLruPhoto(key, entry) {
  if (!key) return null;
  knownPhotoKeys.add(key);
  if (memPhotos.has(key)) memPhotos.delete(key);
  memPhotos.set(key, entry);
  while (memPhotos.size > MAX_MEM_PHOTOS) {
    const oldest = memPhotos.keys().next().value;
    if (oldest) memPhotos.delete(oldest);
  }
  return entry;
}

function decodeDataUrlToImg(dataUrl) {
  if (typeof Image === 'undefined' || !SAFE_DATA_URL_RE.test(dataUrl)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => {
      if (typeof im.decode === 'function') im.decode().catch(() => {}).finally(() => resolve(im));
      else resolve(im);
    };
    im.onerror = () => resolve(null);
    im.src = dataUrl;
  });
}

export function validateWorkPhotoFile(fileOrBlob) {
  if (!fileOrBlob || typeof fileOrBlob !== 'object') throw new Error('PHOTO_EMPTY');
  const size = Number(fileOrBlob.size || 0);
  if (size <= 0) throw new Error('PHOTO_EMPTY');
  if (size > MAX_RAW_PHOTO_BYTES) throw new Error('PHOTO_TOO_LARGE');
  const type = String(fileOrBlob.type || '').trim().toLowerCase();
  const name = String(fileOrBlob.name || '').trim().toLowerCase();
  if (type.includes('svg') || /\.svgz?$/i.test(name)) throw new Error('PHOTO_UNSUPPORTED_FORMAT');
  if (type && !ALLOWED_MIME_RE.test(type)) throw new Error('PHOTO_UNSUPPORTED_FORMAT');
  if (!type && !ALLOWED_EXT_RE.test(name)) throw new Error('PHOTO_UNSUPPORTED_FORMAT');
  return true;
}

export async function compressWorkPhotoBlob(fileOrBlob, { maxDim = MAX_PHOTO_DIM, quality = 0.82 } = {}) {
  validateWorkPhotoFile(fileOrBlob);
  if (typeof document === 'undefined' || typeof URL === 'undefined') throw new Error('PHOTO_NO_DOM');
  const objUrl = URL.createObjectURL(fileOrBlob);
  if (!sharedCompressCanvas) sharedCompressCanvas = document.createElement('canvas');
  try {
    const rawImg = await new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => rej(new Error('PHOTO_DECODE_FAILED'));
      im.src = objUrl;
    });
    const srcW = Number(rawImg.naturalWidth || rawImg.width || 0);
    const srcH = Number(rawImg.naturalHeight || rawImg.height || 0);
    if (srcW < 12 || srcH < 12 || srcW > 12000 || srcH > 12000) throw new Error('PHOTO_INVALID_DIMENSIONS');
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const w = Math.max(1, Math.round(srcW * scale)), h = Math.max(1, Math.round(srcH * scale));
    sharedCompressCanvas.width = w;
    sharedCompressCanvas.height = h;
    const ctx = sharedCompressCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(rawImg, 0, 0, w, h);
    const dataUrl = sharedCompressCanvas.toDataURL('image/jpeg', quality);
    if (!SAFE_DATA_URL_RE.test(dataUrl)) throw new Error('PHOTO_ENCODE_FAILED');
    const decodedImg = await decodeDataUrlToImg(dataUrl);
    return { dataUrl, width: w, height: h, img: decodedImg || rawImg };
  } finally {
    URL.revokeObjectURL(objUrl);
    if (sharedCompressCanvas) { sharedCompressCanvas.width = 0; sharedCompressCanvas.height = 0; }
  }
}

export function getStudentWorkPhoto(classId, studentId) {
  const key = makeWorkPhotoKey(classId, studentId);
  return key ? (memPhotos.get(key) || null) : null;
}

export function hasStudentWorkPhoto(classId, studentId) {
  const key = makeWorkPhotoKey(classId, studentId);
  return Boolean(key && (memPhotos.has(key) || knownPhotoKeys.has(key)));
}

export async function setStudentWorkPhotoData(classId, studentId, { dataUrl, width = 480, height = 640, caption = '', img = null } = {}) {
  const key = makeWorkPhotoKey(classId, studentId);
  if (!key || !SAFE_DATA_URL_RE.test(String(dataUrl || ''))) throw new Error('PHOTO_INVALID_DATA');
  const cleanW = Math.min(2048, Math.max(12, Math.round(Number(width) || 480)));
  const cleanH = Math.min(2048, Math.max(12, Math.round(Number(height) || 640)));
  const cleanCap = rsCleanStr(caption || 'Ảnh bài vở sạch đẹp của con', 58);
  const readyImg = img || (await decodeDataUrlToImg(dataUrl));
  const entry = setLruPhoto(key, { dataUrl, width: cleanW, height: cleanH, caption: cleanCap, img: readyImg });
  await idbPutWorkPhoto(key, { dataUrl, width: cleanW, height: cleanH, caption: cleanCap, updatedAt: Date.now() });
  return entry;
}

export async function attachStudentWorkPhoto(classId, studentId, fileOrBlob, caption = 'Ảnh bài vở sạch đẹp của con') {
  const key = makeWorkPhotoKey(classId, studentId);
  if (!key) throw new Error('PHOTO_UNSAFE_ID');
  const compressed = await compressWorkPhotoBlob(fileOrBlob);
  return setStudentWorkPhotoData(classId, studentId, { ...compressed, caption });
}

export async function updateStudentPhotoCaption(classId, studentId, caption) {
  const key = makeWorkPhotoKey(classId, studentId), cur = key ? memPhotos.get(key) : null;
  if (!cur) return null;
  cur.caption = rsCleanStr(caption, 58);
  await idbPutWorkPhoto(key, { dataUrl: cur.dataUrl, width: cur.width, height: cur.height, caption: cur.caption, updatedAt: Date.now() });
  return cur;
}

export async function removeStudentWorkPhoto(classId, studentId) {
  return deleteWorkPhotoById(classId, studentId, { recoverable: false }); // teacher-initiated "Gỡ ảnh": never resurrected by a later Undo
}

export async function ensureStudentWorkPhotoLoaded(classId, studentId) {
  const key = makeWorkPhotoKey(classId, studentId);
  if (!key) return null;
  if (memPhotos.has(key)) return memPhotos.get(key);
  const saved = await idbGetWorkPhoto(key);
  if (!saved || !SAFE_DATA_URL_RE.test(String(saved.dataUrl || ''))) {
    knownPhotoKeys.delete(key);
    return null;
  }
  const img = await decodeDataUrlToImg(saved.dataUrl);
  return setLruPhoto(key, {
    dataUrl: saved.dataUrl,
    width: Math.min(2048, Math.max(12, Math.round(Number(saved.width) || 480))),
    height: Math.min(2048, Math.max(12, Math.round(Number(saved.height) || 640))),
    caption: rsCleanStr(saved.caption || 'Ảnh bài vở sạch đẹp của con', 58),
    img,
  });
}

export async function hydrateClassWorkPhotos(classId, studentIds = [], priorityStudentId = '') {
  if (!rsIsSafeId(classId) || !Array.isArray(studentIds)) return 0;
  const prefix = `${classId}::`;
  const idbKeys = new Set((await idbListWorkPhotoKeys()).filter((k) => k.startsWith(prefix)));
  for (const k of idbKeys) knownPhotoKeys.add(k);
  const ordered = priorityStudentId && studentIds.includes(priorityStudentId)
    ? [priorityStudentId, ...studentIds.filter((x) => x !== priorityStudentId)]
    : studentIds;
  let loaded = 0;
  for (const sid of ordered.slice(0, 120)) {
    const key = makeWorkPhotoKey(classId, sid);
    if (key && idbKeys.has(key) && !memPhotos.has(key) && (await ensureStudentWorkPhotoLoaded(classId, sid))) loaded++;
  }
  return loaded;
}
