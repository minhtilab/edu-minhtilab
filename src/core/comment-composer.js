// 3-Piece Combinatorial Praise & TT27 Comment Composer v7.4.0 (Anti-Repeat Weekly prevComment Memory & Stock Detection)
import { pickNonDuplicateComment } from './seed-data.js';

export const MN_DEFAULT_COMMENTS = [
  'Con đến lớp vui vẻ, ăn hết suất ngon miệng và ngủ trưa sâu giấc. Cô tặng con Hoa Bé Ngoan tuần này nhé!',
  'Con ngoan ngoãn, biết khoanh tay chào cô lễ phép và hòa đồng chơi vui cùng các bạn!',
  'Con tự xúc ăn gọn gàng, biết cất đồ chơi đúng nơi quy định và vận động ngoài trời rất khỏe!',
  'Con mạnh dạn múa hát, thích nghe cô kể chuyện và nề nếp sinh hoạt ở lớp rất đáng khen!',
];

export const COMMENT_CHIPS = {
  tieuhoc: {
    T: {
      attitude: [
        'Con có ý thức tự giác học tập rất tốt', 'Con luôn chăm chú nghe giảng và hăng hái phát biểu',
        'Con đi học chuyên cần, nề nếp gọn gàng và lễ phép', 'Con tích cực hợp tác nhóm và biết giúp đỡ bạn cùng bàn',
        'Con chủ động hoàn thành bài trên lớp với tinh thần say mê', 'Con ngoan ngoãn, chuẩn bị sách vở và đồ dùng rất chu đáo',
      ],
      skill: [
        'nắm vững kiến thức trọng tâm, tính toán nhanh và chính xác', 'đọc trôi chảy, chữ viết nắn nót sạch đẹp và trình bày rõ ràng',
        'tiếp thu bài nhạy bén, vận dụng giải toán có lời văn rất chắc chắn', 'diễn đạt câu văn mạch lạc, giàu cảm xúc và đúng chính tả',
        'tư duy sáng tạo, hoàn thành xuất sắc các bài tập nâng cao', 'ghi nhớ bài sâu, thao tác làm bài cẩn thận và khoa học',
      ],
      wish: [
        'Cô khen ngợi và mong con tiếp tục phát huy trong học kỳ tới nhé!', 'Chúc con giữ vững phong độ và luôn tự tin tỏa sáng!',
        'Cô rất tự hào về sự nỗ lực đều đặn mỗi ngày của con!', 'Mong con tiếp tục đọc thêm nhiều sách hay để mở rộng vốn từ nhé!',
      ],
    },
    H: {
      attitude: [
        'Con ngoan ngoãn, lễ phép và hòa đồng với bạn bè trong lớp', 'Con đi học đều đặn, có cố gắng lắng nghe cô giảng bài',
        'Con thực hiện tốt nội quy lớp học và tích cực tham gia hoạt động chung', 'Con có tinh thần cầu tiến và hoàn thành đầy đủ nhiệm vụ được giao',
        'Con hiền lành, chăm chỉ ghi chép bài trên lớp',
      ],
      skill: [
        'nắm được kiến thức cơ bản của các môn học trong học kỳ', 'đọc rõ tiếng, viết đúng cỡ chữ và làm được các dạng bài tập chuẩn',
        'thực hiện được phép tính cơ bản, hiểu yêu cầu đề bài', 'có tiến bộ rõ rệt ở kỹ năng trình bày vở và viết chính tả',
      ],
      wish: [
        'Con rèn thêm thói quen kiểm tra lại bài sau khi tính toán để đạt điểm tối đa nhé!',
        'Mỗi tối con luyện đọc to thêm 15 phút cùng bố mẹ sẽ tiến bộ vượt bậc!',
        'Cô tin chỉ cần con tự tin giơ tay phát biểu nhiều hơn, con sẽ học rất giỏi!',
        'Chúc con giữ đà cố gắng này để bứt phá hơn nữa nhé!',
      ],
    },
    C: {
      attitude: [
        'Con ngoan và biết vâng lời cô giáo trên lớp', 'Con đi học đầy đủ, hòa đồng và thân thiện với các bạn',
        'Con có cố gắng tập trung hơn trong các tiết học gần đây', 'Con hiền ngoan, biết lắng nghe khi được cô hướng dẫn riêng',
      ],
      skill: [
        'tốc độ đọc và tính nhẩm của con còn hơi chậm so với tiến độ chung',
        'con đã nhận diện được dạng bài nhưng đôi khi còn nhầm lẫn khi đặt tính',
        'chữ viết và cách trình bày bài của con cần rèn nắn nót hơn',
        'con cần ôn kỹ hơn các phép tính cơ bản và đọc thành tiếng mỗi ngày',
      ],
      wish: [
        'Cô và gia đình cùng kiên nhẫn kèm con ôn lại bài cơ bản 15 phút mỗi tối nhé!',
        'Cô luôn động viên mỗi bước tiến nhỏ của con, con cố gắng lên nhé!',
        'Mong bố mẹ đồng hành nhắc con hoàn thành bài ôn nhẹ nhàng ở nhà nhé!',
        'Cô tin với sự rèn luyện đều đặn mỗi ngày, con sẽ sớm bắt kịp các bạn!',
      ],
    },
  },
  mamnon: {
    chips: [
      'Ăn hết suất rất ngon miệng', 'Ngủ trưa sâu giấc, đúng giờ', 'Biết tự xúc ăn và cất đồ chơi gọn gàng',
      'Múa hát vui vẻ, hòa đồng cùng các bạn', 'Lễ phép chào cô và bố mẹ khi đến lớp', 'Hôm nay con xứng đáng đạt Hoa Bé Ngoan!',
    ],
    openers: [
      'Con đến lớp vui vẻ, biết khoanh tay chào cô lễ phép', 'Con hòa đồng cùng các bạn và hào hứng tham gia góc chơi',
      'Con ngoan ngoãn, nề nếp sinh hoạt ở lớp rất đáng khen', 'Con mạnh dạn múa hát, thích nghe cô kể chuyện và đọc thơ',
    ],
    skills: [
      'tự xúc ăn gọn gàng hết suất và ngủ trưa đúng giờ', 'biết tự cất đồ chơi đúng nơi quy định và rửa tay sạch sẽ',
      'hợp tác tốt khi thay quần áo và biết chia sẻ đồ chơi với bạn', 'ăn uống ngon miệng, giấc ngủ sâu và vận động ngoài trời rất khỏe',
    ],
    tips: [
      'Cô tặng con Hoa Bé Ngoan tuần này nhé!', 'Về nhà bố mẹ khen ngợi để con thêm hào hứng mỗi sáng đến trường nhé!',
      'Chúc thiên thần nhỏ của cô luôn khỏe mạnh và hay ăn chóng lớn!', 'Cô rất vui vì con ngày càng tự lập và đáng yêu!',
    ],
  },
  daythem: {
    chips: [
      'Nắm chắc chuyên đề hôm nay, làm bài rất cẩn thận', 'Hoàn thành 100% bài tập về nhà, tư duy tiến bộ rõ',
      'Cần xem kỹ lại các câu bẫy dấu đã sửa trên lớp', 'Nhớ ôn công thức trọng tâm trước buổi kiểm tra tới',
    ],
    openers: [
      'Em đi học đúng giờ, tập trung nghe giảng', 'Em làm bài tập về nhà nghiêm túc, chủ động hỏi bài',
      'Em có tư duy tốt trong buổi luyện đề hôm nay', 'Em tích cực chữa bài và ghi chép công thức đầy đủ',
    ],
    skills: [
      'nắm chắc phương pháp giải các dạng câu hỏi trọng tâm', 'tốc độ xử lý bài tập tăng rõ rệt và ít sai sót nhỏ',
      'hiểu bản chất kiến thức, trình bày lời giải gọn gàng', 'vận dụng tốt công thức vào nhóm bài tập vận dụng',
    ],
    tips: [
      'Về nhà em hoàn thành phiếu tự luyện để khóa chắc điểm số nhé!', 'Em chú ý kiểm tra kỹ bước biến đổi cuối để đạt điểm tối đa!',
      'Giữ vững nhịp ôn tập này cho kỳ thi sắp tới nhé!', 'Em xem lại các câu đánh dấu sao cô đã chữa trên bảng nhé!',
    ],
  },
};

export const SGK_DAILY_TEMPLATES = {
  kntt: {
    name: 'Kết nối tri thức',
    lines: [
      'Toán (KNTT): Ôn tập phép cộng, trừ có nhớ và làm bài luyện tập trang 54 SGK.',
      'Tiếng Việt (KNTT): Đọc diễn cảm bài đọc tuần này (2 lần) và trả lời câu hỏi cuối bài.',
      'Chuẩn bị ngày mai: Kiểm tra đủ bút mực, thước kẻ, vở bài tập theo thời khóa biểu.',
    ],
  },
  canhdieu: {
    name: 'Cánh Diều',
    lines: [
      'Toán (Cánh Diều): Hoàn thành bài thực hành vận dụng trong Vở bài tập Toán.',
      'Tiếng Việt (Cánh Diều): Luyện đọc trôi chảy bài Góc sáng tạo và rèn viết 4 dòng chữ hoa.',
      'Chuẩn bị ngày mai: Mặc đồng phục gọn gàng và đi học đúng giờ truy bài 7h15.',
    ],
  },
  ctst: {
    name: 'Chân trời sáng tạo',
    lines: [
      'Toán (Chân trời sáng tạo): Ôn bảng tính nhẩm và giải bài toán thực tế cuối bài.',
      'Tiếng Việt (Chân trời sáng tạo): Đọc mở rộng 1 truyện ngắn thiếu nhi và ghi 2 câu cảm nhận.',
      'Chuẩn bị ngày mai: Mang hộp màu vẽ và giấy thủ công cho tiết Hoạt động trải nghiệm.',
    ],
  },
};

export function pickDefaultStudentComment(level = 'tieuhoc', levelCode = 'T', index = 0) {
  if (level === 'mamnon') return MN_DEFAULT_COMMENTS[Math.max(0, index) % MN_DEFAULT_COMMENTS.length];
  return pickNonDuplicateComment(levelCode || 'T', Math.max(0, index));
}

function buildComboFromTriplet(arrA, arrB, arrC, n) {
  const a = arrA[n % arrA.length];
  const s = arrB[Math.floor(n / arrA.length) % arrB.length];
  const w = arrC[Math.floor(n / (arrA.length * arrB.length)) % arrC.length];
  return `${a}, ${s}. ${w}`;
}

export function composeDistinctClassComments(students, level = 'tieuhoc', seedOffset = 0, { avoidCurrent = false } = {}) {
  const off = Math.max(0, Math.floor(Number(seedOffset) || 0));
  const pickNonRepeat = (arrA, arrB, arrC, baseN, st, usedSet) => {
    const total = arrA.length * arrB.length * arrC.length;
    const avoid = new Set([st?.prevComment, avoidCurrent ? st?.comment : ''].map((x) => String(x || '').trim()).filter(Boolean));
    let fallback = '';
    for (let step = 0; step < total; step++) {
      const cand = buildComboFromTriplet(arrA, arrB, arrC, baseN + step);
      if (!avoid.has(cand) && !usedSet.has(cand)) { usedSet.add(cand); return cand; }
      if (!fallback && !avoid.has(cand)) fallback = cand;
    }
    const chosen = fallback || buildComboFromTriplet(arrA, arrB, arrC, baseN + 1);
    usedSet.add(chosen);
    return chosen;
  };
  if (level === 'daythem' || level === 'mamnon') {
    const p = COMMENT_CHIPS[level], used = new Set();
    return students.map((st, idx) => pickNonRepeat(p.openers, p.skills, p.tips, off + idx, st, used));
  }
  const counts = { T: 0, H: 0, C: 0 }, usedByTier = { T: new Set(), H: new Set(), C: new Set() };
  return students.map((st) => {
    const tier = ['T', 'H', 'C'].includes(st?.levelCode) ? st.levelCode : 'T';
    const b = COMMENT_CHIPS.tieuhoc[tier];
    return pickNonRepeat(b.attitude, b.skill, b.wish, off + counts[tier]++, st, usedByTier[tier]);
  });
}

let stockSets = null;
function getExactStockSets() {
  if (stockSets) return stockSets;
  const primary = new Set(), preschool = new Set(MN_DEFAULT_COMMENTS);
  for (const tier of ['T', 'H', 'C']) {
    for (let i = 0; i < 4; i++) primary.add(pickNonDuplicateComment(tier, i));
    const b = COMMENT_CHIPS.tieuhoc[tier];
    for (const x of [...b.attitude, ...b.skill, ...b.wish]) primary.add(x);
    for (const a of b.attitude) for (const s of b.skill) for (const w of b.wish) primary.add(`${a}, ${s}. ${w}`);
  }
  const mn = COMMENT_CHIPS.mamnon;
  for (const c of mn.chips) preschool.add(c);
  preschool.add('Hôm nay con đi học rất ngoan và lễ phép!');
  preschool.add('Con mạnh dạn, ngoan ngoãn và vui vẻ tham gia hoạt động lớp!');
  for (const a of mn.openers) for (const s of mn.skills) for (const w of mn.tips) preschool.add(`${a}, ${s}. ${w}`);
  stockSets = { primary, preschool };
  return stockSets;
}

export function isOppositeLevelStockComment(rawComment, targetLevel) {
  const cur = String(rawComment || '').trim();
  if (!cur) return true;
  const { primary, preschool } = getExactStockSets();
  return targetLevel === 'mamnon' ? primary.has(cur) : preschool.has(cur);
}
