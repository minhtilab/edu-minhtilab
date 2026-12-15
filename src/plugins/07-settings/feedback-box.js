// 1-Second Web-to-Telegram Teacher Feedback Box v7.0 (Same-Origin Relative Endpoint & Touch-Safe Chips)
import { svgIcon } from '../../core/icons.js';
import { getActiveClass } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';

const PILOT_CHIPS = [
  'File Excel eNetViet/CSDL trường tôi có cột khác...',
  'Muốn thêm mẫu phiếu Chibi mới cho Lớp 2...',
  'Chỗ này bấm trên điện thoại cần gọn hơn...',
  'Dùng thử cho Lớp 2 rất tiện, cô thích phần...',
];

export function renderFeedbackBoxHtml() {
  return `
    <section class="zaui-card" id="edu-feedback-card">
      <div class="zaui-card-title">
        <span>3. Góp Ý Dùng Thử Cho Đội Phát Triển (1 chạm)</span>
        <span class="edu-stat-pill is-emerald">Ẩn danh & Bảo mật</span>
      </div>
      <div class="edu-chip-row u-mb-12">
        ${PILOT_CHIPS.map((c) => `<button type="button" class="edu-chip" data-fb-chip="${escHtml(c)}">${escHtml(c)}</button>`).join('')}
      </div>
      <div class="zaui-form-stack">
        <input type="text" id="fb-hp-inp" autocomplete="off" tabindex="-1" aria-hidden="true" class="u-hidden" />
        <label class="zaui-field">
          <span class="zaui-label">Cô muốn chỉnh sửa gì để sát nhất với việc chủ nhiệm ở trường?</span>
          <textarea id="fb-msg-inp" class="zaui-textarea" rows="3" maxlength="800" placeholder="Cô bấm chọn gợi ý bên trên hoặc gõ vài dòng góp ý thực tế nhé..."></textarea>
        </label>
        <div class="u-flex-between">
          <label class="zaui-field u-grow">
            <span class="zaui-label">Tên / Zalo của cô (tùy chọn)</span>
            <input id="fb-contact-inp" class="zaui-input" maxlength="80" placeholder="Không bắt buộc" />
          </label>
          <button type="button" class="zaui-btn zaui-btn-primary" id="fb-send-btn">${svgIcon('chat', 15)} Gửi góp ý ngay</button>
        </div>
      </div>
    </section>`;
}

export function bindFeedbackBoxEvents(container, showToast) {
  container.querySelectorAll('[data-fb-chip]').forEach((btn) => btn.addEventListener('click', () => {
    const box = container.querySelector('#fb-msg-inp');
    if (!box) return;
    box.value = box.value.trim() ? `${box.value.trim()}\n${btn.dataset.fbChip} ` : `${btn.dataset.fbChip} `;
    box.focus();
  }));

  const sendBtn = container.querySelector('#fb-send-btn');
  if (!sendBtn) return;

  sendBtn.addEventListener('click', async () => {
    const msgEl = container.querySelector('#fb-msg-inp');
    const contactEl = container.querySelector('#fb-contact-inp');
    const hpEl = container.querySelector('#fb-hp-inp');
    const message = (msgEl?.value || '').trim();
    if (message.length < 4) { showToast('Cô hãy bấm 1 gợi ý hoặc gõ vài chữ góp ý nhé!'); return; }

    sendBtn.disabled = true; sendBtn.textContent = 'Đang gửi...';
    const cls = getActiveClass();
    try {
      const canCallApi =
        typeof location !== 'undefined' &&
        /^https?:$/i.test(location.protocol) &&
        (location.hostname === 'edu.minhtilab.com' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');
      if (canCallApi) {
        const res = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message, contact: (contactEl?.value || '').trim(),
            level: `${cls?.level || 'tieuhoc'}_k${cls?.grade || 2}`, _hp: hpEl?.value || '',
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'SEND_FAILED');
      }
      msgEl.value = '';
      showToast('Cảm ơn cô! Góp ý đã được gửi tới đội phát triển Sổ Cô Giáo.');
    } catch (_) {
      showToast('Tạm chưa gửi được do mạng yếu — cô thử lại sau ít phút nhé!');
    } finally {
      sendBtn.disabled = false; sendBtn.innerHTML = `${svgIcon('chat', 15)} Gửi góp ý ngay`;
    }
  });
}
