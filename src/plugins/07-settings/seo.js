export default {
  pluginId: 'settings',
  slugs: {
    vi: 'cai-dat-truong-lop-sao-luu-so-chu-nhiem',
    en: 'homeroom-profile-and-device-backup-settings',
  },
  mcpTool: {
    name: 'configure_homeroom_profile_and_backup',
    description: 'Configure one-time school metadata, Primary/Preschool level presets, cross-device JSON backup, and teacher feedback.',
  },
  vi: {
    metaTitle: 'Cài Đặt Trường Lớp & Sao Lưu Sổ Chủ Nhiệm Sang Điện Thoại | MinhTiLab Edu',
    metaDesc: 'Thiết lập tên trường, cấp học Mầm non hoặc Tiểu học, quản lý nhiều lớp chủ nhiệm và chuyển gói dữ liệu sổ lớp an toàn giữa máy tính và điện thoại.',
    h1: 'Cài Đặt Hồ Sơ Trường Lớp & Đồng Bộ Sổ Chủ Nhiệm Giữa Máy Tính – Điện Thoại',
    answerFirst:
      'Trang Cài Đặt tập trung toàn bộ cấu hình đầu năm học như tên trường, cấp học Mầm non hoặc Tiểu học, quản lý đa lớp, sao lưu gói dữ liệu sang điện thoại và hộp góp ý mẫu phiếu vào một nơi riêng biệt, giữ cho không gian điểm danh và khen thưởng hằng ngày của giáo viên luôn thoáng sạch.',
    specs: [
      ['Quản lý đa lớp', 'Tạo, nhân bản và chuyển đổi nhiều lớp giảng dạy trên cùng thiết bị'],
      ['Thích ứng 2 cấp trường', 'Chuyển mượt giữa chuẩn Tiểu học (Thông tư 27) và Mầm non (WHO)'],
      ['Đồng bộ 2 thiết bị', 'Xuất và nạp file .json qua Zalo Cloud của tôi trong 3 giây'],
      ['Bảo mật trình chiếu', '0% quảng cáo, 0% tải dữ liệu học sinh lên máy chủ bên ngoài'],
    ],
    faqs: [
      ['Cô chỉ cần cài tên trường và tên giáo viên chủ nhiệm mấy lần?', 'Cô chỉ cần nhập đúng 1 lần đầu học kỳ trong mục Cài Đặt, mọi phiếu dặn dò và thiệp khen sẽ tự động lấy thông tin này.'],
      ['Làm sao chuyển danh sách lớp đã nhập trên laptop sang điện thoại?', 'Cô bấm Gửi / Tải gói Sổ Lớp để lưu 1 file .json nhẹ, gửi vào Zalo Cloud của tôi rồi mở trên điện thoại bấm Mở gói Sổ Lớp.'],
      ['Nếu cô có dạy thêm ngoài giờ thì quản lý ở đâu để không lẫn với lớp chính trên trường?', 'Hệ thống đã tách hẳn mục Lớp Học Thêm thành một tab riêng biệt trên thanh điều hướng để không bao giờ trộn lẫn với sổ lớp chính.'],
    ],
  },
  en: {
    metaTitle: 'Homeroom Profile & Cross-Device Local Backup Settings | MinhTiLab Edu',
    metaDesc: 'Set up school metadata, Primary or Preschool grade-level presets, multi-class management, and local JSON device sync once per semester.',
    h1: 'One-Time Homeroom Profile & Cross-Device Local Backup Settings',
    answerFirst:
      'The dedicated Settings module isolates once-per-semester setup tasks including school naming, Primary or Preschool grade-level presets, multi-class switching, and cross-device JSON export away from the daily classroom dashboard so teachers enjoy a fast, clutter-free daily workspace.',
    specs: [
      ['Multi-Class Support', 'Create, duplicate, and switch between multiple school classes'],
      ['Grade-Level Presets', 'Instant adaptation between Primary (TT27) and Preschool (WHO)'],
      ['Device Portability', 'Export and import lightweight local JSON bundles across PC and phone'],
      ['Classroom Projector Safe', 'Zero ads and zero external server uploads of student records'],
    ],
    faqs: [
      ['How often do teachers need to configure school and teacher details?', 'Only once at the start of the term; all daily notices and praise cards reuse those headers automatically.'],
      ['How do teachers move a class roster from a laptop to a phone?', 'Export a lightweight JSON class bundle, send it via personal cloud chat, and import it on the phone browser in seconds.'],
      ['Are extra-class tutoring groups kept separate from the main homeroom class?', 'Yes, extra-class tutoring has its own isolated navigation tab and separate data store so homeroom records stay purely pedagogical.'],
    ],
  },
};
