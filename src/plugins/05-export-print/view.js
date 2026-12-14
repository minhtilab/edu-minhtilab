// School Homeroom Gradebook CSV, WHO Growth Tracker & Multi-Mode A4 Print Studio (Worksheets, Labels, 20-Star Cards & Meeting Slips)
import { composeDistinctClassComments } from '../../core/comment-composer.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, getClassYm, getEffectiveAbsentDays, getMonthAbsentDates, mutateRoster } from '../../core/roster-db.js';
import { escHtml, formatCsvWithBom } from '../../core/safe-dom.js';
import { classifyChildGrowth } from '../../core/who-growth.js';
import { buildA4PreviewHtml, buildA4PrintPagesHtml } from './worksheet-maker.js';

export { formatCsvWithBom };

const PRINT_MODES = [
  ['slips', '📄 1. Phiếu Họp PH / Bé Ngoan (4/A4)'],
  ['ws_count', '🍎 2. Bài Tập Đếm Hình 1–10'],
  ['ws_viet', '🔤 3. Chữ a/ă/â – b/d/đ'],
  ['ws_math', '➕ 4. Toán Cộng Trừ Lớp 1–2'],
  ['labels', '🏷️ 5. Nhãn Vở & Thẻ Tủ Đồ 🐰'],
  ['rewards', '🌟 6. Thẻ Tích 20 Sao Đổi Quà'],
];

function downloadCsvWithBom(filename, rows) {
  const blob = new Blob([formatCsvWithBom(rows)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function mount(container, { showToast }) {
  let printKind = 'slips';
  let wsSeed = 0;

  function syncPrintSheet(cls) {
    const host = document.getElementById('edu-print-sheet');
    if (host) host.innerHTML = buildA4PrintPagesHtml(cls, printKind, wsSeed);
  }

  function render() {
    const cls = getActiveClass(), standingFlag = Boolean(cls.measuredStandingUnder24m), ym = getClassYm(cls);
    syncPrintSheet(cls);

    container.innerHTML = `
      <section class="zaui-card" data-webmcp-tool="export_classroom_excel_and_a4_print_slips">
        <div class="zaui-card-title">
          <span>1. Xuất Sổ Excel Trường & Xưởng In Phiếu Học Liệu A4 (${escHtml(cls.className)} • T${escHtml(ym.slice(5, 7))})</span>
          <span style="font-size:13px;color:var(--teal-save);font-weight:600;">Chuẩn vnEdu/SMAS & Máy in Canon 2900</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <button type="button" class="zaui-btn zaui-btn-primary" id="exp-tt27-csv">
            ${svgIcon('download', 16)} ${cls.level === 'mamnon' ? 'Tải Sổ Theo Dõi & Cân Đo (.CSV)' : 'Tải Bảng Nhận Xét TT27 & Điểm (.CSV)'}
          </button>
          <button type="button" class="zaui-btn" id="exp-att-csv">${svgIcon('download', 16)} Tải Điểm Danh & Sao T${escHtml(ym.slice(5, 7))} (.CSV)</button>
          <button type="button" class="zaui-btn" id="btn-mix-all">✨ Trộn Nhận Xét Không Trùng</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:8px;border-top:1px dashed #cbd5e1;">
          ${PRINT_MODES.map(([id, lbl]) => `<button type="button" class="zaui-seg-pill ${printKind === id ? 'is-active' : ''}" data-pkind="${id}">${escHtml(lbl)}</button>`).join('')}
        </div>
      </section>

      <div class="bw-workspace-split">
        <section class="zaui-card">
          <div class="zaui-card-title" style="flex-wrap:wrap;gap:8px;">
            <span>2. Xem Trước Tờ In A4 Trắng Đen</span>
            <div style="display:flex;gap:6px;">
              ${printKind.startsWith('ws_') ? `<button type="button" class="zaui-btn zaui-btn-sm" id="btn-new-ws">🎲 Đổi đề bài mới</button>` : ''}
              <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-print-a4">${svgIcon('printer', 15)} Bấm In A4 Ngay</button>
            </div>
          </div>
          ${buildA4PreviewHtml(cls, printKind, wsSeed)}
        </section>

        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>3. Sổ Cân Đo Tăng Trưởng WHO (${cls.students.length} bé)</span>
            ${cls.level === 'mamnon'
              ? `<label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:#334155;cursor:pointer;"><input type="checkbox" id="who-standing-chk" ${standingFlag ? 'checked' : ''} /> Đo đứng trẻ &lt;24th (+0.7cm)</label>`
              : `<span style="font-size:12.5px;color:var(--ink-muted);">Z-score theo tuổi & giới</span>`}
          </div>
          <div>
            ${cls.students.map((st, i) => {
              const who = classifyChildGrowth({ weightKg: st.weightKg, heightCm: st.heightCm, dob: st.dob, gender: st.gender, measuredStandingUnder24m: standingFlag });
              const isWarn = who.status !== 'normal' && who.status !== 'empty';
              const zTag = who.zScore !== null ? ` (${who.zScore > 0 ? '+' : ''}${who.zScore} SD)` : '';
              return `<div class="bw-student-row" style="flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:8px;min-width:155px;flex:1;">
                  <span class="bw-stt-badge">${String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <div style="font-weight:600;font-size:14.5px;">${escHtml(st.name)} <span style="font-weight:400;font-size:12px;color:#64748b;">${escHtml(st.dob || 'Chưa có NS')}</span></div>
                    <div style="font-size:12px;color:${isWarn ? 'var(--amber-warn)' : 'var(--teal-save)'};font-weight:600;" data-who-lbl="${i}">${escHtml(who.bmi ? `BMI ${who.bmi}${zTag} • ${who.label}` : who.label)}</div>
                  </div>
                </div>
                <div style="display:flex;gap:6px;align-items:center;">
                  <input type="number" step="0.1" class="zaui-input" style="width:76px;min-height:36px;padding:5px 7px;font-size:13.5px;" placeholder="Kg" value="${escHtml(st.weightKg || '')}" data-w-idx="${i}" />
                  <input type="number" step="0.5" class="zaui-input" style="width:76px;min-height:36px;padding:5px 7px;font-size:13.5px;" placeholder="Cm" value="${escHtml(st.heightCm || '')}" data-h-idx="${i}" />
                </div>
              </div>`;
            }).join('')}
          </div>
        </section>
      </div>`;

    container.querySelectorAll('[data-pkind]').forEach((b) => b.addEventListener('click', () => { printKind = b.dataset.pkind; render(); }));
    const wsBtn = container.querySelector('#btn-new-ws');
    if (wsBtn) wsBtn.addEventListener('click', () => { wsSeed = (wsSeed + 1) % 50; render(); showToast(`Đã sinh Đề bài tập mới #${wsSeed + 1}!`); });

    const standChk = container.querySelector('#who-standing-chk');
    if (standChk) standChk.addEventListener('change', (e) => { mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).measuredStandingUnder24m = e.target.checked; }); render(); });

    container.querySelector('#exp-tt27-csv').addEventListener('click', () => {
      const fresh = getActiveClass();
      const rows = [
        ['STT', 'Họ và tên', 'Ngày sinh', 'Giới tính', 'Tổ', 'Sao thi đua', 'Mức TT27', 'Toán', 'Tiếng Việt', 'Tiếng Anh', 'Phẩm chất & Năng lực', 'Nhận xét GVCN', 'Cân nặng (kg)', 'Chiều cao (cm)', 'Z-Score WHO', 'Phân loại WHO'],
        ...fresh.students.map((s, idx) => {
          const w = classifyChildGrowth({ weightKg: s.weightKg, heightCm: s.heightCm, dob: s.dob, gender: s.gender, measuredStandingUnder24m: Boolean(fresh.measuredStandingUnder24m) });
          return [idx + 1, s.name, s.dob || '', s.gender || '', `Tổ ${s.groupNo || 1}`, s.stars || 0, s.levelCode || 'T', s.math || '', s.viet || '', s.eng || '', s.competency || '', s.comment || '', s.weightKg || '', s.heightCm || '', w.zScore ?? '', w.label];
        }),
      ];
      downloadCsvWithBom(`So_Nhan_Xet_TT27_${fresh.className.replace(/\s+/g, '_')}.csv`, rows);
      showToast('Đã tải Sổ Nhận Xét Thông Tư 27 & Cân Đo chuẩn dấu UTF-8!');
    });

    container.querySelector('#exp-att-csv').addEventListener('click', () => {
      const fresh = getActiveClass(), curYm = getClassYm(fresh);
      const rows = [
        ['STT', 'Họ và tên', 'Tổ', 'Sao khen thưởng', 'Số buổi nghỉ trong tháng', 'Ngày nghỉ chi tiết', 'Zalo Phụ huynh'],
        ...fresh.students.map((s, idx) => [idx + 1, s.name, `Tổ ${s.groupNo || 1}`, s.stars || 0, getEffectiveAbsentDays(fresh, s, curYm), getMonthAbsentDates(fresh, s.id, curYm).join(', ') || 'Đi học đủ', s.parentZalo || '']),
      ];
      downloadCsvWithBom(`So_Diem_Danh_${curYm}_${fresh.className.replace(/\s+/g, '_')}.csv`, rows);
      showToast('Đã tải Sổ Điểm Danh & Tích Sao tháng chuẩn UTF-8!');
    });

    container.querySelector('#btn-mix-all').addEventListener('click', () => {
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        c.commentSeed = ((c.commentSeed || 0) + 1) % 64;
        const list = composeDistinctClassComments(c.students, c.level, c.commentSeed);
        c.students.forEach((s, i) => { s.comment = list[i]; });
      }, { undoLabel: 'Đã trộn nhận xét cả lớp' });
      render(); showToast('Đã ghép lời nhận xét riêng biệt không trùng cho cả lớp!');
    });

    container.querySelector('#btn-print-a4').addEventListener('click', () => { syncPrintSheet(getActiveClass()); window.print(); });

    const updateWhoLabel = (idx) => {
      const fresh = getActiveClass(), s = fresh.students[idx];
      const who = classifyChildGrowth({ weightKg: s.weightKg, heightCm: s.heightCm, dob: s.dob, gender: s.gender, measuredStandingUnder24m: Boolean(fresh.measuredStandingUnder24m) });
      const lbl = container.querySelector(`[data-who-lbl="${idx}"]`);
      if (lbl) lbl.textContent = who.bmi ? `BMI ${who.bmi}${who.zScore !== null ? ` (${who.zScore > 0 ? '+' : ''}${who.zScore} SD)` : ''} • ${who.label}` : who.label;
    };
    container.querySelectorAll('[data-w-idx]').forEach((inp) => inp.addEventListener('input', (e) => {
      const i = Number(inp.dataset.wIdx); mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[i].weightKg = e.target.value; }); updateWhoLabel(i);
    }));
    container.querySelectorAll('[data-h-idx]').forEach((inp) => inp.addEventListener('input', (e) => {
      const i = Number(inp.dataset.hIdx); mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[i].heightCm = e.target.value; }); updateWhoLabel(i);
    }));
  }

  render();
}
