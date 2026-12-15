// In-App Technology Introduction v6.5 (4 Real-World Teacher Data Sources Matrix, Desktop Chrome Built-in AI & Privacy FAQ)
export const REAL_WORLD_INGEST_MATRIX = [
  {
    src: '1. Excel (.xlsx, .xls, .csv) từ CSDL ngành / eNetViet',
    pain: 'Có 5–8 dòng quốc hiệu/tên trường gộp ô ở đầu; tách 2 cột Họ đệm + Tên; ngày sinh dạng số Serial (43823); SĐT mất số 0 đầu.',
    tech: 'Đọc trực tiếp ngay trên trình duyệt (< 0.2s, 100% offline): tự bỏ dòng tiêu đề thừa, nối Họ tên, chuẩn hóa SĐT 09x, quét chặn Macro/link độc hại và bơm điểm trả lại nguyên phôi .xlsx trường.',
  },
  {
    src: '2. Word (.docx) tổ chuyên môn Khối 2 gửi qua Zalo',
    pain: 'Chứa bảng danh sách chia tổ, Thời khóa biểu kẻ bảng hoặc đề cương / phiếu dặn dò tuần gạch đầu dòng.',
    tech: 'Giải nén trực tiếp cấu trúc XML .docx trên trình duyệt: gặp bảng thì bóc thành danh sách/TKB, gặp dòng chữ thì đưa thẳng vào các bông hoa Phiếu Dặn Dò Chibi.',
  },
  {
    src: '3. PDF (.pdf) văn thư nhà trường gửi',
    pain: 'Gồm 2 loại lẫn lộn: PDF xuất từ máy tính (~80%) và PDF scan từ giấy đóng dấu đỏ không bôi đen copy chữ được (~20%).',
    tech: 'Kiến trúc 2 tầng có kiểm thực chữ ký SRI: gom chữ theo tọa độ dòng (x, y) ngay trên máy cô trong 0.5s; nếu phát hiện bản scan không có lớp chữ thì chuyển sang đọc ảnh cục bộ.',
  },
  {
    src: '4. Ảnh chụp / Ctrl+V ảnh Zalo (bảng phấn, màn hình eNetViet)',
    pain: 'Ảnh chụp nghiêng góc, chữ viết tay trên bảng xanh hoặc lưới bảng dày làm các phần mềm OCR cũ dễ vỡ cột, sai dấu tiếng Việt.',
    tech: 'Trên Chrome Máy Tính (PC/Laptop): tự ưu tiên dùng AI Gemini Nano có sẵn trong Chrome đọc ảnh miễn phí 0đ (0% gửi mạng); trên Điện thoại tự dùng OCR Tiếng Việt Offline kèm Thanh Ghim Ảnh Gốc đối chiếu.',
  },
];

export function renderTechFaqSectionHtml() {
  return `
    <section class="zaui-card" style="grid-column:1 / -1;">
      <div class="zaui-card-title">
        <span>4. Giới Thiệu Công Nghệ Nạp Dữ Liệu Thực Tế & Tương Thích eNetViet / CSDL</span>
        <span style="font-size:12px;color:var(--zalo-blue);font-weight:700;">Cô duyệt nháp xong mới lưu</span>
      </div>
      <div style="overflow-x:auto;margin-bottom:14px;">
        <table style="width:100%;border-collapse:collapse;font-size:13px;line-height:1.45;">
          <thead>
            <tr style="background:#eff6ff;color:#1e3a8a;text-align:left;">
              <th style="padding:9px 10px;border:1px solid #bfdbfe;min-width:170px;">Nguồn dữ liệu thực tế cô hay dùng</th>
              <th style="padding:9px 10px;border:1px solid #bfdbfe;min-width:210px;">Đặc điểm "khó chịu" ngoài đời thực</th>
              <th style="padding:9px 10px;border:1px solid #bfdbfe;min-width:240px;">Công nghệ xử lý tối ưu trên edu.minhtilab.com</th>
            </tr>
          </thead>
          <tbody>
            ${REAL_WORLD_INGEST_MATRIX.map((r) => `
              <tr>
                <td style="padding:8px 10px;border:1px solid #e2e8f0;font-weight:700;color:#0f172a;">${r.src}</td>
                <td style="padding:8px 10px;border:1px solid #e2e8f0;color:#475569;">${r.pain}</td>
                <td style="padding:8px 10px;border:1px solid #e2e8f0;color:#15803d;font-weight:500;">${r.tech}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;font-size:13px;color:#334155;line-height:1.5;">
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
          <b>• Làm sao đồng bộ nhanh nhất với eNetViet & CSDL Hà Nội?</b><br/>
          Cô tải file <code>.xlsx</code> mẫu từ <code>csdl.hanoi.edu.vn</code> / eNetViet thả vào mục <b>In Phiếu A4</b>: Web tự khớp <b>Mã định danh Bộ GD&ĐT</b>, bơm điểm nguyên <b>Toán – Tiếng Việt</b> và lời nhận xét không trùng vào nguyên phôi của trường để cô upload lại 1 chạm.
        </div>
        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:10px 12px;">
          <b>• 💻 AI Chrome miễn phí 0đ hoạt động thế nào? Có chạy trên điện thoại không?</b><br/>
          Tính năng <b>AI Chrome</b> dùng mô hình <b>Gemini Nano</b> tích hợp sẵn bên trong trình duyệt <b>Chrome trên Máy Tính (PC/Laptop)</b> nên hoàn toàn miễn phí và <b>0% gửi dữ liệu học sinh ra ngoài</b>. Điện thoại / iPad / Zalo chưa có nhân AI này nên hệ thống tự dùng kho &gt;300 câu nhận xét và OCR Offline chuẩn.
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
          <b>• Nạp file mới có sợ làm bay mất Sao thi đua hay Ghi chú riêng (🔒) cũ không?</b><br/>
          Tuyệt đối không. Mọi file đều đi qua <b>Bảng Nháp 3 Màu</b>: học sinh cũ được tô Xanh lá để gộp an toàn (giữ nguyên 100% Sao & Ghi chú 🔒), ô điểm lẻ thập phân được tô Vàng để cô duyệt rồi mới bấm <b>Đồng ý</b> (kèm nút <b>Hoàn tác</b>).
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
          <b>• Dữ liệu học sinh lưu ở đâu & Gói sao lưu có bị lẫn Lớp Học Thêm không?</b><br/>
          100% hồ sơ, điểm số và ghi chú riêng 🔒 nằm trong trình duyệt máy cô (0% lưu máy chủ). Gói <code>So_Lop_*.json</code> và gói <code>Nhom_Hoc_Them_*.json</code> được tách kho độc lập 100%, không bao giờ ghi đè chéo nhau.
        </div>
      </div>
    </section>`;
}
