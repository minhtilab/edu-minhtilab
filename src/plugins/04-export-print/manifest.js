export default {
  id: 'export-print',
  order: 4,
  icon: 'printer',
  category: 'export',
  navLabel: { vi: 'Sổ & In A4', en: 'Excel & Print' },
  title: {
    vi: 'Xuất Sổ Excel Thông Tư 27, In A4 Nét Đứt & Cân Đo WHO',
    en: 'Excel TT27 Export, 4-Up A4 Print & WHO Growth Tracker',
  },
  subtitle: {
    vi: 'Xuất file Excel chuẩn dấu tiếng Việt nộp vnEdu/SMAS & In A4 trắng đen 4 phiếu/tờ đặt bàn họp phụ huynh',
    en: 'UTF-8 BOM spreadsheet export, 4-up laser print sheet, and WHO BMI check',
  },
  badge: 'Canon 2900 Ready',
  loadView: () => import('./view.js'),
};
