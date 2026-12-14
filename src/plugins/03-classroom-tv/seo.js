export default {
  pluginId: 'classroom-tv',
  slugs: {
    vi: 'tro-choi-chieu-tv-lop-hoc-dua-vit-hop-qua-bi-mat',
    en: 'interactive-classroom-tv-duck-race-mystery-box-timer',
  },
  mcpTool: {
    name: 'run_classroom_tv_interactive_tools',
    description: 'Launch 55-inch classroom TV interactive activities: attendance-aware duck race picker, mystery gift warm-up boxes, calm noise meter, and 4-team scoreboard.',
  },
  vi: {
    metaTitle: 'Trò Chơi Chiếu TV Lớp Học: Đua Vịt Gọi Tên, Hộp Quà Bí Mật & Đèn Trật Tự | MinhTiLab Edu',
    metaDesc: 'Công cụ chiếu TV 55 inch miễn phí cho giáo viên Tiểu học và Mầm non: Đua vịt gọi tên học sinh có mặt, mở Hộp quà bí mật khởi động tiết học, Đèn đo tiếng ồn và Đồng hồ tín hiệu.',
    h1: 'Bộ Công Cụ Chiếu TV 55 Inch Trên Lớp: Đua Vịt Gọi Tên, Hộp Quà Khởi Động & Đèn Trật Tự',
    answerFirst:
      'Tab Chiếu TV Lớp của MinhTiLab Edu kết nối trực tiếp với danh sách điểm danh hằng ngày để tổ chức trò chơi Đua vịt gọi tên học sinh đang có mặt không lặp lại, mở 6 Hộp quà bí mật khởi động 5 phút đầu giờ, bật Đồng hồ 6 tín hiệu lớp học kèm Đèn trật tự Micro và bảng điểm thi đua 4 Tổ ngay trên màn hình TV lớp.',
    specs: [
      ['Đua Vịt Gọi Tên Thông Minh', 'Tự lọc học sinh có mặt hôm nay, chống gọi trùng và cộng Sao khen thưởng 1 chạm'],
      ['Hộp Quà Bí Mật Khởi Động', '6 hộp quà màu sắc kèm kho câu đố Toán, Tiếng Việt, Mầm non & ô tự soạn'],
      ['Tín Hiệu & Đèn Trật Tự', '6 thẻ tín hiệu lớp học chữ cực lớn, đồng hồ đếm ngược và đo độ ồn êm dịu'],
      ['Tháp Thi Đua 4 Tổ', 'Cộng điểm trực tiếp cho Tổ 1–4 lưu tự động trên máy cô, không cần đăng nhập'],
    ],
    faqs: [
      ['Trò chơi Đua vịt có gọi nhầm vào học sinh nghỉ phép hôm nay không?', 'Không. Hệ thống tự động đọc bảng điểm danh ngày hôm nay ở mục Lớp Của Cô và chỉ đưa những bé đang có mặt vào đường đua.'],
      ['Cô giáo có thể tự dán câu hỏi ôn bài cũ của lớp mình vào Hộp quà bí mật không?', 'Có. Cô chỉ cần gõ mỗi dòng theo mẫu Câu hỏi | Đáp án hoặc chọn sẵn bộ câu hỏi Toán, Tiếng Việt và Đố vui Mầm non.'],
      ['Đèn đo tiếng ồn bằng Micro có gửi âm thanh lớp học lên mạng không?', 'Tuyệt đối không. Web Audio chỉ đo cường độ âm lượng ngay trong RAM trình duyệt để bật đèn Xanh - Vàng và tắt ngay khi cô chuyển trang.'],
    ],
  },
  en: {
    metaTitle: '55-Inch Classroom TV Tools: Duck Race Picker, Mystery Gift Quiz & Calm Timer | MinhTiLab Edu',
    metaDesc: 'Zero-login interactive classroom TV dashboard for primary and preschool teachers featuring an attendance-linked duck race name caller, 6 mystery quiz boxes, and signal timer.',
    h1: 'Interactive 55-Inch Classroom TV Suite: Duck Race Caller, Mystery Boxes & Calm Noise Meter',
    answerFirst:
      'The MinhTiLab Edu Classroom TV plugin links directly to live daily attendance in local IndexedDB to run a non-repeating Duck Race random student picker, a 6-box Mystery Gift warm-up quiz, a high-visibility 6-signal classroom countdown timer, an in-browser Web Audio calm meter, and a 4-team competition scoreboard.',
    specs: [
      ['Attendance-Aware Duck Race', 'Automatically excludes absent students and avoids repeat calls until reset'],
      ['6-Box Mystery Warm-Up', 'Built-in Math, Vietnamese, and Preschool riddle banks plus custom Q&A paste'],
      ['Signal Cards & Timer', 'High-contrast 55-inch TV activity signals with 2–15 minute countdown presets'],
      ['Privacy-First Calm Meter', '100% local Web Audio RMS level meter with zero audio recording or upload'],
    ],
    faqs: [
      ['Does the Duck Race skip students marked absent today?', 'Yes, it reads the active class attendance store and includes only present students.'],
      ['Can teachers enter custom review questions for Mystery Gift Boxes?', 'Yes, teachers can paste Question | Answer lines directly and save them locally per class.'],
      ['Is microphone audio ever recorded or transmitted?', 'Never. Amplitude is computed locally via AnalyserNode in browser RAM and released immediately on stop.'],
    ],
  },
};
