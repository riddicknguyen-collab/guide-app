# Mục "Xem lại trên Raindrop Desktop" và đổi tên mục iPhone/iPad

Bổ sung cho `2026-12-21-apple-design-restyle-design.md` (kiểu Apple, không cuộn dọc) và `2026-12-21-review-in-raindrop-design.md`. Mọi ràng buộc trong hai tài liệu đó vẫn giữ.

## Mục đích
Người dùng máy tính biết cách mở lại video đã lưu trong Raindrop bản web, giống mục đã có cho iPhone/iPad.

## Hành vi
- Tab thứ ba đổi tên: **Xem lại trên Raindrop iPhone/iPad**. Tab thứ tư mới: **Xem lại trên Raindrop Desktop**. Cả hai dùng icon Raindrop.
- Mục mới có **2 bước** từ hai ảnh chụp trình duyệt (`docs/Screenshot 2026-12-21 163441.zip`):
  1. Bấm **Raindrop** trên thanh dấu trang (khung highlight quanh chip Raindrop, ảnh 571×316).
  2. Bấm **All bookmarks** (khung highlight quanh mục đó ở thanh bên, ảnh 767×572).
- Chú thích bước: "Bấm **Raindrop**" và "Bấm **All bookmarks**". Tiêu đề: "Xem lại video đã lưu trên Raindrop"; phụ đề: "Làm trên máy tính · 2 bước". Phụ đề mục iPhone/iPad đổi thành "Làm trên iPhone/iPad · 2 bước".
- Nút Xuất PNG xuất ra `huong-dan-xem-lai-raindrop-desktop.png` (2000px, nền trắng). Tên file mục iPhone/iPad giữ `huong-dan-xem-lai-raindrop.png`.

## Mục tiêu
- Hai ảnh nằm ngang, khác kích thước nhau, nên mỗi bước có kích thước ảnh riêng và mỗi hướng dẫn có chiều rộng khung riêng (mục desktop 600 đơn vị, các mục cũ vẫn 360).
- **Không để lộ tên tài khoản Raindrop** (đang hiện ở góc trên trái ảnh 2): sơn che thẳng vào file ảnh trong `assets/` trước khi nhúng, như đã làm với ảnh iPhone.
- Ba mục cũ ra SVG y hệt trước thay đổi (ngoại trừ phụ đề mục iPhone/iPad).

## Không làm
- Che các collection cá nhân hiển thị trong ảnh 2; thêm ghi chú "video mới nằm trên cùng" (danh sách trong ảnh không có video để chứng minh).
- Tạo icon riêng cho Desktop; sửa tiêu đề mục iPhone/iPad (thêm chữ sẽ tràn khung 930 đơn vị).

## Tiêu chí thất bại
- Tên tài khoản còn đọc được trong ảnh nhúng, trang hoặc PNG.
- Ba mục cũ đổi hình; trang cuộn dọc ở bất kỳ tab nào; xuất PNG báo lỗi "ảnh chưa được vẽ" do ảnh desktop có nhiều vùng trắng.
- Khung highlight lệch khỏi chip Raindrop hoặc mục All bookmarks.

## Các cách làm đã cân nhắc
| | Cách | Đánh đổi |
|---|---|---|
| **A (chọn)** | Mỗi bước tự khai báo kích thước ảnh (`step.image`), mỗi hướng dẫn tùy chọn `frameWidth`. Khung căn giữa theo chiều dọc trong hàng | Một mã vẽ chung, ba mục cũ không đổi, thêm hướng dẫn mới chỉ là dữ liệu |
| B | Nhân đôi mã vẽ riêng cho mục desktop | Nhanh nhưng hai bản mã lệch dần |

## Quyết định
**Người dùng quyết định:** hướng thiết kế trên (hai bước, khung rộng riêng, tên tab, tên file PNG).

**Tôi quyết định (có thể sửa):**
- Bỏ `guide.image`, thay bằng `step.image` ({width, height, cropTop}) do hàm `steps()` điền. `cropTop` của hai ảnh desktop là 0 (giữ cả thanh tab và thanh dấu trang để người xem định vị).
- `RenderSvg.frameRects(guide)` trả về `[{x, y, width, height}]` của từng khung; `app.js` dùng nó thay vì tự lặp công thức.
- Kiểm tra "ảnh chưa được vẽ" trong `app.js` quét toàn bộ lòng khung (trừ viền 12 đơn vị) thay vì chỉ điểm giữa: ảnh desktop có tâm màu trắng nên cách cũ sẽ báo nhầm.
- Id hướng dẫn: `raindrop-desktop`; khóa ảnh `raindrop-desktop-1`, `raindrop-desktop-2`; file `assets/raindrop-desktop-1.jpg`, `-2.jpg` (chuyển từ PNG, chất lượng 92).
- Tọa độ highlight ước lượng từ ảnh: bước 1 `[112, 73, 86, 30]`, bước 2 `[6, 164, 288, 36]`; chỉnh lại sau khi nhìn ảnh thật.
- Chiều cao hàng = khung cao nhất; khung thấp hơn căn giữa (`Math.round`); mũi tên ở giữa hàng.
