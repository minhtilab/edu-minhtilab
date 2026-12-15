// Canvas 2D Primitives (Long-Token Safe Wrap), Theme Palettes & Safari/Firefox/Zalo Gesture-Safe Share Helper
import { waitForCanvasChibiReady } from './chibi-assets.js';
import { escHtml, isZaloWebView } from './safe-dom.js';

export function wrapLines(ctx, text, maxWidth) {
  const rawWords = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!rawWords.length) return [];
  const words = [];
  for (const w of rawWords) {
    if (ctx.measureText(w).width <= maxWidth) {
      words.push(w);
    } else {
      let chunk = '';
      for (const ch of w) {
        if (chunk && ctx.measureText(chunk + ch).width > maxWidth) {
          words.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      if (chunk) words.push(chunk);
    }
  }
  const lines = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${cur} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) cur = test;
    else {
      lines.push(cur);
      cur = words[i];
    }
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

export function getCardPalette(accentHex = '#0068ff', bw = false) {
  if (bw) {
    return {
      mat: '#ffffff', accent: '#000000', bannerStart: '#ffffff', bannerEnd: '#ffffff',
      cellBorder: '#000000', cellAlt: '#ffffff', badgeBg: '#ffffff', badgeFg: '#000000',
      qrTint: '#ffffff', rule: '#000000',
    };
  }
  const low = String(accentHex).toLowerCase();
  if (low.includes('0f766e') || low.includes('0d9488') || low.includes('059669')) {
    return {
      mat: '#e8f6f3', accent: '#0d8276', bannerStart: '#0f8a7e', bannerEnd: '#0b6960',
      cellBorder: '#7cd4c8', cellAlt: '#f4fbf9', badgeBg: '#0d8276', badgeFg: '#ffffff',
      qrTint: '#eefaf7', rule: '#99e2d8',
    };
  }
  if (low.includes('d97706') || low.includes('b45309') || low.includes('dc2626')) {
    return {
      mat: '#fdf3e7', accent: '#c96a08', bannerStart: '#e07c12', bannerEnd: '#b85c06',
      cellBorder: '#f3c178', cellAlt: '#fffaf2', badgeBg: '#d9730d', badgeFg: '#ffffff',
      qrTint: '#fff8eb', rule: '#f5d096',
    };
  }
  return {
    mat: '#eaf2fc', accent: '#0958d9', bannerStart: '#0c63f4', bannerEnd: '#0647c0',
    cellBorder: '#8ab8f8', cellAlt: '#f5f9ff', badgeBg: '#0b5ef0', badgeFg: '#ffffff',
    qrTint: '#eff6ff', rule: '#b3d1fa',
  };
}

function openZaloHoldSheet(blob, filename) {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const wrap = document.createElement('div');
  wrap.className = 'edu-modal-backdrop';
  wrap.innerHTML = `
    <div class="edu-modal-box" style="text-align:center;">
      <div style="font-weight:700;font-size:15.5px;color:#0f172a;margin-bottom:6px;">Nhấn giữ vào ảnh 1 giây để Lưu / Gửi Zalo</div>
      <div style="font-size:12.5px;color:#475569;margin-bottom:10px;">(${escHtml(filename)})</div>
      <img src="${url}" alt="${escHtml(filename)}" style="max-width:100%;max-height:66vh;border-radius:10px;border:1px solid #cbd5e1;" />
      <div style="margin-top:12px;"><button type="button" class="zaui-btn zaui-btn-primary" data-close-sheet="1">Đóng</button></div>
    </div>`;
  const close = () => { URL.revokeObjectURL(url); wrap.remove(); };
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close-sheet]')) close(); });
  document.body.appendChild(wrap);
}

export async function copyOrShareCard(canvas, filename, mode = 'auto') {
  const blobPromise = waitForCanvasChibiReady(canvas).then(
    () => new Promise((res) => canvas.toBlob(res, 'image/png', 0.95))
  );

  if ((mode === 'copy' || mode === 'auto') && navigator.clipboard && window.ClipboardItem && !isZaloWebView()) {
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blobPromise })]);
      return 'Đã sao chép ảnh nét cao! Cô sang Zalo bấm Ctrl + V (hoặc Dán) để gửi ngay.';
    } catch (_) {
      try {
        const resolved = await blobPromise;
        if (resolved) {
          await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': resolved })]);
          return 'Đã sao chép ảnh nét cao! Cô sang Zalo bấm Ctrl + V (hoặc Dán) để gửi ngay.';
        }
      } catch (__) {}
    }
  }

  const blob = await blobPromise;
  if (!blob) return 'Không tạo được ảnh.';

  if ((mode === 'share' || mode === 'auto') && navigator.canShare) {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: filename });
        return 'Đã mở menu Gửi thẳng sang Zalo!';
      } catch (err) {
        if (err?.name === 'AbortError') return 'Đã đóng bảng chia sẻ.';
      }
    }
  }

  if (isZaloWebView()) {
    openZaloHoldSheet(blob, filename);
    return 'Cô nhấn giữ vào ảnh 1 giây để Lưu hoặc Chuyển tiếp ngay trong Zalo!';
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return `Đã tải ảnh ${filename} về máy!`;
}
