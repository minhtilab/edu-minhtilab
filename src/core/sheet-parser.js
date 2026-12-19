// Universal School Spreadsheet Parser v7.1.5 (.xlsx OOXML, .xls HTML-Table, Isolated Web-Worker BIFF8 .xls v0.20.3 + SRI)
import { ozColLettersToIdx } from './ooxml-patch.js';
import { readZipEntries } from './ooxml-zip.js';

const SP_MAX_COL = 127;
const SP_MAX_ROW = 2000;
const SP_XLSX_URL = 'https://cdn.jsdelivr.net/npm/@e965/xlsx@0.20.3/dist/xlsx.full.min.js';
const SP_XLSX_SRI = 'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';
let spXlsxSrcPromise = null;

function spDecodeXmlText(s = '') {
  return String(s)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&#(\d{1,7});/g, (_, n) => { const cp = Number(n); return cp >= 0x20 && cp <= 0x10ffff ? String.fromCodePoint(cp) : ''; })
    .replace(/&#x([0-9a-fA-F]{1,6});/g, (_, h) => { const cp = parseInt(h, 16); return cp >= 0x20 && cp <= 0x10ffff ? String.fromCodePoint(cp) : ''; });
}

function spExtractTagTexts(xml, tag) {
  const out = [];
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'g');
  for (const m of xml.matchAll(re)) out.push(spDecodeXmlText(m[1]));
  return out;
}

function spParseWorksheetXml(xml, sharedStrings) {
  const merges = [];
  for (const m of xml.matchAll(/<mergeCell\b[^>]*\bref="([A-Z]{1,3})(\d{1,5}):([A-Z]{1,3})(\d{1,5})"/gi)) {
    if (merges.length >= 512) break;
    const c1 = ozColLettersToIdx(m[1]), r1 = Number(m[2]);
    const c2 = ozColLettersToIdx(m[3]), r2 = Number(m[4]);
    if (c1 < 0 || c2 < c1 || c1 > SP_MAX_COL || r1 < 1 || r1 > SP_MAX_ROW) continue;
    merges.push({ c1, r1, c2: Math.min(SP_MAX_COL, c2), r2: Math.min(SP_MAX_ROW, r2) });
  }

  const rowMap = new Map();
  let maxCol = 0;
  for (const rm of xml.matchAll(/<row\b[^>]*\br="(\d{1,5})"[^>]*>([\s\S]*?)<\/row>/g)) {
    const rNum = Number(rm[1]);
    if (rNum < 1 || rNum > SP_MAX_ROW || rowMap.size >= SP_MAX_ROW) continue;
    const cells = new Map();
    for (const cm of rm[2].matchAll(/<c\b([^/>]*)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = cm[1], body = cm[2] || '';
      const refM = attrs.match(/\br="([A-Z]{1,3})\d{1,5}"/i);
      if (!refM) continue;
      const cIdx = ozColLettersToIdx(refM[1]);
      if (cIdx < 0 || cIdx > SP_MAX_COL) continue;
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
      cells.set(cIdx, String(val).trim().slice(0, 1200));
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

function spCleanRelTarget(rawTarget = '') {
  const clean = String(rawTarget || '').trim().replace(/^\/+/, '');
  if (!clean || clean.includes('\\') || clean.split('/').includes('..') || /^[a-z]+:/i.test(clean)) return '';
  return clean.startsWith('xl/') ? clean : `xl/${clean}`;
}

export async function parseOoxmlWorkbook(buffer) {
  const entries = await readZipEntries(buffer, { xmlOnly: true });
  const dec = new TextDecoder('utf-8');
  const ssXml = entries.has('xl/sharedStrings.xml') ? dec.decode(entries.get('xl/sharedStrings.xml')) : '';
  const sharedStrings = [];
  for (const si of ssXml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) {
    if (sharedStrings.length >= 25000) break;
    sharedStrings.push(spExtractTagTexts(si[1], 't').join('').slice(0, 1200));
  }

  const wbXml = entries.has('xl/workbook.xml') ? dec.decode(entries.get('xl/workbook.xml')) : '';
  const relXml = entries.has('xl/_rels/workbook.xml.rels') ? dec.decode(entries.get('xl/_rels/workbook.xml.rels')) : '';
  const relMap = new Map();
  for (const rm of relXml.matchAll(/<Relationship\b([^>]*)\/?>/gi)) {
    if (/TargetMode\s*=\s*["']External["']/i.test(rm[1])) continue;
    const idM = rm[1].match(/\bId="([^"]+)"/i);
    const tgM = rm[1].match(/\bTarget="([^"]+)"/i);
    const target = tgM ? spCleanRelTarget(tgM[1]) : '';
    if (idM && target && !relMap.has(idM[1])) relMap.set(idM[1], target);
  }

  const sheets = [];
  for (const sm of wbXml.matchAll(/<sheet\b[^>]*\bname="([^"]+)"[^>]*\br:id="([^"]+)"/gi)) {
    const path = relMap.get(sm[2]);
    if (path && entries.has(path) && sheets.length < 24) sheets.push({ name: spDecodeXmlText(sm[1]).slice(0, 80), path });
  }
  if (!sheets.length) {
    for (const k of entries.keys()) {
      if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(k) && sheets.length < 24) sheets.push({ name: k.split('/').pop(), path: k });
    }
  }

  const parsedSheets = sheets.map((sh) => {
    const { grid, row1Numbers } = spParseWorksheetXml(dec.decode(entries.get(sh.path)), sharedStrings);
    return { ...sh, grid, row1Numbers };
  });

  let bestIdx = 0, bestScore = -1;
  parsedSheets.forEach((sh, i) => {
    const hasHdr = sh.grid.slice(0, 15).some((r) => /(họ và tên|họ tên|họ đệm|mã định danh)/i.test(r.join(' '))) ? 100 : 0;
    const score = hasHdr + sh.grid.filter((r) => r.filter(Boolean).length >= 3).length;
    if (score > bestScore) { bestScore = score; bestIdx = i; }
  });
  return { kind: 'xlsx', sheets: parsedSheets, activeSheetIdx: bestIdx };
}

export function parseHtmlTableSpreadsheet(htmlText = '') {
  const rows = [];
  for (const trM of String(htmlText).slice(0, 2_000_000).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    if (rows.length >= SP_MAX_ROW) break;
    const row = [];
    for (const tdM of trM[1].matchAll(/<t[dh]\b([^>]*)>([\s\S]*?)<\/t[dh]>/gi)) {
      if (row.length > SP_MAX_COL) break;
      const colspan = Math.min(12, Math.max(1, Number((tdM[1].match(/colspan=["']?(\d+)/i) || [])[1]) || 1));
      const clean = spDecodeXmlText(tdM[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim().slice(0, 1200);
      for (let k = 0; k < colspan && row.length <= SP_MAX_COL; k++) row.push(clean);
    }
    if (row.some(Boolean)) rows.push(row);
  }
  return { kind: 'html-xls', sheets: [{ name: 'Bảng dữ liệu', path: '', grid: rows, row1Numbers: rows.map((_, i) => i + 1) }], activeSheetIdx: 0 };
}

export function parseDelimitedTextGrid(text = '') {
  const lines = String(text || '').slice(0, 2_000_000).replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim()).slice(0, SP_MAX_ROW);
  if (!lines.length) return { kind: 'text', sheets: [{ name: 'Dữ liệu dán', path: '', grid: [], row1Numbers: [] }], activeSheetIdx: 0 };
  const sample = lines.slice(0, 6).join('\n');
  const delim = sample.includes('\t') ? '\t' : (sample.split(';').length > sample.split(',').length ? ';' : ',');
  const grid = lines.map((ln) => {
    if (delim === '\t') return ln.split('\t').slice(0, SP_MAX_COL + 1).map((c) => c.trim().replace(/^"|"$/g, '').slice(0, 1200));
    const cells = [];
    let cur = '', inQ = false;
    for (let i = 0; i < ln.length; i++) {
      const ch = ln[i];
      if (ch === '"') { if (inQ && ln[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ; }
      else if (ch === delim && !inQ) { if (cells.length <= SP_MAX_COL) cells.push(cur.trim().slice(0, 1200)); cur = ''; }
      else cur += ch;
    }
    if (cells.length <= SP_MAX_COL) cells.push(cur.trim().slice(0, 1200));
    return cells;
  });
  return { kind: 'csv', sheets: [{ name: 'Bảng CSV/TSV', path: '', grid, row1Numbers: grid.map((_, i) => i + 1) }], activeSheetIdx: 0 };
}

async function spLoadBiffXlsViaCdn(u8) {
  if (typeof Worker === 'undefined' || typeof Blob === 'undefined') throw new Error('XLS_WORKER_UNAVAILABLE');
  if (!spXlsxSrcPromise) {
    spXlsxSrcPromise = fetch(SP_XLSX_URL, { integrity: SP_XLSX_SRI, mode: 'cors', credentials: 'omit' })
      .then((r) => { if (!r.ok) throw new Error('CDN_XLSX_LOAD_FAILED'); return r.text(); })
      .catch((e) => { spXlsxSrcPromise = null; throw e; });
  }
  const libSrc = await spXlsxSrcPromise;
  const boot = `${libSrc}\nself.onmessage=(e)=>{try{const wb=(typeof XLSX!=="undefined"?XLSX:self.XLSX).read(new Uint8Array(e.data),{type:'array',sheetRows:${SP_MAX_ROW},cellFormula:false,cellHTML:false});const sheets=wb.SheetNames.slice(0,24).map((n)=>{const grid=(typeof XLSX!=="undefined"?XLSX:self.XLSX).utils.sheet_to_json(wb.Sheets[n],{header:1,defval:''}).slice(0,${SP_MAX_ROW}).map((r)=>r.slice(0,${SP_MAX_COL + 1}).map((v)=>String(v??'').trim().slice(0,1200))).filter((r)=>r.some(Boolean));return{name:String(n).slice(0,80),path:'',grid,row1Numbers:grid.map((_,i)=>i+1)};});self.postMessage({ok:true,sheets});}catch(err){self.postMessage({ok:false,err:String(err&&err.message||'XLS_ERR')});}};`;
  const blobUrl = URL.createObjectURL(new Blob([boot], { type: 'text/javascript' }));
  const worker = new Worker(blobUrl);
  try {
    const copyBuf = u8.slice().buffer;
    const sheets = await new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error('XLS_PARSE_TIMEOUT')), 8000);
      worker.onmessage = ({ data }) => { clearTimeout(t); data?.ok ? res(data.sheets) : rej(new Error(data?.err || 'XLS_ERR')); };
      worker.onerror = () => { clearTimeout(t); rej(new Error('XLS_WORKER_CRASH')); };
      worker.postMessage(copyBuf, [copyBuf]);
    });
    return { kind: 'biff-xls', sheets, activeSheetIdx: 0 };
  } finally { worker.terminate(); URL.revokeObjectURL(blobUrl); }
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
