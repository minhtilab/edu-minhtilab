export default {
  id: 'student-cards',
  hash: 'khen',
  order: 4,
  icon: 'award',
  category: 'per-student',
  mobileLabel: 'Phiếu Khen',
  navLabel: { vi: 'Khen & Bé Ngoan', en: 'Praise & Reports' },
  title: {
    vi: 'Phiếu Khen Kawaii Chibi, Hoa Bé Ngoan, Xác Nhận Uống Thuốc & Nhận Xét TT27',
    en: 'Kawaii Chibi Praise Cards, Preschool Good-Child Slips, Medicine Log & TT27 Reports',
  },
  subtitle: {
    vi: 'Xuất Phiếu khen Chibi & Phiếu Bé Ngoan cá nhân hóa tên từng bé, Nhật ký 1 chạm ăn ngủ & Xác nhận uống thuốc gửi riêng Zalo',
    en: 'Personalized Kawaii Chibi praise cards, 1-tap default-good preschool daily logs, medicine confirmation slips, and private TT27 reports',
  },
  badge: 'Kawaii Chibi Riêng',
  loadView: () => import('./view.js'),
};
