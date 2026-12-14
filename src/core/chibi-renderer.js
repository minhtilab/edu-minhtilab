// Kawaii Chibi Card Renderer (Snug Auto-Height + Plump 40px Baloo 2 + Auto-Red Study Keywords + Stickers)
import { copyOrShareCard, roundBox, wrapLines } from './card-primitives.js';
import { drawKawaiiMeadowFooter, drawKawaiiTopScene } from './chibi-character.js';
import { detectStickerKind, drawFlowerBadge, drawSubjectSticker } from './chibi-stickers.js';
import { drawRealQrOnCanvas } from './qr-matrix.js';

export { wrapLines, copyOrShareCard };

const ROW_THEMES = [
  { bg: '#fff8c9', border: '#e9c46a', stitch: '#d4a338', flower: '#ffb703', ring: '#d97706' },
  { bg: '#e7f4ff', border: '#90caf9', stitch: '#5fa8e8', flower: '#f45b9a', ring: '#db2777' },
  { bg: '#eefbe1', border: '#b5e08b', stitch: '#84c14b', flower: '#70c11c', ring: '#4d7c0f' },
  { bg: '#f7ebfd', border: '#d8b4f8', stitch: '#b77ee8', flower: '#b066f8', ring: '#7e22ce' },
];

const RED_PAT = /(\*[^*]+\*|\([^)]+\)|“[^”]+”|"[^"]+"|★\s*\d+\s*(?:Sao|Hoa)[^\s,.]*|\b\d+\s+(?:dòng(?:\s+thơ)?|bài(?:\s+tập)?|câu|trang|buổi|phút|điểm)(?:\s+(?:cuối|đầu|tiếp))?|Tiếng Việt|Toán|Tiếng Anh|Tự nhiên\s*&\s*Xã hội|Khoa học|Đạo đức|Hoa Bé Ngoan|Hoàn thành xuất sắc|Hoàn thành tốt)/giu;

export function tokenizeHighlightedLine(text = '') {
  const clean = String(text || '').trim();
  const segments = [];
  let last = 0;
  for (const m of clean.matchAll(RED_PAT)) {
    if (m.index > last) segments.push({ text: clean.slice(last, m.index), hi: false });
    const raw = m[0].startsWith('*') && m[0].endsWith('*') ? m[0].slice(1, -1) : m[0];
    segments.push({ text: raw, hi: true });
    last = m.index + m[0].length;
  }
  if (last < clean.length) segments.push({ text: clean.slice(last), hi: false });

  const words = [];
  for (const seg of segments) {
    for (const p of seg.text.split(/(\s+)/)) if (p) words.push({ text: p, hi: seg.hi });
  }
  return words;
}

function layoutRichWords(ctx, text, maxW) {
  const tokens = tokenizeHighlightedLine(text);
  const lines = [];
  let cur = [], curW = 0;
  for (const tk of tokens) {
    if (/^\s+$/.test(tk.text) && !cur.length) continue;
    const w = ctx.measureText(tk.text).width;
    if (cur.length && curW + w > maxW && !/^\s+$/.test(tk.text)) {
      lines.push(cur);
      cur = [tk];
      curW = w;
    } else {
      cur.push(tk);
      curW += w;
    }
  }
  if (cur.length) lines.push(cur);
  return lines.length ? lines : [[{ text: '', hi: false }]];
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

export function renderKawaiiCard(canvas, spec) {
  const W = 1080;
  const ctx = canvas.getContext('2d');
  const hasQr = Boolean(spec.qrPayload);
  const bullets = (spec.lines || []).filter((s) => String(s).trim()).slice(0, 10);

  canvas.width = W;
  canvas.height = 1350;
  ctx.font = '800 39px "Baloo 2", "Be Vietnam Pro", sans-serif';

  const rowX = 40, rowW = W - 80, textMaxW = rowW - 306;
  const measured = bullets.map((line) => {
    const richLines = layoutRichWords(ctx, line, textMaxW);
    const boxH = Math.max(158, richLines.length * 50 + 50);
    return { line, richLines, boxH, sticker: detectStickerKind(line) };
  });

  const gap = 18;
  const rowsH = measured.reduce((sum, r) => sum + r.boxH + gap, 0);
  const stuBanH = spec.studentBanner ? 66 : 0;
  const qrH = hasQr ? 258 : 0;
  const H = Math.max(980, 294 + stuBanH + rowsH + qrH + 132);
  canvas.width = W;
  canvas.height = H;

  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, W, H);

  drawKawaiiTopScene(ctx, W, {
    signText: inferShortSignTitle(spec),
    ribbonText: spec.ribbonDate || spec.subHeader || spec.topHeader || '',
    teacherName: spec.teacherShort || spec.footerSign?.replace(/^.*[:—]\s*/, '') || 'Cô Giáo',
    signFill: spec.signFill || (spec.accentColor === '#059669' ? '#059669' : '#ee2a7b'),
  });

  let y = 294;
  if (spec.studentBanner) {
    roundBox(ctx, 160, y - 4, W - 320, 56, 28);
    ctx.fillStyle = '#fff0f6'; ctx.fill();
    ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#be185d';
    ctx.font = '800 31px "Baloo 2", "Be Vietnam Pro", sans-serif';
    ctx.fillText(spec.studentBanner, W / 2, y + 25, W - 350);
    ctx.restore();
    y += 66;
  }

  ctx.font = '800 39px "Baloo 2", "Be Vietnam Pro", sans-serif';
  measured.forEach((item, idx) => {
    const th = ROW_THEMES[idx % ROW_THEMES.length];
    roundBox(ctx, rowX, y, rowW, item.boxH, 42);
    ctx.fillStyle = th.bg; ctx.fill();
    ctx.strokeStyle = th.border; ctx.lineWidth = 3.5; ctx.stroke();

    ctx.save();
    ctx.setLineDash([10, 8]);
    roundBox(ctx, rowX + 9, y + 9, rowW - 18, item.boxH - 18, 34);
    ctx.strokeStyle = th.stitch; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.restore();

    const midY = y + item.boxH / 2;
    drawFlowerBadge(ctx, rowX + 78, midY, idx + 1, th.flower, th.ring);

    const blockH = item.richLines.length * 49;
    let ty = midY - blockH / 2 + 36;
    ctx.font = '800 39px "Baloo 2", "Be Vietnam Pro", sans-serif';
    for (const rLine of item.richLines) {
      let tx = rowX + 152;
      for (const tk of rLine) {
        ctx.fillStyle = tk.hi ? '#d61c38' : '#122359';
        ctx.fillText(tk.text, tx, ty);
        tx += ctx.measureText(tk.text).width;
      }
      ty += 49;
    }

    drawSubjectSticker(ctx, rowX + rowW - 88, midY, item.sticker);
    y += item.boxH + gap;
  });

  if (hasQr) {
    const qy = y + 2;
    roundBox(ctx, rowX, qy, rowW, 240, 28);
    ctx.fillStyle = '#f0fdfa'; ctx.fill();
    ctx.strokeStyle = '#14b8a6'; ctx.lineWidth = 3.5; ctx.stroke();
    if (spec.qrPayload.qrString) drawRealQrOnCanvas(ctx, rowX + 24, qy + 20, 200, spec.qrPayload.qrString);
    const rows = [
      ['Ngân hàng:', spec.qrPayload.bankLabel, false],
      ['Số tài khoản:', `${spec.qrPayload.account} (${spec.qrPayload.owner})`, false],
      ['Cần thanh toán:', spec.qrPayload.amountText, true],
      ['Nội dung CK:', spec.qrPayload.memo, false],
    ];
    rows.forEach(([lbl, val, hi], rIdx) => {
      const ry = qy + 48 + rIdx * 50;
      ctx.fillStyle = '#475569'; ctx.font = '700 22px "Baloo 2", sans-serif';
      ctx.fillText(lbl, rowX + 248, ry);
      ctx.fillStyle = hi ? '#d61c38' : '#122359';
      ctx.font = hi ? '800 30px "Baloo 2", sans-serif' : '700 24px "Baloo 2", sans-serif';
      ctx.fillText(String(val), rowX + 430, ry, rowW - 454);
    });
  }

  drawKawaiiMeadowFooter(ctx, W, H, spec.wishText || 'Chúc các con học tốt!');
}
