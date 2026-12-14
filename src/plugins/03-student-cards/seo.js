export default {
  pluginId: 'student-cards',
  slugs: {
    vi: 'thiep-bao-diem-rieng-va-phieu-hoc-phi-vietqr-tung-hoc-sinh',
    en: 'private-student-report-and-dynamic-vietqr-tuition-cards',
  },
  mcpTool: {
    name: 'generate_private_per_student_cards',
    description: 'Generate individual student report cards (TT27 compliant) and dynamic VietQR tuition slips from local roster.',
  },
  vi: {
    metaTitle: 'Tạo Thiệp Báo Điểm Riêng Cuối Kỳ & Phiếu Học Phí VietQR Từng Học Sinh | MinhTiLab Edu',
    metaDesc: 'Tuân thủ quy định không công khai bảng điểm trong nhóm chung: tự trộn nhận xét Thông tư 27 và xuất 40 thiệp kết quả riêng hoặc phiếu báo học phí gắn mã VietQR tự trừ ngày nghỉ.',
    h1: 'Tạo Thiệp Báo Điểm Riêng & Phiếu Thu Học Phí VietQR Từng Bé Từ Hồ Sơ Có Sẵn',
    answerFirst:
      'Tính năng Phiếu Từng Bé của MinhTiLab Edu tự động hút danh sách học sinh từ Sổ Chủ Nhiệm để xuất 40 tấm thiệp báo điểm kèm nhận xét Thông tư 27 không trùng lặp hoặc phiếu báo tiền ăn bán trú gắn mã VietQR khóa đúng số tiền từng em, giúp giáo viên gửi riêng Zalo từng phụ huynh an toàn không lo nhầm người.',
    specs: [
      ['Bảo mật quyền riêng tư trẻ em', 'Gửi phiếu riêng từng phụ huynh, không lộ bảng điểm cả lớp'],
      ['Chống gửi nhầm Zalo', 'Mỗi nút bấm ghi đậm STT + Họ tên riêng của từng học sinh'],
      ['Nhận xét Thông tư 27', 'Tự trộn kho câu nhận xét sư phạm ấm áp theo mức T / H / C'],
      ['Học phí & Bán trú VietQR', 'Tự trừ tiền ăn ngày nghỉ ốm và gắn nội dung CK tên từng bé'],
    ],
    faqs: [
      ['Làm sao để không gửi nhầm phiếu điểm của con nhà này sang Zalo mẹ nhà kia?', 'Mỗi dòng học sinh cao 60px đều gắn tên thật to ngay trên nút bấm và trên tiêu đề phiếu xem trước để cô kiểm tra 1 giây trước khi dán gửi.'],
      ['Cô có phải gõ lại danh sách 40 học sinh khi chuyển từ Báo điểm sang Báo học phí không?', 'Không cần. Cả hai chế độ dùng chung một danh sách lớp duy nhất trong mục Lớp Của Cô.'],
      ['Tiền ăn bán trú khi học sinh nghỉ ốm có tự trừ không?', 'Cô chỉ cần nhập số ngày nghỉ của bé, hệ thống tự động trừ tiền ăn và cập nhật lại số tiền trên mã QR.'],
    ],
  },
  en: {
    metaTitle: 'Private Per-Student Report Cards & Dynamic VietQR Tuition Slips | MinhTiLab Edu',
    metaDesc: 'Generate individualized student progress cards and dynamic QR tuition receipts directly from your local class roster without re-entering names.',
    h1: 'Individualized Student Progress Cards & Automated Tuition QR Slips',
    answerFirst:
      'The Per-Student Cards plugin reads directly from the shared local ClassRosterDB to render private academic progress slips with non-repetitive pedagogic feedback and dynamic QR tuition notices that automatically deduct excused meal absences while preventing cross-parent messaging mistakes.',
    specs: [
      ['Student Grade Privacy', 'Individual parent slips compliant with non-public grade policies'],
      ['Anti-Mis-Send UX', 'Compact 60px rows labeled explicitly with each student name'],
      ['Pedagogic Comment Mixer', 'Varied, non-duplicate evaluation sentences per tier'],
      ['Automated Meal Deduction', 'Subtracts absent days and locks exact transfer memo per child'],
    ],
    faqs: [
      ['Do teachers need to re-upload the student list for tuition slips?', 'No, all per-student workflows share the single on-device ClassRosterDB roster.'],
      ['How does it prevent sending a report card to the wrong parent?', 'Every copy/share trigger displays the exact student index and full name inline alongside live card preview.'],
      ['Is grade or tuition data sent to any server?', 'No, all calculations and PNG card rendering execute 100% locally in browser RAM.'],
    ],
  },
};
