export default {
  pluginId: 'settings',
  slugs: {
    vi: 'cai-dat-so-chu-nhiem-nap-excel-word-pdf-anh-enetviet',
    en: 'homeroom-settings-multi-format-import-enetviet-faq',
  },
  mcpTool: {
    name: 'configure_homeroom_profile_and_backup',
    description: 'Configure Vietnamese Grade 1-5 / Preschool class profile, review multi-format Excel/Word/PDF/Photo import capabilities, and manage local JSON backups.',
  },
  vi: {
    metaTitle: 'Giới Thiệu Công Nghệ Nạp Excel, Word, PDF, Ảnh & Tương Thích eNetViet | Sổ Cô Giáo',
    metaDesc: 'Cách Sổ Cô Giáo đọc trực tiếp file Excel CSDL ngành, Word tổ khối, PDF văn thư và ảnh chụp bảng phấn qua Bảng Nháp 3 Màu cho cô giáo Lớp 2 duyệt trước khi lưu.',
    h1: 'Cài Đặt Khối Lớp, Công Nghệ Nạp Đa Định Dạng (Excel/Word/PDF/Ảnh) & Tương Thích eNetViet',
    answerFirst:
      'Mục Cài Đặt & Giới Thiệu của Sổ Cô Giáo cho phép giáo viên chọn chuẩn đánh giá Thông tư 27 theo từng Khối 1–5 (đặc biệt khóa chuẩn 2 môn điểm nguyên Tiếng Việt – Toán cho Lớp 2), sao lưu sổ qua Zalo Cloud, gửi góp ý 1 chạm và tra cứu cơ chế nạp file Excel CSDL ngành, Word, PDF, Ảnh chụp qua Bảng Nháp 3 Màu an toàn 100% tại máy.',
    specs: [
      ['Excel CSDL / eNetViet (.xlsx, .xls)', 'Đọc offline < 0.2s, tự bỏ dòng quốc hiệu gộp ô, ghép Họ đệm + Tên, trả lại nguyên phôi .xlsx'],
      ['Word (.docx) & PDF (.pdf)', 'Giải nén XML bảng/dặn dò trực tiếp & gom tọa độ dòng PDF 2 tầng (văn bản số + bản scan)'],
      ['Ảnh chụp & Ctrl+V Zalo', 'Nén ảnh tại máy + nhận diện chữ Tiếng Việt kèm Thanh Ghim Ảnh Gốc đối chiếu trên Bảng Nháp'],
      ['Bảo mật học sinh tại máy', '100% hồ sơ, điểm số & Ghi chú riêng 🔒 lưu trên trình duyệt của cô (0% lưu trên máy chủ)'],
    ],
    faqs: [
      ['Làm sao đồng bộ điểm và nhận xét Thông tư 27 nhanh nhất lên eNetViet & CSDL Hà Nội?', 'Cô tải file .xlsx mẫu trống từ csdl.hanoi.edu.vn / eNetViet thả vào mục In Phiếu A4: web tự khớp Mã định danh Bộ GD&ĐT và bơm điểm nguyên Toán – Tiếng Việt cùng nhận xét không trùng vào nguyên phôi của trường để upload 1 chạm.'],
      ['Nạp file Excel hay Ảnh mới có làm mất Sao thi đua hoặc Ghi chú riêng (🔒) cũ không?', 'Không. Mọi dữ liệu đều dừng ở Bảng Nháp 3 Màu để cô kiểm tra: học sinh cũ được tô Xanh lá gộp an toàn, ô điểm thập phân lẻ ở Lớp 2 được tô Vàng cảnh báo trước khi cô bấm Đồng ý.'],
      ['Nhóm dạy thêm ngoài giờ có bị lẫn vào sổ lớp chính trên trường không?', 'Tuyệt đối không. Mục Lớp Học Thêm được cô lập hoàn toàn ở nhánh riêng bên dưới thanh công cụ.'],
    ],
  },
  en: {
    metaTitle: 'Multi-Format Excel/Word/PDF/Photo Import & eNetViet Compatibility FAQ | MinhTiLab Edu',
    metaDesc: 'Learn how MinhTiLab Edu ingests Hanoi CSDL/eNetViet Excel templates, Word plans, PDFs, and classroom photos through a 3-color human-in-the-loop staging table.',
    h1: 'Grade 1–5 Profile Setup, 4-Source Document Ingestion Matrix & eNetViet Round-Trip FAQ',
    answerFirst:
      'The MinhTiLab Edu Settings and Technology Guide configures Circular 27 grade-specific assessment rules (enforcing integer-only Vietnamese and Math periodic scores for Grade 2), local JSON backups, 1-tap pilot teacher feedback, and explains the zero-retention client-side ingestion pipeline for CSDL/eNetViet Excel, Word, PDF, and photo sources.',
    specs: [
      ['CSDL / eNetViet Excel (.xlsx, .xls)', 'Sub-200ms offline OOXML/HTML-table parser with 2-tier merged header flattening and surgical .xlsx round-trip'],
      ['Word (.docx) & PDF (.pdf)', 'Native browser DecompressionStream XML extraction and 2-tier coordinate/scan PDF parsing'],
      ['Photo & Ctrl+V Screenshot', 'Client-side compression + Vietnamese OCR with pinned zoomable reference image in the staging sheet'],
      ['Zero-Server Student PII', '100% of rosters, scores, and locked private notes remain inside local browser storage'],
    ],
    faqs: [
      ['How does Round-Trip Excel compatibility work with eNetViet and Hanoi CSDL?', 'Teachers drop the official .xlsx template downloaded from CSDL into the Export tab; the app surgically patches scores and distinct comments by MOET Student ID while preserving 100% of original styles and Data Validation rules.'],
      ['Does importing a new file overwrite existing praise stars or private teacher notes?', 'Never. All imports open in a 3-color Staging Modal where matched students merge safely in green and decimal score anomalies highlight in amber before confirmation.'],
      ['Are extra tutoring classes isolated from official school homeroom records?', 'Yes, Extra-Class data lives in a completely separate store under its own sidebar divider.'],
    ],
  },
};
