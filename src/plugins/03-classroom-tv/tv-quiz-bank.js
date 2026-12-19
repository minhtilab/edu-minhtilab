// Grade-2 SGK 12-Topic Mystery Gift Bank, Lucky-Box Fisher-Yates Shuffler & Unbiased 36-45 Student Duck Sampler v7.3.0
export const QUIZ_PRESETS = {
  g2_toan_cong100: {
    group: 'Toán Lớp 2', label: 'Toán 2 • Cộng có nhớ phạm vi 100',
    items: [
      { q: 'Tính nhẩm nhanh:  28 + 15 = ?', a: '43' },
      { q: 'Tính nhanh kết quả:  47 + 35 = ?', a: '82' },
      { q: 'Ô QUÀ MAY MẮN! Cả tổ được thưởng ngay +2 điểm và một tràng pháo tay!', a: 'Chúc mừng cả tổ! (+2 điểm)', lucky: true },
      { q: 'Bao gạo thứ nhất nặng 36 kg, bao thứ hai nặng 18 kg. Cả hai bao nặng bao nhiêu ki-lô-gam?', a: '54 kg (36 + 18 = 54)' },
      { q: 'Điền số thích hợp vào chỗ chấm:  59 + 24 = ...', a: '83' },
      { q: 'Số liền sau của 69 cộng thêm 15 bằng bao nhiêu?', a: '85 (70 + 15 = 85)' },
    ],
  },
  g2_toan_tru100: {
    group: 'Toán Lớp 2', label: 'Toán 2 • Trừ có nhớ phạm vi 100',
    items: [
      { q: 'Tính nhẩm nhanh:  62 − 27 = ?', a: '35' },
      { q: 'Tìm hiệu của hai số 81 và 35:', a: '46 (81 − 35 = 46)' },
      { q: 'Tính kết quả phép trừ có nhớ:  100 − 48 = ?', a: '52' },
      { q: 'Ô QUÀ MAY MẮN! Cả tổ ngồi ngoan được cộng nóng +2 điểm thi đua!', a: 'Thưởng +2 điểm thi đua!', lucky: true },
      { q: 'Can to đựng 54 lít nước, rót ra 19 lít. Trong can còn lại bao nhiêu lít nước?', a: '35 lít (54 − 19 = 35)' },
      { q: 'Tìm số còn thiếu:  ... + 26 = 73. Số cần điền là bao nhiêu?', a: '47 (73 − 26 = 47)' },
    ],
  },
  g2_toan_nhan25: {
    group: 'Toán Lớp 2', label: 'Toán 2 • Bảng nhân 2 & Bảng nhân 5',
    items: [
      { q: 'Đọc nhanh kết quả:  2 × 7 = ?  và  2 × 9 = ?', a: '2 × 7 = 14  •  2 × 9 = 18' },
      { q: 'Tính nhẩm:  5 × 6 = ?  và  5 × 8 = ?', a: '5 × 6 = 30  •  5 × 8 = 40' },
      { q: 'Mỗi bàn học có 2 bạn ngồi. Hỏi 8 bàn học như thế có tất cả bao nhiêu bạn?', a: '16 bạn (2 × 8 = 16)' },
      { q: 'Mỗi bông hoa mai có 5 cánh. Hỏi 7 bông hoa mai có bao nhiêu cánh?', a: '35 cánh (5 × 7 = 35)' },
      { q: 'Ô SAO MAY MẮN! Cả lớp vỗ tay khen tổ mình và nhận ngay +2 điểm!', a: 'Chúc mừng tổ! (+2 điểm)', lucky: true },
      { q: 'So sánh hai tích:  2 × 10  và  5 × 4', a: 'Bằng nhau (cùng bằng 20)' },
    ],
  },
  g2_toan_chia25: {
    group: 'Toán Lớp 2', label: 'Toán 2 • Bảng chia 2 & Bảng chia 5',
    items: [
      { q: 'Tính nhẩm:  16 : 2 = ?  và  20 : 2 = ?', a: '16 : 2 = 8  •  20 : 2 = 10' },
      { q: 'Tính nhẩm:  35 : 5 = ?  và  45 : 5 = ?', a: '35 : 5 = 7  •  45 : 5 = 9' },
      { q: 'Ô QUÀ MAY MẮN! Thưởng nóng +2 điểm cho tổ mở trúng hộp này!', a: 'Tuyệt vời! (+2 điểm)', lucky: true },
      { q: 'Cô chia đều 40 quyển vở thưởng cho 5 nhóm. Mỗi nhóm nhận được mấy quyển vở?', a: '8 quyển vở (40 : 5 = 8)' },
      { q: 'Có 18 chiếc đũa xếp thành các đôi đũa. Hỏi xếp được mấy đôi đũa?', a: '9 đôi đũa (18 : 2 = 9)' },
      { q: 'Từ phép nhân 5 × 4 = 20, hãy nêu hai phép chia tương ứng:', a: '20 : 5 = 4  và  20 : 4 = 5' },
    ],
  },
  g2_toan_dongho_dodai: {
    group: 'Toán Lớp 2', label: 'Toán 2 • Xem đồng hồ – Ngày tháng – Độ dài',
    items: [
      { q: 'Đổi đơn vị đo độ dài:  1 dm = ... cm  và  1 m = ... cm?', a: '1 dm = 10 cm  •  1 m = 100 cm' },
      { q: 'Đồng hồ có kim ngắn qua số 8, kim dài chỉ đúng số 6 là mấy giờ?', a: '8 giờ 30 phút (hay 8 giờ rưỡi)' },
      { q: '20 giờ còn gọi là mấy giờ tối? Một ngày có bao nhiêu giờ?', a: '8 giờ tối  •  Một ngày có 24 giờ' },
      { q: 'Một tuần lễ có 7 ngày. Tháng 12 có bao nhiêu ngày?', a: 'Tháng 12 có 31 ngày' },
      { q: 'Quãng đường dài 1 km bằng bao nhiêu mét?', a: '1 km = 1000 m' },
      { q: 'Ô QUÀ MAY MẮN! Cả tổ nhận ngay +2 điểm tinh thần học Toán!', a: 'Thưởng nóng +2 điểm!', lucky: true },
    ],
  },
  g2_toan_hinh_loivan: {
    group: 'Toán Lớp 2', label: 'Toán 2 • Hình phẳng & Toán có lời văn',
    items: [
      { q: 'Hình tứ giác có mấy cạnh và mấy đỉnh?', a: '4 cạnh và 4 đỉnh' },
      { q: 'Ô QUÀ MAY MẮN! Tổ mình may mắn quá — nhận ngay +2 điểm!', a: 'Chúc mừng cả tổ! (+2 điểm)', lucky: true },
      { q: 'Đường gấp khúc gồm 3 đoạn thẳng dài 4 cm, 5 cm và 6 cm. Tính độ dài đường gấp khúc đó.', a: '15 cm (4 + 5 + 6 = 15 cm)' },
      { q: 'Tổ 1 đạt 18 sao, Tổ 2 đạt nhiều hơn Tổ 1 là 5 sao. Hỏi Tổ 2 đạt bao nhiêu sao?', a: '23 sao (18 + 5 = 23)' },
      { q: 'Lon sữa Ông Thọ và quả bóng đá lần lượt có dạng khối hình gì?', a: 'Lon sữa: Khối trụ  •  Quả bóng: Khối cầu' },
      { q: 'Ba điểm cùng nằm trên một vạch thẳng của thước kẻ gọi là gì?', a: 'Ba điểm thẳng hàng' },
    ],
  },
  g2_tv_sx_chtr: {
    group: 'Tiếng Việt Lớp 2', label: 'Tiếng Việt 2 • Chính tả s/x & ch/tr',
    items: [
      { q: 'Chọn từ viết đúng chính tả:  "xinh xắn"  hay  "sinh sắn"?', a: 'xinh xắn' },
      { q: 'Điền s hay x:  "chim ...ẻ"  và  "chia ...ẻ"?', a: 'chim sẻ  •  chia sẻ' },
      { q: 'Chọn từ viết đúng:  "trung thực"  hay  "chung thực"?', a: 'trung thực' },
      { q: 'Ô SAO VÀNG! Cả tổ đọc to rõ ràng được thưởng ngay +2 điểm!', a: 'Thưởng +2 điểm thi đua!', lucky: true },
      { q: 'Điền ch hay tr:  "cây ...e xanh"  và  "...e ô cho bạn"?', a: 'cây tre xanh  •  che ô cho bạn' },
      { q: 'Tìm từ viết đúng:  "sạch sẽ"  hay  "xạch xẽ"?', a: 'sạch sẽ' },
    ],
  },
  g2_tv_ln_hoinga: {
    group: 'Tiếng Việt Lớp 2', label: 'Tiếng Việt 2 • Chính tả l/n & Dấu hỏi/ngã',
    items: [
      { q: 'Chọn từ viết đúng chính tả:  "lễ phép"  hay  "nễ phép"?', a: 'lễ phép' },
      { q: 'Điền l hay n:  "viết chữ ...ắn ...ót"  và  "...ắng nghe cô giảng"?', a: 'nắn nót  •  lắng nghe' },
      { q: 'Ô QUÀ MAY MẮN! Thưởng ngay +2 điểm cho tổ giữ vở sạch chữ đẹp!', a: 'Chúc mừng cả tổ! (+2 điểm)', lucky: true },
      { q: 'Chọn dấu hỏi hay dấu ngã:  "dũng cảm"  hay  "dủng cảm"?', a: 'dũng cảm (dấu ngã)' },
      { q: 'Chọn từ viết đúng:  "giữ gìn"  hay  "giử gìn"?', a: 'giữ gìn (dấu ngã)' },
      { q: 'Điền l hay n:  "...ồi cơm"  và  "...ời cảm ơn"?', a: 'nồi cơm  •  lời cảm ơn' },
    ],
  },
  g2_tv_tuloai: {
    group: 'Tiếng Việt Lớp 2', label: 'Tiếng Việt 2 • Từ chỉ sự vật – hoạt động – đặc điểm',
    items: [
      { q: 'Tìm 2 từ chỉ sự vật có ngay trong lớp học của chúng mình:', a: 'Ví dụ: bảng đen, viên phấn, bàn ghế, sách vở' },
      { q: 'Trong câu "Bạn Lan đang đọc sách", từ nào là từ chỉ hoạt động?', a: 'đọc (hoặc đọc sách)' },
      { q: 'Tìm 2 từ chỉ đặc điểm trong câu: "Bông hoa hồng đỏ thắm, thơm ngát."', a: 'đỏ thắm, thơm ngát' },
      { q: 'Từ trái nghĩa với từ "chăm chỉ" là từ nào?', a: 'lười biếng (hoặc biếng nhác)' },
      { q: 'Ô QUÀ MAY MẮN! Cả tổ được thưởng nóng +2 điểm Tiếng Việt!', a: 'Tuyệt vời! (+2 điểm)', lucky: true },
      { q: 'Các từ "ngoan ngoãn, hiền lành, rực rỡ" thuộc nhóm từ chỉ gì?', a: 'Từ chỉ đặc điểm' },
    ],
  },
  g2_tv_maucau: {
    group: 'Tiếng Việt Lớp 2', label: 'Tiếng Việt 2 • Câu Ai là gì / Ai làm gì / Ai thế nào',
    items: [
      { q: 'Câu "Cô giáo em là người mẹ hiền thứ hai." thuộc mẫu câu nào?', a: 'Mẫu câu: Ai là gì?' },
      { q: 'Ô QUÀ MAY MẮN! Cả tổ nhận ngay +2 điểm và một tràng pháo tay!', a: 'Chúc mừng tổ! (+2 điểm)', lucky: true },
      { q: 'Câu "Các bạn Tổ 1 đang thảo luận bài rất sôi nổi." thuộc mẫu câu nào?', a: 'Mẫu câu: Ai làm gì?' },
      { q: 'Câu "Sân trường em rất rộng rãi và thoáng mát." thuộc mẫu câu nào?', a: 'Mẫu câu: Ai (cái gì) thế nào?' },
      { q: 'Hãy đặt 1 câu theo mẫu "Ai làm gì?" nói về việc em giúp đỡ bố mẹ ở nhà:', a: 'Ví dụ: Em quét nhà và nhặt rau giúp mẹ.' },
      { q: 'Hãy đặt 1 câu theo mẫu "Ai thế nào?" nói về người bạn thân của em:', a: 'Ví dụ: Bạn Minh rất tốt bụng và vui tính.' },
    ],
  },
  g2_tv_mrvt: {
    group: 'Tiếng Việt Lớp 2', label: 'Tiếng Việt 2 • Mở rộng vốn từ Gia đình & Trường học',
    items: [
      { q: 'Kể tên 3 từ ngữ chỉ người thân trong gia đình của em:', a: 'Ví dụ: ông bà, bố mẹ, anh chị em' },
      { q: 'Kể tên 3 từ ngữ chỉ đồ dùng học tập thân thiết của học sinh:', a: 'Ví dụ: bút mực, thước kẻ, hộp bút, cặp sách' },
      { q: 'Điền từ còn thiếu vào câu thành ngữ: "Kính thầy ... bạn"', a: 'Kính thầy yêu bạn' },
      { q: 'Ô SAO MAY MẮN! Thưởng +2 điểm cho tổ đoàn kết thương yêu nhau!', a: 'Thưởng nóng +2 điểm!', lucky: true },
      { q: 'Những ai làm việc ở trường học để dạy dỗ và chăm lo cho các em?', a: 'Cô hiệu trưởng, thầy cô giáo, bác bảo vệ, cô y tế…' },
      { q: 'Tìm 2 từ ngữ nói về tình cảm yêu thương trong gia đình:', a: 'Ví dụ: đùm bọc, sum họp, kính trọng, hiếu thảo' },
    ],
  },
  g2_tv_daucau: {
    group: 'Tiếng Việt Lớp 2', label: 'Tiếng Việt 2 • Dấu câu cuối câu (. ? !)',
    items: [
      { q: 'Cuối câu kể "Em rất yêu trường Tiểu học của em" ta đặt dấu câu gì?', a: 'Dấu chấm (.)' },
      { q: 'Cuối câu hỏi "Hôm nay bạn đã hoàn thành bài tập Toán chưa" đặt dấu gì?', a: 'Dấu chấm hỏi (?)' },
      { q: 'Cuối câu bộc lộ cảm xúc "Ôi, bức tranh của bạn vẽ đẹp quá" đặt dấu gì?', a: 'Dấu chấm than (!)' },
      { q: 'Trong câu "Trong cặp có sách, vở, bút và thước", dấu gì ngăn cách các từ cùng loại?', a: 'Dấu phẩy (,)' },
      { q: 'Sau dấu chấm kết thúc câu, chữ cái đầu câu tiếp theo phải viết như thế nào?', a: 'Phải viết hoa chữ cái đầu câu' },
      { q: 'Ô QUÀ MAY MẮN! Cả tổ được thưởng ngay +2 điểm ngữ pháp xuất sắc!', a: 'Chúc mừng cả tổ! (+2 điểm)', lucky: true },
    ],
  },
  mamnon_do: {
    group: 'Mầm Non', label: 'Đố Vui Mầm Non & Tiền Tiểu Học',
    items: [
      { q: 'Con gì tai dài, mắt hồng, thích ăn cà rốt và nhảy rất nhanh?', a: 'Con Thỏ trắng!' },
      { q: 'Đèn giao thông màu ĐỎ báo hiệu chúng mình phải làm gì?', a: 'Dừng lại ngay ngắn!' },
      { q: 'HỘP KẸO VUI VẺ! Cô tặng cả lớp một tràng pháo tay thật to!', a: 'Ngoan quá! Thưởng +2 Hoa Bé Ngoan!', lucky: true },
      { q: 'Trước khi ăn cơm và sau khi đi vệ sinh, bé cần làm gì cho sạch khuẩn?', a: 'Rửa tay sạch bằng xà phòng!' },
      { q: 'Đếm xem trên bàn tay phải của con có mấy ngón tay xinh?', a: '5 ngón tay xinh!' },
      { q: 'Quả gì vỏ xanh ruột đỏ, hạt đen nho nhỏ, ăn mát mùa hè?', a: 'Quả Dưa Hấu!' },
    ],
  },
};

const LEGACY_QUIZ_ALIASES = { tieuhoc_toan: 'g2_toan_cong100', tieuhoc_tv: 'g2_tv_sx_chtr' };

export function resolveQuizKey(rawKey, level = 'tieuhoc') {
  if (rawKey === 'custom') return 'custom';
  const mapped = LEGACY_QUIZ_ALIASES[rawKey] || rawKey;
  if (mapped && Object.hasOwn(QUIZ_PRESETS, mapped)) return mapped;
  return level === 'mamnon' ? 'mamnon_do' : 'g2_toan_cong100';
}

export function fisherYatesCopy(items, rng = Math.random) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  return arr;
}

export function shuffleBoxOrder(prevOrder = [0, 1, 2, 3, 4, 5], baseBoxes = [], rng = Math.random) {
  const n = Math.max(6, baseBoxes.length || 6);
  const indices = Array.from({ length: n }, (_, i) => i);
  const prevLuckyPos = prevOrder.findIndex((origIdx) => baseBoxes[origIdx]?.lucky);
  for (let attempt = 0; attempt < 8; attempt++) {
    const next = fisherYatesCopy(indices, rng);
    const nextLuckyPos = next.findIndex((origIdx) => baseBoxes[origIdx]?.lucky);
    if (prevLuckyPos < 0 || nextLuckyPos !== prevLuckyPos) return next;
  }
  const fallback = [...prevOrder];
  fallback.push(fallback.shift());
  return fallback;
}

export function pickFairDuckRacers(presentList = [], calledSet = new Set(), maxLanes = 6, rng = Math.random) {
  if (!presentList.length) return { racers: [], uncalledCount: 0, didResetPool: false };
  let uncalled = presentList.filter((s) => !calledSet.has(s.id));
  const didResetPool = uncalled.length === 0;
  if (didResetPool) uncalled = [...presentList];
  const shuffled = fisherYatesCopy(uncalled, rng);
  return {
    racers: shuffled.slice(0, Math.min(maxLanes, shuffled.length)),
    uncalledCount: uncalled.length,
    didResetPool,
  };
}
