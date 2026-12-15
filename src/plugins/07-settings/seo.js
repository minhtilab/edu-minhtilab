export default {
  pluginId: 'settings',
  slugs: {
    vi: 'cai-dat-so-chu-nhiem-nap-excel-word-pdf-anh-enetviet',
    en: 'homeroom-settings-multi-format-import-enetviet-faq',
  },
  mcpTool: {
    name: 'configure_homeroom_profile_and_backup',
    description: 'Configure Vietnamese Grade 1-5 / Preschool class profile, activate Desktop Chrome Built-in AI, review multi-format import capabilities, and manage isolated local JSON backups.',
  },
  vi: {
    metaTitle: 'Cài Đặt Sổ Cô Giáo, AI Chrome Máy Tính 0đ & Công Nghệ Nạp Excel/Word/PDF/Ảnh',
    metaDesc: 'Kích hoạt AI miễn phí có sẵn trong Chrome Máy Tính (0% gửi mạng), đọc trực tiếp Excel CSDL ngành, Word tổ khối, PDF văn thư và ảnh chụp qua Bảng Nháp 3 Màu.',
    h1: 'Cài Đặt Khối Lớp, Kích Hoạt AI Chrome Máy Tính (0đ) & Công Nghệ Nạp Đa Định Dạng',
    answerFirst:
      'Mục Cài Đặt & Giới Thiệu của Sổ Cô Giáo giúp giáo viên chọn chuẩn đánh giá Thông tư 27 theo từng Khối 1–5, kiểm tra và kích hoạt AI Gemini Nano miễn phí có sẵn trên Chrome Máy Tính (PC/Laptop, 0% gửi dữ liệu lên mạng), sao lưu gói Sổ Lớp độc lập qua Zalo Cloud và tra cứu cơ chế nạp Excel CSDL, Word, PDF, Ảnh chụp qua Bảng Nháp 3 Màu.',
    specs: [
      ['AI Chrome Máy Tính (Chỉ PC • 0đ)', 'Chạy Gemini Nano có sẵn trong Chrome PC để đọc ảnh & viết nhận xét 100% tại máy'],
      ['Excel CSDL / eNetViet (.xlsx, .xls)', 'Đọc offline < 0.2s, tự bỏ dòng quốc hiệu gộp ô, ghép Họ đệm + Tên, trả lại nguyên phôi .xlsx'],
      ['Word (.docx), PDF & Ảnh Zalo', 'Giải nén XML trực tiếp, đọc PDF 2 tầng kiểm thực SRI & Thanh Ghim Ảnh Gốc đối chiếu'],
      ['Sao lưu tách kho an toàn 100%', 'Gói So_Lop_*.json chính khóa tách rời hoàn toàn khỏi Lớp Học Thêm & VietQR'],
    ],
    faqs: [
      ['AI miễn phí có sẵn trong Chrome dùng được trên máy nào?', 'Tính năng AI Chrome chỉ chạy trên trình duyệt Chrome Máy Tính (Windows, macOS, Linux) có hỗ trợ Gemini Nano với chi phí 0đ và 0 byte gửi lên mạng; trên Điện thoại / iPad / Zalo hệ thống tự dùng OCR Tiếng Việt và kho câu nhận xét Offline chuẩn.'],
      ['Làm sao đồng bộ điểm và nhận xét Thông tư 27 nhanh nhất lên eNetViet & CSDL Hà Nội?', 'Cô tải file .xlsx mẫu trống từ csdl.hanoi.edu.vn / eNetViet thả vào mục In Phiếu A4: web tự khớp Mã định danh Bộ GD&ĐT và bơm điểm nguyên Toán – Tiếng Việt cùng nhận xét không trùng vào nguyên phôi của trường để upload 1 chạm.'],
      ['Nhóm dạy thêm ngoài giờ có bị lẫn vào gói sao lưu sổ lớp chính trên trường không?', 'Tuyệt đối không. Gói So_Lop_*.json và Nhom_Hoc_Them_*.json được tách kho độc lập 100%, không bao giờ ghi đè chéo nhau.'],
    ],
  },
  en: {
    metaTitle: 'Desktop Chrome Built-in AI Setup, Multi-Format Import & eNetViet FAQ | MinhTiLab Edu',
    metaDesc: 'Activate zero-cost on-device Desktop Chrome Built-in AI (Gemini Nano) and ingest Hanoi CSDL/eNetViet Excel templates, Word plans, PDFs, and photos locally.',
    h1: 'Grade 1–5 Profile Setup, Desktop Chrome Built-in AI Activation & 4-Source Ingestion FAQ',
    answerFirst:
      'The MinhTiLab Edu Settings and Technology Guide configures Circular 27 grade-specific assessment rules, provides one-click diagnostics and activation for Desktop Chrome Built-in AI (Gemini Nano, PC/Laptop only, zero network upload), manages strictly isolated homeroom JSON backups, and documents the client-side CSDL/eNetViet Excel, Word, PDF, and photo ingestion pipeline.',
    specs: [
      ['Desktop Chrome Built-in AI', 'On-device Gemini Nano OCR & comment polishing on PC/Laptop (0 bytes uploaded)'],
      ['CSDL / eNetViet Excel (.xlsx, .xls)', 'Sub-200ms offline OOXML/HTML-table parser with surgical .xlsx round-trip patching'],
      ['Word (.docx), PDF & Photo OCR', 'Native browser DecompressionStream XML extraction and SRI-verified PDF/OCR workers'],
      ['Isolated Homeroom Backups', 'Homeroom So_Lop_*.json exports are strictly isolated from Extra-Class & VietQR state'],
    ],
    faqs: [
      ['Does Chrome Built-in AI run on smartphones or tablets?', 'No, Chrome Built-in AI (Gemini Nano Prompt API) currently runs only on Desktop Chrome (Windows, macOS, Linux, Chromebook Plus); phones and tablets seamlessly fall back to client-side SRI-verified Tesseract OCR and the 300+ comment bank.'],
      ['How does Round-Trip Excel compatibility work with eNetViet and Hanoi CSDL?', 'Teachers drop the official .xlsx template downloaded from CSDL into the Export tab; the app surgically patches scores and distinct comments by MOET Student ID while preserving 100% of original styles and Data Validation rules.'],
      ['Are extra tutoring classes isolated from official school homeroom backups?', 'Yes, homeroom and extra-class JSON backups enforce separate exportScope schemas so importing one never touches the other.'],
    ],
  },
};
