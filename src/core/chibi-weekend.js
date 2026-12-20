// Standalone 2-Section & Numbered-Checklist Weekend Homework Kawaii Chibi Card Renderer v7.5.0
import { beginHdCardRender, getScratchMeasureCtx, presentCrispPreviewCanvas, roundBox } from './card-primitives.js';
import { renderWeekendMonochrome } from './card-renderer.js';
import { getChibiSheetsSync, getChibiTheme, registerCanvasChibiJob } from './chibi-assets.js';
import { drawKawaiiMeadowFooter } from './chibi-character.js';
import { detectWeekendStickerKind, drawPlumpStar, drawRoundedCheckBadge, drawWeekendSticker } from './chibi-stickers.js';
import { renderWeekendChecklistCard } from './chibi-weekend-checklist.js';

const WK_ROWS = [
  { bgT: '#fff1f6', bgB: '#ffe2ee', st: '#f48fb1', ckT: '#ff66a3', ckB: '#e11d74', ckBd: '#be185d' },
  { bgT: '#f2fde6', bgB: '#e1f9c9', st: '#84cc16', ckT: '#74d124', ckB: '#4d9e0f', ckBd: '#3f6212' },
  { bgT: '#f6edff', bgB: '#ead9ff', st: '#b77ee8', ckT: '#af5af8', ckB: '#7e22ce', ckBd: '#6b21a8' },
  { bgT: '#fffad4', bgB: '#ffefa8', st: '#e5b842', ckT: '#ffb703', ckB: '#d97706', ckBd: '#b45309' },
];
const WK_PAT = /(\*[^*\r\n]{1,160}\*|\([^()\r\n]{1,160}\)|“[^“”\r\n]{1,160}”|"[^"\r\n]{1,160}"|phiếu cuối tuần|phiếu ôn tập|phiếu bài tập|(?:VBT\s+)?Tiếng Việt|(?:VBT\s+)?Toán|Tập viết|Tiếng Anh|Tự nhiên\s*&\s*Xã hội)/giu;

export function tokenizeWkLine(text = '') {
  const clean = String(text || '').trim().slice(0, 320), segs = [];
  let last = 0;
  for (const m of clean.matchAll(WK_PAT)) {
    if (m.index > last) segs.push({ text: clean.slice(last, m.index), col: '#102a68', grp: 0 });
    const raw = m[0].startsWith('*') && m[0].endsWith('*') ? m[0].slice(1, -1) : m[0];
    const low = raw.toLowerCase(), isParen = raw.startsWith('('), isQuote = raw.startsWith('“') || raw.startsWith('"');
    const col = isParen ? '#102a68' : /phiếu/.test(low) ? '#7e22ce' : /toán/.test(low) || m[0].startsWith('*') ? '#e11d2e' : '#d81b60';
    segs.push({ text: raw, col, grp: (isParen || isQuote) && raw.length <= 32 ? m.index + 1 : 0 });
    last = m.index + m[0].length;
  }
  if (last < clean.length) segs.push({ text: clean.slice(last), col: '#102a68', grp: 0 });
  const out = [];
  for (const s of segs) for (const p of s.text.split(/(\s+)/)) if (p) out.push({ text: p, col: s.col, grp: s.grp });
  return out;
}

function trimWk(a) { let s = 0, e = a.length; while (s < e && /^\s+$/.test(a[s].text)) s++; while (e > s && /^\s+$/.test(a[e - 1].text)) e--; return a.slice(s, e); }

export function wrapWkRich(ctx, text, getMaxW, startY, lineH) {
  const raw = tokenizeWkLine(text), units = [];
  for (let i = 0; i < raw.length; i++) {
    if (raw[i].grp > 0) {
      const g = raw[i].grp, ch = [raw[i]];
      while (i + 1 < raw.length && raw[i + 1].grp === g) ch.push(raw[++i]);
      const jn = ch.map((x) => x.text).join('');
      if (ctx.measureText(jn).width <= getMaxW(startY) * 0.85) { units.push({ text: jn, col: ch[0].col }); continue; }
      units.push(...ch);
    } else units.push(raw[i]);
  }
  const lines = [];
  let cur = [], curW = 0, curY = startY;
  for (const tk of units) {
    if (/^\s+$/.test(tk.text) && !cur.length) continue;
    const w = ctx.measureText(tk.text).width;
    if (cur.length && curW + w > getMaxW(curY) && !/^\s+$/.test(tk.text) && !/^[.,!?;:…)]+$/.test(tk.text)) {
      lines.push(trimWk(cur)); cur = [tk]; curW = w; curY += lineH;
    } else { cur.push(tk); curW += w; }
  }
  if (cur.length) lines.push(trimWk(cur));
  return lines.filter((l) => l.length).slice(0, 5);
}

function drawWkFilledHeart(ctx, cx, cy, s = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 15);
  ctx.bezierCurveTo(-20, 3, -23, -14, -11, -18); ctx.bezierCurveTo(-4, -21, 0, -13, 0, -8);
  ctx.bezierCurveTo(0, -13, 4, -21, 11, -18); ctx.bezierCurveTo(23, -14, 20, 3, 0, 15);
  ctx.fillStyle = '#ff5c93'; ctx.fill(); ctx.strokeStyle = '#9d174d'; ctx.lineWidth = 3.2; ctx.stroke(); ctx.restore();
}

function drawWkRopeHeader(ctx, W, spec, weekendTheme) {
  const { weekendImg, themesImg } = getChibiSheetsSync(), wx = 338, wy = 24, ww = 764, wh = 292;
  ctx.fillStyle = '#5ec227'; ctx.strokeStyle = '#366914'; ctx.lineWidth = 3.5;
  for (const [lx, ly, rot] of [[wx + 34, wy + 18, -0.5], [wx + ww - 34, wy + 18, 0.5], [wx + 18, wy + wh - 24, -0.7], [wx + ww - 18, wy + wh - 24, 0.7]]) {
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(rot);
    ctx.beginPath(); ctx.ellipse(0, -18, 22, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  for (const rx of [wx + 104, wx + ww - 104]) {
    ctx.strokeStyle = '#8c4f19'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(rx - 8, 0); ctx.lineTo(rx, wy + 20); ctx.stroke();
    ctx.strokeStyle = '#d98a3c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(rx - 8, 0); ctx.lineTo(rx, wy + 20); ctx.stroke();
    ctx.beginPath(); ctx.arc(rx, wy + 20, 12, 0, Math.PI * 2); ctx.fillStyle = '#b4621b'; ctx.fill(); ctx.strokeStyle = '#5c310e'; ctx.lineWidth = 3.5; ctx.stroke();
  }
  const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  wg.addColorStop(0, '#fde4a6'); wg.addColorStop(0.55, '#f5c26f'); wg.addColorStop(1, '#e4a147');
  roundBox(ctx, wx, wy, ww, wh, 58); ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = '#9c5c23'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(161,90,28,0.20)'; ctx.lineWidth = 2.6;
  for (const gy of [wy + 98, wy + 196]) { ctx.beginPath(); ctx.moveTo(wx + 24, gy); ctx.quadraticCurveTo(W / 2, gy + 6, wx + ww - 24, gy); ctx.stroke(); }

  const drawTitle = (txt, cy, fSize, fill) => {
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${fSize}px "Baloo 2", "Be Vietnam Pro", sans-serif`; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    ctx.shadowColor = 'rgba(90,53,29,0.22)'; ctx.shadowOffsetY = 6; ctx.shadowBlur = 7;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 22; ctx.strokeText(txt, W / 2, cy, ww - 120);
    ctx.shadowColor = 'transparent'; ctx.fillStyle = fill; ctx.fillText(txt, W / 2, cy, ww - 120); ctx.restore();
  };
  drawTitle(spec.signTop || 'Dặn dò', wy + 96, 102, '#0f2b6b');
  drawTitle(spec.signBottom || 'Cuối tuần', wy + 210, 104, '#eb267a');
  drawWkFilledHeart(ctx, wx + 92, wy + 96, 1.05);
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath(); ctx.ellipse(wx + ww - 88, wy + 84, 15, 7, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(wx + ww - 78, wy + 110, 13, 6, 0.2, 0, Math.PI * 2); ctx.fill();

  if (weekendTheme === 'student_duo' && weekendImg) { const wc = (weekendImg.naturalWidth || weekendImg.width || 1280) / 4, wr = (weekendImg.naturalHeight || weekendImg.height || 640) / 2; ctx.drawImage(weekendImg, 0, 0, wc, wr, -6, 18, 358, 358); ctx.drawImage(weekendImg, wc, 0, wc, wr, W - 352, 18, 358, 358); }
  else if (themesImg) { const th = getChibiTheme(weekendTheme), tw = (themesImg.naturalWidth || themesImg.width || 1440) / 4, ts = (themesImg.naturalHeight || themesImg.height || 920) / 920; ctx.drawImage(themesImg, th.col * tw, 0, tw, 340 * ts, 2, 18, 366, 346); ctx.drawImage(themesImg, th.col * tw, 340 * ts, tw, 340 * ts, W - 362, 10, 354, 334); }
}

export function renderWeekendKawaiiCard(canvas, spec) {
  if (spec.bwPrint) { renderWeekendMonochrome(canvas, spec); return; }
  const wkTheme = spec.weekendTheme || 'student_duo';
  if (wkTheme === 'teacher_checklist') { renderWeekendChecklistCard(canvas, spec, wrapWkRich); return; }
  registerCanvasChibiJob(canvas, () => renderWeekendKawaiiCard(canvas, spec));
  const W = 1440, mctx = getScratchMeasureCtx(canvas), palTheme = getChibiTheme(wkTheme);
  let upper = (spec.lines || []).map((s) => String(s).trim().slice(0, 320)).filter(Boolean).slice(0, 8);
  const prep = (spec.prepLines || []).map((s) => String(s).trim().slice(0, 320)).filter(Boolean).slice(0, 6);
  if (!upper.length && !prep.length) upper = ['Cô nhập bài tập cuối tuần ở khung bên trái nhé!'];

  const dense = upper.length + prep.length >= 7;
  const uFontPx = dense ? 49 : 57, uLineH = dense ? 60 : 68, uMinH = dense ? 188 : 210, pFontPx = dense ? 43 : 49, pLineH = dense ? 54 : 61;
  const rowX = 30, rowW = W - 60, textX = rowX + 178, uMaxW = rowW - 456, topY = 350, gap = 20;

  mctx.font = `800 ${uFontPx}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  const uMeasured = upper.map((ln) => {
    const rLines = wrapWkRich(mctx, ln, () => (ln.length <= 42 && ln.length >= 30 ? uMaxW * 0.82 : uMaxW), 0, uLineH);
    return { rLines, boxH: Math.max(uMinH, rLines.length * uLineH + 54), sticker: detectWeekendStickerKind(ln) };
  });
  const uTotalH = uMeasured.reduce((s, r, i) => s + r.boxH + (i < uMeasured.length - 1 ? gap : 0), 0);

  mctx.font = `800 ${pFontPx}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  const cloudTop = topY + uTotalH + (upper.length ? 68 : 28);
  let cloudH = 420, pMeasured = [];
  if (prep.length) {
    for (let pass = 0; pass < 2; pass++) {
      const alcoveY = cloudTop + cloudH - 256;
      let py = cloudTop + 90;
      pMeasured = prep.map((ln) => {
        const rLines = wrapWkRich(mctx, ln, (yy) => (yy >= alcoveY ? 792 : 1010), py, pLineH);
        const itemY = py; py += rLines.length * pLineH + 22; return { rLines, itemY };
      });
      cloudH = Math.max(366, py - cloudTop + 88);
    }
  }

  const H = Math.min(4096, prep.length ? cloudTop + cloudH + 94 : topY + uTotalH + 176);
  const ctx = beginHdCardRender(canvas, W, H);
  const bgG = ctx.createLinearGradient(0, 0, 0, H);
  bgG.addColorStop(0, wkTheme === 'student_duo' ? '#bae2ff' : palTheme.skyTop);
  bgG.addColorStop(0.28, '#eef8ff'); bgG.addColorStop(0.82, '#e6f5ff'); bgG.addColorStop(1, '#bce894');
  ctx.fillStyle = bgG; ctx.fillRect(0, 0, W, H);
  drawWkRopeHeader(ctx, W, spec, wkTheme);

  let y = topY;
  ctx.font = `800 ${uFontPx}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  uMeasured.forEach((it, idx) => {
    const rw = WK_ROWS[idx % WK_ROWS.length], rg = ctx.createLinearGradient(0, y, 0, y + it.boxH);
    rg.addColorStop(0, rw.bgT); rg.addColorStop(1, rw.bgB);
    roundBox(ctx, rowX, y, rowW, it.boxH, 56); ctx.fillStyle = rg; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
    ctx.save(); ctx.setLineDash([13, 10]); roundBox(ctx, rowX + 12, y + 12, rowW - 24, it.boxH - 24, 46); ctx.strokeStyle = rw.st; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    const midY = y + it.boxH / 2;
    drawRoundedCheckBadge(ctx, rowX + 98, midY, rw.ckT, rw.ckB, rw.ckBd);
    ctx.save(); ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    let ty = midY - (it.rLines.length * uLineH) / 2 + uLineH / 2 + 2;
    it.rLines.forEach((rLn, lIdx) => {
      let tx = textX + (lIdx > 0 && rLn[0]?.text.startsWith('(') ? 20 : 0);
      for (const tk of rLn) {
        const w = ctx.measureText(tk.text).width;
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.strokeText(tk.text, tx, ty);
        ctx.fillStyle = tk.col; ctx.fillText(tk.text, tx, ty); tx += w;
      }
      ty += uLineH;
    });
    ctx.restore();
    drawWeekendSticker(ctx, rowX + rowW - 134, midY, it.sticker, 212);
    y += it.boxH + gap;
  });

  if (!prep.length) { drawKawaiiMeadowFooter(ctx, W, H, spec.wishText || 'Chúc các con cuối tuần vui vẻ!', wkTheme === 'student_duo' ? 'pink_aodai' : wkTheme); presentCrispPreviewCanvas(canvas); return; }

  ctx.fillStyle = '#7ed147';
  ctx.beginPath(); ctx.moveTo(0, H - 230); ctx.quadraticCurveTo(W * 0.5, H - 140, W, H - 235); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fffbeb';
  for (const [cx0, cy0, r0] of [[68, cloudTop + cloudH * 0.34, 52], [62, cloudTop + cloudH * 0.65, 56], [W - 68, cloudTop + cloudH * 0.34, 52], [W - 62, cloudTop + cloudH * 0.65, 56]]) {
    ctx.beginPath(); ctx.arc(cx0, cy0, r0, 0, Math.PI * 2); ctx.fill();
  }
  roundBox(ctx, 42, cloudTop, W - 84, cloudH, 92); ctx.fillStyle = '#fffbeb'; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.stroke();
  ctx.save(); ctx.setLineDash([14, 10]); roundBox(ctx, 56, cloudTop + 14, W - 112, cloudH - 28, 78); ctx.strokeStyle = '#eab308'; ctx.lineWidth = 3.2; ctx.stroke(); ctx.restore();

  const pTitle = spec.prepTitle || 'Chuẩn bị bài mới:';
  ctx.font = '800 54px "Baloo 2", "Be Vietnam Pro", sans-serif';
  const pw = Math.max(660, Math.min(980, Math.round(ctx.measureText(pTitle).width + 196))), px = (W - pw) / 2, py0 = cloudTop - 42;
  const pg = ctx.createLinearGradient(0, py0, 0, py0 + 94); pg.addColorStop(0, '#ffe896'); pg.addColorStop(1, '#ffca4b');
  roundBox(ctx, px, py0, pw, 94, 47); ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#0f2b6b'; ctx.fillText(pTitle, W / 2, py0 + 49, pw - 150); ctx.restore();
  drawWkFilledHeart(ctx, px + 52, py0 + 48, 1.0); drawWkFilledHeart(ctx, px + pw - 52, py0 + 48, 1.0);

  ctx.save(); ctx.font = `800 ${pFontPx}px "Baloo 2", "Be Vietnam Pro", sans-serif`; ctx.textBaseline = 'middle';
  pMeasured.forEach(({ rLines, itemY }) => {
    let ty = itemY + pLineH / 2;
    drawPlumpStar(ctx, 210, ty - 2, 23, '#ff4d8d');
    rLines.forEach((rLn) => {
      let tx = 258;
      for (const tk of rLn) {
        const w = ctx.measureText(tk.text).width;
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5.5; ctx.strokeText(tk.text, tx, ty);
        ctx.fillStyle = tk.col; ctx.fillText(tk.text, tx, ty); tx += w;
      }
      ty += pLineH;
    });
  });
  ctx.restore();

  const { weekendImg } = getChibiSheetsSync();
  if (weekendImg) { const wc = (weekendImg.naturalWidth || weekendImg.width || 1280) / 4, wr = (weekendImg.naturalHeight || weekendImg.height || 640) / 2; ctx.drawImage(weekendImg, wc * 3, 0, wc, wr, -6, H - 286, 252, 252); ctx.drawImage(weekendImg, wc * 2, 0, wc, wr, W - 356, H - 348, 346, 346); }
  for (const [dx, dy, c] of [[365, H - 38, '#ffffff'], [452, H - 28, '#ffb3c6'], [955, H - 34, '#ffffff'], [1042, H - 26, '#ffb3c6']]) {
    ctx.fillStyle = c;
    for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; ctx.beginPath(); ctx.arc(dx + Math.cos(a) * 12, dy + Math.sin(a) * 12, 8, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(dx, dy, 7, 0, Math.PI * 2); ctx.fill();
  }
  presentCrispPreviewCanvas(canvas);
}
