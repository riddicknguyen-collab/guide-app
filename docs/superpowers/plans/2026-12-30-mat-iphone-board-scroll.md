# Kế hoạch cố định khung trên/dưới trang Mất iPhone

**Spec:** `docs/superpowers/specs/2026-12-30-mat-iphone-board-scroll-design.md`

- [x] Xác định cấu trúc `.sheet` và các phần tử trước/sau `.board`; kiểm tra CSS responsive, in và hành vi liên kết.
- [x] Thêm kiểm thử cho khung theo viewport, vùng cuộn duy nhất và phạm vi screen.
- [x] Sửa template HTML/CSS; không thay đổi dữ liệu, JavaScript xử lý checklist và PDF.
- [x] Build lại trang và chạy test hướng dẫn, test trang chủ, build Vercel.
- [x] Kiểm tra cuộn bảng và bố cục trên desktop/mobile bằng trình duyệt nếu khả dụng; commit và xác minh với domain production.

## Kết quả xác minh

- 110/110 test của trang chủ, Raindrop và Mất iPhone đạt; build Vercel thành công.
- Chrome trên bản production: 1440×900, 390×844, 375×667 và 844×390. Cuộn `.board` làm thay đổi `scrollTop` của bảng, còn `window.scrollY` luôn bằng 0; vị trí header, warning, footer không đổi. Vùng board còn lần lượt khoảng 492, 383, 206 và 118 px.
- Liên kết Khóa ngân hàng nhảy đúng `#group-c` trong bảng, không cuộn tài liệu; các đích của ba hành động được kiểm thử tự động.
- Vercel production READY; HTML tải từ domain chính thức khớp từng byte với bản build. Metadata thumbnail không đổi.
- Chưa kiểm tra trực tiếp Safari/iOS trên thiết bị thật; các kích thước mobile được kiểm tra qua viewport Chrome.
