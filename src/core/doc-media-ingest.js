// Multi-Format Document & Photo Ingest v6.5 (Tier-1 Free Chrome Desktop Gemini Nano + Local Tesseract SRI + Opt-In Cloud AI)
import { tryExtractDocViaChromeAi } from './chrome-local-ai.js';
import { readZipEntries } from './ooxml-zip.js';
import { parseDelimitedTextGrid, parseSpreadsheetBuffer } from './sheet-parser.js';

export const CLOUD_OCR_OPTIN_KEY = 'edu_cloud_ocr_optin';
const DM_PDFJS_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
const DM_PDFJS_SRI = 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e';
const DM_PDF_WORKER_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
const DM_PDF_WORKER_SRI = 'sha384-SnzOobpRMLXZ52iJvZm/C0fYw0OQemTXzTjIsdsfMcrCtCEe9qgzxTd3RSklO5x2';
const DM_TESS_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
const DM_TESS_SRI = 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F';
const DM_TESS_WORKER_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js';
const DM_TESS_WORKER_SRI = 'sha384-zxn+VqofFzXpH99dUb3fa4ywoSBQJPy6/6oEaJHPlblZXr53a0g1Jl6720vgSzB7';
const DM_TESS_CORE_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.0/tesseract-core-lstm.wasm.js';
const DM_TESS_CORE_SRI = 'sha384-/g/sRSh93g4aI/29sRO3yru++WEMaPkkq3snPSbedkVM5c0BH5pO/qmDB72CpHAp';
const DM_TESS_LANG_BASE = 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/vie@1.0.0/4.0.0_best_int';
const DM_TESS_VIE_URL = `${DM_TESS_LANG_BASE}/vie.traineddata.gz`;
const DM_TESS_VIE_SRI = 'sha384-Q7Vbi1aego5keHb+cBd+Sd2rYCZm5Z6oD6NnlKumcwhOnGeHOOYiRrD7U2AOy4Fr';

const dmSriBlobCache = new Map();

export function isCloudOcrOptedIn() {
  try { return typeof window !== 'undefined' && window.localStorage?.getItem(CLOUD_OCR_OPTIN_KEY) === '1'; } catch (_) { return false; }
}

export function setCloudOcrOptIn(enabled) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (enabled) window.localStorage.setItem(CLOUD_OCR_OPTIN_KEY, '1');
      else window.localStorage.removeItem(CLOUD_OCR_OPTIN_KEY);
    }
  } catch (_) {}
}

export function dmSanitizeOcrText(s = '') {
  return String(s ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
}

function dmDecodeXml(s = '') {
  return String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}

export async function parseDocxBuffer(buffer) {
  const entries = await readZipEntries(buffer, { xmlOnly: true });
  const xmlBytes = entries.get('word/document.xml');
  if (!xmlBytes) throw new Error('INVALID_DOCX');
  const xml = new TextDecoder('utf-8').decode(xmlBytes);

  const tables = [];
  for (const tblM of xml.matchAll(/<w:tbl\b[^>]*>([\s\S]*?)<\/w:tbl>/g)) {
    const grid = [];
    for (const trM of tblM[1].matchAll(/<w:tr\b[^>]*>([\s\S]*?)<\/w:tr>/g)) {
      if (grid.length >= 1000) break;
      const row = [];
      for (const tcM of trM[1].matchAll(/<w:tc\b[^>]*>([\s\S]*?)<\/w:tc>/g)) {
        if (row.length >= 64) break;
        const texts = [...tcM[1].matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map((m) => dmDecodeXml(m[1]));
        row.push(texts.join('').replace(/\s+/g, ' ').trim().slice(0, 1200));
      }
      if (row.some(Boolean)) grid.push(row);
    }
    if (grid.length) tables.push(grid);
  }

  const strippedNoTbl = xml.replace(/<w:tbl\b[^>]*>[\s\S]*?<\/w:tbl>/g, '');
  const lines = [];
  for (const pM of strippedNoTbl.matchAll(/<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g)) {
    if (lines.length >= 1000) break;
    const t = [...pM[1].matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map((m) => dmDecodeXml(m[1])).join('').replace(/\s+/g, ' ').trim();
    if (t) lines.push(t.slice(0, 1200));
  }
  return { kind: 'docx', sheets: tables.map((grid, i) => ({ name: `Bảng Word #${i + 1}`, path: '', grid, row1Numbers: grid.map((_, r) => r + 1) })), activeSheetIdx: 0, lines };
}

function dmLoadScriptOnce(url, sri, globalCheck) {
  if (typeof window === 'undefined') return Promise.reject(new Error('NO_WINDOW'));
  if (globalCheck()) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = url; s.integrity = sri; s.crossOrigin = 'anonymous';
    s.onload = resolve; s.onerror = () => reject(new Error(`LOAD_FAIL_${url}`));
    document.head.appendChild(s);
  });
}

function dmEnsureSriBlobUrl(cacheKey, url, sri, suffix = '', prefixJs = '') {
  if (!dmSriBlobCache.has(cacheKey)) {
    const p = fetch(url, { integrity: sri, mode: 'cors', credentials: 'omit' })
      .then(async (res) => {
        if (!res.ok) throw new Error(`SRI_BLOB_FAIL_${cacheKey}`);
        return `${URL.createObjectURL(new Blob([prefixJs, await res.text()], { type: 'text/javascript' }))}${suffix}`;
      })
      .catch((err) => { dmSriBlobCache.delete(cacheKey); throw err; });
    dmSriBlobCache.set(cacheKey, p);
  }
  return dmSriBlobCache.get(cacheKey);
}

export async function parsePdfBuffer(buffer) {
  await dmLoadScriptOnce(DM_PDFJS_URL, DM_PDFJS_SRI, () => Boolean(window.pdfjsLib));
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = await dmEnsureSriBlobUrl('pdfWorker', DM_PDF_WORKER_URL, DM_PDF_WORKER_SRI);
  const pdf = await window.pdfjsLib.getDocument({ data: buffer, isEvalSupported: false }).promise;
  const allRows = [], allLines = [];

  for (let p = 1; p <= Math.min(pdf.numPages, 5); p++) {
    const page = await pdf.getPage(p);
    const tc = await page.getTextContent();
    const buckets = [];
    for (const it of tc.items) {
      const str = String(it.str || '').trim();
      if (!str) continue;
      const x = it.transform[4], y = it.transform[5];
      let row = buckets.find((b) => Math.abs(b.y - y) <= 5.5);
      if (!row) { row = { y, items: [] }; buckets.push(row); }
      row.items.push({ x, str });
    }
    buckets.sort((a, b) => b.y - a.y);
    for (const b of buckets) {
      b.items.sort((u, v) => u.x - v.x);
      const cells = [];
      let prevX = null;
      for (const item of b.items) {
        if (prevX !== null && item.x - prevX > 22) cells.push(item.str);
        else if (cells.length) cells[cells.length - 1] = `${cells[cells.length - 1]} ${item.str}`.trim();
        else cells.push(item.str);
        prevX = item.x + item.str.length * 4.5;
      }
      if (cells.length >= 2) allRows.push(cells);
      allLines.push(cells.join('  '));
    }
  }

  if (allLines.join('').length < 15 && pdf.numPages >= 1) {
    const page = await pdf.getPage(1), vp = page.getViewport({ scale: 1.7 }), cv = document.createElement('canvas');
    cv.width = Math.min(2400, Math.round(vp.width)); cv.height = Math.min(3200, Math.round(vp.height));
    await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
    return parseImageDataUrl(cv.toDataURL('image/jpeg', 0.85), 'PDF_Scan.jpg');
  }
  return { kind: 'pdf', sheets: [{ name: 'Bảng trích từ PDF', path: '', grid: allRows, row1Numbers: allRows.map((_, i) => i + 1) }], activeSheetIdx: 0, lines: allLines };
}

export async function compressImageFileToDataUrl(fileOrBlob, maxDim = 1280) {
  const bmpUrl = URL.createObjectURL(fileOrBlob);
  try {
    const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = bmpUrl; });
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(img.width * scale)); cv.height = Math.max(1, Math.round(img.height * scale));
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/jpeg', 0.84);
  } finally { URL.revokeObjectURL(bmpUrl); }
}

export async function runClientVietnameseOcr(imageDataUrl, onProgress) {
  await dmLoadScriptOnce(DM_TESS_URL, DM_TESS_SRI, () => Boolean(window.Tesseract));
  const sriFetchGuard = `(()=>{const f=self.fetch.bind(self);self.fetch=(u,o={})=>String(u).includes('/vie.traineddata')?f(${JSON.stringify(DM_TESS_VIE_URL)},{...o,integrity:${JSON.stringify(DM_TESS_VIE_SRI)},mode:'cors',credentials:'omit'}):f(u,o);})();\n`;
  const [workerPath, corePath] = await Promise.all([
    dmEnsureSriBlobUrl('tessWorker', DM_TESS_WORKER_URL, DM_TESS_WORKER_SRI, '', sriFetchGuard),
    dmEnsureSriBlobUrl('tessCore', DM_TESS_CORE_URL, DM_TESS_CORE_SRI, '#core.js'),
  ]);
  const res = await window.Tesseract.recognize(imageDataUrl, 'vie', {
    workerPath, corePath, langPath: DM_TESS_LANG_BASE, workerBlobURL: false,
    logger: (m) => { if (onProgress && m.status === 'recognizing text') onProgress(Math.round((m.progress || 0) * 100)); },
  });
  const rawLines = String(res?.data?.text || '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '').split(/\r?\n/);
  const lines = rawLines.map((l) => dmSanitizeOcrText(l)).filter((l) => l.length >= 2);
  const grid = rawLines.map((ln) => ln.split(/\s{2,}|\t|\|/).map((c) => dmSanitizeOcrText(c)).filter(Boolean)).filter((r) => r.length > 0);
  return { lines, grid };
}

export async function parseImageDataUrl(imageDataUrl, filename = 'anh_chup.jpg', onStatus) {
  const safePreview = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(imageDataUrl || '')) ? imageDataUrl : '';
  const nanoDoc = safePreview ? await tryExtractDocViaChromeAi(safePreview, filename, onStatus) : null;
  if (nanoDoc) return nanoDoc;

  if (isCloudOcrOptedIn() && safePreview && typeof location !== 'undefined' && /^https?:$/i.test(location.protocol)) {
    if (onStatus) onStatus('Đang đọc chữ Tiếng Việt qua Cloud AI (không lưu trữ)...');
    try {
      const resp = await fetch('/api/smart-ocr', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ imageDataUrl: safePreview }) });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.ok && (Array.isArray(data.grid) || Array.isArray(data.lines))) {
          const grid = (data.grid || []).map((r) => (Array.isArray(r) ? r.map((c) => dmSanitizeOcrText(c)) : []));
          const cleanLines = (data.lines || grid.map((r) => r.join(' — '))).map((l) => dmSanitizeOcrText(l)).filter(Boolean);
          return { kind: 'image', previewDataUrl: safePreview, filename, ocrEngine: 'vision', sheets: [{ name: 'Đọc từ Ảnh chụp', path: '', grid, row1Numbers: grid.map((_, i) => i + 1) }], activeSheetIdx: 0, lines: cleanLines };
        }
      }
    } catch (_) {}
  }

  try {
    const { lines, grid } = await runClientVietnameseOcr(safePreview || imageDataUrl, (pct) => { if (onStatus) onStatus(`Đang nhận diện chữ Tiếng Việt ngay trên máy cô (${pct}%)...`); });
    return { kind: 'image', previewDataUrl: safePreview, filename, ocrEngine: 'local-vie', sheets: [{ name: 'Đọc từ Ảnh chụp', path: '', grid, row1Numbers: grid.map((_, i) => i + 1) }], activeSheetIdx: 0, lines };
  } catch (_) {
    return { kind: 'image', previewDataUrl: safePreview, filename, ocrEngine: 'manual-pin', sheets: [{ name: 'Ảnh đối chiếu', path: '', grid: [], row1Numbers: [] }], activeSheetIdx: 0, lines: [] };
  }
}

export async function ingestAnyTeacherFile(file, onStatus) {
  const name = String(file?.name || '').toLowerCase(), type = String(file?.type || '').toLowerCase(), size = Number(file?.size || 0);
  if (type.startsWith('image/') || /\.(png|jpe?g|webp|bmp)$/i.test(name)) {
    if (size > 15 * 1024 * 1024) throw new Error('FILE_TOO_LARGE');
    return parseImageDataUrl(await compressImageFileToDataUrl(file), file.name, onStatus);
  }
  if (size > 10 * 1024 * 1024) throw new Error('FILE_TOO_LARGE');
  const buf = await file.arrayBuffer();
  if (/\.docx$/i.test(name)) return { ...(await parseDocxBuffer(buf)), rawBuffer: buf, filename: file.name };
  if (/\.pdf$/i.test(name) || type === 'application/pdf') return { ...(await parsePdfBuffer(buf)), filename: file.name };
  if (/\.(txt|tsv|csv)$/i.test(name)) return { ...parseDelimitedTextGrid(new TextDecoder('utf-8').decode(buf)), filename: file.name };
  return { ...(await parseSpreadsheetBuffer(buf, file.name)), rawBuffer: buf, filename: file.name };
}
