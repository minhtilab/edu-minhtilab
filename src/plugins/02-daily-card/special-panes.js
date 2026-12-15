// Special Kawaii Chibi Form Panes & Canvas Drivers: 2-Session Timetable / 4-Meal Menu, Holiday Calendar & Monthly Birthdays
import { renderBirthdayMonthCard, renderGridScheduleCard, renderHolidayCalendarCard } from '../../core/chibi-special.js';
import { escHtml } from '../../core/safe-dom.js';

export const DEFAULT_TIMETABLES = {
  tieuhoc: {
    morning: [
      'Chào cờ | Toán | Toán | Tiếng Việt | Tiếng Việt',
      'Tiếng Việt | Tiếng Việt | Toán | Tiếng Việt | Toán',
      'Tiếng Việt | Tiếng Anh | Tiếng Việt | Tiếng Anh | Tiếng Việt',
      'Đạo đức | TN & XH | Mĩ thuật | TN & XH | Âm nhạc',
      'GDTC | HĐTN | GDTC | Tự học | Sinh hoạt lớp',
    ].join('\n'),
    afternoon: [
      'Ôn Toán | Luyện viết | Ôn Tiếng Việt | Tiếng Anh | Câu lạc bộ',
      'Đọc sách | Ôn Toán | Kĩ năng sống | Luyện đọc | Rèn chữ',
      'Thực hành | Tin học / STEM | Tự hoàn thành bài | Mỹ thuật | Sinh hoạt Sao',
    ].join('\n'),
  },
  mamnon_winter: [
    'Sáng: Cháo gà hạt sen | Phở bò mềm | Súp ngô gà nấm | Bún riêu cua đồng | Mì tôm thịt rau củ',
    'Phụ sáng: Sữa hạt óc chó ấm | Chuối chín | Sữa chua uống | Cam sành ngọt | Phô mai tươi',
    'Trưa: Cơm, Cá hồi sốt cà | Cơm, Thịt viên om nấm | Cơm, Tôm rim thịt | Cơm, Gà kho gừng | Cơm, Bò xào rau củ',
    'Xế chiều: Súp bí đỏ + Sữa ấm | Cháo sườn non | Bánh bông lan + Sữa | Cháo chim câu | Chè đậu xanh ấm',
  ].join('\n'),
  mamnon_summer: [
    'Sáng: Bún mọc dọc mùng | Cháo cá lóc rau cải | Nui sao nấu thịt | Miến gà ta | Cháo tôm bí xanh',
    'Phụ sáng: Dưa hấu mát | Sữa tươi | Xoài cát chín | Thanh long đỏ | Sữa chua trái cây',
    'Trưa: Cơm, Thịt kho trứng cút | Cơm, Cá thu sốt | Cơm, Đậu nhồi thịt | Cơm, Tôm xào su su | Cơm, Gà áp chảo',
    'Xế chiều: Cháo đậu xanh | Bún thang nhí | Sữa hạt sen | Phở cuốn mềm | Sinh tố bơ + Bánh quy',
  ].join('\n'),
};

export const HOLIDAY_PRESETS = {
  tet_dl: { label: 'Tết Dương Lịch', month: 1, offStart: 1, offEnd: 1, backDay: 2, notes: ['Thời gian nghỉ Tết Dương lịch: Thứ Năm ngày 01/01.', 'Ngày đi học trở lại: Thứ Sáu ngày 02/01 đúng giờ quy định.', 'Chúc Quý Phụ huynh và các con kỳ nghỉ đầu năm mới vui vẻ, bình an!'] },
  tet_al: { label: 'Tết Nguyên Đán', month: 2, offStart: 14, offEnd: 22, backDay: 23, notes: ['Thời gian nghỉ Tết Âm lịch: Từ ngày 14/02 đến hết ngày 22/02.', 'Ngày đi học khai xuân trở lại: Sáng Thứ Hai ngày 23/02.', 'Các con giữ ấm cơ thể, ăn uống hợp vệ sinh và vui Tết an toàn bên gia đình nhé!'] },
  gioto: { label: 'Lễ 30/4 & 1/5', month: 4, offStart: 30, offEnd: 30, backDay: 2, notes: ['Thời gian nghỉ Lễ Chiến thắng 30/4 & Quốc tế Lao động 01/05.', 'Các con đi học trở lại bình thường ngay sau kỳ nghỉ lễ.', 'Ba Mẹ lưu ý an toàn giao thông và phòng đuối nước khi cho con đi du lịch nhé!'] },
  dangoai: { label: 'Lịch Dã Ngoại Lớp', month: 12, offStart: 20, offEnd: 20, backDay: 21, notes: ['Ngày trải nghiệm ngoại khóa: Tập trung tại sân trường đúng 07h00.', 'Trang phục: Đồng phục thể dục gọn gàng, giày thể thao, mũ mềm và bình nước cá nhân.', 'Ba Mẹ không cho các con mang theo đồ trang sức hoặc thiết bị điện tử đắt tiền.'] },
};

export function renderSpecialEditorHtml(cardKind, cls, state) {
  if (cardKind === 'schedule') {
    const isMn = cls.level === 'mamnon';
    return isMn
      ? `<div class="zaui-form-stack">
           <div style="display:flex;gap:6px;flex-wrap:wrap;">
             <button type="button" class="zaui-btn zaui-btn-sm" data-menu-season="mamnon_winter">🍲 Mẫu thực đơn Mùa Lạnh</button>
             <button type="button" class="zaui-btn zaui-btn-sm" data-menu-season="mamnon_summer">🍉 Mẫu thực đơn Mùa Mát</button>
           </div>
           <label class="zaui-field"><span class="zaui-label">Tiêu đề phụ (Tuần / Tháng)</span>
             <input id="sp-sched-sub" class="zaui-input" value="${escHtml(state.schedSub)}" />
           </label>
           <label class="zaui-field"><span class="zaui-label">Thực đơn 4 bữa (Mỗi dòng: Tên bữa: Thứ 2 | Thứ 3 | Thứ 4 | Thứ 5 | Thứ 6)</span>
             <textarea id="sp-menu-area" class="zaui-textarea" rows="6">${escHtml(state.menuRaw)}</textarea>
           </label>
         </div>`
      : `<div class="zaui-form-stack">
           <label class="zaui-field"><span class="zaui-label">Tiêu đề phụ (Áp dụng từ tuần...)</span>
             <input id="sp-sched-sub" class="zaui-input" value="${escHtml(state.schedSub)}" />
           </label>
           <label class="zaui-field"><span class="zaui-label">Buổi Sáng (5 dòng = Tiết 1..5, ngăn cách Thứ 2..Thứ 6 bằng dấu |)</span>
             <textarea id="sp-tkb-am" class="zaui-textarea" rows="5">${escHtml(state.tkbAm)}</textarea>
           </label>
           <label class="zaui-field"><span class="zaui-label">Buổi Chiều (3–4 dòng = Tiết 1..4, ngăn cách bằng dấu |)</span>
             <textarea id="sp-tkb-pm" class="zaui-textarea" rows="3">${escHtml(state.tkbPm)}</textarea>
           </label>
         </div>`;
  }

  if (cardKind === 'holiday') {
    return `<div class="zaui-form-stack">
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        ${Object.entries(HOLIDAY_PRESETS).map(([k, v]) => `<button type="button" class="zaui-seg-pill" style="min-height:30px;padding:4px 10px;font-size:12px;" data-hol-pre="${k}">${escHtml(v.label)}</button>`).join('')}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <label class="zaui-field"><span class="zaui-label">Tên dịp nghỉ / Sự kiện</span><input id="hol-badge" class="zaui-input" value="${escHtml(state.holBadge)}" /></label>
        <label class="zaui-field"><span class="zaui-label">Tháng / Năm</span><input type="month" id="hol-ym" class="zaui-input" value="${escHtml(state.holYm)}" /></label>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
        <label class="zaui-field"><span class="zaui-label">Nghỉ từ ngày</span><input type="number" min="1" max="31" id="hol-s" class="zaui-input" value="${state.holStart}" /></label>
        <label class="zaui-field"><span class="zaui-label">Đến hết ngày</span><input type="number" min="1" max="31" id="hol-e" class="zaui-input" value="${state.holEnd}" /></label>
        <label class="zaui-field"><span class="zaui-label">Đi học lại (★)</span><input type="number" min="1" max="31" id="hol-b" class="zaui-input" value="${state.holBack}" /></label>
      </div>
      <label class="zaui-field"><span class="zaui-label">3 khung đám mây dặn dò phụ huynh (Mỗi dòng 1 khung)</span>
        <textarea id="hol-notes" class="zaui-textarea" rows="4">${escHtml(state.holNotes)}</textarea>
      </label>
    </div>`;
  }

  return `<div class="zaui-form-stack">
    <label class="zaui-field"><span class="zaui-label">Chọn Tháng sinh nhật (Tự động quét Ngày sinh DD/MM trong danh sách lớp)</span>
      <select id="bday-month" class="zaui-select">
        ${Array.from({ length: 12 }, (_, i) => i + 1).map((m) => `<option value="${m}" ${state.bdayMonth === m ? 'selected' : ''}>Tháng ${m}</option>`).join('')}
      </select>
    </label>
    <label class="zaui-field"><span class="zaui-label">Câu chúc mừng sinh nhật cuối thiệp</span>
      <input id="bday-wish" class="zaui-input" value="${escHtml(state.bdayWish)}" />
    </label>
    <div style="background:#fff0f6;border:1px solid #fbcfe8;border-radius:11px;padding:10px 12px;font-size:13px;color:#9d174d;">
      💡 Hệ thống tự lọc các bé có ngày sinh thuộc <b>Tháng ${state.bdayMonth}</b> trong mục <b>Lớp Của Cô</b> để ghép Ký hiệu riêng + Tên bé lên thiệp!
    </div>
  </div>`;
}

export function drawSpecialCardToCanvas(canvas, cardKind, cls, state) {
  const chibiTheme = cls.chibiTheme || 'pink_aodai';
  if (cardKind === 'schedule') {
    const cols = ['THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU'];
    if (cls.level === 'mamnon') {
      const rows = state.menuRaw.split(/\r?\n/).filter(Boolean).map((ln, idx) => {
        const [lbl, rest] = ln.includes(':') ? ln.split(/:(.+)/) : [`Bữa ${idx + 1}`, ln];
        return { label: lbl.trim(), cells: (rest || '').split('|').map((s) => s.trim()).slice(0, 5) };
      });
      renderGridScheduleCard(canvas, {
        chibiTheme, signBadge: 'Thực đơn', ribbonDate: `${state.schedSub} • ${cls.className.toUpperCase()}`, teacherName: cls.teacherName,
        colHeaders: cols, sections: [{ title: 'BỮA ĂN', headBg: '#059669', tint: '#f0fdf4', border: '#86efac', rows }],
        wishText: 'Chúc các bé yêu ăn ngon miệng, mau lớn!',
      });
    } else {
      const parseSec = (raw) => raw.split(/\r?\n/).filter(Boolean).map((ln, idx) => ({ label: `Tiết ${idx + 1}`, cells: ln.split('|').map((s) => s.trim()).slice(0, 5) }));
      renderGridScheduleCard(canvas, {
        chibiTheme, signBadge: 'Lịch học', ribbonDate: `${state.schedSub} • ${cls.className.toUpperCase()}`, teacherName: cls.teacherName,
        colHeaders: cols,
        sections: [
          { title: 'SÁNG', headBg: '#059669', tint: '#f0fdf4', border: '#86efac', compact: true, rows: parseSec(state.tkbAm) },
          { title: 'CHIỀU', headBg: '#0284c7', tint: '#f0f9ff', border: '#7dd3fc', compact: true, rows: parseSec(state.tkbPm) },
        ],
        wishText: 'Các con soạn đủ sách vở từ tối hôm trước nhé!',
      });
    }
    return;
  }

  if (cardKind === 'holiday') {
    const [yStr, mStr] = (state.holYm || '2026-12').split('-');
    renderHolidayCalendarCard(canvas, {
      chibiTheme, signBadge: state.holBadge || 'Nghỉ lễ',
      ribbonDate: `THÔNG BÁO ${cls.schoolName.toUpperCase()} • ${cls.className.toUpperCase()}`,
      teacherName: cls.teacherName,
      year: Number(yStr) || 2026, month: Number(mStr) || 12,
      offStart: Number(state.holStart) || 1, offEnd: Number(state.holEnd) || 1, backDay: Number(state.holBack) || 2,
      notes: state.holNotes.split(/\r?\n/).filter(Boolean),
    });
    return;
  }

  const kids = cls.students.filter((s) => {
    const m = String(s.dob || '').match(/^\d{1,2}[\/\-.](\d{1,2})/);
    return m && Number(m[1]) === Number(state.bdayMonth);
  }).map((s) => ({ name: s.nickname ? `${s.name} (${s.nickname})` : s.name, dob: s.dob, avatar: s.avatar || '🎂' }));
  renderBirthdayMonthCard(canvas, { chibiTheme, month: state.bdayMonth, className: cls.className, teacherName: cls.teacherName, kids, wishText: state.bdayWish });
}
