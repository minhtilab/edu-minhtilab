// Kawaii Chibi Ultra-HD 1440px Card Renderer v7.5.0: Red-Scarf Pioneers Theme, Right-Hand Work Photo Panel & Pooled HD Canvas
import { drawKawaiiPhotoPanel, hasValidPhotoInset } from './card-photo-frame.js';
import { beginHdCardRender, copyOrShareCard, getScratchMeasureCtx, presentCrispPreviewCanvas, roundBox, wrapLines } from './card-primitives.js';
import { getChibiTheme, registerCanvasChibiJob } from './chibi-assets.js';
import { drawKawaiiMeadowFooter, drawKawaiiTopScene } from './chibi-character.js';
import { renderPioneerDailyCard } from './chibi-pioneers.js';
import { detectStickerKind, drawFlowerBadge, drawSubjectSticker } from './chibi-stickers.js';
import { drawRealQrOnCanvas } from './qr-matrix.js';

export { wrapLines, copyOrShareCard };

const RED_PAT = /(\*[^*\r\n]{1,160}\*|\([^()\r\n]{1,160}\)|“[^“”\r\n]{1,160}”|"[^"\r\n]{1,160}"|★\s*\d+\s*(?:Sao|Hoa)[^\s,.]{0,24}|\b\d+\s+(?:dòng(?:\s+thơ)?|bài(?:\s+tập)?|câu|trang|buổi|phút|điểm)(?:\s+(?:cuối|đầu|tiếp))?|(?:VBT\s+)?Tiếng Việt|(?:VBT\s+)?Toán|Tập viết|Tiếng Anh|Tự nhiên\s*&\s*Xã hội|Khoa học|Đạo đức|Hoa Bé Ngoan|Hoàn thành xuất sắc|Hoàn thành tốt)/giu;

export function tokenizeHighlightedLine(text = '') {
  const clean = String(text || '').trim().slice(0, 320), segments = [];
  let last = 0;
  for (const m of clean.matchAll(RED_PAT)) {
    if (m.index > last) segments.push({ text: clean.slice(last, m.index), hi: false, grp: 0 });
    const raw = m[0].replace(/\*/g, '');
    const grp = /^(\(|“|")/.test(raw) && raw.length <= 28 ? m.index + 1 : 0;
    segments.push({ text: raw, hi: !raw.startsWith('('), grp });
    last = m.index + m[0].length;
  }
  if (last < clean.length) segments.push({ text: clean.slice(last), hi: false, grp: 0 });
  const words = [];
  for (const seg of segments) {
    for (const p of seg.text.split(/(\s+)/)) if (p) words.push({ text: p, hi: seg.hi, grp: seg.grp });
  }
  return words;
}

function trimLineTokens(arr) {
  let s = 0, e = arr.length;
  while (s < e && /^\s+$/.test(arr[s].text)) s++;
  while (e > s && /^\s+$/.test(arr[e - 1].text)) e--;
  return arr.slice(s, e);
}

export function layoutRichWords(ctx, text, maxW) {
  const raw = tokenizeHighlightedLine(text), units = [];
  for (let i = 0; i < raw.length; i++) {
    if (raw[i].grp > 0) {
      const g = raw[i].grp, chunk = [raw[i]];
      while (i + 1 < raw.length && raw[i + 1].grp === g) chunk.push(raw[++i]);
      const joined = chunk.map((x) => x.text).join('');
      if (ctx.measureText(joined).width <= maxW * 0.82) { units.push({ text: joined, hi: chunk[0].hi }); continue; }
      units.push(...chunk);
    } else units.push(raw[i]);
  }
  const lines = [];
  let cur = [], curW = 0;
  for (const tk of units) {
    if (/^\s+$/.test(tk.text) && !cur.length) continue;
    const w = ctx.measureText(tk.text).width;
    if (cur.length && curW + w > maxW && !/^\s+$/.test(tk.text) && !/^[.,!?;:…)]+$/.test(tk.text)) {
      lines.push(trimLineTokens(cur)); cur = [tk]; curW = w;
    } else { cur.push(tk); curW += w; }
  }
  if (cur.length) lines.push(trimLineTokens(cur));
  const clean = lines.filter((l) => l.length).slice(0, 5);
  return clean.length ? clean : [[{ text: '', hi: false }]];
}

function inferShortSignTitle(spec) {
  if (spec.signBadge) return spec.signBadge;
  const t = String(spec.title || '').toLowerCase();
  if (/dặn dò|bài tập|ôn tập/.test(t)) return 'Dặn dò';
  if (/uống thuốc|y tế/.test(t)) return 'Dặn thuốc';
  if (/bé ngoan|sinh hoạt/.test(t)) return 'Bé ngoan';
  if (/thiệp khen|tuyên dương|bảng vàng/.test(t)) return 'Khen ngợi';
  if (/họp phụ huynh/.test(t)) return 'Mời họp';
  if (/học phí|báo thu/.test(t)) return 'Học phí';
  if (/kết quả|nhận xét|thể chất/.test(t)) return 'Kết quả';
  return 'Thông báo';
}

function chooseRowTypography(count, maxChars, hasPhoto = false) {
  if (hasPhoto) {
    if (maxChars > 125) return { fontPx: 37, lineH: 47, minBoxH: 172 };
    return { fontPx: 43, lineH: 54, minBoxH: 184 };
  }
  if (maxChars > 130) return { fontPx: 41, lineH: 52, minBoxH: 188 };
  if (maxChars > 86 || count >= 5) return { fontPx: 49, lineH: 60, minBoxH: 196 };
  if (count <= 3) return { fontPx: 59, lineH: 70, minBoxH: 220 };
  return { fontPx: 57, lineH: 68, minBoxH: 210 };
}

export function renderKawaiiCard(canvas, spec) {
  if (spec.chibiTheme === 'red_scarf') {
    renderPioneerDailyCard(canvas, spec, { layoutRichWords, inferShortSignTitle, chooseRowTypography });
    return;
  }
  registerCanvasChibiJob(canvas, () => renderKawaiiCard(canvas, spec));
  const W = 1440, mctx = getScratchMeasureCtx(canvas);
  const themeId = spec.chibiTheme || 'pink_aodai', theme = getChibiTheme(themeId);
  const hasQr = Boolean(spec.qrPayload), hasStu = Boolean(spec.studentBanner);
  const hasPhoto = !hasQr && hasValidPhotoInset(spec.photoInset);
  const rawBullets = (spec.lines || []).map((s) => String(s).trim().slice(0, 320)).filter(Boolean).slice(0, 10);
  const bullets = rawBullets.length ? rawBullets : ['Cô nhập nội dung dặn dò ở khung bên trái nhé!'];

  const typo = chooseRowTypography(bullets.length, Math.max(...bullets.map((b) => b.length), 10), hasPhoto);
  const fontSpec = `800 ${typo.fontPx}px "Baloo 2", "Be Vietnam Pro", sans-serif`;
  const rowX = 30, fullRowW = W - 60, rowW = hasPhoto ? 904 : fullRowW;
  const safeLeft = rowX + (hasPhoto ? 156 : 184), safeRight = rowX + rowW - (hasPhoto ? 34 : 282);
  const safeMaxW = safeRight - safeLeft;

  mctx.font = fontSpec;
  const measured = bullets.map((line) => {
    const parenIdx = line.indexOf('(');
    const wrapW = !hasPhoto && parenIdx >= 14 && line.length <= 54 ? Math.max(Math.round(safeMaxW * 0.72), mctx.measureText(line.slice(0, parenIdx).trim()).width + 18) : safeMaxW;
    const richLines = layoutRichWords(mctx, line, Math.min(safeMaxW, wrapW));
    return { line, richLines, boxH: Math.max(typo.minBoxH, richLines.length * typo.lineH + 50), sticker: detectStickerKind(line) };
  });

  const gap = 18, topY = hasStu ? 378 : 340, qrH = hasQr ? 310 : 0;
  const rowsRawH = measured.reduce((sum, r, i) => sum + r.boxH + (i < measured.length - 1 ? gap : 0), 0);
  const bodySpanH = hasPhoto ? Math.max(rowsRawH, 560) : rowsRawH;
  const H = Math.min(4096, topY + bodySpanH + qrH + 162);
  const ctx = beginHdCardRender(canvas, W, H);
  ctx.fillStyle = theme.cardBg; ctx.fillRect(0, 0, W, H);

  drawKawaiiTopScene(ctx, W, {
    themeId, cardBg: theme.cardBg, signText: inferShortSignTitle(spec),
    mascotOffsetY: hasStu ? 34 : 6,
    ribbonText: spec.ribbonDate || spec.subHeader || spec.topHeader || '',
    teacherName: spec.teacherShort || spec.footerSign?.replace(/^.*[:—]\s*/, '') || 'Cô Giáo',
    signFill: spec.signFill || (spec.accentColor === '#059669' ? '#059669' : theme.signFill),
  });

  if (hasStu) {
    const cleanStu = String(spec.studentBanner).replace(/^[^\p{L}\d★#]+/u, '').trim().slice(0, 120);
    const sx = 376, sw = W - 448, sy = 300;
    roundBox(ctx, sx, sy, sw, 64, 32);
    ctx.fillStyle = theme.ribbonBg; ctx.fill(); ctx.strokeStyle = theme.ribbonBd; ctx.lineWidth = 3.8; ctx.stroke();
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#be185d'; ctx.font = '800 36px "Baloo 2", "Be Vietnam Pro", sans-serif';
    ctx.fillText(`★ ${cleanStu}`, sx + sw / 2, sy + 33, sw - 44); ctx.restore();
  }

  let y = topY;
  measured.forEach((item, idx) => {
    const th = theme.rows[idx % theme.rows.length];
    const rowG = ctx.createLinearGradient(0, y, 0, y + item.boxH);
    rowG.addColorStop(0, th.bgTop); rowG.addColorStop(1, th.bgBot);

    ctx.save();
    ctx.shadowColor = 'rgba(90, 53, 29, 0.08)'; ctx.shadowOffsetY = 5; ctx.shadowBlur = 10;
    roundBox(ctx, rowX, y, rowW, item.boxH, 54); ctx.fillStyle = rowG; ctx.fill();
    ctx.restore();

    roundBox(ctx, rowX, y, rowW, item.boxH, 54);
    ctx.strokeStyle = th.border; ctx.lineWidth = 4.4; ctx.stroke();
    ctx.save(); ctx.setLineDash([13, 10]);
    roundBox(ctx, rowX + 11, y + 11, rowW - 22, item.boxH - 22, 44);
    ctx.strokeStyle = th.stitch; ctx.lineWidth = 2.8; ctx.stroke(); ctx.restore();

    const midY = y + item.boxH / 2;
    drawFlowerBadge(ctx, rowX + (hasPhoto ? 82 : 96), midY, idx + 1, th.flower, th.ring);

    ctx.save();
    ctx.font = fontSpec; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    let ty = midY - (item.richLines.length * typo.lineH) / 2 + typo.lineH / 2 + 2;
    item.richLines.forEach((rLine, lIdx) => {
      let tx = safeLeft + (lIdx > 0 && rLine[0]?.text.startsWith('(') ? 14 : 0);
      for (const tk of rLine) {
        const w = ctx.measureText(tk.text).width;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)'; ctx.lineWidth = 6.5; ctx.strokeText(tk.text, tx, ty);
        ctx.fillStyle = tk.hi ? '#d61c38' : '#122359'; ctx.fillText(tk.text, tx, ty);
        tx += w;
      }
      ty += typo.lineH;
    });
    ctx.restore();

    if (!hasPhoto) drawSubjectSticker(ctx, rowX + rowW - 134, midY, item.sticker, 212);
    y += item.boxH + gap;
  });

  if (hasPhoto) drawKawaiiPhotoPanel(ctx, rowX + rowW + 18, topY, fullRowW - rowW - 18, bodySpanH, spec.photoInset, theme);

  if (hasQr) {
    const qy = y + 4;
    roundBox(ctx, rowX, qy, fullRowW, 286, 36);
    ctx.fillStyle = '#f0fdfa'; ctx.fill(); ctx.strokeStyle = '#14b8a6'; ctx.lineWidth = 4; ctx.stroke();
    if (spec.qrPayload.qrString) drawRealQrOnCanvas(ctx, rowX + 32, qy + 23, 240, spec.qrPayload.qrString);
    [['Ngân hàng:', spec.qrPayload.bankLabel, false], ['Số tài khoản:', `${spec.qrPayload.account} (${spec.qrPayload.owner})`, false], ['Cần thanh toán:', spec.qrPayload.amountText, true], ['Nội dung CK:', spec.qrPayload.memo, false]].forEach(([lbl, val, hi], rIdx) => {
      const ry = qy + 58 + rIdx * 58;
      ctx.fillStyle = '#475569'; ctx.font = '700 28px "Baloo 2", sans-serif'; ctx.fillText(lbl, rowX + 304, ry);
      ctx.fillStyle = hi ? '#d61c38' : '#122359';
      ctx.font = hi ? '800 38px "Baloo 2", sans-serif' : '700 30px "Baloo 2", sans-serif';
      ctx.fillText(String(val), rowX + 528, ry, fullRowW - 560);
    });
  }

  drawKawaiiMeadowFooter(ctx, W, H, spec.wishText || 'Chúc các con học tốt!', themeId);
  presentCrispPreviewCanvas(canvas);
}
