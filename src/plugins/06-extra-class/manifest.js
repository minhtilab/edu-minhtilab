export default {
  id: 'extra-class',
  hash: 'hoc-them',
  order: 6,
  isExtraClass: true,
  icon: 'graduation',
  category: 'extra-class',
  navLabel: { vi: 'Lớp Học Thêm', en: 'Extra Class' },
  title: {
    vi: 'Quản Lý Lớp Học Thêm Độc Lập: Chấm Buổi, Điểm Test & Học Phí VietQR',
    en: 'Standalone Extra-Class Tutoring Tracker, Test Reports & Session VietQR',
  },
  subtitle: {
    vi: 'Tách biệt 100% khỏi lớp chính khóa trên trường • Cộng buổi 1 chạm, báo điểm bài Test & phiếu thu theo buổi',
    en: '100% isolated from main school homeroom rosters with session attendance, test slips, and dynamic QR billing',
  },
  badge: 'Tách biệt 100%',
  loadView: () => import('./view.js'),
};
