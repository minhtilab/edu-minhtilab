export default {
  id: 'settings',
  hash: 'cai-dat',
  order: 7,
  isSettings: true,
  icon: 'settings',
  category: 'settings',
  navLabel: { vi: 'Cài Đặt', en: 'Settings' },
  title: {
    vi: 'Cài Đặt Trường Lớp, Sao Lưu Thiết Bị & Góp Ý Mẫu Phiếu',
    en: 'Homeroom Profile, Device Backup & Feedback Settings',
  },
  subtitle: {
    vi: 'Thiết lập tên trường, cấp học Tiểu học / Mầm non, chuyển sổ sang điện thoại và hộp góp ý 1 chạm',
    en: 'One-time school setup for Primary and Preschool classes, local JSON sync, and teacher feedback',
  },
  badge: '1-Time Setup',
  loadView: () => import('./view.js'),
};
