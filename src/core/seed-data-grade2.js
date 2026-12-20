// Compact 36-Student Grade-2 Sample Classroom Generator v7.5.0 (4 Groups x 9 Kids, Red-Scarf & Checklist Defaults, WHO & TT27)
import { composeDistinctClassComments } from './comment-composer.js';
import { sanitizeStudentV5Fields } from './grade2-tt27.js';

export const SAMPLE_CUBBY_AVATARS = ['🐰', '🐻', '🍓', '🚗', '🌻', '🐱', '🐬', '🍎', '🦊', '🐼', '🌈', '🚀', '🐥', '🍉', '🦋', '⚽'];

const COMP_POOL = [
  'Tự chủ & Tự học tốt, tích cực hỗ trợ bạn',
  'Giao tiếp lễ phép, trình bày vở sạch đẹp',
  'Hòa đồng, chăm chỉ hoàn thành bài trên lớp',
  'Tự tin hợp tác nhóm, giữ gìn sách vở cẩn thận',
  'Chăm chú nghe giảng, thực hiện tốt nội quy lớp',
  'Tính toán cẩn thận, hăng hái giơ tay phát biểu',
];

const FIRST5_NOTES = [
  'Nhanh nhẹn, tổ trưởng tổ 1',
  'Chữ rất đẹp, thích đọc sách',
  'Nhắc con ngồi thẳng lưng khi viết',
  'Lễ phép, múa hát giỏi',
  'Hòa đồng với bạn, thích môn Toán',
];

const SAMPLE_PRAISE_TAGS = ['Phát biểu giỏi', 'Chữ sạch đẹp', 'Giúp đỡ bạn', 'Giữ trật tự', 'Làm bài nhanh', 'Lễ phép ngoan'];

// [name, nick, dob(2019, 3 per month 01..12), gender(4-5 Nam / 4-5 Nữ per Tổ), groupNo(9 each 1..4), stars, tier, math, viet, wKg, hCm, phone, zalo]
const RAW_36 = [
  ['Nguyễn Minh Khôi', 'Bi', '12/12/2019', 'Nam', 1, 5, 'T', '10', '9', '24.5', '124', '0912345678', 'Mẹ Minh Khôi'],
  ['Trần Bảo Ngọc', 'Bống', '24/12/2019', 'Nữ', 1, 5, 'T', '9', '10', '23.0', '122', '0987654321', 'Chị Lan (Mẹ Ngọc)'],
  ['Lê Hoàng Bách', 'Gấu', '03/11/2019', 'Nam', 2, 3, 'H', '8', '8', '25.2', '123', '0904112233', 'Anh Tuấn (Bố Bách)'],
  ['Phạm Hà My', 'Bắp', '19/12/2019', 'Nữ', 3, 4, 'T', '9', '9', '22.8', '121', '0978223344', 'Mẹ Bắp (Hà My)'],
  ['Vũ Gia Hưng', 'Ken', '07/09/2019', 'Nam', 4, 4, 'H', '9', '8', '26.8', '125', '0936554433', 'Mẹ Gia Hưng'],
  ['Hoàng Diệp Anh', 'Na', '08/01/2019', 'Nữ', 1, 6, 'T', '10', '10', '22.6', '121', '0913456101', 'Mẹ Diệp Anh'],
  ['Đặng Tuấn Minh', 'Bo', '19/01/2019', 'Nam', 2, 4, 'T', '9', '9', '24.2', '123', '0982345102', 'Bố Tuấn Minh'],
  ['Bùi Ngọc Hân', 'Sóc', '27/01/2019', 'Nữ', 3, 5, 'T', '9', '10', '22.4', '120', '0903456103', 'Mẹ Ngọc Hân'],
  ['Đỗ Đức Anh', 'Tít', '05/02/2019', 'Nam', 4, 3, 'H', '8', '8', '25.0', '124', '0974567104', 'Bố Đức Anh'],
  ['Dương Quang Hải', 'Tôm', '23/02/2019', 'Nam', 1, 4, 'T', '9', '9', '24.8', '124', '0986789106', 'Anh Sơn (Bố Hải)'],
  ['Ngô Phương Linh', 'Miu', '14/02/2019', 'Nữ', 2, 6, 'T', '10', '9', '23.1', '122', '0915678105', 'Mẹ Phương Linh'],
  ['Phan Nhật Nam', 'Bin', '16/03/2019', 'Nam', 3, 4, 'H', '8', '9', '25.4', '125', '0938912108', 'Bố Nhật Nam'],
  ['Lý Thanh Trúc', 'Chíp', '06/03/2019', 'Nữ', 4, 5, 'T', '9', '10', '22.2', '120', '0907891107', 'Mẹ Thanh Trúc'],
  ['Trịnh Khánh Vy', 'Bơ', '28/03/2019', 'Nữ', 1, 7, 'T', '10', '10', '23.4', '123', '0919123109', 'Chị Hà (Mẹ Vy)'],
  ['Đinh Hải Đăng', 'Coca', '04/04/2019', 'Nam', 2, 5, 'T', '10', '9', '24.6', '124', '0981234110', 'Mẹ Hải Đăng'],
  ['Mai Bảo Châu', 'Kem', '15/04/2019', 'Nữ', 3, 4, 'T', '9', '9', '22.9', '121', '0902345111', 'Mẹ Bảo Châu'],
  ['Lương Gia Bảo', 'Ben', '26/04/2019', 'Nam', 4, 3, 'H', '8', '8', '26.1', '125', '0973456112', 'Bố Gia Bảo'],
  ['Tạ Minh Quân', 'Leo', '18/05/2019', 'Nam', 1, 6, 'T', '10', '9', '24.9', '124', '0985678114', 'Bố Minh Quân'],
  ['Võ Thảo Nhi', 'Dâu', '09/05/2019', 'Nữ', 2, 5, 'T', '9', '10', '22.5', '121', '0914567113', 'Mẹ Thảo Nhi'],
  ['Chu Tuấn Kiệt', 'Sâu', '07/06/2019', 'Nam', 3, 5, 'T', '10', '9', '25.1', '124', '0937891116', 'Bố Tuấn Kiệt'],
  ['Hồ Ánh Dương', 'Nắng', '29/05/2019', 'Nữ', 4, 4, 'H', '8', '9', '23.2', '122', '0906789115', 'Mẹ Ánh Dương'],
  ['Đoàn Minh Châu', 'Xuka', '17/06/2019', 'Nữ', 1, 6, 'T', '9', '10', '22.7', '121', '0918912117', 'Mẹ Minh Châu'],
  ['Nguyễn Phúc Thịnh', 'Bốp', '25/06/2019', 'Nam', 2, 3, 'H', '8', '8', '25.8', '125', '0989123118', 'Bố Phúc Thịnh'],
  ['Trần Quỳnh Chi', 'Mây', '03/07/2019', 'Nữ', 3, 5, 'T', '10', '10', '23.0', '122', '0901234119', 'Mẹ Quỳnh Chi'],
  ['Lê Anh Dũng', 'Tin', '14/07/2019', 'Nam', 4, 4, 'T', '9', '9', '24.4', '123', '0972345120', 'Bố Anh Dũng'],
  ['Vũ Hoàng Nam', 'Mon', '08/08/2019', 'Nam', 1, 4, 'H', '9', '8', '25.3', '124', '0984567122', 'Bố Hoàng Nam'],
  ['Phạm Tuệ Nhi', 'Cốm', '26/07/2019', 'Nữ', 2, 5, 'T', '9', '10', '22.3', '120', '0913456121', 'Mẹ Tuệ Nhi'],
  ['Đặng Khôi Nguyên', 'Khoai', '28/08/2019', 'Nam', 3, 5, 'T', '10', '9', '24.7', '124', '0936789124', 'Bố Khôi Nguyên'],
  ['Hoàng Bảo Hân', 'Sữa', '19/08/2019', 'Nữ', 4, 6, 'T', '10', '10', '23.3', '122', '0905678123', 'Mẹ Bảo Hân'],
  ['Bùi Yến Nhi', 'Thỏ', '15/09/2019', 'Nữ', 1, 4, 'T', '9', '9', '22.6', '121', '0917891125', 'Mẹ Yến Nhi'],
  ['Đỗ Mạnh Hùng', 'Beo', '24/09/2019', 'Nam', 2, 3, 'H', '8', '8', '26.2', '126', '0988912126', 'Bố Mạnh Hùng'],
  ['Dương Bảo Long', 'Rồng', '16/10/2019', 'Nam', 3, 6, 'T', '10', '9', '25.0', '124', '0971234128', 'Bố Bảo Long'],
  ['Ngô Thiên Ân', 'Bông', '05/10/2019', 'Nữ', 4, 5, 'T', '9', '10', '22.8', '121', '0909123127', 'Mẹ Thiên Ân'],
  ['Lý Minh Thư', 'Nhím', '27/10/2019', 'Nữ', 3, 5, 'T', '10', '10', '23.1', '122', '0912345129', 'Mẹ Minh Thư'],
  ['Phan Quốc Việt', 'Vịt', '14/11/2019', 'Nam', 4, 4, 'H', '9', '8', '24.8', '123', '0983456130', 'Bố Quốc Việt'],
  ['Trịnh Lan Hương', 'Mít', '25/11/2019', 'Nữ', 2, 5, 'T', '9', '10', '22.9', '122', '0904567131', 'Mẹ Lan Hương'],
];
// Illustrative-only sample phones: Zalo dispatch must never open a real chat for these (stranger-PII guard)
export const SAMPLE_DEMO_PHONES = new Set(RAW_36.map((r) => r[11]));

export function createSampleGrade2Class(now = new Date(), openerFn = null) {
  const curYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const todayNum = now.getDate(), todayDay = String(todayNum).padStart(2, '0');
  const distinctComments = composeDistinctClassComments(RAW_36.map((r) => ({ levelCode: r[6] })), 'tieuhoc', 0);

  const attendance = Object.create(null);
  const buildMonthAtt = (capToToday, includeToday) => {
    const m = Object.create(null);
    const keep = (arr) => (capToToday ? arr.filter((d) => Number(d) <= todayNum) : arr);
    const s2d = keep(['09']), s3d = keep(['05', '11']), s17d = keep(['06']);
    if (s2d.length) m.s2 = s2d;
    if (s3d.length) m.s3 = s3d;
    if (s17d.length) m.s17 = s17d;
    if (includeToday) { m.s12 = [todayDay]; m.s23 = [todayDay]; }
    return m;
  };
  attendance['2026-12'] = buildMonthAtt(curYm === '2026-12', curYm === '2026-12');
  if (curYm !== '2026-12') attendance[curYm] = buildMonthAtt(true, true);

  const tagLen = SAMPLE_PRAISE_TAGS.length;
  const students = RAW_36.map((r, idx) => {
    const id = `s${idx + 1}`, tier = r[6];
    const moetId = idx < 5 ? `01201900158${idx + 1}` : `01201900${1586 + idx}`;
    const comment = idx < 5 && openerFn ? openerFn(tier, idx === 2 ? 3 : idx === 4 ? 0 : idx > 2 ? 2 : idx) : distinctComments[idx];
    const subjectsTHC = { mathTier: Number(r[7]) >= 9 ? 'T' : 'H', vietTier: Number(r[8]) >= 9 ? 'T' : 'H' };
    return {
      id,
      isSample: true,
      name: r[0],
      nickname: r[1].trim(),
      avatar: idx === 0 ? '🚀' : idx === 1 ? '🐰' : idx === 2 ? '🐻' : idx === 3 ? '🍓' : idx === 4 ? '⚽' : SAMPLE_CUBBY_AVATARS[idx % SAMPLE_CUBBY_AVATARS.length],
      dob: r[2],
      gender: r[3],
      groupNo: r[4],
      stars: r[5],
      starReasons: idx < 6 ? [SAMPLE_PRAISE_TAGS[idx % tagLen], SAMPLE_PRAISE_TAGS[(idx + 1) % tagLen]] : [SAMPLE_PRAISE_TAGS[idx % tagLen]],
      parentZalo: r[12],
      privateNote: FIRST5_NOTES[idx] || '',
      levelCode: tier,
      math: r[7],
      viet: r[8],
      eng: '',
      competency: COMP_POOL[idx % COMP_POOL.length],
      comment,
      prevComment: '',
      absentDays: (attendance[curYm]?.[id] || []).length,
      mnEat: 'Ăn hết suất, ngon miệng',
      mnSleep: 'Ngủ trưa sâu giấc, đúng giờ',
      mnHygiene: 'Vệ sinh ngoan, vui vẻ',
      mnStar: true,
      medName: '',
      medDose: '',
      medTime: '10h30 (Sau ăn)',
      medFollowUp: 'Bé uống thuốc ngoan, không nôn trớ, theo dõi sau uống ổn định',
      medNote: 'Cô đã cho con uống đúng liều phụ huynh gửi, chiều bố mẹ theo dõi thêm giúp cô nhé!',
      weightKg: r[9],
      heightCm: r[10],
      ...sanitizeStudentV5Fields({ moetId, parentPhone: r[11], levelCode: tier, subjectsTHC }),
    };
  });

  return {
    id: 'cls_2a3',
    level: 'tieuhoc',
    grade: 2,
    isSampleSeed: true,
    textbook: 'kntt',
    chibiTheme: 'red_scarf',
    weekendTheme: 'teacher_checklist',
    schoolName: 'Trường Tiểu học Kim Đồng',
    className: 'Lớp 2A3',
    teacherName: 'Cô Nguyễn Thu Hương',
    measuredStandingUnder24m: false,
    commentSeed: 0,
    calledIds: [],
    separatePairs: [],
    teamScores: [12, 10, 11, 9],
    quizCustomRaw: '',
    tvDirections: '',
    timetableData: null,
    activeYm: curYm,
    attendance,
    absentOverrides: Object.create(null),
    students,
  };
}
