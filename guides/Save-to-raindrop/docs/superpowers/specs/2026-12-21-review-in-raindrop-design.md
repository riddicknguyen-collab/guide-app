# Mục "Xem lại trên Raindrop" và icon trên các nút chuyển

Bổ sung cho `2026-12-21-save-to-raindrop-guide-design.md`. Các ràng buộc của design doc gốc vẫn giữ nguyên, trừ các điểm sửa ở mục "Khác với design doc gốc".

## Mục đích
Sau khi lưu link TikTok hoặc YouTube vào Raindrop, người xem biết cách mở lại video đã lưu trong app Raindrop trên iPhone. Ba nút chuyển có icon để nhận ra nhanh nền tảng.

## Hành vi
- Nút chuyển thứ ba: **Xem lại trên Raindrop**. Cả ba nút (TikTok, YouTube, Xem lại trên Raindrop) có icon nhỏ đứng trước nhãn: logo TikTok, logo YouTube, logo Raindrop.
- Mục mới có **2 bước** xếp ngang, nối bằng mũi tên:
  1. Bấm **All items** (khung highlight quanh dòng "All items" ở màn hình chính của app).
  2. Bấm vào **video vừa lưu** (khung highlight quanh **một mục** đầu tiên trong danh sách, có ảnh bìa, tiêu đề và nguồn `youtube.com`).
- Mục mới dùng đúng kiểu của hai mục kia: màu bước 1 và 2 (cam, xanh dương), badge số, chú thích tiếng Việt, mũi tên nét đứt chạy, viền khung nét đứt chạy vòng quanh, tắt chuyển động khi bật giảm chuyển động.
- Nút **Xuất PNG** xuất mục đang xem: `huong-dan-xem-lai-raindrop.png`, rộng 2000px, nền trắng. Mục này rộng bằng 2 khung điện thoại; hai mục kia xuất ra y như cũ.

## Mục tiêu
- Dựng hướng dẫn với số bước bất kỳ (hiện là 4, 4 và 2), không để số 4 cố định trong code.
- **Không để lộ tên tài khoản Raindrop** ở bất kỳ đâu, kể cả trong dữ liệu ảnh nhúng trong `index.html`.
- Hai mục TikTok và YouTube không đổi: PNG xuất ra nặng đúng 1654762 byte (TikTok) và 1156951 byte (YouTube) như trước.

## Không làm (non-goals)
- Thêm các bước khác ngoài 2 ảnh đã có (bấm vào một mục để xem chi tiết, tìm kiếm, mở collection).
- Che các collection cá nhân trong ảnh màn hình chính (chỉ che tên tài khoản).
- Android; tải icon từ ngoài.

## Tiêu chí thất bại (anti-goals)
- Tên tài khoản còn đọc được ở trang, ở PNG, hoặc trong ảnh nhúng của file.
- Hai mục cũ đổi hình hoặc đổi kích thước PNG.
- Ba nút làm trang cuộn ngang trên màn hình 390px.
- Icon bị méo, bị cắt góc xấu, hoặc không thấy rõ khi nút đang được chọn (nền tối).

## Khác với design doc gốc
- Design doc gốc nói "4 bước" ở mọi chỗ. Giờ mỗi hướng dẫn tự khai báo số bước của nó.
- Không dùng thanh che vẽ trong SVG như đã trình bày lúc đầu. Sơn thẳng vào file ảnh `assets/raindrop-1.jpg` (xem mục "Các quyết định").

## Các cách đã cân nhắc (cho việc che tên tài khoản)
| | Cách | Đánh đổi |
|---|---|---|
| A | Thanh che vẽ trong SVG | Dễ làm nhưng ảnh gốc vẫn nằm trong `index.html`, tách ra là thấy tên |
| **B (đã chọn)** | Sơn thẳng lên ảnh trong `assets/` trước khi nhúng | Tên không còn ở bất kỳ đâu. Không cần thêm tính năng cho SVG |

## Các quyết định
**Người dùng quyết định:** hướng thiết kế ở mục "Hành vi"; thêm "đánh dấu nhấn vào 1 mục để xem" (khung highlight quanh một mục ở bước 2); che tên tài khoản (đề xuất đã được duyệt).

**Tôi quyết định (có thể sửa):**
- Icon TikTok và Raindrop cắt từ chính ảnh chụp `assets/tiktok-3.jpg` (bảng chia sẻ iOS có sẵn hai biểu tượng app này), lưu thành PNG 96×96 và nhúng vào file. Icon YouTube vẽ bằng SVG nhúng thẳng trong nút. Icon bo góc bằng CSS.
- Khung bước 1 ở "All items" bao cả dòng (biểu tượng, chữ, số 1.659). Khung bước 2 bao một mục đầu danh sách (mục YouTube mới nhất trong ảnh).
- Chú thích bước 2: "Bấm vào **video vừa lưu**".
- Cho phép các nút chuyển tự xuống dòng trên màn hình hẹp.
- Màu nền để sơn che tên: lấy đúng màu nền của vùng đó trong ảnh.

## Việc còn lại cho người làm
- Tinh chỉnh tọa độ hai khung highlight mới cho khớp ảnh.
- Kích thước icon trên nút và khoảng cách với nhãn.
- Chọn cách tránh chú thích bước 2 tràn ra ngoài khung hình nếu dài hơn khung điện thoại.
