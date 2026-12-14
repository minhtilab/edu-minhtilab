export default {
  pluginId: 'extra-class',
  slugs: {
    vi: 'quan-ly-lop-hoc-them-diem-danh-buoi-hoc-phi-vietqr',
    en: 'standalone-extra-class-tutoring-session-tracker-vietqr',
  },
  mcpTool: {
    name: 'manage_standalone_extra_class_tutoring',
    description: 'Manage isolated extra-class tutoring groups, session counts, test score feedback cards, and per-session Napas247 VietQR slips.',
  },
  vi: {
    metaTitle: 'Sổ Quản Lý Lớp Học Thêm Độc Lập — Điểm Danh Theo Buổi & Báo Bài Test | MinhTiLab Edu',
    metaDesc: 'Tách biệt hoàn toàn khỏi sổ lớp chính trên trường: quản lý danh sách nhóm bồi dưỡng ngoài giờ, cộng buổi học 1 chạm, gửi phiếu điểm bài Test và phiếu báo buổi học VietQR tại máy.',
    h1: 'Phân Hệ Quản Lý Lớp Học Thêm Riêng Biệt — Không Lẫn Với Lớp Chính Trên Trường',
    answerFirst:
      'Phân hệ Lớp Học Thêm của MinhTiLab Edu hoạt động trên một kho dữ liệu hoàn toàn tách biệt với hồ sơ lớp chính khóa trên trường, giúp giáo viên quản lý các nhóm bồi dưỡng ngoài giờ, bấm cộng buổi học 1 chạm sau mỗi ca dạy, gửi phiếu báo điểm bài kiểm tra kèm tình trạng bài tập về nhà và tự tính phiếu báo học phí theo số buổi thực học gắn mã VietQR Napas247.',
    specs: [
      ['Cô lập dữ liệu 100%', 'Danh sách nhóm dạy thêm tách rời hoàn toàn khỏi sổ lớp chính khóa'],
      ['Chấm buổi 1 chạm', 'Nút +1 Buổi cả nhóm sau mỗi ca dạy hoặc chỉnh số buổi từng em'],
      ['Phiếu báo bài & Test', 'Gửi riêng kết quả bài kiểm tra, BTVN và nhận xét sau buổi học'],
      ['VietQR thuần tại máy', 'Tự nhân số buổi × đơn giá và tạo mã QR 26 ngân hàng 0% qua server'],
    ],
    faqs: [
      ['Danh sách học sinh trong mục Lớp Học Thêm có bị trộn lẫn vào lớp chủ nhiệm trên trường không?', 'Tuyệt đối không. Lớp Học Thêm lưu trong ngăn dữ liệu độc lập hoàn toàn để hồ sơ lớp chính khóa trên trường luôn thuần túy chuyên môn sư phạm.'],
      ['Mã QR chuyển khoản học phí theo buổi được tạo như thế nào?', 'Mã QR chuẩn Napas247 EMVCo được vẽ trực tiếp bằng JavaScript ngay trên trình duyệt của giáo viên, không gửi tên học sinh hay số tài khoản ra bất kỳ dịch vụ tạo ảnh bên ngoài nào.'],
      ['Có quản lý được nhiều ca dạy thêm (ví dụ Ca T3-T6 và Ca T5-CN) cùng lúc không?', 'Giáo viên có thể tạo và chuyển đổi không giới hạn số nhóm dạy thêm ngay trên thanh chọn nhóm ở đầu trang.'],
    ],
  },
  en: {
    metaTitle: 'Standalone Extra-Class Tutoring Session Tracker & VietQR Billing | MinhTiLab Edu',
    metaDesc: '100% isolated from public school homeroom rosters: track tutoring sessions, send private test score cards, and generate local per-session QR tuition slips.',
    h1: 'Isolated Extra-Class Tutoring Workspace: Session Attendance, Test Cards & QR Slips',
    answerFirst:
      'The Extra-Class module maintains an entirely separate local database partition away from main school homeroom classes, enabling private tutors and after-hours study groups to increment session counts in one tap, issue individualized test feedback cards, and render client-side Napas247 EMVCo QR tuition slips per attended session.',
    specs: [
      ['Strict Roster Isolation', 'Zero overlap or data mixing with main school homeroom records'],
      ['1-Tap Session Counter', 'Increment attended sessions for the entire group after each lesson'],
      ['Test & Homework Slips', 'Private progress cards highlighting test scores and homework completion'],
      ['Client-Side EMVCo QR', 'Pure-JS ISO 18004 QR generation across 26 Vietnamese banks'],
    ],
    faqs: [
      ['Are extra-class tutoring students mixed into the main school homeroom tabs?', 'No, extra-class groups live in an isolated data store and dedicated sidebar section so main homeroom tabs remain 100% pedagogical.'],
      ['Is any student or bank account data sent to external QR image APIs?', 'Never. The ISO/IEC 18004 QR matrix and CRC-16 EMVCo payload are computed 100% offline in browser JavaScript.'],
      ['Can tutors manage multiple evening or weekend study groups?', 'Yes, tutors can create, rename, and switch between unlimited study groups independently.'],
    ],
  },
};
