export default {
  pluginId: 'roster-hub',
  slugs: {
    vi: 'so-chu-nhiem-ho-so-lop-hoc-bao-mat',
    en: 'local-first-classroom-roster-hub',
  },
  mcpTool: {
    name: 'manage_local_classroom_roster',
    description: 'Manage local IndexedDB class profile, student list, and VietQR bank settings without server uploads.',
  },
  vi: {
    metaTitle: 'Sổ Chủ Nhiệm Số Tại Máy — Quản Lý Danh Sách Lớp Bảo Mật 100% | MinhTiLab Edu',
    metaDesc: 'Nhập danh sách học sinh từ Zalo hoặc Excel đúng 1 lần duy nhất ngay trên trình duyệt, tự lưu tức thì 0 giây và tái sử dụng cho phiếu dặn dò, báo điểm riêng, học phí VietQR.',
    h1: 'Sổ Chủ Nhiệm Tại Máy — Nhập Danh Sách Lớp 1 Lần, Dùng Cho Mọi Phiếu',
    answerFirst:
      'Sổ Chủ Nhiệm Số của MinhTiLab Edu lưu trữ toàn bộ thông tin trường lớp, danh sách 35 đến 45 học sinh và tài khoản nhận VietQR trực tiếp trong bộ nhớ IndexedDB trên điện thoại hoặc máy tính của giáo viên, đảm bảo 0% dữ liệu trẻ em bị tải lên máy chủ bên ngoài và tự động điền sẵn cho mọi mẫu phiếu.',
    specs: [
      ['Lưu trữ bảo mật', '100% IndexedDB tại máy cô (Tắt mạng vẫn mở được)'],
      ['Chống mất dữ liệu', 'Tự lưu tức thì 0ms + Thanh Hoàn tác (Undo) 1 chạm'],
      ['Nhập nhanh 40 học sinh', 'Dán trực tiếp từ tin nhắn Zalo hoặc bảng Excel vnEdu/SMAS'],
      ['Đồng bộ Máy tính - Điện thoại', 'Xuất 1 file gói siêu nhẹ gửi qua Zalo Cloud của tôi'],
    ],
    faqs: [
      ['Danh sách học sinh và số điện thoại phụ huynh có bị đẩy lên mạng không?', 'Tuyệt đối không. Toàn bộ dữ liệu chỉ nằm trong bộ nhớ trình duyệt trên thiết bị của cô giáo.'],
      ['Đang nhập trên điện thoại mà vuốt nhầm thoát trang có mất dữ liệu không?', 'Không mất một chữ nào nhờ cơ chế tự lưu tức thì 0 giây ngay khi gõ và nút Hoàn tác khi bấm xóa nhầm.'],
      ['Cô dạy Tiếng Anh hoặc dạy thêm nhiều lớp có lưu được nhiều lớp không?', 'Có sẵn bộ chuyển lớp và nút Thêm lớp mới không giới hạn số lượng lớp học.'],
    ],
  },
  en: {
    metaTitle: 'Local-First Classroom Roster Hub — Zero-Upload Teacher PWA | MinhTiLab Edu',
    metaDesc: 'Enter your class roster once from Excel or chat text into local IndexedDB with 0ms auto-save, 1-tap undo, and instant reuse across all parent communication cards.',
    h1: 'Local-First Classroom Roster Hub for Preschool & Primary Teachers',
    answerFirst:
      'The MinhTiLab Edu Classroom Roster Hub stores school metadata, 35 to 45 student profiles, and teacher VietQR payment settings strictly inside browser IndexedDB on the teacher device, guaranteeing zero external student PII uploads while feeding every daily reminder, report card, and tuition slip automatically.',
    specs: [
      ['Privacy Architecture', '100% Client-Side IndexedDB (Zero Server PII Storage)'],
      ['Accidental-Swipe Safety', '0ms Auto-Save on every keystroke + 1-Tap Undo banner'],
      ['Bulk Roster Import', 'Paste raw lines from chat or spreadsheet columns in 1 second'],
      ['Cross-Device Sync', 'Single lightweight JSON class bundle shared via personal cloud'],
    ],
    faqs: [
      ['Are student names or grades ever uploaded to an external server?', 'Never. All student records remain strictly inside local browser storage on the teacher device.'],
      ['What happens if a teacher accidentally swipes back on mobile?', 'Every keystroke auto-saves instantaneously with a 1-tap Undo bar for accidental deletions.'],
      ['Can subject teachers manage multiple classes?', 'Yes, teachers can create and switch across unlimited class rosters from the top selector.'],
    ],
  },
};
