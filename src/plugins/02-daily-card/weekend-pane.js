// Standalone Weekend Homework Card Form, SGK Grade-2 / Preschool Templates & Canvas Driver (v6.2)
import { renderWeekendKawaiiCard } from '../../core/chibi-weekend.js';
import { escHtml } from '../../core/safe-dom.js';

export const WEEKEND_TEMPLATES = {
  tieuhoc: {
    kntt: {
      label: 'Mẫu Cuối Tuần SGK Kết nối tri thức',
      signTop: 'Dặn dò', signBottom: 'Cuối tuần', prepTitle: 'Chuẩn bị bài mới:',
      tasks: [
        'Hoàn thành VBT Toán ( Bài 24, tiết 1 )',
        'Hoàn thành VBT Tiếng Việt ( hết tuần 13 )',
        'Hoàn thành phiếu cuối tuần.',
      ],
      prep: [
        'Đọc bài “Sự tích hoa tỉ muội” và trả lời các câu hỏi cuối bài.',
        'Bài 25 “Điểm, đoạn thẳng, đường thẳng, đường cong, ba điểm thẳng hàng”',
      ],
    },
    canhdieu: {
      label: 'Mẫu Cuối Tuần SGK Cánh Diều',
      signTop: 'Dặn dò', signBottom: 'Cuối tuần', prepTitle: 'Chuẩn bị bài mới:',
      tasks: [
        'Hoàn thành VBT Toán ( Ôn tập phép cộng, phép trừ )',
        'Hoàn thành VBT Tiếng Việt ( Luyện viết đoạn văn ngắn )',
        'Hoàn thành phiếu cuối tuần.',
      ],
      prep: [
        'Đọc bài “Cây xoài của ông em” và trả lời các câu hỏi cuối bài.',
        'Xem trước bài Toán “Đường thẳng – Đường cong” cho tuần học mới.',
      ],
    },
    ctst: {
      label: 'Mẫu Cuối Tuần SGK Chân trời sáng tạo',
      signTop: 'Dặn dò', signBottom: 'Cuối tuần', prepTitle: 'Chuẩn bị bài mới:',
      tasks: [
        'Hoàn thành VBT Toán ( Thu thập, phân loại, kiểm đếm )',
        'Hoàn thành VBT Tiếng Việt ( Ôn chữ hoa & chính tả tuần )',
        'Hoàn thành phiếu cuối tuần.',
      ],
      prep: [
        'Đọc bài “Con lợn đất” và tìm hiểu ý nghĩa tiết kiệm nhỏ.',
        'Chuẩn bị thước thẳng và bút chì màu cho tiết Toán đầu tuần.',
      ],
    },
  },
  mamnon: {
    mn_routine: {
      label: '🧸 Rèn nề nếp cuối tuần',
      signTop: 'Nhắn gửi', signBottom: 'Cuối tuần', prepTitle: 'Chuẩn bị sáng Thứ Hai:',
      tasks: [
        'Khuyến khích bé tự xúc ăn gọn gàng và uống đủ sữa tươi tại nhà.',
        'Đọc truyện tranh, trò chuyện cùng bé trước giờ đi ngủ tối.',
        'Rèn thói quen tự cất gọn đồ chơi sau khi chơi xong.',
      ],
      prep: [
        'Chuẩn bị trong ba lô 02 bộ quần áo dự phòng phù hợp thời tiết.',
        'Kiểm tra cắt móng tay gọn gàng cho bé trước khi đến lớp đầu tuần.',
      ],
    },
    mn_health: {
      label: '🌡️ Giữ ấm & Dinh dưỡng',
      signTop: 'Chăm sóc', signBottom: 'Cuối tuần', prepTitle: 'Chuẩn bị sáng Thứ Hai:',
      tasks: [
        'Giữ ấm cổ, bàn chân và cho bé uống nước ấm khi trời chuyển lạnh.',
        'Hạn chế đồ uống lạnh, bổ sung cam ngọt và sữa chua cho bé.',
      ],
      prep: [
        'Mang theo 01 mũ len mềm và khăn quàng mỏng có thêu tên bé.',
        'Nếu bé cần gửi thuốc theo đơn, Ba Mẹ ghi rõ liều uống báo cô nhé!',
      ],
    },
  },
};

export function getInitialWeekendFields(cls) {
  const tpl = cls.level === 'mamnon'
    ? WEEKEND_TEMPLATES.mamnon.mn_routine
    : (WEEKEND_TEMPLATES.tieuhoc[cls.textbook] || WEEKEND_TEMPLATES.tieuhoc.kntt);
  return {
    wkLevel: cls.level,
    wkSignTop: tpl.signTop,
    wkSignBottom: tpl.signBottom,
    wkTasksRaw: tpl.tasks.join('\n'),
    wkPrepTitle: tpl.prepTitle,
    wkPrepRaw: tpl.prep.join('\n'),
  };
}

export function stripBulletPrefix(line = '') {
  return String(line)
    .replace(/^(?:(?:[-•*+★☆⭐✅☑✓☐]|\[[xX✓\s]\])\s*)+/u, '')
    .replace(/^\d+[.)]\s*/, '')
    .trim();
}

export function renderWeekendTemplateChipsHtml(cls) {
  if (cls.level === 'mamnon') {
    return `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
      ${Object.entries(WEEKEND_TEMPLATES.mamnon).map(([k, v]) => `<button type="button" class="zaui-seg-pill" style="min-height:30px;padding:4px 10px;font-size:12px;" data-wk-tpl="${k}">${escHtml(v.label)}</button>`).join('')}
    </div>`;
  }
  return `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
    ${Object.entries(WEEKEND_TEMPLATES.tieuhoc).map(([k, v]) => `<button type="button" class="zaui-seg-pill ${cls.textbook === k ? 'is-active' : ''}" style="min-height:30px;padding:4px 10px;font-size:12px;" data-wk-tpl="${k}">${escHtml(v.label)}</button>`).join('')}
  </div>`;
}

export function renderWeekendEditorHtml(cls, state, ingestToolbarHtml) {
  const isMn = cls.level === 'mamnon';
  return `
    ${ingestToolbarHtml}
    <div class="zaui-form-stack">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <label class="zaui-field"><span class="zaui-label">Bảng gỗ dòng trên (chữ xanh)</span>
          <input id="wk-top" class="zaui-input" value="${escHtml(state.wkSignTop)}" placeholder="Dặn dò" />
        </label>
        <label class="zaui-field"><span class="zaui-label">Bảng gỗ dòng dưới (chữ hồng)</span>
          <input id="wk-bot" class="zaui-input" value="${escHtml(state.wkSignBottom)}" placeholder="Cuối tuần" />
        </label>
      </div>
      <label class="zaui-field">
        <span class="zaui-label">${isMn ? '✅ Phần 1 — Rèn nề nếp & Vui chơi cuối tuần (Mỗi dòng 1 ô tích [✓])' : '✅ Phần 1 — Bài tập hoàn thành cuối tuần (Mỗi dòng 1 khung ô tích [✓])'}</span>
        <textarea id="wk-tasks" class="zaui-textarea" rows="4">${escHtml(state.wkTasksRaw)}</textarea>
      </label>
      <div style="background:#fffbeb;border:1.5px dashed #f59e0b;border-radius:12px;padding:10px;">
        <label class="zaui-field" style="margin-bottom:8px;">
          <span class="zaui-label" style="color:#b45309;">♥ Tiêu đề khung đám mây chuẩn bị tuần tới (Xoá trắng ô dưới nếu muốn ẩn khung này)</span>
          <input id="wk-prep-title" class="zaui-input" value="${escHtml(state.wkPrepTitle)}" placeholder="Chuẩn bị bài mới:" />
        </label>
        <label class="zaui-field">
          <span class="zaui-label" style="color:#b45309;">${isMn ? '⭐ Phần 2 — Chuẩn bị ba lô sáng Thứ Hai (Mỗi dòng 1 mục ngôi sao ★)' : '⭐ Phần 2 — Chuẩn bị bài mới tuần tới (Mỗi dòng 1 mục ngôi sao ★ • Chữ trong “ngoặc kép” tự tô hồng)'}</span>
          <textarea id="wk-prep" class="zaui-textarea" rows="4">${escHtml(state.wkPrepRaw)}</textarea>
        </label>
      </div>
    </div>`;
}

export function drawWeekendCardToCanvas(canvas, cls, state, bwPrint = false) {
  const lines = state.wkTasksRaw.split(/\r?\n/).map(stripBulletPrefix).filter(Boolean);
  const prepLines = state.wkPrepRaw.split(/\r?\n/).map(stripBulletPrefix).filter(Boolean);
  const defaultWkTheme = cls.level === 'mamnon' ? (cls.chibiTheme || 'bear_bunny') : 'student_duo';
  renderWeekendKawaiiCard(canvas, {
    topHeader: `${cls.schoolName} • ${cls.className}`,
    subHeader: `${cls.teacherName} (${cls.className})`,
    signTop: state.wkSignTop || 'Dặn dò',
    signBottom: state.wkSignBottom || 'Cuối tuần',
    lines,
    prepTitle: state.wkPrepTitle || 'Chuẩn bị bài mới:',
    prepLines,
    wishText: 'Chúc các con cuối tuần vui vẻ!',
    footerSign: `Trân trọng — ${cls.teacherName} (${cls.className})`,
    weekendTheme: cls.weekendTheme || defaultWkTheme,
    bwPrint,
  });
}
