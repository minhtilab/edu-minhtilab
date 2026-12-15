// Painterly Kawaii Chibi Scene Compositor v6.3: Hand-Painted Watercolor Atlases, Soft Scalloped Wooden Board & Pastel Name Pill
import { roundBox } from './card-primitives.js';
import { getChibiSheetsSync, getChibiTheme } from './chibi-assets.js';

export function shortTeacherBookLabel(rawName = '') {
  const clean = String(rawName || 'Cô Giáo').trim().replace(/\s+/g, ' ');
  const prefixMatch = clean.match(/^(Cô|Thầy)\s+/i);
  const words = clean.split(' ');
  if (words.length <= 2) return clean;
  return `${prefixMatch ? prefixMatch[1] : 'Cô'} ${words[words.length - 1] || 'Giáo'}`;
}

function drawSoftCloud(ctx, cx, cy, s = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.arc(36, -10, 46, 0, Math.PI * 2);
  ctx.arc(76, 0, 36, 0, Math.PI * 2); ctx.arc(38, 12, 36, 0, Math.PI * 2);
  ctx.fill(); ctx.restore();
}

function traceScallopedPlankPath(ctx, wx, wy, ww, wh) {
  const xL = wx + 22, xR = wx + ww - 22;
  const y1 = wy + wh * 0.31, y2 = wy + wh * 0.69, yB = wy + wh;
  ctx.beginPath();
  ctx.moveTo(xL + 24, wy + 3);
  ctx.quadraticCurveTo(wx + ww / 2, wy - 7, xR - 24, wy + 3);
  ctx.quadraticCurveTo(xR + 16, wy + 6, xR + 8, y1);
  ctx.quadraticCurveTo(wx + ww + 12, wy + wh / 2, xR + 10, y2);
  ctx.quadraticCurveTo(xR + 16, yB - 4, xR - 24, yB - 2);
  ctx.quadraticCurveTo(wx + ww / 2, yB + 5, xL + 24, yB - 2);
  ctx.quadraticCurveTo(xL - 16, yB - 4, xL - 10, y2);
  ctx.quadraticCurveTo(wx - 14, wy + wh / 2, xL - 8, y1);
  ctx.quadraticCurveTo(xL - 14, wy + 6, xL + 24, wy + 3);
  ctx.closePath();
}

function drawScallopedWoodenBoard(ctx, wx, wy, ww, wh) {
  ctx.save();
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [
    [wx - 10, wy + 36, wx - 46, wy + 6], [wx - 18, wy + 70, wx - 56, wy + 56],
    [wx + ww + 10, wy + 36, wx + ww + 46, wy + 6], [wx + ww + 18, wy + 70, wx + ww + 56, wy + 56],
  ]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.restore();

  for (const px of [wx + 132, wx + ww - 132]) {
    roundBox(ctx, px - 14, wy - 17, 28, 30, 10);
    ctx.fillStyle = '#cf7924'; ctx.fill(); ctx.strokeStyle = '#8c4f19'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(px, wy - 5, 4.5, 0, Math.PI * 2); ctx.fillStyle = '#fef3c7'; ctx.fill();
  }

  const woodG = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  woodG.addColorStop(0, '#fbe2a2'); woodG.addColorStop(0.52, '#f3be6b'); woodG.addColorStop(1, '#e5a349');

  ctx.save();
  ctx.shadowColor = 'rgba(120, 63, 18, 0.16)'; ctx.shadowOffsetY = 6; ctx.shadowBlur = 10;
  traceScallopedPlankPath(ctx, wx, wy, ww, wh);
  ctx.fillStyle = woodG; ctx.fill();
  ctx.restore();

  traceScallopedPlankPath(ctx, wx, wy, ww, wh);
  ctx.strokeStyle = '#a36327'; ctx.lineWidth = 4; ctx.stroke();

  ctx.save();
  traceScallopedPlankPath(ctx, wx, wy, ww, wh); ctx.clip();
  ctx.strokeStyle = 'rgba(161, 90, 28, 0.22)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (const gy of [wy + wh * 0.33, wy + wh * 0.68]) {
    ctx.beginPath(); ctx.moveTo(wx, gy); ctx.quadraticCurveTo(wx + ww / 2, gy + 6, wx + ww, gy); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 252, 238, 0.58)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(wx + 54, wy + 12); ctx.quadraticCurveTo(wx + ww / 2, wy + 5, wx + ww - 54, wy + 12); ctx.stroke();
  ctx.restore();
}

function drawTeacherNamePill(ctx, cx, cy, label, theme) {
  ctx.save();
  ctx.font = '800 30px "Baloo 2", "Be Vietnam Pro", sans-serif';
  const pw = Math.max(168, Math.min(246, Math.round(ctx.measureText(`♥ ${label}`).width + 44))), ph = 52;
  const x = Math.round(cx - pw / 2), y = Math.round(cy - ph / 2);
  ctx.shadowColor = 'rgba(90, 53, 29, 0.14)'; ctx.shadowOffsetY = 4; ctx.shadowBlur = 7;
  roundBox(ctx, x, y, pw, ph, 26);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = theme.ribbonBd; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.signFill;
  ctx.fillText(`♥ ${label}`, cx, cy + 2, pw - 22);
  ctx.restore();
}

function drawBrushOpenHeart(ctx, cx, cy, s = 1, color = '#ec2677') {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.strokeStyle = color; ctx.lineWidth = 5.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 17);
  ctx.bezierCurveTo(-22, 3, -25, -15, -12, -20);
  ctx.bezierCurveTo(-4, -23, 0, -14, 0, -9);
  ctx.bezierCurveTo(0, -14, 4, -23, 12, -20);
  ctx.bezierCurveTo(25, -15, 22, 3, 0, 17);
  ctx.stroke(); ctx.restore();
}

export function drawKawaiiTopScene(ctx, W, opts = {}) {
  const theme = getChibiTheme(opts.themeId);
  const signText = opts.signText || 'Dặn dò', ribbonText = opts.ribbonText || '';
  const bookLabel = shortTeacherBookLabel(opts.teacherName || 'Cô Giáo');
  const signFill = opts.signFill || theme.signFill, cardBg = opts.cardBg || theme.cardBg;
  const mascotY = Number.isFinite(opts.mascotOffsetY) ? opts.mascotOffsetY : 6;
  const { themesImg } = getChibiSheetsSync();

  const sky = ctx.createLinearGradient(0, 0, 0, 410);
  sky.addColorStop(0, theme.skyTop); sky.addColorStop(0.66, theme.skyMid); sky.addColorStop(1, cardBg);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 410);

  drawSoftCloud(ctx, Math.round(W * 0.27), 86, 0.95);
  drawSoftCloud(ctx, Math.round(W * 0.69), 64, 0.80);

  if (themesImg) {
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const tw = (themesImg.naturalWidth || themesImg.width || 1440) / 4, ts = (themesImg.naturalHeight || themesImg.height || 920) / 920;
    ctx.drawImage(themesImg, theme.col * tw, 340 * ts, tw, 340 * ts, W - 366, 6, 360, 340);
    ctx.restore();
  }

  const centerX = Math.round(W * 0.545);
  const fontSize = signText.length > 11 ? 72 : signText.length > 7 ? 88 : 106;
  ctx.font = `800 ${fontSize}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  const ww = Math.max(556, Math.min(736, Math.round(ctx.measureText(signText).width + 144)));
  const wh = 174, wx = Math.round(centerX - ww / 2), wy = 22;
  drawScallopedWoodenBoard(ctx, wx, wy, ww, wh);

  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `800 ${fontSize}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.shadowColor = 'rgba(90, 53, 29, 0.22)'; ctx.shadowOffsetY = 6; ctx.shadowBlur = 8;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 23;
  ctx.strokeText(signText, wx + ww / 2, wy + wh / 2 + 4, ww - 52);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = signFill;
  ctx.fillText(signText, wx + ww / 2, wy + wh / 2 + 4, ww - 52);
  ctx.restore();

  ctx.font = '800 45px "Baloo 2", "Be Vietnam Pro", sans-serif';
  const rw = Math.max(720, Math.min(W - 430, Math.round(ctx.measureText(ribbonText).width + 92)));
  const rh = 92, rx0 = Math.round(centerX - rw / 2), ry0 = 198;
  roundBox(ctx, rx0, ry0, rw, rh, 44);
  ctx.fillStyle = theme.ribbonBg; ctx.fill(); ctx.strokeStyle = theme.ribbonBd; ctx.lineWidth = 4.2; ctx.stroke();
  ctx.save(); ctx.setLineDash([12, 9]);
  roundBox(ctx, rx0 + 10, ry0 + 10, rw - 20, rh - 20, 36);
  ctx.strokeStyle = theme.ribbonSt; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#122359'; ctx.font = '800 45px "Baloo 2", "Be Vietnam Pro", sans-serif';
  ctx.fillText(ribbonText, rx0 + rw / 2, ry0 + rh / 2 + 3, rw - 48); ctx.restore();

  if (themesImg) {
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const tw2 = (themesImg.naturalWidth || themesImg.width || 1440) / 4, ts2 = (themesImg.naturalHeight || themesImg.height || 920) / 920;
    ctx.drawImage(themesImg, theme.col * tw2, 0, tw2, 340 * ts2, 6, mascotY - 12, 372, 351);
    ctx.restore();
  }
  drawTeacherNamePill(ctx, 192, mascotY + 314, bookLabel, theme);
}

export function drawKawaiiMeadowFooter(ctx, W, H, wishText = 'Chúc các con học tốt!', themeId = 'pink_aodai') {
  const theme = getChibiTheme(themeId), { themesImg } = getChibiSheetsSync(), fy = H - 144;

  ctx.fillStyle = theme.meadowBack;
  ctx.beginPath(); ctx.moveTo(0, fy - 20);
  ctx.quadraticCurveTo(W * 0.25, fy + 24, W * 0.52, fy + 8);
  ctx.quadraticCurveTo(W * 0.80, fy - 8, W, fy - 22);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

  ctx.fillStyle = theme.meadowFront;
  ctx.beginPath(); ctx.moveTo(0, fy + 8);
  ctx.quadraticCurveTo(W * 0.28, fy - 10, W * 0.56, fy + 22);
  ctx.quadraticCurveTo(W * 0.82, fy + 40, W, fy + 4);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

  if (themesImg) {
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const tw3 = (themesImg.naturalWidth || themesImg.width || 1440) / 4, ts3 = (themesImg.naturalHeight || themesImg.height || 920) / 920;
    ctx.drawImage(themesImg, theme.col * tw3, 680 * ts3, tw3, 240 * ts3, 12, H - 206, 306, 204);
    ctx.restore();
  }

  for (const [dx, dy, r] of [[W - 184, fy + 48, 13], [W - 92, fy + 38, 16]]) {
    ctx.strokeStyle = '#3f7d1b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(dx, dy + 10); ctx.lineTo(dx, H); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath(); ctx.arc(dx + Math.cos(a) * r, dy + Math.sin(a) * r, r * 0.68, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(dx, dy, r * 0.55, 0, Math.PI * 2); ctx.fill();
  }

  ctx.font = '700 46px "Mali", "Baloo 2", sans-serif';
  const rw = Math.max(760, Math.min(1040, Math.round(ctx.measureText(wishText).width + 188)));
  const rx = Math.round((W - rw) / 2 + 32), ry = fy + 18, rh = 96;
  roundBox(ctx, rx, ry, rw, rh, 48);
  ctx.fillStyle = theme.ribbonBg; ctx.fill(); ctx.strokeStyle = theme.ribbonBd; ctx.lineWidth = 4.2; ctx.stroke();
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#122359'; ctx.font = '700 46px "Mali", "Baloo 2", sans-serif';
  ctx.fillText(wishText, rx + rw / 2 - 34, ry + rh / 2 + 3, rw - 134);
  ctx.restore();
  drawBrushOpenHeart(ctx, rx + rw - 58, ry + rh / 2 + 3, 0.96, '#ec2677');
}
