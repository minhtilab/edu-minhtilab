export default {
  pluginId: 'daily-card',
  slugs: {
    vi: 'tao-phieu-dan-do-thuc-don-lich-thi-zalo',
    en: 'classroom-zalo-reminder-menu-card-maker',
  },
  mcpTool: {
    name: 'render_daily_classroom_notice_card',
    description: 'Render a crisp 1080x1350 Vietnamese classroom reminder, exam schedule, or preschool menu card.',
  },
  vi: {
    metaTitle: 'Tạo Phiếu Dặn Dò, Lịch Ôn Thi & Thực Đơn Mầm Non Gửi Zalo 1 Chạm | MinhTiLab Edu',
    metaDesc: 'Dán tin nhắn nháp Zalo ra ngay phiếu dặn dò tiểu học, lịch ôn thi Học kỳ 1, thực đơn mầm non khổ dọc 4:5 chuẩn chính tả tiếng Việt kèm chế độ in trắng đen máy trường.',
    h1: 'Tạo Phiếu Dặn Dò, Lịch Thi & Thực Đơn Mầm Non Gửi Zalo Trong 5 Giây',
    answerFirst:
      'Công cụ Phiếu Chung của MinhTiLab Edu tự động lấy Tên Trường, Tên Lớp và Tên Cô từ Sổ Chủ Nhiệm để xuất ảnh phiếu dặn dò bài tập, lịch thi Học kỳ 1 hoặc thực đơn mầm non khổ dọc 1080x1350 siêu nhẹ dưới 200KB, chuẩn 100% dấu tiếng Việt và chống trôi tin nhắn trong nhóm Zalo phụ huynh.',
    specs: [
      ['Khổ ảnh tối ưu Zalo', '1080 × 1350 px (Tỉ lệ 4:5 dọc màn hình điện thoại, nhẹ < 200 KB)'],
      ['Gửi nhanh 2 thiết bị', '1-Click Sao chép ảnh dán Ctrl+V Zalo PC hoặc Gửi thẳng App Zalo'],
      ['Chế độ máy in trường', 'Công tắc chuyển Bản trắng đen nét sắc cho máy in laser Canon 2900'],
      ['Chính tả tiếng Việt', 'Vector font Be Vietnam Pro chuẩn 100% dấu hỏi, ngã, nặng'],
    ],
    faqs: [
      ['Làm sao gửi ảnh vào Zalo PC trên laptop nhanh nhất mà không cần tải file về máy?', 'Cô chỉ cần bấm nút Sao chép ảnh rồi chuyển sang cửa sổ chat Zalo PC ấn Ctrl + V và Enter là gửi xong trong 2 giây.'],
      ['Phiếu này in ra máy in đen trắng ở văn phòng trường có bị xám nhòe không?', 'Không. Chỉ cần bật nút Bản trắng đen in máy trường, nền màu sẽ tắt hoàn toàn sang nền trắng viền nét đứt cực kỳ tiết kiệm mực.'],
      ['Có phải gõ lại tên trường và tên cô giáo mỗi ngày không?', 'Không cần. Hệ thống tự động lấy tên trường, tên lớp và chữ ký cô giáo đã lưu trong mục Lớp Của Cô.'],
    ],
  },
  en: {
    metaTitle: '1-Tap Classroom Reminder, Exam Schedule & Preschool Menu Card Maker | MinhTiLab Edu',
    metaDesc: 'Convert raw bullet drafts into crisp 1080x1350 vertical parent announcement cards with 1-click clipboard copy and black-and-white school laser printer mode.',
    h1: '1-Tap Vertical Parent Reminder & Preschool Daily Menu Card Generator',
    answerFirst:
      'The MinhTiLab Edu Class Notice plugin automatically pulls saved school, class, and teacher metadata from local IndexedDB to render 1080x1350 vertical announcement cards under 200KB with zero diacritic rendering errors, 1-click desktop clipboard image copy, mobile native share, and monochrome school printer output.',
    specs: [
      ['Mobile Portrait Ratio', '1080 × 1350 px (4:5 vertical card under 200 KB)'],
      ['Dual-Device Sharing', '1-Click Clipboard Image Copy on Desktop & Web Share API on Mobile'],
      ['Laser Printer Toggle', 'High-contrast monochrome mode for school black-and-white printers'],
      ['Diacritic Fidelity', '100% deterministic Be Vietnam Pro canvas typography'],
    ],
    faqs: [
      ['Can teachers paste the generated card directly into desktop chat apps without saving files?', 'Yes, clicking Copy Image writes the PNG directly to the system clipboard for instant Ctrl+V pasting.'],
      ['Does it support monochrome school laser printers?', 'Yes, toggling Black-and-White Print Mode removes all fills for crisp toner-saving output.'],
      ['Does it remember teacher and class headers automatically?', 'Yes, headers populate automatically from the shared local ClassRosterDB profile.'],
    ],
  },
};
