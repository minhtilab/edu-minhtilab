// Plump Jelly 5-Petal Flower Number Badges + Ultra-HD 232px Die-Cut Kawaii Subject Stickers (Unicode Word-Boundary Safe)
import { roundBox } from './card-primitives.js';
import { getChibiSheetsSync, STICKER_ATLAS_MAP } from './chibi-assets.js';

const STICKER_INK = '#4e2c16';

export function drawFlowerBadge(ctx, cx, cy, num, petalColor = '#ffb703', ringStroke = '#d97706') {
  ctx.save();
  const rOrbit = 34, rPetal = 30;
  ctx.shadowColor = 'rgba(90, 53, 29, 0.14)';
  ctx.shadowOffsetY = 4;
  ctx.shadowBlur = 6;

  ctx.fillStyle = ringStroke;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rOrbit, cy + Math.sin(a) * rOrbit, rPetal + 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowColor = 'transparent';

  ctx.fillStyle = petalColor;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rOrbit, cy + Math.sin(a) * rOrbit, rPetal, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 39, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  for (const idx of [0, 4]) {
    const a = -Math.PI / 2 + (idx * Math.PI * 2) / 5;
    const px = cx + Math.cos(a) * rOrbit, py = cy + Math.sin(a) * rOrbit;
    ctx.beginPath();
    ctx.arc(px, py, rPetal - 8, Math.PI * 1.05, Math.PI * 1.65);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 64px "Baloo 2", "Be Vietnam Pro", sans-serif';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 16;
  ctx.strokeText(String(num), cx, cy + 4);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillText(String(num), cx, cy + 4);
  ctx.restore();
}

function hasVnTerm(text, pattern) {
  return new RegExp(`(?<![\\p{L}])(?:${pattern})(?![\\p{L}])`, 'iu').test(text);
}

export function detectStickerKind(text = '') {
  const t = String(text || '');
  if (hasVnTerm(t, 'thuốc|y tế|sức khỏe|sức khoẻ|hạ sốt|siro|dị ứng')) return 'medicine';
  if (hasVnTerm(t, 'uống sữa|bữa xế|sữa tươi|sữa hạt|yaourt|sữa chua')) return 'milk';
  if (hasVnTerm(t, 'bữa ăn|ăn hết|ăn trưa|ăn sáng|ăn ngoan|cơm|cháo|thực đơn|canh')) return 'food';
  if (hasVnTerm(t, 'giấc ngủ|ngủ trưa|ngủ sâu|chăn gối')) return 'sleep';
  if (hasVnTerm(t, 'đề\\s*\\d+|ôn tập|kiểm tra|đề ôn|luyện đề')) return 'exam';
  if (hasVnTerm(t, 'luyện đọc|đọc lại|đọc thơ|thuộc lòng|kể chuyện|bài thơ|dòng thơ')) return 'reading';
  if (hasVnTerm(t, 'tiếng việt|chính tả|tập viết|phiếu bài tập|rèn chữ|chữ viết')) return 'viet';
  if (hasVnTerm(t, 'toán|vbt|phép cộng|phép trừ|phép nhân|phép chia|tính nhẩm|bài\\s*\\d+')) return 'math';
  if (hasVnTerm(t, 'sao|khen|bé ngoan|hoa bé ngoan|vinh danh|tuyên dương|xuất sắc|hoàn thành tốt|tiến bộ|hăng hái')) return 'star';
  return 'backpack';
}

export function drawSubjectSticker(ctx, cx, cy, kind = 'math', size = 236) {
  const { stickersImg } = getChibiSheetsSync();
  const cell = STICKER_ATLAS_MAP[kind] || STICKER_ATLAS_MAP.backpack;

  if (stickersImg) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(stickersImg, cell[0] * 280, cell[1] * 280, 280, 280, cx - size / 2, cy - size / 2, size, size);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);
  roundBox(ctx, -56, -58, 112, 116, 18);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = STICKER_INK; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#122359'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 22px "Baloo 2", sans-serif';
  ctx.fillText(kind === 'math' ? 'VBT Toán' : 'Học tốt', 0, -14);
  ctx.fillStyle = '#ef4444';
  ctx.font = '800 26px "Baloo 2", sans-serif';
  ctx.fillText(kind === 'math' ? '+ − × ÷' : '★', 0, 22);
  ctx.restore();
}
