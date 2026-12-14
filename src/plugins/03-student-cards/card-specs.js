// Pure card specification builders (Zero privateNote leakage + Unified Month Absent Count + Real VietQR)
import { getClassYm, getEffectiveAbsentDays, getMonthAbsentDates } from '../../core/roster-db.js';
import { pickNonDuplicateComment } from '../../core/seed-data.js';
import { buildVietQrPayload, stripAccentsAscii } from '../../core/vietqr-emv.js';

export const stripAccents = stripAccentsAscii;

export function fmtVnd(num) {
  const n = Math.round(Number(num) || 0);
  const sign = n < 0 ? '-' : '';
  return `${sign}${Math.abs(n).toLocaleString('vi-VN')} đ`;
}

export function buildStudentCardSpec(cls, st, idx, { subMode = 'scores', bwPrint = false, includeScores = true } = {}) {
  const defaultSess = Number.isFinite(Number(cls.totalSessions)) ? Math.max(0, Number(cls.totalSessions)) : 8;
  const ym = getClassYm(cls);

  if (subMode === 'tuition') {
    if (cls.level === 'daythem') {
      const rate = Number.isFinite(Number(cls.sessionRate)) ? Math.max(0, Number(cls.sessionRate)) : 120000;
      const attended = Number.isFinite(Number(st.tutorSessions)) ? Math.max(0, Number(st.tutorSessions)) : defaultSess;
      const adjust = Number(st.feeAdjust) || 0;
      const grandTotal = Math.max(0, attended * rate + adjust);
      const qr = buildVietQrPayload({ bankCode: cls.bankCode, account: cls.bankAccount, amount: grandTotal, memo: `HP ${st.name} ${cls.className}` });
      const lines = [`Số buổi học trong đợt: ${attended} buổi × ${fmtVnd(rate)} = ${fmtVnd(attended * rate)}`];
      if (adjust !== 0) lines.push(`Điều chỉnh riêng (${st.feeAdjustNote || 'Phụ thu / Giảm trừ'}): ${adjust > 0 ? '+' : ''}${fmtVnd(adjust)}`);
      lines.push(`Tổng học phí kính gửi Quý Phụ huynh: ${fmtVnd(grandTotal)}`);
      return {
        topHeader: `${cls.schoolName} • ${cls.className}`,
        subHeader: `PHIẾU BÁO HỌC PHÍ RIÊNG • MÃ HS #${String(idx + 1).padStart(2, '0')}`,
        title: `PHIẾU BÁO HỌC PHÍ: ${st.name.toUpperCase()}`,
        lines,
        qrPayload: {
          qrString: qr.ok ? qr.payload : '',
          bankLabel: `${qr.bank.name} (${qr.bank.code})`,
          account: qr.cleanAccount || 'Chưa điền STK',
          owner: cls.bankOwner || cls.teacherName,
          amountText: fmtVnd(grandTotal),
          memo: qr.cleanMemo,
        },
        footerSign: `Kính gửi Phụ huynh em ${st.name} — ${cls.teacherName}`,
        accentColor: '#0d9488',
        bwPrint,
      };
    }

    const base = Number.isFinite(Number(cls.baseTuition)) ? Math.max(0, Number(cls.baseTuition)) : 0;
    const mealRate = Number.isFinite(Number(cls.mealPerDay)) ? Math.max(0, Number(cls.mealPerDay)) : 0;
    const totalDays = Number.isFinite(Number(cls.mealDays)) ? Math.max(0, Number(cls.mealDays)) : 22;
    const hasBoarding = st.hasBoarding !== false;
    const absentDates = getMonthAbsentDates(cls, st.id, ym);
    const absent = getEffectiveAbsentDays(cls, st, ym);
    const eatDays = hasBoarding ? Math.max(0, totalDays - absent) : 0;
    const mealTotal = eatDays * mealRate;
    const adjust = Number(st.feeAdjust) || 0;
    const grandTotal = Math.max(0, base + mealTotal + adjust);
    const qr = buildVietQrPayload({ bankCode: cls.bankCode, account: cls.bankAccount, amount: grandTotal, memo: `HP ${st.name} ${cls.className}` });

    const absentDetail = absentDates.length === absent && absent > 0 ? ` (Nghỉ ngày: ${absentDates.join(', ')})` : '';
    const lines = [`Học phí định kỳ (Tháng ${ym.slice(5, 7)}/${ym.slice(0, 4)}): ${fmtVnd(base)}`];
    if (hasBoarding) {
      lines.push(`Tiền ăn bán trú (${eatDays}/${totalDays} buổi, nghỉ ${absent} buổi${absentDetail}): ${fmtVnd(mealTotal)}`);
    } else {
      lines.push('Tiền ăn bán trú: Không đăng ký ăn bán trú (0 đ)');
    }
    if (adjust !== 0) {
      lines.push(`Khoản cộng/trừ riêng (${st.feeAdjustNote || 'Điều chỉnh'}): ${adjust > 0 ? '+' : ''}${fmtVnd(adjust)}`);
    }
    lines.push(`Tổng cộng kính gửi Quý Phụ huynh: ${fmtVnd(grandTotal)}`);

    return {
      topHeader: `${cls.schoolName} • ${cls.className}`,
      subHeader: `PHIẾU BÁO THU THÁNG ${ym.slice(5, 7)}/${ym.slice(0, 4)} • MÃ HS #${String(idx + 1).padStart(2, '0')}`,
      title: `HỌC PHÍ & TIỀN ĂN: ${st.name.toUpperCase()}`,
      lines,
      qrPayload: {
        qrString: qr.ok ? qr.payload : '',
        bankLabel: `${qr.bank.name} (${qr.bank.code})`,
        account: qr.cleanAccount || 'Chưa điền STK',
        owner: cls.bankOwner || cls.teacherName,
        amountText: fmtVnd(grandTotal),
        memo: qr.cleanMemo,
      },
      footerSign: `Kính gửi Phụ huynh bé ${st.name} — ${cls.teacherName}`,
      accentColor: '#0d9488',
      bwPrint,
    };
  }

  if (cls.level === 'mamnon') {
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

  if (cls.level === 'daythem') {
    const sessCount = Number.isFinite(Number(st.tutorSessions)) ? Math.max(0, Number(st.tutorSessions)) : defaultSess;
    return {
      topHeader: `${cls.schoolName} • ${cls.className}`,
      subHeader: `PHIẾU BÁO KẾT QUẢ HỌC TẬP RIÊNG • #${String(idx + 1).padStart(2, '0')}`,
      title: `BÁO KẾT QUẢ & CHUYÊN CẦN — ${st.name.toUpperCase()}`,
      lines: [
        `Chuyên cần & Bài tập về nhà: ${sessCount} buổi • ${st.tutorHw || 'Hoàn thành đầy đủ BTVN'}`,
        `Điểm kiểm tra / Đánh giá bài test: ${st.math || '-'} điểm`,
        `Nhận xét chi tiết của giáo viên: ${st.comment || pickNonDuplicateComment(st.levelCode, idx)}`,
      ],
      footerSign: `Giáo viên phụ trách: ${cls.teacherName}`,
      accentColor: '#0068ff',
      bwPrint,
    };
  }

  const tierMap = { T: 'Hoàn thành tốt (T)', H: 'Hoàn thành (H)', C: 'Cần cố gắng (C)' };
  const lines = [`Mức đánh giá rèn luyện & học tập: ${tierMap[st.levelCode] || tierMap.T}`];
  if (includeScores && (st.math || st.viet)) {
    lines.push(`Điểm kiểm tra định kỳ: Toán ${st.math || '-'} điểm  •  Tiếng Việt ${st.viet || '-'} điểm`);
  }
  lines.push(`Nhận xét của cô giáo: ${st.comment || pickNonDuplicateComment(st.levelCode, idx)}`);
  lines.push('Cảm ơn Quý Phụ huynh đã luôn đồng hành, khích lệ sự tiến bộ của con!');

  return {
    topHeader: `${cls.schoolName} • ${cls.className}`,
    subHeader: `PHIẾU KẾT QUẢ RIÊNG (KHÔNG ĐĂNG NHÓM CHUNG) • #${String(idx + 1).padStart(2, '0')}`,
    title: `PHIẾU KHEN & BÁO KẾT QUẢ — ${st.name.toUpperCase()}`,
    lines,
    footerSign: `Giáo viên chủ nhiệm: ${cls.teacherName}`,
    accentColor: '#d97706',
    bwPrint,
  };
}
