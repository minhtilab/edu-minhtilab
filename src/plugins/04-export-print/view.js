// School Homeroom Gradebook, Monthly Attendance & Stars CSV, WHO Growth Tracker & 2x2 A4 Print (0% Tuition)
import { composeDistinctClassComments } from '../../core/comment-composer.js';
import { svgIcon } from '../../core/icons.js';
import { getActiveClass, getClassYm, getEffectiveAbsentDays, getMonthAbsentDates, mutateRoster } from '../../core/roster-db.js';
import { escHtml, formatCsvWithBom } from '../../core/safe-dom.js';
import { classifyChildGrowth } from '../../core/who-growth.js';

export { formatCsvWithBom };

function downloadCsvWithBom(filename, rows) {
  const blob = new Blob([formatCsvWithBom(rows)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function mount(container, { showToast }) {
  function renderSlipHtml(cls, st, i) {
    const bodyLine =
      cls.level === 'mamnon'
        ? `<div>• Sinh hoạt: <b>${escHtml(st.mnEat || 'Ăn ngoan')}</b> • <b>${escHtml(st.mnSleep || 'Ngủ ngoan')}</b> (★ ${st.stars || 0})</div>`
        : `<div>• Mức TT27: <b>${escHtml(st.levelCode || 'T')}</b> | Toán: <b>${escHtml(st.math || '-')}</b> | TV: <b>${escHtml(st.viet || '-')}</b>${st.eng ? ` | TA: <b>${escHtml(st.eng)}</b>` : ''}</div>`;
    return `<div class="edu-print-slip">
      <div style="font-weight:700;font-size:12px;border-bottom:1px solid #000;padding-bottom:4px;margin-bottom:6px;">${escHtml(cls.schoolName.toUpperCase())} • ${escHtml(cls.className.toUpperCase())} (Phiếu #${i + 1})</div>
      <div style="font-weight:700;font-size:15px;margin-bottom:6px;">Học sinh: ${escHtml(st.name)} <span style="font-weight:400;font-size:12px;">(Tổ ${st.groupNo || 1})</span></div>
      ${bodyLine}
      <div style="margin-top:4px;">• Nhận xét của cô: ${escHtml(st.comment || '')}</div>
      <div style="margin-top:8px;text-align:right;font-style:italic;font-size:12px;">GVCN: ${escHtml(cls.teacherName)}</div>
    </div>`;
  }

  function syncPrintSheet(cls) {
    const host = document.getElementById('edu-print-sheet');
    if (!host) return;
    const pages = [];
    for (let i = 0; i < cls.students.length; i += 4) {
      const chunk = cls.students.slice(i, i + 4);
      pages.push(`<section class="edu-print-page">${chunk.map((st, k) => renderSlipHtml(cls, st, i + k)).join('')}</section>`);
    }
    host.innerHTML = pages.join('');
  }

  function render() {
    const cls = getActiveClass(), standingFlag = Boolean(cls.measuredStandingUnder24m), ym = getClassYm(cls);
    syncPrintSheet(cls);

    container.innerHTML = `
      <section class="zaui-card" data-webmcp-tool="export_classroom_excel_and_a4_print_slips">
        <div class="zaui-card-title">
          <span>1. Sổ Trường Excel & In A4 Họp Phụ Huynh (${escHtml(cls.className)} • T${escHtml(ym.slice(5, 7))})</span>
          <span style="font-size:13px;color:var(--teal-save);font-weight:600;">Chuẩn vnEdu/SMAS & 4 phiếu / tờ A4</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" class="zaui-btn zaui-btn-primary" id="exp-tt27-csv">
            ${svgIcon('download', 17)} ${cls.level === 'mamnon' ? 'Tải Sổ Theo Dõi & Cân Đo (.CSV Excel)' : 'Tải Bảng Nhận Xét TT27 & Điểm (.CSV Excel)'}
          </button>
          <button type="button" class="zaui-btn" id="exp-att-csv">
            ${svgIcon('download', 17)} Tải Sổ Điểm Danh & Sao T${escHtml(ym.slice(5, 7))} (.CSV)
          </button>
          <button type="button" class="zaui-btn" id="btn-mix-all">✨ Trộn Nhận Xét Không Trùng</button>
          <button type="button" class="zaui-btn" id="btn-print-a4">${svgIcon('printer', 17)} In A4 Trắng Đen (4 Phiếu / Tờ)</button>
        </div>
      </section>

      <div class="bw-workspace-split">
        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>2. Sổ Cân Đo Tăng Trưởng WHO (${cls.students.length} bé)</span>
            ${cls.level === 'mamnon'
              ? `<label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:#334155;cursor:pointer;"><input type="checkbox" id="who-standing-chk" ${standingFlag ? 'checked' : ''} /> Đo đứng trẻ &lt;24th (+0.7cm)</label>`
              : `<span style="font-size:12.5px;color:var(--ink-muted);">Chuẩn Z-score theo tuổi & giới</span>`}
          </div>
          <div>
            ${cls.students.map((st, i) => {
              const who = classifyChildGrowth({ weightKg: st.weightKg, heightCm: st.heightCm, dob: st.dob, gender: st.gender, measuredStandingUnder24m: standingFlag });
              const isWarn = who.status !== 'normal' && who.status !== 'empty';
              const zTag = who.zScore !== null ? ` (${who.zScore > 0 ? '+' : ''}${who.zScore} SD)` : '';
              return `<div class="bw-student-row" style="flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:8px;min-width:160px;flex:1;">
                  <span class="bw-stt-badge">${String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <div style="font-weight:600;font-size:15px;">${escHtml(st.name)} <span style="font-weight:400;font-size:12px;color:#64748b;">${escHtml(st.dob || 'Chưa có NS')}</span></div>
                    <div style="font-size:12.5px;color:${isWarn ? 'var(--amber-warn)' : 'var(--teal-save)'};font-weight:600;" data-who-lbl="${i}">${escHtml(who.bmi ? `BMI ${who.bmi}${zTag} • ${who.label}` : who.label)}</div>
                  </div>
                </div>
                <div style="display:flex;gap:6px;align-items:center;">
                  <input type="number" step="0.1" class="zaui-input" style="width:82px;min-height:38px;padding:6px 8px;font-size:14px;" placeholder="Kg" value="${escHtml(st.weightKg || '')}" data-w-idx="${i}" />
                  <input type="number" step="0.5" class="zaui-input" style="width:82px;min-height:38px;padding:6px 8px;font-size:14px;" placeholder="Cm" value="${escHtml(st.heightCm || '')}" data-h-idx="${i}" />
                </div>
              </div>`;
            }).join('')}
          </div>
        </section>

        <section class="zaui-card">
          <div class="zaui-card-title">
            <span>Xem trước Tờ In A4 Đặt Bàn Họp Phụ Huynh</span>
            <span style="font-size:12.5px;color:var(--ink-muted);">Lô 2×2 không cắt đôi giấy</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${cls.students.slice(0, 4).map((st, i) => `
              <div style="border:1.5px dashed #334155;border-radius:6px;padding:10px;background:#fff;font-size:12.5px;">
                <div style="font-weight:700;border-bottom:1px solid #cbd5e1;padding-bottom:3px;margin-bottom:5px;">${escHtml(cls.className)} • Phiếu #${i + 1}</div>
                <div style="font-weight:700;color:#000;">${escHtml(st.name)}</div>
                <div>${cls.level === 'mamnon' ? escHtml(st.mnEat || 'Ăn ngủ ngoan') : `Mức: <b>${escHtml(st.levelCode || 'T')}</b> • Toán ${escHtml(st.math || '-')}`}</div>
                <div style="color:#334155;margin-top:3px;">${escHtml((st.comment || '').slice(0, 68))}...</div>
              </div>`).join('')}
          </div>
        </section>
      </div>`;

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
        ...fresh.students.map((s, idx) => {
          const abs = getEffectiveAbsentDays(fresh, s, curYm);
          const dates = getMonthAbsentDates(fresh, s.id, curYm).join(', ');
          return [idx + 1, s.name, `Tổ ${s.groupNo || 1}`, s.stars || 0, abs, dates || 'Đi học đủ', s.parentZalo || ''];
        }),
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
      render();
      showToast('Đã ghép lời nhận xét riêng biệt không trùng cho cả lớp!');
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
