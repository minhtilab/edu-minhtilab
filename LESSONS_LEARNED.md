# LESSONS LEARNED — `edu-minhtilab`

> Chỉ lưu quy luật kỹ thuật cốt lõi đặc thù của dự án (`< 3.000` ký tự). Các chốt tự động đã được khóa cứng trong `scripts/test-*.mjs` và `scripts/check-*.mjs`.

## 1. Điều hướng SPA, Service Worker iOS & Chống Đua Mạng Chậm
- **Cấm `controllerchange -> location.reload()` & cấm precache `/index.html`:** Trên Chrome iOS (`CriOS`/WKWebView) và Safari, precache `/index.html` gây 307 redirect, còn `controllerchange` nổ trễ 2–4s sau khi tải precache sẽ giật trang quay về tab đầu đúng lúc giáo viên vừa chạm nút. Luôn giữ `stripRedirect` + `!response.redirected` trong `public/sw.js` và để SW mới tiếp quản êm ở phiên sau.
- **Đồng bộ Tab 3 Tầng + Khóa `renderSeq`:** Mọi thao tác chuyển tab SPA bắt buộc lưu `sessionStorage` (`edu_active_tab`) và đồng bộ URL `#hash` (`history.pushState` / `replaceState` / `popstate`, không gọi `pushState` ngược trong `popstate`) ngay trước `await loadPluginViewSafely()`, kèm khóa `const seq = ++renderSeq` (`isStale: () => seq !== renderSeq`) để mạng 4G chậm bấm chuyển tab nhanh không bị chunk cũ ghi đè DOM hoặc `activeUnmount`.
- **Tách link tài liệu tĩnh khỏi thanh công cụ hằng ngày:** Không đặt nút `EN` trần trên `.edu-topbar` dễ làm giáo viên bấm nhầm văng khỏi phiên làm việc; đặt tại chân mục **Cài Đặt** với nhãn rõ `Docs EN (English Spec)`.

## 2. CSS Cascade & Mobile Touch (`360px–390px`, `@media (pointer: coarse)`)
- **Thứ tự nạp 4 file CSS trong `index.html`:** `zaui-tokens.css` → `brightwheel-components.css` → `studio-utilities.css` → `print-and-modals.css`. Luật `@media (pointer: coarse)` ép vùng chạm `>= 44x44px` bắt buộc đặt ở cuối `print-and-modals.css` (trước `@media print`) để không bị utility phía sau ghi đè.
- **Chống tràn ngang & Auto-Zoom iOS:** Mọi `input, select, textarea` phải `font-size >= 16px`; `.bw-student-row` dưới `680px` xếp dọc 2 tầng (thông tin học sinh 100% hàng trên, cụm nút hàng dưới có `max-width: 100%; min-width: 0`); khi đo bằng Playwright `isMobile: true` phải so `scrollWidth` và `innerWidth` với `expectedVw` trên cả Apple WebKit và Chromium.
- **Vòng đời `Undo` nổi (`CLS = 0`) & `Toast` không triệt tiêu nhau:** Cờ `fresh` hợp nhất Toast vào `.edu-undo-bar` bắt buộc tự hết hạn ở `queueMicrotask` (tránh thao tác xóa không bắn toast bị toast cảnh báo ở lượt bấm sau ghi đè chữ), và mọi Toast chỉ-đọc/cảnh báo phải xếp chồng nổi phía trên `.edu-undo-bar` thay vì gọi `dismissUndo()` làm mất snapshot `Hoàn tác`.

## 3. Phối hợp Working-Tree Maker → Tab-Bridge Checker/Pusher
- Tab Coder sửa trực tiếp trên `working tree` sạch đồng bộ `HEAD` mới nhất (tuyệt đối không nén `.zip` bỏ vào thư mục repo gây bẩn `git status` hoặc đè cấu hình hạ tầng), chạy xanh `npm run check:arch && npm test && npm run build`, rồi xuất **Biên bản Bàn giao Trung lập** ở bong bóng cuối để Tab Hạ tầng/Checker thu bài qua `tab-bridge` kiểm toán độc lập và push/deploy.
