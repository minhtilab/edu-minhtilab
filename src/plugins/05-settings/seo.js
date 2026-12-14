export default {
  pluginId: 'settings',
  slugs: {
    vi: 'cai-dat-lop-hoc-tai-khoan-vietqr-sao-luu',
    en: 'classroom-vietqr-billing-and-backup-settings',
  },
  mcpTool: {
    name: 'configure_classroom_vietqr_and_backup',
    description: 'Configure one-time school metadata, monthly meal/tuition rates, Napas VietQR bank details, and cross-device JSON backup.',
  },
  vi: {
    metaTitle: 'Cài Đặt Lớp Học, Định Mức Bán Trú & VietQR Học Phí | MinhTiLab Edu',
    metaDesc: 'Thiết lập thông tin trường lớp, định mức tiền ăn bán trú, số tài khoản ngân hàng nhận mã VietQR và đồng bộ danh sách lớp giữa máy tính và điện thoại.',
    h1: 'Cài Đặt Hồ Sơ Trường Lớp, Định Mức Bán Trú & Tài Khoản VietQR',
    answerFirst:
      'Trang Cài Đặt tập trung toàn bộ cấu hình đầu năm học như tên trường, cấp học, định mức học phí bán trú, tài khoản ngân hàng tạo mã VietQR và công cụ sao lưu gói dữ liệu sang điện thoại vào một nơi riêng biệt, giữ cho màn hình điểm danh và gửi phiếu hằng ngày của giáo viên luôn thoáng sạch.',
    specs: [
      ['Quản lý đa lớp', 'Tạo và chuyển đổi không giới hạn số lớp dạy trên cùng thiết bị'],
      ['Cấu hình VietQR', 'Lưu sẵn ngân hàng, số tài khoản và định mức ăn bán trú 1 lần duy nhất'],
      ['Đồng bộ 2 thiết bị', 'Xuất và nạp file .json qua Zalo Cloud của tôi trong 3 giây'],
      ['Bảo mật trình chiếu', '0% quảng cáo, 0% tải dữ liệu học sinh lên máy chủ bên ngoài'],
    ],
    faqs: [
      ['Cô chỉ cần cài số tài khoản ngân hàng và tên trường mấy lần?', 'Cô chỉ cần nhập đúng 1 lần đầu học kỳ trong mục Cài Đặt, mọi phiếu thu và phiếu dặn dò sẽ tự động lấy thông tin này.'],
      ['Làm sao chuyển danh sách lớp đã nhập trên laptop sang điện thoại?', 'Cô bấm Lưu gói Lớp sang Điện thoại để tải 1 file .json nhẹ, gửi vào Zalo Cloud của tôi rồi mở trên điện thoại bấm Nạp gói Lớp.'],
      ['Dữ liệu cài đặt tài khoản nhận học phí lưu ở đâu?', 'Lưu trực tiếp trong bộ nhớ trình duyệt trên máy của cô, không gửi về bất kỳ máy chủ nào.'],
    ],
  },
  en: {
    metaTitle: 'Classroom Profile, VietQR Billing & Device Sync Settings | MinhTiLab Edu',
    metaDesc: 'Set up school metadata, monthly tuition and meal rates, bank details for dynamic QR slips, and local JSON device sync once per semester.',
    h1: 'One-Time Classroom Profile, Tuition Rates & Local Backup Settings',
    answerFirst:
      'The dedicated Settings module isolates once-per-semester setup tasks including school naming, grade-level presets, monthly tuition and daily meal rates, bank QR credentials, and cross-device JSON export away from the daily classroom dashboard so teachers enjoy a fast, clutter-free daily workspace.',
    specs: [
      ['Multi-Class Support', 'Create and switch between unlimited homeroom or tutoring classes'],
      ['Billing Defaults', 'Configure base tuition, daily meal rate, and bank QR account once'],
      ['Device Portability', 'Export and import lightweight local JSON bundles across PC and phone'],
      ['Classroom Projector Safe', 'Zero ads and zero external server uploads of student records'],
    ],
    faqs: [
      ['How often do teachers need to configure school or bank details?', 'Only once at the start of the term; all daily notices and tuition slips reuse those defaults automatically.'],
      ['How do teachers move a class roster from a laptop to a phone?', 'Export a lightweight JSON class bundle, send it via personal cloud chat, and import it on the phone browser in seconds.'],
      ['Where are bank account and fee rate settings stored?', 'Strictly inside on-device browser storage with zero cloud transmission.'],
    ],
  },
};
