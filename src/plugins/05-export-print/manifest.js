export default {
  id: 'export-print',
  hash: 'in-a4',
  order: 5,
  icon: 'printer',
  category: 'export',
  navLabel: { vi: 'In Phiếu A4', en: 'Print & Excel' },
  title: {
    vi: 'In A4 Phiếu Bài Tập, Nhãn Vở, Thẻ Tích 20 Sao, Phiếu Họp PH & Xuất Excel TT27',
    en: 'A4 Printable Worksheets, Cubby/Notebook Labels, 20-Star Cards & Excel TT27 Export',
  },
  subtitle: {
    vi: 'Máy tạo Phiếu bài tập Tiền tiểu học & Lớp 1–2, Nhãn vở / Thẻ ký hiệu tủ đồ Mầm non, Thẻ tích 20 sao đổi quà & Sổ Excel chuẩn dấu',
    en: 'Printable A4 worksheets, preschool cubby tags, 20-star reward punch cards, 4-up parent meeting slips, and WHO/TT27 CSV export',
  },
  badge: 'In A4 1-Chạm',
  loadView: () => import('./view.js'),
};
