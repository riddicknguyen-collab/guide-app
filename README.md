# Guide App

Bộ trang hướng dẫn tiếng Việt, mỗi trang là một file HTML tự đủ, mở trực tiếp bằng trình duyệt, không cần máy chủ.

## Các hướng dẫn

| Hướng dẫn | Nội dung | Mở |
| --- | --- | --- |
| Lưu link vào Raindrop | Lưu link TikTok, YouTube vào Raindrop và xem lại trên iPhone/iPad, Desktop. Có nút xuất toàn bộ hướng dẫn thành một file PDF. | [`Save-to-raindrop/index.html`](Save-to-raindrop/index.html) |

Trang [`index.html`](index.html) ở thư mục gốc là hub liệt kê các hướng dẫn.

## Cấu trúc

```
index.html                  Hub: danh sách các hướng dẫn
DESIGN.md                   Hệ thống thiết kế (phong cách Apple)
Save-to-raindrop/
  index.html                Sản phẩm build, không sửa tay
  src/                      Mã nguồn: template, style, dữ liệu, render SVG, xuất PDF
  assets/                   Ảnh chụp màn hình và icon
  tests/                    Test cho node --test
  tools/build.js            Script ghép src/ + assets/ thành index.html
  docs/superpowers/         Spec và plan của từng tính năng
```

## Phát triển

Cần Node.js (dùng `node --test` tích hợp sẵn), không cần cài thêm package.

```bash
cd Save-to-raindrop
npm test          # chạy toàn bộ test
npm run build     # sinh lại index.html từ src/ và assets/
```

Sau khi sửa `src/` hoặc `assets/`, chạy `npm run build` và commit cả `index.html` đã sinh.

## Thêm hướng dẫn mới

1. Tạo thư mục con mới theo cấu trúc của `Save-to-raindrop/`.
2. Trong `index.html` gốc, sao chép một thẻ `<li>` và đổi `href`, tiêu đề, mô tả.
