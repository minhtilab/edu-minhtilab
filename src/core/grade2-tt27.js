// Grade-2 Circular 27 (Thông tư 27/2020/TT-BGDĐT), SGK Kết Nối Tri Thức & eNetViet / CSDL Hà Nội Compatibility Core
import { normNfc } from './safe-dom.js';

// Grade 2 has ONLY 2 subjects with mandatory periodic integer test scores (1..10): Tiếng Việt & Toán
export const GRADE2_SCORE_SUBJECTS = [
  { key: 'viet', label: 'Tiếng Việt', tierKey: 'vietTier', csdlNames: ['tiếng việt', 'môn tiếng việt', 'tv'] },
  { key: 'math', label: 'Toán', tierKey: 'mathTier', csdlNames: ['toán', 'môn toán'] },
];

// Grade 2 comment-only subjects (T = Hoàn thành tốt, H = Hoàn thành, C = Chưa hoàn thành) — 0% Lớp 3–5 subjects
export const GRADE2_THC_SUBJECTS = [
  ['tnxh', 'Tự nhiên và Xã hội'],
  ['daoduc', 'Đạo đức'],
  ['hdtn', 'Hoạt động trải nghiệm'],
  ['gdtc', 'Giáo dục thể chất'],
  ['amnhac', 'Âm nhạc'],
  ['mithuat', 'Mĩ thuật'],
  ['engTier', 'Ngoại ngữ 1 (Tự chọn)'],
];

export const GRADE2_QUALITIES = [
  ['yeunuoc', 'Yêu nước'],
  ['nhanai', 'Nhân ái'],
  ['chamchi', 'Chăm chỉ'],
  ['trungthuc', 'Trung thực'],
  ['trachnhiem', 'Trách nhiệm'],
];

export const GRADE2_COMPETENCIES = [
  ['tuchu', 'Tự chủ và tự học'],
  ['giaotiep', 'Giao tiếp và hợp tác'],
  ['gqvd', 'Giải quyết vấn đề & sáng tạo'],
  ['ngonngu', 'Ngôn ngữ'],
  ['tinhtoan', 'Tính toán'],
  ['khoahoc', 'Tìm hiểu tự nhiên & xã hội'],
  ['thammi', 'Thẩm mĩ'],
  ['thechat', 'Thể chất'],
];

export const GRADE2_KNTT_WEEKLY_TEMPLATES = [
  {
    id: 'kntt_hk1_de',
    label: 'Ôn thi Cuối HK1 (Lớp 2 KNTT)',
    signBadge: 'Ôn tập HK1',
    lines: [
      'Toán: Ôn cộng, trừ có nhớ trong phạm vi 100 và hoàn thành (Đề ôn số 2).',
      'Tiếng Việt: Đọc diễn cảm bài “ Cánh cửa nhớ bà ” và luyện viết đoạn văn 3–4 câu kể về người thân.',
      'Chuẩn bị đủ bút mực, bút chì, thước kẻ ngay ngắn cho buổi kiểm tra định kỳ.',
    ],
  },
  {
    id: 'kntt_w15',
    label: 'Dặn dò Chủ đề Mái ấm gia đình',
    signBadge: 'Dặn dò',
    lines: [
      'Hoàn thành VBT Toán ( Bài 28 ) — Luyện tập chung phép trừ có nhớ.',
      'Luyện đọc lại bài “ Mẹ ” và học thuộc 6 dòng thơ cuối.',
      'Hoàn thành phiếu bài tập Tiếng Việt (Từ chỉ đặc điểm & câu kiểu Ai thế nào?).',
    ],
  },
];

export function normalizeVnPhone(raw = '') {
  const digits = String(raw ?? '').replace(/[^\d+]/g, '');
  if (!digits) return '';
  if (digits.startsWith('+84') && digits.length >= 11) return `0${digits.slice(3)}`;
  if (digits.startsWith('84') && digits.length === 11) return `0${digits.slice(2)}`;
  if (/^[35789]\d{8}$/.test(digits)) return `0${digits}`;
  return digits.length >= 9 && digits.length <= 11 ? digits : '';
}

export function normalizeExcelDob(raw = '') {
  const s = String(raw ?? '').trim().slice(0, 24);
  if (!s) return '';
  if (/^\d{5}$/.test(s)) {
    const serial = Number(s);
    if (serial >= 25569 && serial <= 55000) {
      const utcMs = Date.UTC(1899, 11, 30) + serial * 86400000;
      const d = new Date(utcMs);
      return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
    }
  }
  const iso = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (iso) return `${iso[3].padStart(2, '0')}/${iso[2].padStart(2, '0')}/${iso[1]}`;
  const dmy = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmy) return `${dmy[1].padStart(2, '0')}/${dmy[2].padStart(2, '0')}/${dmy[3]}`;
  return s;
}

export function validateGrade2Score(raw = '', grade = 2) {
  const s = String(raw ?? '').trim().replace(',', '.');
  if (!s) return { clean: '', warn: '' };
  const num = Number(s);
  if (!Number.isFinite(num) || num < 1 || num > 10) {
    return { clean: s, warn: 'Điểm KTĐK phải từ 1 đến 10', rounded: num > 10 ? '10' : '1' };
  }
  if (Number(grade) <= 5 && !Number.isInteger(num)) {
    return {
      clean: s,
      warn: 'CSDL/Thông tư 27 chỉ nhận điểm nguyên (không thập phân)',
      rounded: String(Math.min(10, Math.max(1, Math.round(num)))),
    };
  }
  return { clean: String(Math.round(num)), warn: '' };
}

export function formatEnetVietNoticeText({ schoolName = '', className = '', teacherName = '', title = '', ribbonDate = '', lines = [], wishText = '' }) {
  const header = `[${className} - ${schoolName}] ${title || 'THÔNG BÁO DẶN DÒ'}`;
  const dateLine = ribbonDate ? `Thời gian: ${ribbonDate}` : '';
  const body = lines.map((ln, idx) => `${idx + 1}. ${String(ln).replace(/\*([^*]+)\*/g, '$1').trim()}`).join('\n');
  const foot = `${wishText ? `${wishText}\n` : ''}Trân trọng, ${teacherName}.`;
  return [header, dateLine, '', 'Kính gửi Quý Phụ huynh nội dung học tập và rèn luyện của các con:', body, '', foot]
    .filter((x, i, a) => x !== '' || a[i - 1] !== '')
    .join('\n');
}

export function sanitizeStudentV5Fields(s = {}) {
  const thcIn = s.subjectsTHC && typeof s.subjectsTHC === 'object' ? s.subjectsTHC : {};
  const subjectsTHC = {};
  for (const [k] of GRADE2_THC_SUBJECTS) {
    const val = Object.hasOwn(thcIn, k) ? thcIn[k] : undefined;
    subjectsTHC[k] = ['T', 'H', 'C'].includes(val) ? val : 'T';
  }
  for (const k of ['vietTier', 'mathTier']) {
    const val = Object.hasOwn(thcIn, k) ? thcIn[k] : undefined;
    subjectsTHC[k] = ['T', 'H', 'C'].includes(val) ? val : (['T', 'H', 'C'].includes(s.levelCode) ? s.levelCode : 'T');
  }
  return {
    moetId: normNfc(s.moetId || '').slice(0, 32),
    parentPhone: normalizeVnPhone(s.parentPhone || ''),
    subjectsTHC,
  };
}

// Realistic 1-Tap Demo TSV matching Hanoi CSDL / eNetViet export (with Serial Date, missing-0 phone & decimal score 8.5)
export const CSDL_GRADE2_DEMO_TSV = [
  'UBND QUẬN NAM TỪ LIÊM\t\t\t\t\t\t\t\t',
  'TRƯỜNG TIỂU HỌC — DANH SÁCH & ĐÁNH GIÁ ĐỊNH KỲ LỚP 2 (MẪU THỬ CSDL / ENETVIET)\t\t\t\t\t\t\t\t',
  'STT\tMã định danh Bộ GD&ĐT\tHọ đệm\tTên\tNgày sinh\tGiới tính\tSĐT nhận tin eNetViet\tĐiểm Tiếng Việt\tĐiểm Toán\tMức đạt được',
  '1\t012019001581\tNguyễn Minh\tKhôi\t12/12/2019\tNam\t912345678\t9\t10\tT',
  '2\t012019001582\tTrần Bảo\tNgọc\t43823\tNữ\t0987654321\t10\t9\tT',
  '3\t012019001583\tLê Hoàng\tBách\t03/11/2019\tNam\t904112233\t8\t8.5\tH',
  '4\t012019001584\tPhạm Hà\tMy\t19/12/2019\tNữ\t0978223344\t9\t9\tT',
  '5\t012019001585\tVũ Gia\tHưng\t07/09/2019\tNam\t0936554433\t8\t9\tH',
  '6\t012019001586\tĐỗ Ngọc\tTrâm\t15/05/2019\tNữ\t915889900\t10\t10\tT',
  'Tổng số: 06 học sinh\t\t\t\t\t\tNgười lập biểu ký tên\t\t\t',
].join('\n');
