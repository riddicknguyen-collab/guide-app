# Trang chủ dạng trình duyệt thư mục Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trang chủ gồm cây thư mục 30% và danh sách hướng dẫn 70% (List/Card), sinh từ `guides.json`.

**Architecture:** `src/catalog.js` là lõi thuần (kiểm tra, lọc, đường dẫn thư mục), dùng chung cho build và trình duyệt. `src/app.js` chỉ dựng DOM. `tools/build.js` đọc file, kiểm tra và nhúng mọi thứ vào `index.html`.

**Tech Stack:** HTML/CSS/JS thuần, `node --test`, không dependency.

**Spec:** `docs/superpowers/specs/2026-12-22-homepage-folder-explorer-design.md`

## Global Constraints

- `index.html` gốc là sản phẩm build, tự đủ, mở được bằng `file://`, không gọi mạng.
- `src/*.js` không dùng `import`/`export`; `catalog.js` theo dạng UMD.
- Màu trong `DESIGN.md`, một màu tương tác `#0066cc`; không gradient, không `box-shadow`, không font-weight 500/700.
- Nội dung, comment, tên test bằng tiếng Việt có dấu.

## Review Focus

- Tên hoặc mô tả chứa `</script>`, `<b>` hay `$&`: hiện nguyên văn, không vỡ trang (test Task 2, kiểm trình duyệt Task 3).
- Sửa `guides.json` mà quên build: test báo đỏ (Task 2).
- JSON sai: build báo lỗi rõ và giữ nguyên `index.html` cũ (Task 2).
- `localStorage` bị chặn: trang vẫn chạy với dạng Card (Task 3).
- Tên dài, thư mục lồng sâu, màn hình hẹp: không cuộn ngang (Task 3).

---

### Task 1: Lõi danh mục

**Files:** Create `package.json`, `src/catalog.js`, `tests/catalog.test.js`

**Interfaces (Produces, global `Catalog`):**
- `validate(data) -> string[]` danh sách lỗi, rỗng nếu hợp lệ
- `guidesIn(data, folderId | null) -> guide[]`; `null` là "Tất cả", gồm cả thư mục con, giữ thứ tự JSON
- `folderPath(data, folderId) -> string[]` tên từ gốc tới thư mục

- [ ] Viết test cho ba hàm, chạy `npm test`, thấy đỏ
- [ ] Viết `catalog.js`, chạy lại, thấy xanh; commit

### Task 2: Dữ liệu và build

**Files:** Create `guides.json`, `tools/build.js`, `src/index.template.html`, `src/style.css`, `src/app.js`, `tests/build.test.js`; Modify `index.html` (sinh ra)

**Interfaces:** Consumes `Catalog.validate`. Produces `render(rootDir) -> string` (ném `Error` khi dữ liệu sai), `build(rootDir) -> đường dẫn`.

- [ ] Viết test: dữ liệu có `</script>` và `$&` đọc lại nguyên vẹn; dữ liệu sai thì ném lỗi và giữ `index.html` cũ; `href` không có file thì ném lỗi; `index.html` đã commit khớp `render`; thấy đỏ
- [ ] Viết build, template, style, app; chạy `npm run build` và `npm test`, thấy xanh

### Task 3: Kiểm trong trình duyệt và tài liệu

**Files:** Modify `AGENTS.md`, `README.md`

- [ ] Mở `index.html` bằng `file://` với dữ liệu thật và dữ liệu thử (lồng 4 cấp, tên dài, thư mục trống, ký tự HTML) ở 1440, 834, 390px: kiểm lọc, mở/thu, List/Card, nhớ dạng xem, bàn phím, tỉ lệ 30/70, không cuộn ngang
- [ ] Cập nhật cách thêm hướng dẫn trong tài liệu; chạy test cả hai thư mục; commit
