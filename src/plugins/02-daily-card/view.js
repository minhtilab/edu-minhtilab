// Kawaii Chibi Zalo & eNetViet Card Studio v6.0: 4 Watercolor Chibi Themes, Dynamic 1..8-Row Layout & Daily Specials
import { copyOrShareCard, renderStandardCard } from '../../core/card-renderer.js';
import { CHIBI_THEME_LIST } from '../../core/chibi-assets.js';
import { shortTeacherBookLabel } from '../../core/chibi-character.js';
import { SGK_DAILY_TEMPLATES } from '../../core/comment-composer.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { DAILY_PRESETS, formatVnFullDate } from '../../core/seed-data.js';
import { bindDailyIngestAndEnetViet, renderDailyIngestToolbarHtml } from './ingest-enetviet.js';
import { DEFAULT_TIMETABLES, drawSpecialCardToCanvas, HOLIDAY_PRESETS, renderSpecialEditorHtml } from './special-panes.js';

function buildHonorRollLines(cls, fallbackLines) {
  const top = [...cls.students].sort((a, b) => (b.stars || 0) - (a.stars || 0)).slice(0, 5);
  if (!top.length || !top.some((s) => (s.stars || 0) > 0)) return fallbackLines;
  const names = top.filter((s) => (s.stars || 0) > 0).map((s) => `${s.name} (${s.stars}★)`).join(', ');
  return [`Gương mặt tiêu biểu dẫn đầu Sao thi đua tuần này: (${names}).`, ...fallbackLines];
}

export function mount(container, { showToast }) {
  const cls = getActiveClass();
  const presets = DAILY_PRESETS[cls.level] || DAILY_PRESETS.tieuhoc;
  let cardKind = 'daily', activePreset = presets[0], bwPrint = false;

  const state = {
    signBadge: activePreset.signBadge || 'Dặn dò',
    ribbonDate: formatVnFullDate(),
    teacherShort: shortTeacherBookLabel(cls.teacherName),
    wishText: activePreset.wishText || 'Chúc các con học tốt!',
    linesRaw: activePreset.lines.join('\n'),
    schedSub: cls.level === 'mamnon' ? 'THỰC ĐƠN DINH DƯỠNG TUẦN' : 'THỜI KHÓA BIỂU 2 BUỔI',
    tkbAm: DEFAULT_TIMETABLES.tieuhoc.morning,
    tkbPm: DEFAULT_TIMETABLES.tieuhoc.afternoon,
    menuRaw: DEFAULT_TIMETABLES.mamnon_winter,
    holBadge: 'Nghỉ lễ', holYm: '2026-01', holStart: 1, holEnd: 1, holBack: 2,
    holNotes: HOLIDAY_PRESETS.tet_dl.notes.join('\n'),
    bdayMonth: new Date().getMonth() + 1,
    bdayWish: 'Chúc các con tuổi mới chăm ngoan, học giỏi!',
  };

  function render() {
    const curCls = getActiveClass();
    const curTheme = curCls.chibiTheme || 'pink_aodai';
    container.innerHTML = `
      <section class="zaui-card" data-webmcp-tool="render_daily_classroom_notice_card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
          <div class="zaui-seg-row">
            <button type="button" class="zaui-seg-pill ${cardKind === 'daily' ? 'is-active' : ''}" data-kind="daily">🌸 1. Phiếu Dặn Dò Chibi</button>
            <button type="button" class="zaui-seg-pill ${cardKind === 'schedule' ? 'is-active' : ''}" data-kind="schedule">📅 2. ${curCls.level === 'mamnon' ? 'Thực Đơn 4 Bữa' : 'Thời Khóa Biểu'}</button>
            <button type="button" class="zaui-seg-pill ${cardKind === 'holiday' ? 'is-active' : ''}" data-kind="holiday">🗓️ 3. Lịch Nghỉ Lễ / Sự Kiện</button>
            <button type="button" class="zaui-seg-pill ${cardKind === 'birthday' ? 'is-active' : ''}" data-kind="birthday">🎂 4. Sinh Nhật Tháng</button>
          </div>
          ${cardKind === 'daily' ? `<button type="button" class="zaui-seg-pill ${bwPrint ? 'is-active' : ''}" id="toggle-bw-btn">In trắng đen: ${bwPrint ? 'Bật' : 'Tắt'}</button>` : ''}
        </div>
        ${cardKind === 'daily' ? `
          <div class="bw-circle-grid" style="margin-top:12px;">
            ${presets.map((p) => `<button type="button" class="bw-circle-item" data-preset="${escHtml(p.id)}"><span class="bw-circle-icon" style="background:${p.bg};color:${p.fg};">${svgIcon(p.icon, 21)}</span><span class="bw-circle-label">${escHtml(p.label)}</span></button>`).join('')}
          </div>
          ${curCls.level === 'tieuhoc' ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
            ${[['kntt', 'Mẫu SGK Kết nối tri thức'], ['canhdieu', 'Mẫu SGK Cánh Diều'], ['ctst', 'Mẫu SGK Chân trời sáng tạo']]
              .map(([code, lbl]) => `<button type="button" class="zaui-seg-pill ${curCls.textbook === code ? 'is-active' : ''}" style="min-height:30px;padding:4px 10px;font-size:12px;" data-sgk="${code}">${lbl}</button>`).join('')}
          </div>` : ''}` : ''}
      </section>

      <div class="bw-workspace-split">
        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>Soạn nội dung (100% chuẩn chính tả Tiếng Việt)</span>
            <span style="font-size:12px;color:#be185d;font-weight:700;">Co giãn tự động 1..8 bài</span>
          </div>
          ${cardKind === 'daily' ? `
            ${renderDailyIngestToolbarHtml(curCls)}
            <div class="zaui-form-stack">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <label class="zaui-field"><span class="zaui-label">Chữ trên bảng gỗ treo</span><input id="dc-sign" class="zaui-input" value="${escHtml(state.signBadge)}" placeholder="Dặn dò" /></label>
                <label class="zaui-field"><span class="zaui-label">Tên cô trên bìa sổ</span><input id="dc-book" class="zaui-input" value="${escHtml(state.teacherShort)}" placeholder="Cô Linh" /></label>
              </div>
              <label class="zaui-field"><span class="zaui-label">Băng Thứ / Ngày</span><input id="dc-sub" class="zaui-input" value="${escHtml(state.ribbonDate)}" /></label>
              <label class="zaui-field"><span class="zaui-label">Các mục dặn dò (Mỗi dòng 1 khung • Gõ 3 dòng tự co khít 3 khung, không để trắng!)</span>
                <textarea id="dc-lines" class="zaui-textarea" rows="5">${escHtml(state.linesRaw)}</textarea>
              </label>
              <label class="zaui-field"><span class="zaui-label">Lời chúc viết tay dưới bãi cỏ</span><input id="dc-wish" class="zaui-input" value="${escHtml(state.wishText)}" /></label>
            </div>` : renderSpecialEditorHtml(cardKind, curCls, state)}
        </section>

        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>Mẫu hoạ sĩ Kawaii Chibi Ultra-HD</span>
            <span style="font-size:12.5px;color:var(--teal-save);font-weight:700;">1440px sắc nét • 0% lỗi dấu</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;" role="group" aria-label="Chọn mẫu nhân vật Chibi">
            ${CHIBI_THEME_LIST.map((th) => `<button type="button" class="zaui-seg-pill ${curTheme === th.id && !(cardKind === 'daily' && bwPrint) ? 'is-active' : ''}" style="min-height:32px;padding:4px 10px;font-size:12.5px;" data-chibi-theme="${th.id}">${escHtml(th.label)}</button>`).join('')}
          </div>
          <div class="edu-canvas-mat">
            <canvas id="dc-canvas" style="width:100%;height:auto;border-radius:12px;display:block;"></canvas>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
            <button type="button" class="zaui-btn zaui-btn-primary" style="flex:1;" id="dc-copy-btn">${svgIcon('copy', 17)} Copy Ảnh Zalo</button>
            ${cardKind === 'daily' ? `<button type="button" class="zaui-btn" id="dc-enetviet-btn" title="Copy văn bản thông báo đẩy chuẩn eNetViet">📋 Copy chữ eNetViet</button>` : ''}
            <button type="button" class="zaui-btn" id="dc-share-btn">${svgIcon('share', 17)} Zalo ĐT</button>
            <button type="button" class="zaui-btn" id="dc-dl-btn">${svgIcon('download', 17)} Tải PNG</button>
          </div>
        </section>
      </div>`;

    const canvas = container.querySelector('#dc-canvas');
    const redraw = () => {
      const cNow = getActiveClass();
      if (cardKind !== 'daily') { drawSpecialCardToCanvas(canvas, cardKind, cNow, state); return; }
      const lines = state.linesRaw.split(/\r?\n/).map((s) => s.replace(/^[-•*+\d.)]+\s*/, '').trim()).filter(Boolean);
      renderStandardCard(canvas, {
        topHeader: `${cNow.schoolName} • ${cNow.className}`,
        signBadge: state.signBadge, ribbonDate: state.ribbonDate, teacherShort: state.teacherShort,
        title: `${state.signBadge.toUpperCase()} — ${cNow.className.toUpperCase()}`,
        subHeader: state.ribbonDate, lines, wishText: state.wishText,
        footerSign: `Trân trọng — ${cNow.teacherName} (${cNow.className})`,
        accentColor: activePreset.fg, chibiTheme: cNow.chibiTheme || 'pink_aodai', bwPrint,
      });
    };

    if (document.fonts?.ready) document.fonts.ready.then(redraw); else redraw();

    bindDailyIngestAndEnetViet(container, { cls: curCls, state, onUpdated: render, showToast });
    container.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => { cardKind = b.dataset.kind; render(); }));
    container.querySelectorAll('[data-chibi-theme]').forEach((b) => b.addEventListener('click', () => {
      bwPrint = false;
      mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).chibiTheme = b.dataset.chibiTheme; });
      render();
    }));
    container.querySelector('#toggle-bw-btn')?.addEventListener('click', () => { bwPrint = !bwPrint; render(); });
    container.querySelectorAll('[data-preset]').forEach((btn) => btn.addEventListener('click', () => {
      const found = presets.find((p) => p.id === btn.dataset.preset);
      if (!found) return;
      activePreset = found; state.signBadge = found.signBadge || 'Dặn dò'; state.ribbonDate = found.subtitle;
      state.wishText = found.wishText || 'Chúc các con học tốt!';
      state.linesRaw = (found.id === 'saotuan' ? buildHonorRollLines(getActiveClass(), found.lines) : found.lines).join('\n');
      render();
    }));
    container.querySelectorAll('[data-sgk]').forEach((btn) => btn.addEventListener('click', () => {
      const sgk = btn.dataset.sgk, tpl = SGK_DAILY_TEMPLATES[sgk];
      if (!tpl) return;
      mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).textbook = sgk; });
      state.signBadge = 'Dặn dò'; state.ribbonDate = `${formatVnFullDate()} • SGK ${tpl.name}`; state.linesRaw = tpl.lines.join('\n');
      render();
    }));

    const bind = (sel, key, isNum = false) => {
      const el = container.querySelector(sel);
      if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', (e) => { state[key] = isNum ? Number(e.target.value) || 1 : e.target.value; redraw(); });
    };
    bind('#dc-sign', 'signBadge'); bind('#dc-book', 'teacherShort'); bind('#dc-sub', 'ribbonDate'); bind('#dc-lines', 'linesRaw'); bind('#dc-wish', 'wishText');
    bind('#sp-sched-sub', 'schedSub'); bind('#sp-tkb-am', 'tkbAm'); bind('#sp-tkb-pm', 'tkbPm'); bind('#sp-menu-area', 'menuRaw');
    bind('#hol-badge', 'holBadge'); bind('#hol-ym', 'holYm'); bind('#hol-s', 'holStart', true); bind('#hol-e', 'holEnd', true); bind('#hol-b', 'holBack', true); bind('#hol-notes', 'holNotes');
    bind('#bday-wish', 'bdayWish');
    container.querySelector('#bday-month')?.addEventListener('change', (e) => { state.bdayMonth = Number(e.target.value) || 12; render(); });
    container.querySelectorAll('[data-menu-season]').forEach((b) => b.addEventListener('click', () => { state.menuRaw = DEFAULT_TIMETABLES[b.dataset.menuSeason]; render(); }));
    container.querySelectorAll('[data-hol-pre]').forEach((b) => b.addEventListener('click', () => {
      const p = HOLIDAY_PRESETS[b.dataset.holPre];
      if (!p) return;
      state.holBadge = p.label; state.holYm = `2026-${String(p.month).padStart(2, '0')}`;
      state.holStart = p.offStart; state.holEnd = p.offEnd; state.holBack = p.backDay; state.holNotes = p.notes.join('\n'); render();
    }));

    const fname = () => `Phieu_Chibi_${cardKind}_${curCls.className.replace(/\s+/g, '_')}.png`;
    container.querySelector('#dc-copy-btn').addEventListener('click', async () => showToast(await copyOrShareCard(canvas, fname(), 'copy')));
    container.querySelector('#dc-share-btn').addEventListener('click', async () => showToast(await copyOrShareCard(canvas, fname(), 'share')));
    container.querySelector('#dc-dl-btn').addEventListener('click', async () => showToast(await copyOrShareCard(canvas, fname(), 'download')));
  }

  render();
}
