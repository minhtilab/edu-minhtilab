// Cel-Shaded Vector Subject Notebooks, Textbooks, Writing Pads, Clipboards & Pencils (Infinite-DPI 1440px Crispness)
import { roundBox } from './card-primitives.js';

const INK = '#1e293b';

export function drawComicSparkles(ctx, x, y, color = '#fbbf24', scale = 1, flipX = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flipX ? -scale : scale, scale);
  ctx.strokeStyle = color; ctx.lineWidth = 7.2; ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[0, -16, 22, -28], [3, 0, 27, 0], [0, 16, 22, 28]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.restore();
}

function drawChunkyPencil(ctx, x, y, angle = 0.46, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  roundBox(ctx, -13, -58, 26, 22, 9); ctx.fillStyle = '#fb7185'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-13, 30); ctx.lineTo(0, 56); ctx.lineTo(13, 30); ctx.closePath();
  ctx.fillStyle = '#fde68a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-5.5, 45); ctx.lineTo(0, 56); ctx.lineTo(5.5, 45); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
  ctx.fillStyle = '#facc15'; ctx.fillRect(-13, -38, 16, 68); ctx.fillStyle = '#eab308'; ctx.fillRect(3, -38, 10, 68);
  ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.strokeRect(-13, -38, 26, 68);
  ctx.beginPath(); ctx.moveTo(2, -38); ctx.lineTo(2, 30); ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-13, -44, 26, 11); ctx.lineWidth = 3.4; ctx.strokeRect(-13, -44, 26, 11);
  ctx.restore();
}

function drawChunkyBluePen(ctx, x, y, angle = 0.44, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.beginPath(); ctx.moveTo(-11, 30); ctx.lineTo(0, 56); ctx.lineTo(11, 30); ctx.closePath();
  ctx.fillStyle = '#fde047'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4.5, 45); ctx.lineTo(0, 56); ctx.lineTo(4.5, 45); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
  roundBox(ctx, -12, -56, 24, 88, 10); ctx.fillStyle = '#2563eb'; ctx.fill();
  ctx.fillStyle = '#60a5fa'; ctx.fillRect(-7, -48, 5, 72);
  roundBox(ctx, -12, -56, 24, 88, 10); ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(12, -16); ctx.lineWidth = 3.2; ctx.stroke();
  roundBox(ctx, 11, -46, 6, 30, 3); ctx.fillStyle = '#93c5fd'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.8; ctx.stroke();
  ctx.restore();
}

export function drawSmallHeart(ctx, cx, cy, r = 16, fill = '#ec4899', stroke = '#9d174d') {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(r / 18, r / 18);
  ctx.beginPath(); ctx.moveTo(0, 15);
  ctx.bezierCurveTo(-20, 3, -22, -14, -10, -18); ctx.bezierCurveTo(-3, -20, 0, -12, 0, -7);
  ctx.bezierCurveTo(0, -12, 3, -20, 10, -18); ctx.bezierCurveTo(22, -14, 20, 3, 0, 15);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.restore();
}

function drawCursiveAa(ctx) {
  ctx.save();
  ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-38, 22);
  ctx.bezierCurveTo(-30, 27, -23, 14, -14, -15);
  ctx.bezierCurveTo(-9, -29, -4, -28, -3, -12);
  ctx.lineTo(1, 22);
  ctx.moveTo(-25, 4); ctx.quadraticCurveTo(-10, -1, 5, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(22, 10, 10.5, 12.5, 0.14, 0, Math.PI * 2);
  ctx.moveTo(32.5, -1); ctx.lineTo(31.5, 19); ctx.quadraticCurveTo(32.5, 25, 41, 17);
  ctx.stroke();
  ctx.restore();
}

function drawOpenSpreadBase(ctx, w, h, coverHex = '#3b82f6', spineDrop = 8) {
  roundBox(ctx, -w / 2 - 7, -h / 2 - 5, w + 14, h + 13, 12);
  ctx.fillStyle = coverHex; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2);
  ctx.quadraticCurveTo(-w / 4, -h / 2 - 4, 0, -h / 2 + spineDrop); ctx.quadraticCurveTo(w / 4, -h / 2 - 4, w / 2, -h / 2);
  ctx.lineTo(w / 2, h / 2 - 2);
  ctx.quadraticCurveTo(w / 4, h / 2 - 6, 0, h / 2 + spineDrop - 2); ctx.quadraticCurveTo(-w / 4, h / 2 - 6, -w / 2, h / 2 - 2);
  ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.stroke();
}

function drawStandingCover(ctx, coverHex, spineHex) {
  roundBox(ctx, -64, -76, 134, 154, 13); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  roundBox(ctx, -70, -81, 130, 150, 13); ctx.fillStyle = coverHex; ctx.fill(); ctx.shadowColor = 'transparent';
  roundBox(ctx, -70, -81, 20, 150, 10); ctx.fillStyle = spineHex; ctx.fill(); ctx.fillRect(-58, -81, 8, 150);
  roundBox(ctx, -70, -81, 130, 150, 13); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50, -81); ctx.lineTo(-50, 69); ctx.lineWidth = 3; ctx.stroke();
}

export function drawVectorBookSticker(ctx, cx, cy, kind, size = 240) {
  const s = size / 240;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(30, 41, 59, 0.13)'; ctx.shadowOffsetY = 4; ctx.shadowBlur = 4;

  if (kind === 'math') {
    ctx.save(); ctx.translate(-22, 2); ctx.rotate(-0.07);
    drawOpenSpreadBase(ctx, 146, 124, '#3b82f6', 6); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#dbeafe'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(0, 62); ctx.stroke();
    for (const ry of [-12, 16, 42]) { ctx.beginPath(); ctx.moveTo(-62, ry); ctx.lineTo(62, ry); ctx.stroke(); }
    ctx.fillStyle = '#1e3a8a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 32px "Baloo 2", "Be Vietnam Pro", sans-serif'; ctx.fillText('Toán', 0, -28);
    ctx.fillStyle = '#1d4ed8'; ctx.font = '800 33px "Baloo 2", "Be Vietnam Pro", sans-serif'; ctx.fillText('2 + 3 = ?', 0, 19);
    ctx.restore(); ctx.shadowColor = 'transparent';
    drawChunkyPencil(ctx, 64, 14, 0.48, 0.96); drawComicSparkles(ctx, 88, 2, '#fbbf24', 0.95);
    ctx.restore(); return true;
  }
  if (kind === 'viet') {
    ctx.save(); ctx.translate(-12, 2); ctx.rotate(0.10);
    drawStandingCover(ctx, '#fed7aa', '#f97316');
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 22px "Baloo 2", "Be Vietnam Pro", sans-serif'; ctx.fillText('Tiếng Việt', 5, -46);
    ctx.fillStyle = '#78350f'; ctx.strokeStyle = INK; ctx.lineWidth = 3; roundBox(ctx, -3, 16, 16, 38, 4); ctx.fill(); ctx.stroke();
    const lobes = [[5, 2, 23], [-15, 10, 17], [23, 10, 17], [-7, -12, 16], [16, -12, 16]];
    ctx.fillStyle = INK;
    for (const [ax, ay, ar] of lobes) { ctx.beginPath(); ctx.arc(ax, ay, ar + 3.2, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#65a30d';
    for (const [ax, ay, ar] of lobes) { ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#a3e635'; ctx.beginPath(); ctx.arc(-4, -10, 8, 0, Math.PI * 2); ctx.arc(13, -6, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); ctx.shadowColor = 'transparent'; drawComicSparkles(ctx, 74, -4, '#fbbf24', 0.95);
    ctx.restore(); return true;
  }
  if (kind === 'writing') {
    ctx.save(); ctx.translate(-22, 4); ctx.rotate(-0.08);
    roundBox(ctx, -78, -64, 152, 128, 12); ctx.fillStyle = '#93c5fd'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.8; ctx.stroke();
    ctx.shadowColor = 'transparent'; roundBox(ctx, -72, -58, 140, 116, 8); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#bfdbfe'; ctx.lineWidth = 2;
    for (const ly of [-28, -2, 23, 45]) { ctx.beginPath(); ctx.moveTo(-66, ly); ctx.lineTo(62, ly); ctx.stroke(); }
    ctx.strokeStyle = '#fda4af'; ctx.beginPath(); ctx.moveTo(-48, -54); ctx.lineTo(-48, 54); ctx.stroke();
    drawCursiveAa(ctx);
    ctx.restore(); ctx.shadowColor = 'transparent';
    drawChunkyBluePen(ctx, 64, 10, 0.44, 0.96); drawComicSparkles(ctx, 88, 2, '#65a30d', 0.95);
    ctx.restore(); return true;
  }
  if (kind === 'notebook_heart' || kind === 'prep_book') {
    ctx.save(); ctx.translate(-10, kind === 'prep_book' ? 14 : 4); ctx.rotate(kind === 'prep_book' ? 0 : 0.05);
    drawOpenSpreadBase(ctx, 164, 124, kind === 'prep_book' ? '#d97706' : '#475569', 9); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -53); ctx.lineTo(0, 60); ctx.stroke();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.2;
    for (const ly of [-30, -10, 10, 30]) { ctx.beginPath(); ctx.moveTo(-68, ly); ctx.lineTo(-14, ly); ctx.moveTo(14, ly); ctx.lineTo(68, ly); ctx.stroke(); }
    if (kind === 'notebook_heart') drawSmallHeart(ctx, 41, 4, 21, '#ec4899', '#9d174d');
    ctx.restore(); ctx.shadowColor = 'transparent';
    if (kind === 'prep_book') {
      ctx.save(); ctx.translate(-10, -52); ctx.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 === 0 ? 34 : 16, a = -Math.PI / 2 + (i * Math.PI) / 5; if (!i) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.8; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    }
    drawComicSparkles(ctx, 84, -4, '#fbbf24', 0.92); ctx.restore(); return true;
  }
  if (kind === 'exam') {
    ctx.save(); ctx.translate(-26, -2); ctx.rotate(-0.09);
    roundBox(ctx, -64, -74, 126, 148, 12); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.8; ctx.stroke();
    ctx.shadowColor = 'transparent'; ctx.fillStyle = '#1e3a8a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 27px "Baloo 2", "Be Vietnam Pro", sans-serif'; ctx.fillText('Đề ôn', -2, -42);
    ctx.fillStyle = '#e11d48'; ctx.font = '800 22px "Baloo 2", sans-serif'; ctx.fillText('10đ', -30, -8);
    ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-48, 5); ctx.lineTo(-12, 5); ctx.stroke();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
    for (const ly of [22, 42, 58]) { ctx.beginPath(); ctx.moveTo(-46, ly); ctx.lineTo(36, ly); ctx.stroke(); }
    ctx.restore(); ctx.shadowColor = 'transparent'; ctx.save(); ctx.translate(44, 24); ctx.rotate(0.13);
    roundBox(ctx, -40, -52, 80, 104, 12); ctx.fillStyle = '#7dd3fc'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.stroke();
    roundBox(ctx, -30, -40, 60, 22, 6); ctx.fillStyle = '#e0f2fe'; ctx.fill(); ctx.lineWidth = 2.6; ctx.stroke();
    const cols = ['#fda4af', '#fde047', '#ffffff'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { roundBox(ctx, -29 + c * 21, -10 + r * 19, 16, 13, 4); ctx.fillStyle = cols[(r + c) % 3]; ctx.fill(); ctx.lineWidth = 2.2; ctx.stroke(); }
    ctx.restore(); drawComicSparkles(ctx, 88, -18, '#fbbf24', 0.88); ctx.restore(); return true;
  }
  if (kind === 'math_blue' || kind === 'viet_book') {
    const isM = kind === 'math_blue';
    ctx.save(); ctx.translate(isM ? -18 : -10, 0); ctx.rotate(isM ? -0.09 : 0.09);
    drawStandingCover(ctx, isM ? '#3b82f6' : '#f43f5e', isM ? '#1d4ed8' : '#be185d');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = isM ? '800 29px "Baloo 2", sans-serif' : '800 20px "Baloo 2", sans-serif';
    ctx.strokeStyle = isM ? '#1e3a8a' : '#881337'; ctx.lineWidth = 5; ctx.strokeText(isM ? 'TOÁN' : 'TIẾNG VIỆT', 5, -45);
    ctx.fillStyle = '#ffffff'; ctx.fillText(isM ? 'TOÁN' : 'TIẾNG VIỆT', 5, -45);
    roundBox(ctx, -33, -14, 76, 66, 12); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.stroke();
    if (isM) {
      ctx.font = '800 34px "Baloo 2", sans-serif';
      for (const [sym, sx, sy, col] of [['+', -13, 4, '#f97316'], ['−', 22, 4, '#f43f5e'], ['×', -13, 34, '#65a30d'], ['÷', 22, 34, '#0284c7']]) { ctx.fillStyle = col; ctx.fillText(sym, sx, sy); }
    } else {
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(5, -8); ctx.lineTo(5, 44); ctx.stroke();
      for (const ly of [4, 18, 32]) { ctx.beginPath(); ctx.moveTo(-23, ly); ctx.lineTo(-3, ly); ctx.moveTo(13, ly); ctx.lineTo(33, ly); ctx.stroke(); }
      drawSmallHeart(ctx, 23, 18, 10, '#ec4899', '#9d174d');
    }
    ctx.restore(); ctx.shadowColor = 'transparent';
    if (isM) drawChunkyPencil(ctx, 64, 12, 0.36, 0.94); else drawSmallHeart(ctx, 68, 38, 13, '#fb7185', INK);
    drawComicSparkles(ctx, 84, -8, '#fbbf24', 0.92); ctx.restore(); return true;
  }
  if (kind === 'clipboard') {
    ctx.save(); ctx.translate(-16, 4); ctx.rotate(-0.09);
    roundBox(ctx, -68, -76, 136, 156, 16); ctx.fillStyle = '#7dd3fc'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.shadowColor = 'transparent'; roundBox(ctx, -56, -60, 112, 128, 10); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 3.2; ctx.stroke();
    roundBox(ctx, -28, -86, 56, 24, 9); ctx.fillStyle = '#fbbf24'; ctx.fill(); ctx.lineWidth = 3.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -76, 5, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    for (const [ry, ckCol] of [[-32, '#e11d74'], [4, '#16a34a'], [40, '#ea580c']]) {
      roundBox(ctx, -44, ry - 11, 22, 22, 5); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = ckCol; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-40, ry); ctx.lineTo(-34, ry + 6); ctx.lineTo(-23, ry - 7); ctx.stroke();
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-12, ry - 2); ctx.lineTo(42, ry - 2); ctx.stroke();
    }
    ctx.restore(); ctx.shadowColor = 'transparent';
    drawChunkyPencil(ctx, 64, 14, 0.42, 0.94); drawComicSparkles(ctx, 86, -4, '#fbbf24', 0.90); ctx.restore(); return true;
  }
  if (kind === 'star') {
    ctx.shadowColor = 'transparent';
    for (const [ang, c1, c2] of [[-0.24, '#fb7185', '#38bdf8'], [0.24, '#38bdf8', '#fb7185']]) {
      ctx.save(); ctx.translate(0, 34); ctx.rotate(ang);
      ctx.fillStyle = c1; ctx.fillRect(-14, 0, 14, 54); ctx.fillStyle = c2; ctx.fillRect(0, 0, 14, 54);
      ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.strokeRect(-14, 0, 28, 54); ctx.restore();
    }
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 === 0 ? 74 : 38, a = -Math.PI / 2 + (i * Math.PI) / 5; if (!i) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r - 10); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r - 10); }
    ctx.closePath(); ctx.fillStyle = '#fde047'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-18, -12, 5.5, 0, Math.PI * 2); ctx.arc(18, -12, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -8, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    drawComicSparkles(ctx, 80, -24, '#f59e0b', 0.88); ctx.restore(); return true;
  }
  ctx.restore(); return false;
}
