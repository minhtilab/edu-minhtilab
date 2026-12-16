// Safe HTML Escaping, Unicode NFC, Focus-Trapped Accessible Dialog Wiring, CSV Formula Guard, TSV Parser & Zalo Detector v7.1.6
if (!Object.hasOwn) Object.hasOwn = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);

export function normNfc(val = '') {
  return String(val ?? '').normalize('NFC');
}

export function escHtml(val = '') {
  return normNfc(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isZaloWebView(ua) {
  const agent = String(ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent : ''));
  return /\bZalo\b|ZaloTheme|ZaloPC/i.test(agent);
}

const FOCUSABLE_SEL = 'a[href], button:not(:disabled), input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export function wireDialogModal(wrap, onBeforeClose) {
  const prevFocus = typeof document !== 'undefined' ? document.activeElement : null;
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  if (!wrap.hasAttribute('aria-label') && !wrap.hasAttribute('aria-labelledby')) {
    const titleTxt = wrap.querySelector('h2, h3, .zaui-card-title, .u-sheet-title')?.textContent?.trim();
    wrap.setAttribute('aria-label', titleTxt || 'Hộp thoại Sổ Cô Giáo');
  }
  let closed = false;
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      const nodes = [...wrap.querySelectorAll(FOCUSABLE_SEL)].filter((el) => !el.closest('.u-hidden'));
      if (!nodes.length) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (e.shiftKey && (document.activeElement === first || !wrap.contains(document.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !wrap.contains(document.activeElement))) {
        e.preventDefault(); first.focus();
      }
    }
  };
  function close() {
    if (closed) return;
    closed = true;
    if (typeof window !== 'undefined') window.removeEventListener('keydown', onKey);
    if (typeof onBeforeClose === 'function') onBeforeClose();
    wrap.remove();
    try { prevFocus?.focus?.(); } catch (_) {}
  }
  if (typeof window !== 'undefined') window.addEventListener('keydown', onKey);
  setTimeout(() => {
    const first = wrap.querySelector('input:not([type="hidden"]):not([type="file"]), textarea, select, button');
    try { first?.focus?.(); } catch (_) {}
  }, 10);
  return close;
}

export function formatCsvWithBom(rows) {
  const esc = (v) => {
    if (typeof v === 'number' && Number.isFinite(v)) return `"${v}"`;
    let s = String(v ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[\r\n]+/g, ' ');
    if (/^[\s"=+\-@|]/.test(s)) s = `'${s}`;
    s = s.replace(/;(?=[\s"=+\-@|])/g, ";'");
    return `"${s.replace(/"/g, '""')}"`;
  };
  return '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\r\n');
}

const HEADER_RE =
  /^(tt|stt|số tt|so tt|mã hs|ma hs|mã định danh|ma dinh danh|mã học sinh|họ và tên|ho va ten|họ và tên học sinh|họ đệm|họ và tên đệm|họ tên|ho ten|tên|tên học sinh)$/i;
const STU_CODE_RE = /^(?:hs|vn|mn|th|ma|id)[-_]?\d[\w-]*$/i;
const DATE_OR_SEX_RE = /^(?:\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}|\d{4}[\/\-.]\d{1,2}[\/\-.]\d{1,2}|nam|nữ|nu|m|f)$/i;
const PARENT_OR_NOTE_RE = /^(?:mẹ|me|bố|bo|ba|má|ma|ph|phụ|anh|chị|chi|ông|ong|bà|ghi|lưu|luu|đt|sdt|thi|cần|can)(?=\s|:|$)/iu;

function detectDelimiter(src) {
  if (src.includes('\t')) return '\t';
  const stripped = src.replace(/"(?:[^"]|"")*"/g, '');
  const sampleLines = stripped.split('\n').filter((l) => l.trim()).slice(0, 5).join('\n');
  const order = [';', ',', '|'];
  let best = null, bestCnt = 0;
  for (const d of order) {
    const cnt = sampleLines.split(d).length - 1;
    if (cnt > bestCnt) { bestCnt = cnt; best = d; }
  }
  return best;
}

export function parseTsvRows(rawText = '') {
  const src = normNfc(rawText).slice(0, 1_000_000).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (!src.trim()) return [];

  const delim = detectDelimiter(src);
  const rows = [];
  let row = [], cell = '', inQuotes = false;
  const pushCell = () => { row.push(cell.trim()); cell = ''; };

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') { cell += '"'; i++; }
        else inQuotes = false;
      } else if (ch === '\n') {
        const tail = src.slice(i + 1);
        const closeIdx = tail.indexOf('"');
        const nextDelimIdx = delim ? tail.indexOf(delim) : -1;
        const nextNlIdx = tail.indexOf('\n');
        const hasValidClosingQuote =
          delim && closeIdx !== -1 && (nextDelimIdx === -1 || closeIdx < nextDelimIdx || (nextNlIdx !== -1 && closeIdx < nextNlIdx));
        if (!hasValidClosingQuote) {
          inQuotes = false;
          pushCell();
          if (row.some(Boolean)) rows.push(row);
          row = [];
        } else {
          cell += ' ';
        }
      } else if (delim && ch === delim && !src.slice(i + 1, src.indexOf('\n', i + 1) === -1 ? src.length : src.indexOf('\n', i + 1)).includes('"')) {
        inQuotes = false;
        pushCell();
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"' && (!cell.trim() || (!delim && /^\d+[\.\)\-\s]+$/.test(cell)))) {
      cell = '';
      inQuotes = true;
    } else if (delim && ch === delim) {
      pushCell();
    } else if (ch === '\n') {
      pushCell();
      if (row.some(Boolean)) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  pushCell();
  if (row.some(Boolean)) rows.push(row);

  const cleanedRows = [];
  for (const r of rows) {
    const isSingleCol = r.length === 1;
    const cols = [...r];
    while (cols.length > 1 && (!cols[0] || /^\d+[\.\)]?$/.test(cols[0]) || STU_CODE_RE.test(cols[0]))) {
      cols.shift();
    }
    if (!cols.length) continue;

    let name = cols[0];
    name = isSingleCol ? name.replace(/^\d+[\.\)\-\s]+/, '').trim() : name.replace(/^\d+[\.\)]\s+/, '').trim();
    if (!name || /^\d+$/.test(name) || HEADER_RE.test(name)) continue;
    if (cols[1] && /^(ngày sinh|ngay sinh|dob|giới tính|gioi tinh|họ và tên|tên)$/i.test(cols[1])) continue;

    if (
      !isSingleCol && cols.length >= 2 && cols[1] &&
      !DATE_OR_SEX_RE.test(cols[1]) && !PARENT_OR_NOTE_RE.test(cols[1]) &&
      /^[\p{L}]{1,12}(?:\s+[\p{L}]{1,12})?$/u.test(cols[1]) &&
      (!cols[2] || DATE_OR_SEX_RE.test(cols[2]))
    ) {
      name = `${name} ${cols[1]}`.trim();
      cols.splice(1, 1);
    }
    cleanedRows.push([name, ...cols.slice(1)]);
  }
  return cleanedRows;
}
