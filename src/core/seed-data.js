// Grounded Vietnamese Homeroom Defaults v7.5.0 (36-Student Grade-2 Sample Seed, Red-Scarf Kawaii Chibi Presets & Isolated Extra-Class)
import { createSampleGrade2Class, SAMPLE_CUBBY_AVATARS } from './seed-data-grade2.js';
import { VIET_BANKS } from './viet-banks.js';
import { classifyChildGrowth } from './who-growth.js';

export { VIET_BANKS };
export const CUBBY_AVATARS = SAMPLE_CUBBY_AVATARS;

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
      wishText: 'Các con cố gắng hoàn thành đầy đủ nhé!',
      lines: [
        'Hoàn thành VBT Toán ( Bài 30, tiết 1 + 2 )',
        'Hoàn thành VBT Tiếng Việt ( hết bài 4, trang 85 )',
        'Hoàn thành vở Tập viết ( tuần 15 )',
        'Hoàn thành phiếu bài tập tăng cường môn Tiếng Việt',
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

export function createInitialSeedState(now = new Date()) {
  return {
    schemaVersion: 5,
    activeClassId: 'cls_2a3',
    deletedClasses: [],
    classes: [createSampleGrade2Class(now, pickNonDuplicateComment)],
    activeExtraId: 'ext_math1',
    extraClasses: [createDefaultExtraClass()],
  };
}

export function classifyChildBmi(weightKg, heightCm, dob = '', gender = '') {
  return classifyChildGrowth({ weightKg, heightCm, dob, gender });
}
