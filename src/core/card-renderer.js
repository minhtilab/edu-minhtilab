// Unified Card Renderer v4.0: Kawaii Chibi Default (Preschool & Primary Favorite) + Crisp B&W School Laser Print Mode
import { copyOrShareCard, getCardPalette, roundBox, wrapLines } from './card-primitives.js';
import { renderKawaiiCard } from './chibi-renderer.js';
import { drawRealQrOnCanvas } from './qr-matrix.js';

export { wrapLines, copyOrShareCard };

export function renderStandardCard(canvas, spec) {
  if (!spec.bwPrint && spec.styleMode !== 'classic') {
    return renderKawaiiCard(canvas, spec);
  }

  // Crisp Monochrome Laser Printer Mode (Canon 2900 Zero-Toner-Waste Layout)
  const W = 1080;
  const ctx = canvas.getContext('2d');
  const bw = Boolean(spec.bwPrint);
  const hasQr = Boolean(spec.qrPayload);
  const pal = getCardPalette(spec.accentColor, bw);

  canvas.width = W;
  canvas.height = 1350;
  ctx.font = '700 38px "Be Vietnam Pro", sans-serif';
  const sheetW = W - 72, boxX = 76, boxW = W - 152;
  const titleLines = wrapLines(ctx, spec.title || '', sheetW - 112).slice(0, 2);
  const bannerH = titleLines.length > 1 ? 242 : 200;

  const bullets = (spec.lines || []).map((s) => String(s).replace(/\*([^*]+)\*/g, '$1').trim()).filter(Boolean).slice(0, 10);
  const minCellH = hasQr ? 82 : 90, cellGap = hasQr ? 13 : 16;
  ctx.font = '500 26px "Be Vietnam Pro", sans-serif';
  const measuredBullets = bullets.map((item) => {
    const wrapped = wrapLines(ctx, item, boxW - 134);
    return { wrapped, boxH: Math.max(minCellH, wrapped.length * 37 + 30) };
  });

  const bulletsTotalH = measuredBullets.reduce((acc, b) => acc + b.boxH + cellGap, 0);
  const qrSectionH = hasQr ? 276 : 0;
  const H = Math.max(hasQr ? 1280 : 1040, 34 + bannerH + 26 + bulletsTotalH + qrSectionH + 124);
  canvas.width = W;
  canvas.height = H;

  const sheetX = 36, sheetY = 34, sheetH = H - 68;
  ctx.fillStyle = pal.mat; ctx.fillRect(0, 0, W, H);
  roundBox(ctx, sheetX, sheetY, sheetW, sheetH, 24);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = '#000000'; ctx.lineWidth = 3; ctx.stroke();

  ctx.fillStyle = '#000000';
  ctx.fillRect(sheetX, sheetY + bannerH - 3, sheetW, 3);
  const schoolText = String(spec.topHeader || '').toUpperCase();
  ctx.font = '700 21px "Be Vietnam Pro", sans-serif';
  ctx.fillText(schoolText, 86, 88, sheetW - 120);

  ctx.font = '700 38px "Be Vietnam Pro", sans-serif';
  let ty = 144;
  titleLines.forEach((ln) => { ctx.fillText(ln, 86, ty); ty += 46; });
  if (spec.subHeader) {
    ctx.fillStyle = '#334155'; ctx.font = '500 21px "Be Vietnam Pro", sans-serif';
    ctx.fillText(spec.subHeader, 86, ty - 6, sheetW - 108);
  }

  let y = sheetY + bannerH + 24;
  measuredBullets.forEach(({ wrapped, boxH }, idx) => {
    roundBox(ctx, boxX, y, boxW, boxH, 14);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.strokeStyle = '#000000'; ctx.lineWidth = 2; ctx.stroke();

    const badgeY = y + Math.round((boxH - 44) / 2);
    roundBox(ctx, boxX + 20, badgeY, 54, 44, 11);
    ctx.strokeRect(boxX + 20, badgeY, 54, 44);
    ctx.fillStyle = '#000000'; ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText(String(idx + 1).padStart(2, '0'), boxX + 33, badgeY + 30);

    ctx.font = '500 26px "Be Vietnam Pro", sans-serif';
    const textStartY = wrapped.length === 1 ? y + Math.round(boxH / 2) + 9 : y + 46;
    wrapped.forEach((wLine, wIdx) => ctx.fillText(wLine, boxX + 96, textStartY + wIdx * 37));
    y += boxH + cellGap;
  });

  const footerY = H - 108;
  if (hasQr) {
    const qrY = Math.max(y + 10, footerY - 260);
    roundBox(ctx, boxX, qrY, boxW, 240, 16);
    ctx.strokeStyle = '#000000'; ctx.lineWidth = 2.5; ctx.stroke();
    if (spec.qrPayload.qrString) drawRealQrOnCanvas(ctx, boxX + 20, qrY + 20, 200, spec.qrPayload.qrString);
    const rows = [
      ['Ngân hàng:', spec.qrPayload.bankLabel],
      ['Số TK:', `${spec.qrPayload.account} (${spec.qrPayload.owner})`],
      ['Số tiền:', spec.qrPayload.amountText],
      ['Nội dung:', spec.qrPayload.memo],
    ];
    rows.forEach(([l, v], i) => {
      ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
      ctx.fillText(`${l} ${v}`, boxX + 244, qrY + 52 + i * 48, boxW - 264);
    });
  }

  ctx.fillStyle = '#000000'; ctx.fillRect(boxX, footerY, boxW, 2);
  ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText(spec.footerSign || '', boxX + 2, footerY + 38, boxW - 12);
}
