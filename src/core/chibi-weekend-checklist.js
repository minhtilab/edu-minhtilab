// Pointing-Teacher Numbered Checklist Weekend Card Renderer v7.5.0 ([ ] Checkbox + Solid 1-2-3-4 Badges + Inline Storybook Prep)
import { beginHdCardRender, getScratchMeasureCtx, presentCrispPreviewCanvas, roundBox } from './card-primitives.js';
import { registerCanvasChibiJob } from './chibi-assets.js';
import { detectWeekendStickerKind, drawEmptySquareCheckbox, drawPioneerAtlasSprite, drawWeekendSticker } from './chibi-stickers.js';

const CHK_ROWS = [
  { bgT: '#fff1f6', bgB: '#ffe4ee', st: '#f48fb1', numFill: '#ea3372' },
  { bgT: '#edf7ff', bgB: '#dbedff', st: '#60b5f8', numFill: '#1a80d9' },
  { bgT: '#fff9e2', bgB: '#ffefb8', st: '#f0b443', numFill: '#ee6b19' },
  { bgT: '#f2fce8', bgB: '#e1f8cc', st: '#7bc643', numFill: '#1e8e28' },
];

function drawOpenHeart(ctx, cx, cy, s = 1, col = '#db2777') {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.lineWidth = 4.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, 15);
  ctx.bezierCurveTo(-20, 3, -23, -13, -11, -18); ctx.bezierCurveTo(-4, -21, 0, -13, 0, -8);
  ctx.bezierCurveTo(0, -13, 4, -21, 11, -18); ctx.bezierCurveTo(23, -13, 20, 3, 0, 15);
  ctx.stroke(); ctx.restore();
}

function drawNumberCircle(ctx, cx, cy, num, fillHex) {
  ctx.save();
  ctx.shadowColor = 'rgba(30, 41, 82, 0.14)'; ctx.shadowOffsetY = 3; ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2); ctx.fillStyle = fillHex; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.font = '800 49px "Baloo 2", "Be Vietnam Pro", sans-serif';
  ctx.fillText(String(num), cx, cy + 3);
  ctx.restore();
}

function drawPointingTeacherHeader(ctx, W, spec) {
  const wx = 484, wy = 18, ww = 884, wh = 266;
  ctx.fillStyle = '#d9f5b8';
  for (const [cx, cy, r] of [[396, 174, 112], [472, 238, 96], [1372, 242, 88]]) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  }
  for (const rx of [wx + 132, wx + ww - 132]) {
    ctx.strokeStyle = '#8c4f19'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(rx - 4, 0); ctx.lineTo(rx, wy + 20); ctx.stroke();
    ctx.strokeStyle = '#d98a3c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(rx - 4, 0); ctx.lineTo(rx, wy + 20); ctx.stroke();
    ctx.beginPath(); ctx.arc(rx, wy + 20, 12, 0, Math.PI * 2); ctx.fillStyle = '#b4621b'; ctx.fill(); ctx.strokeStyle = '#5c310e'; ctx.lineWidth = 3.5; ctx.stroke();
  }
  const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  wg.addColorStop(0, '#fde4a6'); wg.addColorStop(0.55, '#f5c26f'); wg.addColorStop(1, '#e4a147');
  ctx.save(); ctx.shadowColor = 'rgba(90, 53, 29, 0.16)'; ctx.shadowOffsetY = 6; ctx.shadowBlur = 10;
  roundBox(ctx, wx, wy, ww, wh, 52); ctx.fillStyle = wg; ctx.fill(); ctx.restore();
  roundBox(ctx, wx, wy, ww, wh, 52); ctx.strokeStyle = '#9c5c23'; ctx.lineWidth = 5; ctx.stroke();

  const drawTitle = (txt, cy, fSize, fill) => {
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${fSize}px "Baloo 2", "Be Vietnam Pro", sans-serif`; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(90,53,29,0.20)'; ctx.shadowOffsetY = 5; ctx.shadowBlur = 7;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 22; ctx.strokeText(txt, wx + ww / 2, cy, ww - 130);
    ctx.shadowColor = 'transparent'; ctx.fillStyle = fill; ctx.fillText(txt, wx + ww / 2, cy, ww - 130); ctx.restore();
  };
  drawTitle(spec.signTop || 'Dặn dò', wy + 90, 98, '#1248a8');
  drawTitle(spec.signBottom || 'Cuối tuần', wy + 198, 102, '#ec2372');

  ctx.save(); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[wx + 76, wy + 78, wx + 42, wy + 58], [wx + 70, wy + 102, wx + 34, wy + 100], [wx + ww - 76, wy + 78, wx + ww - 42, wy + 58], [wx + ww - 70, wy + 102, wx + ww - 34, wy + 100], [442, 146, 424, 114], [460, 154, 462, 118]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.restore();
  drawOpenHeart(ctx, wx + ww + 26, wy + 170, 0.95, '#ec4899');

  const bx = 504, by = 296, bw = 846, bh = 66;
  roundBox(ctx, bx, by, bw, bh, 33); ctx.fillStyle = '#ffe4ef'; ctx.fill();
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3b1528'; ctx.font = '700 41px "Mali", "Baloo 2", sans-serif';
  ctx.fillText('Các con hãy nhớ thực hiện nhé!', bx + bw / 2 - 24, by + bh / 2 + 2, bw - 104);
  ctx.restore();
  drawOpenHeart(ctx, bx + bw - 54, by + bh / 2 + 2, 0.82, '#be185d');

  // Anchor teacher waist behind top edge of Row 1 (y=390) so there is zero floating torso gap
  drawPioneerAtlasSprite(ctx, 'teacher_point', -4, -4, 444, 444);
}

function drawChecklistFooter(ctx, W, H, wishText) {
  const fy = H - 150;
  ctx.fillStyle = '#8ad650';
  ctx.beginPath(); ctx.moveTo(0, fy + 26); ctx.quadraticCurveTo(W * 0.25, fy - 14, W * 0.5, fy + 38); ctx.quadraticCurveTo(W * 0.78, fy - 10, W, fy + 22); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

  drawPioneerAtlasSprite(ctx, 'books_grass', 18, H - 224, 242, 242);

  for (const [dx, dy, r] of [[44, H - 26, 13], [116, H - 22, 12], [W - 210, H - 28, 13], [W - 134, H - 42, 15], [W - 62, H - 26, 14]]) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; ctx.beginPath(); ctx.arc(dx + Math.cos(a) * r, dy + Math.sin(a) * r, r * 0.65, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(dx, dy, r * 0.52, 0, Math.PI * 2); ctx.fill();
  }

  ctx.font = '700 45px "Mali", "Baloo 2", sans-serif';
  const pw = Math.max(660, Math.min(920, Math.round(ctx.measureText(wishText).width + 176)));
  const px = Math.round((W - pw) / 2 + 24), py = H - 122, ph = 92;
  roundBox(ctx, px, py, pw, ph, 46); ctx.fillStyle = '#ffe4ef'; ctx.fill(); ctx.strokeStyle = '#f48fb1'; ctx.lineWidth = 3.8; ctx.stroke();
  ctx.save(); ctx.setLineDash([12, 9]); roundBox(ctx, px + 8, py + 8, pw - 16, ph - 16, 38); ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#3b1528';
  ctx.fillText(wishText, px + pw / 2 - 28, py + ph / 2 + 3, pw - 118); ctx.restore();
  drawOpenHeart(ctx, px + pw - 54, py + ph / 2 + 3, 0.88, '#db2777');
}

export function renderWeekendChecklistCard(canvas, spec, wrapWkRich) {
  registerCanvasChibiJob(canvas, () => renderWeekendChecklistCard(canvas, spec, wrapWkRich));
  const W = 1440, mctx = getScratchMeasureCtx(canvas);
  let upper = (spec.lines || []).map((s) => String(s).trim().slice(0, 320)).filter(Boolean).slice(0, 8);
  const prep = (spec.prepLines || []).map((s) => String(s).trim().slice(0, 320)).filter(Boolean).slice(0, 6);
  if (!upper.length && !prep.length) upper = ['Cô nhập bài tập cuối tuần ở khung bên trái nhé!'];

  const dense = upper.length + (prep.length ? 2 : 0) >= 6;
  const uFontPx = dense ? 48 : 54, uLineH = dense ? 59 : 66, uMinH = dense ? 186 : 204;
  const pFontPx = dense ? 43 : 48, pLineH = dense ? 54 : 60;
  const rowX = 34, rowW = W - 68, textX = rowX + 244, uMaxW = rowW - 498, topY = 390, gap = 18;

  mctx.font = `800 ${uFontPx}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  const uMeasured = upper.map((ln) => {
    const rLines = wrapWkRich(mctx, ln, () => (ln.length <= 44 && ln.length >= 28 ? uMaxW * 0.84 : uMaxW), 0, uLineH);
    return { rLines, boxH: Math.max(uMinH, rLines.length * uLineH + 52), sticker: detectWeekendStickerKind(ln) };
  });

  let prepRow = null;
  if (prep.length) {
    mctx.font = `800 ${pFontPx}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
    const pMaxW = rowW - 536;
    const groups = prep.map((ln) => wrapWkRich(mctx, ln.startsWith('-') ? ln : `- ${ln}`, () => pMaxW, 0, pLineH));
    const lineCount = groups.reduce((s, g) => s + g.length, 0);
    prepRow = { title: spec.prepTitle || 'Chuẩn bị bài mới:', groups, boxH: Math.max(276, 76 + lineCount * pLineH + groups.length * 10 + 44) };
  }

  const allBoxesH = uMeasured.reduce((s, r) => s + r.boxH, 0) + (prepRow ? prepRow.boxH : 0) + Math.max(0, uMeasured.length + (prepRow ? 1 : 0) - 1) * gap;
  const H = Math.min(4096, topY + allBoxesH + (prepRow ? 196 : 182));
  const ctx = beginHdCardRender(canvas, W, H);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#cceaff'); bg.addColorStop(0.28, '#f5fbff'); bg.addColorStop(0.84, '#f7fdf2'); bg.addColorStop(1, '#c8ee9e');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  drawPointingTeacherHeader(ctx, W, spec);

  let y = topY;
  ctx.font = `800 ${uFontPx}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  uMeasured.forEach((it, idx) => {
    const rw = CHK_ROWS[idx % CHK_ROWS.length], rg = ctx.createLinearGradient(0, y, 0, y + it.boxH);
    rg.addColorStop(0, rw.bgT); rg.addColorStop(1, rw.bgB);
    roundBox(ctx, rowX, y, rowW, it.boxH, 52); ctx.fillStyle = rg; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
    ctx.save(); ctx.setLineDash([13, 10]); roundBox(ctx, rowX + 11, y + 11, rowW - 22, it.boxH - 22, 42); ctx.strokeStyle = rw.st; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();

    const midY = y + it.boxH / 2;
    drawEmptySquareCheckbox(ctx, rowX + 82, midY, 76, '#1e2952');
    drawNumberCircle(ctx, rowX + 180, midY, idx + 1, rw.numFill);

    ctx.save(); ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    let ty = midY - (it.rLines.length * uLineH) / 2 + uLineH / 2 + 2;
    it.rLines.forEach((rLn) => {
      let tx = textX;
      for (const tk of rLn) {
        const w = ctx.measureText(tk.text).width;
        ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 5.5; ctx.strokeText(tk.text, tx, ty);
        ctx.fillStyle = tk.col; ctx.fillText(tk.text, tx, ty); tx += w;
      }
      ty += uLineH;
    });
    ctx.restore();
    drawWeekendSticker(ctx, rowX + rowW - 128, midY, it.sticker, 212);
    y += it.boxH + gap;
  });

  if (prepRow) {
    const rw = CHK_ROWS[3], rg = ctx.createLinearGradient(0, y, 0, y + prepRow.boxH);
    rg.addColorStop(0, rw.bgT); rg.addColorStop(1, rw.bgB);
    roundBox(ctx, rowX, y, rowW, prepRow.boxH, 52); ctx.fillStyle = rg; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
    ctx.save(); ctx.setLineDash([13, 10]); roundBox(ctx, rowX + 11, y + 11, rowW - 22, prepRow.boxH - 22, 42); ctx.strokeStyle = rw.st; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();

    const badgeY = y + Math.min(112, prepRow.boxH / 2);
    drawEmptySquareCheckbox(ctx, rowX + 82, badgeY, 76, '#1e2952');
    drawNumberCircle(ctx, rowX + 180, badgeY, uMeasured.length + 1, rw.numFill);

    ctx.save(); ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = `800 ${pFontPx + 4}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 6; ctx.strokeText(prepRow.title, textX, y + 56);
    ctx.fillStyle = '#15803d'; ctx.fillText(prepRow.title, textX, y + 56);

    ctx.font = `800 ${pFontPx}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
    let ty = y + 118;
    for (const grp of prepRow.groups) {
      for (const rLn of grp) {
        let tx = textX;
        for (const tk of rLn) {
          const w = ctx.measureText(tk.text).width;
          ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 5.5; ctx.strokeText(tk.text, tx, ty);
          ctx.fillStyle = tk.col; ctx.fillText(tk.text, tx, ty); tx += w;
        }
        ty += pLineH;
      }
      ty += 8;
    }
    ctx.restore();

    if (!drawPioneerAtlasSprite(ctx, 'storybook', rowX + rowW - 278, y + (prepRow.boxH - 252) / 2, 252, 252, -0.04)) {
      drawWeekendSticker(ctx, rowX + rowW - 134, y + prepRow.boxH / 2, 'reading', 216);
    }
  }

  drawChecklistFooter(ctx, W, H, spec.wishText || 'Chúc các con học tốt!');
  presentCrispPreviewCanvas(canvas);
}
