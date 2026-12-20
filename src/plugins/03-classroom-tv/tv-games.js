// Classroom TV Modes v7.3.0: Top Chrome, Fair 36-45 Duck Race, 12 Grade-2 SGK Quiz Packs, Giant Board Directions & Calm Timer
import { svgIcon } from '../../core/icons.js';
import { escHtml } from '../../core/safe-dom.js';
import { playTvChime } from './tv-audio.js';
import { QUIZ_PRESETS, resolveQuizKey } from './tv-quiz-bank.js';
import { renderTvStarBoardHtml, tvNormalizeGroup } from './tv-star-board.js';

export { playTvChime, QUIZ_PRESETS };

export const CLASS_SIGNALS = [
  { id: 'read', title: 'ĐỌC THẦM & TỰ HỌC', rule: 'Giữ yên lặng tuyệt đối • Mắt dõi theo trang sách • Đọc nhẩm bằng mắt', mins: 15, callout: 'edu-callout-info' },
  { id: 'group', title: 'THẢO LUẬN NHÓM ĐÔI / 4', rule: 'Nói khẽ vừa đủ nghe trong nhóm • Lắng nghe & tôn trọng ý kiến bạn', mins: 5, callout: 'edu-callout-emerald' },
  { id: 'write', title: 'LÀM BÀI CÁ NHÂN VÀO VỞ', rule: 'Lưng thẳng, ngực không tì vào bàn • Viết chữ nắn nót • Làm xong tự soát lại bài', mins: 10, callout: 'edu-callout-amber' },
  { id: 'listen', title: 'LẮNG NGHE CÔ GIẢNG BÀI', rule: 'Khoanh tay đẹp trên bàn • Mắt hướng lên bảng lớp • Không nói chuyện riêng', mins: 3, callout: 'edu-callout-rose' },
  { id: 'hand', title: 'GIƠ TAY PHÁT BIỂU', rule: 'Giơ tay phải ngay ngắn • Chờ cô mời mới trả lời • Không nói leo đồng thanh', mins: 5, callout: 'edu-callout-info' },
  { id: 'break', title: 'GIẢI LAO TẠI CHỖ & UỐNG NƯỚC', rule: 'Vươn vai thư giãn nhẹ nhàng • Uống nước gọn gàng • Chuẩn bị sách vở tiết sau', mins: 2, callout: 'edu-callout-emerald' },
];

export const BOARD_DIRECTION_TEMPLATES = [
  { label: 'Mẫu Toán SGK', text: '1. Mở SGK Toán trang 48\n2. Làm Bài 1, Bài 2 vào vở ô ly\n3. Làm xong khoanh tay soát lại bài' },
  { label: 'Mẫu Tập viết / Chính tả', text: '1. Mở vở Tập viết & chỉnh thẳng tư thế ngồi\n2. Viết nắn nót bài trên bảng, giữ vở sạch đẹp\n3. Viết xong đặt bút xuống, đọc thầm bài mới' },
  { label: 'Mẫu Đọc & Thảo luận', text: '1. Đọc thầm bài tập đọc trong SGK (2 lượt)\n2. Thảo luận nhóm đôi trả lời Câu hỏi 1 & 2\n3. Giơ tay đẹp khi nhóm đã sẵn sàng' },
];

export function renderTvTopChromeHtml({ tvMode, presentCount, totalCount, soundMuted, teams }) {
  return `<section class="zaui-card" data-webmcp-tool="run_classroom_tv_interactive_tools">
    <div class="u-flex-between edu-tv-top-bar u-mb-12">
      <div class="zaui-seg-row edu-tv-mode-nav">
        <button type="button" class="zaui-seg-pill ${tvMode === 'duck' ? 'is-active' : ''}" data-tvm="duck">${svgIcon('shuffle', 15)} Đua Vịt Gọi Tên (${presentCount} bé)</button>
        <button type="button" class="zaui-seg-pill ${tvMode === 'gift' ? 'is-active' : ''}" data-tvm="gift">${svgIcon('gift', 15)} Hộp Quà Bí Mật (6 ô)</button>
        <button type="button" class="zaui-seg-pill ${tvMode === 'signal' ? 'is-active' : ''}" data-tvm="signal">${svgIcon('clock', 15)} Đèn Trật Tự & Đồng Hồ TV</button>
        <button type="button" class="zaui-seg-pill ${tvMode === 'stars' ? 'is-active' : ''}" data-tvm="stars">${svgIcon('star', 15)} Bảng Sao 4 Tổ (${totalCount} bé)</button>
      </div>
      <div class="edu-tv-top-actions">
        <button type="button" class="zaui-btn zaui-btn-sm" id="tv-mute-btn">${svgIcon(soundMuted ? 'mute' : 'volume', 15)} ${soundMuted ? 'Đang tắt tiếng' : 'Chuông vui'}</button>
        <button type="button" class="zaui-btn zaui-btn-sm" id="tv-fs-btn">${svgIcon('maximize', 15)} Toàn màn hình TV</button>
      </div>
    </div>
    <div class="edu-tv-team-grid">${teams.map((sc, i) => `<div class="edu-tv-team-card"><div><div class="u-text-accent">TỔ ${i + 1}</div><div class="edu-tv-team-score"><span data-tv-team-score="${i}">${sc}</span> <span class="u-text-muted">điểm</span></div></div><div class="u-flex-actions"><button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" aria-label="Trừ 1 điểm Tổ ${i + 1}" data-team-dec="${i}">−</button><button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" aria-label="Cộng 1 điểm Tổ ${i + 1}" data-team-inc="${i}">+1</button></div></div>`).join('')}</div>
  </section>`;
}

export function splitBoardDirectionLines(rawCustom = '', fallbackRule = '') {
  const src = String(rawCustom || '').trim() || String(fallbackRule || '').trim();
  if (!src) return [];
  const byNewline = src.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (byNewline.length > 1) return byNewline.slice(0, 5);
  return src.split(/\s*•\s*/).map((s) => s.trim()).filter(Boolean).slice(0, 5);
}

export function renderBoardLinesHtml(rawCustom = '', fallbackRule = '') {
  return splitBoardDirectionLines(rawCustom, fallbackRule).map((ln) => `<div class="edu-tv-board-line">${escHtml(ln)}</div>`).join('');
}

export function parseCustomQuizBoxes(rawText = '', fallbackKey = 'g2_toan_cong100') {
  const resolved = resolveQuizKey(fallbackKey, fallbackKey === 'mamnon_do' ? 'mamnon' : 'tieuhoc');
  const base = QUIZ_PRESETS[resolved]?.items || QUIZ_PRESETS.g2_toan_cong100.items;
  const rows = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => {
    const [q, ...rest] = line.split('|');
    return { q: q.trim(), a: rest.join('|').trim() || 'Cô nhận xét trực tiếp trên lớp', lucky: /may\s*mắn/i.test(q) };
  });
  if (!rows.length) return base.slice(0, 6);
  const padPool = rows.some((r) => r.lucky) ? base.filter((x) => !x.lucky) : base;
  const out = [...rows];
  let pIdx = 0;
  while (out.length < 6) out.push(padPool[pIdx++ % padPool.length]);
  return out.slice(0, 6);
}

function buildQuizOptionsHtml(cls, activeKey) {
  const entries = Object.entries(QUIZ_PRESETS);
  const ordered = cls?.level === 'mamnon' ? [...entries.filter(([k]) => k === 'mamnon_do'), ...entries.filter(([k]) => k !== 'mamnon_do')] : entries;
  return ordered.map(([k, v]) => `<option value="${k}" ${activeKey === k ? 'selected' : ''}>${escHtml(v.label)}</option>`).join('');
}

export function renderTvModeBodyHtml({
  tvMode, cls, present = [], calledIds = new Set(), previewRacers = [], racing = false, raceWinner = null,
  duckProgress = [], quizKey = 'g2_toan_cong100', showCustomEditor = false, boxes = [], openedBoxes = new Set(),
  activeBoxIdx = null, revealAns = false, sigIdx = 0, remainSec = 300, timerOn = false, focusMusicOn = false,
  editingDirections = false, micOn = false, noiseDb = 0, quietStars = 0, starState = {}, todayIso = '',
}) {
  if (tvMode === 'stars') return renderTvStarBoardHtml(cls, todayIso, starState);

  if (tvMode === 'duck') {
    const calledInPresent = present.filter((s) => calledIds.has(s.id)).length;
    const uncalledCnt = Math.max(0, present.length - calledInPresent);
    const waiting = previewRacers.length ? previewRacers : present.slice(0, 6);
    const laneData = duckProgress.length ? duckProgress : waiting.map((st) => ({ st, pos: 4 }));
    const winGroup = raceWinner ? tvNormalizeGroup(raceWinner.groupNo) : 1;
    const lanes = laneData.length
      ? laneData.map((d) => `<div class="edu-tv-lane"><div data-duck-lane class="edu-tv-racer" style="left:${d.pos}%;">${svgIcon('duck', 18, '#d97706')} ${escHtml(d.st.name)} <span class="u-text-muted">(Tổ ${tvNormalizeGroup(d.st.groupNo)})</span></div></div>`).join('')
      : `<div class="u-empty-state">Chưa có học sinh nào ở trạng thái <b>Có mặt</b> hôm nay. Cô sang mục <b>Lớp Của Cô</b> để điểm danh hoặc thêm danh sách nhé!</div>`;
    return `<section class="zaui-card">
      <div class="zaui-card-title">
        <div>
          <div>Đường Đua Vịt Gọi Tên Công Bằng (Đã gọi ${calledInPresent}/${present.length} bé • Còn ${uncalledCnt} bé chưa gọi)</div>
          <div class="edu-st-meta">Mỗi lượt bốc ngẫu nhiên công bằng ${laneData.length} tay đua từ tất cả các Tổ chưa gọi tên, không thiên vị đầu danh sách</div>
        </div>
        <div class="u-flex-wrap">
          <button type="button" class="zaui-btn zaui-btn-sm" id="duck-reroll-btn" ${racing || !present.length ? 'disabled' : ''}>${svgIcon('shuffle', 14)} Đổi 6 vịt khác</button>
          <button type="button" class="zaui-btn zaui-btn-sm" id="duck-reset-btn">${svgIcon('refresh', 14)} Làm mới lượt gọi</button>
          <button type="button" class="zaui-btn zaui-btn-primary" id="duck-go-btn" ${racing ? 'disabled' : ''}>${svgIcon('sparkles', 15)} Bắt Đầu Đua Ngay</button>
        </div>
      </div>
      ${raceWinner ? `<div class="edu-callout edu-callout-amber u-mb-12 u-text-center">
        <div class="u-text-amber">VỀ ĐÍCH ĐẦU TIÊN — CÔ MỜI CON:</div>
        <div class="edu-topbar-title u-mb-8">${escHtml(raceWinner.name)} (Tổ ${winGroup})</div>
        <div class="u-flex-center">
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-primary" id="duck-star-btn">${svgIcon('star', 14)} Thưởng +1 Sao cho ${escHtml(raceWinner.name.split(' ').slice(-1)[0])}</button>
          <button type="button" class="zaui-btn zaui-btn-sm" data-team-inc="${winGroup - 1}">${svgIcon('award', 14)} +1 Điểm Tổ ${winGroup}</button>
        </div>
      </div>` : ''}
      <div class="edu-tv-pond">${lanes}</div>
    </section>`;
  }

  if (tvMode === 'gift') {
    const activeKey = resolveQuizKey(quizKey, cls?.level);
    return `<section class="zaui-card">
      <div class="zaui-card-title">
        <span>Hộp Quà Bí Mật Khởi Động (12 Chủ Đề SGK Lớp 2 & Tự Soạn)</span>
        <div class="u-flex-wrap">
          <select id="tv-quiz-sel" class="zaui-select u-w-auto" aria-label="Chọn chủ đề câu hỏi Hộp Quà">
            ${buildQuizOptionsHtml(cls, activeKey)}
            <option value="custom" ${activeKey === 'custom' ? 'selected' : ''}>Bộ câu hỏi cô tự soạn</option>
          </select>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-soft" id="tv-shuffle-gift-btn">${svgIcon('shuffle', 14)} Trộn vị trí 6 hộp</button>
          <button type="button" class="zaui-btn zaui-btn-sm" id="tv-edit-quiz-btn">${svgIcon('edit', 14)} Soạn câu hỏi</button>
          <button type="button" class="zaui-btn zaui-btn-sm" id="tv-reset-gift-btn">${svgIcon('refresh', 14)} Đóng lại 6 hộp</button>
        </div>
      </div>
      ${showCustomEditor ? `<div class="edu-callout u-mb-12">
        <div class="zaui-label u-mb-8">Gõ tối đa 6 dòng tương ứng 6 hộp theo mẫu: <code>Câu hỏi | Đáp án</code> (dòng có chữ "may mắn" sẽ thành Ô Quà +2 điểm)</div>
        <textarea id="tv-custom-raw" class="zaui-textarea" rows="3" placeholder="Tính nhẩm 35 + 17 = ? | 52">${escHtml(cls.quizCustomRaw || '')}</textarea>
      </div>` : ''}
      ${activeBoxIdx !== null && boxes[activeBoxIdx] ? `<div class="edu-callout edu-callout-amber u-mb-12 u-text-center">
        <div class="u-text-amber">HỘP QUÀ SỐ ${activeBoxIdx + 1}</div>
        <div class="edu-topbar-title u-mb-8">${escHtml(boxes[activeBoxIdx].q)}</div>
        ${revealAns ? `<div class="edu-stat-pill is-emerald u-mb-8">Đáp án: ${escHtml(boxes[activeBoxIdx].a)}</div>` : ''}
        <div class="u-flex-center">
          ${!revealAns ? `<button type="button" class="zaui-btn zaui-btn-primary" id="tv-show-ans">${svgIcon('eye', 15)} Hiện đáp án</button>` : ''}
          ${[0, 1, 2, 3].map((t) => `<button type="button" class="zaui-btn zaui-btn-sm" data-gift-award="${t}">+${boxes[activeBoxIdx].lucky ? 2 : 1} Tổ ${t + 1}</button>`).join('')}
          <button type="button" class="zaui-btn zaui-btn-sm" id="tv-close-box">Đóng hộp</button>
        </div>
      </div>` : ''}
      <div class="edu-tv-gift-grid">${boxes.map((_, i) => {
        const opened = openedBoxes.has(i);
        return `<button type="button" class="edu-tv-gift-btn ${opened ? 'is-opened' : ''}" data-open-box="${i}"><div>${svgIcon(opened ? 'check' : 'gift', 28)}</div><div class="edu-st-name u-mt-12">Hộp Quà ${i + 1}</div><div class="edu-st-meta">${opened ? 'Đã mở' : 'Bấm mở câu hỏi'}</div></button>`;
      }).join('')}</div>
    </section>`;
  }

  const sig = CLASS_SIGNALS[sigIdx] || CLASS_SIGNALS[0];
  const hasCustomDir = Boolean(String(cls?.tvDirections || '').trim());
  const mm = String(Math.floor(remainSec / 60)).padStart(2, '0'), ss = String(remainSec % 60).padStart(2, '0');
  return `<section class="zaui-card">
    <div class="edu-chip-row u-mb-12">${CLASS_SIGNALS.map((s, i) => `<button type="button" class="edu-chip ${sigIdx === i ? 'is-active' : ''}" data-sig-idx="${i}">${escHtml(s.title)}</button>`).join('')}</div>
    <div class="edu-callout ${sig.callout}">
      <div class="u-text-center"><div class="edu-topbar-title">${escHtml(sig.title)}</div></div>
      <div class="edu-tv-board u-mt-12">
        <div class="edu-tv-board-hdr">
          <span class="edu-tv-board-tag">${svgIcon('book', 15)} NHIỆM VỤ TRÊN BẢNG ${hasCustomDir ? '(ĐÃ LƯU THEO LỚP)' : '(MẶC ĐỊNH)'}</span>
          <div class="u-flex-wrap">
            <button type="button" class="zaui-btn zaui-btn-sm ${editingDirections ? 'zaui-btn-soft' : ''}" id="tv-edit-dir-btn" aria-expanded="${editingDirections}">${svgIcon('edit', 14)} ${editingDirections ? 'Thu gọn ô sửa' : 'Gõ nhiệm vụ bài học'}</button>
            <button type="button" class="zaui-btn zaui-btn-sm" id="tv-reset-dir-btn" ${hasCustomDir ? '' : 'disabled'}>${svgIcon('refresh', 14)} Khôi phục mặc định</button>
          </div>
        </div>
        <div id="tv-board-lines" class="edu-tv-board-lines">${renderBoardLinesHtml(cls?.tvDirections, sig.rule)}</div>
        ${editingDirections ? `<div class="edu-tv-board-editor u-mt-12">
          <div class="edu-chip-row u-mb-8">${BOARD_DIRECTION_TEMPLATES.map((tpl, idx) => `<button type="button" class="edu-chip" data-dir-tpl="${idx}">${escHtml(tpl.label)}</button>`).join('')}</div>
          <textarea id="tv-dir-inp" class="zaui-textarea" rows="3" maxlength="600" aria-label="Gõ nhiệm vụ bài học hiển thị chữ lớn trên TV" placeholder="1. Mở SGK Toán trang 48&#10;2. Làm Bài 1, Bài 2 vào vở ô ly&#10;3. Làm xong khoanh tay đọc sách">${escHtml(cls?.tvDirections || '')}</textarea>
        </div>` : ''}
      </div>
      <div class="u-text-center">
        <div id="tv-clock-readout" class="edu-tv-clock">${mm}:${ss}</div>
        <div class="u-flex-center">
          <button type="button" class="zaui-btn zaui-btn-primary" id="tv-timer-toggle">${timerOn ? 'Tạm dừng' : 'Bắt đầu đếm ngược'}</button>
          <button type="button" class="zaui-btn zaui-btn-sm zaui-btn-soft u-tabular" id="tv-add-1m">+1 phút</button>
          <button type="button" class="zaui-btn zaui-btn-sm u-tabular" id="tv-add-30s">+30s</button>
          ${[2, 5, 10, 15].map((m) => `<button type="button" class="zaui-btn zaui-btn-sm u-tabular" data-set-min="${m}">${m} phút</button>`).join('')}
          <button type="button" class="zaui-btn zaui-btn-sm ${focusMusicOn ? 'zaui-btn-emerald' : ''}" id="tv-focus-music-btn" aria-pressed="${focusMusicOn}">${svgIcon('music', 15)} ${focusMusicOn ? 'Đang phát Nhạc tập trung' : 'Nhạc nền Tập trung'}</button>
          <button type="button" class="zaui-btn zaui-btn-sm ${micOn ? 'zaui-btn-soft' : ''}" id="tv-mic-btn">${svgIcon('mic', 15)} ${micOn ? 'Tắt Micro đo ồn' : 'Đèn Trật Tự (Micro)'}</button>
        </div>
        ${micOn ? `<div class="edu-callout u-mt-12"><div id="tv-noise-lbl" class="edu-st-name u-mb-8">Lớp rất trật tự (${quietStars} Sao yên lặng)</div><progress id="tv-noise-bar" max="100" value="${noiseDb}" class="u-canvas-fluid"></progress></div>` : ''}
      </div>
    </div>
  </section>`;
}
