// Warm Classroom Stationery Card Renderer v2.2 (Overlap-Free Dynamic Height & Real VietQR)
import { copyOrShareCard, getCardPalette, roundBox, wrapLines } from './card-primitives.js';
import { drawRealQrOnCanvas } from './qr-matrix.js';

export { wrapLines, copyOrShareCard };

export function renderStandardCard(canvas, spec) {
  const W = 1080;
  const ctx = canvas.getContext('2d');
  const bw = Boolean(spec.bwPrint);
  const hasQr = Boolean(spec.qrPayload);
  const pal = getCardPalette(spec.accentColor, bw);

  canvas.width = W;
  canvas.height = 1350;
  ctx.font = '700 38px "Be Vietnam Pro", sans-serif';
  const sheetW = W - 72;
  const boxX = 76;
  const boxW = W - 152;
  const titleLines = wrapLines(ctx, spec.title || '', sheetW - 112).slice(0, 2);
  const bannerH = titleLines.length > 1 ? 242 : 200;

  const bullets = (spec.lines || []).filter((s) => String(s).trim()).slice(0, 10);
  const minCellH = hasQr ? 82 : 90;
  const cellGap = hasQr ? 13 : 16;
  ctx.font = '500 26px "Be Vietnam Pro", sans-serif';
  const measuredBullets = bullets.map((item) => {
    const wrapped = wrapLines(ctx, item, boxW - 134);
    const boxH = Math.max(minCellH, wrapped.length * 37 + 30);
    return { wrapped, boxH };
  });

  const bulletsTotalH = measuredBullets.reduce((acc, b) => acc + b.boxH + cellGap, 0);
  const qrSectionH = hasQr ? 276 : 0;
  const contentEnd = 34 + bannerH + 26 + bulletsTotalH + qrSectionH + 124;
  // Never cap below contentEnd so 10 multi-line items never overlap QR or footer!
  const H = Math.max(hasQr ? 1320 : 1120, contentEnd);
  canvas.width = W;
  canvas.height = H;

  const sheetX = 36;
  const sheetY = 34;
  const sheetH = H - 68;

  ctx.fillStyle = pal.mat;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  if (!bw) {
    ctx.shadowColor = 'rgba(15, 35, 75, 0.10)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
  }
  roundBox(ctx, sheetX, sheetY, sheetW, sheetH, 28);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundBox(ctx, sheetX, sheetY, sheetW, sheetH, 28);
  ctx.clip();

  if (bw) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sheetX, sheetY, sheetW, bannerH);
    ctx.fillStyle = '#000000';
    ctx.fillRect(sheetX, sheetY + bannerH - 3, sheetW, 3);
  } else {
    const grad = ctx.createLinearGradient(sheetX, sheetY, sheetX + sheetW, sheetY + bannerH);
    grad.addColorStop(0, pal.bannerStart);
    grad.addColorStop(1, pal.bannerEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(sheetX, sheetY, sheetW, bannerH);
  }

  const schoolText = String(spec.topHeader || '').toUpperCase();
  ctx.font = '700 21px "Be Vietnam Pro", sans-serif';
  const pillW = Math.min(sheetW - 104, ctx.measureText(schoolText).width + 36);
  roundBox(ctx, 84, 68, pillW, 40, 20);
  ctx.fillStyle = bw ? '#f8fafc' : 'rgba(255, 255, 255, 0.18)';
  ctx.fill();
  if (bw) {
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.fillStyle = bw ? '#000000' : '#ffffff';
  ctx.fillText(schoolText, 102, 95, pillW - 32);

  ctx.fillStyle = bw ? '#000000' : '#ffffff';
  ctx.font = '700 38px "Be Vietnam Pro", sans-serif';
  let ty = 152;
  titleLines.forEach((ln) => {
    ctx.fillText(ln, 86, ty);
    ty += 46;
  });

  if (spec.subHeader) {
    ctx.fillStyle = bw ? '#334155' : 'rgba(255, 255, 255, 0.9)';
    ctx.font = '500 21px "Be Vietnam Pro", sans-serif';
    ctx.fillText(spec.subHeader, 86, ty - 6, sheetW - 108);
  }
  ctx.restore();

  roundBox(ctx, sheetX, sheetY, sheetW, sheetH, 28);
  ctx.strokeStyle = bw ? '#000000' : pal.cellBorder;
  ctx.lineWidth = 3;
  ctx.stroke();

  let y = sheetY + bannerH + 24;
  measuredBullets.forEach(({ wrapped, boxH }, idx) => {
    roundBox(ctx, boxX, y, boxW, boxH, 16);
    ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : pal.cellAlt;
    ctx.fill();
    ctx.strokeStyle = pal.cellBorder;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const badgeY = y + Math.round((boxH - 46) / 2);
    roundBox(ctx, boxX + 20, badgeY, 56, 46, 13);
    ctx.fillStyle = pal.badgeBg;
    ctx.fill();
    if (bw) {
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = pal.badgeFg;
    ctx.font = '700 23px "Be Vietnam Pro", sans-serif';
    ctx.fillText(String(idx + 1).padStart(2, '0'), boxX + 34, badgeY + 31);

    ctx.fillStyle = pal.rule;
    ctx.fillRect(boxX + 94, y + 14, 2, boxH - 28);

    ctx.fillStyle = '#0f172a';
    ctx.font = '500 26px "Be Vietnam Pro", sans-serif';
    const textStartY = wrapped.length === 1 ? y + Math.round(boxH / 2) + 9 : y + 47;
    wrapped.forEach((wLine, wIdx) => {
      ctx.fillText(wLine, boxX + 114, textStartY + wIdx * 37);
    });
    y += boxH + cellGap;
  });

  const footerY = H - 118;
  if (hasQr) {
    const qrH = 244;
    const qrY = Math.max(y + 10, footerY - qrH - 22);
    ctx.save();
    roundBox(ctx, boxX, qrY, boxW, qrH, 18);
    ctx.fillStyle = pal.qrTint;
    ctx.fill();
    ctx.clip();

    const divX = boxX + 244;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(divX, qrY, boxW - 244, qrH);
    ctx.fillStyle = pal.rule;
    ctx.fillRect(divX, qrY, 2.5, qrH);

    const rows = [
      ['Ngân hàng', spec.qrPayload.bankLabel, false],
      ['Số tài khoản', `${spec.qrPayload.account} (${spec.qrPayload.owner})`, false],
      ['Cần thanh toán', spec.qrPayload.amountText, true],
      ['Nội dung CK', spec.qrPayload.memo, false],
    ];
    rows.forEach(([lbl, val, hi], rIdx) => {
      const rTop = qrY + rIdx * (qrH / 4);
      if (rIdx > 0) {
        ctx.fillStyle = bw ? '#000000' : '#e2e8f0';
        ctx.fillRect(divX + 16, rTop, boxW - 276, 2);
      }
      const ry = rTop + 39;
      ctx.fillStyle = '#475569';
      ctx.font = '600 20px "Be Vietnam Pro", sans-serif';
      ctx.fillText(lbl, divX + 22, ry);
      ctx.fillStyle = hi ? pal.accent : '#0f172a';
      ctx.font = hi ? '700 26px "Be Vietnam Pro", sans-serif' : '600 21px "Be Vietnam Pro", sans-serif';
      ctx.fillText(String(val), divX + 188, ry, boxX + boxW - (divX + 188) - 18);
    });
    ctx.restore();

    roundBox(ctx, boxX, qrY, boxW, qrH, 18);
    ctx.strokeStyle = bw ? '#000000' : pal.accent;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    if (spec.qrPayload.qrString) {
      drawRealQrOnCanvas(ctx, boxX + 22, qrY + 22, 200, spec.qrPayload.qrString);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(boxX + 22, qrY + 22, 200, 200);
      ctx.strokeStyle = '#94a3b8';
      ctx.strokeRect(boxX + 22, qrY + 22, 200, 200);
      ctx.fillStyle = '#475569';
      ctx.font = '600 17px "Be Vietnam Pro", sans-serif';
      ctx.fillText('Chưa cài STK', boxX + 64, qrY + 126);
    }
  }

  ctx.fillStyle = bw ? '#000000' : '#dbe5f1';
  ctx.fillRect(boxX, footerY, boxW, 2);

  const brand = 'Sổ Cô Giáo • edu.minhtilab.com';
  ctx.font = '600 17px "Be Vietnam Pro", sans-serif';
  const brandW = bw ? 0 : Math.ceil(ctx.measureText(brand).width);
  if (!bw) {
    ctx.fillStyle = '#64748b';
    ctx.fillText(brand, boxX + boxW - brandW - 2, footerY + 38);
  }
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 21px "Be Vietnam Pro", sans-serif';
  ctx.fillText(spec.footerSign || '', boxX + 2, footerY + 38, bw ? boxW - 8 : boxW - brandW - 44);
}
