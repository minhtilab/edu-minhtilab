// Official WHO 2006 (0-60m) & WHO 2007 (61-228m) Child Growth LMS BMI-for-Age Classifier
import { WHO_BMI_LMS } from './who-lms-data.js';

export function parseDobToAgeMonths(dobStr = '', refDate = new Date()) {
  const s = String(dobStr || '').trim();
  if (!s) return null;
  let day, month, year;
  const dmy = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
  const ymd = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);
  if (dmy) {
    day = Number(dmy[1]);
    month = Number(dmy[2]);
    year = Number(dmy[3]);
  } else if (ymd) {
    year = Number(ymd[1]);
    month = Number(ymd[2]);
    day = Number(ymd[3]);
  } else {
    return null;
  }
  const birth = new Date(year, month - 1, day);
  if (
    Number.isNaN(birth.getTime()) ||
    birth.getFullYear() !== year ||
    birth.getMonth() !== month - 1 ||
    birth.getDate() !== day
  ) {
    return null;
  }
  const diffDays = (refDate.getTime() - birth.getTime()) / 86400000;
  if (diffDays < 0 || diffDays > 229 * 30.4375) return null;
  return diffDays / 30.4375;
}

function interpolateLms(table, ageMonths) {
  if (ageMonths <= table[0][0]) return table[0].slice(1);
  const last = table[table.length - 1];
  if (ageMonths >= last[0]) return last.slice(1);
  for (let i = 0; i < table.length - 1; i++) {
    const [m0, l0, M0, s0] = table[i];
    const [m1, l1, M1, s1] = table[i + 1];
    if (ageMonths >= m0 && ageMonths <= m1) {
      // Avoid cross-interpolating across 23m->24m (length/height) or 60m->61m (WHO-2006/WHO-2007)
      if (m0 === 23 && m1 === 24) return ageMonths < 24 ? [l0, M0, s0] : [l1, M1, s1];
      if (m0 === 60 && m1 === 61) return ageMonths < 60.5 ? [l0, M0, s0] : [l1, M1, s1];
      const t = m1 === m0 ? 0 : (ageMonths - m0) / (m1 - m0);
      return [l0 + t * (l1 - l0), M0 + t * (M1 - M0), s0 + t * (s1 - s0)];
    }
  }
  return last.slice(1);
}

function computeWhoZScore(bmi, L, M, S) {
  if (Math.abs(L) < 1e-7) return Math.log(bmi / M) / S;
  const zInd = (Math.pow(bmi / M, L) - 1) / (L * S);
  if (Math.abs(zInd) <= 3) return zInd;
  const sdValue = (z) => M * Math.pow(1 + L * S * z, 1 / L);
  if (zInd > 3) {
    const sd3 = sdValue(3);
    const sd23 = sd3 - sdValue(2);
    return 3 + (bmi - sd3) / sd23;
  }
  const sdNeg3 = sdValue(-3);
  const sd23Neg = sdValue(-2) - sdNeg3;
  return -3 + (bmi - sdNeg3) / sd23Neg;
}

export function classifyChildGrowth({
  weightKg,
  heightCm,
  dob = '',
  gender = '',
  measuredStandingUnder24m = false,
  refDate = new Date(),
} = {}) {
  const w = parseFloat(weightKg);
  let h = parseFloat(heightCm);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 1 || h <= 35 || h > 230) {
    return { bmi: null, zScore: null, status: 'empty', label: 'Chưa nhập đủ Kg / Cm' };
  }

  const ageMonths = parseDobToAgeMonths(dob, refDate);
  const sexKey = /^(nam|boy|m)$/i.test(String(gender).trim())
    ? 'boys'
    : /^(nữ|nu|girl|f)$/i.test(String(gender).trim())
      ? 'girls'
      : null;

  if (ageMonths === null || !sexKey) {
    const rawBmi = Math.round((w / ((h / 100) * (h / 100))) * 10) / 10;
    return {
      bmi: rawBmi,
      zScore: null,
      status: 'needs_info',
      label: 'Cần nhập Ngày sinh & Giới tính',
    };
  }

  if (ageMonths < 24 && measuredStandingUnder24m) h += 0.7;
  const bmi = w / ((h / 100) * (h / 100));
  const [L, M, S] = interpolateLms(WHO_BMI_LMS[sexKey], ageMonths);
  const z = Math.round(computeWhoZScore(bmi, L, M, S) * 100) / 100;
  const bmiRound = Math.round(bmi * 10) / 10;

  let label = 'Bình thường (Chuẩn WHO)';
  let status = 'normal';

  // BUG-04 Fix: align WHO 2006 (<= 60 completed months) vs WHO 2007 (>= 61m) at 60.5m
  if (ageMonths < 60.5) {
    if (z < -3) { label = 'Suy dinh dưỡng gầy còm nặng (WHO < -3SD)'; status = 'underweight_severe'; }
    else if (z < -2) { label = 'Suy dinh dưỡng gầy còm (WHO < -2SD)'; status = 'underweight'; }
    else if (z <= 1) { label = 'Bình thường (Chuẩn WHO 0–5 tuổi)'; status = 'normal'; }
    else if (z <= 2) { label = 'Nguy cơ thừa cân (WHO > +1SD)'; status = 'risk_overweight'; }
    else if (z <= 3) { label = 'Thừa cân (WHO > +2SD)'; status = 'overweight'; }
    else { label = 'Béo phì (WHO > +3SD)'; status = 'obese'; }
  } else {
    if (z < -3) { label = 'Gầy nặng (WHO < -3SD)'; status = 'underweight_severe'; }
    else if (z < -2) { label = 'Thiếu cân / Gầy (WHO < -2SD)'; status = 'underweight'; }
    else if (z <= 1) { label = 'Bình thường (Chuẩn WHO 5–19 tuổi)'; status = 'normal'; }
    else if (z <= 2) { label = 'Thừa cân (WHO > +1SD)'; status = 'overweight'; }
    else { label = 'Béo phì (WHO > +2SD)'; status = 'obese'; }
  }

  return { bmi: bmiRound, zScore: z, ageMonths: Math.round(ageMonths), status, label };
}
