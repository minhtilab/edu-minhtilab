export default {
  id: 'roster-hub',
  hash: 'lop',
  order: 1,
  icon: 'users',
  category: 'roster',
  navLabel: { vi: 'Lớp Của Cô', en: 'My Class' },
  title: {
    vi: 'Hồ Sơ Lớp & Danh Sách Học Sinh (Nhập 1 Lần Dùng Mọi Nơi)',
    en: 'Local-First Classroom Roster Hub',
  },
  subtitle: {
    vi: 'Lưu 100% trên máy cô (0% lộ thông tin học sinh) • Tự động nhớ từng chữ gõ',
    en: '100% on-device IndexedDB storage with instant auto-save & 1-tap undo',
  },
  badge: '0ms Auto-Save',
  loadView: () => import('./view.js'),
};
