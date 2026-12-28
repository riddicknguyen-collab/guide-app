# Chỉnh giao diện theo DESIGN.md Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trang hướng dẫn và ảnh PNG xuất ra tuân theo hệ thiết kế trong DESIGN.md: một màu nhấn xanh, chữ SF Pro, nút pill, một bóng đổ duy nhất.

**Architecture:** Giữ nguyên cấu trúc hiện có. Màu và hình khối của ảnh hướng dẫn nằm trong `src/render-svg.js` (trang và PNG dùng chung), phần khung trang nằm trong `src/style.css` và `src/index.template.html`. Màu bước (4 màu) được thay bằng một màu nhấn chọn theo bề mặt ảnh chụp (`surface`).

**Tech Stack:** HTML/CSS/JS thuần, `node --test`, build bằng `node tools/build.js`. Thư mục không phải git repo nên kế hoạch không có bước commit.

**Spec:** `docs/superpowers/specs/2026-12-21-apple-design-restyle-design.md`, nguồn quy tắc `C:\Users\Duong\VibeCoding\Guide-app\DESIGN.md` (DESIGN.md thắng khi khác nhau).

## Global Constraints

- Màu hex cho phép (từ DESIGN.md): `#0066cc` primary, `#0071e3` primary-focus, `#2997ff` primary-on-dark, `#1d1d1f` ink, `#333333` ink-muted-80, `#7a7a7a` ink-muted-48, `#ffffff` canvas, `#f5f5f7` parchment, `#e0e0e0` hairline, `#000000` (chỉ làm màu bóng đổ). Không màu nào khác.
- `#2997ff` chỉ dùng trên bề mặt tối (khung highlight và badge đè lên ảnh YouTube). Chú thích dưới ảnh nằm trên nền trắng nên luôn dùng `#0066cc`.
- Font-weight chỉ 300 / 400 / 600. Không 500, không 700.
- Không gradient. Không `box-shadow`/`text-shadow`. Bóng đổ duy nhất là `rgba(0,0,0,0.22) 3px 5px 30px` dưới khung điện thoại.
- Không `:hover`. Mọi nút: nhấn xuống `transform: scale(0.95)`; focus bàn phím `outline: 2px solid #0071e3`.
- Bán kính: pill `9999px`, khung điện thoại và ghi chú `18px`, tile `0`.
- Không trang nào cuộn dọc ở bất kỳ cỡ màn hình nào (yêu cầu của người dùng, thắng đệm 80px của DESIGN.md).
- Giữ nguyên: nội dung 4 bước/2 bước, tên file PNG, nền PNG trắng, nét đứt chạy và `prefers-reduced-motion`, `LAYOUT.margin` 60, `phoneWidth` 360, `gap` 90 (các test kích thước 1830 và 930 vẫn đúng).

## Review Focus

- Tiêu đề dài nhất ("Xem lại video đã lưu trên Raindrop") không tràn ra ngoài ảnh 2 bước rộng 930: kiểm bằng `getBBox()` ở Task 4.
- Màn hình 360–390px và màn hình ngang thấp (844×390): trang không cuộn dọc dù thanh nút xuống dòng chiếm nhiều chỗ; chữ có thể nhỏ khi ngang thấp, chấp nhận vì không cuộn dọc là ưu tiên: kiểm ở Task 4.
- Nút Xuất PNG đang khóa (đang tạo ảnh) vẫn đọc được: test CSS ở Task 3.
- Người dùng bật "giảm chuyển động": animation vẫn tắt: test cũ giữ nguyên, Task 3 không được làm hỏng.
- PNG xuất ra có bóng đổ không bị cắt ở mép dưới/phải khung điện thoại, và kiểm tra "ảnh chưa vẽ" trong `app.js` vẫn đúng sau khi đổi `headerHeight`: kiểm ở Task 4.

---

### Task 1: Một màu nhấn theo bề mặt ảnh

**Files:**
- Modify: `src/guide-data.js`, `src/render-svg.js`
- Test: `tests/guide-data.test.js`, `tests/render-svg.test.js`

**Interfaces:**
- Produces: mỗi guide có `surface: 'light' | 'dark'` (tiktok `light`, youtube `dark`, raindrop `light`). Bỏ `STEP_COLORS` khỏi export của `GuideData` và bỏ `color` khỏi mỗi step. `RenderSvg.buildGuideSvg(guide, images)` giữ chữ ký cũ.

- [ ] **Step 1: Sửa test.**
  - `tests/guide-data.test.js`: xóa `EXPECTED_COLORS`, bỏ import `STEP_COLORS`, thay test "màu bước đúng thứ tự" bằng `test('mỗi mục có surface, không còn màu riêng theo bước')`: `surface` của tiktok/youtube/raindrop lần lượt `light`/`dark`/`light`; `'STEP_COLORS' in GuideData` là `false`; không step nào có thuộc tính `color`.
  - `tests/render-svg.test.js`: bỏ import `STEP_COLORS`; thay test "khung highlight dùng màu của bước" bằng `test('khung highlight dùng một màu nhấn theo bề mặt ảnh')`: mọi tag `<rect class="hl"` có `stroke="#0066cc"` với tiktok và raindrop, `stroke="#2997ff"` với youtube.
  - Thêm `test('chú thích dưới ảnh luôn #0066cc, kể cả mục nền tối')` trên youtube: có đúng 4 khớp `<circle cx="…" cy="…" r="22" fill="#0066cc"`, đúng 4 `<tspan` có `fill="#0066cc"`, và ít nhất 8 chuỗi `fill="#2997ff"` (4 khung + 4 badge trên ảnh).
  - Thêm `test('không còn 4 màu bước cũ')`: với cả ba guide, SVG không chứa `#e8590c`, `#1971c2`, `#2f9e44`, `#7048e8`.

- [ ] **Step 2: Chạy `node --test tests/guide-data.test.js tests/render-svg.test.js`.** Kỳ vọng: FAIL ở các test mới.

- [ ] **Step 3: Sửa `src/guide-data.js`.** Hàm `steps(prefix, boxes, captions)` không còn gán `color`; thêm `surface` vào từng guide; export chỉ còn `{ GUIDES }`; xóa dòng comment "Màu bước dùng chung".

- [ ] **Step 4: Sửa `src/render-svg.js`.** Thêm hằng `ACCENT = '#0066cc'` và `ACCENT_ON_DARK = '#2997ff'`. Trong `phoneSvg`, màu khung/badge/số lấy từ `guide.surface === 'dark' ? ACCENT_ON_DARK : ACCENT`. Trong `captionSvg`, mọi chỗ dùng `step.color` đổi thành `ACCENT`.

- [ ] **Step 5: Chạy lại hai file test trên.** Kỳ vọng: PASS.

---

### Task 2: Kiểu chữ và hình khối của ảnh hướng dẫn (SVG)

**Files:**
- Modify: `src/render-svg.js`
- Test: `tests/render-svg.test.js`

**Interfaces:**
- Consumes: `ACCENT`, `ACCENT_ON_DARK` từ Task 1.
- Produces: `LAYOUT.phoneRadius === 18`, `LAYOUT.headerHeight === 180`. Mọi test và `app.js` (`phonesLookBlank`) đọc hai giá trị này qua `LAYOUT`, không đổi chữ ký.

- [ ] **Step 1: Thêm test vào `tests/render-svg.test.js`** (dùng guide tiktok trừ khi nói khác):
  - `test('font: SF Pro Text ở gốc, SF Pro Display ở tiêu đề')`: thuộc tính `font-family` của `<svg` bắt đầu bằng `'SF Pro Text'`; thẻ `<text>` chứa tiêu đề có `font-family="'SF Pro Display'`, `font-size="40"`, `font-weight="600"`.
  - `test('font-weight chỉ gồm 300, 400, 600')`: mọi `font-weight="(\d+)"` thuộc tập đó, cả ba guide; thẻ `<text>` thường (chú thích) có `font-weight="400"` hoặc không khai báo.
  - `test('khung điện thoại bo 18 và có hairline #e0e0e0')`: `LAYOUT.phoneRadius === 18`, `LAYOUT.headerHeight === 180`; có 4 `<clipPath>` chứa `rx="18"`; có `stroke="#e0e0e0"`.
  - `test('bóng đổ duy nhất dưới mỗi khung điện thoại')`: đúng 1 `<filter id="product-shadow"`, nó chứa `dx="3"`, `dy="5"`, `stdDeviation="15"`, `flood-color="#000000"`, `flood-opacity="0.22"`; đúng `steps.length` lần `filter="url(#product-shadow)"`; không có thẻ `<filter` nào khác.
  - `test('khung ghi chú bo 18 nền parchment, mũi tên xám ink-muted-48')`: có `rx="18" fill="#f5f5f7"` (tiktok); `class="arrow"` đi kèm `stroke="#7a7a7a"`.
  - `test('SVG chỉ dùng màu trong DESIGN.md')`: với cả ba guide, mọi khớp `#[0-9a-fA-F]{6}` nằm trong tập `#0066cc #2997ff #1d1d1f #333333 #7a7a7a #ffffff #f5f5f7 #e0e0e0 #000000`.

- [ ] **Step 2: Chạy `node --test tests/render-svg.test.js`.** Kỳ vọng: FAIL ở các test mới.

- [ ] **Step 3: Sửa `src/render-svg.js`** (các giá trị dưới đây là đơn vị bố cục của SVG; cỡ chữ là cỡ poster, đã nhân thang DESIGN.md):
  - Hằng màu: `INK '#1d1d1f'`, `INK_80 '#333333'`, `INK_48 '#7a7a7a'`, `HAIRLINE '#e0e0e0'`, `PARCHMENT '#f5f5f7'` thay `INK/MUTED/LINE/PAGE/ARROW` cũ.
  - `FONT = "'SF Pro Text', system-ui, -apple-system, sans-serif"`, thêm `FONT_DISPLAY = "'SF Pro Display', system-ui, -apple-system, sans-serif"`.
  - `LAYOUT.phoneRadius` 18, `LAYOUT.headerHeight` 180.
  - Tiêu đề: `FONT_DISPLAY`, 40, weight 600, `letter-spacing="-0.4"`, màu `INK`, baseline `margin + 44`. Subtitle: 28, weight 400, `letter-spacing="0.2"`, màu `INK_80`, baseline `margin + 94`.
  - Chú thích: chữ 30, weight 400, `letter-spacing="-0.66"`, màu `INK`; phần `target` weight 600; số trong badge 26 weight 600. Số trong badge khung highlight weight 600 (đang là 700).
  - Ghi chú: khung `rx="18"` nền `PARCHMENT`; chữ 24, weight 400, `letter-spacing="-0.4"`, màu `INK_80`.
  - Mũi tên `stroke=INK_48`. Viền khung điện thoại `stroke=HAIRLINE`.
  - Bóng đổ: thêm `<defs><filter id="product-shadow" x="-20%" y="-10%" width="140%" height="125%"><feDropShadow …/></filter></defs>` ngay sau thẻ `<svg>` mở; trước mỗi nhóm `clipPath` của khung điện thoại, thêm một `<rect>` trắng cùng kích thước, cùng `rx`, có `filter="url(#product-shadow)"` để bóng không bị `clip-path` cắt.

- [ ] **Step 4: Chạy `node --test tests/render-svg.test.js`.** Kỳ vọng: PASS toàn bộ, gồm các test cũ về width 1830/930, clip-path, nét đứt khép kín, không có markup animation.

---

### Task 3: Khung trang (thanh nút, tile, nút bấm)

**Files:**
- Modify: `src/index.template.html`, `src/style.css`
- Test: `tests/style.test.js`

**Interfaces:**
- Consumes: không (độc lập với Task 1–2, chỉ dùng chung `id` đã có: `#tabs`, `#export-btn`, `#stage`, `#status`, `.bar`, `.tab-icon`, `.hl`, `.arrow`).
- Produces: biến CSS `--primary --primary-focus --ink --ink-80 --ink-48 --canvas --parchment --hairline`.

- [ ] **Step 1: Sửa `tests/style.test.js`.** Giữ nguyên các test animation, `#tabs`, `.tab-icon`. Thay test `.bar` cũ (đòi `background: var(--page)`) bằng:
  - `test('thanh nút .bar là sub-nav frosted dính đầu trang')`: `position: sticky`, `top: 0`, `z-index: \d+`, `min-height: 52px`, `background` là `rgba(245, 245, 247, 0.8)`, `backdrop-filter` chứa `saturate(180%)` và `blur(20px)`, `border-bottom: 1px solid rgba(0, 0, 0, 0.08)`.
  - `test('nút Xuất PNG là button-primary')`: quy tắc `#export-btn` có `background: var(--primary)`, `color: var(--canvas)`, `border-radius: 9999px`, `padding: 11px 22px`; có quy tắc `button:active:not(:disabled)` chứa `transform: scale(0.95)`; có quy tắc `button:focus-visible` chứa `outline: 2px solid var(--primary-focus)`.
  - `test('nút Xuất PNG đang khóa dùng chữ ink-muted-48')`: `#export-btn:disabled` có `color: var(--ink-48)`.
  - `test('tab là chip pill, tab chọn viền 2px primary-focus')`: `#tabs button` có `border-radius: 9999px` và `border: 1px solid var(--hairline)`; `#tabs button[aria-selected="true"]` có `border: 2px solid var(--primary-focus)`.
  - `test('tile hướng dẫn: nền trắng, không bo')`: `#stage` có `background: var(--canvas)`, `border-radius: 0`, `padding: 12px 24px`.
  - `test('trang không cuộn dọc')`: `body` có `height: 100vh`, `height: 100dvh`, `overflow: hidden`, `display: flex`, `flex-direction: column`; `main` có `flex: 1`, `min-height: 0`, `display: flex`, `flex-direction: column`; `#stage` có `flex: 1`, `min-height: 0`, `overflow-x: auto`, `overflow-y: hidden`; `#stage svg` có `height: 100%`, `width: auto`, `max-width: 100%`, `margin: auto`; trong `@media (max-width: 833px)` có `#stage svg` với `max-width: none`.
  - `test('trang nền parchment, chữ SF Pro Text 17px')`: `body` có `background: var(--parchment)`, `font-family` bắt đầu bằng `"SF Pro Text"`, `font-size: 17px`, `letter-spacing: -0.374px`.
  - `test('tuân thủ DESIGN.md: không hover, bóng, gradient, weight 500/700')`: CSS không chứa `:hover`, `box-shadow`, `text-shadow`, `gradient`; không khớp `font-weight:\s*(500|700)`; mọi hex nằm trong tập màu cho phép ở Global Constraints (trừ `#2997ff` và `#000000`).

- [ ] **Step 2: Chạy `node --test tests/style.test.js`.** Kỳ vọng: FAIL ở các test mới.

- [ ] **Step 3: Sửa `src/index.template.html`.** Đưa `<header class="bar">` ra ngoài, làm con trực tiếp của `<body>`; thay `<main class="page">` bằng `<main>` chỉ bọc `#stage` và `#status`. Không đổi nội dung ba tab (các test trong `tests/template.test.js` phải vẫn PASS).

- [ ] **Step 4: Viết lại `src/style.css`** theo bảng sau, giữ nguyên hai khối animation `arrow-flow`, `hl-march` và khối `prefers-reduced-motion` ở cuối file:
  - `:root`: `--primary #0066cc`, `--primary-focus #0071e3`, `--ink #1d1d1f`, `--ink-80 #333333`, `--ink-48 #7a7a7a`, `--canvas #ffffff`, `--parchment #f5f5f7`, `--hairline #e0e0e0`. Xóa biến cũ `--page --muted --line --card --focus`.
  - `body`: nền parchment, chữ `--ink`, `font-family: "SF Pro Text", system-ui, -apple-system, sans-serif`, 17px, `line-height: 1.47`, `letter-spacing: -0.374px`, giữ `overflow-x: hidden`. Xóa `.page`.
  - `.bar`: bố cục flex wrap như cũ, đệm `8px 24px`, các thuộc tính ở test trên.
  - `#tabs`: bỏ khung viền và nền, giữ `display: inline-flex; flex-wrap: wrap; max-width: 100%`, `gap: 8px`.
  - `button`: `font: inherit`, `font-weight: 400`, `min-height: 44px`, `border-radius: 9999px`, `cursor: pointer`. Chip tab: nền `--canvas`, chữ `--ink`, 14px, `letter-spacing: -0.224px`, đệm `0 17px` (`0 16px` khi được chọn để bù viền 2px), `border: 1px solid var(--hairline)`. Nút khóa: nền `--hairline`.
  - `.tab-icon`: giữ 22×22, `flex: none`, `border-radius: 24%`; bỏ `box-shadow`.
  - Không cuộn dọc: `html, body` `margin: 0`; `body` thêm `height: 100vh; height: 100dvh; overflow: hidden; display: flex; flex-direction: column`; `.bar` thêm `flex: none`; `main` là `flex: 1; min-height: 0; display: flex; flex-direction: column`.
  - `#stage`: các thuộc tính ở test trên, thêm `flex: 1; min-height: 0; display: flex; overflow-x: auto; overflow-y: hidden`. `#stage svg { display: block; flex: none; height: 100%; width: auto; max-width: 100%; margin: auto; }` và `@media (max-width: 833px) { #stage svg { max-width: none; } }`. Bỏ `min-width: 960px` cũ.
  - `#status`: `flex: none`, `margin: 0`, đệm `8px 24px`, 14px, `letter-spacing: -0.224px`, màu `--ink-80`, giữ `min-height: 1.4em`.

- [ ] **Step 5: Sửa `src/app.js`.** Xóa dòng đặt `style.maxWidth` inline (và dòng comment ngay trên nó) trong `showGuide`: nó ghi đè quy tắc `max-width` của CSS.

- [ ] **Step 6: Chạy `node --test tests/style.test.js tests/template.test.js`.** Kỳ vọng: PASS.

---

### Task 4: Build lại và kiểm tra trên trình duyệt

**Files:**
- Modify: `index.html` (sinh bằng `npm run build`, không sửa tay)

**Interfaces:**
- Consumes: kết quả Task 1–3.

- [ ] **Step 1: Chạy `npm test` rồi `npm run build`.** Kỳ vọng: toàn bộ test PASS; build in ra đường dẫn `index.html` và kích thước KB.

- [ ] **Step 2: Mở `index.html` bằng `file://` trong trình duyệt đang có trong phiên và chụp màn hình** ở 1440×900, từng tab một (TikTok, YouTube, Raindrop). Kiểm bằng mắt: thanh nút parchment mờ, chip tab pill (tab chọn viền xanh), nút Xuất PNG xanh; tile trắng sát hai mép; khung highlight trùng đúng nút trong ảnh; badge và khung YouTube màu `#2997ff`, TikTok và Raindrop màu `#0066cc`; chỉ một bóng đổ dưới mỗi khung điện thoại; không còn viền be hay màu cũ.

- [ ] **Step 3: Kiểm không cuộn dọc.** Ở các cỡ 1440×900, 1024×768, 820×1180 và 390×844, với cả ba tab, chạy trong trang: `document.documentElement.scrollHeight <= window.innerHeight`, `document.body.scrollHeight <= window.innerHeight`, `stage.scrollHeight <= stage.clientHeight` và `document.documentElement.scrollWidth <= window.innerWidth`. Kỳ vọng: tất cả `true`. Chụp màn hình 390×844; ảnh phải cuộn ngang được trong tile, hàng chip xuống dòng. Đo `scale = svg.getBoundingClientRect().height / viewBox.height` và kỳ vọng chữ chú thích (30 đơn vị) ≥ 14px ở 390×844, và ở 1440×900 ảnh nằm trọn trong tile.

- [ ] **Step 4: Kiểm tiêu đề không tràn.** Ở tab Raindrop (ảnh 930 đơn vị), chạy trong trang: lấy `getBBox()` của từng `<text>` trong `#stage svg`, kỳ vọng `bbox.x + bbox.width <= 930 - 60`. Làm tương tự với 1830 cho TikTok và YouTube. Nếu tràn, giảm cỡ tiêu đề (không xuống dưới 34) rồi chạy lại Task 2.

- [ ] **Step 5: Kiểm PNG xuất ra.** Với từng guide, chạy trong trang `await GuideApp.exportPng(GuideData.GUIDES.<id>, window.IMAGES, 2000)`; kỳ vọng không lỗi, blob có `size > 0`, `createImageBitmap(blob).width === 2000`. Hiển thị blob đó trong một `<img>` tạm và chụp màn hình để xem bóng đổ không bị cắt ở mép dưới/phải, nền trắng, chữ không tràn. Báo lại kết quả thật, kể cả chỗ chưa đạt.

- [ ] **Step 6: Chụp màn hình tab YouTube lần cuối ở 1440px** để xác nhận badge `#2997ff` với chữ số trắng vẫn đọc được trên ảnh tối. Nếu quá mờ, dừng và báo người dùng (không tự đổi màu chữ badge, vì đó là quyết định ngoài spec).
