export default {
  id: 'student-cards',
  order: 3,
  icon: 'award',
  category: 'per-student',
  navLabel: { vi: 'Khen & Nhận Xét', en: 'Praise & Reports' },
  title: {
    vi: 'Thiệp Khen Tuần, Phiếu Bé Ngoan & Nhận Xét Riêng Thông Tư 27',
    en: 'Individual Praise Cards & Private TT27 Academic Reports',
  },
  subtitle: {
    vi: 'Gửi phiếu khen tuần & báo kết quả định kỳ riêng Zalo từng phụ huynh • Chống gửi nhầm tên bé',
    en: 'Private per-student weekly praise slips and periodic TT27 report cards',
  },
  badge: 'Bảo mật điểm số',
  loadView: () => import('./view.js'),
};
