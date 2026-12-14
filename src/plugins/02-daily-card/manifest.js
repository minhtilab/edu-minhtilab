export default {
  id: 'daily-card',
  order: 2,
  icon: 'megaphone',
  category: 'daily',
  navLabel: { vi: 'Phiếu Dặn Dò', en: 'Class Notice' },
  title: {
    vi: 'Phiếu Dặn Dò, Tuyên Dương Sao Tuần & Thực Đơn Gửi Zalo Lớp',
    en: '1-Tap Classroom Reminder, Weekly Honor Roll & Menu Card',
  },
  subtitle: {
    vi: '3 bộ SGK Tiểu học, Bảng vàng Sao tuần tự động & Thực đơn Mầm non • Dán Ctrl+V Zalo PC',
    en: 'Auto-filled textbook reminders, weekly star honor roll & preschool menu cards',
  },
  badge: 'Khổ dọc Zalo',
  loadView: () => import('./view.js'),
};
