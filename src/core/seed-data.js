// Grounded Vietnamese school defaults, TT27 comment bank, VietQR BINs & WHO Growth bridge
import { VIET_BANKS } from './viet-banks.js';
import { classifyChildGrowth } from './who-growth.js';

export { VIET_BANKS };

export const DAILY_PRESETS = {
  tieuhoc: [
    {
      id: 'hk1',
      label: 'Lịch Ôn Thi HK1',
      bg: '#ebf3ff',
      fg: '#0068ff',
      icon: 'megaphone',
      title: 'PHIẾU DẶN DÒ ÔN TẬP CUỐI HỌC KỲ 1',
      subtitle: 'TUẦN 16 • NĂM HỌC 2026 – 2027',
      lines: [
        'Toán: Ôn lại phép cộng trừ có nhớ trong phạm vi 100 và giải toán có lời văn.',
        'Tiếng Việt: Luyện đọc thành tiếng 5 bài ôn tập và viết chính tả đoạn 4 câu.',
        'Lịch kiểm tra dự kiến: Sáng Thứ Năm thi Toán — Sáng Thứ Sáu thi Tiếng Việt.',
        'Chuẩn bị: Các em mang đủ bút mực, bút chì, thước kẻ và đi học đúng 7h15.',
      ],
    },
    {
      id: 'cuoituan',
      label: 'Dặn Dò Cuối Tuần',
      bg: '#ecfdf5',
      fg: '#059669',
      icon: 'award',
      title: 'PHIẾU DẶN DÒ CUỐI TUẦN',
      subtitle: 'THỨ SÁU • GỬI QUÝ PHỤ HUYNH',
      lines: [
        'Hoàn thành phiếu ôn tập cuối tuần cô đã phát trong bìa hồ sơ.',
        'Đọc 1 câu chuyện yêu thích cùng bố mẹ tối Thứ Bảy (15 phút).',
        'Thứ Hai đầu tuần mặc đồng phục chào cờ và mang áo khoác ấm.',
      ],
    },
    {
      id: 'hopph',
      label: 'Mời Họp Phụ Huynh',
      bg: '#fffbeb',
      fg: '#d97706',
      icon: 'users',
      title: 'TRÂN TRỌNG KÍNH MỜI HỌP PHỤ HUYNH HỌC KỲ 1',
      subtitle: 'THÔNG BÁO CỦA GIÁO VIÊN CHỦ NHIỆM',
      lines: [
        'Thời gian: 08h00 Sáng Chủ Nhật tuần này tại phòng học của lớp.',
        'Nội dung: Sơ kết tình hình học tập – rèn luyện Học kỳ 1 (trao phiếu nhận xét riêng từng em).',
        'Kính mong Quý Phụ huynh sắp xếp tham dự đúng giờ để đồng hành cùng các con.',
      ],
    },
  ],
  mamnon: [
    {
      id: 'thucdon',
      label: 'Thực Đơn & Sinh Hoạt',
      bg: '#ecfdf5',
      fg: '#059669',
      icon: 'megaphone',
      title: 'NHẬT KÝ DINH DƯỠNG & HOẠT ĐỘNG CỦA BÉ',
      subtitle: 'CẬP NHẬT CUỐI NGÀY TẠI LỚP',
      lines: [
        'Bữa trưa: Cơm mềm, cá hồi sốt cà chua, canh bí đỏ nấu tôm, tráng miệng chuối chín.',
        'Bữa xế chiều: Cháo gà hạt sen và 180ml sữa tươi ấm.',
        'Hoạt động: Hôm nay các con tập múa hát chủ đề Mùa Đông và ngủ trưa rất ngoan.',
        'Nhắn nhủ: Sáng mai trời trở lạnh, bố mẹ nhớ mặc áo giữ nhiệt và quàng khăn cho con nhé!',
      ],
    },
    {
      id: 'danthuoc',
      label: 'Phiếu Nhắc Uống Thuốc',
      bg: '#fef2f2',
      fg: '#dc2626',
      icon: 'sparkles',
      title: 'HƯỚNG DẪN GỬI THUỐC CHO BÉ TẠI LỚP',
      subtitle: 'ĐẢM BẢO AN TOÀN Y TẾ MẦM NON',
      lines: [
        'Bố mẹ vui lòng dán tên bé lên từng lọ/gói thuốc và ghi rõ liều lượng sau ăn.',
        'Giao trực tiếp túi thuốc cho cô đón trẻ buổi sáng (không để lẫn trong ba lô của bé).',
        'Cô sẽ báo lại trên Zalo ngay sau khi cho bé uống đúng giờ quy định.',
      ],
    },
  ],
  daythem: [
    {
      id: 'baobai',
      label: 'Báo Bài Sau Ca Học',
      bg: '#ebf3ff',
      fg: '#0068ff',
      icon: 'megaphone',
      title: 'TỔNG KẾT NỘI DUNG & BÀI TẬP VỀ NHÀ',
      subtitle: 'CẬP NHẬT SAU BUỔI HỌC',
      lines: [
        'Nội dung đã học: Chuyên đề ôn tập trọng tâm Học kỳ 1 và chữa lỗi sai thường gặp.',
        'Bài về nhà: Hoàn thành 10 câu tự luyện trang 4–5 (nộp vào đầu buổi tới).',
        'Nhắc lịch: Ca học tiếp theo giữ nguyên khung giờ cố định.',
      ],
    },
  ],
};

const TT27_OPENERS = {
  T: [
    'Con nắm vững kiến thức trọng tâm, tiếp thu bài nhanh và vận dụng làm bài rất chắc chắn.',
    'Con hoàn thành xuất sắc các nhiệm vụ học tập, chữ viết cẩn thận và tư duy mạch lạc.',
    'Con có ý thức tự giác cao, hăng hái phát biểu xây dựng bài và nắm bài rất vững.',
    'Con tiếp thu bài nhạy bén, trình bày bài sạch đẹp và biết hỗ trợ bạn cùng tiến bộ.',
  ],
  H: [
    'Con nắm được kiến thức cơ bản của học kỳ, chăm chú nghe giảng và hoàn thành bài đầy đủ.',
    'Con có nhiều cố gắng trong học tập, thực hiện đúng yêu cầu bài học và nề nếp lớp tốt.',
    'Con hiền ngoan, hòa đồng với bạn bè và hoàn thành tốt các nhiệm vụ học tập trên lớp.',
    'Con đi học chuyên cần, nắm được bài trên lớp; rèn thêm tính cẩn thận khi tính toán sẽ đạt kết quả cao hơn.',
  ],
  C: [
    'Con ngoan ngoãn nhưng tiếp thu còn chậm; cô và gia đình cùng kèm thêm để con vững kiến thức cơ bản hơn.',
    'Con cần tập trung hơn trong giờ học và luyện đọc, tính toán đều đặn mỗi tối để theo kịp tiến độ lớp.',
  ],
};

export function pickNonDuplicateComment(level, index) {
  const pool = TT27_OPENERS[level] || TT27_OPENERS.H;
  return pool[index % pool.length];
}

export function createInitialSeedState() {
  return {
    schemaVersion: 2,
    activeClassId: 'cls_2a3',
    deletedClasses: [],
    classes: [
      {
        id: 'cls_2a3',
        level: 'tieuhoc',
        textbook: 'kntt',
        schoolName: 'Trường Tiểu học Kim Đồng',
        className: 'Lớp 2A3',
        teacherName: 'Cô Nguyễn Thu Hương',
        bankCode: 'MB',
        bankAccount: '0987654321',
        bankOwner: 'NGUYEN THU HUONG',
        baseTuition: 1200000,
        mealPerDay: 35000,
        mealDays: 22,
        sessionRate: 120000,
        totalSessions: 8,
        attendance: { '2026-12': { s2: ['09'], s3: ['05', '11'] } },
        students: [
          { id: 's1', name: 'Nguyễn Minh Khôi', dob: '12/05/2019', gender: 'Nam', parentZalo: 'Mẹ Minh Khôi', privateNote: 'Nhanh nhẹn, tổ trưởng tổ 1', levelCode: 'T', math: '10', viet: '9', comment: TT27_OPENERS.T[0], absentDays: 0, hasBoarding: true, feeAdjust: 0, feeAdjustNote: '', weightKg: '24.5', heightCm: '124' },
          { id: 's2', name: 'Trần Bảo Ngọc', dob: '24/08/2019', gender: 'Nữ', parentZalo: 'Chị Lan (Mẹ Ngọc)', privateNote: 'Chữ rất đẹp', levelCode: 'T', math: '9', viet: '10', comment: TT27_OPENERS.T[1], absentDays: 1, hasBoarding: true, feeAdjust: 0, feeAdjustNote: '', weightKg: '23.0', heightCm: '122' },
          { id: 's3', name: 'Lê Hoàng Bách', dob: '03/11/2019', gender: 'Nam', parentZalo: 'Anh Tuấn (Bố Bách)', privateNote: 'Lưu ý riêng: cần nhắc ngồi thẳng lưng', levelCode: 'H', math: '8', viet: '8', comment: TT27_OPENERS.H[3], absentDays: 2, hasBoarding: true, feeAdjust: 0, feeAdjustNote: '', weightKg: '25.2', heightCm: '123' },
          { id: 's4', name: 'Phạm Hà My', dob: '19/02/2019', gender: 'Nữ', parentZalo: 'Mẹ Bắp (Hà My)', privateNote: 'Lễ phép, ngoan', levelCode: 'T', math: '9', viet: '9', comment: TT27_OPENERS.T[2], absentDays: 0, hasBoarding: true, feeAdjust: 0, feeAdjustNote: '', weightKg: '22.8', heightCm: '121' },
          { id: 's5', name: 'Vũ Gia Hưng', dob: '07/09/2019', gender: 'Nam', parentZalo: 'Mẹ Gia Hưng', privateNote: 'Hòa đồng với bạn', levelCode: 'H', math: '8', viet: '7', comment: TT27_OPENERS.H[0], absentDays: 0, hasBoarding: true, feeAdjust: 0, feeAdjustNote: '', weightKg: '26.8', heightCm: '125' },
        ],
      },
    ],
  };
}

export function classifyChildBmi(weightKg, heightCm, dob = '', gender = '') {
  return classifyChildGrowth({ weightKg, heightCm, dob, gender });
}
