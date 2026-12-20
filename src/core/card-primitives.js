// Canvas 2D Primitives v7.4.1: Pooled Offscreen HD Canvas, Pending-Copy Guard, Zero-Alloc Mipmap & Safari/Zalo Share Helper
import { waitForCanvasChibiReady } from './chibi-assets.js';
import { svgIcon } from './icons.js';
import { escHtml, isZaloWebView, wireDialogModal } from './safe-dom.js';

let scratchMeasureCtx = null, mipStepA = null, mipStepB = null;

export function getScratchMeasureCtx(fallbackCanvas) {
  if (typeof document !== 'undefined') {
    if (!scratchMeasureCtx) {
      const c = document.createElement('canvas');
      c.width = 1; c.height = 1;
      scratchMeasureCtx = c.getContext('2d');
    }
    if (scratchMeasureCtx) return scratchMeasureCtx;
  }
  return fallbackCanvas.getContext('2d');
}

export function beginHdCardRender(canvas, w, h) {
  if (typeof document === 'undefined' || !canvas?.isConnected) {
    canvas.width = w; canvas.height = h; canvas.__hdCanvas = null;
    return canvas.getContext('2d');
  }
  const hd = canvas.__hdCanvas || document.createElement('canvas');
  hd.width = w; hd.height = h;
  canvas.__hdCanvas = hd;
  if (!canvas.width || !canvas.height) { canvas.width = w; canvas.height = h; }
  return hd.getContext('2d');
}

export function scheduleCardRedraw(canvas, drawFn) {
  if (!canvas || typeof window === 'undefined') { drawFn(); return; }
  canvas.__pendingDraw = drawFn;
  if (canvas.__redrawTimer) return;
  canvas.__redrawTimer = window.setTimeout(() => {
    canvas.__redrawTimer = 0;
    const run = () => { const fn = canvas.__pendingDraw; canvas.__pendingDraw = null; if (fn && canvas.isConnected) fn(); };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
    else run();
  }, 32);
}

export function flushCardRedraw(canvas) {
  if (!canvas) return;
  if (canvas.__redrawTimer) { clearTimeout(canvas.__redrawTimer); canvas.__redrawTimer = 0; }
  const fn = canvas.__pendingDraw;
  canvas.__pendingDraw = null;
  if (fn) fn();
}

export function wrapLines(ctx, text, maxWidth) {
  const rawWords = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!rawWords.length) return [];
  const words = [];
  for (const w of rawWords) {
    if (ctx.measureText(w).width <= maxWidth) words.push(w);
    else {
      let chunk = '';
      for (const ch of w) {
        if (chunk && ctx.measureText(chunk + ch).width > maxWidth) { words.push(chunk); chunk = ch; }
        else chunk += ch;
      }
      if (chunk) words.push(chunk);
    }
  }
  const lines = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${cur} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) cur = test;
    else { lines.push(cur); cur = words[i]; }
  }
  lines.push(cur);
  return lines;
}

export function roundBox(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function presentCrispPreviewCanvas(canvas) {
  if (!canvas || typeof document === 'undefined' || !canvas.isConnected) return;
  let hd = canvas.__hdCanvas;
  if (!hd) {
    hd = document.createElement('canvas');
    hd.width = canvas.width; hd.height = canvas.height;
    hd.getContext('2d').drawImage(canvas, 0, 0);
    canvas.__hdCanvas = hd;
  }
  const cssW = canvas.clientWidth || 0;
  if (!cssW) {
    if (typeof requestAnimationFrame === 'function' && !canvas.__rafMip) {
      canvas.__rafMip = 1;
      requestAnimationFrame(() => { canvas.__rafMip = 0; if (canvas.isConnected && canvas.clientWidth > 0) presentCrispPreviewCanvas(canvas); });
    }
    return;
  }
  canvas.__lastCssW = cssW;
  const dpr = Math.min(3, Math.max(1, (typeof window !== 'undefined' && window.devicePixelRatio) || 1));
  const srcW = hd.width, srcH = hd.height, targetW = Math.round(cssW * dpr);
  if (targetW < 120 || targetW >= srcW * 0.86) {
    if (canvas.width !== srcW || canvas.height !== srcH) { canvas.width = srcW; canvas.height = srcH; }
    canvas.getContext('2d').drawImage(hd, 0, 0);
  } else {
    if (!mipStepA) { mipStepA = document.createElement('canvas'); mipStepB = document.createElement('canvas'); }
    let cur = hd, curW = srcW, curH = srcH, flip = false;
    while (curW > targetW * 1.65) {
      const nw = Math.max(targetW, Math.round(curW * 0.5)), nh = Math.max(1, Math.round((srcH * nw) / srcW));
      const step = flip ? mipStepB : mipStepA;
      flip = !flip;
      step.width = nw; step.height = nh;
      const sctx = step.getContext('2d');
      sctx.imageSmoothingEnabled = true; sctx.imageSmoothingQuality = 'high';
      sctx.drawImage(cur, 0, 0, curW, curH, 0, 0, nw, nh);
      cur = step; curW = nw; curH = nh;
    }
    const targetH = Math.max(1, Math.round((srcH * targetW) / srcW));
    if (canvas.width !== targetW || canvas.height !== targetH) { canvas.width = targetW; canvas.height = targetH; }
    const dctx = canvas.getContext('2d');
    dctx.imageSmoothingEnabled = true; dctx.imageSmoothingQuality = 'high';
    dctx.drawImage(cur, 0, 0, curW, curH, 0, 0, targetW, targetH);
  }

  if (typeof ResizeObserver === 'function' && !canvas.__mipRo) {
    const ro = new ResizeObserver(() => {
      if (!canvas.isConnected) {
        ro.disconnect(); canvas.__mipRo = null;
        if (canvas.__hdCanvas && !canvas.__copyPending) { canvas.__hdCanvas.width = 0; canvas.__hdCanvas.height = 0; canvas.__hdCanvas = null; }
        return;
      }
      const nextCssW = canvas.clientWidth || 0;
      // Defer to next frame: resizing the canvas inside the RO callback triggers Safari "ResizeObserver loop" console errors
      if (canvas.__hdCanvas && nextCssW > 0 && Math.abs(nextCssW - (canvas.__lastCssW || 0)) >= 4 && !canvas.__rafRo) {
        canvas.__rafRo = requestAnimationFrame(() => { canvas.__rafRo = 0; if (canvas.isConnected && canvas.__hdCanvas) presentCrispPreviewCanvas(canvas); });
      }
    });
    ro.observe(canvas);
    canvas.__mipRo = ro;
  }
}

export function getCardPalette(accentHex = '#0068ff', bw = false) {
  if (bw) return { mat: '#ffffff', accent: '#000000', bannerStart: '#ffffff', bannerEnd: '#ffffff', cellBorder: '#000000', cellAlt: '#ffffff', badgeBg: '#ffffff', badgeFg: '#000000', qrTint: '#ffffff', rule: '#000000' };
  const low = String(accentHex).toLowerCase();
  if (low.includes('0f766e') || low.includes('0d9488') || low.includes('059669')) return { mat: '#e8f6f3', accent: '#0d8276', bannerStart: '#0f8a7e', bannerEnd: '#0b6960', cellBorder: '#7cd4c8', cellAlt: '#f4fbf9', badgeBg: '#0d8276', badgeFg: '#ffffff', qrTint: '#eefaf7', rule: '#99e2d8' };
  if (low.includes('d97706') || low.includes('b45309') || low.includes('dc2626')) return { mat: '#fdf3e7', accent: '#c96a08', bannerStart: '#e07c12', bannerEnd: '#b85c06', cellBorder: '#f3c178', cellAlt: '#fffaf2', badgeBg: '#d9730d', badgeFg: '#ffffff', qrTint: '#fff8eb', rule: '#f5d096' };
  return { mat: '#eaf2fc', accent: '#0958d9', bannerStart: '#0c63f4', bannerEnd: '#0647c0', cellBorder: '#8ab8f8', cellAlt: '#f5f9ff', badgeBg: '#0b5ef0', badgeFg: '#ffffff', qrTint: '#eff6ff', rule: '#b3d1fa' };
}

function openZaloHoldSheet(blob, filename) {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob), wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  wrap.innerHTML = `<div class="edu-modal-box"><div class="zaui-card-title"><span>Nhấn giữ vào ảnh 1 giây để Lưu / Gửi Zalo</span><button type="button" class="zaui-btn zaui-btn-sm zaui-btn-icon" data-close-sheet="1" aria-label="Đóng">${svgIcon('close', 16)}</button></div><div class="u-text-center"><div class="u-text-muted u-mb-12">(${escHtml(filename)})</div><img src="${url}" alt="${escHtml(filename)}" class="u-sheet-img" /><div class="u-mt-12"><button type="button" class="zaui-btn zaui-btn-primary" data-close-sheet="1">Đóng</button></div></div></div>`;
  const close = wireDialogModal(wrap, () => URL.revokeObjectURL(url));
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close-sheet]')) close(); });
  document.body.appendChild(wrap);
}

export async function copyOrShareCard(canvas, filename, mode = 'auto') {
  flushCardRedraw(canvas);
  canvas.__copyPending = (canvas.__copyPending || 0) + 1;
  const blobPromise = waitForCanvasChibiReady(canvas)
    .then(() => new Promise((res) => (canvas.__hdCanvas || canvas).toBlob(res, 'image/png', 0.95)))
    .finally(() => {
      canvas.__copyPending = Math.max(0, (canvas.__copyPending || 1) - 1);
      if (!canvas.isConnected && !canvas.__copyPending && canvas.__hdCanvas) { canvas.__hdCanvas.width = 0; canvas.__hdCanvas.height = 0; canvas.__hdCanvas = null; }
    });
  if ((mode === 'copy' || mode === 'auto') && navigator.clipboard && window.ClipboardItem && !isZaloWebView()) {
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blobPromise })]);
      return 'Đã sao chép ảnh nét cao — Cô sang Zalo dán gửi ngay!';
    } catch (_) {
      try {
        const resolved = await blobPromise;
        if (resolved) { await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': resolved })]); return 'Đã sao chép ảnh nét cao — Cô sang Zalo dán gửi ngay!'; }
      } catch (__) {}
    }
  }
  const blob = await blobPromise;
  if (!blob) return 'Không tạo được ảnh.';
  if ((mode === 'share' || mode === 'auto') && navigator.canShare) {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: filename }); return 'Đã mở menu Gửi thẳng sang Zalo!'; }
      catch (err) { if (err?.name === 'AbortError') return 'Đã đóng bảng chia sẻ.'; }
    }
  }
  if (isZaloWebView()) { openZaloHoldSheet(blob, filename); return 'Cô nhấn giữ vào ảnh 1 giây để Lưu hoặc Chuyển tiếp ngay trong Zalo!'; }
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return `Đã tải ảnh ${filename} về máy!`;
}
