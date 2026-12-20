// Red-Scarf Young Pioneers Daily & Praise Card Renderer v7.5.0 (Standing Teacher, Sticky Note & 4 Students at Wooden Desks)
import { drawKawaiiPhotoPanel, hasValidPhotoInset } from './card-photo-frame.js';
import { beginHdCardRender, getScratchMeasureCtx, presentCrispPreviewCanvas, roundBox, wrapLines } from './card-primitives.js';
import { getChibiTheme, registerCanvasChibiJob } from './chibi-assets.js';
import { shortTeacherBookLabel } from './chibi-character.js';
import { detectStickerKind, drawEmptySquareCheckbox, drawPioneerAtlasSprite, drawSubjectSticker } from './chibi-stickers.js';
import { drawRealQrOnCanvas } from './qr-matrix.js';

function drawMiniHeart(ctx, cx, cy, s = 1, fill = '#f472b6', stroke = '#be185d') {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 14);
  ctx.bezierCurveTo(-18, 3, -21, -12, -10, -16); ctx.bezierCurveTo(-3, -19, 0, -11, 0, -7);
  ctx.bezierCurveTo(0, -11, 3, -19, 10, -16); ctx.bezierCurveTo(21, -12, 18, 3, 0, 14);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = stroke; ctx.lineWidth = fill ? 2.6 : 4.6; ctx.stroke();
  ctx.restore();
}

function splitPioneerBoardLines(signText, ribbonText) {
  const cleanRib = String(ribbonText || '').split('•')[0].trim();
  const m = cleanRib.match(/^(Thứ\s+[^,–•-]+|Chủ\s+Nhật)\s*[,–-]?\s*(ngày\s+.+)$/iu);
  if (m) return { top: m[1].trim(), bot: m[2].trim() };
  return { top: signText || 'Dặn dò', bot: cleanRib || 'Lớp học chăm ngoan' };
}

function drawPioneerHeader(ctx, W, { signText, ribbonText, bookLabel }) {
  const wx = 348, wy = 18, ww = 712, wh = 266;
  for (const rx of [wx + 128, wx + ww - 128]) {
    ctx.strokeStyle = '#8c4f19'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx, wy + 18); ctx.stroke();
    ctx.strokeStyle = '#e09346'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx, wy + 18); ctx.stroke();
    ctx.beginPath(); ctx.arc(rx, wy + 18, 11, 0, Math.PI * 2); ctx.fillStyle = '#b4621b'; ctx.fill(); ctx.strokeStyle = '#5c310e'; ctx.lineWidth = 3; ctx.stroke();
  }
  const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  wg.addColorStop(0, '#fde5aa'); wg.addColorStop(0.55, '#f4c370'); wg.addColorStop(1, '#e4a248');
  ctx.save();
  ctx.shadowColor = 'rgba(110, 58, 18, 0.16)'; ctx.shadowOffsetY = 6; ctx.shadowBlur = 10;
  roundBox(ctx, wx, wy, ww, wh, 54); ctx.fillStyle = wg; ctx.fill();
  ctx.restore();
  roundBox(ctx, wx, wy, ww, wh, 54); ctx.strokeStyle = '#96541d'; ctx.lineWidth = 5; ctx.stroke();
  ctx.save(); ctx.setLineDash([14, 10]);
  roundBox(ctx, wx + 14, wy + 14, ww - 28, wh - 28, 42); ctx.strokeStyle = '#c57d34'; ctx.lineWidth = 2.8; ctx.stroke();
  ctx.restore();

  const { top, bot } = splitPioneerBoardLines(signText, ribbonText);
  const topFs = top.length > 10 ? 74 : 92, botFs = bot.length > 18 ? 48 : 64;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = `800 ${topFs}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 18; ctx.strokeText(top, wx + ww / 2, wy + 92, ww - 160);
  ctx.fillStyle = '#0b286d'; ctx.fillText(top, wx + ww / 2, wy + 92, ww - 160);
  drawMiniHeart(ctx, wx + 78, wy + 92, 1.05, '#f9a8d4', '#db2777');
  drawMiniHeart(ctx, wx + ww - 78, wy + 92, 1.05, '#f9a8d4', '#db2777');

  ctx.font = `800 ${botFs}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 15; ctx.strokeText(bot, wx + ww / 2, wy + 184, ww - 84);
  ctx.fillStyle = '#d61b23'; ctx.fillText(bot, wx + ww / 2, wy + 184, ww - 84);
  ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(wx + 168, wy + 228); ctx.quadraticCurveTo(wx + ww / 2, wy + 220, wx + ww - 168, wy + 226); ctx.stroke();
  ctx.restore();

  const nx = 1076, ny = 8, nw = 344, nh = 359;
  if (!drawPioneerAtlasSprite(ctx, 'sticky_note', nx, ny, nw, nh)) {
    roundBox(ctx, nx + 24, ny + 36, nw - 48, nh - 56, 18); ctx.fillStyle = '#fef08a'; ctx.fill(); ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 3.5; ctx.stroke();
  }
  ctx.save();
  ctx.translate(nx + nw * 0.51, ny + nh * 0.56); ctx.rotate(0.082);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2d361e';
  ctx.font = '800 44px "Baloo 2", "Be Vietnam Pro", sans-serif';
  ctx.fillText(signText || 'Dặn dò', 0, -44, 232);
  const subNote = !bookLabel || bookLabel === 'Cô Giáo' ? 'của cô' : bookLabel;
  ctx.font = '700 41px "Mali", "Baloo 2", sans-serif';
  ctx.fillText(subNote, 0, 10, 232);
  drawMiniHeart(ctx, 0, 62, 0.92, null, '#3b2f1e');
  ctx.restore();
}

function drawPioneerDesksFooter(ctx, W, H, wishText) {
  const fy = H - 314;
  ctx.fillStyle = '#8ad650';
  ctx.beginPath(); ctx.moveTo(0, fy + 38); ctx.quadraticCurveTo(W * 0.5, fy - 12, W, fy + 36); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#68bf30';
  ctx.beginPath(); ctx.moveTo(0, fy + 116); ctx.quadraticCurveTo(W * 0.5, fy + 76, W, fy + 114); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

  drawPioneerAtlasSprite(ctx, 'pioneers_left', 0, H - 338, 470, 338);
  drawPioneerAtlasSprite(ctx, 'pioneers_right', W - 470, H - 338, 470, 338);

  const cx = W / 2, cy = H - 156, cw = 528, ch = 226;
  ctx.save();
  ctx.shadowColor = 'rgba(120, 74, 16, 0.14)'; ctx.shadowOffsetY = 5; ctx.shadowBlur = 10;
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#f5b841'; ctx.lineWidth = 5;
  for (const [ox, oy, rx, ry] of [[-182, -28, 86, 68], [-94, -68, 98, 64], [18, -72, 102, 66], [124, -60, 92, 62], [186, -16, 82, 66], [-176, 36, 86, 64], [178, 38, 86, 64], [-70, 62, 114, 58], [74, 62, 114, 58]]) {
    ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.shadowColor = 'transparent';
  roundBox(ctx, cx - cw / 2 + 24, cy - ch / 2 + 24, cw - 48, ch - 48, 56); ctx.fillStyle = '#ffffff'; ctx.fill();

  ctx.font = '800 39px "Mali", "Baloo 2", sans-serif';
  const rawWish = String(wishText || 'Các con cố gắng hoàn thành đầy đủ nhé!').trim();
  const wLines = rawWish === 'Các con cố gắng hoàn thành đầy đủ nhé!'
    ? ['Các con', 'cố gắng hoàn thành', 'đầy đủ nhé!']
    : wrapLines(ctx, rawWish, cw - 72).slice(0, 3);
  const lh = 48;
  let ty = cy - ((wLines.length - 1) * lh) / 2 - 10;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#0d2d6c';
  for (const ln of wLines) { ctx.fillText(ln, cx, ty, cw - 64); ty += lh; }
  ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 88, cy + ch / 2 - 28); ctx.lineTo(cx + 36, cy + ch / 2 - 32); ctx.stroke();
  drawMiniHeart(ctx, cx + 74, cy + ch / 2 - 32, 0.86, null, '#ec2677');
  ctx.restore();
}

export function renderPioneerDailyCard(canvas, spec, helpers) {
  registerCanvasChibiJob(canvas, () => renderPioneerDailyCard(canvas, spec, helpers));
  const W = 1440, mctx = getScratchMeasureCtx(canvas), theme = getChibiTheme('red_scarf');
  const hasQr = Boolean(spec.qrPayload), hasStu = Boolean(spec.studentBanner);
  const hasPhoto = !hasQr && hasValidPhotoInset(spec.photoInset);
  const rawBullets = (spec.lines || []).map((s) => String(s).trim().slice(0, 320)).filter(Boolean).slice(0, 10);
  const bullets = rawBullets.length ? rawBullets : ['Cô nhập nội dung dặn dò ở khung bên trái nhé!'];
  const numbered = bullets.map((b, i) => (/^\d+[.)]\s/.test(b) ? b : `${i + 1}. ${b}`));

  const typo = helpers.chooseRowTypography(numbered.length, Math.max(...numbered.map((b) => b.length), 10), hasPhoto);
  const fontPx = Math.min(typo.fontPx, 53), lineH = Math.min(typo.lineH, 64);
  const fontSpec = `800 ${fontPx}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  const rowX = hasPhoto ? 128 : 154, fullRowW = W - rowX - 34, rowW = hasPhoto ? 816 : fullRowW;
  const safeLeft = rowX + 142, safeRight = rowX + rowW - (hasPhoto ? 32 : 246), safeMaxW = safeRight - safeLeft;

  mctx.font = fontSpec;
  const measured = numbered.map((line, idx) => {
    const parenIdx = line.indexOf('(');
    const wrapW = !hasPhoto && parenIdx >= 14 && line.length <= 56 ? Math.max(Math.round(safeMaxW * 0.74), mctx.measureText(line.slice(0, parenIdx).trim()).width + 18) : safeMaxW;
    const richLines = helpers.layoutRichWords(mctx, line, Math.min(safeMaxW, wrapW));
    return { richLines, boxH: Math.max(typo.minBoxH - 6, richLines.length * lineH + 48), sticker: detectStickerKind(bullets[idx]) };
  });

  const gap = 16, topY = hasStu ? 378 : 334, qrH = hasQr ? 306 : 0;
  const rowsRawH = measured.reduce((sum, r, i) => sum + r.boxH + (i < measured.length - 1 ? gap : 0), 0);
  const bodySpanH = hasPhoto ? Math.max(rowsRawH, 560) : rowsRawH;
  const H = Math.min(4096, topY + bodySpanH + qrH + 342);
  const ctx = beginHdCardRender(canvas, W, H);

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#bde4ff'); bg.addColorStop(0.24, '#eef8ff'); bg.addColorStop(0.76, '#effbe4'); bg.addColorStop(1, '#9be063');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  drawPioneerHeader(ctx, W, {
    signText: helpers.inferShortSignTitle(spec),
    ribbonText: spec.ribbonDate || spec.subHeader || spec.topHeader || '',
    bookLabel: shortTeacherBookLabel(spec.teacherShort || spec.footerSign?.replace(/^.*[:—]\s*/, '') || 'Cô Giáo'),
  });
  drawPioneerAtlasSprite(ctx, 'teacher_hold', -16, 4, 426, 568);

  if (hasStu) {
    const cleanStu = String(spec.studentBanner).replace(/^[^\p{L}\d★#]+/u, '').trim().slice(0, 120);
    const sx = 356, sw = W - 408, sy = 298;
    roundBox(ctx, sx, sy, sw, 64, 32); ctx.fillStyle = '#ffe5ee'; ctx.fill(); ctx.strokeStyle = '#f48fb1'; ctx.lineWidth = 3.8; ctx.stroke();
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#be185d'; ctx.font = '800 35px "Baloo 2", sans-serif';
    ctx.fillText(`★ ${cleanStu}`, sx + sw / 2, sy + 33, sw - 40); ctx.restore();
  }

  let y = topY;
  measured.forEach((item, idx) => {
    const th = theme.rows[idx % theme.rows.length], rowG = ctx.createLinearGradient(0, y, 0, y + item.boxH);
    rowG.addColorStop(0, th.bgTop); rowG.addColorStop(1, th.bgBot);
    ctx.save(); ctx.shadowColor = 'rgba(70, 50, 20, 0.09)'; ctx.shadowOffsetY = 5; ctx.shadowBlur = 10;
    roundBox(ctx, rowX, y, rowW, item.boxH, 52); ctx.fillStyle = rowG; ctx.fill(); ctx.restore();
    roundBox(ctx, rowX, y, rowW, item.boxH, 52); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6.5; ctx.stroke();
    ctx.save(); ctx.setLineDash([13, 10]);
    roundBox(ctx, rowX + 11, y + 11, rowW - 22, item.boxH - 22, 42); ctx.strokeStyle = th.stitch; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();

    const midY = y + item.boxH / 2;
    drawEmptySquareCheckbox(ctx, rowX + 74, midY, 76, th.ring);

    ctx.save(); ctx.font = fontSpec; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    let ty = midY - (item.richLines.length * lineH) / 2 + lineH / 2 + 2;
    item.richLines.forEach((rLine, lIdx) => {
      let tx = safeLeft + (lIdx > 0 && rLine[0]?.text.startsWith('(') ? 26 : 0);
      for (const tk of rLine) {
        const w = ctx.measureText(tk.text).width;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 6; ctx.strokeText(tk.text, tx, ty);
        ctx.fillStyle = tk.hi ? '#c81d25' : '#122359'; ctx.fillText(tk.text, tx, ty); tx += w;
      }
      ty += lineH;
    });
    ctx.restore();

    if (!hasPhoto) drawSubjectSticker(ctx, rowX + rowW - 114, midY, item.sticker, 206, true);
    y += item.boxH + gap;
  });

  if (hasPhoto) drawKawaiiPhotoPanel(ctx, rowX + rowW + 16, topY, W - (rowX + rowW + 50), bodySpanH, spec.photoInset, theme);
  if (hasQr) {
    const qy = y + 4;
    roundBox(ctx, rowX, qy, fullRowW, 282, 34); ctx.fillStyle = '#f0fdfa'; ctx.fill(); ctx.strokeStyle = '#14b8a6'; ctx.lineWidth = 4; ctx.stroke();
    if (spec.qrPayload.qrString) drawRealQrOnCanvas(ctx, rowX + 28, qy + 21, 240, spec.qrPayload.qrString);
    [['Ngân hàng:', spec.qrPayload.bankLabel, false], ['Số tài khoản:', `${spec.qrPayload.account} (${spec.qrPayload.owner})`, false], ['Cần thanh toán:', spec.qrPayload.amountText, true], ['Nội dung CK:', spec.qrPayload.memo, false]].forEach(([lbl, val, hi], rIdx) => {
      const ry = qy + 56 + rIdx * 56;
      ctx.fillStyle = '#475569'; ctx.font = '700 27px "Baloo 2", sans-serif'; ctx.fillText(lbl, rowX + 292, ry);
      ctx.fillStyle = hi ? '#d61c38' : '#122359'; ctx.font = hi ? '800 36px "Baloo 2", sans-serif' : '700 29px "Baloo 2", sans-serif';
      ctx.fillText(String(val), rowX + 506, ry, fullRowW - 534);
    });
  }

  drawPioneerDesksFooter(ctx, W, H, spec.wishText || 'Các con cố gắng hoàn thành đầy đủ nhé!');
  presentCrispPreviewCanvas(canvas);
}
