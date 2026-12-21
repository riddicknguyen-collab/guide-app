# AGENTS.md

Guide App: các trang hướng dẫn tĩnh bằng tiếng Việt, mỗi hướng dẫn là một thư mục con (hiện có `Save-to-raindrop/`). Trang gốc `index.html` là hub liệt kê các hướng dẫn.

## Lệnh

Chạy trong thư mục của hướng dẫn (`Save-to-raindrop/`):

- `npm test` — `node --test tests/`, không có dependency ngoài.
- `npm run build` — ghép `src/` + `assets/` thành `index.html`.

## Quy ước không hiển nhiên

- `Save-to-raindrop/index.html` là **sản phẩm build**, một file tự đủ (CSS, JS, ảnh base64 nhúng sẵn) và được commit. Sửa `src/` hoặc `assets/`, chạy `npm run build`, rồi commit cả `index.html`. Không sửa tay file này.
- Template `src/index.template.html` dùng dấu thay thế `<!--STYLE-->`, `<!--IMAGES-->`, `<!--ICON:tên-->`, `<!--SCRIPT:tên.js-->`. Thêm script mới thì thêm tên vào `SCRIPT_FILES` trong `tools/build.js` và dấu thay thế tương ứng.
- Ảnh `assets/*.jpg` thành `window.IMAGES[tên]`; `assets/icon-<tên>.png` thành `<!--ICON:tên-->`.
- Các file `src/*.js` là UMD (chạy cả trong trình duyệt lẫn `node --test`). Giữ dạng `(function (root, factory) {...})`, không dùng `import`/`export`.
- Dữ liệu từng bước hướng dẫn nằm trong `src/guide-data.js`; toạ độ highlight là pixel của ảnh gốc.
- Xuất PDF dùng bộ ghi PDF tự viết (`src/pdf.js`, JPEG nhúng thẳng); không thêm thư viện PDF.
- Giao diện theo `DESIGN.md` (phong cách Apple, một màu tương tác `#0066cc`, không gradient trang trí). Đọc nó trước khi đổi style.
- Nội dung, comment và tên test viết bằng tiếng Việt có dấu; giữ nguyên khi sửa.
- Thêm hướng dẫn mới: tạo thư mục con cùng cấu trúc, rồi sao chép một `<li>` trong `index.html` gốc (có comment hướng dẫn sẵn) và đổi `href`, tiêu đề, mô tả.
- Spec và plan nằm ở `Save-to-raindrop/docs/superpowers/{specs,plans}/`, đặt tên theo ngày.

## Xác minh

Chỉ báo hoàn thành sau khi `npm test` xanh và, nếu đổi `src/` hoặc `assets/`, đã `npm run build` lại.
