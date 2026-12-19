// Zero-Dependency Universal OOXML & Batch-Card ZIP Reader & Writer v7.4.0 (STORE Mode for Pre-Compressed PNGs + Bomb Guards)
export { ozColLettersToIdx, ozIdxToColLetters, patchXlsxCellsInPlace } from './ooxml-patch.js';

const OZ_MAX_ZIP_BYTES = 12 * 1024 * 1024;
const OZ_MAX_ENTRIES = 256;
const OZ_MAX_ENTRY_UNCOMP = 12 * 1024 * 1024;
const OZ_MAX_TOTAL_UNCOMP = 24 * 1024 * 1024;
const OZ_PAKO_SRI = 'sha384-rNlaE5fs9dGIjmxWDALQh/RBAaGRYT5ChrzHo6tRfgrZ36iRFAiquP5g41Jsv+0j';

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

async function ozRunStream(ctor, format, u8, maxOutBytes = 0) {
  const ds = new ctor(format);
  const writer = ds.writable.getWriter();
  writer.write(u8).catch(() => {});
  writer.close().catch(() => {});
  const chunks = [];
  let total = 0;
  const reader = ds.readable.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (maxOutBytes > 0 && total > maxOutBytes) {
      try { await reader.cancel(); } catch (_) {}
      throw new Error('ZIP_ENTRY_TOO_LARGE');
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) { out.set(c, off); off += c.byteLength; }
  return out;
}

async function ozInflateRaw(u8, maxOutBytes = OZ_MAX_ENTRY_UNCOMP) {
  if (typeof DecompressionStream !== 'undefined') {
    try {
      return await ozRunStream(DecompressionStream, 'deflate-raw', u8, maxOutBytes);
    } catch (err) {
      if (err?.message === 'ZIP_ENTRY_TOO_LARGE') throw err;
    }
  }
  if (typeof window === 'undefined' && typeof process !== 'undefined' && process.versions?.node) {
    const zMod = await Function('m', 'return import(m)')('node:zlib');
    try {
      return new Uint8Array(zMod.inflateRawSync(u8, { maxOutputLength: maxOutBytes }));
    } catch (err) {
      if (err?.code === 'ERR_BUFFER_TOO_LARGE' || /maxOutputLength|Cannot create a Buffer/i.test(String(err?.message))) {
        throw new Error('ZIP_ENTRY_TOO_LARGE');
      }
      throw err;
    }
  }
  if (typeof window !== 'undefined') {
    if (!window.pako) {
      await new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/pako@2.1.0/dist/pako.min.js';
        s.integrity = OZ_PAKO_SRI;
        s.crossOrigin = 'anonymous';
        s.onload = res; s.onerror = () => rej(new Error('CDN_PAKO_SRI_FAILED'));
        document.head.appendChild(s);
      });
    }
    const inf = window.pako.inflateRaw(u8);
    if (!inf || inf.byteLength > maxOutBytes) throw new Error('ZIP_ENTRY_TOO_LARGE');
    return inf;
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

export async function readZipEntries(bufferOrU8, { xmlOnly = false, maxArchiveBytes = OZ_MAX_ZIP_BYTES, maxTotalBytes = OZ_MAX_TOTAL_UNCOMP } = {}) {
  const u8 = bufferOrU8 instanceof Uint8Array ? bufferOrU8 : new Uint8Array(bufferOrU8);
  if (u8.byteLength > maxArchiveBytes) throw new Error('ZIP_ARCHIVE_TOO_LARGE');
  if (u8.byteLength < 22) throw new Error('INVALID_OOXML_ZIP');
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('INVALID_OOXML_ZIP');

  const totalEntries = dv.getUint16(eocd + 10, true);
  if (totalEntries > OZ_MAX_ENTRIES) throw new Error('ZIP_TOO_MANY_ENTRIES');
  let cdPos = dv.getUint32(eocd + 16, true);
  if (cdPos > eocd) throw new Error('INVALID_OOXML_ZIP');

  const dec = new TextDecoder('utf-8');
  const entries = new Map();
  const ranges = [];
  let totalUncomp = 0;

  for (let idx = 0; idx < totalEntries; idx++) {
    if (cdPos + 46 > u8.length || dv.getUint32(cdPos, true) !== 0x02014b50) break;
    const method = dv.getUint16(cdPos + 10, true);
    const compSize = dv.getUint32(cdPos + 20, true);
    const nameLen = dv.getUint16(cdPos + 28, true);
    const extraLen = dv.getUint16(cdPos + 30, true);
    const commentLen = dv.getUint16(cdPos + 32, true);
    const localOff = dv.getUint32(cdPos + 42, true);
    if (cdPos + 46 + nameLen + extraLen + commentLen > u8.length) throw new Error('INVALID_OOXML_ZIP');
    const name = dec.decode(u8.subarray(cdPos + 46, cdPos + 46 + nameLen));
    cdPos += 46 + nameLen + extraLen + commentLen;

    if (name.startsWith('/') || name.includes('\\') || name.includes('\0') || name.split('/').includes('..')) {
      throw new Error('ZIP_UNSAFE_PATH');
    }
    if (name.endsWith('/')) continue;
    if (localOff + 30 > eocd || dv.getUint32(localOff, true) !== 0x04034b50) throw new Error('INVALID_OOXML_ZIP');
    const locNameLen = dv.getUint16(localOff + 26, true);
    const locExtraLen = dv.getUint16(localOff + 28, true);
    const dataStart = localOff + 30 + locNameLen + locExtraLen;
    const dataEnd = dataStart + compSize;
    if (dataStart < localOff || dataEnd > eocd) throw new Error('INVALID_OOXML_ZIP');

    for (const [r0, r1] of ranges) {
      if (!(dataEnd <= r0 || localOff >= r1)) throw new Error('ZIP_OVERLAPPING_ENTRIES');
    }
    ranges.push([localOff, dataEnd]);

    if (xmlOnly && !/\.(?:xml|rels)$/i.test(name)) continue;
    const budget = Math.min(OZ_MAX_ENTRY_UNCOMP, maxTotalBytes - totalUncomp);
    if (budget <= 0) throw new Error('ZIP_TOTAL_UNCOMP_EXCEEDED');

    const slice = u8.subarray(dataStart, dataEnd);
    let data;
    if (method === 0) {
      if (slice.byteLength > budget) throw new Error('ZIP_ENTRY_TOO_LARGE');
      data = new Uint8Array(slice);
    } else if (method === 8) {
      data = await ozInflateRaw(slice, budget);
    } else {
      throw new Error('ZIP_UNSUPPORTED_METHOD');
    }
    totalUncomp += data.byteLength;
    entries.set(name, data);
  }
  return entries;
}

export async function writeZipEntries(entriesMap, { storeOnly = false } = {}) {
  const enc = new TextEncoder();
  const localParts = [], cdParts = [];
  let localOffset = 0, count = 0;

  for (const [name, rawVal] of entriesMap.entries()) {
    if (!name || name.startsWith('/') || name.includes('\\') || name.includes('\0') || name.split('/').includes('..')) {
      throw new Error('ZIP_UNSAFE_PATH');
    }
    const raw = typeof rawVal === 'string' ? enc.encode(rawVal) : rawVal;
    const { method, data: comp } = storeOnly ? { method: 0, data: raw } : await ozDeflateRaw(raw);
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
