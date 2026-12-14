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
    metaDesc: 'Tuân thủ quy định không công khai điểm số trong nhóm chung: xuất thiệp khen Sao thi đua tuần, phiếu Hoa bé ngoan mầm non và phiếu nhận xét riêng Thông tư 27 gửi Zalo từng phụ huynh.',
    h1: 'Thiệp Khen Học Sinh Hàng Tuần & Phiếu Nhận Xét Riêng Chuẩn Thông Tư 27',
    answerFirst:
      'Phân hệ Khen & Nhận Xét của MinhTiLab Edu tự động lấy danh sách học sinh, số Sao thi đua tích lũy và kết quả rèn luyện từ Sổ Chủ Nhiệm để xuất thiệp khen nề nếp cuối tuần, phiếu Hoa Bé Ngoan mầm non hoặc phiếu nhận xét định kỳ Thông tư 27 không trùng lặp, giúp giáo viên gửi riêng Zalo từng phụ huynh nhanh chóng mà không lo gửi nhầm tên con.',
    specs: [
      ['Bảo mật quyền riêng tư trẻ em', 'Gửi phiếu kết quả riêng từng phụ huynh, không lộ bảng điểm chung'],
      ['Hai chế độ sư phạm linh hoạt', '1. Thiệp Khen Nề Nếp Tuần (không điểm) • 2. Phiếu Kết Quả Định Kỳ'],
      ['Kho >300 câu nhận xét TT27', 'Ghép 3 vế phẩm chất – năng lực – khích lệ không trùng câu nào'],
      ['Dây chuyền Zalo chống nhầm', 'Tự nhảy sang bé kế kèm tên nhắc Zalo phụ huynh của đúng bé đó'],
    ],
    faqs: [
      ['Làm sao để giữa tuần chỉ gửi lời khen nề nếp mà không hiện điểm số trên phiếu?', 'Chế độ 1 (Thiệp Khen Tuần) chỉ tôn vinh Sao thi đua, phẩm chất và lời khen của cô; khi tới kỳ kiểm tra cô mới chuyển sang Chế độ 2 (Phiếu Định Kỳ).'],
      ['Ghi chú riêng tư của giáo viên về hoàn cảnh hay dị ứng của bé có bị in lên phiếu không?', 'Tuyệt đối không. Trường ghi chú riêng có biểu tượng khóa được tách biệt hoàn toàn khỏi hàm vẽ ảnh phiếu gửi phụ huynh.'],
      ['Lớp 45 học sinh bấm trộn nhận xét có bị trùng lặp văn mẫu không?', 'Bộ ghép tổ hợp hơn 300 câu theo từng mức T / H / C đảm bảo mỗi học sinh nhận một lời nhận xét tự nhiên, riêng biệt.'],
    ],
  },
  en: {
    metaTitle: 'Individual Weekly Praise Cards & Private TT27 Academic Report Slips | MinhTiLab Edu',
    metaDesc: 'Render individualized weekly praise slips, preschool daily journals, and non-public periodic academic report cards directly from your local class roster.',
    h1: 'Individualized Student Praise Slips & Private Periodic Report Cards',
    answerFirst:
      'The Praise and Reports plugin reads directly from the shared local ClassRosterDB to render weekly star praise cards without test scores and periodic Circular-27 academic progress slips with over 300 non-repetitive pedagogic feedback combinations, preventing cross-parent messaging mistakes.',
    specs: [
      ['Student Grade Privacy', 'Individual parent cards compliant with non-public grade rules'],
      ['Dual Pedagogic Modes', 'Weekly Star Praise Slips vs Periodic Academic & WHO Reports'],
      ['300+ Comment Combinatorics', 'Rotating non-duplicate feedback across every performance tier'],
      ['Zero Private-Note Leakage', 'Teacher-only locked notes are strictly excluded from parent cards'],
    ],
    faqs: [
      ['Can teachers send weekly encouragement cards without displaying exam scores?', 'Yes, Weekly Praise Mode highlights earned stars, classroom habits, and warm encouragement without numerical grades.'],
      ['How does the queue prevent sending a report card to the wrong parent?', 'Every copy button displays the student full name and linked parent chat nickname while auto-advancing cleanly through the roster.'],
      ['Is student evaluation data ever sent to an external server?', 'No, all comment composition and PNG rendering execute 100% locally inside browser RAM.'],
    ],
  },
};
