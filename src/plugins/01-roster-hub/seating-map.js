// Interactive Vietnamese 4-Group Double-Desk Seating Chart (Teacher's Podium Bottom-Right View + Ultra-HD Chibi PNG Export)
import { copyOrShareCard, roundBox } from '../../core/card-primitives.js';
import { ensureChibiImagesLoaded, getChibiTheme } from '../../core/chibi-assets.js';
import { drawKawaiiMeadowFooter, drawKawaiiTopScene } from '../../core/chibi-character.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';

const GROUP_BG = ['#fff8c9', '#e7f4ff', '#eefbe1', '#f7ebfd'];
const GROUP_BD = ['#eab308', '#38bdf8', '#84cc16', '#c084fc'];

export function renderSeatingMapHtml(cls, swapSourceId) {
  const byGroup = [1, 2, 3, 4].map((g) => cls.students.map((st, idx) => ({ st, idx })).filter((x) => (x.st.groupNo || 1) === g));
  const maxPairs = Math.max(2, ...byGroup.map((arr) => Math.ceil(arr.length / 2)));

  return `
    <div style="background:#fffdf7;border:2px solid #f9a8d4;border-radius:16px;padding:14px;margin-top:12px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <div>
          <div style="font-weight:700;font-size:15px;color:#be185d;">🪑 Sơ đồ chỗ ngồi bàn đôi 4 Tổ (Góc nhìn từ bục giảng nhìn xuống lớp)</div>
          <div style="font-size:12.5px;color:#64748b;">Chạm vào 2 học sinh bất kỳ để đổi chỗ ngồi cho nhau • Xuất ảnh gửi GV bộ môn</div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <button type="button" class="zaui-btn zaui-btn-sm" id="btn-seat-alt">Xen kẽ Nam – Nữ</button>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-seat-png">${svgIcon('download', 14)} Tải Ảnh Sơ Đồ Chibi (.PNG)</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:10px;">
        ${[0, 1, 2, 3].map((gIdx) => {
          const list = byGroup[gIdx];
          const pairs = [];
          for (let p = maxPairs - 1; p >= 0; p--) pairs.push([list[p * 2] || null, list[p * 2 + 1] || null, p + 1]);
          return `
            <div style="background:${GROUP_BG[gIdx]};border:2px solid ${GROUP_BD[gIdx]};border-radius:12px;padding:9px;">
              <div style="text-align:center;font-weight:700;font-size:13px;color:#1e293b;margin-bottom:6px;">DÃY TỔ ${gIdx + 1} (${list.length} bé)</div>
              ${pairs.map(([a, b, rowNo]) => `
                <div style="background:#ffffff;border:1.5px dashed ${GROUP_BD[gIdx]};border-radius:9px;padding:5px;margin-bottom:6px;">
                  <div style="font-size:10.5px;color:#94a3b8;text-align:center;margin-bottom:3px;">Bàn ${rowNo} ${rowNo === 1 ? '(Đầu dãy)' : ''}</div>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
                    ${[a, b].map((slot) => slot ? `
                      <button type="button" data-seat-id="${escHtml(slot.st.id)}" style="border:1.5px solid ${swapSourceId === slot.st.id ? '#ec2677' : '#cbd5e1'};background:${swapSourceId === slot.st.id ? '#ffe4e6' : '#f8fafc'};border-radius:7px;padding:5px 4px;font-size:12px;font-weight:700;color:#0f172a;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="Bấm để đổi chỗ: ${escHtml(slot.st.name)}">
                        ${escHtml(slot.st.avatar || '🌸')} ${escHtml(slot.st.name.split(' ').slice(-2).join(' '))}
                      </button>` : `<div style="border:1px dotted #e2e8f0;border-radius:7px;padding:5px;font-size:11px;color:#cbd5e1;text-align:center;">Trống</div>`).join('')}
                  </div>
                </div>`).join('')}
            </div>`;
        }).join('')}
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding:8px 14px;background:#e0f2fe;border:1.5px solid #7dd3fc;border-radius:10px;font-size:13px;font-weight:700;color:#0369a1;">
        <span>🚪 Cửa lớp / Bảng xanh phía dưới</span>
        <span style="background:#ffffff;padding:4px 12px;border-radius:8px;border:1.5px solid #0284c7;">👩‍🏫 BÀN GIÁO VIÊN (${escHtml(cls.teacherName)})</span>
      </div>
      <canvas id="seat-export-canvas" style="display:none;"></canvas>
    </div>`;
}

export function bindSeatingMapEvents(container, seatState, rerender, showToast) {
  container.querySelectorAll('[data-seat-id]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const clickedId = btn.dataset.seatId;
      if (!seatState.swapId) {
        seatState.swapId = clickedId; rerender();
        showToast('Hãy chạm vào học sinh thứ 2 để đổi chỗ ngồi!');
        return;
      }
      if (seatState.swapId === clickedId) { seatState.swapId = null; rerender(); return; }
      const firstId = seatState.swapId;
      seatState.swapId = null;
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        const i1 = c.students.findIndex((s) => s.id === firstId), i2 = c.students.findIndex((s) => s.id === clickedId);
        if (i1 >= 0 && i2 >= 0) {
          const g1 = c.students[i1].groupNo;
          c.students[i1].groupNo = c.students[i2].groupNo; c.students[i2].groupNo = g1;
          const tmp = c.students[i1]; c.students[i1] = c.students[i2]; c.students[i2] = tmp;
        }
      }, { undoLabel: 'Đã đổi chỗ ngồi 2 học sinh' });
      rerender(); showToast('Đã đổi chỗ ngồi thành công!');
    })
  );

  const altBtn = container.querySelector('#btn-seat-alt');
  if (altBtn) altBtn.addEventListener('click', () => {
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      const boys = c.students.filter((s) => s.gender === 'Nam'), girls = c.students.filter((s) => s.gender !== 'Nam');
      const mixed = [];
      for (let i = 0; i < Math.max(boys.length, girls.length); i++) { if (girls[i]) mixed.push(girls[i]); if (boys[i]) mixed.push(boys[i]); }
      mixed.forEach((s, idx) => { s.groupNo = (Math.floor(idx / 2) % 4) + 1; });
      c.students = mixed;
    }, { undoLabel: 'Đã xếp bàn đôi xen kẽ Nam – Nữ' });
    rerender(); showToast('Đã tự động xếp bàn đôi xen kẽ Nam – Nữ cho 4 Tổ!');
  });

  const pngBtn = container.querySelector('#btn-seat-png');
  if (pngBtn) pngBtn.addEventListener('click', async () => {
    await ensureChibiImagesLoaded();
    const cls = getActiveClass(), cv = container.querySelector('#seat-export-canvas');
    const themeId = cls.chibiTheme || 'pink_aodai', theme = getChibiTheme(themeId);
    const W = 1520, H = 1160, ctx = cv.getContext('2d');
    cv.width = W; cv.height = H;
    ctx.fillStyle = theme.cardBg; ctx.fillRect(0, 0, W, H);
    drawKawaiiTopScene(ctx, W, { themeId, cardBg: theme.cardBg, signText: 'Sơ đồ lớp', ribbonText: `SƠ ĐỒ CHỖ NGỒI 4 TỔ • ${cls.className.toUpperCase()} (${cls.schoolName.toUpperCase()})`, teacherName: cls.teacherName, signFill: '#0284c7' });

    const byG = [1, 2, 3, 4].map((g) => cls.students.filter((s) => (s.groupNo || 1) === g));
    const maxP = Math.max(2, ...byG.map((a) => Math.ceil(a.length / 2)));
    const colW = 346, startX = 42;
    byG.forEach((list, g) => {
      const x = startX + g * (colW + 18), y = 338, h = 584;
      roundBox(ctx, x, y, colW, h, 26); ctx.fillStyle = GROUP_BG[g]; ctx.fill(); ctx.strokeStyle = GROUP_BD[g]; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.fillStyle = '#122359'; ctx.textAlign = 'center'; ctx.font = '800 28px "Baloo 2", sans-serif';
      ctx.fillText(`TỔ ${g + 1}`, x + colW / 2, y + 38);
      const deskH = Math.min(88, Math.floor((h - 66) / maxP) - 8);
      for (let p = maxP - 1, row = 0; p >= 0; p--, row++) {
        const dy = y + 56 + row * (deskH + 8);
        roundBox(ctx, x + 12, dy, colW - 24, deskH, 16); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
        [list[p * 2], list[p * 2 + 1]].forEach((st, side) => {
          ctx.fillStyle = st ? '#0f172a' : '#cbd5e1'; ctx.font = '700 20px "Baloo 2", sans-serif';
          const short = st ? `${st.avatar || ''} ${st.name.split(' ').slice(-2).join(' ')}` : 'Trống';
          ctx.fillText(short, x + 16 + side * ((colW - 32) / 2) + (colW - 32) / 4, dy + deskH / 2 + 7, (colW - 44) / 2);
        });
      }
    });
    roundBox(ctx, W - 470, 934, 428, 56, 18); ctx.fillStyle = '#e0f2fe'; ctx.fill(); ctx.strokeStyle = '#0284c7'; ctx.stroke();
    ctx.fillStyle = '#0369a1'; ctx.font = '800 24px "Baloo 2", sans-serif';
    ctx.fillText(`BÀN GIÁO VIÊN: ${cls.teacherName}`, W - 256, 970, 400);
    drawKawaiiMeadowFooter(ctx, W, H, 'Lớp học đoàn kết – Chăm ngoan!', themeId);
    showToast(await copyOrShareCard(cv, `So_Do_Cho_Ngoi_${cls.className.replace(/\s+/g, '_')}.png`, 'download'));
  });
}
