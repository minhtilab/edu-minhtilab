// Surgical ECMA-376 Round-Trip .xlsx Patcher v6.4 (Zero-Pad Entity, UTF-16/NUL, CDATA, All-XML Formula & Macro Guard)
import { readZipEntries, writeZipEntries } from './ooxml-zip.js';

const OP_FORBIDDEN_ENTRY_RE = /(?:vbaProject|vbaData|macrosheets|dialogsheets|xlm|oleObject|activeX|customXml|externalLinks|connections\.xml|queryTables)/i;
const OP_FORBIDDEN_META_RE = /(?:vbaProject|macroEnabled|macrosheet|dialogsheet|activeX|oleObject|externalLink|customXml|connections|queryTable|attachedToolbars)/i;
const OP_UNSAFE_FORMULA_RE = /\b(?:_xlfn\.)?(?:WEBSERVICE|FILTERXML|HYPERLINK|IMAGE|IMPORTDATA|IMPORTXML|IMPORTHTML|IMPORTRANGE|RTD|CALL|REGISTER(?:\.ID)?|EXEC|SQL\.REQUEST)\b|\[\d+\]!|'[^']*\[[^\]]+\][^']*'!|\|/i;
const OP_FORMULA_TAG_RE = /<(?:[A-Za-z0-9_.-]+:)?(?:f|definedName|calculatedColumnFormula|totalsRowFormula)\b[^>]*>([\s\S]*?)<\/(?:[A-Za-z0-9_.-]+:)?(?:f|definedName|calculatedColumnFormula|totalsRowFormula)>/gi;

export function ozColLettersToIdx(letters = '') {
  let n = 0;
  for (let i = 0; i < letters.length; i++) n = n * 26 + (letters.toUpperCase().charCodeAt(i) - 64);
  return n - 1;
}

export function ozIdxToColLetters(idx) {
  let n = idx + 1, s = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function opEscXml(str = '') {
  return String(str ?? '')
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function opNormalizeXmlForScan(s = '') {
  return String(s)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#0*(\d{1,7});/g, (_, n) => { const cp = Number(n); return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : ''; })
    .replace(/&#x0*([0-9a-fA-F]{1,6});/gi, (_, h) => { const cp = parseInt(h, 16); return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : ''; })
    .replace(/&#(?:0*\d{8,}|x0*[0-9a-fA-F]{7,});/gi, '')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

function opHasNonUtf8XmlEncoding(u8) {
  if (u8.length >= 2 && ((u8[0] === 0xff && u8[1] === 0xfe) || (u8[0] === 0xfe && u8[1] === 0xff))) return true;
  for (let i = 0; i < u8.length; i++) if (u8[i] === 0) return true;
  return false;
}

function opAssertSafeWorkbookEntries(entries) {
  const dec = new TextDecoder('utf-8');
  for (const [name, raw] of entries.entries()) {
    const lowName = name.toLowerCase();
    if (OP_FORBIDDEN_ENTRY_RE.test(name) || (/\.bin$/i.test(name) && !/^xl\/printersettings\/[^/]+\.bin$/i.test(lowName))) {
      throw new Error('UNSAFE_XLSX_ACTIVE_CONTENT');
    }
    const isXmlOrRels = /\.xml$/i.test(lowName) || /\.rels$/i.test(lowName);
    if (isXmlOrRels && opHasNonUtf8XmlEncoding(raw)) throw new Error('UNSAFE_XLSX_ENCODING');

    if (lowName === '[content_types].xml') {
      const ctDecoded = opNormalizeXmlForScan(dec.decode(raw));
      if (OP_FORBIDDEN_META_RE.test(ctDecoded)) throw new Error('UNSAFE_XLSX_ACTIVE_CONTENT');
    }
    if (/\.rels$/i.test(lowName)) {
      const relDecoded = opNormalizeXmlForScan(dec.decode(raw));
      if (/TargetMode\s*=\s*["']External["']/i.test(relDecoded)) throw new Error('UNSAFE_XLSX_EXTERNAL_REL');
      if (/\bType\s*=\s*["'][^"']*["']/i.test(relDecoded) && OP_FORBIDDEN_META_RE.test(relDecoded)) {
        throw new Error('UNSAFE_XLSX_ACTIVE_CONTENT');
      }
      for (const m of relDecoded.matchAll(/\bTarget\s*=\s*["']([^"']+)["']/gi)) {
        const tgt = m[1].trim();
        if (/^(?:https?:|ftp:|file:|javascript:|data:|mhtml:|\\\\)/i.test(tgt) || tgt.split('/').includes('..')) {
          throw new Error('UNSAFE_XLSX_EXTERNAL_REL');
        }
      }
    }
    if (/\.xml$/i.test(lowName)) {
      const xmlClean = dec.decode(raw).replace(/<!--[\s\S]*?-->/g, '');
      for (const fm of xmlClean.matchAll(OP_FORMULA_TAG_RE)) {
        if (OP_UNSAFE_FORMULA_RE.test(opNormalizeXmlForScan(fm[1]))) throw new Error('UNSAFE_XLSX_EXTERNAL_FORMULA');
      }
    }
  }
}

export async function patchXlsxCellsInPlace(origBuffer, sheetPath, updates = []) {
  const entries = await readZipEntries(origBuffer);
  opAssertSafeWorkbookEntries(entries);

  const rawSheet = entries.get(sheetPath);
  if (!rawSheet) throw new Error(`MISSING_SHEET_${sheetPath}`);
  let xml = new TextDecoder('utf-8').decode(rawSheet);

  const byRow = new Map();
  for (const u of updates) {
    if (!Number.isInteger(u.row1) || u.row1 < 1 || u.row1 > 2000 || u.colIdx < 0 || u.colIdx > 127) continue;
    if (!byRow.has(u.row1)) byRow.set(u.row1, []);
    byRow.get(u.row1).push(u);
  }

  for (const [rowNum, cellList] of byRow.entries()) {
    const rowRe = new RegExp(`(<row\\b[^>]*\\br="${rowNum}"[^>]*>)([\\s\\S]*?)(<\\/row>)`);
    const m = xml.match(rowRe);
    if (!m) continue;

    const cellMap = new Map();
    for (const cm of m[2].matchAll(/<c\b([^/>]*)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const refM = cm[1].match(/\br="([A-Z]{1,3})\d{1,5}"/i);
      if (!refM) continue;
      const cIdx = ozColLettersToIdx(refM[1]);
      if (cIdx < 0 || cIdx > 127) continue;
      const stM = cm[1].match(/\bs="(\d+)"/);
      cellMap.set(cIdx, { style: stM ? stM[1] : '', xml: cm[0] });
    }

    for (const { colIdx, value, isNumber } of cellList) {
      const ref = `${ozIdxToColLetters(colIdx)}${rowNum}`;
      const prevStyle = cellMap.get(colIdx)?.style || '';
      const sAttr = prevStyle ? ` s="${prevStyle}"` : '';
      const numVal = Number(String(value).trim().replace(',', '.'));
      const newCell = isNumber && value !== '' && Number.isFinite(numVal)
        ? `<c r="${ref}"${sAttr}><v>${numVal}</v></c>`
        : `<c r="${ref}"${sAttr} t="inlineStr"><is><t>${opEscXml(value)}</t></is></c>`;
      cellMap.set(colIdx, { style: prevStyle, xml: newCell });
    }

    const sortedXml = [...cellMap.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1].xml).join('');
    const openRow = m[1].replace(/\s+spans="[^"]*"/i, '');
    xml = xml.replace(rowRe, () => `${openRow}${sortedXml}${m[3]}`);
  }

  entries.set(sheetPath, new TextEncoder().encode(xml));
  entries.delete('xl/calcChain.xml');
  return writeZipEntries(entries);
}
