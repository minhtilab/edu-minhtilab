// Cloudflare Worker: 5-Layer Secured Web-to-Telegram Feedback Proxy (0% Secret/Phone Exposure)
const RATE_BUCKET = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQ_PER_WINDOW = 3;

const ALLOWED_ORIGINS = new Set([
  'https://edu.minhtilab.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

export function scrubAccidentalPii(text = '') {
  return String(text ?? '')
    .trim()
    .slice(0, 800)
    .replace(/\b\d{9,15}\b/g, '[CHE_SO]');
}

function checkRateLimit(ip, now = Date.now()) {
  if (RATE_BUCKET.size > 2000) RATE_BUCKET.clear();
  const prev = (RATE_BUCKET.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (prev.length >= MAX_REQ_PER_WINDOW) return false;
  prev.push(now);
  RATE_BUCKET.set(ip, prev);
  return true;
}

function jsonResp(body, status = 200, origin = '') {
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };
  if (ALLOWED_ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return new Response(JSON.stringify(body), { status, headers });
}

export async function handleFeedbackRequest(request, env, fetchImpl = fetch) {
  const origin = request.headers.get('Origin') || '';
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': ALLOWED_ORIGINS.has(origin) ? origin : 'https://edu.minhtilab.com',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (request.method !== 'POST') return jsonResp({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405, origin);
  if (origin && !ALLOWED_ORIGINS.has(origin)) return jsonResp({ ok: false, error: 'FORBIDDEN_ORIGIN' }, 403, origin);

  let payload;
  try {
    payload = await request.json();
  } catch (_) {
    return jsonResp({ ok: false, error: 'INVALID_JSON' }, 400, origin);
  }

  // Layer 2: Honeypot silent trap
  if (payload?._hp) return jsonResp({ ok: true }, 200, origin);

  const cleanMsg = scrubAccidentalPii(payload?.message || '');
  const contact = String(payload?.contact || '').trim().slice(0, 80);
  const level = String(payload?.level || 'tieuhoc').slice(0, 20);
  if (cleanMsg.length < 4) return jsonResp({ ok: false, error: 'MESSAGE_TOO_SHORT' }, 400, origin);

  // Layer 3: IP Rate Limit
  const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
  if (!checkRateLimit(ip)) return jsonResp({ ok: false, error: 'RATE_LIMITED' }, 429, origin);

  if (!env?.TELEGRAM_BOT_TOKEN || !env?.TELEGRAM_CHAT_ID) {
    return jsonResp({ ok: false, error: 'FEEDBACK_NOT_CONFIGURED' }, 503, origin);
  }

  const tgText = [
    '📬 [Góp ý Sổ Cô Giáo — edu.minhtilab.com]',
    `• Cấp học: ${level}`,
    contact ? `• Liên hệ cô để lại: ${contact}` : '• Liên hệ: Ẩn danh',
    `• Nội dung: ${cleanMsg}`,
  ].join('\n');

  try {
    const tgRes = await fetchImpl(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: tgText, disable_web_page_preview: true }),
    });
    if (!tgRes.ok) return jsonResp({ ok: false, error: 'UPSTREAM_BUSY' }, 502, origin);
    return jsonResp({ ok: true }, 200, origin);
  } catch (_) {
    return jsonResp({ ok: false, error: 'NETWORK_ERROR' }, 502, origin);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/feedback') {
      return handleFeedbackRequest(request, env);
    }
    if (env?.ASSETS) return env.ASSETS.fetch(request);
    return new Response('Not Found', { status: 404 });
  },
};
