// Kawaii Badges (5-Petal Jelly Flowers, 3D Rounded Checkboxes [✓], Empty Checkboxes [ ] & HD Painted Stickers) v7.5.0
import { roundBox } from './card-primitives.js';
import { getChibiSheetsSync, STICKER_ATLAS_MAP, WEEKEND_ATLAS_MAP } from './chibi-assets.js';

const STICKER_INK = '#4e2c16';

export const PIONEER_SPRITE_RECTS = {
  teacher_hold: [0, 0, 540, 720],
  teacher_point: [556, 0, 540, 540],
  sticky_note: [1112, 0, 414, 432],
  pioneers_left: [1542, 0, 576, 414],
  pioneers_right: [1542, 430, 576, 414],
  books_grass: [1112, 446, 400, 400],
  toan_pencil: [0, 860, 400, 400],
  tv_pencil: [416, 860, 400, 400],
  clip_pencil: [832, 860, 400, 400],
  storybook: [1248, 860, 400, 400],
  tap_viet_pen: [1664, 860, 400, 400],
  check_star: [2080, 860, 400, 400],
};

export function drawPioneerAtlasSprite(ctx, key, dx, dy, dw, dh, rotRad = 0) {
  const { pioneersImg } = getChibiSheetsSync();
  const rect = PIONEER_SPRITE_RECTS[key];
  if (!pioneersImg || !rect) return false;
  const sx = (pioneersImg.naturalWidth || pioneersImg.width || 2480) / 2480;
  const sy = (pioneersImg.naturalHeight || pioneersImg.height || 1260) / 1260;
  ctx.save();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if (rotRad) {
    ctx.translate(dx + dw / 2, dy + dh / 2);
    ctx.rotate(rotRad);
    ctx.drawImage(pioneersImg, rect[0] * sx, rect[1] * sy, rect[2] * sx, rect[3] * sy, -dw / 2, -dh / 2, dw, dh);
  } else {
    ctx.drawImage(pioneersImg, rect[0] * sx, rect[1] * sy, rect[2] * sx, rect[3] * sy, dx, dy, dw, dh);
  }
  ctx.restore();
  return true;
}

export function drawEmptySquareCheckbox(ctx, cx, cy, sz = 78, strokeHex = '#1e2952') {
  ctx.save();
  const x = cx - sz / 2, y = cy - sz / 2;
  ctx.shadowColor = 'rgba(30, 41, 82, 0.10)'; ctx.shadowOffsetY = 3; ctx.shadowBlur = 5;
  roundBox(ctx, x, y, sz, sz, 18);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = strokeHex; ctx.lineWidth = 5.2; ctx.stroke();
  ctx.restore();
}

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
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 20, y + 12); ctx.lineTo(x + sz - 20, y + 12); ctx.stroke();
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
  return new RegExp(`(?:^|[^\\p{L}])(?:${pattern})(?![\\p{L}])`, 'iu').test(text);
}

export function detectStickerKind(text = '') {
  const t = String(text || '').slice(0, 320);
  if (hasVnTerm(t, 'thuốc|y tế|sức khỏe|sức khoẻ|hạ sốt|siro|dị ứng')) return 'medicine';
  if (hasVnTerm(t, 'uống sữa|bữa xế|sữa tươi|sữa hạt|yaourt|sữa chua')) return 'milk';
  if (hasVnTerm(t, 'bữa ăn|ăn hết|ăn trưa|ăn sáng|ăn ngoan|cơm|cháo|thực đơn|canh')) return 'food';
  if (hasVnTerm(t, 'giấc ngủ|ngủ trưa|ngủ sâu|chăn gối')) return 'sleep';
  if (hasVnTerm(t, 'đề\\s*\\d+|ôn tập|kiểm tra|đề ôn|luyện đề|tăng cường')) return 'exam';
  if (hasVnTerm(t, 'chính tả|tập viết|rèn chữ|chữ viết')) return 'writing';
  if (hasVnTerm(t, 'vở dặn dò|vở ô ly') || /(?:viết|chép)[\s\S]{0,60}vào vở/iu.test(t)) return 'notebook_heart';
  if (hasVnTerm(t, 'luyện đọc|đọc lại|đọc thơ|thuộc lòng|kể chuyện|bài thơ|dòng thơ|đọc và trả lời')) return 'reading';
  if (hasVnTerm(t, 'tiếng việt')) return 'viet';
  if (hasVnTerm(t, 'toán|vbt|phép cộng|phép trừ|phép nhân|phép chia|tính nhẩm|bài\\s*\\d+')) return 'math';
  if (hasVnTerm(t, 'sao|khen|bé ngoan|hoa bé ngoan|vinh danh|tuyên dương|xuất sắc|hoàn thành tốt|tiến bộ|hăng hái')) return 'star';
  return 'backpack';
}

export function detectWeekendStickerKind(text = '') {
  const t = String(text || '').slice(0, 320);
  if (hasVnTerm(t, 'phiếu cuối tuần|phiếu ôn|phiếu bài tập|đề cương|bảng kiểm')) return 'clipboard';
  if (hasVnTerm(t, 'chính tả|tập viết|rèn chữ')) return 'writing';
  if (hasVnTerm(t, 'tiếng việt|tập đọc|kể chuyện|luyện từ')) return 'viet_book';
  if (hasVnTerm(t, 'toán|vbt toán|phép cộng|phép trừ|phép nhân|phép chia|tính nhẩm')) return 'math_blue';
  return detectStickerKind(t);
}

function drawCleanSheetCell(ctx, img, cols, rows, col, row, cx, cy, size) {
  const cw = (img.naturalWidth || img.width || cols * 280) / cols;
  const ch = (img.naturalHeight || img.height || rows * 280) / rows;
  ctx.save();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.shadowColor = 'rgba(78, 44, 22, 0.13)'; ctx.shadowOffsetY = 4; ctx.shadowBlur = 5;
  ctx.drawImage(img, col * cw, row * ch, cw, ch, cx - size / 2, cy - size / 2, size, size);
  ctx.restore();
}

const PIONEER_STICKER_MAP = {
  writing: 'tap_viet_pen', reading: 'storybook', math_blue: 'toan_pencil', viet_book: 'tv_pencil', clipboard: 'clip_pencil',
};

export function drawSubjectSticker(ctx, cx, cy, kind = 'math', size = 216, preferPioneer = false) {
  const pMap = preferPioneer
    ? { math: 'toan_pencil', viet: 'tv_pencil', notebook_heart: 'tap_viet_pen', writing: 'tap_viet_pen', exam: 'check_star', reading: 'storybook', clipboard: 'clip_pencil' }
    : PIONEER_STICKER_MAP;
  if (pMap[kind] && drawPioneerAtlasSprite(ctx, pMap[kind], cx - size / 2, cy - size / 2, size, size)) return;

  const { stickersImg, weekendImg } = getChibiSheetsSync();
  if (kind === 'notebook_heart' && weekendImg) { drawCleanSheetCell(ctx, weekendImg, 4, 2, 3, 1, cx, cy, size); return; }
  const cell = STICKER_ATLAS_MAP[kind] || STICKER_ATLAS_MAP.backpack;
  if (stickersImg) { drawCleanSheetCell(ctx, stickersImg, 5, 2, cell[0], cell[1], cx, cy, size); return; }

  const stampMap = { math: ['VBT Toán', '+ − × ÷'], medicine: ['Y tế lớp', '♥'], food: ['Dinh dưỡng', '♥'], milk: ['Sữa ấm', '♥'], sleep: ['Ngủ ngoan', '★'], backpack: ['Ba lô bé', '★'] };
  const [topLbl, botSym] = stampMap[kind] || ['Chăm ngoan', '★'];
  ctx.save(); ctx.translate(cx, cy);
  roundBox(ctx, -56, -58, 112, 116, 18); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = STICKER_INK; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#122359'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 20px "Baloo 2", sans-serif'; ctx.fillText(topLbl, 0, -14);
  ctx.fillStyle = '#ef4444'; ctx.font = '800 26px "Baloo 2", sans-serif'; ctx.fillText(botSym, 0, 22);
  ctx.restore();
}

export function drawWeekendSticker(ctx, cx, cy, kind = 'math_blue', size = 218) {
  if (PIONEER_STICKER_MAP[kind] && drawPioneerAtlasSprite(ctx, PIONEER_STICKER_MAP[kind], cx - size / 2, cy - size / 2, size, size)) return;
  const { weekendImg } = getChibiSheetsSync();
  if (WEEKEND_ATLAS_MAP[kind] && weekendImg) {
    const [col, row] = WEEKEND_ATLAS_MAP[kind];
    drawCleanSheetCell(ctx, weekendImg, 4, 2, col, row, cx, cy, size);
    return;
  }
  const fb = kind === 'math_blue' ? 'math' : kind === 'viet_book' ? 'viet' : kind === 'clipboard' ? 'exam' : kind;
  drawSubjectSticker(ctx, cx, cy, fb, size);
}
