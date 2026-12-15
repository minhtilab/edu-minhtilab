// 3 Viral Classroom Visual Card Renderers v7.1.3: Bounded Dynamic Height Timetable / Menu, Holiday Calendar & Birthday Poster
import { presentCrispPreviewCanvas, roundBox, wrapLines } from './card-primitives.js';
import { getChibiTheme, registerCanvasChibiJob } from './chibi-assets.js';
import { drawKawaiiMeadowFooter, drawKawaiiTopScene } from './chibi-character.js';

export function renderGridScheduleCard(canvas, opts) {
  registerCanvasChibiJob(canvas, () => renderGridScheduleCard(canvas, opts));
  const { signBadge = 'Lịch học', ribbonDate = '', teacherName = '', colHeaders = [], sections = [], wishText = 'Chúc các con tuần mới vui khỏe!', chibiTheme = 'pink_aodai' } = opts;
  const theme = getChibiTheme(chibiTheme);
  const safeCols = colHeaders.slice(0, 7);
  const safeSecs = sections.slice(0, 4).map((sec) => ({ ...sec, rows: (sec.rows || []).slice(0, 12) }));
  const sectionsH = safeSecs.reduce((acc, sec) => acc + 52 + sec.rows.length * (sec.compact ? 60 : 70) + 18, 0);
  const W = 1520, H = Math.min(4096, Math.max(1140, 340 + sectionsH + 204));
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  ctx.fillStyle = theme.cardBg; ctx.fillRect(0, 0, W, H);

  drawKawaiiTopScene(ctx, W, { themeId: chibiTheme, cardBg: theme.cardBg, signText: signBadge, ribbonText: ribbonDate, teacherName, signFill: '#0284c7' });

  let y = 340;
  const gx = 36, gw = W - 72;
  for (const sec of safeSecs) {
    const rows = sec.rows;
    const colCnt = safeCols.length;
    const labelW = 160, cellW = (gw - labelW) / Math.max(1, colCnt);
    const rowH = sec.compact ? 60 : 70;
    const totalH = 52 + rows.length * rowH;

    roundBox(ctx, gx, y, gw, totalH, 26);
    ctx.fillStyle = sec.tint || '#f0f9ff'; ctx.fill();
    ctx.strokeStyle = sec.border || '#7dd3fc'; ctx.lineWidth = 3.5; ctx.stroke();

    ctx.fillStyle = sec.headBg || '#0284c7';
    roundBox(ctx, gx, y, gw, 50, 24); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 25px "Baloo 2", sans-serif';
    ctx.fillText(sec.title || '', gx + labelW / 2, y + 26, labelW - 14);
    safeCols.forEach((h, cIdx) => {
      ctx.fillText(h, gx + labelW + cIdx * cellW + cellW / 2, y + 26, cellW - 14);
    });

    rows.forEach((r, rIdx) => {
      const ry = y + 50 + rIdx * rowH;
      if (rIdx > 0) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(gx + 12, ry); ctx.lineTo(gx + gw - 12, ry); ctx.stroke();
      }
      ctx.fillStyle = '#0f172a'; ctx.font = '800 23px "Baloo 2", sans-serif';
      ctx.fillText(String(r.label || '').slice(0, 32), gx + labelW / 2, ry + rowH / 2 + 1, labelW - 16);
      (r.cells || []).slice(0, colCnt).forEach((val, cIdx) => {
        const cx = gx + labelW + cIdx * cellW;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
        ctx.beginPath(); ctx.moveTo(cx, ry + 6); ctx.lineTo(cx, ry + rowH - 6); ctx.stroke();
        ctx.fillStyle = '#122359';
        ctx.font = '700 23px "Baloo 2", "Be Vietnam Pro", sans-serif';
        ctx.fillText(String(val || '—').slice(0, 80), cx + cellW / 2, ry + rowH / 2 + 1, cellW - 18);
      });
    });
    y += totalH + 18;
  }

  drawKawaiiMeadowFooter(ctx, W, H, wishText, chibiTheme);
  presentCrispPreviewCanvas(canvas);
}

export function renderHolidayCalendarCard(canvas, opts) {
  registerCanvasChibiJob(canvas, () => renderHolidayCalendarCard(canvas, opts));
  const { signBadge = 'Nghỉ lễ', ribbonDate = '', teacherName = '', year = 2026, month = 12, offStart = 1, offEnd = 2, backDay = 3, notes = [], wishText = 'Chúc gia đình kỳ nghỉ an toàn, ấm áp!', chibiTheme = 'pink_aodai' } = opts;
  const theme = getChibiTheme(chibiTheme);
  const cleanNotes = notes.slice(0, 3).map((n) => String(n).slice(0, 240));
  const W = 1440, H = Math.min(4096, 924 + cleanNotes.length * 146 + 206);
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  ctx.fillStyle = theme.cardBg; ctx.fillRect(0, 0, W, H);

  drawKawaiiTopScene(ctx, W, { themeId: chibiTheme, cardBg: theme.cardBg, signText: signBadge, ribbonText: ribbonDate, teacherName, signFill: '#e11d48' });

  const cx = 56, cy = 340, cw = W - 112, ch = 560;
  roundBox(ctx, cx, cy, cw, ch, 36);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 4.5; ctx.stroke();

  roundBox(ctx, cx, cy, cw, 78, 34);
  ctx.fillStyle = '#fb7185'; ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 38px "Baloo 2", sans-serif';
  ctx.fillText(`LỊCH THÁNG ${String(month).padStart(2, '0')} / ${year}  (Đỏ: Nghỉ  •  Xanh ★: Đi học lại)`, cx + cw / 2, cy + 40, cw - 44);

  const dows = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const cellW = (cw - 48) / 7, cellH = 66;
  dows.forEach((d, i) => {
    ctx.fillStyle = i >= 5 ? '#e11d48' : '#334155';
    ctx.font = '800 28px "Baloo 2", sans-serif';
    ctx.fillText(d, cx + 24 + i * cellW + cellW / 2, cy + 112);
  });

  const firstJs = new Date(year, month - 1, 1).getDay();
  const offset = (firstJs + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const pos = offset + day - 1;
    const r = Math.floor(pos / 7), c = pos % 7;
    const dx = cx + 24 + c * cellW + cellW / 2, dy = cy + 168 + r * cellH;
    const isOff = day >= offStart && day <= offEnd, isBack = day === backDay;

    if (isOff || isBack) {
      ctx.beginPath(); ctx.arc(dx, dy, 29, 0, Math.PI * 2);
      ctx.fillStyle = isBack ? '#dcfce7' : '#ffe4e6'; ctx.fill();
      ctx.strokeStyle = isBack ? '#16a34a' : '#e11d48'; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.fillStyle = isBack ? '#15803d' : isOff ? '#be123c' : '#1e293b';
    ctx.font = isOff || isBack ? '800 30px "Baloo 2", sans-serif' : '700 28px "Baloo 2", sans-serif';
    ctx.fillText(isBack ? `★${day}` : String(day), dx, dy + 2);
  }

  let ny = cy + ch + 24;
  cleanNotes.forEach((ln, idx) => {
    const th = theme.rows[idx % theme.rows.length];
    roundBox(ctx, 44, ny, W - 88, 130, 42);
    ctx.fillStyle = th.bgTop; ctx.fill();
    ctx.strokeStyle = th.border; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#122359'; ctx.textAlign = 'center';
    ctx.font = '800 36px "Baloo 2", sans-serif';
    const wLines = wrapLines(ctx, ln, W - 180).slice(0, 2);
    wLines.forEach((wl, wi) => ctx.fillText(wl, W / 2, ny + (wLines.length === 1 ? 68 : 44 + wi * 44)));
    ny += 146;
  });

  drawKawaiiMeadowFooter(ctx, W, H, wishText, chibiTheme);
  presentCrispPreviewCanvas(canvas);
}

export function renderBirthdayMonthCard(canvas, opts) {
  registerCanvasChibiJob(canvas, () => renderBirthdayMonthCard(canvas, opts));
  const { month = 12, className = 'Lớp 2A3', teacherName = 'Cô Hương', kids = [], wishText = 'Chúc các con thêm tuổi mới chăm ngoan!', chibiTheme = 'pink_aodai' } = opts;
  const cardBg = '#fff8fb';
  const list = kids.length ? kids : [{ name: 'Chưa có bé nào ghi ngày sinh tháng này', dob: `Cô nhập Ngày sinh (DD/${String(month).padStart(2, '0')}/YYYY) ở Lớp Của Cô nhé!`, avatar: '🎂' }];
  const cols = list.length <= 2 ? 1 : 2;
  const rowsCnt = Math.ceil(Math.min(10, list.length) / cols);
  const W = 1440, H = Math.min(4096, Math.max(1180, 520 + rowsCnt * 172 + 206));
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  ctx.fillStyle = cardBg; ctx.fillRect(0, 0, W, H);

  drawKawaiiTopScene(ctx, W, {
    themeId: chibiTheme, cardBg,
    signText: 'Sinh nhật',
    ribbonText: `MỪNG SINH NHẬT CÁC BÉ THÁNG ${month} • ${className.toUpperCase()}`,
    teacherName, signFill: '#db2777',
  });

  const kx = W / 2, ky = 424;
  roundBox(ctx, kx - 116, ky, 232, 66, 20); ctx.fillStyle = '#fbcfe8'; ctx.fill(); ctx.strokeStyle = '#be185d'; ctx.lineWidth = 3.6; ctx.stroke();
  roundBox(ctx, kx - 78, ky - 52, 156, 54, 16); ctx.fillStyle = '#fef08a'; ctx.fill(); ctx.stroke();
  for (const cx0 of [kx - 34, kx, kx + 34]) {
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(cx0 - 5, ky - 82, 10, 30);
    ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(cx0, ky - 90, 8, 0, Math.PI * 2); ctx.fill();
  }

  const theme = getChibiTheme(chibiTheme);
  const cardW = cols === 1 ? 1120 : 650, cardH = 152, sy = 518;
  list.slice(0, 10).forEach((k, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = cols === 1 ? (W - cardW) / 2 : 54 + col * (cardW + 32), y = sy + row * (cardH + 20);
    const th = theme.rows[i % theme.rows.length];
    roundBox(ctx, x, y, cardW, cardH, 42);
    ctx.fillStyle = th.bgTop; ctx.fill();
    ctx.strokeStyle = th.border; ctx.lineWidth = 4; ctx.stroke();

    ctx.beginPath(); ctx.arc(x + 76, y + cardH / 2, 46, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 44px "Baloo 2", sans-serif';
    ctx.fillText(k.avatar || '🎂', x + 76, y + cardH / 2 + 2);

    ctx.textAlign = 'left'; ctx.fillStyle = '#122359';
    ctx.font = '800 37px "Baloo 2", sans-serif';
    ctx.fillText(String(k.name || '').slice(0, 80), x + 142, y + 58, cardW - 166);
    ctx.fillStyle = '#be185d'; ctx.font = '700 28px "Baloo 2", sans-serif';
    ctx.fillText(`Sinh nhật: ${String(k.dob || `Tháng ${month}`).slice(0, 60)}`, x + 142, y + 106, cardW - 166);
  });

  drawKawaiiMeadowFooter(ctx, W, H, wishText, chibiTheme);
  presentCrispPreviewCanvas(canvas);
}
