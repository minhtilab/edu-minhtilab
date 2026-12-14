// 5-Petal Flower Number Badges + Auto-Detected Subject & Preschool Kawaii Stickers
import { roundBox } from './card-primitives.js';

const STICKER_INK = '#5a351d';

export function drawFlowerBadge(ctx, cx, cy, num, petalColor = '#ffb703', ringStroke = '#d97706') {
  ctx.save();
  const rOrbit = 25, rPetal = 22;
  ctx.fillStyle = ringStroke;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rOrbit, cy + Math.sin(a) * rOrbit, rPetal + 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = petalColor;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rOrbit, cy + Math.sin(a) * rOrbit, rPetal, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 46px "Baloo 2", "Be Vietnam Pro", sans-serif';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 11;
  ctx.strokeText(String(num), cx, cy + 3);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillText(String(num), cx, cy + 3);
  ctx.restore();
}

export function detectStickerKind(text = '') {
  const t = String(text).toLowerCase();
  if (/thuốc|y tế|sức khỏe|khám|dị ứng/.test(t)) return 'medicine';
  if (/sữa|xế|uống|yaourt|nước/.test(t)) return 'milk';
  if (/ăn|cơm|cháo|canh|thực đơn|bữa/.test(t)) return 'food';
  if (/ngủ|trưa|chăn|gối/.test(t)) return 'sleep';
  if (/sao|khen|ngoan|vinh danh|tuyên dương|xuất sắc|giỏi/.test(t)) return 'star';
  if (/đề\s*\d|ôn tập|kiểm tra|thi\b|tính/.test(t)) return 'exam';
  if (/đọc|thơ|truyện|thuộc lòng|kể chuyện/.test(t)) return 'reading';
  if (/tiếng việt|chính tả|tập viết|phiếu bài tập|chữ/.test(t)) return 'viet';
  if (/toán|vbt|cộng|trừ|nhân|chia|bài\s*\d/.test(t)) return 'math';
  return 'backpack';
}

function drawPencil(ctx, x, y, angle, bodyCol = '#fbbf24') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  roundBox(ctx, -8, -32, 16, 52, 4);
  ctx.fillStyle = bodyCol; ctx.fill();
  ctx.strokeStyle = STICKER_INK; ctx.lineWidth = 2.6; ctx.stroke();
  roundBox(ctx, -8, -40, 16, 11, 4);
  ctx.fillStyle = '#fb7185'; ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-8, 20); ctx.lineTo(8, 20); ctx.lineTo(0, 34); ctx.closePath();
  ctx.fillStyle = '#fde68a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 32, 2.5, 0, Math.PI * 2); ctx.fillStyle = STICKER_INK; ctx.fill();
  ctx.restore();
}

export function drawSubjectSticker(ctx, cx, cy, kind = 'math') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = STICKER_INK;
  ctx.lineWidth = 2.8;

  if (kind === 'math') {
    ctx.save();
    ctx.rotate(0.11);
    roundBox(ctx, -48, -46, 76, 90, 10);
    ctx.fillStyle = '#93c5fd'; ctx.fill(); ctx.stroke();
    roundBox(ctx, -42, -50, 74, 88, 9);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#122359'; ctx.textAlign = 'center';
    ctx.font = '800 18px "Baloo 2", sans-serif';
    ctx.fillText('VBT', -5, -24);
    ctx.fillText('Toán', -5, -5);
    ctx.font = '800 20px "Baloo 2", sans-serif';
    ctx.fillStyle = '#f59e0b'; ctx.fillText('+', -22, 22);
    ctx.fillStyle = '#ef4444'; ctx.fillText('−', -4, 22);
    ctx.fillStyle = '#10b981'; ctx.fillText('×', 14, 22);
    ctx.restore();
    drawPencil(ctx, 42, 8, 0.28, '#fbbf24');
  } else if (kind === 'reading') {
    ctx.fillStyle = '#6b3e26';
    ctx.beginPath(); ctx.arc(0, -14, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe5d4';
    ctx.beginPath(); ctx.arc(0, -10, 27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a492d';
    ctx.beginPath(); ctx.arc(0, -14, 28, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff759f';
    ctx.beginPath(); ctx.arc(18, -32, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff9ebb';
    ctx.beginPath(); ctx.arc(-15, -3, 4.5, 0, Math.PI * 2); ctx.arc(15, -3, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = STICKER_INK;
    ctx.beginPath(); ctx.arc(-9, -8, 3, 0, Math.PI * 2); ctx.arc(9, -8, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#84cc16';
    ctx.beginPath();
    ctx.moveTo(0, 14); ctx.lineTo(-42, 4); ctx.lineTo(-38, 44); ctx.lineTo(0, 50);
    ctx.lineTo(38, 44); ctx.lineTo(42, 4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 50); ctx.stroke();
  } else if (kind === 'viet') {
    ctx.save();
    ctx.rotate(-0.08);
    roundBox(ctx, -46, -48, 76, 92, 8);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#122359'; ctx.textAlign = 'center';
    ctx.font = '800 15px "Baloo 2", sans-serif';
    ctx.fillText('Tiếng Việt', -8, -26);
    for (let r = 0; r < 3; r++) {
      const ry = -10 + r * 20;
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
      ctx.strokeRect(-34, ry, 11, 11);
      ctx.beginPath(); ctx.moveTo(-16, ry + 6); ctx.lineTo(18, ry + 6); ctx.stroke();
    }
    ctx.restore();
    drawPencil(ctx, 38, 10, 0.35, '#fb7185');
  } else if (kind === 'exam') {
    ctx.save();
    ctx.rotate(0.08);
    roundBox(ctx, -52, -48, 72, 92, 8);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#122359'; ctx.textAlign = 'center';
    ctx.font = '800 17px "Baloo 2", sans-serif';
    ctx.fillText('Đề ôn', -16, -24);
    ctx.font = '700 14px "Baloo 2", sans-serif';
    ctx.fillText('7 + 5 = □', -16, 0);
    ctx.fillText('13 - 6 = □', -16, 22);
    ctx.restore();
    roundBox(ctx, 16, -12, 44, 58, 9);
    ctx.fillStyle = '#38bdf8'; ctx.fill(); ctx.stroke();
    roundBox(ctx, 23, -4, 30, 14, 4);
    ctx.fillStyle = '#e0f2fe'; ctx.fill();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      ctx.fillStyle = r === 0 ? '#fde047' : '#fda4af';
      ctx.fillRect(23 + c * 11, 16 + r * 13, 8, 9);
    }
  } else if (kind === 'food' || kind === 'milk') {
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(0, 10, 38, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath(); ctx.ellipse(0, 10, 36, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.font = '800 24px "Baloo 2", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(kind === 'milk' ? '♥' : '★', 0, -14);
  } else if (kind === 'medicine') {
    roundBox(ctx, -38, -28, 76, 62, 14);
    ctx.fillStyle = '#d1fae5'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-6, -14, 12, 34); ctx.fillRect(-17, -3, 34, 12);
  } else if (kind === 'star' || kind === 'sleep') {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 40 : 19, a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = STICKER_INK;
    ctx.beginPath(); ctx.arc(-9, -3, 3.2, 0, Math.PI * 2); ctx.arc(9, -3, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 5, 7, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  } else {
    roundBox(ctx, -32, -28, 64, 70, 22);
    ctx.fillStyle = '#60a5fa'; ctx.fill(); ctx.stroke();
    roundBox(ctx, -22, 2, 44, 30, 12);
    ctx.fillStyle = '#fde047'; ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
