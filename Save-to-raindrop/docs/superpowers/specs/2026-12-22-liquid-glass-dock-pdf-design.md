# Thanh điều khiển Liquid Glass và nút Xuất PDF

Tinh chỉnh (không phải làm lại hẳn) trên nền `2026-12-21-apple-design-restyle-design.md`. Thế giới Apple trong DESIGN.md giữ nguyên cho lớp nội dung. Liquid Glass chỉ áp vào lớp điều khiển.

## Mục đích
Trang trông như ứng dụng iOS 26: phần hướng dẫn chiếm trọn màn hình, các nút chuyển và nút xuất nổi trên nội dung trong một thanh kính. Người dùng xuất cả 4 hướng dẫn thành **một file PDF** để gửi đi, thay vì từng ảnh PNG.

## Hành vi
- **Thanh kính (dock):** nổi ở giữa đáy màn hình, cách đáy 16px (cộng vùng an toàn). Gồm một viên kính chứa 4 tab và một nút **Xuất PDF** tô xanh ngay bên phải. Không còn thanh nút trên cùng.
- **Nhãn tab rút gọn (người dùng đã duyệt):** "TikTok", "YouTube", "Raindrop iPhone/iPad", "Raindrop Desktop", giữ icon như cũ.
- **Tab đang chọn:** nền xanh nhạt `rgba(0,102,204,0.12)`, chữ `#0066cc`. Tab khác: nền trong, chữ `#1d1d1f`.
- **Nút Xuất PDF:** viên thuốc xanh kiểu "glass prominent", có icon tải xuống và chữ "Xuất PDF". Dưới 640px chỉ còn icon, kèm `aria-label="Xuất PDF"`. Khi đang xuất thì bị khóa.
- **Xuất PDF:** một file `huong-dan-luu-link-raindrop.pdf` gồm 4 trang theo đúng thứ tự tab. Mỗi trang là khổ A4, xoay ngang nếu ảnh rộng hơn cao, lề 24pt. Ảnh vẽ lại từ chính SVG đang hiển thị, rộng 2000px, nén JPEG chất lượng 0.92, căn giữa trang. Trong lúc xuất, dòng trạng thái báo "Đang tạo trang i/4…". Xong thì báo "Đã tải huong-dan-luu-link-raindrop.pdf"; lỗi thì báo "Xuất PDF không thành công: <lý do>".
- **Dòng trạng thái:** chữ nhỏ nằm ngay trên dock, ẩn khi trống.
- **Không cuộn dọc** vẫn giữ: tile hướng dẫn chừa khoảng trống phía dưới đúng bằng chiều cao dock.

## Kính trên web (mượn nguyên tắc từ skill liquid-glass, vốn chỉ dành cho SwiftUI)
- Chỉ dùng cho lớp điều khiển (dock). Không dùng cho tile, ảnh hay chữ, và không đặt kính chồng lên kính.
- Vật liệu: nền trắng 55%, `backdrop-filter: blur(24px) saturate(180%)`, viền sáng 1px `rgba(255,255,255,0.7)`, highlight trong ở mép trên, và một bóng mềm có độ lệch `0 8px 32px rgba(0,0,0,0.12)`.
- Nút chính tô màu nhấn. Chỉ một nút được tô.
- `prefers-reduced-transparency: reduce` thì dock thành nền trắng đặc, bỏ blur. `prefers-contrast: more` thì viền đổi sang `#1d1d1f`.

## Xung đột với DESIGN.md (đã quyết)
DESIGN.md cấm bóng trên control và chỉ cho blur ở thanh dính. Theo yêu cầu Liquid Glass, **bóng và viền sáng được phép, nhưng chỉ trên dock**. Mọi nơi khác vẫn theo DESIGN.md: một màu nhấn, bóng duy nhất dưới khung ảnh, không gradient, không hover, font-weight 300/400/600.

## Các cách làm đã cân nhắc (xuất PDF)
| | Cách | Đánh đổi |
|---|---|---|
| **A (chọn)** | Tự viết bộ ghi PDF nhỏ (`src/pdf.js`), nhúng JPEG thẳng vào file (DCTDecode) | Không thêm dependency, chạy offline qua `file://`, test được trong Node |
| B | Nhúng thư viện jsPDF | Mạnh hơn nhưng thêm khoảng 300KB mã ngoài cho một việc đơn giản |
| C | `window.print()` và để người dùng chọn "Lưu thành PDF" | Không cần code nhưng mỗi trình duyệt chia trang khác nhau, và người dùng phải tự thao tác |

## Quyết định
**Người dùng quyết định:** tinh chỉnh; thanh kính nổi ở đáy; nhãn rút gọn; xuất PDF chung một file thay cho xuất PNG.

**Tôi quyết định (có thể sửa):**
- Bỏ hẳn chức năng xuất PNG và trường `fileName` theo từng hướng dẫn, vì chúng không còn được dùng.
- `src/pdf.js` là module thuần (không chạm DOM): `pdfPageLayout(imgW, imgH)` và `buildPdf(pages)`. `app.js` lo phần vẽ canvas và tải file xuống.
- Dưới 640px nút Xuất PDF chỉ còn icon; viên tab cuộn ngang bên trong dock.
