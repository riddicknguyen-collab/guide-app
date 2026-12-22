# Trang chủ dạng trình duyệt thư mục

Đã duyệt 2026-12-22 (phương án A).

## Mục đích

Thêm và phân loại hướng dẫn mới bằng cách sửa một file JSON, không phải sửa HTML. Người xem tìm hướng dẫn theo thư mục như trong My Computer.

## Phương án đã xét

- **A (đã chọn): sửa JSON rồi chạy `npm run build`.** Dữ liệu nhúng vào `index.html`, nhấp đúp là mở được. Đổi lại, mỗi lần sửa phải chạy một lệnh.
- **B: trang tự đọc JSON khi mở.** Không cần build nhưng phải có hosting hoặc máy chủ cục bộ, vì trình duyệt chặn `fetch` trên `file://`.

## Hành vi

- Hai khung cố định cạnh nhau: trái 30% là cây thư mục, phải 70% là danh sách hướng dẫn. Từ 833px trở xuống, hai khung xếp dọc, cây ở trên.
- Cây: "Tất cả" luôn ở đầu và được chọn sẵn; thư mục lồng nhiều cấp, mở/thu gọn được, mở sẵn; mỗi mục có số hướng dẫn, tính cả thư mục con.
- Chọn thư mục thì khung phải chỉ hiện hướng dẫn trong thư mục đó và mọi thư mục con. Không có hướng dẫn nào thì hiện dòng thông báo.
- Hai dạng xem List và Card. Card là mặc định; trang nhớ dạng đã chọn. List hiện mỗi hướng dẫn trên một dòng gồm tên, mô tả, thư mục.
- Giao diện theo `DESIGN.md`; icon SVG nét, không emoji.

## Dữ liệu: `guides.json`

```json
{
  "folders": [{ "id": "luu-tru", "name": "Lưu trữ", "folders": [{ "id": "raindrop", "name": "Raindrop" }] }],
  "guides": [{ "title": "…", "description": "…", "href": "Save-to-raindrop/index.html", "folder": "raindrop" }]
}
```

Build dừng với thông báo tiếng Việt, không ghi đè `index.html`, khi: hướng dẫn trỏ tới thư mục không tồn tại, thiếu trường bắt buộc, trùng `id` thư mục, hoặc `href` nội bộ không có file (ba điều kiện sau là quyết định khi viết thiết kế).

## Ngoài phạm vi

Tìm kiếm, sắp xếp, sửa JSON ngay trên trang, bật hosting.
