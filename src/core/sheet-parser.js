// Universal School Spreadsheet Parser (.xlsx OOXML, .xls HTML-Table, BIFF8 .xls, CSV/TSV) with 2-Tier Merged-Header Support
import { ozColLettersToIdx, readZipEntries } from './ooxml-zip.js';

function spDecodeXmlText(s = '') {
  return String(s)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}

function spExtractTagTexts(xml, tag) {
  const out = [];
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'g');
  for (const m of xml.matchAll(re)) out.push(spDecodeXmlText(m[1]));
  return out;
}

function spParseWorksheetXml(xml, sharedStrings) {
  const merges = [];
  for (const m of xml.matchAll(/<mergeCell\b[^>]*\bref="([A-Z]+)(\d+):([A-Z]+)(\d+)"/gi)) {
    merges.push({
      c1: ozColLettersToIdx(m[1]), r1: Number(m[2]),
      c2: ozColLettersToIdx(m[3]), r2: Number(m[4]),
    });
  }

  const rowMap = new Map();
  let maxCol = 0;
  for (const rm of xml.matchAll(/<row\b[^>]*\br="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
    const rNum = Number(rm[1]);
    const cells = new Map();
    for (const cm of rm[2].matchAll(/<c\b([^/>]*)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = cm[1], body = cm[2] || '';
      const refM = attrs.match(/\br="([A-Z]+)\d+"/i);
      if (!refM) continue;
      const cIdx = ozColLettersToIdx(refM[1]);
      if (cIdx > maxCol) maxCol = cIdx;
      const typeM = attrs.match(/\bt="([^"]+)"/);
      const t = typeM ? typeM[1] : '';
      let val = '';
      if (t === 's') {
        const vm = body.match(/<v>(\d+)<\/v>/);
        val = vm ? (sharedStrings[Number(vm[1])] ?? '') : '';
      } else if (t === 'inlineStr') {
        val = spExtractTagTexts(body, 't').join('');
      } else {
        const vm = body.match(/<v>([\s\S]*?)<\/v>/);
        val = vm ? spDecodeXmlText(vm[1]) : spExtractTagTexts(body, 't').join('');
      }
      cells.set(cIdx, String(val).trim());
    }
    if (cells.size) rowMap.set(rNum, cells);
  }

  // Propagate horizontal & vertical merged header values so 2-tier CSDL headers ("Tiếng Việt" -> "Điểm KTĐK") stay linked
  for (const mg of merges) {
    const anchor = rowMap.get(mg.r1)?.get(mg.c1) || '';
    if (!anchor) continue;
    for (let r = mg.r1; r <= Math.min(mg.r2, mg.r1 + 4); r++) {
      if (!rowMap.has(r)) rowMap.set(r, new Map());
      for (let c = mg.c1; c <= mg.c2; c++) {
        if (!rowMap.get(r).get(c)) rowMap.get(r).set(c, anchor);
      }
    }
  }

  const sortedRowNums = [...rowMap.keys()].sort((a, b) => a - b);
  const grid = [], row1Numbers = [];
  for (const rNum of sortedRowNums) {
    const cMap = rowMap.get(rNum);
    const arr = Array.from({ length: maxCol + 1 }, (_, i) => cMap.get(i) || '');
    if (arr.some(Boolean)) {
      grid.push(arr);
      row1Numbers.push(rNum);
    }
  }
  return { grid, row1Numbers };
}

export async function parseOoxmlWorkbook(buffer) {
  const entries = await readZipEntries(buffer);
  const dec = new TextDecoder('utf-8');
  const ssXml = entries.has('xl/sharedStrings.xml') ? dec.decode(entries.get('xl/sharedStrings.xml')) : '';
  const sharedStrings = [];
  for (const si of ssXml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) {
    sharedStrings.push(spExtractTagTexts(si[1], 't').join(''));
  }

  const wbXml = entries.has('xl/workbook.xml') ? dec.decode(entries.get('xl/workbook.xml')) : '';
  const relXml = entries.has('xl/_rels/workbook.xml.rels') ? dec.decode(entries.get('xl/_rels/workbook.xml.rels')) : '';
  const relMap = new Map();
  for (const rm of relXml.matchAll(/<Relationship\b[^>]*\bId="([^"]+)"[^>]*\bTarget="([^"]+)"/gi)) {
    const target = rm[2].replace(/^\/+/, '');
    relMap.set(rm[1], target.startsWith('xl/') ? target : `xl/${target}`);
  }
  for (const rm of relXml.matchAll(/<Relationship\b[^>]*\bTarget="([^"]+)"[^>]*\bId="([^"]+)"/gi)) {
    const target = rm[1].replace(/^\/+/, '');
    if (!relMap.has(rm[2])) relMap.set(rm[2], target.startsWith('xl/') ? target : `xl/${target}`);
  }

  const sheets = [];
  for (const sm of wbXml.matchAll(/<sheet\b[^>]*\bname="([^"]+)"[^>]*\br:id="([^"]+)"/gi)) {
    const path = relMap.get(sm[2]);
    if (path && entries.has(path)) sheets.push({ name: spDecodeXmlText(sm[1]), path });
  }
  if (!sheets.length) {
    for (const k of entries.keys()) {
      if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(k)) sheets.push({ name: k.split('/').pop(), path: k });
    }
  }

  const parsedSheets = sheets.map((sh) => {
    const { grid, row1Numbers } = spParseWorksheetXml(dec.decode(entries.get(sh.path)), sharedStrings);
    return { ...sh, grid, row1Numbers };
  });

  // Auto-select sheet with highest student-like row density (avoids "Hướng dẫn" cover tab)
  let bestIdx = 0, bestScore = -1;
  parsedSheets.forEach((sh, i) => {
    const hasHdr = sh.grid.slice(0, 15).some((r) => /(họ và tên|họ tên|họ đệm|mã định danh)/i.test(r.join(" "))) ? 100 : 0;
    const score = hasHdr + sh.grid.filter((r) => r.filter(Boolean).length >= 3).length;
    if (score > bestScore) { bestScore = score; bestIdx = i; }
  });
  return { kind: 'xlsx', sheets: parsedSheets, activeSheetIdx: bestIdx };
}

export function parseHtmlTableSpreadsheet(htmlText = '') {
  const rows = [];
  for (const trM of htmlText.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const row = [];
    for (const tdM of trM[1].matchAll(/<t[dh]\b([^>]*)>([\s\S]*?)<\/t[dh]>/gi)) {
      const colspan = Math.min(12, Math.max(1, Number((tdM[1].match(/colspan=["']?(\d+)/i) || [])[1]) || 1));
      const clean = spDecodeXmlText(tdM[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
      for (let k = 0; k < colspan; k++) row.push(clean);
    }
    if (row.some(Boolean)) rows.push(row);
  }
  return { kind: 'html-xls', sheets: [{ name: 'Bảng dữ liệu', path: '', grid: rows, row1Numbers: rows.map((_, i) => i + 1) }], activeSheetIdx: 0 };
}

export function parseDelimitedTextGrid(text = '') {
  const lines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return { kind: 'text', sheets: [{ name: 'Dữ liệu dán', path: '', grid: [], row1Numbers: [] }], activeSheetIdx: 0 };
  const sample = lines.slice(0, 6).join('\n');
  const delim = sample.includes('\t') ? '\t' : (sample.split(';').length > sample.split(',').length ? ';' : ',');
  const grid = lines.map((ln) => {
    if (delim === '\t') return ln.split('\t').map((c) => c.trim().replace(/^"|"$/g, ''));
    const cells = [];
    let cur = '', inQ = false;
    for (let i = 0; i < ln.length; i++) {
      const ch = ln[i];
      if (ch === '"') { if (inQ && ln[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ; }
      else if (ch === delim && !inQ) { cells.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    cells.push(cur.trim());
    return cells;
  });
  return { kind: 'csv', sheets: [{ name: 'Bảng CSV/TSV', path: '', grid, row1Numbers: grid.map((_, i) => i + 1) }], activeSheetIdx: 0 };
}

async function spLoadBiffXlsViaCdn(buffer) {
  if (typeof window !== 'undefined' && !window.XLSX) {
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
      s.onload = resolve; s.onerror = () => reject(new Error('CDN_XLSX_LOAD_FAILED'));
      document.head.appendChild(s);
    });
  }
  const wb = window.XLSX.read(buffer, { type: 'array' });
  const sheets = wb.SheetNames.map((name) => {
    const grid = window.XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '' })
      .map((r) => r.map((v) => String(v ?? '').trim())).filter((r) => r.some(Boolean));
    return { name, path: '', grid, row1Numbers: grid.map((_, i) => i + 1) };
  });
  return { kind: 'biff-xls', sheets, activeSheetIdx: 0 };
}

export async function parseSpreadsheetBuffer(buffer, filename = '') {
  const u8 = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (u8[0] === 0x50 && u8[1] === 0x4b) return parseOoxmlWorkbook(u8);
  if (u8[0] === 0xd0 && u8[1] === 0xcf) return spLoadBiffXlsViaCdn(u8);
  const headText = new TextDecoder('utf-8').decode(u8);
  if (/<table[\s>]|<tr[\s>]/i.test(headText)) return parseHtmlTableSpreadsheet(headText);
  if (/\.csv$|\.tsv$|\.txt$/i.test(filename) || headText.includes('\t') || headText.includes(',')) {
    return parseDelimitedTextGrid(headText);
  }
  return parseDelimitedTextGrid(headText);
}
