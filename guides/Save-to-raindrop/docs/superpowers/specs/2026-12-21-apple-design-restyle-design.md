# Chỉnh lại giao diện trang hướng dẫn theo DESIGN.md (kiểu Apple)

Nguồn quy tắc: `C:\Users\Duong\VibeCoding\Guide-app\DESIGN.md`. Khi tài liệu này và DESIGN.md khác nhau, DESIGN.md thắng.

## Mục đích
Trang hướng dẫn lưu link vào Raindrop trông gọn, sang và nhất quán với hệ thiết kế trong DESIGN.md, mà vẫn dễ làm theo. Chỉ đổi giao diện, không đổi nội dung hay cách hoạt động.

## Mục tiêu
- Toàn bộ trang (thanh nút, nền, chữ, nút bấm, khung điện thoại) tuân theo DESIGN.md.
- Ảnh PNG xuất ra đổi theo, vì dùng chung một nguồn vẽ với trang.
- Vẫn là một file HTML mở được bằng `file://`, không cần mạng.
- **Không trang nào cuộn dọc** (cả ba tab, desktop lẫn mobile): thanh nút, ảnh hướng dẫn và dòng trạng thái vừa đúng một màn hình. Ảnh co theo chiều cao còn lại.

## Không làm
- Không đổi nội dung 4 bước, chú thích, ảnh chụp, tên file PNG, cách xuất PNG.
- Không thêm thanh `global-nav` đen: trang chưa có nội dung để đặt vào đó.
- Không đổi nền của PNG xuất ra (vẫn trắng).
- Không nhúng font (Inter hay SF Pro): trang chạy offline và PNG không mang font ngoài.
- Không dùng tile tối cho mục YouTube.

## Tiêu chí thất bại
- Còn màu nhấn thứ hai, gradient, hoặc bóng đổ nào ngoài bóng dưới khung điện thoại.
- Còn font-weight 500 hoặc 700 (thang chỉ gồm 300 / 400 / 600 / 700, và theo DESIGN.md, chữ đậm dùng 600).
- Khung highlight lệch nút khi thu phóng, hoặc PNG khác trang.

## Các cách làm đã cân nhắc
| | Cách | Đánh đổi |
|---|---|---|
| **A (chọn)** | Đổi giao diện tại chỗ: khai báo token DESIGN.md thành biến CSS và hằng trong lớp vẽ SVG, giữ cấu trúc trang | Diff nhỏ, test hiện có sửa ít, PNG đổi theo tự động |
| B | Dựng lại bố cục nhiều tile sáng/tối xen kẽ, gồm cả global-nav đen | Giống Apple hơn nhưng thêm nội dung giả, PNG phải trắng nên trang và PNG lệch nhau |

## Quyết định
**Người dùng quyết định:** chỉ một màu xanh cho cả 4 bước; làm đúng quy tắc DESIGN.md.

**Tôi quyết định (có thể sửa):**
- **Màu bước:** mọi bước dùng một màu nhấn. Ảnh nền sáng dùng `primary` #0066cc, ảnh nền tối (YouTube) dùng `primary-on-dark` #2997ff vì khung điện thoại là bề mặt tối. Bước phân biệt bằng badge số 1–4. Bỏ 4 màu cũ.
- **Thanh nút (`sub-nav-frosted`):** dính trên cùng, cao 52px, nền parchment 80% có `saturate(180%) blur(20px)`, viền đáy 1px `rgba(0,0,0,0.08)`. Tab là chip pill (nền trắng, viền hairline 1px; tab đang chọn viền 2px `primary-focus`), chữ 14px. **Xuất PNG** là `button-primary`: nền #0066cc, chữ trắng, pill, đệm 11×22px.
- **Trạng thái nút:** nhấn xuống `transform: scale(0.95)`; focus bàn phím `outline: 2px solid #0071e3`. Không có hover, theo mục "Never document hover". Nút bị khóa dùng chữ `ink-muted-48`.
- **Trang:** nền `canvas-parchment` #f5f5f7. Phần hướng dẫn là một tile trắng sát hai mép, không bo góc, không viền. Chữ chính `ink` #1d1d1f.
- **Không cuộn dọc (yêu cầu của người dùng, thắng quy tắc đệm 80px của DESIGN.md):** `body` cao đúng `100dvh`, xếp cột: thanh nút, tile (chiếm phần còn lại), dòng trạng thái. Tile đệm `12px 24px` (khoảng thở do chính ảnh SVG có margin 60 đơn vị). SVG cao 100% tile; từ 834px trở lên rộng tối đa 100% (vừa cả chiều ngang lẫn dọc, căn giữa); dưới 834px không giới hạn chiều rộng, ảnh cuộn ngang trong tile để chữ vẫn đọc được. Bỏ `maxWidth` inline trong `app.js` vì nó chặn quy tắc này.
- **Chữ:** `"SF Pro Text"` / `"SF Pro Display"` rồi `system-ui, -apple-system, sans-serif`. Tiêu đề trong ảnh 40px/600/1.1, subtitle theo `lead`, chú thích 17px/400 với phần target 600 (không dùng 700), ghi chú 17px, dòng trạng thái 14px, letter-spacing âm theo bảng typography.
- **Khung điện thoại:** bo 18px, viền hairline #e0e0e0, một bóng đổ `rgba(0,0,0,0.22) 3px 5px 30px` (bóng duy nhất của hệ thống). Khung ghi chú bo 18px nền parchment.
- **Highlight:** viền và badge dùng màu nhấn; mũi tên xám `ink-muted-48`. Giữ nét đứt chạy và `prefers-reduced-motion`.
- **Test:** sửa test màu bước trong dữ liệu và test nền thanh nút cho khớp quy tắc mới; thêm test cho các quy tắc cấm (không weight 500/700, không gradient, không màu nhấn thứ hai).

## Việc còn lại cho người làm
Chọn giá trị bố cục SVG cụ thể (margin, cỡ chữ theo đơn vị bố cục, chỗ chừa cho bóng đổ), sau đó chụp trang thật ở desktop và điện thoại để kiểm tra khung highlight vẫn trùng nút. Build lại `index.html` và chạy toàn bộ test.
