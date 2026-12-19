// Kawaii Chibi Pedagogical Card Builders v7.4.0 (Weekly Star-Reasons Highlight, Work Photo Inset & TT27 Compliance — 0% Tuition/QR)
import { getClassYm, getEffectiveAbsentDays, getTodayIso } from '../../core/roster-db.js';
import { formatVnFullDate, pickNonDuplicateComment } from '../../core/seed-data.js';
import { stripAccentsAscii } from '../../core/vietqr-emv.js';
import { classifyChildGrowth } from '../../core/who-growth.js';

export const stripAccents = stripAccentsAscii;

export function formatWeeklyStarHighlight(student, includeStarReasons = true) {
  if (!includeStarReasons || !Array.isArray(student?.starReasons) || !student.starReasons.length) return '';
  return student.starReasons.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 4).join(' • ');
}

export function buildStudentCardSpec(
  cls,
  st,
  idx,
  { subMode = 'weekly', bwPrint = false, includeScores = true, includeStarReasons = true, photoInset = null } = {}
) {
  const ym = getClassYm(cls);
  const absCount = getEffectiveAbsentDays(cls, st, ym);
  const attText = absCount === 0 ? 'Đi học chuyên cần đầy đủ (0 buổi nghỉ)' : `Nghỉ phép ${absCount} buổi trong tháng ${ym.slice(5, 7)}`;
  const ribbonDate = `${formatVnFullDate(getTodayIso())} • ${cls.className}`;
  const nick = st.nickname ? ` (Bé ${st.nickname})` : '';
  const studentBanner = `Dành tặng: ${st.name}${nick} • Tổ ${st.groupNo || 1}`;
  const chibiTheme = cls.chibiTheme || 'pink_aodai';
  const starHighlight = formatWeeklyStarHighlight(st, includeStarReasons);
  const safePhoto = subMode !== 'medicine' && photoInset ? photoInset : null;

  if (cls.level === 'mamnon') {
    if (subMode === 'medicine') {
      return {
        chibiTheme, topHeader: `${cls.schoolName} • ${cls.className}`,
        subHeader: `PHIẾU XÁC NHẬN CHO BÉ UỐNG THUỐC TẠI LỚP • #${String(idx + 1).padStart(2, '0')}`,
        title: `XÁC NHẬN ĐÃ UỐNG THUỐC: ${st.name.toUpperCase()}`,
        signBadge: 'Uống thuốc', signFill: '#0284c7', ribbonDate,
        studentBanner: `Bé: ${st.name}${nick} • ${cls.className}`,
        teacherShort: cls.teacherName, wishText: 'Chúc con mau khỏe mạnh nhé!',
        lines: [
          `Thuốc phụ huynh gửi: *${st.medName || 'Siro ho thảo dược / Thuốc hạ sốt theo đơn'}*`,
          `Liều lượng & Giờ uống: *${st.medDose || '5ml sau ăn'}* lúc *${st.medTime || '10h30 (Sau ăn)'}*`,
          `Theo dõi sức khỏe sau uống: ${st.medFollowUp || 'Bé uống thuốc ngoan, không nôn trớ, theo dõi sau uống ổn định'}`,
          `Lời cô nhắn bố mẹ: ${st.medNote || 'Cô đã cho con uống đúng liều phụ huynh gửi, chiều bố mẹ theo dõi thêm giúp cô nhé!'}`,
        ],
        footerSign: `Cô giáo trực tiếp cho uống: ${cls.teacherName}`,
        accentColor: '#0284c7', bwPrint,
      };
    }

    if (subMode === 'periodic') {
      const who = classifyChildGrowth({
        weightKg: st.weightKg, heightCm: st.heightCm, dob: st.dob, gender: st.gender,
        measuredStandingUnder24m: Boolean(cls.measuredStandingUnder24m),
      });
      const whoLine = who.bmi
        ? `Thể chất chuẩn WHO: Nặng *${st.weightKg}kg* • Cao *${st.heightCm}cm* (BMI ${who.bmi} — ${who.label})`
        : 'Thể chất chuẩn WHO: Đang cập nhật đợt cân đo định kỳ của lớp';
      return {
        chibiTheme, topHeader: `${cls.schoolName} • ${cls.className}`,
        subHeader: `PHIẾU ĐÁNH GIÁ PHÁT TRIỂN THÁNG ${ym.slice(5, 7)}/${ym.slice(0, 4)} • #${String(idx + 1).padStart(2, '0')}`,
        title: `SỔ BÉ NGOAN & THỂ CHẤT: ${st.name.toUpperCase()}`,
        signBadge: 'Sổ Bé Ngoan', signFill: '#059669',
        ribbonDate: `Tháng ${ym.slice(5, 7)}/${ym.slice(0, 4)} • ${cls.className}`,
        studentBanner: `Bé ngoan: ${st.name}${nick} • Đạt ★ ${st.stars || 0} Hoa`,
        teacherShort: cls.teacherName, wishText: 'Chúc con hay ăn chóng lớn!',
        lines: [
          `Chuyên cần & Hoa Bé Ngoan: ${attText} • Đạt *${st.stars || 0} Hoa Bé Ngoan*`,
          whoLine,
          `Nề nếp ăn ngủ tại lớp: ${st.mnEat || 'Ăn hết suất'} • ${st.mnSleep || 'Ngủ trưa sâu giấc'}`,
          `Nhận xét của cô: ${st.comment || 'Con mạnh dạn, ngoan ngoãn và vui vẻ tham gia hoạt động lớp!'}`,
        ],
        footerSign: `Cô giáo phụ trách: ${cls.teacherName}`,
        accentColor: '#059669', bwPrint, photoInset: safePhoto,
      };
    }

    const mnLines = [
      `Bữa ăn tại lớp: *${st.mnEat || 'Ăn hết suất, ngon miệng'}*`,
      `Giấc ngủ trưa: *${st.mnSleep || 'Ngủ trưa sâu giấc, đúng giờ'}*`,
      starHighlight
        ? `Điểm sáng & Vệ sinh: *${starHighlight}* • ${st.mnHygiene || 'Vệ sinh ngoan, vui vẻ'}`
        : `Vệ sinh & Tâm trạng: ${st.mnHygiene || 'Vệ sinh ngoan, vui vẻ chơi cùng bạn'}`,
      `Lời cô khen gửi bố mẹ: ${st.comment || 'Hôm nay con đi học rất ngoan và lễ phép!'}`,
    ];
    return {
      chibiTheme, topHeader: `${cls.schoolName} • ${cls.className}`,
      subHeader: `PHIẾU KHEN BÉ NGOAN & NHẬT KÝ ĂN NGỦ • #${String(idx + 1).padStart(2, '0')}`,
      title: `${st.mnStar !== false ? 'PHIẾU BÉ NGOAN' : 'NHẬT KÝ BÉ'}: ${st.name.toUpperCase()}`,
      signBadge: st.mnStar !== false ? 'Bé Ngoan' : 'Nhật ký bé', signFill: '#ee2a7b', ribbonDate,
      studentBanner: `Bé ngoan: ${st.name}${nick} • ★ ${st.stars || 0} Hoa`,
      teacherShort: cls.teacherName, wishText: 'Cô khen con rất ngoan!',
      lines: mnLines,
      footerSign: `Cô giáo phụ trách: ${cls.teacherName}`,
      accentColor: '#d97706', bwPrint, photoInset: safePhoto,
    };
  }

  if (subMode === 'weekly') {
    const starLine = starHighlight
      ? `Sao tuần & Điểm sáng: Đạt *★ ${st.stars || 0} Sao* (${starHighlight}) • ${attText}`
      : `Sao thi đua & Chuyên cần: Đạt *★ ${st.stars || 0} Sao khen thưởng* • ${attText}`;
    return {
      chibiTheme, topHeader: `${cls.schoolName} • ${cls.className}`,
      subHeader: `THIỆP KHEN & RÈN LUYỆN HÀNG TUẦN • TỔ ${st.groupNo || 1} • #${String(idx + 1).padStart(2, '0')}`,
      title: `PHIẾU KHEN TUẦN — ${st.name.toUpperCase()}`,
      signBadge: 'Phiếu khen', signFill: '#ee2a7b', ribbonDate, studentBanner,
      teacherShort: cls.teacherName, wishText: 'Cô khen con chăm ngoan học giỏi!',
      lines: [
        starLine,
        `Phẩm chất & Năng lực nổi bật: *${st.competency || 'Tự giác học tập, lễ phép và hòa đồng cùng bạn'}*`,
        `Lời cô khen & nhắn nhủ: ${st.comment || pickNonDuplicateComment(st.levelCode, idx)}`,
      ],
      footerSign: `Giáo viên chủ nhiệm: ${cls.teacherName}`,
      accentColor: '#d97706', bwPrint, photoInset: safePhoto,
    };
  }

  const tierMap = { T: 'Hoàn thành tốt (T)', H: 'Hoàn thành (H)', C: 'Cần cố gắng (C)' };
  const isGrade12 = (cls.grade || 2) <= 2;
  const lines = [
    `Đánh giá Thông tư 27: *${tierMap[st.levelCode] || tierMap.T}*`,
    `Phẩm chất & Năng lực: ${st.competency || 'Tự giác học tập, lễ phép và hòa đồng cùng bạn'}`,
  ];
  if (includeScores && (st.viet || st.math || (!isGrade12 && st.eng))) {
    const scoreParts = [
      st.viet ? `Tiếng Việt ${st.viet}` : null,
      st.math ? `Toán ${st.math}` : null,
      !isGrade12 && st.eng ? `Tiếng Anh ${st.eng}` : null,
      isGrade12 ? `TN&XH (${st.subjectsTHC?.tnxh || st.levelCode || 'T'})` : null,
    ].filter(Boolean);
    lines.push(`Kết quả kiểm tra định kỳ: *${scoreParts.join('  •  ')}*`);
  }
  lines.push(`Nhận xét của GVCN: ${st.comment || pickNonDuplicateComment(st.levelCode, idx)}`);

  return {
    chibiTheme, topHeader: `${cls.schoolName} • ${cls.className}`,
    subHeader: `PHIẾU KẾT QUẢ ĐỊNH KỲ RIÊNG • #${String(idx + 1).padStart(2, '0')}`,
    title: `PHIẾU BÁO KẾT QUẢ — ${st.name.toUpperCase()}`,
    signBadge: 'Kết quả học', signFill: '#0068ff', ribbonDate, studentBanner,
    teacherShort: cls.teacherName, wishText: 'Chúc con luôn tự tin tỏa sáng!',
    lines,
    footerSign: `Giáo viên chủ nhiệm: ${cls.teacherName}`,
    accentColor: '#0068ff', bwPrint, photoInset: safePhoto,
  };
}
