// Unified Card Renderer v7.4.0: Kawaii Chibi Default + Crisp B&W School Laser Print Mode with Student Work Photo Panel
import { drawMonochromePhotoPanel, hasValidPhotoInset } from './card-photo-frame.js';
import { beginHdCardRender, copyOrShareCard, getCardPalette, getScratchMeasureCtx, presentCrispPreviewCanvas, roundBox, wrapLines } from './card-primitives.js';
import { cancelCanvasChibiJob } from './chibi-assets.js';
import { renderKawaiiCard } from './chibi-renderer.js';
import { drawRealQrOnCanvas } from './qr-matrix.js';

export { wrapLines, copyOrShareCard };

export function renderWeekendMonochrome(canvas, spec) {
  cancelCanvasChibiJob(canvas);
  const W = 1080, mctx = getScratchMeasureCtx(canvas), boxX = 64, boxW = W - 128;
  mctx.font = '600 26px "Be Vietnam Pro", sans-serif';
  const up = (spec.lines || []).filter(Boolean).slice(0, 8).map((l) => wrapLines(mctx, String(l).slice(0, 320).replace(/\*/g, ''), boxW - 96).slice(0, 5));
  const pr = (spec.prepLines || []).filter(Boolean).slice(0, 6).map((l) => wrapLines(mctx, String(l).slice(0, 320).replace(/\*/g, ''), boxW - 96).slice(0, 5));
  const upH = up.reduce((a, w) => a + Math.max(76, w.length * 36 + 26) + 12, 0);
  const prH = pr.length ? 64 + pr.reduce((a, w) => a + w.length * 36 + 14, 0) : 0;
  const H = Math.min(4096, Math.max(960, 224 + upH + (prH ? prH + 24 : 0) + 104));
  const ctx = beginHdCardRender(canvas, W, H);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
  roundBox(ctx, 28, 24, W - 56, H - 48, 20); ctx.strokeStyle = '#000000'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#000000'; ctx.font = '700 21px "Be Vietnam Pro", sans-serif';
  ctx.fillText(String(spec.topHeader || '').slice(0, 140).toUpperCase(), boxX, 74);
  ctx.font = '800 40px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`${spec.signTop || 'DẶN DÒ'} ${(spec.signBottom || 'CUỐI TUẦN').toUpperCase()}`, boxX, 128);
  if (spec.subHeader) { ctx.font = '500 21px "Be Vietnam Pro", sans-serif'; ctx.fillText(String(spec.subHeader).slice(0, 140), boxX, 164); }
  ctx.fillRect(28, 186, W - 56, 2.5);
  let y = 212;
  up.forEach((wLines) => {
    const bh = Math.max(76, wLines.length * 36 + 26);
    roundBox(ctx, boxX, y, boxW, bh, 12); ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeRect(boxX + 20, y + bh / 2 - 14, 28, 28);
    ctx.font = '600 26px "Be Vietnam Pro", sans-serif';
    wLines.forEach((ln, i) => ctx.fillText(ln, boxX + 68, y + (wLines.length === 1 ? bh / 2 + 9 : 40 + i * 36)));
    y += bh + 12;
  });
  if (pr.length) {
    y += 10;
    ctx.save(); ctx.setLineDash([10, 7]); roundBox(ctx, boxX, y, boxW, prH, 16); ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
    ctx.font = '800 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`★ ${(spec.prepTitle || 'Chuẩn bị bài mới:').toUpperCase()}`, boxX + 24, y + 40);
    let py = y + 82;
    ctx.font = '600 25px "Be Vietnam Pro", sans-serif';
    pr.forEach((wLines) => {
      ctx.fillText('★', boxX + 24, py);
      wLines.forEach((ln, i) => ctx.fillText(ln, boxX + 60, py + i * 36));
      py += wLines.length * 36 + 14;
    });
  }
  ctx.fillRect(boxX, H - 82, boxW, 2);
  ctx.font = '700 21px "Be Vietnam Pro", sans-serif'; ctx.fillText(String(spec.footerSign || '').slice(0, 140), boxX, H - 46);
  presentCrispPreviewCanvas(canvas);
}

export function renderStandardCard(canvas, spec) {
  if (!spec.bwPrint && spec.styleMode !== 'classic') return renderKawaiiCard(canvas, spec);
  cancelCanvasChibiJob(canvas);

  const W = 1080, mctx = getScratchMeasureCtx(canvas), bw = Boolean(spec.bwPrint), hasQr = Boolean(spec.qrPayload);
  const hasPhoto = !hasQr && hasValidPhotoInset(spec.photoInset);
  const pal = getCardPalette(spec.accentColor, bw);
  mctx.font = '700 38px "Be Vietnam Pro", sans-serif';
  const sheetW = W - 72, boxX = 76, fullBoxW = W - 152, rowW = hasPhoto ? 576 : fullBoxW;
  const titleLines = wrapLines(mctx, String(spec.title || '').slice(0, 180), sheetW - 112).slice(0, 2);
  const bannerH = titleLines.length > 1 ? 242 : 200;

  const bullets = (spec.lines || []).map((s) => String(s).slice(0, 320).replace(/\*([^*]+)\*/g, '$1').trim()).filter(Boolean).slice(0, 10);
  const minCellH = hasQr ? 82 : 90, cellGap = hasQr ? 13 : 16;
  const bodyFont = hasPhoto ? '500 23px "Be Vietnam Pro", sans-serif' : '500 26px "Be Vietnam Pro", sans-serif';
  const bodyLineH = hasPhoto ? 33 : 37;
  mctx.font = bodyFont;
  const measuredBullets = bullets.map((item) => {
    const wrapped = wrapLines(mctx, item, rowW - 118).slice(0, 6);
    return { wrapped, boxH: Math.max(minCellH, wrapped.length * bodyLineH + 30) };
  });

  const bulletsRawH = measuredBullets.reduce((acc, b) => acc + b.boxH + cellGap, 0);
  const bodySpanH = hasPhoto ? Math.max(bulletsRawH, 456) : bulletsRawH;
  const H = Math.min(4096, Math.max(hasQr ? 1280 : 1040, 34 + bannerH + 26 + bodySpanH + (hasQr ? 276 : 0) + 124));
  const ctx = beginHdCardRender(canvas, W, H);

  const sheetX = 36, sheetY = 34, sheetH = H - 68;
  ctx.fillStyle = pal.mat; ctx.fillRect(0, 0, W, H);
  roundBox(ctx, sheetX, sheetY, sheetW, sheetH, 24);
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#000000'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#000000'; ctx.fillRect(sheetX, sheetY + bannerH - 3, sheetW, 3);
  ctx.font = '700 21px "Be Vietnam Pro", sans-serif';
  ctx.fillText(String(spec.topHeader || '').slice(0, 140).toUpperCase(), 86, 88, sheetW - 120);

  ctx.font = '700 38px "Be Vietnam Pro", sans-serif';
  let ty = 144;
  titleLines.forEach((ln) => { ctx.fillText(ln, 86, ty); ty += 46; });
  if (spec.subHeader) {
    ctx.fillStyle = '#334155'; ctx.font = '500 21px "Be Vietnam Pro", sans-serif';
    ctx.fillText(String(spec.subHeader).slice(0, 140), 86, ty - 6, sheetW - 108);
  }

  const startBodyY = sheetY + bannerH + 24;
  let y = startBodyY;
  measuredBullets.forEach(({ wrapped, boxH }, idx) => {
    roundBox(ctx, boxX, y, rowW, boxH, 14);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#000000'; ctx.lineWidth = 2; ctx.stroke();
    const badgeY = y + Math.round((boxH - 44) / 2);
    roundBox(ctx, boxX + 18, badgeY, 52, 44, 11); ctx.strokeRect(boxX + 18, badgeY, 52, 44);
    ctx.fillStyle = '#000000'; ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText(String(idx + 1).padStart(2, '0'), boxX + 30, badgeY + 30);
    ctx.font = bodyFont;
    const textStartY = wrapped.length === 1 ? y + Math.round(boxH / 2) + 8 : y + 44;
    wrapped.forEach((wLine, wIdx) => ctx.fillText(wLine, boxX + 88, textStartY + wIdx * bodyLineH));
    y += boxH + cellGap;
  });

  if (hasPhoto) {
    drawMonochromePhotoPanel(ctx, boxX + rowW + 16, startBodyY, fullBoxW - rowW - 16, Math.max(420, bodySpanH - cellGap), spec.photoInset);
  }

  const footerY = H - 108;
  if (hasQr) {
    const qrY = Math.max(y + 10, footerY - 260);
    roundBox(ctx, boxX, qrY, fullBoxW, 240, 16); ctx.strokeStyle = '#000000'; ctx.lineWidth = 2.5; ctx.stroke();
    if (spec.qrPayload.qrString) drawRealQrOnCanvas(ctx, boxX + 20, qrY + 20, 200, spec.qrPayload.qrString);
    [
      ['Ngân hàng:', spec.qrPayload.bankLabel], ['Số TK:', `${spec.qrPayload.account} (${spec.qrPayload.owner})`],
      ['Số tiền:', spec.qrPayload.amountText], ['Nội dung:', spec.qrPayload.memo],
    ].forEach(([l, v], i) => {
      ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
      ctx.fillText(`${l} ${v}`, boxX + 244, qrY + 52 + i * 48, fullBoxW - 264);
    });
  }
  ctx.fillStyle = '#000000'; ctx.fillRect(boxX, footerY, fullBoxW, 2);
  ctx.font = '700 22px "Be Vietnam Pro", sans-serif'; ctx.fillText(String(spec.footerSign || '').slice(0, 140), boxX + 2, footerY + 38, fullBoxW - 12);
  presentCrispPreviewCanvas(canvas);
}
