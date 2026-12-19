// Student Work Photo Showcase Frame Renderer v7.4.0 ("Góc Tự Hào Của Con" Polaroid Panel for 1440px Kawaii & 1080px B&W)
import { roundBox } from './card-primitives.js';

export function hasValidPhotoInset(photoInset) {
  const im = photoInset && typeof photoInset === 'object' ? photoInset.img : null;
  return Boolean(im && Number(im.naturalWidth || im.width || 0) > 0);
}

function computeContainRect(boxX, boxY, boxW, boxH, srcW, srcH) {
  const w = Math.max(1, Number(srcW) || 4);
  const h = Math.max(1, Number(srcH) || 3);
  const scale = Math.min(boxW / w, boxH / h);
  const dw = Math.max(1, Math.round(w * scale));
  const dh = Math.max(1, Math.round(h * scale));
  return {
    dx: Math.round(boxX + (boxW - dw) / 2),
    dy: Math.round(boxY + (boxH - dh) / 2),
    dw,
    dh,
  };
}

export function drawKawaiiPhotoPanel(ctx, x, y, w, h, photoInset, theme) {
  if (!hasValidPhotoInset(photoInset)) return;
  const rowStyle = theme?.rows?.[0] || { bgTop: '#fff5f8', bgBot: '#ffe4ef', border: '#f472b6', stitch: '#f9a8d4' };
  const panelG = ctx.createLinearGradient(0, y, 0, y + h);
  panelG.addColorStop(0, '#fffdf9');
  panelG.addColorStop(1, rowStyle.bgBot || '#fff1f5');

  ctx.save();
  ctx.shadowColor = 'rgba(90, 53, 29, 0.11)';
  ctx.shadowOffsetY = 6;
  ctx.shadowBlur = 12;
  roundBox(ctx, x, y, w, h, 42);
  ctx.fillStyle = panelG;
  ctx.fill();
  ctx.restore();

  roundBox(ctx, x, y, w, h, 42);
  ctx.strokeStyle = theme?.ribbonBd || rowStyle.border || '#f472b6';
  ctx.lineWidth = 4.2;
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([11, 9]);
  roundBox(ctx, x + 10, y + 10, w - 20, h - 20, 34);
  ctx.strokeStyle = rowStyle.stitch || '#f9a8d4';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();

  const hdrX = x + 26, hdrY = y + 20, hdrW = w - 52, hdrH = 52;
  roundBox(ctx, hdrX, hdrY, hdrW, hdrH, 26);
  ctx.fillStyle = theme?.ribbonBg || '#fff1f2';
  ctx.fill();
  ctx.strokeStyle = theme?.ribbonBd || '#f43f5e';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#be185d';
  ctx.font = '800 26px "Baloo 2", "Be Vietnam Pro", sans-serif';
  ctx.fillText('★ GÓC TỰ HÀO CỦA CON', hdrX + hdrW / 2, hdrY + hdrH / 2 + 1, hdrW - 24);
  ctx.restore();

  const matX = x + 22, matY = hdrY + hdrH + 16, captionH = 58;
  const matW = w - 44, matH = Math.max(180, h - (matY - y) - captionH - 16);
  roundBox(ctx, matX, matY, matW, matH, 22);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  const srcW = photoInset.width || photoInset.img?.naturalWidth || photoInset.img?.width || 4;
  const srcH = photoInset.height || photoInset.img?.naturalHeight || photoInset.img?.height || 3;
  const fit = computeContainRect(matX + 10, matY + 10, matW - 20, matH - 20, srcW, srcH);

  if (photoInset.img && typeof ctx.drawImage === 'function') {
    ctx.save();
    roundBox(ctx, fit.dx, fit.dy, fit.dw, fit.dh, 14);
    if (typeof ctx.clip === 'function') ctx.clip();
    ctx.drawImage(photoInset.img, fit.dx, fit.dy, fit.dw, fit.dh);
    ctx.restore();
    roundBox(ctx, fit.dx, fit.dy, fit.dw, fit.dh, 14);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  ctx.save();
  roundBox(ctx, x + w / 2 - 58, matY - 8, 116, 18, 6);
  ctx.fillStyle = 'rgba(253, 224, 71, 0.78)';
  ctx.fill();
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  const cap = String(photoInset.caption || 'Ảnh bài vở sạch đẹp thực tế tại lớp').trim().slice(0, 58);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#122359';
  ctx.font = '700 24px "Baloo 2", "Be Vietnam Pro", sans-serif';
  ctx.fillText(cap, x + w / 2, matY + matH + captionH / 2 + 2, w - 36);
  ctx.restore();
}

export function drawMonochromePhotoPanel(ctx, x, y, w, h, photoInset) {
  if (!hasValidPhotoInset(photoInset)) return;
  roundBox(ctx, x, y, w, h, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.fillStyle = '#000000';
  ctx.font = '700 20px "Be Vietnam Pro", sans-serif';
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillText('★ GÓC BÀI LÀM CỦA CON', x + w / 2, y + 34, w - 24);
  ctx.fillRect(x + 14, y + 48, w - 28, 1.8);

  const matX = x + 14, matY = y + 60, capH = 44;
  const matW = w - 28, matH = Math.max(150, h - 60 - capH - 10);
  const srcW = photoInset.width || photoInset.img?.naturalWidth || photoInset.img?.width || 4;
  const srcH = photoInset.height || photoInset.img?.naturalHeight || photoInset.img?.height || 3;
  const fit = computeContainRect(matX + 4, matY + 4, matW - 8, matH - 8, srcW, srcH);

  if (photoInset.img && typeof ctx.drawImage === 'function') {
    ctx.drawImage(photoInset.img, fit.dx, fit.dy, fit.dw, fit.dh);
  }
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(fit.dx, fit.dy, fit.dw, fit.dh);

  const cap = String(photoInset.caption || 'Ảnh bài vở thực tế tại lớp').trim().slice(0, 52);
  ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
  ctx.fillText(cap, x + w / 2, matY + matH + 26, w - 24);
  ctx.restore();
}
