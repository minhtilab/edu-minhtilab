export default {
  pluginId: 'export-print',
  slugs: {
    vi: 'xuat-nhan-xet-thong-tu-27-in-phieu-hop-phu-huynh-can-do-who',
    en: 'tt27-excel-export-a4-parent-meeting-slips-who-growth',
  },
  mcpTool: {
    name: 'export_classroom_excel_and_a4_print_slips',
    description: 'Export UTF-8 BOM Excel CSV comments, 4-up dashed A4 monochrome print sheets, and WHO child BMI classifications.',
  },
  vi: {
    metaTitle: 'Xuất Excel Nhận Xét Thông Tư 27, In A4 Họp Phụ Huynh & Cân Đo WHO | MinhTiLab Edu',
    metaDesc: 'Xuất bảng nhận xét học bạ số Thông tư 27/89 chuẩn dấu tiếng Việt cho vnEdu/SMAS, in 4 phiếu/tờ A4 trắng đen có đường cắt kéo và theo dõi cân đo trẻ chuẩn WHO.',
    h1: 'Xuất Sổ Nhận Xét Thông Tư 27, In A4 Họp Phụ Huynh & Cân Đo Trẻ Chuẩn WHO',
    answerFirst:
      'Trung tâm Xuất Sổ & In Ấn của MinhTiLab Edu chuyển đổi trực tiếp hồ sơ lớp đang lưu trên máy thành bảng Excel chuẩn UTF-8 không lỗi font cho vnEdu/SMAS, dàn sẵn 4 phiếu nhận xét riêng trên 1 mặt giấy A4 trắng đen có nét đứt cắt kéo cho máy in trường và tự tính chuẩn tăng trưởng WHO.',
    specs: [
      ['Tương thích Excel Windows', 'Chuẩn UTF-8 BOM mở trực tiếp trên Microsoft Excel không lỗi dấu'],
      ['Máy in trường công lập', 'Dàn 4 phiếu / trang A4 trắng đen nét đứt siêu tiết kiệm mực'],
      ['Cân đo sức khỏe trẻ', 'Tự động tính BMI & phân loại chuẩn tăng trưởng WHO tại chỗ'],
      ['Tốc độ xử lý', 'Dưới 0.2 giây cho toàn bộ lớp 45 học sinh trên trình duyệt'],
    ],
    faqs: [
      ['File tải về mở bằng Microsoft Excel trên máy tính trường có bị lỗi font tiếng Việt không?', 'Không bao giờ bị lỗi font vì file đã được gắn sẵn mã chuẩn UTF-8 BOM tương thích 100% với Excel mọi phiên bản.'],
      ['In ra máy in đen trắng Canon 2900 ở phòng giáo vụ có rõ nét không?', 'Bản in được thiết kế chuyên biệt nền trắng chữ đen thuần kèm khung nét đứt cắt kéo, không có mảng xám gây nhòe mực.'],
      ['Sổ cân đo trẻ có lưu lại cho đợt đo giữa năm và cuối năm không?', 'Có, mọi số đo chiều cao và cân nặng đều tự động lưu ngay trên thiết bị của cô giáo.'],
    ],
  },
  en: {
    metaTitle: 'TT27 Gradebook CSV Export, 4-Up A4 Print Sheet & WHO Child Growth | MinhTiLab Edu',
    metaDesc: 'Export UTF-8 BOM gradebook spreadsheets, print 4-up monochrome dashed parent-conference slips, and track child WHO BMI growth locally.',
    h1: 'Classroom Spreadsheet Export, 4-Up Monochrome Print & WHO Growth Check',
    answerFirst:
      'The MinhTiLab Edu Excel and Print module transforms your shared local ClassRosterDB directly into Excel-ready UTF-8 BOM gradebook spreadsheets, 4-up black-and-white dashed A4 parent-teacher conference handouts optimized for monochrome school laser printers, and instant on-device WHO child BMI growth evaluations with zero server uploads.',
    specs: [
      ['Spreadsheet Encoding', 'UTF-8 with BOM for zero diacritic corruption in Microsoft Excel'],
      ['Monochrome Print Layout', '2x2 A4 dashed cut-lines optimized for school laser printers'],
      ['Child Health Tracking', 'Instant WHO BMI calculation from stored student roster'],
      ['Zero Cloud Dependency', '100% offline-capable generation in under 0.2 seconds'],
    ],
    faqs: [
      ['Will Vietnamese accents display properly in desktop Microsoft Excel?', 'Yes, the exported CSV embeds a UTF-8 BOM header recognized automatically by Excel on Windows and macOS.'],
      ['Why use a 4-up dashed monochrome layout?', 'Public schools rely primarily on monochrome laser printers and distribute private individual paper slips on parents desks during meetings.'],
      ['Are child height and weight records stored securely?', 'Yes, health measurements persist solely in local browser storage alongside the class roster.'],
    ],
  },
};
