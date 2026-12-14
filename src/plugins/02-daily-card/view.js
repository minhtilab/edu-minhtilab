import { copyOrShareCard, renderStandardCard } from '../../core/card-renderer.js';
import { SGK_DAILY_TEMPLATES } from '../../core/comment-composer.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, mutateRoster } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { DAILY_PRESETS } from '../../core/seed-data.js';

function buildHonorRollLines(cls, fallbackLines) {
  const top = [...cls.students].sort((a, b) => (b.stars || 0) - (a.stars || 0)).slice(0, 5);
  if (!top.length || !top.some((s) => (s.stars || 0) > 0)) return fallbackLines;
  const names = top.filter((s) => (s.stars || 0) > 0).map((s) => `${s.name} (${s.stars}★)`).join(', ');
  return [
    `Gương mặt tiêu biểu dẫn đầu Sao thi đua tuần này: ${names}.`,
    ...fallbackLines,
  ];
}

export function mount(container, { showToast }) {
  const cls = getActiveClass();
  const presets = DAILY_PRESETS[cls.level] || DAILY_PRESETS.tieuhoc;
  let activePreset = presets[0];
  let bwPrint = false;
  let accentColor = activePreset.fg;

  const initLines =
    cls.level === 'tieuhoc' && SGK_DAILY_TEMPLATES[cls.textbook]
      ? SGK_DAILY_TEMPLATES[cls.textbook].lines.join('\n')
      : activePreset.lines.join('\n');

  container.innerHTML = `
    <section class="zaui-card" data-webmcp-tool="render_daily_classroom_notice_card">
      <div class="zaui-card-title">
        <span>Chọn mẫu nhanh (${escHtml(cls.className)})</span>
        ${
          cls.level === 'tieuhoc'
            ? `<div class="zaui-seg-row">
                 ${[
                   ['kntt', 'SGK Kết nối tri thức'],
                   ['canhdieu', 'SGK Cánh Diều'],
                   ['ctst', 'SGK Chân trời sáng tạo'],
                 ]
                   .map(([code, lbl]) => `<button type="button" class="zaui-seg-pill ${cls.textbook === code ? 'is-active' : ''}" style="min-height:32px;padding:4px 11px;font-size:12.5px;" data-sgk="${code}">${lbl}</button>`)
                   .join('')}
               </div>`
            : `<span style="font-size:13px;font-weight:500;color:var(--ink-muted);">1 chạm đổi mẫu thông báo Mầm non</span>`
        }
      </div>
      <div class="bw-circle-grid">
        ${presets
          .map(
            (p) => `
          <button type="button" class="bw-circle-item" data-preset="${escHtml(p.id)}">
            <span class="bw-circle-icon" style="background:${p.bg};color:${p.fg};">${svgIcon(p.icon, 22)}</span>
            <span class="bw-circle-label">${escHtml(p.label)}</span>
          </button>`
          )
          .join('')}
      </div>
    </section>

    <div class="bw-workspace-split">
      <section class="zaui-card">
        <div class="zaui-card-title">
          <span>Nội dung phiếu thông báo chung</span>
          <button type="button" class="zaui-seg-pill" id="toggle-bw-btn">Bản trắng đen in trường: Tắt</button>
        </div>
        <div class="zaui-form-stack">
          <label class="zaui-field">
            <span class="zaui-label">Dòng phụ trên cùng (Tuần / Ngày)</span>
            <input id="dc-sub" class="zaui-input" value="${escHtml(activePreset.subtitle)}" />
          </label>
          <label class="zaui-field">
            <span class="zaui-label">Tiêu đề chính của phiếu</span>
            <input id="dc-title" class="zaui-input" value="${escHtml(`${activePreset.title} — ${cls.className.toUpperCase()}`)}" />
          </label>
          <label class="zaui-field">
            <span class="zaui-label">Nội dung gửi nhóm phụ huynh (Tối đa 10 mục, chiều cao ảnh tự co giãn)</span>
            <textarea id="dc-lines" class="zaui-textarea" rows="6">${escHtml(initLines)}</textarea>
          </label>
        </div>
      </section>

      <section class="zaui-card">
        <div class="zaui-card-title">
          <span>Xem trước phiếu gửi nhóm Zalo lớp</span>
          <span style="font-size:13px;color:var(--teal-save);font-weight:700;">Tự co giãn nét căng</span>
        </div>
        <div class="edu-canvas-mat">
          <canvas id="dc-canvas" style="width:100%;height:auto;border-radius:8px;display:block;"></canvas>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
          <button type="button" class="zaui-btn zaui-btn-primary" style="flex:1;" id="dc-copy-btn">
            ${svgIcon('copy', 17)} Sao chép ảnh (Dán Zalo PC)
          </button>
          <button type="button" class="zaui-btn" id="dc-share-btn">
            ${svgIcon('share', 17)} Gửi Zalo ĐT
          </button>
          <button type="button" class="zaui-btn" id="dc-dl-btn">
            ${svgIcon('download', 17)} Tải PNG
          </button>
        </div>
      </section>
    </div>`;

  const canvas = container.querySelector('#dc-canvas');
  const inpSub = container.querySelector('#dc-sub');
  const inpTitle = container.querySelector('#dc-title');
  const inpLines = container.querySelector('#dc-lines');
  const bwBtn = container.querySelector('#toggle-bw-btn');

  function redraw() {
    const lines = inpLines.value.split(/\r?\n/).map((s) => s.replace(/^[-•*+]\s*/, '').trim()).filter(Boolean);
    renderStandardCard(canvas, {
      topHeader: `${cls.schoolName} • ${cls.className}`,
      subHeader: inpSub.value,
      title: inpTitle.value,
      lines,
      footerSign: `Trân trọng — ${cls.teacherName} (${cls.className})`,
      accentColor,
      bwPrint,
    });
  }

  container.querySelectorAll('[data-sgk]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const sgk = btn.dataset.sgk;
      const tpl = SGK_DAILY_TEMPLATES[sgk];
      if (!tpl) return;
      accentColor = '#0068ff';
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        if (c) c.textbook = sgk;
      });
      container.querySelectorAll('[data-sgk]').forEach((x) => x.classList.toggle('is-active', x.dataset.sgk === sgk));
      const clsUp = cls.className.trim().toUpperCase();
      inpSub.value = `BỘ SÁCH ${tpl.name.toUpperCase()} • DẶN DÒ HẰNG NGÀY`;
      inpTitle.value = /^LỚP\b/.test(clsUp) ? `PHIẾU DẶN DÒ ${clsUp}` : `PHIẾU DẶN DÒ LỚP ${clsUp}`;
      inpLines.value = tpl.lines.join('\n');
      redraw();
    })
  );

  container.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = presets.find((p) => p.id === btn.dataset.preset);
      if (!found) return;
      activePreset = found;
      accentColor = found.fg;
      inpSub.value = found.subtitle;
      inpTitle.value = `${found.title} — ${cls.className.toUpperCase()}`;
      const rawLines = found.id === 'saotuan' ? buildHonorRollLines(getActiveClass(), found.lines) : found.lines;
      inpLines.value = rawLines.join('\n');
      redraw();
    });
  });

  inpSub.addEventListener('input', redraw);
  inpTitle.addEventListener('input', redraw);
  inpLines.addEventListener('input', redraw);

  bwBtn.addEventListener('click', () => {
    bwPrint = !bwPrint;
    bwBtn.classList.toggle('is-active', bwPrint);
    bwBtn.textContent = `Bản trắng đen in trường: ${bwPrint ? 'Bật' : 'Tắt'}`;
    redraw();
  });

  const fname = () => `Phieu_${cls.className.replace(/\s+/g, '_')}.png`;
  container.querySelector('#dc-copy-btn').addEventListener('click', async () => showToast(await copyOrShareCard(canvas, fname(), 'copy')));
  container.querySelector('#dc-share-btn').addEventListener('click', async () => showToast(await copyOrShareCard(canvas, fname(), 'share')));
  container.querySelector('#dc-dl-btn').addEventListener('click', async () => showToast(await copyOrShareCard(canvas, fname(), 'download')));

  redraw();
}
