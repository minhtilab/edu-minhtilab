export default {
  id: 'settings',
  order: 5,
  isSettings: true,
  icon: 'settings',
  category: 'settings',
  navLabel: { vi: 'Cài Đặt', en: 'Settings' },
  title: {
    vi: 'Cài Đặt Trường Lớp, Học Phí VietQR & Sao Lưu Thiết Bị',
    en: 'Classroom Profile, VietQR Billing & Backup Settings',
  },
  subtitle: {
    vi: 'Thiết lập 1 lần đầu kỳ cho tên trường, định mức bán trú, tài khoản VietQR và chuyển dữ liệu sang điện thoại',
    en: 'One-time semester setup for school metadata, meal rates, dynamic QR banking, and cross-device JSON sync',
  },
  badge: '1-Time Setup',
  loadView: () => import('./view.js'),
};
