export default {
  id: 'classroom-tv',
  hash: 'tv',
  order: 3,
  icon: 'tv',
  category: 'classroom-tv',
  mobileLabel: 'TV Lớp',
  navLabel: { vi: 'Chiếu TV Lớp', en: 'Classroom TV' },
  title: {
    vi: 'Trò Chơi Chiếu TV Lớp 55 Inch: Đua Vịt Gọi Tên, Hộp Quà Bí Mật & Đèn Trật Tự',
    en: '55-Inch Classroom TV Tools: Duck Race Caller, Mystery Gift Quiz & Calm Timer',
  },
  subtitle: {
    vi: 'Gọi tên học sinh có mặt bằng Đua vịt vui nhộn, mở Hộp quà khởi động đầu giờ, Đồng hồ tín hiệu & Tháp điểm 4 Tổ',
    en: 'Attendance-aware duck race name picker, 6-box warm-up quiz, classroom signal timer, and 4-team scoreboard',
  },
  badge: 'TV 55 Inch',
  loadView: () => import('./view.js'),
};
