// Cloudflare Worker v7.1.2: IPv6 /48 Fail-Closed Rate-Limiter, Hardened /api/* Security Headers & Stream Cap
const RATE_BUCKET = new Map();
const MAX_RATE_KEYS = 10_000;
const WINDOW_MS = 10 * 60 * 1000;
const WORKER_SEC_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
};

export function scrubAccidentalPii(text = '') {
  return String(text ?? '').trim().slice(0, 800).replace(/\b\d{9,15}\b/g, '[CHE_SO]');
}

export function normalizeRateKeyIp(rawIp = '') {
  const ip = String(rawIp || '').trim().toLowerCase();
  if (!ip) return '0.0.0.0';
  if (!ip.includes(':')) return /^\d{1,3}(\.\d{1,3}){3}$/.test(ip) ? ip : '0.0.0.0';
  let addr = ip.split('%')[0];
  const v4Tail = addr.match(/^(.*:)(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4Tail) {
    const hi = ((Number(v4Tail[2]) << 8) | Number(v4Tail[3])).toString(16);
    const lo = ((Number(v4Tail[4]) << 8) | Number(v4Tail[5])).toString(16);
    addr = `${v4Tail[1]}${hi}:${lo}`;
  }
  const halves = addr.split('::');
  if (halves.length > 2) return 'invalid-ipv6';
  const left = halves[0] ? halves[0].split(':').filter(Boolean) : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':').filter(Boolean) : [];
  const fill = halves.length === 2 ? Math.max(0, 8 - left.length - right.length) : 0;
  const full = [...left, ...Array(fill).fill('0'), ...right].slice(0, 8).map((g) => g.padStart(4, '0'));
  return full.length === 8 ? `${full.slice(0, 3).join(':')}::/48` : 'invalid-ipv6';
}

export function checkRateLimit(key, maxReq = 3, now = Date.now()) {
  const existing = RATE_BUCKET.get(key);
  const active = existing ? existing.filter((ts) => now - ts < WINDOW_MS) : [];
  if (active.length >= maxReq) {
    RATE_BUCKET.set(key, active);
    return false;
  }
  if (!existing && RATE_BUCKET.size >= MAX_RATE_KEYS) {
    for (const [k, arr] of RATE_BUCKET.entries()) {
      if (!arr.some((ts) => now - ts < WINDOW_MS)) RATE_BUCKET.delete(k);
    }
    if (RATE_BUCKET.size >= MAX_RATE_KEYS) return false;
  }
  active.push(now);
  RATE_BUCKET.set(key, active);
  return true;
}

async function checkPerIpQuota(env, scope, ipKey, perIpMax) {
  if (env?.API_RATE_LIMITER && typeof env.API_RATE_LIMITER.limit === 'function') {
    const edgeRes = await env.API_RATE_LIMITER.limit({ key: `${scope}:${ipKey}` });
    if (!edgeRes?.success) return false;
  }
  return checkRateLimit(`${scope}:${ipKey}`, perIpMax);
}

async function verifyTurnstileIfConfigured(env, token, remoteIp, fetchImpl) {
  if (!env?.TURNSTILE_SECRET_KEY) return true;
  if (!token || typeof token !== 'string' || token.length > 2048) return false;
  try {
    const res = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: remoteIp }),
    });
    const data = await res.json();
    return Boolean(res.ok && data?.success);
  } catch (_) {
    return false;
  }
}

function isAllowedOriginForRequest(request) {
  const origin = request.headers.get('Origin') || '';
  if (!origin) return false;
  const secSite = request.headers.get('Sec-Fetch-Site') || '';
  if (secSite && secSite !== 'same-origin' && secSite !== 'same-site' && secSite !== 'none') return false;
  const reqHost = new URL(request.url).hostname;
  if (reqHost === 'localhost' || reqHost === '127.0.0.1') {
    return origin === 'http://localhost:5173' || origin === 'http://127.0.0.1:5173' || origin === `http://${reqHost}:8787`;
  }
  return origin === 'https://edu.minhtilab.com';
}

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  return {
    ...WORKER_SEC_HEADERS,
    'Access-Control-Allow-Origin': isAllowedOriginForRequest(request) ? origin : 'https://edu.minhtilab.com',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function jsonResp(body, status = 200, request = null) {
  const headers = { ...WORKER_SEC_HEADERS, 'Content-Type': 'application/json; charset=utf-8', Vary: 'Origin' };
  if (request && isAllowedOriginForRequest(request)) headers['Access-Control-Allow-Origin'] = request.headers.get('Origin');
  return new Response(JSON.stringify(body), { status, headers });
}

async function readBoundedJson(request, maxBytes) {
  const cl = Number(request.headers.get('Content-Length') || 0);
  if (cl > maxBytes) throw new Error('PAYLOAD_TOO_LARGE');
  if (!request.body) return {};
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      try { await reader.cancel(); } catch (_) {}
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) { merged.set(c, off); off += c.byteLength; }
  return JSON.parse(new TextDecoder('utf-8').decode(merged));
}

export async function handleFeedbackRequest(request, env, fetchImpl = fetch) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(request) });
  if (request.method !== 'POST') return jsonResp({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405, request);
  if (!isAllowedOriginForRequest(request)) return jsonResp({ ok: false, error: 'FORBIDDEN_ORIGIN' }, 403, request);

  const rawIp = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
  const ipKey = normalizeRateKeyIp(rawIp);
  if (!(await checkPerIpQuota(env, 'fb', ipKey, 5))) {
    return jsonResp({ ok: false, error: 'RATE_LIMITED' }, 429, request);
  }

  let payload;
  try { payload = await readBoundedJson(request, 16_384); } catch (err) {
    const isBig = err?.message === 'PAYLOAD_TOO_LARGE';
    return jsonResp({ ok: false, error: isBig ? 'PAYLOAD_TOO_LARGE' : 'INVALID_JSON' }, isBig ? 413 : 400, request);
  }
  if (payload?._hp) return jsonResp({ ok: true }, 200, request);
  if (!(await verifyTurnstileIfConfigured(env, payload?.turnstileToken, rawIp, fetchImpl))) {
    return jsonResp({ ok: false, error: 'BOT_VERIFICATION_FAILED' }, 403, request);
  }

  const cleanMsg = scrubAccidentalPii(payload?.message || '');
  const contact = String(payload?.contact || '').trim().slice(0, 80);
  const level = String(payload?.level || 'tieuhoc').slice(0, 20);
  if (cleanMsg.length < 4) return jsonResp({ ok: false, error: 'MESSAGE_TOO_SHORT' }, 400, request);
  if (!env?.TELEGRAM_BOT_TOKEN || !env?.TELEGRAM_CHAT_ID) return jsonResp({ ok: false, error: 'FEEDBACK_NOT_CONFIGURED' }, 503, request);
  if (!checkRateLimit('global:fb', 25)) return jsonResp({ ok: false, error: 'RATE_LIMITED' }, 429, request);

  const tgText = ['📬 [Góp ý Sổ Cô Giáo — edu.minhtilab.com]', `• Cấp học: ${level}`, contact ? `• Liên hệ cô để lại: ${contact}` : '• Liên hệ: Ẩn danh', `• Nội dung: ${cleanMsg}`].join('\n');
  try {
    const tgRes = await fetchImpl(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: tgText, disable_web_page_preview: true }),
    });
    return tgRes.ok ? jsonResp({ ok: true }, 200, request) : jsonResp({ ok: false, error: 'UPSTREAM_BUSY' }, 502, request);
  } catch (_) { return jsonResp({ ok: false, error: 'NETWORK_ERROR' }, 502, request); }
}

export async function handleSmartOcrRequest(request, env, fetchImpl = fetch) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(request) });
  if (request.method !== 'POST') return jsonResp({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405, request);
  if (!isAllowedOriginForRequest(request)) return jsonResp({ ok: false, error: 'FORBIDDEN_ORIGIN' }, 403, request);

  const rawIp = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
  const ipKey = normalizeRateKeyIp(rawIp);
  if (!(await checkPerIpQuota(env, 'ocr', ipKey, 10))) {
    return jsonResp({ ok: false, fallback: 'client', error: 'RATE_LIMITED' }, 200, request);
  }
  if (!env?.GEMINI_API_KEY) return jsonResp({ ok: false, fallback: 'client' }, 200, request);
  if (!checkRateLimit('global:ocr', 40)) return jsonResp({ ok: false, fallback: 'client', error: 'RATE_LIMITED' }, 200, request);

  let body;
  try { body = await readBoundedJson(request, 3_600_000); } catch (_) { return jsonResp({ ok: false, fallback: 'client' }, 200, request); }
  if (!(await verifyTurnstileIfConfigured(env, body?.turnstileToken, rawIp, fetchImpl))) {
    return jsonResp({ ok: false, fallback: 'client', error: 'BOT_VERIFICATION_FAILED' }, 200, request);
  }
  const rawUrl = String(body?.imageDataUrl || '');
  if (rawUrl.length > 2_700_000) return jsonResp({ ok: false, fallback: 'client' }, 200, request);
  const m = rawUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m || m[2].length > 2_600_000) return jsonResp({ ok: false, fallback: 'client' }, 200, request);

  try {
    const cleanCell = (v) => String(v ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 1200);
    const prompt = 'Trích xuất chính xác 100% tiếng Việt có dấu từ ảnh lớp học này thành JSON {"grid":[["cột 1","cột 2",...]],"lines":["dòng 1",...]}. Nếu ảnh là bảng danh sách học sinh hoặc thời khóa biểu, đưa từng hàng vào grid. Nếu là bảng phấn dặn dò, đưa từng câu vào lines. Chỉ trả về JSON thuần.';
    const gRes = await fetchImpl('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: m[1], data: m[2] } }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.1 } }),
    });
    if (!gRes.ok) return jsonResp({ ok: false, fallback: 'client' }, 200, request);
    const parsed = JSON.parse((await gRes.json())?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    const safeGrid = Array.isArray(parsed.grid) ? parsed.grid.filter(Array.isArray).slice(0, 200).map((r) => r.slice(0, 32).map(cleanCell)) : [];
    const safeLines = Array.isArray(parsed.lines) ? parsed.lines.slice(0, 200).map(cleanCell).filter(Boolean) : [];
    return jsonResp({ ok: true, grid: safeGrid, lines: safeLines }, 200, request);
  } catch (_) { return jsonResp({ ok: false, fallback: 'client' }, 200, request); }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/feedback') return handleFeedbackRequest(request, env);
    if (url.pathname === '/api/smart-ocr') return handleSmartOcrRequest(request, env);
    if (env?.ASSETS) return env.ASSETS.fetch(request);
    return new Response('Not Found', { status: 404, headers: WORKER_SEC_HEADERS });
  },
};
