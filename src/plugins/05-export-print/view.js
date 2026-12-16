// School Homeroom Gradebook CSV, eNetViet/CSDL .xlsx Round-Trip Filler, WHO Growth Tracker & 6-Mode A4 Print Studio v7.1.9
import { composeDistinctClassComments } from '../../core/comment-composer.js';
import { svgIcon } from '../../core/icons.js';
import {
  getActiveClass, getClassYm, getEffectiveAbsentDays, getMonthAbsentDates, mutateRoster, subscribeRoster,
} from '../../core/roster-db.js';
import { escHtml, formatCsvWithBom } from '../../core/safe-dom.js';
import { classifyChildGrowth } from '../../core/who-growth.js';
import { bindCsdlRoundTripEvents, renderCsdlRoundTripCardHtml } from './csdl-roundtrip.js';
import { buildA4PreviewHtml, buildA4PrintPagesHtml } from './worksheet-maker.js';

export { formatCsvWithBom };

function getPrintModes(cls) {
  const isMn = cls.level === 'mamnon';
  return [
    ['slips', isMn ? '1. Phiếu Bé Ngoan / Họp PH (4/A4)' : '1. Phiếu Họp PH / Nhận Xét (4/A4)'],
    ['ws_count', '2. Bài Tập Đếm Hình 1–10'],
    ['ws_viet', '3. Chữ a/ă/â – b/d/đ'],
    ['ws_math', '4. Toán Cộng Trừ Phạm Vi 20'],
    ['labels', isMn ? '5. Thẻ Tủ Đồ & Ca Cốc' : '5. Nhãn Vở & Thẻ Tủ Đồ'],
    ['rewards', isMn ? '6. Thẻ Tích 20 Hoa Bé Ngoan' : '6. Thẻ Tích 20 Sao Đổi Quà'],
  ];
}

function downloadCsvWithBom(filename, rows) {
  const url = URL.createObjectURL(new Blob([formatCsvWithBom(rows)], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function mount(container, { showToast }) {
  let printKind = 'slips', wsSeed = 0;
  const rtState = { patchedU8: null, matchedCount: 0, outName: '', summary: '' };

  function syncPrintSheet(cls) {
    const host = document.getElementById('edu-print-sheet');
    if (host) host.innerHTML = buildA4PrintPagesHtml(cls, printKind, wsSeed);
  }

  function render() {
    const cls = getActiveClass(), standingFlag = Boolean(cls.measuredStandingUnder24m), ym = getClassYm(cls);
    const modes = getPrintModes(cls);
    syncPrintSheet(cls);

    container.innerHTML = `
      ${cls.level === 'tieuhoc' ? renderCsdlRoundTripCardHtml(cls, rtState) : ''}
      <section class="zaui-card" data-webmcp-tool="export_classroom_excel_and_a4_print_slips">
        <div class="zaui-card-title">
          <span>1. Xuất Sổ Excel Trường & Xưởng In Học Liệu A4 (${escHtml(cls.className)} • T${escHtml(ym.slice(5, 7))})</span>
          <span class="edu-stat-pill is-emerald">Chuẩn CSDL/eNetViet & Canon 2900</span>
        </div>
        <div class="u-flex-wrap u-mb-12">
          <button type="button" class="zaui-btn zaui-btn-primary" id="exp-tt27-csv">
            ${svgIcon('download', 16)} ${cls.level === 'mamnon' ? 'Tải Sổ Theo Dõi & Cân Đo (.CSV)' : `Tải Bảng Nhận Xét TT27 Khối ${cls.grade || 2} (.CSV)`}
          </button>
          <button type="button" class="zaui-btn" id="exp-att-csv">${svgIcon('download', 16)} Tải Điểm Danh & ${cls.level === 'mamnon' ? 'Hoa' : 'Sao'} T${escHtml(ym.slice(5, 7))} (.CSV)</button>
          <button type="button" class="zaui-btn" id="btn-mix-all">${svgIcon('sparkles', 15)} Trộn Nhận Xét Không Trùng</button>
        </div>
        <div class="zaui-seg-row">
          ${modes.map(([id, lbl]) => `<button type="button" class="zaui-seg-pill ${printKind === id ? 'is-active' : ''}" data-pkind="${id}">${escHtml(lbl)}</button>`).join('')}
        </div>
      </section>

      <div class="bw-workspace-split">
        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>2. Xem Trước Tờ In A4 Trắng Đen</span>
            <div class="u-flex-actions">
              ${printKind.startsWith('ws_') ? `<button type="button" class="zaui-btn zaui-btn-sm" id="btn-new-ws">${svgIcon('refresh', 14)} Đổi đề bài mới</button>` : ''}
              <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="btn-print-a4">${svgIcon('printer', 15)} Bấm In A4 Ngay</button>
            </div>
          </div>
          ${buildA4PreviewHtml(cls, printKind, wsSeed)}
        </section>

        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>3. Sổ Cân Đo Tăng Trưởng WHO (${cls.students.length} bé)</span>
            ${cls.level === 'mamnon'
              ? `<label class="u-flex-wrap u-pointer u-text-muted"><input type="checkbox" id="who-standing-chk" ${standingFlag ? 'checked' : ''} /> Đo đứng trẻ &lt;24th (+0.7cm)</label>`
              : `<span class="u-text-muted">Z-score theo tuổi & giới</span>`}
          </div>
          <div class="edu-roster-list">
            ${cls.students.length ? cls.students.map((st, i) => {
              const who = classifyChildGrowth({ weightKg: st.weightKg, heightCm: st.heightCm, dob: st.dob, gender: st.gender, measuredStandingUnder24m: standingFlag });
              const isWarn = who.status !== 'normal' && who.status !== 'empty';
              const zTag = who.zScore !== null ? ` (${who.zScore > 0 ? '+' : ''}${who.zScore} SD)` : '';
              const whoLine = `${st.dob ? `${st.dob} • ` : ''}${who.bmi ? `BMI ${who.bmi}${zTag} • ${who.label}` : who.label}`;
              return `<div class="bw-student-row">
                <div class="u-flex-row">
                  <span class="bw-stt-badge u-tabular">${String(i + 1).padStart(2, '0')}</span>
                  <div class="u-grow">
                    <div class="edu-st-name">${escHtml(st.name)}</div>
                    <div class="${isWarn ? 'u-text-amber' : 'u-text-emerald'} u-tabular" data-who-lbl="${i}">${escHtml(whoLine)}</div>
                  </div>
                </div>
                <div class="u-flex-actions">
                  <label class="edu-unit-wrap">
                    <input type="number" inputmode="decimal" step="0.1" class="zaui-input edu-unit-inp u-tabular" aria-label="Cân nặng kg của ${escHtml(st.name)}" placeholder="0.0" value="${escHtml(st.weightKg || '')}" data-w-idx="${i}" />
                    <span class="edu-unit-sfx" aria-hidden="true">kg</span>
                  </label>
                  <label class="edu-unit-wrap">
                    <input type="number" inputmode="decimal" step="0.5" class="zaui-input edu-unit-inp u-tabular" aria-label="Chiều cao cm của ${escHtml(st.name)}" placeholder="0" value="${escHtml(st.heightCm || '')}" data-h-idx="${i}" />
                    <span class="edu-unit-sfx" aria-hidden="true">cm</span>
                  </label>
                </div>
              </div>`;
            }).join('') : `<div class="u-empty-state">Lớp chưa có học sinh. Cô thêm danh sách ở mục <b>Lớp Của Cô</b> để theo dõi BMI &amp; Z-score chuẩn WHO nhé!</div>`}
          </div>
        </section>
      </div>`;

    bindCsdlRoundTripEvents(container, rtState, render, showToast);
    container.querySelectorAll('[data-pkind]').forEach((b) => b.addEventListener('click', () => { printKind = b.dataset.pkind; render(); }));
    container.querySelector('#btn-new-ws')?.addEventListener('click', () => { wsSeed = (wsSeed + 1) % 50; render(); showToast(`Đã sinh Đề bài tập mới #${wsSeed + 1}!`); });
    container.querySelector('#who-standing-chk')?.addEventListener('change', (e) => { mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).measuredStandingUnder24m = e.target.checked; }); render(); });

    container.querySelector('#exp-tt27-csv').addEventListener('click', () => {
      const fresh = getActiveClass();
      if (!fresh.students.length) { showToast('Lớp chưa có học sinh để xuất bảng CSV!'); return; }
      const isG12 = (fresh.grade || 2) <= 2;
      const headers = isG12
        ? ['STT', 'Mã định danh Bộ GD&ĐT', 'Họ và tên', 'Ngày sinh', 'Giới tính', 'SĐT eNetViet', 'Mức TT27', 'Điểm Tiếng Việt', 'Điểm Toán', 'TN&XH (Mức)', 'Phẩm chất & Năng lực', 'Nhận xét GVCN', 'Cân nặng (kg)', 'Chiều cao (cm)', 'Phân loại WHO']
        : ['STT', 'Mã định danh Bộ GD&ĐT', 'Họ và tên', 'Ngày sinh', 'Giới tính', 'SĐT eNetViet', 'Mức TT27', 'Tiếng Việt', 'Toán', 'Tiếng Anh', 'Phẩm chất & Năng lực', 'Nhận xét GVCN', 'Cân nặng (kg)', 'Chiều cao (cm)', 'Phân loại WHO'];
      const rows = [
        headers,
        ...fresh.students.map((s, idx) => {
          const w = classifyChildGrowth({ weightKg: s.weightKg, heightCm: s.heightCm, dob: s.dob, gender: s.gender, measuredStandingUnder24m: Boolean(fresh.measuredStandingUnder24m) });
          const mid = isG12 ? (s.subjectsTHC?.tnxh || s.levelCode || 'T') : (s.eng || '');
          return [idx + 1, s.moetId || '', s.name, s.dob || '', s.gender || '', s.parentPhone || '', s.levelCode || 'T', s.viet || '', s.math || '', mid, s.competency || '', s.comment || '', s.weightKg || '', s.heightCm || '', w.label];
        }),
      ];
      downloadCsvWithBom(`So_TT27_CSDL_${fresh.className.replace(/\s+/g, '_')}.csv`, rows);
      showToast(fresh.level === 'mamnon' ? 'Đã tải Sổ Theo Dõi & Cân Đo WHO chuẩn UTF-8!' : 'Đã tải Bảng Nhận Xét Thông Tư 27 khớp Mã định danh CSDL chuẩn UTF-8!');
    });

    container.querySelector('#exp-att-csv').addEventListener('click', () => {
      const fresh = getActiveClass();
      if (!fresh.students.length) { showToast('Lớp chưa có học sinh để xuất bảng điểm danh CSV!'); return; }
      const curYm = getClassYm(fresh);
      const rows = [
        ['STT', 'Mã định danh Bộ GD&ĐT', 'Họ và tên', 'Tổ', fresh.level === 'mamnon' ? 'Hoa Bé Ngoan' : 'Sao khen thưởng', 'Số buổi nghỉ', 'Ngày nghỉ chi tiết', 'SĐT eNetViet', 'Zalo Phụ huynh'],
        ...fresh.students.map((s, idx) => [idx + 1, s.moetId || '', s.name, `Tổ ${s.groupNo || 1}`, s.stars || 0, getEffectiveAbsentDays(fresh, s, curYm), getMonthAbsentDates(fresh, s.id, curYm).join(', ') || 'Đi học đủ', s.parentPhone || '', s.parentZalo || '']),
      ];
      downloadCsvWithBom(`So_Diem_Danh_${curYm}_${fresh.className.replace(/\s+/g, '_')}.csv`, rows);
      showToast('Đã tải Sổ Điểm Danh tháng chuẩn UTF-8!');
    });

    container.querySelector('#btn-mix-all').addEventListener('click', () => {
      if (!getActiveClass().students.length) { showToast('Lớp chưa có học sinh để trộn lời nhận xét!'); return; }
      mutateRoster((st) => {
        const c = st.classes.find((x) => x.id === st.activeClassId);
        c.commentSeed = ((c.commentSeed || 0) + 1) % 64;
        const list = composeDistinctClassComments(c.students, c.level, c.commentSeed);
        c.students.forEach((s, i) => { s.comment = list[i]; });
      }, { undoLabel: 'Đã trộn nhận xét cả lớp' });
      render(); showToast('Đã ghép lời nhận xét riêng biệt không trùng cho cả lớp!');
    });

    container.querySelector('#btn-print-a4').addEventListener('click', () => {
      const fresh = getActiveClass();
      if (!printKind.startsWith('ws_') && !fresh.students.length) { showToast('Lớp chưa có học sinh để in mẫu này (cô có thể in các mẫu Bài Tập 2, 3, 4)!'); return; }
      syncPrintSheet(fresh); window.print();
    });

    const updateWhoLabel = (idx) => {
      const fresh = getActiveClass(), s = fresh.students[idx];
      const who = classifyChildGrowth({ weightKg: s.weightKg, heightCm: s.heightCm, dob: s.dob, gender: s.gender, measuredStandingUnder24m: Boolean(fresh.measuredStandingUnder24m) });
      const lbl = container.querySelector(`[data-who-lbl="${idx}"]`);
      const zTag = who.zScore !== null ? ` (${who.zScore > 0 ? '+' : ''}${who.zScore} SD)` : '';
      if (lbl) lbl.textContent = `${s.dob ? `${s.dob} • ` : ''}${who.bmi ? `BMI ${who.bmi}${zTag} • ${who.label}` : who.label}`;
    };
    container.querySelectorAll('[data-w-idx]').forEach((inp) => inp.addEventListener('input', (e) => {
      const i = Number(inp.dataset.wIdx); mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[i].weightKg = e.target.value; }); updateWhoLabel(i);
    }));
    container.querySelectorAll('[data-h-idx]').forEach((inp) => inp.addEventListener('input', (e) => {
      const i = Number(inp.dataset.hIdx); mutateRoster((st) => { st.classes.find((x) => x.id === st.activeClassId).students[i].heightCm = e.target.value; }); updateWhoLabel(i);
    }));
  }

  const unsub = subscribeRoster(() => syncPrintSheet(getActiveClass()));
  render();
  return () => {
    unsub();
    const host = document.getElementById('edu-print-sheet');
    if (host) host.innerHTML = '';
  };
}
