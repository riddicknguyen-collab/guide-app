> **Đã thay thế (2026-12-21):** phần animation theo bước (làm mờ bước, nút Phát lại, khung "thở", badge nảy) đã được gỡ theo yêu cầu. Hiện chỉ còn animation đường line của các mũi tên bằng CSS (`#stage .arrow line`, keyframes `arrow-flow`), tắt khi bật giảm chuyển động. Tài liệu bên dưới chỉ còn giá trị lịch sử.

# Animation nhấn mạnh luồng 4 bước và các chỗ cần bấm

Bổ sung cho `2026-12-21-save-to-raindrop-guide-design.md`. Các ràng buộc của design doc gốc vẫn giữ nguyên.

## Mục đích
Người xem nhìn ra ngay thứ tự các bước và chỗ cần bấm ở mỗi bước, mà không phải tự dò từ trái sang phải.

## Hành vi
- Khi mở trang hoặc đổi tab, hướng dẫn tự chạy **một lượt từ ① đến ④**, mỗi bước khoảng 1,5 giây.
  - Bước đang chạy hiện rõ: khung highlight vẽ viền dần ra, badge nảy nhẹ, chú thích đậm lên.
  - Các bước chưa tới hoặc đã qua mờ đi một nửa.
  - Mũi tên giữa hai bước chạy từ trái sang phải khi chuyển bước.
- Chạy xong, cả 4 bước sáng đủ và khung highlight "thở" nhẹ, lặp lại, để mắt vẫn bị kéo vào chỗ cần bấm.
- Nút **Phát lại** cạnh nút Xuất PNG chạy lại từ đầu. Đổi tab trong lúc đang chạy thì dừng lượt cũ và chạy lượt mới cho mục vừa chọn.
- Trên điện thoại, khung hướng dẫn tự cuộn ngang theo bước đang chạy.
- Người dùng bật "giảm chuyển động" (`prefers-reduced-motion: reduce`): không chạy animation, trang hiện tĩnh với cả 4 bước sáng đủ. Nút Phát lại ẩn đi.

## Mục tiêu
- Animation chỉ chạy trên trang. **PNG xuất ra vẫn tĩnh, đủ 4 bước sáng đủ.**
- Không thêm thư viện. Chỉ dùng CSS và vài dòng JS trong `app.js` và `style.css`.
- Không đổi tọa độ, màu, hay chú thích đã có.

## Không làm (non-goals)
- Xuất GIF hoặc video.
- Điều khiển nâng cao: tạm dừng, tua, đổi tốc độ.
- Âm thanh.

## Tiêu chí thất bại (anti-goals)
- PNG xuất ra thiếu hoặc mờ một phần vì chụp trúng khung hình đang chạy.
- Animation làm trang giật hoặc đẩy bố cục.
- Người bật "giảm chuyển động" vẫn thấy chuyển động.
- Khung highlight mờ hoặc ẩn đi khi animation kết thúc.

## Các cách đã cân nhắc
| | Cách | Đánh đổi |
|---|---|---|
| **A (đã chọn)** | Animation bằng CSS/JS của trang, bám vào các `class` có sẵn trong SVG | PNG không bị ảnh hưởng. Chỉ cần thêm thẻ nhóm và `class` cho từng bước |
| B | Nhúng animation SMIL hoặc CSS vào chính SVG | PNG có thể chụp trúng khung hình đang ẩn. Phải có thêm một bản SVG riêng cho xuất ảnh |
| C | Chỉ hiệu ứng luôn chuyển động (khung nhấp nháy, mũi tên chạy mãi) | Đơn giản hơn nhưng không kể thứ tự các bước |

Chọn A theo đề xuất đã trình bày và được duyệt.

## Các quyết định
**Người dùng quyết định:** hướng A và hành vi ở mục "Hành vi" ở trên.

**Tôi quyết định (có thể sửa):**
- Thời lượng mỗi bước 1,5 giây, tổng một lượt khoảng 6 giây. Nhịp "thở" cuối khoảng 2,4 giây một vòng.
- Điều khiển bằng một thuộc tính `data-step` trên thẻ chứa SVG (giá trị `0` đến `4`, hoặc `done`), JS chỉ đổi thuộc tính này theo thời gian. Phần còn lại do CSS làm.
- Thêm vào SVG: một thẻ nhóm `<g class="step" data-step="n">` quanh ảnh, khung, badge và chú thích của mỗi bước, và `data-arrow="n"` trên mỗi mũi tên. Các thẻ này không có kiểu dáng riêng, nên PNG không đổi.
- Vẽ viền khung highlight bằng `stroke-dasharray`/`stroke-dashoffset` với `pathLength` cố định.

## Việc còn lại cho người làm
- Điều chỉnh đường cong chuyển động và mức mờ (khoảng 0.45) cho dễ nhìn.
- Cách cuộn ngang mượt trên điện thoại (`scrollTo` với `behavior: 'smooth'`, bỏ qua nếu giảm chuyển động).
- Dọn bộ hẹn giờ khi đổi tab hoặc phát lại để không chạy chồng nhau.
