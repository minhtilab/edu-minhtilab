// Zero-Dependency Universal OOXML ZIP Reader, Writer & ECMA-376 Compliant Surgical Round-Trip .xlsx Patcher
const OZ_CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function ozCrc32(u8) {
  let c = 0xffffffff;
  for (let i = 0; i < u8.length; i++) c = OZ_CRC_TABLE[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

async function ozRunStream(ctor, format, u8) {
  const ds = new ctor(format);
  const writer = ds.writable.getWriter();
  writer.write(u8);
  writer.close();
  const chunks = [];
  const reader = ds.readable.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
  }
  const out = new Uint8Array(chunks.reduce((s, c) => s + c.length, 0));
  let off = 0;
  for (const c of chunks) { out.set(c, off); off += c.length; }
  return out;
}

async function ozInflateRaw(u8) {
  if (typeof DecompressionStream !== 'undefined') {
    try { return await ozRunStream(DecompressionStream, 'deflate-raw', u8); } catch (_) {}
  }
  if (typeof window === 'undefined' && typeof process !== 'undefined' && process.versions?.node) {
    const zMod = await Function('m', 'return import(m)')('node:zlib');
    return new Uint8Array(zMod.inflateRawSync(u8));
  }
  if (typeof window !== 'undefined') {
    if (!window.pako) {
      await new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/pako@2.1.0/dist/pako.min.js';
        s.onload = res; s.onerror = rej; document.head.appendChild(s);
      });
    }
    return window.pako.inflateRaw(u8);
  }
  throw new Error('INFLATE_UNSUPPORTED');
}

async function ozDeflateRaw(u8) {
  if (typeof CompressionStream !== 'undefined') {
    try { return { method: 8, data: await ozRunStream(CompressionStream, 'deflate-raw', u8) }; } catch (_) {}
    try {
      const z = await ozRunStream(CompressionStream, 'deflate', u8);
      if (z.length > 6 && (z[1] & 0x20) === 0) return { method: 8, data: z.subarray(2, z.length - 4) };
    } catch (_) {}
  }
  return { method: 0, data: u8 };
}

export async function readZipEntries(bufferOrU8) {
  const u8 = bufferOrU8 instanceof Uint8Array ? bufferOrU8 : new Uint8Array(bufferOrU8);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('INVALID_OOXML_ZIP');

  const totalEntries = dv.getUint16(eocd + 10, true);
  let cdPos = dv.getUint32(eocd + 16, true);
  const dec = new TextDecoder('utf-8');
  const entries = new Map();

  for (let idx = 0; idx < totalEntries; idx++) {
    if (dv.getUint32(cdPos, true) !== 0x02014b50) break;
    const method = dv.getUint16(cdPos + 10, true);
    const compSize = dv.getUint32(cdPos + 20, true);
    const nameLen = dv.getUint16(cdPos + 28, true);
    const extraLen = dv.getUint16(cdPos + 30, true);
    const commentLen = dv.getUint16(cdPos + 32, true);
    const localOff = dv.getUint32(cdPos + 42, true);
    const name = dec.decode(u8.subarray(cdPos + 46, cdPos + 46 + nameLen));
    cdPos += 46 + nameLen + extraLen + commentLen;

    if (name.endsWith('/')) continue;
    const locNameLen = dv.getUint16(localOff + 26, true);
    const locExtraLen = dv.getUint16(localOff + 28, true);
    const dataStart = localOff + 30 + locNameLen + locExtraLen;
    const slice = u8.subarray(dataStart, dataStart + compSize);
    if (method === 0) entries.set(name, new Uint8Array(slice));
    else if (method === 8) entries.set(name, await ozInflateRaw(slice));
  }
  return entries;
}

export async function writeZipEntries(entriesMap) {
  const enc = new TextEncoder();
  const localParts = [], cdParts = [];
  let localOffset = 0, count = 0;

  for (const [name, rawVal] of entriesMap.entries()) {
    const raw = typeof rawVal === 'string' ? enc.encode(rawVal) : rawVal;
    const { method, data: comp } = await ozDeflateRaw(raw);
    const nameBytes = enc.encode(name);
    const crc = ozCrc32(raw);

    const lh = new Uint8Array(30 + nameBytes.length);
    const ldv = new DataView(lh.buffer);
    ldv.setUint32(0, 0x04034b50, true); ldv.setUint16(4, 20, true);
    ldv.setUint16(6, 0x0800, true); ldv.setUint16(8, method, true);
    ldv.setUint32(14, crc, true); ldv.setUint32(18, comp.length, true);
    ldv.setUint32(22, raw.length, true); ldv.setUint16(26, nameBytes.length, true);
    lh.set(nameBytes, 30);

    const cd = new Uint8Array(46 + nameBytes.length);
    const cdv = new DataView(cd.buffer);
    cdv.setUint32(0, 0x02014b50, true); cdv.setUint16(4, 20, true);
    cdv.setUint16(6, 20, true); cdv.setUint16(8, 0x0800, true);
    cdv.setUint16(10, method, true); cdv.setUint32(16, crc, true);
    cdv.setUint32(20, comp.length, true); cdv.setUint32(24, raw.length, true);
    cdv.setUint16(28, nameBytes.length, true); cdv.setUint32(42, localOffset, true);
    cd.set(nameBytes, 46);

    localParts.push(lh, comp); cdParts.push(cd);
    localOffset += lh.length + comp.length; count++;
  }

  const cdSize = cdParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true); edv.setUint16(8, count, true);
  edv.setUint16(10, count, true); edv.setUint32(12, cdSize, true);
  edv.setUint32(16, localOffset, true);

  const out = new Uint8Array(localOffset + cdSize + 22);
  let pos = 0;
  for (const p of [...localParts, ...cdParts, eocd]) { out.set(p, pos); pos += p.length; }
  return out;
}

export function ozColLettersToIdx(letters = '') {
  let n = 0;
  for (let i = 0; i < letters.length; i++) n = n * 26 + (letters.toUpperCase().charCodeAt(i) - 64);
  return n - 1;
}

export function ozIdxToColLetters(idx) {
  let n = idx + 1, s = '';
  while (n > 0) { const rem = (n - 1) % 26; s = String.fromCharCode(65 + rem) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

function ozEscXml(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function patchXlsxCellsInPlace(origBuffer, sheetPath, updates = []) {
  const entries = await readZipEntries(origBuffer);
  const rawSheet = entries.get(sheetPath);
  if (!rawSheet) throw new Error(`MISSING_SHEET_${sheetPath}`);
  let xml = new TextDecoder('utf-8').decode(rawSheet);

  const byRow = new Map();
  for (const u of updates) {
    if (!byRow.has(u.row1)) byRow.set(u.row1, []);
    byRow.get(u.row1).push(u);
  }

  for (const [rowNum, cellList] of byRow.entries()) {
    const rowRe = new RegExp(`(<row\\b[^>]*\\br="${rowNum}"[^>]*>)([\\s\\S]*?)(<\\/row>)`);
    const m = xml.match(rowRe);
    if (!m) continue;

    // Parse all existing <c .../> and <c ...>...</c> non-greedily into colIdx -> { style, xml }
    const cellMap = new Map();
    for (const cm of m[2].matchAll(/<c\b([^/>]*)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const refM = cm[1].match(/\br="([A-Z]+)\d+"/i);
      if (!refM) continue;
      const cIdx = ozColLettersToIdx(refM[1]);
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
        : `<c r="${ref}"${sAttr} t="inlineStr"><is><t>${ozEscXml(value)}</t></is></c>`;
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
