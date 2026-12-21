# Thanh kính và Xuất PDF Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đưa các nút chuyển và nút xuất vào một thanh kính nổi ở đáy màn hình, và thay nút Xuất PNG bằng Xuất PDF (cả 4 hướng dẫn chung một file).

**Architecture:** `src/pdf.js` là module thuần, gồm `pdfPageLayout` và `buildPdf`. `app.js` vẽ từng hướng dẫn lên canvas, nén JPEG rồi gọi `buildPdf`. CSS và template thay thanh `.bar` bằng `.dock`.

**Tech Stack:** HTML/CSS/JS thuần, `node --test`, `node tools/build.js`. Nhánh `liquid-glass-pdf-export`.

**Spec:** `docs/superpowers/specs/2026-12-22-liquid-glass-dock-pdf-design.md`

## Global Constraints

- Màu chỉ dùng: `#0066cc #0071e3 #1d1d1f #333333 #7a7a7a #ffffff #f5f5f7 #e0e0e0`, cộng các `rgba(...)` nêu trong spec. Không gradient, không `:hover`, không font-weight 500/700.
- `box-shadow` chỉ được xuất hiện trong các quy tắc mà bộ chọn bắt đầu bằng `.dock`.
- Kính: nền `rgba(255, 255, 255, 0.55)`, `backdrop-filter: blur(24px) saturate(180%)`, viền `1px solid rgba(255, 255, 255, 0.7)`, bóng `0 8px 32px rgba(0, 0, 0, 0.12)` cộng `inset 0 1px 0 rgba(255, 255, 255, 0.8)`.
- Nhãn tab: `TikTok`, `YouTube`, `Raindrop iPhone/iPad`, `Raindrop Desktop`. Nút: `Xuất PDF`, `aria-label="Xuất PDF"`.
- File PDF: `huong-dan-luu-link-raindrop.pdf`. Trang A4 595.28×841.89pt, xoay ngang khi ảnh rộng hơn cao, lề 24pt, ảnh căn giữa. JPEG chất lượng 0.92, ảnh rộng 2000px.
- Chữ trạng thái: `Đang tạo trang i/4…`, `Đã tải huong-dan-luu-link-raindrop.pdf`, `Xuất PDF không thành công: <lý do>`.
- Không cuộn dọc ở mọi cỡ màn hình. Vẫn mở được bằng `file://`, không cần mạng.

## Review Focus

- PDF mở được trong trình đọc thật (Chrome) và có đủ 4 trang đúng thứ tự: kiểm ở Task 3.
- Dock không che chữ chú thích hay khung ảnh ở 1440×900, 1024×768 và 500×844: kiểm ở Task 3.
- Bấm Xuất PDF hai lần liên tiếp không tạo hai file song song, vì nút bị khóa khi đang xuất: test CSS trạng thái khóa ở Task 2; kiểm hành vi ở Task 3.
- Bật "giảm trong suốt" hoặc "tăng tương phản" thì dock vẫn đọc rõ: test CSS ở Task 2.
- Lỗi khi xuất (ví dụ ảnh chưa vẽ xong) hiện thông báo và nút mở khóa lại: kiểm đường lỗi trong code ở Task 3.

---

### Task 1: Bộ ghi PDF thuần (`src/pdf.js`)

**Files:**
- Create: `src/pdf.js`, `tests/pdf.test.js`
- Modify: `tools/build.js` (thêm `pdf.js` vào `SCRIPT_FILES` trước `app.js`), `src/index.template.html` (thêm `<!--SCRIPT:pdf.js-->` trước `app.js`)

**Interfaces:**
- Produces: `PdfWriter.pdfPageLayout(imgW: number, imgH: number) -> { pageW, pageH, x, y, w, h }` (đơn vị pt; `y` tính từ đáy theo hệ PDF). `PdfWriter.buildPdf(pages: Array<{ jpeg: Uint8Array, width: number, height: number }>) -> Uint8Array`. Xuất kiểu UMD giống các file khác (`root.PdfWriter`).

- [ ] **Step 1: Viết `tests/pdf.test.js`.**
  - `pdfPageLayout(2000, 1130)`: `pageW === 841.89`, `pageH === 595.28` (ngang); ảnh nằm trong lề 24pt (`x >= 24`, `x + w <= pageW - 24 + 1e-6`, tương tự theo y); giữ tỉ lệ (`|w/h - 2000/1130| < 1e-6`); căn giữa (`|x - (pageW - x - w)| < 1e-6` và tương tự theo y); chạm ít nhất một cặp lề (`min(x, y) ≈ 24`).
  - `pdfPageLayout(2000, 2327)`: dọc (`pageW === 595.28`, `pageH === 841.89`), cùng các bất biến trên.
  - `buildPdf` với 2 trang JPEG giả (`Uint8Array` bắt đầu `0xff,0xd8`, kết thúc `0xff,0xd9`, có một chuỗi byte đánh dấu riêng cho từng trang): kết quả bắt đầu bằng `%PDF-1.4`, kết thúc bằng `%%EOF\n`; chứa `/Type /Catalog`, `/Count 2`, đúng 2 lần `/Type /Page ` (có dấu cách, để không đếm `/Pages`), 2 lần `/Filter /DCTDecode`, `/Width 2000` và `/Height 1130` của trang 1; chứa nguyên vẹn byte JPEG của từng trang.
  - xref hợp lệ: đọc `startxref N`, tại offset N là `xref`; mỗi mục `0000000123 00000 n` trỏ đúng tới chuỗi `<k> 0 obj` của đối tượng thứ k; số mục bằng `/Size` trong trailer.
  - `buildPdf([])` ném lỗi.

- [ ] **Step 2: Chạy `node --test tests/pdf.test.js`.** Kỳ vọng: FAIL (chưa có module).

- [ ] **Step 3: Viết `src/pdf.js`.** Đối tượng: 1 catalog, 2 pages, rồi mỗi trang 3 đối tượng (page, content stream `q w 0 0 h x y cm /Im0 Do Q`, image XObject `/Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length n`). Ghép byte bằng `Uint8Array`, ghi offset từng đối tượng để dựng bảng xref (mỗi dòng dài đúng 20 byte). Số thực in tối đa 2 chữ số thập phân.

- [ ] **Step 4: Chạy `node --test tests/pdf.test.js` rồi `npm test`.** Kỳ vọng: PASS. Test build vẫn PASS sau khi thêm `pdf.js` vào build.

---

### Task 2: Dock kính, nhãn tab và nút Xuất PDF (template + CSS)

**Files:**
- Modify: `src/index.template.html`, `src/style.css`
- Test: `tests/style.test.js`, `tests/template.test.js`

**Interfaces:**
- Produces: `<nav class="dock" aria-label="Điều khiển">` chứa `<div id="tabs" class="dock-glass" role="tablist">` và `<button id="export-btn" class="dock-primary" aria-label="Xuất PDF">` (gồm SVG icon tải xuống `aria-hidden="true"` và `<span class="label">Xuất PDF</span>`). Giữ nguyên `#stage`, `#status`, các `data-guide`. `#status` đặt trong `.dock`, đứng trước viên tab.

- [ ] **Step 1: Sửa test.**
  - `tests/template.test.js`: nhãn 4 tab lần lượt chứa `TikTok`, `YouTube`, `Raindrop iPhone/iPad`, `Raindrop Desktop`, và không còn chuỗi `Xem lại trên`; có `<nav class="dock"`; nút `id="export-btn"` có `aria-label="Xuất PDF"` và chứa `Xuất PDF`; không còn `<header class="bar"` và chuỗi `Xuất PNG`.
  - `tests/style.test.js`: xóa test `.bar`, thay bằng:
    - `test('dock nổi ở giữa đáy')`: `.dock` có `position: fixed`, `left: 50%`, `transform: translateX(-50%)`, `bottom:` chứa `env(safe-area-inset-bottom)`, `z-index`.
    - `test('vật liệu kính đúng thông số')`: `.dock-glass` có nền, backdrop-filter, viền và bóng đúng Global Constraints (kể cả `-webkit-backdrop-filter`).
    - `test('tab chọn tô xanh nhạt')`: `#tabs button[aria-selected="true"]` có `background: rgba(0, 102, 204, 0.12)` và `color: var(--primary)`.
    - `test('nút Xuất PDF là nút chính tô xanh, khóa khi đang xuất')`: `.dock-primary` có `background: var(--primary)` và `color: var(--canvas)`; `.dock-primary:disabled` có `color: var(--ink-48)`.
    - `test('giảm trong suốt và tăng tương phản')`: khối `@media (prefers-reduced-transparency: reduce)` cho `.dock-glass` nền `var(--canvas)` và `backdrop-filter: none`; khối `@media (prefers-contrast: more)` cho `.dock-glass` viền `1px solid var(--ink)`.
    - `test('màn hẹp: nút PDF chỉ còn icon')`: trong `@media (max-width: 640px)` có `.dock-primary .label` với `display: none`.
    - `test('tile chừa chỗ cho dock')`: `#stage` có `padding-bottom` dùng `var(--dock-space)`, và `:root` khai báo `--dock-space`.
    - Sửa test quy tắc DESIGN.md: `box-shadow` chỉ xuất hiện trong quy tắc có bộ chọn bắt đầu bằng `.dock`; không có `:hover`, `gradient`, `text-shadow`, weight 500/700; hex chỉ trong tập cho phép.
    - Sửa test nút cũ (`#export-btn` button-primary) cho khớp lớp `.dock-primary`; giữ test `button:active:not(:disabled)` scale 0.95 và `button:focus-visible`.

- [ ] **Step 2: Chạy `node --test tests/style.test.js tests/template.test.js`.** Kỳ vọng: FAIL ở các test mới.

- [ ] **Step 3: Sửa template và CSS.** Bỏ `.bar`. `body` vẫn là cột 100dvh; `main` chiếm hết. `#stage` có `padding: 12px 24px var(--dock-space)` với `--dock-space: 96px` (dock cao 56px cộng lề 16px cộng chỗ cho dòng trạng thái 24px). `.dock` là flex, có `gap: 8px`, `align-items: center`, `max-width: calc(100% - 32px)`. `#status` là chữ 14px màu `--ink-80`, `position: absolute`, nằm trên dock (`bottom: 100%`), căn giữa, `white-space: nowrap`, và `#status:empty { display: none; }`. Viên tab cuộn ngang (`overflow-x: auto; scrollbar-width: none`). Tab: pill, cao tối thiểu 44px, không viền. `.dock-primary` cao 56px, pill, có icon 20px.

- [ ] **Step 4: Chạy `npm test`.** Kỳ vọng: PASS.

---

### Task 3: Xuất PDF trong `app.js`, bỏ PNG, build và kiểm trên trình duyệt

**Files:**
- Modify: `src/app.js`, `src/guide-data.js` (bỏ `fileName`), `tests/guide-data.test.js` (bỏ test tên file PNG)

**Interfaces:**
- Consumes: `PdfWriter.buildPdf`, `RenderSvg.frameRects` và `buildGuideSvg`.
- Produces: `GuideApp.exportPdf() -> Promise<Blob>` (đọc thứ tự trang từ các tab `[role="tab"]` trong DOM). `renderCanvas(guide, images, targetWidth) -> Promise<HTMLCanvasElement>` là hàm nội bộ, giữ nguyên `predecode` và `phonesLookBlank`.

- [ ] **Step 1: Sửa test (RED):** trong `tests/guide-data.test.js`, thay test "tên file xuất là ASCII" bằng `test('hướng dẫn không còn fileName PNG')`, kiểm `'fileName' in g === false` với mọi guide. Chạy và thấy nó fail.

- [ ] **Step 2: Sửa code (GREEN):** bỏ `fileName` khỏi 4 guide; trong `app.js` đổi `exportPng` thành `renderCanvas` (trả về canvas); thêm `exportPdf` (vẽ tuần tự từng guide, `canvas.toBlob(..., 'image/jpeg', 0.92)` → `arrayBuffer` → `Uint8Array`, cập nhật trạng thái theo từng trang, `buildPdf`, tạo `Blob` `application/pdf`); `onExport` khóa nút, gọi `exportPdf`, tải file, rồi mở khóa ở cả nhánh thành công lẫn thất bại. Chạy `npm test`: PASS.

- [ ] **Step 3: Build và kiểm bằng chrome-devtools (không dùng preview_*).** Chạy `npm run build`. Chụp màn hình 1440×900 cho 4 tab và 500×844 cho 1 tab. Đo `scrollHeight <= innerHeight` ở 1440×900, 1024×768 và 500×844, và đo được rằng dock không đè lên `<text>` hay khung ảnh của SVG (so `getBoundingClientRect`). Gọi `await GuideApp.exportPdf()`: kiểm kích thước > 0, 5 byte đầu là `%PDF-`, có 4 lần `/Type /Page `; mở PDF bằng `URL.createObjectURL` trong một tab mới để xem bằng mắt rồi đóng tab. Kiểm `.dock` ở chế độ giả lập `prefers-reduced-transparency` nếu công cụ hỗ trợ.

- [ ] **Step 4: Chạy detector của impeccable** cho các file UI đã đổi (`impeccable detect --json` với danh sách file), sửa lỗi thật, và chạy lại `npm test`.

- [ ] **Step 5: Commit** trên nhánh `liquid-glass-pdf-export` các file trong `src/`, `tests/`, `tools/build.js`, `index.html` và hai tài liệu spec/plan (thêm theo đường dẫn, không `git add -A`).
