// Pure-JS ISO/IEC 18004 QR Code Matrix Encoder (Byte Mode, ECC Level M, Versions 1..10)
const V_SPEC_M = [
  null,
  [16, 10, 1, 16, 0, 0, []], [28, 16, 1, 28, 0, 0, [6, 18]],
  [44, 26, 1, 44, 0, 0, [6, 22]], [64, 18, 2, 32, 0, 0, [6, 26]],
  [86, 24, 2, 43, 0, 0, [6, 30]], [108, 16, 4, 27, 0, 0, [6, 34]],
  [124, 18, 4, 31, 0, 0, [6, 22, 38]], [154, 22, 2, 38, 2, 39, [6, 24, 42]],
  [182, 22, 3, 36, 2, 37, [6, 26, 46]], [216, 26, 4, 43, 1, 44, [6, 28, 50]],
];

const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x; LOG[x] = i;
  x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
}
for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
const gfMul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function rsRemainder(data, ecLen) {
  let poly = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], EXP[i]);
    }
    poly = next;
  }
  const rem = new Uint8Array(ecLen);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    rem.copyWithin(0, 1); rem[ecLen - 1] = 0;
    for (let j = 0; j < ecLen; j++) rem[j] ^= gfMul(poly[j + 1], factor);
  }
  return rem;
}

function bchFormatBits(ecBits, mask) {
  const data = (ecBits << 3) | mask;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  return ((data << 10) | rem) ^ 0x5412;
}

export function encodeQrMatrix(text) {
  const bytes = new TextEncoder().encode(String(text));
  let ver = 1;
  while (ver <= 10 && bytes.length > V_SPEC_M[ver][0] - (ver <= 9 ? 2 : 3)) ver++;
  if (ver > 10) throw new Error('QR payload exceeds v10 capacity');
  const [totalData, ecLen, g1B, g1D, g2B, g2D, align] = V_SPEC_M[ver];

  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  pushBits(0b0100, 4);
  pushBits(bytes.length, ver <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);
  for (let i = 0; i < 4 && bits.length < totalData * 8; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCw = new Uint8Array(totalData);
  for (let i = 0; i < bits.length / 8; i++) {
    let v = 0;
    for (let b = 0; b < 8; b++) v = (v << 1) | bits[i * 8 + b];
    dataCw[i] = v;
  }
  for (let i = bits.length / 8, p = 0; i < totalData; i++, p ^= 1) dataCw[i] = p ? 0x11 : 0xec;

  const dataBlocks = [], ecBlocks = [];
  for (let b = 0, off = 0; b < g1B + g2B; b++) {
    const len = b < g1B ? g1D : g2D;
    const slice = dataCw.slice(off, off + len);
    off += len;
    dataBlocks.push(slice);
    ecBlocks.push(rsRemainder(slice, ecLen));
  }
  const finalCw = [];
  for (let i = 0; i < Math.max(g1D, g2D); i++) for (const blk of dataBlocks) if (i < blk.length) finalCw.push(blk[i]);
  for (let i = 0; i < ecLen; i++) for (const blk of ecBlocks) finalCw.push(blk[i]);

  const size = ver * 4 + 17;
  const grid = Array.from({ length: size }, () => new Uint8Array(size));
  const used = Array.from({ length: size }, () => new Uint8Array(size));
  const setMod = (r, c, dark) => { grid[r][c] = dark ? 1 : 0; used[r][c] = 1; };

  for (const [r0, c0] of [[0, 0], [0, size - 7], [size - 7, 0]]) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inB = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        setMod(r, c, inB && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)));
      }
    }
  }
  for (let i = 8; i < size - 8; i++) {
    if (!used[6][i]) setMod(6, i, i % 2 === 0);
    if (!used[i][6]) setMod(i, 6, i % 2 === 0);
  }
  for (const ar of align) {
    for (const ac of align) {
      if ((ar <= 8 && ac <= 8) || (ar <= 8 && ac >= size - 8) || (ar >= size - 8 && ac <= 8)) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) setMod(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
  }
  setMod(size - 8, 8, true);
  for (let i = 0; i < 8; i++) {
    if (!used[8][i]) setMod(8, i, false);
    if (!used[i][8]) setMod(i, 8, false);
    if (!used[8][size - 1 - i]) setMod(8, size - 1 - i, false);
    if (!used[size - 1 - i][8]) setMod(size - 1 - i, 8, false);
  }
  if (!used[8][8]) setMod(8, 8, false);

  if (ver >= 7) {
    let rem = ver << 12;
    for (let i = 17; i >= 12; i--) if ((rem >> i) & 1) rem ^= 0x1f25 << (i - 12);
    const vBits = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = ((vBits >> i) & 1) === 1, a = size - 11 + (i % 3), b = Math.floor(i / 3);
      setMod(b, a, bit); setMod(a, b, bit);
    }
  }

  let bitIdx = 0;
  for (let col = size - 1, up = true; col >= 1; col -= 2, up = !up) {
    if (col === 6) col--;
    for (let s = 0; s < size; s++) {
      const r = up ? size - 1 - s : s;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!used[r][c]) grid[r][c] = bitIdx < finalCw.length * 8 ? (finalCw[bitIdx >> 3] >> (7 - (bitIdx++ & 7))) & 1 : 0;
      }
    }
  }

  const masks = [
    (r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (_, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];
  const fPos = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
  let bestGrid = null, bestPen = Infinity;

  for (let m = 0; m < 8; m++) {
    const g = grid.map((row) => row.slice());
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!used[r][c] && masks[m](r, c)) g[r][c] ^= 1;
    const fmt = bchFormatBits(0b00, m);
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> (14 - i)) & 1;
      g[fPos[i][0]][fPos[i][1]] = bit;
      if (i < 7) g[size - 1 - i][8] = bit; else g[8][size - 15 + i] = bit;
    }
    let pen = 0;
    for (let i = 0; i < size; i++) {
      for (let c = 1, hr = 1, vr = 1; c < size; c++) {
        hr = g[i][c] === g[i][c - 1] ? hr + 1 : 1;
        vr = g[c][i] === g[c - 1][i] ? vr + 1 : 1;
        if (hr >= 5) pen += hr === 5 ? 3 : 1;
        if (vr >= 5) pen += vr === 5 ? 3 : 1;
      }
    }
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        if (g[r][c] === g[r][c + 1] && g[r][c] === g[r + 1][c] && g[r][c] === g[r + 1][c + 1]) pen += 3;
      }
    }
    if (pen < bestPen) { bestPen = pen; bestGrid = g; }
  }
  return bestGrid;
}

export function drawRealQrOnCanvas(ctx, x, y, boxSize, payload) {
  const bx = Math.round(x), by = Math.round(y);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bx, by, boxSize, boxSize);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, boxSize, boxSize);
  if (!payload) return;
  const mat = encodeQrMatrix(payload);
  const n = mat.length, mod = Math.max(1, Math.floor((boxSize - 4) / (n + 8)));
  const ox = bx + Math.floor((boxSize - mod * n) / 2), oy = by + Math.floor((boxSize - mod * n) / 2);
  ctx.fillStyle = '#000000';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (mat[r][c]) ctx.fillRect(ox + c * mod, oy + r * mod, mod, mod);
    }
  }
}
