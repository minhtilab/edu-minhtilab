// In-App Technology Introduction v7.1.9 (4 Real-World Teacher Data Sources Matrix, Desktop Chrome Built-in AI & Docs EN New-Tab Link)
import { svgIcon } from '../../core/icons.js';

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
    <section class="zaui-card u-span-full">
      <div class="zaui-card-title">
        <span>4. Giới Thiệu Công Nghệ Nạp Dữ Liệu Thực Tế & Tương Thích eNetViet / CSDL</span>
        <span class="edu-stat-pill is-blue">Cô duyệt nháp xong mới lưu</span>
      </div>
      <div class="edu-table-scroll u-mb-12">
        <table class="edu-data-table">
          <thead>
            <tr>
              <th>Nguồn dữ liệu thực tế cô hay dùng</th>
              <th>Đặc điểm ngoài đời thực</th>
              <th>Công nghệ xử lý tối ưu trên edu.minhtilab.com</th>
            </tr>
          </thead>
          <tbody>
            ${REAL_WORLD_INGEST_MATRIX.map((r) => `
              <tr>
                <td><b>${r.src}</b></td>
                <td>${r.pain}</td>
                <td>${r.tech}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>

      <div class="u-grid-auto">
        <div class="edu-callout">
          <b>Làm sao đồng bộ nhanh nhất với eNetViet & CSDL Hà Nội?</b><br/>
          Cô tải file <code>.xlsx</code> mẫu từ <code>csdl.hanoi.edu.vn</code> / eNetViet thả vào mục <b>In Phiếu A4</b>: Web tự khớp <b>Mã định danh Bộ GD&ĐT</b>, bơm điểm nguyên <b>Toán – Tiếng Việt</b> và lời nhận xét không trùng vào nguyên phôi của trường để cô upload lại 1 chạm.
        </div>
        <div class="edu-callout edu-callout-info">
          <b class="edu-icon-heading">${svgIcon('laptop', 15)}<span>AI Chrome miễn phí 0đ hoạt động thế nào? Có chạy trên điện thoại không?</span></b><br/>
          Tính năng <b>AI Chrome</b> dùng mô hình <b>Gemini Nano</b> tích hợp sẵn bên trong trình duyệt <b>Chrome trên Máy Tính (PC/Laptop)</b> nên hoàn toàn miễn phí và <b>0% gửi dữ liệu học sinh ra ngoài</b>. Điện thoại / iPad / Zalo chưa có nhân AI này nên hệ thống tự dùng kho &gt;300 câu nhận xét và OCR Offline chuẩn.
        </div>
        <div class="edu-callout">
          <b>Nạp file mới có sợ làm bay mất Sao thi đua hay Ghi chú riêng cũ không?</b><br/>
          Tuyệt đối không. Mọi file đều đi qua <b>Bảng Nháp 3 Màu</b>: học sinh cũ được tô Xanh lá để gộp an toàn (giữ nguyên 100% Sao & Ghi chú riêng), ô điểm lẻ thập phân được tô Vàng để cô duyệt rồi mới bấm <b>Đồng ý</b> (kèm nút <b>Hoàn tác</b>).
        </div>
        <div class="edu-callout">
          <b>Dữ liệu học sinh lưu ở đâu & Gói sao lưu có bị lẫn Lớp Học Thêm không?</b><br/>
          100% hồ sơ, điểm số và ghi chú riêng nằm trong trình duyệt máy cô (0% lưu máy chủ). Gói <code>So_Lop_*.json</code> và gói <code>Nhom_Hoc_Them_*.json</code> được tách kho độc lập 100%, không bao giờ ghi đè chéo nhau.
        </div>
      </div>
      <div class="u-flex-between u-pt-divider">
        <span class="u-text-muted">Tài liệu kiến trúc kỹ thuật &amp; kiểm chứng bảo mật tiếng Anh (dành cho quản trị CNTT / đối tác quốc tế):</span>
        <a href="/en/" target="_blank" rel="noopener" class="zaui-btn zaui-btn-sm">${svgIcon('book', 14)} Docs EN (English Spec)</a>
      </div>
    </section>`;
}
