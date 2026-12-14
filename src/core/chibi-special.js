// 3 Viral Classroom Visual Card Renderers: Weekly Timetable / 4-Meal Menu, Holiday Marked Calendar & Birthday Poster
import { roundBox, wrapLines } from './card-primitives.js';
import { drawKawaiiMeadowFooter, drawKawaiiTopScene } from './chibi-character.js';

export function renderGridScheduleCard(canvas, { signBadge = 'Lịch học', ribbonDate = '', teacherName = '', colHeaders = [], sections = [], wishText = 'Chúc các con tuần mới vui khỏe!' }) {
  const W = 1360, H = 1060;
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, W, H);

  drawKawaiiTopScene(ctx, W, { signText: signBadge, ribbonText: ribbonDate, teacherName, signFill: '#0284c7' });

  let y = 286;
  const gx = 38, gw = W - 76;
  for (const sec of sections) {
    const rows = sec.rows || [];
    const colCnt = colHeaders.length;
    const labelW = 148, cellW = (gw - labelW) / Math.max(1, colCnt);
    const rowH = sec.compact ? 54 : 62;
    const totalH = 48 + rows.length * rowH;

    roundBox(ctx, gx, y, gw, totalH, 22);
    ctx.fillStyle = sec.tint || '#f0f9ff'; ctx.fill();
    ctx.strokeStyle = sec.border || '#7dd3fc'; ctx.lineWidth = 3; ctx.stroke();

    // Header bar
    ctx.fillStyle = sec.headBg || '#0284c7';
    roundBox(ctx, gx, y, gw, 46, 20); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 22px "Baloo 2", sans-serif';
    ctx.fillText(sec.title || '', gx + labelW / 2, y + 24, labelW - 12);
    colHeaders.forEach((h, cIdx) => {
      ctx.fillText(h, gx + labelW + cIdx * cellW + cellW / 2, y + 24, cellW - 12);
    });

    rows.forEach((r, rIdx) => {
      const ry = y + 46 + rIdx * rowH;
      if (rIdx > 0) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(gx + 10, ry); ctx.lineTo(gx + gw - 10, ry); ctx.stroke();
      }
      ctx.fillStyle = '#0f172a'; ctx.font = '800 20px "Baloo 2", sans-serif';
      ctx.fillText(r.label, gx + labelW / 2, ry + rowH / 2 + 1, labelW - 14);
      r.cells.forEach((val, cIdx) => {
        const cx = gx + labelW + cIdx * cellW;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
        ctx.beginPath(); ctx.moveTo(cx, ry + 6); ctx.lineTo(cx, ry + rowH - 6); ctx.stroke();
        ctx.fillStyle = '#122359';
        ctx.font = '700 20px "Baloo 2", "Be Vietnam Pro", sans-serif';
        ctx.fillText(String(val || '—'), cx + cellW / 2, ry + rowH / 2 + 1, cellW - 16);
      });
    });
    y += totalH + 16;
  }

  drawKawaiiMeadowFooter(ctx, W, H, wishText);
}

export function renderHolidayCalendarCard(canvas, { signBadge = 'Nghỉ lễ', ribbonDate = '', teacherName = '', year = 2026, month = 12, offStart = 1, offEnd = 2, backDay = 3, notes = [], wishText = 'Chúc gia đình kỳ nghỉ an toàn, ấm áp!' }) {
  const W = 1080, H = 1320;
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, W, H);

  drawKawaiiTopScene(ctx, W, { signText: signBadge, ribbonText, teacherName, signFill: '#e11d48' });

  // Visual Monthly Calendar Sheet with Red Circles on Off-Days & Green Star on Return Day
  const cx = 64, cy = 292, cw = W - 128, ch = 486;
  roundBox(ctx, cx, cy, cw, ch, 30);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 4; ctx.stroke();

  roundBox(ctx, cx, cy, cw, 68, 28);
  ctx.fillStyle = '#fb7185'; ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 32px "Baloo 2", sans-serif';
  ctx.fillText(`LỊCH THÁNG ${String(month).padStart(2, '0')} / ${year}  (Đỏ: Nghỉ  •  Xanh ★: Đi học lại)`, cx + cw / 2, cy + 35, cw - 36);

  const dows = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const cellW = (cw - 40) / 7, cellH = 56;
  dows.forEach((d, i) => {
    ctx.fillStyle = i >= 5 ? '#e11d48' : '#334155';
    ctx.font = '800 22px "Baloo 2", sans-serif';
    ctx.fillText(d, cx + 20 + i * cellW + cellW / 2, cy + 96);
  });

  const firstJs = new Date(year, month - 1, 1).getDay();
  const offset = (firstJs + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const pos = offset + day - 1;
    const r = Math.floor(pos / 7), c = pos % 7;
    const dx = cx + 20 + c * cellW + cellW / 2;
    const dy = cy + 144 + r * cellH;
    const isOff = day >= offStart && day <= offEnd;
    const isBack = day === backDay;

    if (isOff || isBack) {
      ctx.beginPath(); ctx.arc(dx, dy, 24, 0, Math.PI * 2);
      ctx.fillStyle = isBack ? '#dcfce7' : '#ffe4e6'; ctx.fill();
      ctx.strokeStyle = isBack ? '#16a34a' : '#e11d48'; ctx.lineWidth = 3.5; ctx.stroke();
    }
    ctx.fillStyle = isBack ? '#15803d' : isOff ? '#be123c' : '#1e293b';
    ctx.font = isOff || isBack ? '800 25px "Baloo 2", sans-serif' : '700 23px "Baloo 2", sans-serif';
    ctx.fillText(isBack ? `★${day}` : String(day), dx, dy + 2);
  }

  let ny = cy + ch + 22;
  const cloudColors = [['#fff8c9', '#eab308'], ['#e7f4ff', '#38bdf8'], ['#eefbe1', '#65a30d']];
  notes.slice(0, 3).forEach((ln, idx) => {
    const [bg, bd] = cloudColors[idx % 3];
    roundBox(ctx, 56, ny, W - 112, 108, 32);
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = bd; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.fillStyle = '#122359'; ctx.textAlign = 'left';
    ctx.font = '800 29px "Baloo 2", sans-serif';
    const wLines = wrapLines(ctx, ln, W - 176).slice(0, 2);
    wLines.forEach((wl, wi) => ctx.fillText(wl, 88, ny + (wLines.length === 1 ? 58 : 38 + wi * 36)));
    ny += 122;
  });

  drawKawaiiMeadowFooter(ctx, W, H, wishText);
}

export function renderBirthdayMonthCard(canvas, { month = 12, className = 'Lớp 2A3', teacherName = 'Cô Hương', kids = [], wishText = 'Chúc các thiên thần nhỏ hay ăn chóng lớn, chăm ngoan!' }) {
  const W = 1080, H = 1280;
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  ctx.fillStyle = '#fff8fb'; ctx.fillRect(0, 0, W, H);

  drawKawaiiTopScene(ctx, W, {
    signText: 'Sinh nhật',
    ribbonText: `MỪNG SINH NHẬT CÁC BÉ THÁNG ${month} • ${className.toUpperCase()}`,
    teacherName,
    signFill: '#db2777',
  });

  // Cute 2-Tier Strawberry Birthday Cake Centerpiece
  const kx = W / 2, ky = 376;
  roundBox(ctx, kx - 95, ky, 190, 56, 16); ctx.fillStyle = '#fbcfe8'; ctx.fill(); ctx.strokeStyle = '#be185d'; ctx.lineWidth = 3; ctx.stroke();
  roundBox(ctx, kx - 64, ky - 44, 128, 46, 14); ctx.fillStyle = '#fef08a'; ctx.fill(); ctx.stroke();
  for (const cx0 of [kx - 28, kx, kx + 28]) {
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(cx0 - 4, ky - 70, 8, 26);
    ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(cx0, ky - 76, 7, 0, Math.PI * 2); ctx.fill();
  }

  const list = kids.length ? kids : [{ name: 'Chưa có bé nào ghi ngày sinh tháng này', dob: `Cô nhập Ngày sinh (DD/${String(month).padStart(2, '0')}/YYYY) ở Lớp Của Cô nhé!`, avatar: '🎂' }];
  const cols = list.length <= 2 ? 1 : 2;
  const cardW = cols === 1 ? 820 : 468, cardH = 124;
  let sy = 460;
  const palettes = [['#fff8c9', '#f59e0b'], ['#e7f4ff', '#38bdf8'], ['#eefbe1', '#84cc16'], ['#f7ebfd', '#c084fc']];

  list.slice(0, 10).forEach((k, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = cols === 1 ? (W - cardW) / 2 : 58 + col * (cardW + 28);
    const y = sy + row * (cardH + 20);
    const [bg, bd] = palettes[i % 4];
    roundBox(ctx, x, y, cardW, cardH, 32);
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = bd; ctx.lineWidth = 3.5; ctx.stroke();

    ctx.beginPath(); ctx.arc(x + 62, y + cardH / 2, 38, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 36px "Baloo 2", sans-serif';
    ctx.fillText(k.avatar || '🎂', x + 62, y + cardH / 2 + 2);

    ctx.textAlign = 'left'; ctx.fillStyle = '#122359';
    ctx.font = '800 29px "Baloo 2", sans-serif';
    ctx.fillText(k.name, x + 116, y + 48, cardW - 136);
    ctx.fillStyle = '#be185d'; ctx.font = '700 22px "Baloo 2", sans-serif';
    ctx.fillText(`Sinh nhật: ${k.dob || `Tháng ${month}`}`, x + 116, y + 86, cardW - 136);
  });

  drawKawaiiMeadowFooter(ctx, W, H, wishText);
}
