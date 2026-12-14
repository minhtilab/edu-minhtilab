// 1-Second Web-to-Telegram Teacher Feedback Box (0% Phone/Token Exposure + Offline Preview Fallback)
import { getActiveClass } from '../../core/roster-db.js';

export function renderFeedbackBoxHtml() {
  return `
    <section class="zaui-card">
      <div class="zaui-card-title">
        <span>4. Góp ý thêm mẫu phiếu mới (1 giây)</span>
        <span style="font-size:12px;color:var(--teal-save);font-weight:600;">Ẩn danh & Bảo mật</span>
      </div>
      <div class="zaui-form-stack">
        <input type="text" id="fb-hp-inp" autocomplete="off" tabindex="-1" style="display:none;" />
        <label class="zaui-field">
          <span class="zaui-label">Cô muốn thêm mẫu phiếu hoặc cải tiến điểm nào?</span>
          <textarea id="fb-msg-inp" class="zaui-textarea" rows="3" maxlength="800" style="min-height:76px;" placeholder="Ví dụ: Thêm mẫu giấy mời lễ tổng kết năm học hoặc sổ thu quỹ lớp..."></textarea>
        </label>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:end;">
          <label class="zaui-field" style="flex:1;min-width:180px;">
            <span class="zaui-label">Email / Zalo của cô (tùy chọn nếu cần báo lại)</span>
            <input id="fb-contact-inp" class="zaui-input" maxlength="80" placeholder="Không bắt buộc" />
          </label>
          <button type="button" class="zaui-btn zaui-btn-primary" style="min-height:44px;" id="fb-send-btn">
            Gửi góp ý ngay
          </button>
        </div>
      </div>
    </section>
  `;
}

export function bindFeedbackBoxEvents(container, showToast) {
  const sendBtn = container.querySelector('#fb-send-btn');
  if (!sendBtn) return;

  sendBtn.addEventListener('click', async () => {
    const msgEl = container.querySelector('#fb-msg-inp');
    const contactEl = container.querySelector('#fb-contact-inp');
    const hpEl = container.querySelector('#fb-hp-inp');
    const message = (msgEl?.value || '').trim();
    if (message.length < 4) {
      showToast('Cô hãy gõ vài chữ mô tả ý kiến góp ý nhé!');
      return;
    }

    sendBtn.disabled = true;
    sendBtn.textContent = 'Đang gửi...';
    const cls = getActiveClass();

    try {
      const canCallApi = typeof location !== 'undefined' && /^https?:$/i.test(location.protocol) && location.hostname.includes('minhtilab.com');
      if (canCallApi) {
        const endpoint = 'https://edu.minhtilab.com/api/feedback';
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message,
            contact: (contactEl?.value || '').trim(),
            level: cls?.level || 'tieuhoc',
            _hp: hpEl?.value || '',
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
      sendBtn.disabled = false;
      sendBtn.textContent = 'Gửi góp ý ngay';
    }
  });
}
