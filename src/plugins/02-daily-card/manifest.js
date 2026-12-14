export default {
  id: 'daily-card',
  order: 2,
  icon: 'megaphone',
  category: 'daily',
  navLabel: { vi: 'Phiếu Chung', en: 'Class Notice' },
  title: {
    vi: 'Phiếu Dặn Dò, Lịch Thi & Thực Đơn Gửi Nhóm Zalo Lớp',
    en: '1-Tap Classroom Reminder & Menu Card',
  },
  subtitle: {
    vi: 'Tự lấy Tên Lớp & Tên Cô từ Hồ sơ • Sao chép dán Ctrl+V Zalo PC hoặc bắn thẳng Zalo điện thoại',
    en: 'Auto-filled class header with 1-click clipboard copy & mobile share',
  },
  badge: 'Khổ dọc 4:5 Zalo',
  loadView: () => import('./view.js'),
};
