# Sổ Cô Giáo — Sổ Chủ Nhiệm 1-Chạm (`https://edu.minhtilab.com`)

Local-First Classroom Hub PWA dành cho giáo viên **Mầm non**, **Tiểu học** và **Dạy thêm** tại Việt Nam:
- **100% Bảo mật tại máy (0-Byte Student PII Upload)**: Danh sách học sinh, điểm số, ghi chú riêng (`🔒`) và mã VietQR đều xử lý trực tiếp trên trình duyệt (IndexedDB + Offline Service Worker).
- **Mã VietQR Napas247 thuần JS**: Hỗ trợ 26 ngân hàng Việt Nam (chuẩn EMVCo `A000000727` + `QRIBFTTA` + `CRC-16/CCITT-FALSE`, ISO/IEC 18004 QR encoder).
- **Thích ứng 3 cấp học**: Tiểu học (Thông tư 27, 3 bộ SGK, kho >300 nhận xét tổ hợp), Mầm non (chuẩn tăng trưởng WHO LMS 0–228 tháng) và Dạy thêm.
- **Chuẩn kiến trúc MinhTiLab 2026**: `100%` file mã nguồn `<= 220` dòng (`npm run check:arch`), kiểm thử tự động (`npm test`), và đạt **8/8 cổng GEO/SSG/WebMCP** (`npm run build`).
