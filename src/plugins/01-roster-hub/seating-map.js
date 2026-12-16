// Interactive Vietnamese 4-Group Double-Desk Seating Chart v7.1.9 (Empty-Class Guards, 2-Line Names & Ultra-HD Chibi PNG)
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
    <section class="zaui-card">
      <div class="zaui-card-title">
        <div>
          <div>Sơ đồ chỗ ngồi bàn đôi 4 Tổ (Góc nhìn từ bục giảng nhìn xuống lớp)</div>
          <div class="edu-st-meta">Chạm vào 2 học sinh bất kỳ để đổi chỗ ngồi cho nhau • Xuất ảnh gửi giáo viên bộ môn</div>
        </div>
        <div class="u-flex-wrap">
          <button type="button" class="zaui-btn zaui-btn-sm" id="btn-seat-alt">Xen kẽ Nam – Nữ</button>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-seat-png">${svgIcon('download', 14)} Tải Ảnh Sơ Đồ Chibi (.PNG)</button>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" id="btn-seat-close" aria-label="Đóng sơ đồ chỗ ngồi">${svgIcon('close', 16)}</button>
        </div>
      </div>

      <div class="edu-seat-grid">
        ${[0, 1, 2, 3].map((gIdx) => {
          const list = byGroup[gIdx], pairs = [];
          for (let p = maxPairs - 1; p >= 0; p--) pairs.push([list[p * 2] || null, list[p * 2 + 1] || null, p + 1]);
          return `
            <div class="edu-seat-col">
              <div class="u-text-accent u-mb-8">DÃY TỔ ${gIdx + 1} (${list.length} bé)</div>
              ${pairs.map(([a, b, rowNo]) => `
                <div class="edu-seat-desk">
                  <div class="u-text-muted u-mb-8">Bàn ${rowNo}${rowNo === 1 ? ' (Đầu dãy)' : ''}</div>
                  <div class="u-grid-2">
                    ${[a, b].map((slot) => slot ? `
                      <button type="button" class="edu-seat-slot ${swapSourceId === slot.st.id ? 'is-swapping' : ''}" data-seat-id="${escHtml(slot.st.id)}" title="Bấm để đổi chỗ: ${escHtml(slot.st.name)}">
                        ${escHtml(slot.st.name.split(' ').slice(-2).join(' '))}
                      </button>` : `<div class="edu-seat-slot is-empty u-text-muted">Trống</div>`).join('')}
                  </div>
                </div>`).join('')}
            </div>`;
        }).join('')}
      </div>

      <div class="edu-callout edu-callout-info u-flex-between u-mt-12">
        <span>Cửa lớp / Bảng viết phía dưới</span>
        <strong>BÀN GIÁO VIÊN (${escHtml(cls.teacherName)})</strong>
      </div>
      <canvas id="seat-export-canvas" class="u-hidden"></canvas>
    </section>`;
}

export function bindSeatingMapEvents(container, seatState, rerender, showToast) {
  container.querySelector('#btn-seat-close')?.addEventListener('click', () => { seatState.mode = ''; rerender(); });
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

  container.querySelector('#btn-seat-alt')?.addEventListener('click', () => {
    if (!getActiveClass().students.length) {
      showToast('Lớp chưa có học sinh để xếp sơ đồ chỗ ngồi!');
      return;
    }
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

  container.querySelector('#btn-seat-png')?.addEventListener('click', async () => {
    if (!getActiveClass().students.length) {
      showToast('Lớp chưa có học sinh để xuất ảnh sơ đồ chỗ ngồi!');
      return;
    }
    await ensureChibiImagesLoaded();
    const cls = getActiveClass(), cv = container.querySelector('#seat-export-canvas');
    const themeId = cls.chibiTheme || 'pink_aodai', theme = getChibiTheme(themeId);
    const W = 1520, H = 1160, ctx = cv.getContext('2d');
    cv.width = W; cv.height = H;
    ctx.fillStyle = theme.cardBg; ctx.fillRect(0, 0, W, H);
    drawKawaiiTopScene(ctx, W, { themeId, cardBg: theme.cardBg, signText: 'Sơ đồ lớp', ribbonText: `SƠ ĐỒ CHỖ NGỒI 4 TỔ • ${cls.className.toUpperCase()} (${cls.schoolName.toUpperCase()})`, teacherName: cls.teacherName, signFill: '#0284c7' });

    const byG = [1, 2, 3, 4].map((g) => cls.students.filter((s) => (s.groupNo || 1) === g));
    const maxP = Math.max(2, ...byG.map((a) => Math.ceil(a.length / 2))), colW = 346, startX = 42;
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
