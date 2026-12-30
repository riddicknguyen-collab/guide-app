# Kế hoạch cố định khung trên/dưới trang Mất iPhone

**Spec:** `docs/superpowers/specs/2026-12-30-mat-iphone-board-scroll-design.md`

- [x] Xác định cấu trúc `.sheet` và các phần tử trước/sau `.board`; kiểm tra CSS responsive, in và hành vi liên kết.
- [x] Thêm kiểm thử cho khung theo viewport, vùng cuộn duy nhất và phạm vi screen.
- [x] Sửa template HTML/CSS; không thay đổi dữ liệu, JavaScript xử lý checklist và PDF.
- [x] Build lại trang và chạy test hướng dẫn, test trang chủ, build Vercel.
- [ ] Kiểm tra cuộn bảng và bố cục trên desktop/mobile bằng trình duyệt nếu khả dụng; commit và xác minh với domain production.
