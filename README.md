# Guide App

Bộ trang hướng dẫn tiếng Việt, mỗi trang là một file HTML tự đủ, mở trực tiếp bằng trình duyệt, không cần máy chủ.

## Các hướng dẫn

| Hướng dẫn | Nội dung | Mở |
| --- | --- | --- |
| Lưu link vào Raindrop | Lưu link TikTok, YouTube vào Raindrop và xem lại trên iPhone/iPad, Desktop. Có nút xuất toàn bộ hướng dẫn thành một file PDF. | [`guides/Save-to-raindrop/index.html`](guides/Save-to-raindrop/index.html) |
| Quy trình xử lý khi mất iPhone | Checklist 5 giai đoạn, bảo vệ thiết bị và tài khoản, in PDF A4 ngang. | [`guides/mat-iphone/index.html`](guides/mat-iphone/index.html) |

Trang [`index.html`](index.html) ở thư mục gốc là trang chủ: chọn thư mục ở khung trái, xem hướng dẫn dạng List hoặc Card ở khung phải.

## Cấu trúc

```
index.html                  Trang chủ, sản phẩm build, không sửa tay
guides.json                 Cây thư mục và danh sách hướng dẫn của trang chủ
src/, tools/, tests/        Mã nguồn, script build và test của trang chủ
docs/superpowers/           Spec và plan của trang chủ
DESIGN.md                   Hệ thống thiết kế (phong cách Apple)
guides/                      Thư mục chung cho tất cả hướng dẫn
  Save-to-raindrop/
    index.html               Sản phẩm build
    src/, assets/            Mã nguồn và hình ảnh
    tools/, tests/, docs/    Build, test và tài liệu
  mat-iphone/
    index.html               Sản phẩm build (HTML tự đủ)
    src/index.template.html  HTML nguồn, có CSS và JS nhúng
    tools/, tests/           Build và test
Save-to-raindrop/index.html  Chuyển hướng giữ tương thích link cũ
```

## Phát triển

Cần Node.js (dùng `node --test` tích hợp sẵn), không cần cài thêm package.

```bash
cd guides/Save-to-raindrop
npm test          # chạy toàn bộ test
npm run build     # sinh lại index.html từ src/ và assets/
```

Trang chủ có cùng hai lệnh, chạy ở thư mục gốc. Hướng dẫn iPhone cũng có hai lệnh này trong `guides/mat-iphone/`.

Sau khi sửa `guides.json`, `src/` hoặc `assets/`, chạy `npm run build` và commit cả `index.html` đã sinh.

## Thêm hướng dẫn mới

1. Tạo thư mục con mới bên trong `guides/` theo cấu trúc của một hướng dẫn hiện có. Bắt buộc tạo thumbnail riêng `og-image.jpg` (JPEG 1200 × 630 px) cùng thư mục với `index.html` và khai báo đầy đủ Open Graph/Twitter Card trong template nguồn theo [AGENTS.md](AGENTS.md).
2. Trong `guides.json`, thêm một mục vào `guides`:

   ```json
   { "title": "Tên", "description": "Mô tả ngắn", "href": "guides/Thu-muc/index.html", "folder": "raindrop" }
   ```

   `folder` là `id` của một thư mục trong `folders`. Thêm nhóm mới bên trong `folders` của thư mục chung `huong-dan`; lồng thư mục con bằng `folders` bên trong nó.
3. Chạy `npm run build` ở thư mục gốc. Nếu dữ liệu sai, lệnh báo lỗi và giữ nguyên trang cũ.

## Triển khai lên Vercel

Repo đã có `vercel.json` cấu hình build và thư mục đầu ra. Chọn repo này, Root Directory là thư mục gốc; Vercel sẽ dùng `npm run build:vercel` và xuất các trang tự đủ vào `public/`. Trang chủ, đường dẫn mới trong `guides/` và đường dẫn chuyển hướng cũ được giữ nguyên. Build chỉ xuất bản các thumbnail `og-image.jpg` được phép; thiếu ảnh hoặc metadata sai sẽ làm build thất bại. Không cần commit thư mục `public/`.

Kiểm tra trước khi deploy: `npm test` và `npm run build:vercel`.
