# Mất iPhone — chỉ cuộn bảng checklist

## Yêu cầu

Trang `guides/mat-iphone/index.html` giữ phần trên (tiêu đề, nút Đặt lại/Xuất PDF, tiến độ, ba hành động khẩn cấp và lưu ý) và phần dưới (cảnh báo Tuyệt đối không, các liên kết) luôn trong khung nhìn. Chỉ phần `.board` cuộn dọc.

## Thiết kế

- Trên màn hình, khóa cuộn của tài liệu. Thẻ `.sheet` là flex theo chiều dọc, chiều cao theo viewport động (`100dvh`, dự phòng `100vh`). Các phần cố định không co; bảng chiếm chiều cao còn lại với `min-height:0`, `overflow-y:auto` và chặn truyền cuộn ra ngoài.
- Giữ 4 cột desktop và thứ tự dọc trên mobile. Dải tiêu đề, ba hành động, cảnh báo và liên kết vẫn có mặt; trên màn hẹp hoặc ngang thấp giảm khoảng cách, giữ nội dung không đổi. Tôn trọng safe area trên thiết bị di động.
- Cho phép focus bảng qua bàn phím. Liên kết khẩn cấp tiếp tục nhảy đến đúng nhóm trong bảng; giữ checkbox, lưu trạng thái, thu gọn, đặt lại và tải PDF.
- Chỉ áp dụng quy tắc khóa cuộn cho `@media screen`. Chế độ in A4 và trình sinh PDF không bị giới hạn chiều cao.
- Giữ metadata Open Graph/thumbnail và không đổi nội dung hay các hướng dẫn khác.

## Tiêu chí nghiệm thu

1. Tại 1440×900, 390×844, 375×667 và điện thoại ngang, cuộn bảng mà vị trí tiêu đề/cảnh báo không đổi; tài liệu không cuộn.
2. Nhấp ba liên kết khẩn cấp nhảy đúng thẻ trong bảng. Checkbox và tiến độ vẫn chạy.
3. Source template và HTML build khớp; bộ test và build Vercel xanh; kiểm tra bản deploy production.
