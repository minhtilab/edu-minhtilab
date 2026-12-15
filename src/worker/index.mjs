// Cloudflare Worker: Secured Web-to-Telegram Feedback Proxy + Ephemeral RAM-Only /api/smart-ocr (0% Data Retention)
const RATE_BUCKET = new Map();
const WINDOW_MS = 10 * 60 * 1000;

const ALLOWED_ORIGINS = new Set([
  'https://edu.minhtilab.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

export function scrubAccidentalPii(text = '') {
  return String(text ?? '').trim().slice(0, 800).replace(/\b\d{9,15}\b/g, '[CHE_SO]');
}

function checkRateLimit(key, maxReq = 3, now = Date.now()) {
  if (RATE_BUCKET.size > 2500) RATE_BUCKET.clear();
  const prev = (RATE_BUCKET.get(key) || []).filter((ts) => now - ts < WINDOW_MS);
  if (prev.length >= maxReq) return false;
  prev.push(now);
  RATE_BUCKET.set(key, prev);
  return true;
}

function corsHeaders(origin = '') {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.has(origin) ? origin : 'https://edu.minhtilab.com',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function jsonResp(body, status = 200, origin = '') {
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };
  if (ALLOWED_ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return new Response(JSON.stringify(body), { status, headers });
}

export async function handleFeedbackRequest(request, env, fetchImpl = fetch) {
  const origin = request.headers.get('Origin') || '';
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) });
  if (request.method !== 'POST') return jsonResp({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405, origin);
  if (origin && !ALLOWED_ORIGINS.has(origin)) return jsonResp({ ok: false, error: 'FORBIDDEN_ORIGIN' }, 403, origin);

  let payload;
  try { payload = await request.json(); } catch (_) { return jsonResp({ ok: false, error: 'INVALID_JSON' }, 400, origin); }
  if (payload?._hp) return jsonResp({ ok: true }, 200, origin);

  const cleanMsg = scrubAccidentalPii(payload?.message || '');
  const contact = String(payload?.contact || '').trim().slice(0, 80);
  const level = String(payload?.level || 'tieuhoc').slice(0, 20);
  if (cleanMsg.length < 4) return jsonResp({ ok: false, error: 'MESSAGE_TOO_SHORT' }, 400, origin);

  const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
  if (!checkRateLimit(`fb:${ip}`, 5)) return jsonResp({ ok: false, error: 'RATE_LIMITED' }, 429, origin);
  if (!env?.TELEGRAM_BOT_TOKEN || !env?.TELEGRAM_CHAT_ID) return jsonResp({ ok: false, error: 'FEEDBACK_NOT_CONFIGURED' }, 503, origin);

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
    return tgRes.ok ? jsonResp({ ok: true }, 200, origin) : jsonResp({ ok: false, error: 'UPSTREAM_BUSY' }, 502, origin);
  } catch (_) {
    return jsonResp({ ok: false, error: 'NETWORK_ERROR' }, 502, origin);
  }
}

export async function handleSmartOcrRequest(request, env, fetchImpl = fetch) {
  const origin = request.headers.get('Origin') || '';
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) });
  if (request.method !== 'POST') return jsonResp({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405, origin);
  if (origin && !ALLOWED_ORIGINS.has(origin)) return jsonResp({ ok: false, error: 'FORBIDDEN_ORIGIN' }, 403, origin);

  const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
  if (!checkRateLimit(`ocr:${ip}`, 15)) return jsonResp({ ok: false, fallback: 'client', error: 'RATE_LIMITED' }, 200, origin);
  if (!env?.GEMINI_API_KEY) return jsonResp({ ok: false, fallback: 'client' }, 200, origin);

  let body;
  try { body = await request.json(); } catch (_) { return jsonResp({ ok: false, fallback: 'client' }, 200, origin); }
  const m = String(body?.imageDataUrl || '').match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!m || m[2].length > 2_600_000) return jsonResp({ ok: false, fallback: 'client' }, 200, origin);

  try {
    const prompt = 'Trích xuất chính xác 100% tiếng Việt có dấu từ ảnh lớp học này thành JSON {"grid":[["cột 1","cột 2",...]],"lines":["dòng 1",...]}. Nếu ảnh là bảng danh sách học sinh hoặc thời khóa biểu, đưa từng hàng vào grid. Nếu là bảng phấn dặn dò, đưa từng câu vào lines. Chỉ trả về JSON thuần.';
    const gRes = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: m[1], data: m[2] } }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
      }),
    });
    if (!gRes.ok) return jsonResp({ ok: false, fallback: 'client' }, 200, origin);
    const gJson = await gRes.json();
    const rawTxt = gJson?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawTxt);
    return jsonResp({ ok: true, grid: Array.isArray(parsed.grid) ? parsed.grid : [], lines: Array.isArray(parsed.lines) ? parsed.lines : [] }, 200, origin);
  } catch (_) {
    return jsonResp({ ok: false, fallback: 'client' }, 200, origin);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/feedback') return handleFeedbackRequest(request, env);
    if (url.pathname === '/api/smart-ocr') return handleSmartOcrRequest(request, env);
    if (env?.ASSETS) return env.ASSETS.fetch(request);
    return new Response('Not Found', { status: 404 });
  },
};
