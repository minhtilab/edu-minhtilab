// Interactive Vietnamese 4-Group Double-Desk Seating Chart v7.2.0 (Don't-Group-Together Solver, Compact ? Help & Chibi PNG)
import { copyOrShareCard, roundBox } from '../../core/card-primitives.js';
import { ensureChibiImagesLoaded, getChibiTheme } from '../../core/chibi-assets.js';
import { drawKawaiiMeadowFooter, drawKawaiiTopScene } from '../../core/chibi-character.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { areStudentsSeparated, arrangeDoubleDesksRespectingPairs, bindPairRuleBarEvents, renderPairRuleBarHtml } from './pair-rules.js';

const GROUP_BG = ['#fff8c9', '#e7f4ff', '#eefbe1', '#f7ebfd'];
const GROUP_BD = ['#eab308', '#38bdf8', '#84cc16', '#c084fc'];

export function renderSeatingMapHtml(cls, swapSourceId, seatHelpOpen = false) {
  const byGroup = [1, 2, 3, 4].map((g) => cls.students.map((st, idx) => ({ st, idx })).filter((x) => (x.st.groupNo || 1) === g));
  const maxPairs = Math.max(2, ...byGroup.map((arr) => Math.ceil(arr.length / 2)));
  const showGuide = cls.isSampleSeed || seatHelpOpen;

  return `
    <section class="zaui-card">
      <div class="zaui-card-title">
        <div class="u-flex-wrap">
          <span>Sơ đồ chỗ ngồi bàn đôi 4 Tổ</span>
          ${!cls.isSampleSeed ? `<button type="button" class="zaui-btn zaui-btn-sm edu-help-btn" id="btn-seat-help" aria-expanded="${seatHelpOpen}" aria-label="Xem hướng dẫn sơ đồ chỗ ngồi" title="Hướng dẫn xếp chỗ">?</button>` : ''}
        </div>
        <div class="u-flex-wrap">
          <button type="button" class="zaui-btn zaui-btn-sm" id="btn-seat-alt">Xen kẽ Nam – Nữ & Tách cặp</button>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-seat-png">${svgIcon('download', 14)} Tải Ảnh Sơ Đồ (.PNG)</button>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" id="btn-seat-close" aria-label="Đóng sơ đồ chỗ ngồi">${svgIcon('close', 16)}</button>
        </div>
      </div>

      ${showGuide ? `<div class="edu-callout edu-callout-info u-mb-12">Góc nhìn từ bục giảng nhìn xuống lớp: chạm vào 2 học sinh bất kỳ để đổi chỗ cho nhau, hoặc đánh dấu <b>Tách cặp nói chuyện</b> để máy tự xếp khác bàn đôi.</div>` : ''}
      ${renderPairRuleBarHtml(cls)}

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

      <div class="u-flex-between u-pt-divider u-text-muted">
        <span>Cửa lớp / Bảng viết phía dưới</span>
        <strong class="u-text-accent">BÀN GIÁO VIÊN (${escHtml(cls.teacherName)})</strong>
      </div>
      <canvas id="seat-export-canvas" class="u-hidden"></canvas>
    </section>`;
}

export function bindSeatingMapEvents(container, seatState, rerender, showToast) {
  bindPairRuleBarEvents(container, rerender, showToast);
  container.querySelector('#btn-seat-help')?.addEventListener('click', () => { seatState.seatHelp = !seatState.seatHelp; rerender(); });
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
      let pairWarn = false;
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        const i1 = c.students.findIndex((s) => s.id === firstId), i2 = c.students.findIndex((s) => s.id === clickedId);
        if (i1 >= 0 && i2 >= 0) {
          const g1 = c.students[i1].groupNo;
          c.students[i1].groupNo = c.students[i2].groupNo; c.students[i2].groupNo = g1;
          const tmp = c.students[i1]; c.students[i1] = c.students[i2]; c.students[i2] = tmp;
          for (const g of [1, 2, 3, 4]) {
            const gList = c.students.filter((s) => (s.groupNo || 1) === g);
            for (let p = 0; p < gList.length; p += 2) {
              if (gList[p + 1] && areStudentsSeparated(c, gList[p].id, gList[p + 1].id)) pairWarn = true;
            }
          }
        }
      }, { undoLabel: 'Đã đổi chỗ ngồi 2 học sinh' });
      rerender();
      showToast(pairWarn ? 'Đã đổi chỗ — Lưu ý: có cặp ngồi cùng bàn đang nằm trong danh sách cần tách!' : 'Đã đổi chỗ ngồi thành công!');
    })
  );

  container.querySelector('#btn-seat-alt')?.addEventListener('click', () => {
    if (!getActiveClass().students.length) { showToast('Lớp chưa có học sinh để xếp sơ đồ chỗ ngồi!'); return; }
    let info = { unresolvedDeskCount: 0 };
    mutateRoster((st) => {
      const c = st.classes.find((x) => x.id === st.activeClassId);
      info = arrangeDoubleDesksRespectingPairs(c, { alternateGender: true });
    }, { undoLabel: 'Đã xếp bàn đôi xen kẽ Nam – Nữ & tách cặp' });
    rerender();
    showToast(info.unresolvedDeskCount ? `Đã xếp bàn đôi tối đa — còn ${info.unresolvedDeskCount} cặp chưa tách bàn được do sĩ số ít!` : 'Đã tự động xếp bàn đôi xen kẽ Nam – Nữ & tách cặp nói chuyện riêng!');
  });

  container.querySelector('#btn-seat-png')?.addEventListener('click', async () => {
    if (!getActiveClass().students.length) { showToast('Lớp chưa có học sinh để xuất ảnh sơ đồ chỗ ngồi!'); return; }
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
