// Hand-Crafted Kawaii Chibi Scene Primitives: Sky, Rainbow, Smiling Sun, Áo Dài Teacher, Wooden Sign & Meadow
import { roundBox } from './card-primitives.js';

const CHIBI_INK = '#5a351d';

export function shortTeacherBookLabel(rawName = '') {
  const clean = String(rawName || 'Cô Giáo').trim().replace(/\s+/g, ' ');
  const prefixMatch = clean.match(/^(Cô|Thầy)\s+/i);
  const words = clean.split(' ');
  if (words.length <= 2) return clean;
  return `${prefixMatch ? prefixMatch[1] : 'Cô'} ${words[words.length - 1] || 'Giáo'}`;
}

function drawCloud(ctx, cx, cy, s = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.arc(32, -8, 40, 0, Math.PI * 2);
  ctx.arc(68, 0, 32, 0, Math.PI * 2); ctx.arc(34, 10, 34, 0, Math.PI * 2);
  ctx.fill(); ctx.restore();
}

export function drawKawaiiTopScene(ctx, W, { signText = 'Dặn dò', ribbonText = '', teacherName = 'Cô Hương', signFill = '#ee2a7b' } = {}) {
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#bce3ff'); sky.addColorStop(0.68, '#eaf6ff'); sky.addColorStop(1, '#fffdf7');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 330);

  drawCloud(ctx, 290, 92, 0.85);
  drawCloud(ctx, 815, 75, 0.75);

  const rx = 1005, ry = 276;
  for (const [r, col] of [[126, '#ff758f'], [108, '#ffd166'], [90, '#72ddf7'], [72, '#95d5b2']]) {
    ctx.beginPath(); ctx.arc(rx, ry, r, Math.PI, 0);
    ctx.strokeStyle = col; ctx.lineWidth = 17; ctx.stroke();
  }
  drawCloud(ctx, 975, 264, 1.05);

  // Cute Smiling Sun
  const sx = 965, sy = 94;
  ctx.fillStyle = '#ffd43b'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.8;
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    ctx.beginPath(); ctx.ellipse(sx + Math.cos(a) * 67, sy + Math.sin(a) * 67, 11, 6, a, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(sx, sy, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe066'; ctx.fill(); ctx.strokeStyle = CHIBI_INK; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.fillStyle = '#ff8fa3';
  ctx.beginPath(); ctx.ellipse(sx - 23, sy + 7, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(sx + 23, sy + 7, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = CHIBI_INK;
  ctx.beginPath(); ctx.arc(sx - 15, sy - 4, 4.5, 0, Math.PI * 2); ctx.arc(sx + 15, sy - 4, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(sx, sy + 4, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 3.2; ctx.stroke();

  // Hanging Wooden Signboard
  const wx = 344, wy = 26, ww = 492, wh = 154;
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[322, 42, 294, 22], [312, 68, 282, 62], [858, 42, 886, 22], [868, 68, 898, 62]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  for (const px of [wx + 95, wx + ww - 95]) {
    ctx.fillStyle = '#b45309'; roundBox(ctx, px - 10, wy - 18, 20, 28, 6);
    ctx.fill(); ctx.strokeStyle = CHIBI_INK; ctx.lineWidth = 3; ctx.stroke();
  }
  roundBox(ctx, wx, wy, ww, wh, 38);
  const woodG = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  woodG.addColorStop(0, '#f7c982'); woodG.addColorStop(1, '#dfa04e');
  ctx.fillStyle = woodG; ctx.fill(); ctx.strokeStyle = CHIBI_INK; ctx.lineWidth = 4; ctx.stroke();
  roundBox(ctx, wx + 10, wy + 10, ww - 20, wh - 20, 30);
  ctx.strokeStyle = 'rgba(146, 64, 14, 0.25)'; ctx.lineWidth = 2.5; ctx.stroke();

  // 3D Sticker Bubble Title
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const fontSize = signText.length > 11 ? 54 : signText.length > 7 ? 66 : 82;
  ctx.font = `800 ${fontSize}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.shadowColor = 'rgba(90, 53, 29, 0.24)'; ctx.shadowOffsetY = 5; ctx.shadowBlur = 6;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 17;
  ctx.strokeText(signText, wx + ww / 2, wy + wh / 2 + 3, ww - 44);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = signFill;
  ctx.fillText(signText, wx + ww / 2, wy + wh / 2 + 3, ww - 44);
  ctx.restore();

  // Stitched Pink Date Ribbon
  const rx0 = 320, ry0 = 190, rw = 648, rh = 80;
  roundBox(ctx, rx0, ry0, rw, rh, 36);
  ctx.fillStyle = '#ffe5ec'; ctx.fill(); ctx.strokeStyle = '#f48fb1'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.save(); ctx.setLineDash([9, 7]);
  roundBox(ctx, rx0 + 8, ry0 + 8, rw - 16, rh - 16, 29);
  ctx.strokeStyle = '#ec407a'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#122359'; ctx.font = '800 37px "Baloo 2", "Be Vietnam Pro", sans-serif';
  ctx.fillText(ribbonText, rx0 + rw / 2, ry0 + rh / 2 + 2, rw - 40); ctx.restore();

  drawChibiTeacher(ctx, 164, 162, shortTeacherBookLabel(teacherName));
}

function drawChibiTeacher(ctx, cx, cy, bookLabel) {
  ctx.save();
  ctx.fillStyle = '#6b3e26'; ctx.strokeStyle = CHIBI_INK; ctx.lineWidth = 3.8;
  ctx.beginPath(); ctx.ellipse(cx - 12, cy + 16, 98, 108, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Pink Áo Dài torso + waving arm
  ctx.fillStyle = '#ff9ebb';
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy + 138); ctx.quadraticCurveTo(cx - 52, cy + 60, cx, cy + 58);
  ctx.quadraticCurveTo(cx + 52, cy + 60, cx + 58, cy + 138);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#ffe5d4'; roundBox(ctx, cx - 12, cy + 44, 24, 18, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff759f'; roundBox(ctx, cx - 22, cy + 54, 44, 15, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe3d0'; ctx.beginPath(); ctx.ellipse(cx + 106, cy + 54, 20, 14, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff9ebb';
  ctx.beginPath(); ctx.moveTo(cx + 42, cy + 76); ctx.lineTo(cx + 90, cy + 50);
  ctx.lineTo(cx + 102, cy + 72); ctx.lineTo(cx + 50, cy + 104); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Chibi Face & Hair + Blossom Hairpin
  ctx.fillStyle = '#ffe5d4';
  ctx.beginPath(); ctx.arc(cx - 76, cy - 4, 14, 0, Math.PI * 2); ctx.arc(cx + 74, cy - 4, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy - 8, 78, 70, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a492d';
  ctx.beginPath(); ctx.arc(cx, cy - 16, 80, Math.PI * 0.96, Math.PI * 2.04);
  ctx.quadraticCurveTo(cx + 28, cy - 30, cx + 4, cy - 48);
  ctx.quadraticCurveTo(cx - 32, cy - 18, cx - 78, cy - 16); ctx.closePath(); ctx.fill(); ctx.stroke();

  const fx = cx - 62, fy = cy - 44;
  ctx.fillStyle = '#ffb3c6';
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 12, fy + Math.sin(a) * 12, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(fx, fy, 7, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = CHIBI_INK; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(cx - 28, cy - 14, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 28, cy - 14, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.fillStyle = '#ff9ebb';
  ctx.beginPath(); ctx.ellipse(cx - 44, cy + 12, 13, 8, 0, 0, Math.PI * 2); ctx.ellipse(cx + 44, cy + 12, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
  for (const ex of [cx - 28, cx + 28]) {
    ctx.fillStyle = '#2b170e'; ctx.beginPath(); ctx.ellipse(ex, cy - 2, 10.5, 12.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex - 3.5, cy - 6, 4.2, 0, Math.PI * 2); ctx.arc(ex + 3, cy + 3, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#9b2226'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy + 15, 15, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff758f'; ctx.beginPath(); ctx.arc(cx, cy + 21, 9, Math.PI, 0); ctx.fill();

  // Named Blue Book + Left Peach Hand
  ctx.save(); ctx.translate(cx + 2, cy + 108); ctx.rotate(0.07);
  roundBox(ctx, -48, -34, 96, 74, 9); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  roundBox(ctx, -48, -28, 92, 70, 8); ctx.fillStyle = '#2596eb'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = '800 23px "Baloo 2", "Be Vietnam Pro", sans-serif';
  ctx.fillText(bookLabel, -1, 4, 80);
  ctx.fillStyle = '#ff85a1'; ctx.font = '700 18px "Baloo 2", sans-serif'; ctx.fillText('♥', -1, 25);
  ctx.fillStyle = '#ffe3d0'; ctx.beginPath(); ctx.arc(-48, 8, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore(); ctx.restore();
}

export function drawKawaiiMeadowFooter(ctx, W, H, wishText = 'Chúc các con học tốt!') {
  const fy = H - 118;
  ctx.fillStyle = '#8ad853';
  ctx.beginPath(); ctx.moveTo(0, fy + 24);
  ctx.quadraticCurveTo(240, fy - 12, 540, fy + 20); ctx.quadraticCurveTo(840, fy + 42, W, fy + 10);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

  for (const [bx, by, col] of [[34, fy + 42, '#fb923c'], [40, fy + 14, '#38bdf8']]) {
    roundBox(ctx, bx, by, 132, 30, 8); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = CHIBI_INK; ctx.lineWidth = 3.2; ctx.stroke();
    roundBox(ctx, bx + 12, by + 6, 114, 18, 5); ctx.fillStyle = '#fffbeb'; ctx.fill();
  }
  for (const [dx, dy] of [[218, fy + 38], [905, fy + 42], [978, fy + 60]]) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath(); ctx.arc(dx + Math.cos(a) * 10, dy + Math.sin(a) * 10, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(dx, dy, 6, 0, Math.PI * 2); ctx.fill();
  }

  const rw = 590, rx = (W - rw) / 2, ry = fy + 18, rh = 76;
  roundBox(ctx, rx, ry, rw, rh, 38); ctx.fillStyle = '#ffe5ec'; ctx.fill();
  ctx.strokeStyle = '#f48fb1'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#122359'; ctx.font = '700 38px "Mali", "Baloo 2", sans-serif';
  ctx.fillText(wishText, W / 2 - 22, ry + rh / 2 + 2, rw - 86);
  ctx.fillStyle = '#ec2677'; ctx.font = '800 38px "Baloo 2", sans-serif';
  ctx.fillText('♥', rx + rw - 48, ry + rh / 2 + 2); ctx.restore();
}
