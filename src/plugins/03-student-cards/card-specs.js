// Pure Pedagogical Card Builders for Main School Classes (Weekly Praise + Periodic TT27/WHO — 0% Tuition/QR)
import { getClassYm, getEffectiveAbsentDays } from '../../core/roster-db.js';
import { pickNonDuplicateComment } from '../../core/seed-data.js';
import { stripAccentsAscii } from '../../core/vietqr-emv.js';
import { classifyChildGrowth } from '../../core/who-growth.js';

export const stripAccents = stripAccentsAscii;

export function buildStudentCardSpec(cls, st, idx, { subMode = 'weekly', bwPrint = false, includeScores = true } = {}) {
  const ym = getClassYm(cls);
  const absCount = getEffectiveAbsentDays(cls, st, ym);
  const attText = absCount === 0 ? 'Đi học chuyên cần đầy đủ (0 buổi nghỉ)' : `Nghỉ phép ${absCount} buổi trong tháng ${ym.slice(5, 7)}`;

  if (cls.level === 'mamnon') {
    if (subMode === 'periodic') {
      const who = classifyChildGrowth({
        weightKg: st.weightKg,
        heightCm: st.heightCm,
        dob: st.dob,
        gender: st.gender,
        measuredStandingUnder24m: Boolean(cls.measuredStandingUnder24m),
      });
      const whoLine = who.bmi
        ? `Thể chất chuẩn WHO: Nặng ${st.weightKg}kg • Cao ${st.heightCm}cm (BMI ${who.bmi} — ${who.label})`
        : 'Thể chất chuẩn WHO: Đang cập nhật đợt cân đo định kỳ của lớp';
      return {
        topHeader: `${cls.schoolName} • ${cls.className}`,
        subHeader: `PHIẾU ĐÁNH GIÁ PHÁT TRIỂN THÁNG ${ym.slice(5, 7)}/${ym.slice(0, 4)} • #${String(idx + 1).padStart(2, '0')}`,
        title: `SỔ BÉ NGOAN & THỂ CHẤT: ${st.name.toUpperCase()}`,
        lines: [
          `Chuyên cần & Hoa Bé Ngoan: ${attText} • Đạt ★ ${st.stars || 0} Hoa Bé Ngoan`,
          whoLine,
          `Nề nếp ăn ngủ tại lớp: ${st.mnEat || 'Ăn hết suất'} • ${st.mnSleep || 'Ngủ trưa sâu giấc'}`,
          `Nhận xét phát triển của cô: ${st.comment || 'Con mạnh dạn, ngoan ngoãn và vui vẻ tham gia hoạt động lớp!'}`,
        ],
        footerSign: `Cô giáo phụ trách: ${cls.teacherName}`,
        accentColor: '#059669',
        bwPrint,
      };
    }

    return {
      topHeader: `${cls.schoolName} • ${cls.className}`,
      subHeader: `NHẬT KÝ BÉ NGOAN RIÊNG • #${String(idx + 1).padStart(2, '0')}`,
      title: `${st.mnStar !== false ? 'PHIẾU KHEN BÉ NGOAN' : 'NHẬT KÝ SINH HOẠT'}: ${st.name.toUpperCase()}`,
      lines: [
        `Bữa ăn tại lớp: ${st.mnEat || 'Ăn hết suất, ngon miệng'}`,
        `Giấc ngủ trưa: ${st.mnSleep || 'Ngủ trưa sâu giấc, đúng giờ'}`,
        `Vệ sinh & Sức khỏe: ${st.mnHygiene || 'Vệ sinh ngoan, sức khỏe bình thường'}`,
        `Lời cô nhắn gửi gia đình: ${st.comment || 'Hôm nay con đi học rất ngoan và vui vẻ cùng các bạn!'}`,
      ],
      footerSign: `Cô giáo phụ trách: ${cls.teacherName}`,
      accentColor: '#d97706',
      bwPrint,
    };
  }

  // Primary School (Tiểu học): Mode 1 — Weekly Praise & Habits Card (No test scores!)
  if (subMode === 'weekly') {
    return {
      topHeader: `${cls.schoolName} • ${cls.className}`,
      subHeader: `THIỆP KHEN & RÈN LUYỆN HÀNG TUẦN • TỔ ${st.groupNo || 1} • #${String(idx + 1).padStart(2, '0')}`,
      title: `THIỆP KHEN TUẦN — ${st.name.toUpperCase()}`,
      lines: [
        `Sao thi đua & Chuyên cần: Đạt ★ ${st.stars || 0} Sao khen thưởng • ${attText}`,
        `Phẩm chất & Năng lực nổi bật: ${st.competency || 'Tự giác học tập, lễ phép và hòa đồng cùng bạn'}`,
        `Lời cô khen & nhắn nhủ: ${st.comment || pickNonDuplicateComment(st.levelCode, idx)}`,
      ],
      footerSign: `Giáo viên chủ nhiệm: ${cls.teacherName}`,
      accentColor: '#d97706',
      bwPrint,
    };
  }

  // Primary School (Tiểu học): Mode 2 — Periodic TT27 Report Card
  const tierMap = { T: 'Hoàn thành tốt (T)', H: 'Hoàn thành (H)', C: 'Cần cố gắng (C)' };
  const lines = [
    `Mức đánh giá chung (Thông tư 27): ${tierMap[st.levelCode] || tierMap.T}`,
    `Phẩm chất & Năng lực cốt lõi: ${st.competency || 'Tự giác học tập, lễ phép và hòa đồng cùng bạn'}`,
  ];
  if (includeScores && (st.math || st.viet || st.eng)) {
    const scoreParts = [
      st.math ? `Toán ${st.math}` : null,
      st.viet ? `Tiếng Việt ${st.viet}` : null,
      st.eng ? `Tiếng Anh ${st.eng}` : null,
    ].filter(Boolean);
    lines.push(`Điểm kiểm tra định kỳ: ${scoreParts.join('  •  ')}`);
  }
  lines.push(`Nhận xét của GVCN: ${st.comment || pickNonDuplicateComment(st.levelCode, idx)}`);

  return {
    topHeader: `${cls.schoolName} • ${cls.className}`,
    subHeader: `PHIẾU KẾT QUẢ ĐỊNH KỲ RIÊNG (KHÔNG ĐĂNG NHÓM CHUNG) • #${String(idx + 1).padStart(2, '0')}`,
    title: `PHIẾU BÁO KẾT QUẢ & NHẬN XÉT — ${st.name.toUpperCase()}`,
    lines,
    footerSign: `Giáo viên chủ nhiệm: ${cls.teacherName}`,
    accentColor: '#0068ff',
    bwPrint,
  };
}
