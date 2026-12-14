export default {
  pluginId: 'roster-hub',
  slugs: {
    vi: 'so-chu-nhiem-ho-so-lop-hoc-bao-mat',
    en: 'local-first-classroom-roster-hub',
  },
  mcpTool: {
    name: 'manage_local_classroom_roster',
    description: 'Manage local IndexedDB homeroom roster, daily attendance, praise stars, random student caller, and 4-group divider.',
  },
  vi: {
    metaTitle: 'Sổ Chủ Nhiệm Số Tại Máy — Điểm Danh, Gọi Tên Ngẫu Nhiên & Tích Sao | MinhTiLab Edu',
    metaDesc: 'Sổ chủ nhiệm bảo mật 100% tại máy cho giáo viên Mầm non & Tiểu học: dán danh sách vnEdu 1 lần, điểm danh theo ngày, tích sao thi đua, gọi tên ngẫu nhiên trên lớp và chia tổ thảo luận.',
    h1: 'Sổ Chủ Nhiệm Tại Máy — Điểm Danh, Tích Sao Thi Đua & Gọi Tên Ngẫu Nhiên',
    answerFirst:
      'Sổ Chủ Nhiệm Số của MinhTiLab Edu lưu trữ toàn bộ hồ sơ lớp chính, lịch điểm danh từng ngày, số sao khen thưởng và ghi chú sư phạm riêng trực tiếp trong bộ nhớ IndexedDB trên thiết bị của giáo viên, đảm bảo 0% dữ liệu trẻ em tải lên máy chủ bên ngoài và tích hợp sẵn công cụ bốc tên ngẫu nhiên không lặp cùng chia tổ thảo luận ngay trên lớp.',
    specs: [
      ['Lưu trữ bảo mật', '100% IndexedDB tại máy cô (Tắt mạng vẫn mở được)'],
      ['Kỹ năng đứng lớp', 'Gọi tên ngẫu nhiên học sinh có mặt + Chia đều 4 Tổ thảo luận'],
      ['Tích sao khen thưởng', 'Cộng sao Hoa điểm tốt / Bé ngoan 1 chạm ngay trên danh sách'],
      ['Nhập nhanh 40 học sinh', 'Dán trực tiếp từ bảng Excel vnEdu, SMAS hoặc danh sách Zalo'],
    ],
    faqs: [
      ['Danh sách học sinh và ghi chú riêng của cô có bị đẩy lên mạng không?', 'Tuyệt đối không. Toàn bộ dữ liệu chỉ nằm trong bộ nhớ trình duyệt trên thiết bị của cô giáo.'],
      ['Công cụ Gọi tên ngẫu nhiên có gọi nhầm học sinh nghỉ phép hôm đó không?', 'Không. Hệ thống tự lọc chỉ bốc tên trong các em đang Có mặt hôm nay và không gọi lặp lại cho tới khi hết lượt cả lớp.'],
      ['Đang điểm danh trên điện thoại mà bấm nhầm có khôi phục được không?', 'Mọi thao tác đều tự lưu 0 giây kèm nút Hoàn tác 1 chạm ngay trên đầu màn hình.'],
    ],
  },
  en: {
    metaTitle: 'Local-First Homeroom Roster Hub — Attendance, Praise Stars & Random Caller | MinhTiLab Edu',
    metaDesc: 'Zero-upload local homeroom dashboard with vnEdu Excel paste, daily attendance calendar, praise star counter, non-repeating random student picker, and group divider.',
    h1: 'Local-First Homeroom Roster, Praise Stars & Classroom Group Tools',
    answerFirst:
      'The MinhTiLab Edu Classroom Roster Hub stores homeroom profiles, daily calendar attendance, weekly praise stars, and sealed teacher notes strictly inside browser IndexedDB on the teacher device, combining zero external student PII uploads with an interactive non-repeating random student caller and instant 4-group divider.',
    specs: [
      ['Privacy Architecture', '100% Client-Side IndexedDB (Zero Server PII Storage)'],
      ['Live Teaching Skills', 'Non-repeating random present-student caller & 4-group shuffler'],
      ['Positive Reinforcement', '1-tap weekly praise stars synced directly to praise cards'],
      ['Bulk Roster Import', 'Paste vnEdu/SMAS Excel columns or chat lists in 1 second'],
    ],
    faqs: [
      ['Are student names or private teacher notes ever uploaded to an external server?', 'Never. All student records remain strictly inside local browser storage on the teacher device.'],
      ['Does the random student caller skip absent students?', 'Yes, it selects exclusively among students marked present on the active date without repeating until every child has been called.'],
      ['What happens if a teacher accidentally deletes a student?', 'Every action auto-saves instantaneously with a 1-tap Undo banner for immediate recovery.'],
    ],
  },
};
