// Grounded Vietnamese Homeroom Defaults v4.0 (Kawaii Chibi Presets, Preschool Cubby Symbols & Isolated Extra-Class)
import { VIET_BANKS } from './viet-banks.js';
import { classifyChildGrowth } from './who-growth.js';

export { VIET_BANKS };

export const CUBBY_AVATARS = ['🐰', '🐻', '🍓', '🚗', '🌻', '🐱', '🐬', '🍎', '🦊', '🐼', '🌈', '🚀', '🐥', '🍉', '🦋', '⚽'];

export function formatVnFullDate(raw = new Date()) {
  const d = typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T00:00:00`) : new Date(raw);
  const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  return `${days[d.getDay()]}, ngày ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export const DAILY_PRESETS = {
  tieuhoc: [
    {
      id: 'dando_ngay',
      label: 'Dặn Dò Hằng Ngày',
      bg: '#fff0f6',
      fg: '#ee2a7b',
      icon: 'book',
      signBadge: 'Dặn dò',
      title: 'PHIẾU DẶN DÒ HẰNG NGÀY',
      subtitle: formatVnFullDate(),
      wishText: 'Chúc các con học tốt!',
      lines: [
        'Hoàn thành VBT Toán ( Bài 28 )',
        'Luyện đọc lại bài “ Mẹ ” và học thuộc 6 dòng thơ cuối.',
        'Hoàn thành phiếu bài tập Tiếng Việt.',
        'Hoàn thành đề ôn tập Toán (Đề 1).',
      ],
    },
    {
      id: 'hk1',
      label: 'Lịch Ôn Thi HK',
      bg: '#ebf3ff',
      fg: '#0068ff',
      icon: 'megaphone',
      signBadge: 'Ôn thi',
      title: 'PHIẾU DẶN DÒ ÔN TẬP CUỐI HỌC KỲ',
      subtitle: formatVnFullDate(),
      wishText: 'Chúc các con bình tĩnh, tự tin đạt điểm cao!',
      lines: [
        'Ôn lại phép cộng trừ có nhớ Toán (Phạm vi 100) và giải toán có lời văn.',
        'Luyện đọc trôi chảy 5 bài ôn tập Tiếng Việt và rèn viết chính tả.',
        'Lịch kiểm tra: Sáng Thứ Năm thi Toán — Sáng Thứ Sáu thi Tiếng Việt.',
        'Chuẩn bị đủ bút mực, bút chì, thước kẻ và đến lớp trước (7h15).',
      ],
    },
    {
      id: 'saotuan',
      label: 'Bảng Vàng Sao Tuần',
      bg: '#fffbeb',
      fg: '#d97706',
      icon: 'star',
      signBadge: 'Khen ngợi',
      title: 'BẢNG VÀNG TUYÊN DƯƠNG SAO TUẦN',
      subtitle: 'TỔNG KẾT SINH HOẠT LỚP THỨ SÁU',
      wishText: 'Cô rất tự hào về các con!',
      lines: [
        'Tuyên dương các tổ giữ nề nếp xếp hàng, vệ sinh lớp và hăng hái phát biểu.',
        'Khen ngợi các con có tiến bộ vượt bậc về chữ viết Tiếng Việt sạch đẹp.',
        'Thứ Hai đầu tuần các con mặc đồng phục gọn gàng và đeo khăn quàng đầy đủ.',
      ],
    },
    {
      id: 'hopph',
      label: 'Mời Họp Phụ Huynh',
      bg: '#f3e8ff',
      fg: '#7c3aed',
      icon: 'users',
      signBadge: 'Mời họp',
      title: 'TRÂN TRỌNG KÍNH MỜI HỌP PHỤ HUYNH',
      subtitle: 'THÔNG BÁO CỦA GIÁO VIÊN CHỦ NHIỆM',
      wishText: 'Trân trọng cảm ơn Quý Phụ huynh!',
      lines: [
        'Thời gian họp: (08h00 Sáng Chủ Nhật) tuần này tại phòng học của lớp.',
        'Nội dung: Sơ kết rèn luyện – học tập và trao phiếu nhận xét riêng từng con.',
        'Kính mong Quý Phụ huynh sắp xếp tham dự đúng giờ để đồng hành cùng các con.',
      ],
    },
  ],
  mamnon: [
    {
      id: 'thucdon',
      label: 'Nhật Ký Cuối Ngày',
      bg: '#ecfdf5',
      fg: '#059669',
      icon: 'megaphone',
      signBadge: 'Bé ngoan',
      title: 'NHẬT KÝ DINH DƯỠNG & SINH HOẠT',
      subtitle: formatVnFullDate(),
      wishText: 'Chúc các bé yêu buổi tối ấm áp bên Ba Mẹ!',
      lines: [
        'Bữa trưa hôm nay: Cơm mềm, cá hồi sốt cà chua, canh bí đỏ nấu tôm.',
        'Bữa xế chiều: Cháo gà hạt sen và 180ml sữa tươi ấm.',
        'Hoạt động góc: Các con múa hát vui vẻ và ngủ trưa rất sâu giấc.',
        'Nhắn Ba Mẹ: Sáng mai trời se lạnh, Ba Mẹ mặc áo giữ nhiệt cho con nhé!',
      ],
    },
    {
      id: 'danthuoc',
      label: 'Nhắc Gửi Thuốc',
      bg: '#fef2f2',
      fg: '#dc2626',
      icon: 'sparkles',
      signBadge: 'Dặn thuốc',
      title: 'HƯỚNG DẪN GỬI THUỐC AN TOÀN TẠI LỚP',
      subtitle: 'CHĂM SÓC SỨC KHỎE MẦM NON',
      wishText: 'Chúc các con luôn khỏe mạnh, hay ăn chóng lớn!',
      lines: [
        'Ba Mẹ vui lòng dán tên bé lên từng lọ thuốc kèm liều uống sau ăn rõ ràng.',
        'Trao tận tay cô đón trẻ buổi sáng (không để thuốc trong ba lô của bé).',
        'Cô sẽ chụp thẻ xác nhận báo Zalo ngay sau khi cho bé uống thuốc đúng giờ.',
      ],
    },
    {
      id: 'dodung',
      label: 'Hành Trang Ba Lô',
      bg: '#ebf3ff',
      fg: '#0068ff',
      icon: 'star',
      signBadge: 'Dặn dò',
      title: 'CHUẨN BỊ BA LÔ ĐẦU TUẦN CHO BÉ',
      subtitle: 'THƯƠNG GỬI BA MẸ CÁC BÉ',
      wishText: 'Mỗi ngày đến trường là một ngày vui!',
      lines: [
        'Chuẩn bị trong ba lô (02 bộ quần áo) thay dự phòng và 01 khăn mặt thêu tên.',
        'Kiểm tra cắt móng tay gọn gàng cho bé để giữ an toàn khi vui chơi cùng bạn.',
        'Đón trẻ đúng giờ quy định để rèn nề nếp sinh hoạt đều đặn cho các con.',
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
    schemaVersion: 5,
    activeClassId: 'cls_2a3',
    deletedClasses: [],
    classes: [
      {
        id: 'cls_2a3',
        level: 'tieuhoc',
        grade: 2,
        isSampleSeed: true,
        textbook: 'kntt',
        schoolName: 'Trường Tiểu học Kim Đồng',
        className: 'Lớp 2A3',
        teacherName: 'Cô Nguyễn Thu Hương',
        teamScores: [12, 10, 11, 9],
        attendance: { '2026-12': { s2: ['09'], s3: ['05', '11'] } },
        students: [
          { id: 's1', moetId: '012019001581', parentPhone: '0912345678', name: 'Nguyễn Minh Khôi', nickname: 'Bi', avatar: '🚀', dob: '12/12/2019', gender: 'Nam', groupNo: 1, stars: 5, parentZalo: 'Mẹ Minh Khôi', privateNote: 'Nhanh nhẹn, tổ trưởng tổ 1', levelCode: 'T', math: '10', viet: '9', eng: '', competency: 'Tự chủ & Tự học tốt, tích cực hỗ trợ bạn', comment: TT27_OPENERS.T[0], absentDays: 0, weightKg: '24.5', heightCm: '124' },
          { id: 's2', moetId: '012019001582', parentPhone: '0987654321', name: 'Trần Bảo Ngọc', nickname: 'Bống', avatar: '🐰', dob: '24/12/2019', gender: 'Nữ', groupNo: 1, stars: 5, parentZalo: 'Chị Lan (Mẹ Ngọc)', privateNote: 'Chữ rất đẹp, thích đọc sách', levelCode: 'T', math: '9', viet: '10', eng: '', competency: 'Giao tiếp lễ phép, trình bày vở sạch đẹp', comment: TT27_OPENERS.T[1], absentDays: 1, weightKg: '23.0', heightCm: '122' },
          { id: 's3', moetId: '012019001583', parentPhone: '0904112233', name: 'Lê Hoàng Bách', nickname: 'Gấu', avatar: '🐻', dob: '03/11/2019', gender: 'Nam', groupNo: 2, stars: 3, parentZalo: 'Anh Tuấn (Bố Bách)', privateNote: 'Nhắc con ngồi thẳng lưng khi viết', levelCode: 'H', math: '8', viet: '8', eng: '', competency: 'Hòa đồng, chăm chỉ hoàn thành bài trên lớp', comment: TT27_OPENERS.H[3], absentDays: 2, weightKg: '25.2', heightCm: '123' },
          { id: 's4', moetId: '012019001584', parentPhone: '0978223344', name: 'Phạm Hà My', nickname: 'Bắp', avatar: '🍓', dob: '19/12/2019', gender: 'Nữ', groupNo: 3, stars: 4, parentZalo: 'Mẹ Bắp (Hà My)', privateNote: 'Lễ phép, múa hát giỏi', levelCode: 'T', math: '9', viet: '9', eng: '', competency: 'Tự tin hợp tác nhóm, giữ gìn sách vở cẩn thận', comment: TT27_OPENERS.T[2], absentDays: 0, weightKg: '22.8', heightCm: '121' },
          { id: 's5', moetId: '012019001585', parentPhone: '0936554433', name: 'Vũ Gia Hưng', nickname: 'Ken', avatar: '⚽', dob: '07/09/2019', gender: 'Nam', groupNo: 4, stars: 4, parentZalo: 'Mẹ Gia Hưng', privateNote: 'Hòa đồng với bạn, thích môn Toán', levelCode: 'H', math: '9', viet: '8', eng: '', competency: 'Chăm chú nghe giảng, thực hiện tốt nội quy lớp', comment: TT27_OPENERS.H[0], absentDays: 0, weightKg: '26.8', heightCm: '125' },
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
