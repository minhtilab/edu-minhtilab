// Kawaii Badges (5-Petal Jelly Flowers, 3D Rounded Checkboxes [✓], Plump Pink Stars ★) & Daily + Weekend Die-Cut Stickers
import { roundBox } from './card-primitives.js';
import { getChibiSheetsSync, STICKER_ATLAS_MAP, WEEKEND_ATLAS_MAP } from './chibi-assets.js';

const STICKER_INK = '#4e2c16';

export function drawFlowerBadge(ctx, cx, cy, num, petalColor = '#ffb703', ringStroke = '#d97706') {
  ctx.save();
  const rOrbit = 34, rPetal = 30;
  ctx.shadowColor = 'rgba(90, 53, 29, 0.14)'; ctx.shadowOffsetY = 4; ctx.shadowBlur = 6;
  ctx.fillStyle = ringStroke;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rOrbit, cy + Math.sin(a) * rOrbit, rPetal + 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = petalColor;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rOrbit, cy + Math.sin(a) * rOrbit, rPetal, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(cx, cy, 39, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  for (const idx of [0, 4]) {
    const a = -Math.PI / 2 + (idx * Math.PI * 2) / 5;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rOrbit, cy + Math.sin(a) * rOrbit, rPetal - 8, Math.PI * 1.05, Math.PI * 1.65); ctx.stroke();
  }

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 64px "Baloo 2", "Be Vietnam Pro", sans-serif';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16; ctx.strokeText(String(num), cx, cy + 4);
  ctx.fillStyle = '#1e1b4b'; ctx.fillText(String(num), cx, cy + 4);
  ctx.restore();
}

export function drawRoundedCheckBadge(ctx, cx, cy, fillTop = '#ff5d9e', fillBot = '#e11d74', borderHex = '#be185d') {
  ctx.save();
  const sz = 104, x = cx - sz / 2, y = cy - sz / 2;
  ctx.shadowColor = 'rgba(90, 53, 29, 0.14)'; ctx.shadowOffsetY = 4; ctx.shadowBlur = 7;
  const g = ctx.createLinearGradient(x, y, x, y + sz);
  g.addColorStop(0, fillTop); g.addColorStop(1, fillBot);
  roundBox(ctx, x, y, sz, sz, 24);
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = borderHex; ctx.lineWidth = 4.2; ctx.stroke();

  // Top glossy bevel arc
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 20, y + 12); ctx.lineTo(x + sz - 20, y + 12); ctx.stroke();

  // Crisp Plump White Checkmark
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 24, cy + 2); ctx.lineTo(cx - 5, cy + 22); ctx.lineTo(cx + 26, cy - 18); ctx.stroke();
  ctx.restore();
}

export function drawPlumpStar(ctx, cx, cy, outerR = 23, fillHex = '#ff4d8d') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : outerR * 0.48;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = fillHex; ctx.fill();
  ctx.strokeStyle = '#9d174d'; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.arc(-outerR * 0.22, -outerR * 0.22, 3, 0, Math.PI * 2); ctx.fill();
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

export function detectWeekendStickerKind(text = '') {
  const t = String(text || '');
  if (hasVnTerm(t, 'phiếu cuối tuần|phiếu ôn|phiếu bài tập|đề cương|bảng kiểm')) return 'clipboard';
  if (hasVnTerm(t, 'tiếng việt|tập đọc|chính tả|tập viết|kể chuyện|luyện từ')) return 'viet_book';
  if (hasVnTerm(t, 'toán|vbt toán|phép cộng|phép trừ|phép nhân|phép chia|tính nhẩm')) return 'math_blue';
  return detectStickerKind(t);
}

export function drawSubjectSticker(ctx, cx, cy, kind = 'math', size = 236) {
  const { stickersImg } = getChibiSheetsSync();
  const cell = STICKER_ATLAS_MAP[kind] || STICKER_ATLAS_MAP.backpack;
  if (stickersImg) {
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(stickersImg, cell[0] * 280, cell[1] * 280, 280, 280, cx - size / 2, cy - size / 2, size, size);
    ctx.restore();
    return;
  }
  ctx.save(); ctx.translate(cx, cy);
  roundBox(ctx, -56, -58, 112, 116, 18); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = STICKER_INK; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#122359'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 22px "Baloo 2", sans-serif'; ctx.fillText(kind === 'math' ? 'VBT Toán' : 'Học tốt', 0, -14);
  ctx.fillStyle = '#ef4444'; ctx.font = '800 26px "Baloo 2", sans-serif'; ctx.fillText(kind === 'math' ? '+ − × ÷' : '★', 0, 22);
  ctx.restore();
}

export function drawWeekendSticker(ctx, cx, cy, kind = 'math_blue', size = 240) {
  const { weekendImg } = getChibiSheetsSync();
  if (WEEKEND_ATLAS_MAP[kind] && weekendImg) {
    const [col, row] = WEEKEND_ATLAS_MAP[kind];
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(weekendImg, col * 320, row * 320, 320, 320, cx - size / 2, cy - size / 2, size, size);
    ctx.restore();
    return;
  }
  const fb = kind === 'math_blue' ? 'math' : kind === 'viet_book' ? 'viet' : kind === 'clipboard' ? 'exam' : kind;
  drawSubjectSticker(ctx, cx, cy, fb, size);
}
