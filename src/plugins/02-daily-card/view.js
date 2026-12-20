// Kawaii Chibi Zalo & eNetViet Studio v7.5.0: Red-Scarf Pioneers & Pointing-Teacher Checklist Themes, Sync Draw & In-Place Redraw
import { flushCardRedraw, scheduleCardRedraw } from '../../core/card-primitives.js';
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
import { drawWeekendCardToCanvas, getInitialWeekendFields, renderWeekendEditorHtml, renderWeekendTemplateChipsHtml, WEEKEND_TEMPLATES } from './weekend-pane.js';

const PRESET_TONES = ['is-rose', 'is-blue', 'is-emerald', 'is-amber', 'is-violet'];
const stripLeadEmoji = (s = '') => String(s).replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\s]+/u, '').trim();
const getPresetsFor = (lv) => (DAILY_PRESETS[lv] || DAILY_PRESETS.tieuhoc).filter((p) => p.id !== 'cuoituan');
const defaultWishFor = (lv) => (lv === 'mamnon' ? 'Chúc các bé ngoan ngoãn, luôn vui khỏe!' : 'Các con cố gắng hoàn thành đầy đủ nhé!');
const defaultBdayWishFor = (lv) => (lv === 'mamnon' ? 'Chúc các bé thêm tuổi mới hay ăn chóng lớn, luôn vui khỏe!' : 'Chúc các con tuổi mới chăm ngoan, học giỏi!');

function buildHonorRollLines(cls, fallbackLines) {
  const top = [...cls.students].sort((a, b) => (b.stars || 0) - (a.stars || 0)).slice(0, 5);
  if (!top.length || !top.some((s) => (s.stars || 0) > 0)) return fallbackLines;
  const names = top.filter((s) => (s.stars || 0) > 0).map((s) => `${s.name} (${s.stars} sao)`).join(', ');
  return [`Gương mặt tiêu biểu dẫn đầu Sao thi đua tuần này: (${names}).`, ...fallbackLines];
}

export function mount(container, { showToast, routeParams = {} }) {
  const cls = getActiveClass();
  let presets = getPresetsFor(cls.level);
  let cardKind = ['daily', 'weekend', 'schedule', 'holiday', 'birthday'].includes(routeParams.kind) ? routeParams.kind : 'daily';
  let activePreset = presets[0], bwPrint = false, activeAiAbort = null;
  const aiSession = {
    start() { activeAiAbort?.abort(); activeAiAbort = new AbortController(); return activeAiAbort.signal; },
    clear(sig) { if (activeAiAbort?.signal === sig) activeAiAbort = null; },
  };

  const state = {
    lastLevel: cls.level, signBadge: activePreset.signBadge || 'Dặn dò', ribbonDate: formatVnFullDate(),
    teacherShort: shortTeacherBookLabel(cls.teacherName), wishText: activePreset.wishText || defaultWishFor(cls.level),
    linesRaw: activePreset.lines.join('\n'), ...getInitialWeekendFields(cls),
    schedSub: cls.level === 'mamnon' ? 'THỰC ĐƠN DINH DƯỠNG TUẦN' : 'THỜI KHÓA BIỂU 2 BUỔI',
    tkbAm: DEFAULT_TIMETABLES.tieuhoc.morning, tkbPm: DEFAULT_TIMETABLES.tieuhoc.afternoon, menuRaw: DEFAULT_TIMETABLES.mamnon_winter,
    holBadge: 'Nghỉ lễ', holYm: '2026-01', holStart: 1, holEnd: 1, holBack: 2, holNotes: HOLIDAY_PRESETS.tet_dl.notes.join('\n'),
    bdayMonth: new Date().getMonth() + 1, bdayWish: defaultBdayWishFor(cls.level),
  };

  function render() {
    activeAiAbort?.abort(); activeAiAbort = null;
    const curCls = getActiveClass();
    presets = getPresetsFor(curCls.level);
    if (state.lastLevel !== curCls.level) {
      state.lastLevel = curCls.level; activePreset = presets[0];
      state.signBadge = activePreset.signBadge || (curCls.level === 'mamnon' ? 'Bé ngoan' : 'Dặn dò');
      state.wishText = activePreset.wishText || defaultWishFor(curCls.level); state.linesRaw = activePreset.lines.join('\n');
      state.schedSub = curCls.level === 'mamnon' ? 'THỰC ĐƠN DINH DƯỠNG TUẦN' : 'THỜI KHÓA BIỂU 2 BUỔI';
      state.bdayWish = defaultBdayWishFor(curCls.level); Object.assign(state, getInitialWeekendFields(curCls));
    }
    const isHomework = cardKind === 'daily' || cardKind === 'weekend';
    const defDaily = curCls.level === 'mamnon' ? 'bear_bunny' : 'red_scarf';
    const defWk = curCls.level === 'mamnon' ? (curCls.chibiTheme || 'bear_bunny') : 'teacher_checklist';
    const activeTheme = cardKind === 'weekend' ? (curCls.weekendTheme || defWk) : (curCls.chibiTheme || defDaily);
    const themeOptions = cardKind === 'weekend'
      ? [{ id: 'teacher_checklist', label: 'Cô Áo Dài (Ô Tích Số)' }, { id: 'student_duo', label: 'Đôi Bạn Học Trò' }, ...CHIBI_THEME_LIST.filter((t) => t.id !== 'red_scarf')]
      : CHIBI_THEME_LIST;

    container.innerHTML = `
      <section class="zaui-card" data-webmcp-tool="render_daily_classroom_notice_card">
        <div class="zaui-seg-row">
          <button type="button" class="zaui-seg-pill ${cardKind === 'daily' ? 'is-active' : ''}" data-kind="daily">${svgIcon('megaphone', 15)} Dặn Dò Hằng Ngày</button>
          <button type="button" class="zaui-seg-pill ${cardKind === 'weekend' ? 'is-active' : ''}" data-kind="weekend">${svgIcon('book', 15)} Phiếu Cuối Tuần</button>
          <button type="button" class="zaui-seg-pill ${cardKind === 'schedule' ? 'is-active' : ''}" data-kind="schedule">${svgIcon('calendar', 15)} ${curCls.level === 'mamnon' ? 'Thực Đơn 4 Bữa' : 'Thời Khóa Biểu'}</button>
          <button type="button" class="zaui-seg-pill ${cardKind === 'holiday' ? 'is-active' : ''}" data-kind="holiday">${svgIcon('clock', 15)} Lịch Nghỉ Lễ</button>
          <button type="button" class="zaui-seg-pill ${cardKind === 'birthday' ? 'is-active' : ''}" data-kind="birthday">${svgIcon('gift', 15)} Sinh Nhật Tháng</button>
        </div>
        ${cardKind === 'daily' ? `
          <div class="bw-circle-grid u-mt-12">
            ${presets.map((p, idx) => `<button type="button" class="bw-circle-item" data-preset="${escHtml(p.id)}"><span class="bw-circle-icon ${PRESET_TONES[idx % PRESET_TONES.length]}">${svgIcon(p.icon, 19)}</span><span class="bw-circle-label">${escHtml(p.label)}</span></button>`).join('')}
          </div>
          ${curCls.level === 'tieuhoc' ? `<div class="edu-chip-row u-mt-12">
            ${[['kntt', 'Mẫu SGK Kết nối tri thức'], ['canhdieu', 'Mẫu SGK Cánh Diều'], ['ctst', 'Mẫu SGK Chân trời sáng tạo']]
              .map(([code, lbl]) => `<button type="button" class="edu-chip ${curCls.textbook === code ? 'is-active' : ''}" data-sgk="${code}">${lbl}</button>`).join('')}
          </div>` : ''}` : cardKind === 'weekend' ? renderWeekendTemplateChipsHtml(curCls) : ''}
      </section>

      <div class="bw-workspace-split">
        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>${cardKind === 'weekend' ? 'Soạn Phiếu Cuối Tuần 2 Phần' : 'Soạn nội dung phiếu gửi Phụ huynh'}</span>
            <span class="edu-stat-pill is-emerald">Co giãn 0% ô trống</span>
          </div>
          ${cardKind === 'daily' ? `
            ${renderDailyIngestToolbarHtml(curCls, 'daily')}
            <div class="zaui-form-stack">
              <div class="u-grid-2">
                <label class="zaui-field"><span class="zaui-label">Chữ trên bảng gỗ treo</span><input id="dc-sign" class="zaui-input" value="${escHtml(state.signBadge)}" placeholder="Dặn dò…" /></label>
                <label class="zaui-field"><span class="zaui-label">Tên cô trên bìa sổ / giấy note</span><input id="dc-book" class="zaui-input" value="${escHtml(state.teacherShort)}" placeholder="Cô Linh…" /></label>
              </div>
              <label class="zaui-field"><span class="zaui-label">Băng Thứ / Ngày</span><input id="dc-sub" class="zaui-input" value="${escHtml(state.ribbonDate)}" /></label>
              <label class="zaui-field"><span class="zaui-label">Các mục dặn dò hằng ngày (Mỗi dòng 1 khung • 3 bài tự co khít 3 khung)</span><textarea id="dc-lines" class="zaui-textarea" rows="5">${escHtml(state.linesRaw)}</textarea></label>
              <label class="zaui-field"><span class="zaui-label">Lời chúc viết tay dưới chân phiếu</span><input id="dc-wish" class="zaui-input" value="${escHtml(state.wishText)}" /></label>
            </div>` : cardKind === 'weekend' ? renderWeekendEditorHtml(curCls, state, renderDailyIngestToolbarHtml(curCls, 'weekend')) : renderSpecialEditorHtml(cardKind, curCls, state)}
        </section>

        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>${cardKind === 'weekend' ? 'Xem Trước Phiếu Cuối Tuần' : 'Xem Trước Kawaii Chibi'}</span>
            <div class="u-flex-actions">
              ${isHomework ? `<button type="button" class="zaui-btn zaui-btn-sm ${bwPrint ? 'zaui-btn-primary' : ''}" id="toggle-bw-btn">${svgIcon('printer', 14)} Trắng đen: ${bwPrint ? 'Bật' : 'Tắt'}</button>` : `<span class="edu-stat-pill is-emerald u-tabular">1440px</span>`}
            </div>
          </div>
          <div class="edu-chip-row u-mb-12" role="group" aria-label="Chọn mẫu nhân vật Chibi">
            ${themeOptions.map((th) => `<button type="button" class="edu-chip ${activeTheme === th.id && !(isHomework && bwPrint) ? 'is-active' : ''}" data-chibi-theme="${th.id}">${escHtml(stripLeadEmoji(th.label))}</button>`).join('')}
          </div>
          <div class="edu-canvas-mat"><canvas id="dc-canvas" class="u-canvas-fluid"></canvas></div>
          <div class="u-flex-wrap u-mt-12">
            <button type="button" class="zaui-btn zaui-btn-primary u-grow" id="dc-copy-btn">${svgIcon('copy', 16)} Copy Ảnh Zalo</button>
            ${isHomework ? `<button type="button" class="zaui-btn" id="dc-enetviet-btn" title="Copy văn bản thông báo đẩy chuẩn eNetViet">${svgIcon('fileText', 15)} Copy chữ eNetViet</button>` : ''}
            <button type="button" class="zaui-btn" id="dc-share-btn">${svgIcon('share', 16)} Zalo ĐT</button>
            <button type="button" class="zaui-btn" id="dc-dl-btn">${svgIcon('download', 16)} Tải PNG</button>
          </div>
        </section>
      </div>`;

    const canvas = container.querySelector('#dc-canvas');
    const redraw = () => {
      if (!canvas) return;
      const cNow = getActiveClass();
      if (cardKind === 'weekend') { drawWeekendCardToCanvas(canvas, cNow, state, bwPrint); return; }
      if (cardKind !== 'daily') { drawSpecialCardToCanvas(canvas, cardKind, cNow, state); return; }
      const lines = state.linesRaw.split(/\r?\n/).map((s) => s.replace(/^[-•*+\d.)]+\s*/, '').trim()).filter(Boolean);
      renderStandardCard(canvas, {
        topHeader: `${cNow.schoolName} • ${cNow.className}`, signBadge: state.signBadge, ribbonDate: state.ribbonDate, teacherShort: state.teacherShort,
        title: `${state.signBadge.toUpperCase()} — ${cNow.className.toUpperCase()}`, subHeader: state.ribbonDate, lines,
        wishText: state.wishText || defaultWishFor(cNow.level), footerSign: `Trân trọng — ${cNow.teacherName} (${cNow.className})`,
        accentColor: activePreset.fg, chibiTheme: cNow.chibiTheme || (cNow.level === 'mamnon' ? 'bear_bunny' : 'red_scarf'), bwPrint,
      });
    };
    const syncPreviewChrome = () => {
      const cNow = getActiveClass();
      const curTh = cardKind === 'weekend'
        ? (cNow.weekendTheme || (cNow.level === 'mamnon' ? (cNow.chibiTheme || 'bear_bunny') : 'teacher_checklist'))
        : (cNow.chibiTheme || (cNow.level === 'mamnon' ? 'bear_bunny' : 'red_scarf'));
      container.querySelectorAll('[data-chibi-theme]').forEach((el) => el.classList.toggle('is-active', !(isHomework && bwPrint) && el.dataset.chibiTheme === curTh));
      const bwBtn = container.querySelector('#toggle-bw-btn');
      if (bwBtn) { bwBtn.classList.toggle('zaui-btn-primary', bwPrint); bwBtn.innerHTML = `${svgIcon('printer', 14)} Trắng đen: ${bwPrint ? 'Bật' : 'Tắt'}`; }
    };

    redraw();
    if (document.fonts?.ready) document.fonts.ready.then(() => { if (canvas?.isConnected) redraw(); });

    bindDailyIngestAndEnetViet(container, { cls: curCls, state, getCardKind: () => cardKind, aiSession, onUpdated: render, showToast });
    container.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => { flushCardRedraw(canvas); cardKind = b.dataset.kind; render(); }));
    container.querySelectorAll('[data-chibi-theme]').forEach((b) => b.addEventListener('click', () => {
      bwPrint = false;
      mutateRoster((st) => { const c = st.classes.find((x) => x.id === st.activeClassId); if (cardKind === 'weekend') c.weekendTheme = b.dataset.chibiTheme; else c.chibiTheme = b.dataset.chibiTheme; });
      syncPreviewChrome(); redraw();
    }));
    container.querySelector('#toggle-bw-btn')?.addEventListener('click', () => { bwPrint = !bwPrint; syncPreviewChrome(); redraw(); });
    container.querySelectorAll('[data-preset]').forEach((btn) => btn.addEventListener('click', () => {
      const found = presets.find((p) => p.id === btn.dataset.preset);
      if (!found) return;
      activePreset = found; state.signBadge = found.signBadge || 'Dặn dò'; state.ribbonDate = found.subtitle;
      state.wishText = found.wishText || defaultWishFor(curCls.level);
      state.linesRaw = (found.id === 'saotuan' ? buildHonorRollLines(getActiveClass(), found.lines) : found.lines).join('\n');
      render();
    }));
    container.querySelectorAll('[data-sgk]').forEach((btn) => btn.addEventListener('click', () => {
      const sgk = btn.dataset.sgk, tpl = SGK_DAILY_TEMPLATES[sgk];
      if (!tpl) return;
      mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).textbook = sgk; });
      state.signBadge = 'Dặn dò'; state.ribbonDate = `${formatVnFullDate()} • SGK ${tpl.name}`; state.linesRaw = tpl.lines.join('\n'); render();
    }));
    container.querySelectorAll('[data-wk-tpl]').forEach((btn) => btn.addEventListener('click', () => {
      const key = btn.dataset.wkTpl, tpl = (curCls.level === 'mamnon' ? WEEKEND_TEMPLATES.mamnon : WEEKEND_TEMPLATES.tieuhoc)[key];
      if (!tpl) return;
      if (curCls.level === 'tieuhoc') mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).textbook = key; });
      state.wkSignTop = tpl.signTop; state.wkSignBottom = tpl.signBottom; state.wkTasksRaw = tpl.tasks.join('\n'); state.wkPrepTitle = tpl.prepTitle; state.wkPrepRaw = tpl.prep.join('\n'); render();
    }));

    for (const [sel, key, isNum] of [
      ['#dc-sign', 'signBadge'], ['#dc-book', 'teacherShort'], ['#dc-sub', 'ribbonDate'], ['#dc-lines', 'linesRaw'], ['#dc-wish', 'wishText'],
      ['#wk-top', 'wkSignTop'], ['#wk-bot', 'wkSignBottom'], ['#wk-tasks', 'wkTasksRaw'], ['#wk-prep-title', 'wkPrepTitle'], ['#wk-prep', 'wkPrepRaw'],
      ['#sp-sched-sub', 'schedSub'], ['#sp-tkb-am', 'tkbAm'], ['#sp-tkb-pm', 'tkbPm'], ['#sp-menu-area', 'menuRaw'],
      ['#hol-badge', 'holBadge'], ['#hol-ym', 'holYm'], ['#hol-s', 'holStart', true], ['#hol-e', 'holEnd', true], ['#hol-b', 'holBack', true], ['#hol-notes', 'holNotes'], ['#bday-wish', 'bdayWish'],
    ]) {
      const el = container.querySelector(sel);
      if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', (e) => { state[key] = isNum ? Number(e.target.value) || 1 : e.target.value; if (el.tagName === 'SELECT') redraw(); else scheduleCardRedraw(canvas, redraw); });
    }
    container.querySelector('#bday-month')?.addEventListener('change', (e) => { state.bdayMonth = Number(e.target.value) || 12; render(); });
    container.querySelectorAll('[data-menu-season]').forEach((b) => b.addEventListener('click', () => { state.menuRaw = DEFAULT_TIMETABLES[b.dataset.menuSeason]; render(); }));
    container.querySelectorAll('[data-hol-pre]').forEach((b) => b.addEventListener('click', () => {
      const p = HOLIDAY_PRESETS[b.dataset.holPre];
      if (!p) return;
      state.holBadge = p.label; state.holYm = `2026-${String(p.month).padStart(2, '0')}`; state.holStart = p.offStart; state.holEnd = p.offEnd; state.holBack = p.backDay; state.holNotes = p.notes.join('\n'); render();
    }));

    const fname = () => `Phieu_Chibi_${cardKind}_${curCls.className.replace(/\s+/g, '_')}.png`;
    container.querySelector('#dc-copy-btn').addEventListener('click', async () => { flushCardRedraw(canvas); showToast(await copyOrShareCard(canvas, fname(), 'copy')); });
    container.querySelector('#dc-share-btn').addEventListener('click', async () => { flushCardRedraw(canvas); showToast(await copyOrShareCard(canvas, fname(), 'share')); });
    container.querySelector('#dc-dl-btn').addEventListener('click', async () => { flushCardRedraw(canvas); showToast(await copyOrShareCard(canvas, fname(), 'download')); });
  }

  render();
  return () => { activeAiAbort?.abort(); activeAiAbort = null; };
}
