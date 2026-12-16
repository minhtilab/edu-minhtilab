export default {
  id: 'daily-card',
  hash: 'zalo',
  order: 2,
  icon: 'megaphone',
  category: 'daily',
  navLabel: { vi: 'Phiếu Zalo', en: 'Chibi Cards' },
  title: {
    vi: 'Phiếu Dặn Dò Hằng Ngày, Phiếu Cuối Tuần 2 Phần, Thời Khóa Biểu, Lịch Lễ & Sinh Nhật',
    en: 'Daily & 2-Section Weekend Kawaii Chibi Homework Cards, Timetables, Holidays & Birthdays',
  },
  subtitle: {
    vi: 'Tách riêng Phiếu Hằng Ngày & Phiếu Cuối Tuần (Ô tích [✓] + Chuẩn bị bài mới ★) • 100% chuẩn dấu Tiếng Việt',
    en: 'Separate Daily & 2-Section Weekend Kawaii Chibi parent cards, menus, holiday calendars, and birthday posters',
  },
  badge: 'Kawaii Chibi v6.2',
  loadView: () => import('./view.js'),
};
