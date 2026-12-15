export default {
  pluginId: 'student-cards',
  slugs: {
    vi: 'thiep-khen-hoc-sinh-va-phieu-nhan-xet-rieng-thong-tu-27',
    en: 'private-student-praise-and-tt27-report-cards',
  },
  mcpTool: {
    name: 'generate_private_per_student_cards',
    description: 'Generate individual weekly praise cards, preschool good-child slips, and TT27 periodic report cards from local roster.',
  },
  vi: {
    metaTitle: 'Tạo Thiệp Khen Tuần, Phiếu Bé Ngoan & Nhận Xét Riêng Thông Tư 27 | MinhTiLab Edu',
    metaDesc: 'Xuất thiệp khen Sao thi đua tuần, phiếu Hoa bé ngoan mầm non và nhận xét riêng Thông tư 27 gửi Zalo từng phụ huynh, tích hợp AI Chrome Máy Tính viết mượt 0đ (0% gửi mạng).',
    h1: 'Thiệp Khen Học Sinh Hàng Tuần & Phiếu Nhận Xét Riêng Chuẩn Thông Tư 27',
    answerFirst:
      'Phân hệ Khen & Nhận Xét của MinhTiLab Edu tự động lấy danh sách học sinh, số Sao thi đua tích lũy và kết quả rèn luyện từ Sổ Chủ Nhiệm để xuất thiệp khen nề nếp cuối tuần, phiếu Hoa Bé Ngoan mầm non hoặc phiếu nhận xét định kỳ Thông tư 27 không trùng lặp (tích hợp thêm nút AI Chrome Máy Tính trau chuốt câu chữ 100% tại máy, 0% gửi dữ liệu lên mạng).',
    specs: [
      ['Bảo mật quyền riêng tư trẻ em', 'Gửi phiếu kết quả riêng từng phụ huynh, không lộ bảng điểm chung'],
      ['AI Chrome Máy Tính (Chỉ PC • 0đ)', 'Trau chuốt nhận xét bằng Gemini Nano có sẵn trong Chrome PC, 0 byte gửi đi'],
      ['Kho >300 câu nhận xét TT27', 'Ghép 3 vế phẩm chất – năng lực – khích lệ không trùng trên cả Điện thoại & PC'],
      ['Dây chuyền Zalo chống nhầm', 'Tự nhảy sang bé kế kèm tên nhắc Zalo phụ huynh của đúng bé đó'],
    ],
    faqs: [
      ['Nút AI Chrome viết mượt nhận xét dùng trên thiết bị nào và có tốn phí không?', 'Tính năng này hoàn toàn miễn phí 0đ và chỉ chạy trên trình duyệt Chrome Máy Tính (PC/Laptop) nhờ nhân Gemini Nano có sẵn trong máy (0% gửi dữ liệu học sinh lên mạng); trên điện thoại cô dùng ngay nút Trộn câu không trùng >300 mẫu.'],
      ['Ghi chú riêng tư của giáo viên về hoàn cảnh hay dị ứng của bé có bị đưa vào AI hoặc in lên phiếu không?', 'Tuyệt đối không. Trường ghi chú riêng có biểu tượng khóa (🔒) bị cô lập hoàn toàn khỏi cả AI lẫn hàm vẽ ảnh phiếu gửi phụ huynh.'],
      ['Lớp 45 học sinh bấm trộn nhận xét có bị trùng lặp văn mẫu không?', 'Bộ ghép tổ hợp hơn 300 câu theo từng mức T / H / C đảm bảo mỗi học sinh nhận một lời nhận xét tự nhiên, riêng biệt.'],
    ],
  },
  en: {
    metaTitle: 'Individual Weekly Praise Cards & Private TT27 Academic Report Slips | MinhTiLab Edu',
    metaDesc: 'Render individualized weekly praise slips, preschool daily journals, and private Circular-27 report cards with on-device Desktop Chrome Built-in AI comment polishing.',
    h1: 'Individualized Student Praise Slips & Private Periodic Report Cards',
    answerFirst:
      'The Praise and Reports plugin reads directly from the local ClassRosterDB to render weekly star praise cards and periodic Circular-27 academic progress slips, pairing a 300+ non-repetitive combinatoric feedback bank on mobile and desktop with an optional 100% on-device Chrome Desktop Built-in AI (Gemini Nano) comment polisher.',
    specs: [
      ['Student Grade Privacy', 'Individual parent cards compliant with non-public grade rules'],
      ['Desktop Chrome Built-in AI', 'Zero-cost, zero-upload on-device Gemini Nano comment polishing on PC/Laptop'],
      ['300+ Comment Combinatorics', 'Rotating non-duplicate feedback across every performance tier on mobile & PC'],
      ['Zero Private-Note Leakage', 'Teacher-only locked notes are strictly excluded from AI prompts and parent cards'],
    ],
    faqs: [
      ['Which devices support the built-in Chrome AI comment polisher?', 'Chrome Built-in AI runs exclusively on Desktop Chrome (Windows, macOS, Linux, Chromebook Plus) completely free and offline; mobile browsers automatically use the 300+ non-duplicate combinatoric bank.'],
      ['How does the queue prevent sending a report card to the wrong parent?', 'Every copy button displays the student full name and linked parent chat nickname while auto-advancing cleanly through the roster.'],
      ['Is student evaluation data ever sent to an external server?', 'No, both Gemini Nano polishing and PNG canvas rendering execute 100% locally on the teacher device.'],
    ],
  },
};
