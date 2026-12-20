# LESSONS LEARNED — `edu-minhtilab`

> Chỉ lưu quy luật kỹ thuật cốt lõi của dự án (`< 3.000` ký tự). Chốt tự động nằm trong `scripts/test-*.mjs` và `scripts/check-*.mjs`.

## 1. SPA, Service Worker iOS & Mạng chậm
- **Cấm `controllerchange -> location.reload()` & cấm precache `/index.html`:** gây 307 redirect và giật trang về tab đầu trên Safari/CriOS. Giữ `stripRedirect` + `!response.redirected` trong `public/sw.js`.
- **Đồng bộ tab 3 tầng + khóa `renderSeq`:** lưu `sessionStorage` + URL `#hash` trước `await loadPluginViewSafely()`, kèm `isStale: () => seq !== renderSeq` để chunk cũ không ghi đè DOM.

## 2. CSS & Mobile Touch (`360–390px`)
- Thứ tự CSS: `zaui-tokens` → `brightwheel-components` → `studio-utilities` → `print-and-modals`; luật `@media (pointer: coarse)` (`>= 44px`) đặt cuối `print-and-modals.css`.
- `input/select/textarea >= 16px`; đo tràn ngang bằng `scrollWidth <= innerWidth` trên cả WebKit lẫn Chromium.
- Viền control phải `>= 3:1` (WCAG 1.4.11): viền hổ phách dùng `#b45309`, không dùng `#d97706`.
- Toast hợp nhất vào `.edu-undo-bar` khi banner đang hiện (test phải đọc cả `#edu-undo-msg`); không gọi `dismissUndo()` để hiện toast.
- Fixed centering (`left: 50%; transform: translateX(-50%)`) cho hộp chữ nhiều dòng bắt buộc có `width: max-content` + `max-width` và bo góc `<= 12px` (cấm `999px`) để shrink-to-fit không bóp hộp còn 50% viewport; icon đi kèm tiêu đề dài dùng inline (`.u-inline-icon`), cấm `flex-wrap` làm rớt lẻ icon.

## 3. Ảnh bài làm (IndexedDB), Xóa trắng & Hoàn tác
- Mọi thao tác ảnh đi qua hàng đợi tuần tự trong `roster-photo-idb.js`; purge phải gọi SAU `mutateRoster({ undoLabel })` để vào đúng epoch trash; "Gỡ ảnh" và boot GC dùng `recoverable: false`; boot GC chỉ chạy khi đọc IDB thành công.
- Mọi kết nối IndexedDB phải gắn `onversionchange = () => db.close()` và `db.close()` ở mọi nhánh; xóa trắng liên tab bắn khóa ghi qua cả `BroadcastChannel` lẫn `storage` trước khi xóa IDB; script gộp IIFE (`bundle-canvas.mjs`) khóa bằng `new vm.Script` trong `npm test`.
- Số điện thoại sổ mẫu (`SAMPLE_DEMO_PHONES`) luôn bị chặn mở Zalo, không phụ thuộc cờ `isSample`.

## 4. Quy trình Maker → Checker → Push
- Sửa trên working tree sạch đồng bộ `HEAD`; không để file `.zip` trong repo (`git clean -fd` sẽ xóa — sao lưu ra ngoài trước).
- **Vá xong phải audit lại độc lập tới 0:** bản vá đầu tiên (trash ảnh) từng sinh lỗi MEDIUM mới. Sau MỖI bản vá: Fail-before-pass + chạy lại Checker fresh context; chỉ push khi vòng cuối đạt 0 finding mức LOW trở lên.
- Push cần tài khoản GitHub đã đăng nhập trong Git Credential Manager; agent không có tty nên không tự chọn tài khoản được.
