# AGENTS.md

Guide App: các trang hướng dẫn tĩnh bằng tiếng Việt, mọi hướng dẫn là một thư mục con trong `guides/` (hiện có `guides/Save-to-raindrop/` và `guides/mat-iphone/`). Trang gốc `index.html` là trang chủ: cây thư mục bên trái, danh sách hướng dẫn bên phải, sinh từ `guides.json`.

## Lệnh

Chạy ở thư mục gốc (cho trang chủ) hoặc trong thư mục của hướng dẫn (`guides/<tên-hướng-dẫn>/`):

- `npm test` — `node --test tests/`, không có dependency ngoài.
- `npm run build` — sinh lại `index.html`: trang chủ từ `guides.json` + `src/`, hướng dẫn từ `src/` + `assets/`.

## Quy ước không hiển nhiên

- `index.html` gốc là **sản phẩm build**, dữ liệu nhúng sẵn để mở được bằng `file://` (trình duyệt chặn `fetch` JSON ở đó). Sửa `guides.json` hoặc `src/` gốc, chạy `npm run build` ở gốc, rồi commit cả `index.html`.
- `guides/Save-to-raindrop/index.html` là **sản phẩm build**, một file tự đủ (CSS, JS, ảnh base64 nhúng sẵn) và được commit. Sửa `src/` hoặc `assets/`, chạy `npm run build`, rồi commit cả `index.html`. Không sửa tay file này.
- Template `src/index.template.html` dùng dấu thay thế `<!--STYLE-->`, `<!--IMAGES-->`, `<!--ICON:tên-->`, `<!--SCRIPT:tên.js-->`. Thêm script mới thì thêm tên vào `SCRIPT_FILES` trong `tools/build.js` và dấu thay thế tương ứng.
- Ảnh `assets/*.jpg` thành `window.IMAGES[tên]`; `assets/icon-<tên>.png` thành `<!--ICON:tên-->`.
- Các file `src/*.js` là UMD (chạy cả trong trình duyệt lẫn `node --test`). Giữ dạng `(function (root, factory) {...})`, không dùng `import`/`export`.
- Dữ liệu từng bước hướng dẫn nằm trong `src/guide-data.js`; toạ độ highlight là pixel của ảnh gốc.
- Xuất PDF dùng bộ ghi PDF tự viết (`src/pdf.js`, JPEG nhúng thẳng); không thêm thư viện PDF.
- Giao diện theo `DESIGN.md` (phong cách Apple, một màu tương tác `#0066cc`, không gradient trang trí). Đọc nó trước khi đổi style.
- Nội dung, comment và tên test viết bằng tiếng Việt có dấu; giữ nguyên khi sửa.
- Thêm hướng dẫn mới: tạo thư mục con bên trong `guides/` cùng cấu trúc, rồi thêm một mục vào `guides` trong `guides.json` (`folder` là `id` của một thư mục trong `folders`) và build lại trang chủ.
- Spec và plan nằm ở `docs/superpowers/{specs,plans}/` (trang chủ) và `guides/Save-to-raindrop/docs/superpowers/{specs,plans}/`, đặt tên theo ngày.

- `guides/mat-iphone/index.html` là sản phẩm build từ `guides/mat-iphone/src/index.template.html` (HTML/CSS/JS/SVG tự đủ); chạy build và test trong thư mục hướng dẫn sau mỗi lần sửa.
- `Save-to-raindrop/index.html` ở gốc chỉ là trang chuyển hướng giữ tương thích đường dẫn cũ, không đặt nội dung hướng dẫn mới ở đó.

## Thumbnail chia sẻ link — bắt buộc

- Mọi trang hướng dẫn nội bộ trong `guides.json` và trang chủ đều phải có ảnh thumbnail riêng, đúng nội dung: JPEG `og-image.jpg`, kích thước chính xác 1200 × 630 px (khuyến nghị dưới 1 MB). Đặt cùng thư mục với `index.html`; giữ chữ tiếng Việt dễ đọc ở kích thước xem trước. Không dùng ảnh chung thay cho ảnh riêng.
- Thêm metadata tĩnh vào `<head>` của **template nguồn**, không thêm bằng JavaScript: `description`, `og:type=website`, `og:locale=vi_VN`, `og:site_name=Rainy Guide`, `og:title`, `og:description`, `og:url`, `og:image`, `og:image:secure_url`, `og:image:type=image/jpeg`, `og:image:width=1200`, `og:image:height=630`, `og:image:alt`, `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`.
- `og:url` là URL chính thức trên `https://guide.rainy.vn/`; `og:image`, `og:image:secure_url` và `twitter:image` phải trỏ đến đúng URL HTTPS tuyệt đối của ảnh JPEG. Trang chuyển hướng cũ dùng lại metadata và thumbnail của trang đích; link ngoài không thuộc phạm vi quy tắc.
- Chạy build hướng dẫn và build trang chủ, commit cả template, HTML đã sinh và ảnh. `npm test` và `npm run build:vercel` phải đạt; build Vercel sẽ dừng nếu thiếu ảnh, ảnh sai kích thước/định dạng hoặc metadata thiếu/sai. Chỉ xuất HTML cùng thumbnail được phép, không xuất mã nguồn.
- Sau deploy, kiểm tra URL trang và ảnh trả HTTP 200, ảnh có Content-Type `image/jpeg`; kiểm tra preview và cache trên nền tảng chia sẻ khi có thể. Không đổi giao diện hoặc chức năng trang chỉ để thêm thumbnail.

## Xác minh

Chỉ báo hoàn thành sau khi `npm test` xanh và, nếu đổi `guides.json`, `src/` hoặc `assets/`, đã `npm run build` lại.
