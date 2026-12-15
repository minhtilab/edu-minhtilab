// Surgical CSDL Hà Nội / eNetViet Round-Trip .xlsx Template Filler v6.4 (10MB File Cap & Active-Content Guard)
import { patchXlsxCellsInPlace, writeZipEntries } from '../../core/ooxml-zip.js';
import { getActiveClass } from '../../core/roster-db.js';
import { escHtml } from '../../core/safe-dom.js';
import { parseOoxmlWorkbook } from '../../core/sheet-parser.js';
import { buildCsdlRoundTripUpdates } from '../../core/smart-staging.js';

const RT_MAX_XLSX_BYTES = 10 * 1024 * 1024;

function rtEscXml(s = '') {
  return String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function rtDownloadBlob(filename, u8, mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
  const url = URL.createObjectURL(new Blob([u8], { type: mime }));
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1800);
}

export async function generateSampleCsdlGrade2Xlsx(cls) {
  const rowsXml = [
    `<row r="1"><c r="A1" t="inlineStr"><is><t>UBND QUẬN NAM TỪ LIÊM — ${rtEscXml(cls.schoolName.toUpperCase())}</t></is></c></row>`,
    `<row r="2"><c r="A2" t="inlineStr"><is><t>BIỂU MẪU NHẬP ĐÁNH GIÁ ĐỊNH KỲ CUỐI HỌC KỲ 1 — ${rtEscXml(cls.className.toUpperCase())} (CSDL / ENETVIET)</t></is></c></row>`,
    `<row r="4"><c r="A4" t="inlineStr"><is><t>STT</t></is></c><c r="B4" t="inlineStr"><is><t>Mã định danh Bộ GD&amp;ĐT</t></is></c><c r="C4" t="inlineStr"><is><t>Họ và tên</t></is></c><c r="D4" t="inlineStr"><is><t>Ngày sinh</t></is></c><c r="E4" t="inlineStr"><is><t>Tiếng Việt</t></is></c><c r="H4" t="inlineStr"><is><t>Toán</t></is></c></row>`,
    `<row r="5"><c r="E5" t="inlineStr"><is><t>Mức đạt được</t></is></c><c r="F5" t="inlineStr"><is><t>Điểm KTĐK</t></is></c><c r="G5" t="inlineStr"><is><t>Nội dung nhận xét</t></is></c><c r="H5" t="inlineStr"><is><t>Mức đạt được</t></is></c><c r="I5" t="inlineStr"><is><t>Điểm KTĐK</t></is></c><c r="J5" t="inlineStr"><is><t>Nội dung nhận xét</t></is></c></row>`,
    ...cls.students.map((s, i) => {
      const r = i + 6;
      return `<row r="${r}"><c r="A${r}"><v>${i + 1}</v></c><c r="B${r}" t="inlineStr"><is><t>${rtEscXml(s.moetId || `01201900158${i + 1}`)}</t></is></c><c r="C${r}" t="inlineStr"><is><t>${rtEscXml(s.name)}</t></is></c><c r="D${r}" t="inlineStr"><is><t>${rtEscXml(s.dob || '')}</t></is></c><c r="E${r}" t="inlineStr"><is><t></t></is></c><c r="F${r}" t="inlineStr"><is><t></t></is></c><c r="G${r}" t="inlineStr"><is><t></t></is></c><c r="H${r}" t="inlineStr"><is><t></t></is></c><c r="I${r}" t="inlineStr"><is><t></t></is></c><c r="J${r}" t="inlineStr"><is><t></t></is></c></row>`;
    }),
  ].join('');

  const entries = new Map([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${rtEscXml(cls.className)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
    ['xl/worksheets/sheet1.xml', `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rowsXml}</sheetData><mergeCells count="2"><mergeCell ref="E4:G4"/><mergeCell ref="H4:J4"/></mergeCells></worksheet>`],
  ]);
  return writeZipEntries(entries);
}

export function renderCsdlRoundTripCardHtml(cls, rtState) {
  return `
    <section class="zaui-card" style="background:linear-gradient(135deg,#f0fdf4 0%,#eff6ff 100%);border:1.5px solid #86efac;">
      <div class="zaui-card-title" style="margin-bottom:8px;">
        <span>🔄 Tương Thích Cao eNetViet / CSDL Hà Nội: Bơm Điểm & Nhận Xét Trả Lại File Mẫu (.xlsx)</span>
        <span style="font-size:12px;color:#15803d;font-weight:700;">Giữ nguyên 100% biểu mẫu trường</span>
      </div>
      <div style="font-size:13px;color:#334155;margin-bottom:10px;line-height:1.45;">
        Cô tải file <b>.xlsx mẫu trống</b> từ <code>csdl.hanoi.edu.vn</code> / <b>eNetViet</b> về rồi thả vào đây: Hệ thống tự khớp theo <b>Mã định danh Bộ GD&ĐT</b> (hoặc Họ tên), bơm điểm nguyên <b>Tiếng Việt – Toán</b>, mức <b>T/H/C</b> và nhận xét không trùng của <b>${escHtml(cls.className)}</b> rồi xuất trả lại nguyên phôi để cô upload 1 chạm!
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <label class="zaui-btn zaui-btn-primary" style="cursor:pointer;">
          📤 Chọn File .xlsx Mẫu Của Trường Để Điền Tự Động
          <input type="file" id="csdl-rt-inp" accept=".xlsx" style="display:none;" />
        </label>
        <button type="button" class="zaui-btn" id="csdl-dl-blank">📥 Tải File .xlsx Mẫu CSDL Lớp ${cls.grade || 2} (Để thử ngay)</button>
        ${rtState.patchedU8 ? `<button type="button" class="zaui-btn" id="csdl-dl-filled" style="background:#16a34a;color:#fff;border-color:#15803d;">✅ Tải File Đã Điền (${rtState.matchedCount} HS): ${escHtml(rtState.outName)}</button>` : ''}
      </div>
      ${rtState.summary ? `<div style="margin-top:8px;font-size:12.5px;font-weight:700;color:#15803d;">${escHtml(rtState.summary)}</div>` : ''}
    </section>`;
}

export function bindCsdlRoundTripEvents(container, rtState, render, showToast) {
  container.querySelector('#csdl-dl-blank')?.addEventListener('click', async () => {
    const cls = getActiveClass();
    const u8 = await generateSampleCsdlGrade2Xlsx(cls);
    rtDownloadBlob(`Mau_CSDL_eNetViet_${cls.className.replace(/\s+/g, '_')}.xlsx`, u8);
    showToast('Đã tải File .xlsx Mẫu CSDL 2 tầng tiêu đề — Cô bấm nút bên trái nạp ngược lại để thử nhé!');
  });

  container.querySelector('#csdl-rt-inp')?.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > RT_MAX_XLSX_BYTES) {
      showToast('File .xlsx vượt quá 10MB — Vui lòng chọn đúng biểu mẫu lớp học từ CSDL / eNetViet!');
      e.target.value = '';
      return;
    }
    try {
      const buf = await f.arrayBuffer();
      const wb = await parseOoxmlWorkbook(buf);
      const cls = getActiveClass();
      const info = buildCsdlRoundTripUpdates(wb, cls);
      if (!info.matchedCount) {
        showToast('Chưa tìm thấy học sinh khớp Mã định danh / Họ tên trong file này!');
        return;
      }
      rtState.patchedU8 = await patchXlsxCellsInPlace(buf, info.sheetPath, info.updates);
      rtState.matchedCount = info.matchedCount;
      rtState.outName = `Da_Dien_TT27_${f.name.replace(/[^\w.\-\p{L}]/gu, '_')}`;
      rtState.summary = `✓ Đã điền tự động ${info.updates.length} ô (Điểm nguyên & Nhận xét) cho ${info.matchedCount}/${cls.students.length} học sinh trên sheet "${info.sheetName}" — Bấm nút màu xanh lá để tải về!`;
      render();
      showToast(`Đã điền xong ${info.matchedCount} học sinh vào nguyên phôi Excel trường!`);
    } catch (err) {
      const isUnsafe = String(err?.message || '').startsWith('UNSAFE_XLSX_');
      showToast(isUnsafe ? 'Đã chặn file .xlsx chứa Macro hoặc liên kết ngoài không an toàn!' : 'Vui lòng chọn đúng định dạng Excel .xlsx tải từ CSDL / eNetViet!');
    } finally {
      e.target.value = '';
    }
  });

  container.querySelector('#csdl-dl-filled')?.addEventListener('click', () => {
    if (rtState.patchedU8) rtDownloadBlob(rtState.outName, rtState.patchedU8);
  });
}
