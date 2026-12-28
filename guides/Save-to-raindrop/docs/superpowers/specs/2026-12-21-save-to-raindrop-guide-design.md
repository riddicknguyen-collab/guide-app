# Trang hướng dẫn: lưu link TikTok / YouTube vào Raindrop (iPhone)

## Mục đích
Người xem mở một trang, chọn TikTok hoặc YouTube, rồi làm theo 4 bước để lưu link video vào Raindrop.io.
Mỗi bước là một ảnh chụp thật, có khung màu và border highlight đúng chỗ cần bấm. Các bước xếp từ trái sang phải.
Người dùng cũng muốn xuất hướng dẫn thành ảnh PNG để gửi cho người khác (ví dụ qua Zalo).

## Mục tiêu
- Hai mục riêng, **TikTok** và **YouTube**, chuyển bằng nút. Mỗi lúc chỉ hiện một mục, không gộp chung một trang.
- Mỗi mục có 4 bước xếp ngang, nối bằng mũi tên.
- Mỗi bước dùng một màu riêng, giữ nguyên ở cả hai mục. Mỗi bước có badge số, khung border dày quanh nút cần bấm và một dòng chú thích tiếng Việt.
- Nút **Xuất PNG** tải về ảnh của mục đang xem. Ảnh gồm tiêu đề, 4 bước, khung highlight và chú thích.
- Mở được bằng cách bấm đúp file HTML (`file://`), không cần server, không cần mạng.
- Xem được trên điện thoại: hàng 4 bước cuộn ngang.

## Không làm (non-goals)
- Android, hoặc ngôn ngữ khác ngoài tiếng Việt.
- Các mẹo ngoài 4 bước. Ví dụ, "thêm Raindrop vào danh sách chia sẻ" chưa được kiểm chứng nên không đưa vào.
- Backend, tài khoản, hoặc lưu dữ liệu.

## Tiêu chí thất bại (anti-goals)
- Khung highlight lệch khỏi nút thật khi thu phóng.
- PNG xuất ra khác với những gì hiển thị trên trang, hoặc xuất lỗi khi mở từ `file://`.
- Trang trông như đồ AI sinh ra: gradient tím, emoji làm nhãn, hiệu ứng thừa.

## Ràng buộc
- Ảnh gốc: 4 ảnh TikTok (1179×2556, giao diện sáng) và 4 ảnh YouTube (738×1600, giao diện tối), nằm trong `docs/*.zip`.
- Ảnh gốc có thanh trạng thái (giờ, pin, sóng), cần cắt bỏ.

## Các cách dựng đã cân nhắc
| | Cách | Đánh đổi |
|---|---|---|
| **A (đã chọn)** | HTML tĩnh. Lớp SVG phủ lên ảnh thật, viewBox bằng đúng pixel ảnh gốc | Khung luôn khớp khi thu phóng. Tọa độ khai báo trong một khối dữ liệu. Phải tự lo xuất PNG |
| B | Script vẽ sẵn khung lên PNG, trang chỉ hiển thị ảnh | Dễ gửi từng ảnh nhưng khó sửa, chữ không chọn được |
| C | Một infographic SVG duy nhất kiểu figcraft | Đúng nghĩa wireframe nhất nhưng không co giãn tốt trên điện thoại |

Chọn A vì trang để người khác mở xem. Ảnh PNG xuất thêm từ chính trang này.

## Các quyết định
**Người dùng quyết định:**
- Cách A.
- Hai mục tách riêng, chuyển bằng nút.
- Có nút Xuất PNG.

**Tôi quyết định (có thể sửa):**
- Một file `index.html` tự chứa. Ảnh đã cắt thanh trạng thái, thu nhỏ và nhúng dạng base64. Lý do: canvas bị chặn xuất PNG nếu ảnh nạp từ `file://`. Nhúng base64 thì cả xuất PNG lẫn gửi file qua lại đều không cần server.
- Mục mở đầu là TikTok.
- Cách xuất PNG: ưu tiên cách không cần thư viện ngoài. Nếu cần thư viện, nhúng trực tiếp vào file. Người làm kế hoạch chọn cách cụ thể.
- Ảnh xuất ra độ rộng khoảng 2000px, nền trắng.
- 4 màu bước, cần đủ tương phản trên cả ảnh sáng (TikTok) và tối (YouTube): cam, xanh dương, xanh lá, tím. Có thể đổi khi thấy ảnh thật.
- Chú thích 4 bước, dùng chung cho cả hai mục:
  1. Bấm **Chia sẻ**.
  2. Bấm **More**.
  3. Bấm **Raindrop.io**.
  4. Bấm **Save**.
- Dưới bước 4 của TikTok có ghi chú một dòng: tiêu đề lưu ra là "TikTok - Make Your Day" và ô ảnh bìa trống. Đây là điều thấy trong ảnh chụp. Người dùng có thể thêm ghi chú hoặc tag trước khi Save.
- Vị trí khung highlight: tôi đo từ ảnh gốc khi làm, rồi kiểm tra bằng ảnh chụp trang thật (chụp màn hình và kiểm tra khung có trùng nút không).

## Việc còn lại cho người làm
- Chọn cách xuất PNG cụ thể.
- Chọn font và bố cục chi tiết, theo hướng gọn và không gây cảm giác "AI sinh ra".
- Kiểm tra trên điện thoại: hàng 4 bước cuộn ngang, nút bấm đủ lớn.
