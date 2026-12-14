export default {
  id: 'student-cards',
  order: 3,
  icon: 'award',
  category: 'per-student',
  navLabel: { vi: 'Từng Bé', en: 'Per Student' },
  title: {
    vi: 'Phiếu Riêng Từng Bé: Báo Điểm Học Kỳ & Học Phí VietQR',
    en: 'Private Per-Student Report & VietQR Tuition Cards',
  },
  subtitle: {
    vi: 'Tự lấy danh sách con từ Hồ sơ lớp • Nút ghi rõ tên từng bé chống gửi nhầm phụ huynh',
    en: 'Zero re-entry per-student cards preventing accidental cross-parent sends',
  },
  badge: 'Bảo mật điểm số',
  loadView: () => import('./view.js'),
};
