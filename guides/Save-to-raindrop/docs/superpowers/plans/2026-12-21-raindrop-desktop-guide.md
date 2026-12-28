# Mục Raindrop Desktop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm tab "Xem lại trên Raindrop Desktop" (2 bước, ảnh ngang) và đổi tên tab thứ ba thành "Xem lại trên Raindrop iPhone/iPad".

**Architecture:** Mỗi bước tự khai báo kích thước ảnh (`step.image`), mỗi hướng dẫn tùy chọn `frameWidth`. `render-svg.js` vẽ khung theo kích thước riêng, căn giữa theo chiều dọc, và xuất `frameRects(guide)` cho `app.js`. Ba mục cũ phải ra SVG y hệt.

**Tech Stack:** HTML/CSS/JS thuần, `node --test`, `node tools/build.js`. Không phải git repo: không có bước commit.

**Spec:** `docs/superpowers/specs/2026-12-21-raindrop-desktop-guide-design.md` (kèm hai spec trước: kiểu Apple và mục Raindrop iPhone).

## Global Constraints

- Quy tắc DESIGN.md và các ràng buộc của plan `2026-12-21-apple-design-restyle.md` vẫn áp dụng (một màu xanh `#0066cc`, bo 18px, một bóng đổ, không cuộn dọc, font-weight 300/400/600).
- Tên tab: `Xem lại trên Raindrop iPhone/iPad` (data-guide `raindrop`) và `Xem lại trên Raindrop Desktop` (data-guide `raindrop-desktop`). Cả hai dùng icon `<!--ICON:raindrop-->`.
- Mục desktop: id `raindrop-desktop`, `surface: 'light'`, `frameWidth: 600`, fileName `huong-dan-xem-lai-raindrop-desktop.png`, title `Xem lại video đã lưu trên Raindrop`, subtitle `Làm trên máy tính · 2 bước`, chú thích `['Bấm', 'Raindrop']` và `['Bấm', 'All bookmarks']`, khóa ảnh `raindrop-desktop-1`/`-2`, ảnh 571×316 và 767×572, `cropTop` 0, highlight `[112,73,86,30]` và `[6,164,288,36]` (tọa độ ước lượng, chỉnh sau khi nhìn ảnh thật).
- Phụ đề mục `raindrop` đổi thành `Làm trên iPhone/iPad · 2 bước`; tiêu đề và fileName mục này giữ nguyên.
- Tên tài khoản Raindrop (góc trên trái ảnh 2) phải được sơn che trong `assets/raindrop-desktop-2.jpg`.
- SVG của `tiktok` và `youtube` phải giống hệt trước khi sửa; `raindrop` chỉ khác ở phụ đề.

## Review Focus

- Xuất PNG ở mục desktop không báo nhầm "ảnh chưa được vẽ" dù tâm ảnh trắng: kiểm ở Task 3 trên trình duyệt thật.
- Hai khung khác chiều cao: khung thấp căn giữa, mũi tên ở giữa hàng, không chồng lên chú thích: test ở Task 1.
- Bốn tab trên màn hẹp (500px) xuống dòng mà trang không cuộn dọc: kiểm ở Task 3.
- Tên tài khoản không còn đọc được trong ảnh nhúng và trong PNG xuất ra: nhìn bằng mắt ở Task 3.
- Chiều rộng mục desktop (1410 đơn vị) vừa khung 1440×900 mà không cuộn dọc: đo ở Task 3.

---

### Task 1: Ảnh và khung theo từng bước (không đổi ba mục cũ)

**Files:**
- Modify: `src/guide-data.js`, `src/render-svg.js`, `src/app.js`
- Test: `tests/guide-data.test.js`, `tests/render-svg.test.js`

**Interfaces:**
- Produces: mỗi step có `image: {width, height, cropTop}`; `guide.image` bị bỏ. `guide.frameWidth` tùy chọn (mặc định `LAYOUT.phoneWidth`). `RenderSvg.frameRects(guide) -> Array<{x, y, width, height}>` (đơn vị bố cục, một phần tử mỗi bước). `guideSize(guide)` và `buildGuideSvg(guide, images)` giữ chữ ký.

- [ ] **Step 0: Ghi mốc.** Chạy một đoạn `node -e` dựng SVG của `tiktok`, `youtube`, `raindrop` với ảnh giả (`data:image/jpeg;base64,AAA<i>`) và lưu SHA-256 từng cái vào `C:\Users\Duong\AppData\Local\Temp\claude\41f2baf3abf22b91\533478a8-ccba-4222-9abf-06d4322aefd8\scratchpad\svg-baseline.json`.

- [ ] **Step 1: Sửa và thêm test (RED).**
  - `tests/guide-data.test.js`: test "kích thước ảnh khai báo khớp ảnh thật" và "highlight nằm trong vùng hiển thị" đọc `s.image` thay vì `g.image`; giữ giá trị tiktok 1179×2556 (cropTop 130), youtube 738×1600 (cropTop 100), raindrop 738×1600 (cropTop 100). Thêm `test('mọi bước có image, guide không còn image')`: `'image' in guide` là `false`, mỗi step có `image.width/height/cropTop` là số.
  - `tests/render-svg.test.js`: thêm `test('frameRects: khung đều nhau của mục cũ, y = headerHeight')` (với tiktok: 4 phần tử, `width === LAYOUT.phoneWidth`, `y === LAYOUT.headerHeight`, `x` bước i = `margin + i*(phoneWidth+gap)`) và `test('hướng dẫn tự khai báo frameWidth và ảnh khác kích thước')` với guide giả `{ id:'t', title:'T', subtitle:'S', surface:'light', frameWidth:600, steps:[2 bước, image 571×316 và 767×572, cropTop 0, highlight nhỏ trong ảnh] }`: `guideSize` rộng `2*60 + 2*600 + 90 = 1410`; `frameRects` trả width 600 cho cả hai, height `Math.round(600*316/571)` và `Math.round(600*572/767)`; khung thấp có `y = LAYOUT.headerHeight + Math.round((rowH - h)/2)` với `rowH` là chiều cao khung cao nhất; mũi tên có `y1 = y2 = LAYOUT.headerHeight + Math.round(rowH/2)`; SVG có hai `viewBox="0 0 571 316"` và `viewBox="0 0 767 572"`.

- [ ] **Step 2: Chạy `node --test tests/guide-data.test.js tests/render-svg.test.js`.** Kỳ vọng: FAIL ở các test vừa sửa/thêm.

- [ ] **Step 3: Sửa `src/guide-data.js`.** `steps(prefix, boxes, captions, surface, overrides, image)`: mỗi step nhận `image` (đối tượng dùng chung hoặc mảng theo bước); xóa `image` khỏi từng guide và truyền vào `steps()`.

- [ ] **Step 4: Sửa `src/render-svg.js`.** `frameWidth(guide)` = `guide.frameWidth || LAYOUT.phoneWidth`; `frameHeight(guide, step)` = `Math.round(frameWidth * (img.height - img.cropTop) / img.width)` với `img = step.image`; chiều cao hàng = lớn nhất; `y` mỗi khung = `headerHeight + Math.round((rowH - h)/2)`; chú thích ở `headerHeight + rowH + 50`; mũi tên ở `headerHeight + Math.round(rowH/2)`; `scale` của khung highlight tính theo `frameWidth/img.width` của chính bước đó; `guideSize` dùng `frameWidth` và `rowH`. Xuất thêm `frameRects`. Thay mọi chỗ dùng `LAYOUT.phoneWidth`/`guide.image` bằng các hàm trên.

- [ ] **Step 5: Sửa `src/app.js`.** `phonesLookBlank` lấy khung từ `RenderSvg.frameRects(guide)` và quét toàn bộ lòng mỗi khung (trừ viền 12 đơn vị, nhân theo `targetWidth/size.width`, bước nhảy 7 điểm ảnh): "trống" chỉ khi không điểm nào có kênh nào dưới 250 ở bất kỳ khung nào.

- [ ] **Step 6: Chạy `npm test`, rồi so SVG với mốc ở Step 0.** Kỳ vọng: toàn bộ test PASS; SHA-256 của `tiktok`, `youtube`, `raindrop` trùng mốc.

---

### Task 2: Mục desktop, ảnh, tab và đổi tên

**Files:**
- Create: `assets/raindrop-desktop-1.jpg`, `assets/raindrop-desktop-2.jpg`
- Modify: `src/guide-data.js`, `src/index.template.html`
- Test: `tests/guide-data.test.js`, `tests/template.test.js`, `tests/render-svg.test.js`

**Interfaces:**
- Consumes: `steps(...)` mới và `frameWidth` từ Task 1.
- Produces: `GUIDES['raindrop-desktop']`; nút `data-guide="raindrop-desktop"` trong template.

- [ ] **Step 1: Tạo ảnh.** Từ `C:\Users\Duong\AppData\Local\Temp\claude\41f2baf3abf22b91\533478a8-ccba-4222-9abf-06d4322aefd8\scratchpad\desktop-shots\` (PNG `…163301.png` là ảnh 1, `…163441.png` là ảnh 2), bằng PowerShell và `System.Drawing`: chuyển sang JPEG chất lượng 92 vào `assets/raindrop-desktop-1.jpg` và `-2.jpg`. Với ảnh 2, trước khi lưu, sơn hình chữ nhật che dòng tên tài khoản (vùng khoảng x 38–122, y 132–152, chừa avatar và mũi tên) bằng màu nền lấy từ điểm ảnh lân cận của thanh bên. Mở ảnh đã lưu bằng Read để xác nhận tên không còn đọc được và không hỏng phần còn lại.

- [ ] **Step 2: Sửa test (RED).**
  - `tests/guide-data.test.js`: test danh sách guide thêm `raindrop-desktop` (tổng 4 guide, số bước 4/4/2/2); test khóa ảnh: 12 khóa, duy nhất, có file `assets/<khóa>.jpg`; test kích thước ảnh: step của `raindrop-desktop` là 571×316 và 767×572, khớp JPEG thật; test `surface` theo bước: `raindrop-desktop` toàn `light`; test chú thích: target `['Raindrop','All bookmarks']`, text `['Bấm','Bấm']`; test tên file ASCII thêm `huong-dan-xem-lai-raindrop-desktop.png`; test "chỉ TikTok có ghi chú" thêm kiểm `raindrop-desktop` không có `note`.
  - `tests/template.test.js`: có bốn nút theo thứ tự `tiktok, youtube, raindrop, raindrop-desktop`, `aria-selected` `true,false,false,false`; nhãn nút ba chứa `Xem lại trên Raindrop iPhone/iPad`, nút bốn chứa `Xem lại trên Raindrop Desktop`; có đúng 3 `<img class="tab-icon">` đều `alt=""`; nút ba và bốn đều dùng `<!--ICON:raindrop-->`.
  - `tests/render-svg.test.js`: thêm `test('mục desktop: 2 khung, 1 mũi tên, width 1410, khung highlight #0066cc')` dựng SVG của `GUIDES['raindrop-desktop']` với ảnh giả; và `test('SVG chỉ dùng màu trong DESIGN.md')` hiện có tự phủ guide mới (cập nhật vòng lặp nếu nó liệt kê guide cụ thể).

- [ ] **Step 3: Chạy `npm test`.** Kỳ vọng: FAIL ở các test mới/sửa.

- [ ] **Step 4: Thêm vào `src/guide-data.js`** guide `raindrop-desktop` theo Global Constraints, và đổi phụ đề mục `raindrop` thành `Làm trên iPhone/iPad · 2 bước`.

- [ ] **Step 5: Sửa `src/index.template.html`.** Nút ba đổi nhãn thành `Xem lại trên Raindrop iPhone/iPad`; thêm nút bốn `data-guide="raindrop-desktop"` `aria-selected="false"` với `<img class="tab-icon" alt="" src="<!--ICON:raindrop-->">Xem lại trên Raindrop Desktop`.

- [ ] **Step 6: Chạy `npm test`.** Kỳ vọng: PASS toàn bộ.

---

### Task 3: Build và kiểm tra trên trình duyệt

**Files:**
- Modify: `index.html` (sinh bằng `npm run build`)

- [ ] **Step 1: Chạy `npm test` rồi `npm run build`.** Kỳ vọng: PASS; in đường dẫn và kích thước KB.

- [ ] **Step 2: Mở `index.html` bằng chrome-devtools** (không dùng preview_*), chọn tab Desktop ở 1440×900 và chụp màn hình. Kiểm bằng mắt: hai khung ngang căn giữa, khung highlight trùng chip Raindrop và mục All bookmarks (nếu lệch, sửa tọa độ trong `src/guide-data.js` rồi build lại), tên tài khoản không đọc được, badge/mũi tên/chú thích đúng kiểu. Chỉnh tọa độ là sửa dữ liệu, không cần test mới.

- [ ] **Step 3: Đo không cuộn dọc** ở 1440×900, 1024×768, 500×844 cho cả bốn tab: `scrollHeight <= innerHeight` và `stage.scrollHeight <= stage.clientHeight`. Chụp 500×844 để xem bốn tab xuống dòng. Kiểm bằng `getBBox` rằng chữ không tràn.

- [ ] **Step 4: Xuất PNG** cho `raindrop-desktop` và cả ba mục cũ: `await GuideApp.exportPng(GuideData.GUIDES[id], window.IMAGES, 2000)` không lỗi (đặc biệt không báo "ảnh chưa được vẽ"), `createImageBitmap(blob).width === 2000`; hiển thị PNG desktop bằng `<img>` tạm để xem, rồi xóa phần tử tạm và đóng tab do mình mở.
