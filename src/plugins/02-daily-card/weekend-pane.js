// Standalone Weekend Homework Card Form, SGK Grade-2 / Preschool Templates & Canvas Driver v7.5.0
import { renderWeekendKawaiiCard } from '../../core/chibi-weekend.js';
import { escHtml } from '../../core/safe-dom.js';

export const WEEKEND_TEMPLATES = {
  tieuhoc: {
    kntt: {
      label: 'Mẫu Cuối Tuần SGK Kết nối tri thức',
      signTop: 'Dặn dò', signBottom: 'Cuối tuần', prepTitle: 'Chuẩn bị bài mới:',
      tasks: [
        'Hoàn thành VBT Toán ( Bài 31, tiết 1 )',
        'Hoàn thành VBT Tiếng Việt ( hết trang 86 )',
        'Hoàn thành phiếu bài tập cuối tuần.',
      ],
      prep: [
        'Đọc và trả lời câu hỏi bài “Cánh cửa nhớ bà” ( SGK TV, trang 123 - 124 )',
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
      label: 'Rèn nề nếp cuối tuần',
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
      label: 'Giữ ấm & Dinh dưỡng',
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
    .replace(/^(?:(?:[-•*+\u2605\u2606\u2b50\u2705\u2611\u2713\u2610]|\[[xX\u2713\s]\])\s*)+/u, '')
    .replace(/^\d+[.)]\s*/, '')
    .trim();
}

export function renderWeekendTemplateChipsHtml(cls) {
  const pool = cls.level === 'mamnon' ? WEEKEND_TEMPLATES.mamnon : WEEKEND_TEMPLATES.tieuhoc;
  return `<div class="edu-chip-row u-mt-12">
    ${Object.entries(pool).map(([k, v]) => `<button type="button" class="edu-chip ${cls.level !== 'mamnon' && cls.textbook === k ? 'is-active' : ''}" data-wk-tpl="${k}">${escHtml(v.label)}</button>`).join('')}
  </div>`;
}

export function renderWeekendEditorHtml(cls, state, ingestToolbarHtml) {
  const isMn = cls.level === 'mamnon';
  return `
    ${ingestToolbarHtml}
    <div class="zaui-form-stack">
      <div class="u-grid-2">
        <label class="zaui-field"><span class="zaui-label">Bảng gỗ dòng trên (chữ xanh)</span>
          <input id="wk-top" class="zaui-input" value="${escHtml(state.wkSignTop)}" placeholder="Dặn dò…" />
        </label>
        <label class="zaui-field"><span class="zaui-label">Bảng gỗ dòng dưới (chữ hồng)</span>
          <input id="wk-bot" class="zaui-input" value="${escHtml(state.wkSignBottom)}" placeholder="Cuối tuần…" />
        </label>
      </div>
      <label class="zaui-field">
        <span class="zaui-label">${isMn ? 'Phần 1 — Rèn nề nếp & Vui chơi cuối tuần (Mỗi dòng 1 ô tích)' : 'Phần 1 — Bài tập hoàn thành cuối tuần (Mỗi dòng 1 khung ô tích)'}</span>
        <textarea id="wk-tasks" class="zaui-textarea" rows="4">${escHtml(state.wkTasksRaw)}</textarea>
      </label>
      <div class="edu-callout edu-callout-amber zaui-form-stack">
        <label class="zaui-field">
          <span class="zaui-label">Tiêu đề mục chuẩn bị bài mới (Xoá trắng ô dưới nếu muốn ẩn mục này)</span>
          <input id="wk-prep-title" class="zaui-input" value="${escHtml(state.wkPrepTitle)}" placeholder="Chuẩn bị bài mới:" />
        </label>
        <label class="zaui-field">
          <span class="zaui-label">${isMn ? 'Phần 2 — Chuẩn bị ba lô sáng Thứ Hai' : 'Phần 2 — Chuẩn bị bài mới tuần tới (Chữ trong “ngoặc kép” tự tô nổi bật)'}</span>
          <textarea id="wk-prep" class="zaui-textarea" rows="4">${escHtml(state.wkPrepRaw)}</textarea>
        </label>
      </div>
    </div>`;
}

export function drawWeekendCardToCanvas(canvas, cls, state, bwPrint = false) {
  const lines = state.wkTasksRaw.split(/\r?\n/).map(stripBulletPrefix).filter(Boolean);
  const prepLines = state.wkPrepRaw.split(/\r?\n/).map(stripBulletPrefix).filter(Boolean);
  const defaultWkTheme = cls.level === 'mamnon' ? (cls.chibiTheme || 'bear_bunny') : 'teacher_checklist';
  const wkTheme = cls.weekendTheme || defaultWkTheme;
  renderWeekendKawaiiCard(canvas, {
    topHeader: `${cls.schoolName} • ${cls.className}`,
    subHeader: `${cls.teacherName} (${cls.className})`,
    signTop: state.wkSignTop || 'Dặn dò',
    signBottom: state.wkSignBottom || 'Cuối tuần',
    lines,
    prepTitle: state.wkPrepTitle || 'Chuẩn bị bài mới:',
    prepLines,
    wishText: wkTheme === 'teacher_checklist' ? 'Chúc các con học tốt!' : 'Chúc các con cuối tuần vui vẻ!',
    footerSign: `Trân trọng — ${cls.teacherName} (${cls.className})`,
    weekendTheme: wkTheme,
    bwPrint,
  });
}
