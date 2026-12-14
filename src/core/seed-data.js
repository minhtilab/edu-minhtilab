// Grounded Vietnamese Homeroom Defaults (0% Tuition in Main School Classes) + Isolated Extra-Class Seed
import { VIET_BANKS } from './viet-banks.js';
import { classifyChildGrowth } from './who-growth.js';

export { VIET_BANKS };

export const DAILY_PRESETS = {
  tieuhoc: [
    {
      id: 'hk1',
      label: 'Lịch Ôn Thi HK',
      bg: '#ebf3ff',
      fg: '#0068ff',
      icon: 'megaphone',
      title: 'PHIẾU DẶN DÒ ÔN TẬP CUỐI HỌC KỲ',
      subtitle: 'TUẦN ÔN TẬP • GỬI QUÝ PHỤ HUYNH',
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
      icon: 'book',
      title: 'PHIẾU DẶN DÒ CUỐI TUẦN',
      subtitle: 'THỨ SÁU • RÈN NỀ NẾP TỰ HỌC',
      lines: [
        'Hoàn thành phiếu tự ôn tập cuối tuần cô đã phát trong bìa hồ sơ.',
        'Đọc 1 câu chuyện thiếu nhi yêu thích cùng bố mẹ tối Thứ Bảy (15 phút).',
        'Thứ Hai đầu tuần mặc đồng phục chào cờ, đeo khăn quàng/phù hiệu đầy đủ.',
      ],
    },
    {
      id: 'saotuan',
      label: 'Tuyên Dương Sao Tuần',
      bg: '#fffbeb',
      fg: '#d97706',
      icon: 'star',
      title: 'BẢNG VÀNG TUYÊN DƯƠNG HOA ĐIỂM TỐT & SAO TUẦN',
      subtitle: 'KHEN NGỢI NỖ LỰC RÈN LUYỆN CỦA CÁC CON',
      lines: [
        'Tuyên dương các tổ thực hiện tốt nề nếp xếp hàng, giữ vệ sinh lớp và hăng hái phát biểu.',
        'Khen ngợi các con có tiến bộ vượt bậc về chữ viết sạch đẹp và giúp đỡ bạn cùng bàn.',
        'Cảm ơn Quý Phụ huynh đã luôn đồng hành nhắc nhở các con chuẩn bị bài chu đáo!',
      ],
    },
    {
      id: 'hopph',
      label: 'Mời Họp Phụ Huynh',
      bg: '#f3e8ff',
      fg: '#7c3aed',
      icon: 'users',
      title: 'TRÂN TRỌNG KÍNH MỜI HỌP PHỤ HUYNH',
      subtitle: 'THÔNG BÁO CỦA GIÁO VIÊN CHỦ NHIỆM',
      lines: [
        'Thời gian: 08h00 Sáng Chủ Nhật tuần này tại phòng học của lớp.',
        'Nội dung: Trao đổi tình hình rèn luyện – học tập và gửi phiếu nhận xét riêng từng em.',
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
        'Hoạt động góc: Các con tập múa hát, chơi ghép hình và ngủ trưa rất sâu giấc.',
        'Nhắn nhủ: Sáng mai trời se lạnh, bố mẹ mặc áo giữ nhiệt và mang thêm tất ấm cho con nhé!',
      ],
    },
    {
      id: 'danthuoc',
      label: 'Nhắc Gửi Thuốc Y Tế',
      bg: '#fef2f2',
      fg: '#dc2626',
      icon: 'sparkles',
      title: 'HƯỚNG DẪN GỬI THUỐC AN TOÀN CHO BÉ TẠI LỚP',
      subtitle: 'QUY TRÌNH CHĂM SÓC SỨC KHỎE MẦM NON',
      lines: [
        'Bố mẹ vui lòng dán tên bé lên từng lọ/gói thuốc kèm đơn hoặc liều uống rõ ràng.',
        'Trao tận tay cô đón trẻ buổi sáng và ký sổ nhận thuốc (không để thuốc trong ba lô của bé).',
        'Cô sẽ nhắn lại trên Zalo ngay sau khi cho bé uống đúng giờ quy định.',
      ],
    },
    {
      id: 'dodung',
      label: 'Đồ Dùng Đầu Tuần',
      bg: '#ebf3ff',
      fg: '#0068ff',
      icon: 'star',
      title: 'CHUẨN BỊ BA LÔ ĐẦU TUẦN CHO BÉ',
      subtitle: 'GỬI QUÝ PHỤ HUYNH LỚP MẦM NON',
      lines: [
        'Bố mẹ chuẩn bị giúp con 02 bộ quần áo thay dự phòng và 01 khăn mặt sạch đã thêu/ghi tên.',
        'Kiểm tra móng tay gọn gàng cho bé trước khi đến lớp để giữ an toàn khi vui chơi.',
        'Đón trẻ đúng giờ quy định để các con giữ nhịp sinh hoạt đều đặn.',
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

export function createDefaultExtraClass() {
  return {
    id: 'ext_math1',
    groupName: 'Nhóm Toán Bồi Dưỡng T3–T6',
    scheduleNote: 'Thứ 3 & Thứ 6 (17h30 – 19h00)',
    teacherName: 'Cô Nguyễn Thu Hương',
    sessionRate: 120000,
    totalSessions: 8,
    bankCode: 'MB',
    bankAccount: '',
    bankOwner: 'NGUYEN THU HUONG',
    students: [
      { id: 'ex1', name: 'Đặng Quốc Bảo', parentZalo: 'Mẹ Quốc Bảo', privateNote: 'Mục tiêu thi lớp chọn', attendedSessions: 8, testScore: '9.5', hwStatus: 'Làm đủ 100% BTVN', comment: 'Em nắm chắc chuyên đề nâng cao, trình bày lời giải gọn gàng và tính toán cẩn thận.', feeAdjust: 0, feeAdjustNote: '' },
      { id: 'ex2', name: 'Lương Mai Chi', parentZalo: 'Chị Hạnh (Mẹ Chi)', privateNote: 'Cần rèn thêm hình học', attendedSessions: 7, testScore: '8.5', hwStatus: 'Đủ BTVN (nghỉ phép 1 buổi)', comment: 'Em đi học đúng giờ, chủ động hỏi bài và có tiến bộ rõ ở phần giải toán có lời văn.', feeAdjust: 0, feeAdjustNote: '' },
      { id: 'ex3', name: 'Ngô Tuấn Kiệt', parentZalo: 'Anh Hải (Bố Kiệt)', privateNote: 'Hay quên đổi đơn vị đo', attendedSessions: 8, testScore: '8.0', hwStatus: 'Cần soát kỹ câu cuối', comment: 'Em hiểu bản chất công thức, về nhà rèn thêm bước kiểm tra đơn vị để đạt điểm tối đa nhé!', feeAdjust: 0, feeAdjustNote: '' },
    ],
  };
}

export function createInitialSeedState() {
  return {
    schemaVersion: 3,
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
        attendance: { '2026-12': { s2: ['09'], s3: ['05', '11'] } },
        students: [
          { id: 's1', name: 'Nguyễn Minh Khôi', dob: '12/05/2019', gender: 'Nam', groupNo: 1, stars: 5, parentZalo: 'Mẹ Minh Khôi', privateNote: 'Nhanh nhẹn, tổ trưởng tổ 1', levelCode: 'T', math: '10', viet: '9', eng: '10', competency: 'Tự chủ & Tự học tốt, tích cực hỗ trợ bạn', comment: TT27_OPENERS.T[0], absentDays: 0, weightKg: '24.5', heightCm: '124' },
          { id: 's2', name: 'Trần Bảo Ngọc', dob: '24/08/2019', gender: 'Nữ', groupNo: 1, stars: 5, parentZalo: 'Chị Lan (Mẹ Ngọc)', privateNote: 'Chữ rất đẹp, thích đọc sách', levelCode: 'T', math: '9', viet: '10', eng: '10', competency: 'Giao tiếp lễ phép, trình bày vở sạch đẹp', comment: TT27_OPENERS.T[1], absentDays: 1, weightKg: '23.0', heightCm: '122' },
          { id: 's3', name: 'Lê Hoàng Bách', dob: '03/11/2019', gender: 'Nam', groupNo: 2, stars: 3, parentZalo: 'Anh Tuấn (Bố Bách)', privateNote: 'Lưu ý riêng: nhắc con ngồi thẳng lưng khi viết', levelCode: 'H', math: '8', viet: '8', eng: '9', competency: 'Hòa đồng, chăm chỉ hoàn thành bài trên lớp', comment: TT27_OPENERS.H[3], absentDays: 2, weightKg: '25.2', heightCm: '123' },
          { id: 's4', name: 'Phạm Hà My', dob: '19/02/2019', gender: 'Nữ', groupNo: 3, stars: 4, parentZalo: 'Mẹ Bắp (Hà My)', privateNote: 'Lễ phép, múa hát giỏi', levelCode: 'T', math: '9', viet: '9', eng: '9', competency: 'Tự tin hợp tác nhóm, giữ gìn sách vở cẩn thận', comment: TT27_OPENERS.T[2], absentDays: 0, weightKg: '22.8', heightCm: '121' },
          { id: 's5', name: 'Vũ Gia Hưng', dob: '07/09/2019', gender: 'Nam', groupNo: 4, stars: 4, parentZalo: 'Mẹ Gia Hưng', privateNote: 'Hòa đồng với bạn, thích môn Toán', levelCode: 'H', math: '9', viet: '8', eng: '8', competency: 'Chăm chú nghe giảng, thực hiện tốt nội quy lớp', comment: TT27_OPENERS.H[0], absentDays: 0, weightKg: '26.8', heightCm: '125' },
        ],
      },
    ],
    activeExtraId: 'ext_math1',
    extraClasses: [createDefaultExtraClass()],
  };
}

export function classifyChildBmi(weightKg, heightCm, dob = '', gender = '') {
  return classifyChildGrowth({ weightKg, heightCm, dob, gender });
}
