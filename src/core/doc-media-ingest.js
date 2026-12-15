// Multi-Format Document & Photo Ingest (.docx OOXML, 2-Tier Digital/Scan .pdf, Compressed Photo OCR with Offline Fallback)
import { readZipEntries } from './ooxml-zip.js';
import { parseDelimitedTextGrid, parseSpreadsheetBuffer } from './sheet-parser.js';

function dmDecodeXml(s = '') {
  return String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}

export async function parseDocxBuffer(buffer) {
  const entries = await readZipEntries(buffer);
  const xmlBytes = entries.get('word/document.xml');
  if (!xmlBytes) throw new Error('INVALID_DOCX');
  const xml = new TextDecoder('utf-8').decode(xmlBytes);

  const tables = [];
  for (const tblM of xml.matchAll(/<w:tbl\b[^>]*>([\s\S]*?)<\/w:tbl>/g)) {
    const grid = [];
    for (const trM of tblM[1].matchAll(/<w:tr\b[^>]*>([\s\S]*?)<\/w:tr>/g)) {
      const row = [];
      for (const tcM of trM[1].matchAll(/<w:tc\b[^>]*>([\s\S]*?)<\/w:tc>/g)) {
        const texts = [...tcM[1].matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map((m) => dmDecodeXml(m[1]));
        row.push(texts.join('').replace(/\s+/g, ' ').trim());
      }
      if (row.some(Boolean)) grid.push(row);
    }
    if (grid.length) tables.push(grid);
  }

  const strippedNoTbl = xml.replace(/<w:tbl\b[^>]*>[\s\S]*?<\/w:tbl>/g, '');
  const lines = [];
  for (const pM of strippedNoTbl.matchAll(/<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g)) {
    const t = [...pM[1].matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map((m) => dmDecodeXml(m[1])).join('').replace(/\s+/g, ' ').trim();
    if (t) lines.push(t);
  }

  return {
    kind: 'docx',
    sheets: tables.map((grid, i) => ({ name: `Bảng Word #${i + 1}`, path: '', grid, row1Numbers: grid.map((_, r) => r + 1) })),
    activeSheetIdx: 0,
    lines,
  };
}

function dmLoadScriptOnce(url, globalCheck) {
  if (typeof window === 'undefined') return Promise.reject(new Error('NO_WINDOW'));
  if (globalCheck()) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = url; s.onload = resolve; s.onerror = () => reject(new Error(`LOAD_FAIL_${url}`));
    document.head.appendChild(s);
  });
}

export async function parsePdfBuffer(buffer) {
  await dmLoadScriptOnce('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', () => Boolean(window.pdfjsLib));
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
  const pdf = await window.pdfjsLib.getDocument({ data: buffer }).promise;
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

  // Tier-2 Fallback: Scanned PDF with no digital text -> render page 1 to JPEG for Photo OCR & Pin-Zoom Strip
  if (allLines.join('').length < 15 && pdf.numPages >= 1) {
    const page = await pdf.getPage(1);
    const vp = page.getViewport({ scale: 1.7 });
    const cv = document.createElement('canvas');
    cv.width = vp.width; cv.height = vp.height;
    await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
    return parseImageDataUrl(cv.toDataURL('image/jpeg', 0.85), 'PDF_Scan.jpg');
  }

  return {
    kind: 'pdf',
    sheets: [{ name: 'Bảng trích từ PDF', path: '', grid: allRows, row1Numbers: allRows.map((_, i) => i + 1) }],
    activeSheetIdx: 0,
    lines: allLines,
  };
}

export async function compressImageFileToDataUrl(fileOrBlob, maxDim = 1280) {
  const bmpUrl = URL.createObjectURL(fileOrBlob);
  try {
    const img = await new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im); im.onerror = rej; im.src = bmpUrl;
    });
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(img.width * scale));
    cv.height = Math.max(1, Math.round(img.height * scale));
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/jpeg', 0.84);
  } finally {
    URL.revokeObjectURL(bmpUrl);
  }
}

export async function runClientVietnameseOcr(imageDataUrl, onProgress) {
  await dmLoadScriptOnce('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js', () => Boolean(window.Tesseract));
  const res = await window.Tesseract.recognize(imageDataUrl, 'vie', {
    logger: (m) => { if (onProgress && m.status === 'recognizing text') onProgress(Math.round((m.progress || 0) * 100)); },
  });
  const rawText = String(res?.data?.text || '').trim();
  const lines = rawText.split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l.length >= 2);
  const grid = lines.map((ln) => ln.split(/\s{2,}|\t|\|/).map((c) => c.trim()).filter(Boolean));
  return { lines, grid };
}

export async function parseImageDataUrl(imageDataUrl, filename = 'anh_chup.jpg', onStatus) {
  if (onStatus) onStatus('Đang đọc chữ Tiếng Việt trên ảnh...');
  try {
    const resp = await fetch('https://edu.minhtilab.com/api/smart-ocr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageDataUrl }),
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data?.ok && (Array.isArray(data.grid) || Array.isArray(data.lines))) {
        const grid = data.grid || [];
        return {
          kind: 'image', previewDataUrl: imageDataUrl, filename, ocrEngine: 'vision',
          sheets: [{ name: 'Đọc từ Ảnh chụp', path: '', grid, row1Numbers: grid.map((_, i) => i + 1) }],
          activeSheetIdx: 0, lines: data.lines || grid.map((r) => r.join(' — ')),
        };
      }
    }
  } catch (_) {}

  // Graceful Client-Side Offline Fallback + Pin-Zoom Reference Strip
  try {
    const { lines, grid } = await runClientVietnameseOcr(imageDataUrl, (pct) => {
      if (onStatus) onStatus(`Đang nhận diện chữ Tiếng Việt tại máy (${pct}%)...`);
    });
    return {
      kind: 'image', previewDataUrl: imageDataUrl, filename, ocrEngine: 'local-vie',
      sheets: [{ name: 'Đọc từ Ảnh chụp', path: '', grid, row1Numbers: grid.map((_, i) => i + 1) }],
      activeSheetIdx: 0, lines,
    };
  } catch (_) {
    return {
      kind: 'image', previewDataUrl: imageDataUrl, filename, ocrEngine: 'manual-pin',
      sheets: [{ name: 'Ảnh đối chiếu', path: '', grid: [], row1Numbers: [] }],
      activeSheetIdx: 0, lines: [],
    };
  }
}

export async function ingestAnyTeacherFile(file, onStatus) {
  const name = String(file?.name || '').toLowerCase();
  const type = String(file?.type || '').toLowerCase();
  if (type.startsWith('image/') || /\.(png|jpe?g|webp|bmp)$/i.test(name)) {
    const dataUrl = await compressImageFileToDataUrl(file);
    return parseImageDataUrl(dataUrl, file.name, onStatus);
  }
  const buf = await file.arrayBuffer();
  if (/\.docx$/i.test(name)) return { ...(await parseDocxBuffer(buf)), rawBuffer: buf, filename: file.name };
  if (/\.pdf$/i.test(name) || type === 'application/pdf') return { ...(await parsePdfBuffer(buf)), filename: file.name };
  if (/\.(txt|tsv|csv)$/i.test(name)) return { ...parseDelimitedTextGrid(new TextDecoder('utf-8').decode(buf)), filename: file.name };
  return { ...(await parseSpreadsheetBuffer(buf, file.name)), rawBuffer: buf, filename: file.name };
}
