export default {
  id: 'daily-card',
  order: 2,
  icon: 'megaphone',
  category: 'daily',
  navLabel: { vi: 'Phiếu Zalo', en: 'Chibi Cards' },
  title: {
    vi: 'Phiếu Dặn Dò Kawaii Chibi, Thời Khóa Biểu, Lịch Nghỉ Lễ & Sinh Nhật Tháng',
    en: 'Kawaii Chibi Homework Cards, Timetables, Holiday Calendars & Birthday Posters',
  },
  subtitle: {
    vi: 'Cô giáo Chibi áo dài cầm sổ tên cô chuẩn 100% dấu Tiếng Việt • Tự tô đỏ bài tập & vẽ lịch nghỉ lễ khoanh đỏ',
    en: '100% typo-free Vietnamese Kawaii Chibi parent cards, weekly menus, holiday calendars, and birthday posters',
  },
  badge: 'Kawaii Chibi 100%',
  loadView: () => import('./view.js'),
};
