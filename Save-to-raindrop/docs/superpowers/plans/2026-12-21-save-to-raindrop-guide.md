# Trang hướng dẫn lưu link TikTok / YouTube vào Raindrop — Kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Một file `index.html` tự chứa, có hai mục TikTok/YouTube chuyển bằng nút, mỗi mục 4 bước ngang có khung highlight, và nút xuất PNG.

**Architecture:** Mỗi hướng dẫn được vẽ thành **một SVG duy nhất** bằng hàm thuần `buildGuideSvg(guide, images)`. Trang hiển thị SVG đó trực tiếp, và nút xuất PNG vẽ lại chính SVG đó lên canvas, nên ảnh xuất ra giống hệt những gì thấy trên trang. Dữ liệu (tọa độ khung, màu, chú thích) nằm trong một khối khai báo `guide-data.js`. Một script build nhúng CSS, JS và 8 ảnh (base64) vào `index.html`, để mở bằng `file://` vẫn xuất được PNG (ảnh nạp từ `file://` làm canvas bị chặn xuất).

**Tech Stack:** HTML/CSS/JS thuần (classic script, không module, không thư viện ngoài), Node 26 (`node --test`) cho test và build, SVG, canvas.

**Spec:** `docs/superpowers/specs/2026-12-21-save-to-raindrop-guide-design.md`

## Global Constraints

- Thư mục không phải git repo, nên kế hoạch không có bước commit. Nếu sau này chạy `git init`, commit theo từng task.
- Không dùng thư viện ngoài và không cần mạng. Chỉ dùng Node chuẩn.
- Mọi file nguồn là **classic script** bọc UMD: Node → `module.exports`; trình duyệt → `window.GuideData`, `window.RenderSvg`, `window.GuideApp`. Không dùng ES module (bị chặn trên `file://`).
- Văn bản hiển thị bằng tiếng Việt có dấu. Nhãn trên màn hình điện thoại giữ nguyên tiếng Anh như ảnh: "More", "Raindrop.io", "Save".
- 4 màu bước (đúng thứ tự, dùng chung cho cả hai mục): `#e8590c` (cam), `#1971c2` (xanh dương), `#2f9e44` (xanh lá), `#7048e8` (tím).
- Chú thích 4 bước dùng chung hai mục: "Bấm **Chia sẻ**", "Bấm **More**", "Bấm **Raindrop.io**", "Bấm **Save**".
- Ảnh PNG xuất ra: rộng 2000px, nền trắng, tên file ASCII: `huong-dan-tiktok-raindrop.png`, `huong-dan-youtube-raindrop.png`.
- Mục mở đầu là TikTok.
- Ảnh gốc: TikTok 1179×2556 (giao diện sáng), YouTube 738×1600 (giao diện tối). Tọa độ highlight tính theo pixel của ảnh gốc.
- Font dùng chung cho CSS và SVG: `"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif`. Màu nền trang `#f4f2ed`, mực `#1d1c1a`, chữ phụ `#6b675f`, đường viền `#dcd8cf`, thẻ trắng `#ffffff`. Không gradient, không emoji làm nhãn, không hiệu ứng thừa.
- Giữ ảnh ở thư mục `assets/`; ảnh gốc trong zip chỉ đọc, không sửa.

## Review Focus

Các tình huống spec ngầm đòi hỏi nhưng không nêu rõ. Mỗi dòng có test hoặc bước kiểm tra tại task ghi trong ngoặc.

1. Mở `index.html` từ `file://` rồi bấm xuất PNG: không được lỗi `SecurityError` (canvas bị chặn). (Task 4)
2. Tiêu đề hoặc chú thích chứa `&` hoặc `<`: SVG vẫn hợp lệ và chữ hiển thị đúng. (Task 2)
3. Khung highlight nằm ngoài ảnh hoặc lệch sang vùng thanh trạng thái bị cắt. (Task 1)
4. Màn hình 390px: trang không cuộn ngang, chỉ khung hướng dẫn cuộn ngang. (Task 5)
5. Chữ tiếng Việt có dấu trong PNG hiển thị đúng, không ô vuông. (Task 5)

---

## Cấu trúc file

| File | Trách nhiệm |
|---|---|
| `package.json` | Script `test` và `build` |
| `assets/*.jpg` | 8 ảnh gốc đổi tên theo khóa `tiktok-1`…`youtube-4` |
| `src/guide-data.js` | Dữ liệu khai báo: màu, chú thích, tọa độ highlight, ghi chú |
| `src/render-svg.js` | Hàm thuần dựng SVG của một hướng dẫn |
| `src/app.js` | Chuyển mục, hiển thị SVG, xuất PNG (chỉ chạy trong trình duyệt) |
| `src/style.css` | Giao diện khung trang (nút chuyển, nút xuất, thẻ chứa SVG) |
| `src/index.template.html` | Khung HTML có các dấu thay thế |
| `tools/build.js` | Nhúng CSS, JS và ảnh base64 vào `index.html` |
| `tests/*.test.js` | Test bằng `node --test` |
| `index.html` | Sản phẩm sau build (không sửa tay) |

---

### Task 1: Ảnh và dữ liệu hướng dẫn

**Files:**
- Create: `package.json`, `assets/tiktok-1.jpg` … `assets/youtube-4.jpg`, `src/guide-data.js`
- Test: `tests/guide-data.test.js`

**Interfaces:**
- Produces: `GuideData = { STEP_COLORS: string[4], GUIDES: { tiktok: Guide, youtube: Guide } }` với
  `Guide = { id, tabLabel, title, subtitle, fileName, image: {width, height, cropTop}, steps: Step[4], note?: string[] }`
  và `Step = { n: 1..4, color: string, imageKey: string, caption: {text: string, target: string}, highlight: {x, y, w, h} }`.
  Khóa ảnh: `tiktok-1..4`, `youtube-1..4`, ứng với file `assets/<khóa>.jpg`.

- [ ] **Step 1: Chuẩn bị ảnh.** Giải nén hai file zip trong `docs/` vào **hai thư mục mới, rỗng** (nằm ngoài dự án), rồi copy vào `assets/` theo bảng:

  | Khóa | File gốc (trong zip) | Nội dung |
  |---|---|---|
  | `tiktok-1` | `WhatsApp Image 2026-12-21 at 13.49.47 (1).jpeg` | Feed, nút chia sẻ |
  | `tiktok-2` | `…13.49.47.jpeg` | "Share to", nút More |
  | `tiktok-3` | `…13.49.47 (2).jpeg` | Bảng chia sẻ iOS, Raindrop.io |
  | `tiktok-4` | `…13.49.47 (3).jpeg` | "New link", nút Save |
  | `youtube-1` | `…14.03.29.jpeg` | Dưới video, nút chia sẻ |
  | `youtube-2` | `…14.03.29 (1).jpeg` | "Share", nút More |
  | `youtube-3` | `…14.03.29 (2).jpeg` | Bảng chia sẻ iOS, Raindrop.io |
  | `youtube-4` | `…14.03.30.jpeg` | "New video", nút Save |

  Kiểm tra: `assets/` có đúng 8 file `.jpg`.

- [ ] **Step 2: Tạo `package.json`** với `"scripts": {"test": "node --test tests/", "build": "node tools/build.js"}`, không có dependency.

- [ ] **Step 3: Viết test `tests/guide-data.test.js` (phải fail vì chưa có `src/guide-data.js`).** Các test, đặt tên đúng như sau:
  - `hai hướng dẫn, mỗi hướng dẫn 4 bước đánh số 1..4`
  - `màu bước đúng thứ tự STEP_COLORS và giống nhau ở cả hai mục`: so sánh với `['#e8590c','#1971c2','#2f9e44','#7048e8']`.
  - `chú thích đúng: target là Chia sẻ, More, Raindrop.io, Save`; `caption.text` của cả 4 bước là `"Bấm"`.
  - `khóa ảnh duy nhất và mỗi khóa có file assets/<khóa>.jpg`
  - `kích thước ảnh khai báo khớp ảnh thật`: tự đọc kích thước từ marker SOF0/SOF2 của JPEG (đọc byte, không dùng thư viện); kỳ vọng TikTok 1179×2556, YouTube 738×1600.
  - `highlight nằm trong vùng hiển thị`: với mọi bước, `x ≥ 0`, `x+w ≤ width`, `y ≥ cropTop`, `y+h ≤ height`, `w > 0`, `h > 0`. (Review Focus 3)
  - `chỉ TikTok có ghi chú`: `tiktok.note` là mảng chứa dòng có chuỗi `TikTok - Make Your Day`; `youtube.note` là `undefined`.
  - `tên file xuất là ASCII`: khớp `/^[a-z0-9-]+\.png$/` và đúng hai tên trong Global Constraints.

- [ ] **Step 4: Chạy test, xác nhận fail.** Chạy `npm test`. Kỳ vọng: FAIL, `Cannot find module '../src/guide-data.js'`.

- [ ] **Step 5: Viết `src/guide-data.js`** (UMD, xuất `GuideData` theo đúng Interfaces). Giá trị cố định:
  - `tiktok`: `tabLabel: 'TikTok'`, `title: 'Lưu link TikTok vào Raindrop.io'`, `subtitle: 'Làm trên iPhone · 4 bước'`, `image: {width: 1179, height: 2556, cropTop: 130}`, `note: ['Raindrop sẽ lưu tiêu đề chung "TikTok - Make Your Day" và ô ảnh bìa để trống.', 'Bạn có thể thêm ghi chú hoặc tag trước khi bấm Save.']`.
  - `youtube`: `tabLabel: 'YouTube'`, `title: 'Lưu video YouTube vào Raindrop.io'`, cùng `subtitle`, `image: {width: 738, height: 1600, cropTop: 100}`, không có `note`.
  - Tọa độ highlight ban đầu (pixel ảnh gốc, ước lượng từ ảnh, sẽ chỉnh ở Task 5):

    | Khóa | x | y | w | h |
    |---|---|---|---|---|
    | `tiktok-1` | 1010 | 1930 | 150 | 160 |
    | `tiktok-2` | 960 | 1888 | 176 | 230 |
    | `tiktok-3` | 603 | 1796 | 228 | 290 |
    | `tiktok-4` | 913 | 243 | 232 | 158 |
    | `youtube-1` | 500 | 655 | 90 | 84 |
    | `youtube-2` | 583 | 935 | 100 | 145 |
    | `youtube-3` | 376 | 1122 | 146 | 182 |
    | `youtube-4` | 570 | 150 | 148 | 104 |

- [ ] **Step 6: Chạy test, xác nhận pass.** Chạy `npm test`. Kỳ vọng: tất cả test của `guide-data.test.js` PASS.

---

### Task 2: Hàm dựng SVG

**Files:**
- Create: `src/render-svg.js`
- Test: `tests/render-svg.test.js`

**Interfaces:**
- Consumes: `GuideData.GUIDES` (Task 1).
- Produces:
  - `RenderSvg.LAYOUT = { margin: 60, phoneWidth: 360, gap: 90 }` cùng các hằng số bố cục khác do người làm chọn.
  - `RenderSvg.guideSize(guide: Guide): {width: number, height: number}`. `width = 2*margin + 4*phoneWidth + 3*gap = 1830`.
  - `RenderSvg.buildGuideSvg(guide: Guide, images: Record<string, string>): string`. `images` ánh xạ khóa ảnh sang data URI. Trả về chuỗi `<svg …>` hoàn chỉnh.
  - `RenderSvg.escapeXml(s: string): string`.

- [ ] **Step 1: Viết test `tests/render-svg.test.js` (phải fail).** Dùng `GuideData.GUIDES.tiktok` và `images` giả `{ 'tiktok-1': 'data:image/jpeg;base64,AAA1', … }` (mỗi khóa một chuỗi khác nhau). Các test:
  - `svg hợp lệ gốc`: bắt đầu bằng `<svg`, có `xmlns="http://www.w3.org/2000/svg"`, có `viewBox="0 0 1830 <height>"` với `height` bằng `guideSize(guide).height`.
  - `mỗi bước có ảnh đúng khóa`: chứa 4 data URI đã đưa vào, theo đúng thứ tự bước 1→4.
  - `có đúng 4 khung highlight và 3 mũi tên`: đếm `class="hl"` = 4 và `class="arrow"` = 3.
  - `khung highlight dùng màu của bước`: mỗi `STEP_COLORS[i]` xuất hiện trong thẻ có `class="hl"` thứ i.
  - `viewBox mỗi ảnh đã cắt thanh trạng thái`: chứa `viewBox="0 130 1179 2426"` cho TikTok (và `0 100 738 1500` khi dựng YouTube).
  - `độ dày khung giữ nguyên trên màn hình`: `stroke-width` của khung lớn hơn 8 với TikTok, vì ảnh bị thu nhỏ, độ dày được nhân `1/scale` trong hệ tọa độ ảnh. Test: `stroke-width` tiktok > `stroke-width` youtube (TikTok thu nhỏ nhiều hơn).
  - `chú thích có chữ đúng`: chứa `Chia sẻ`, `More`, `Raindrop.io`, `Save` và `Bấm`.
  - `ghi chú chỉ xuất hiện khi có note`: TikTok có `class="note"` và chuỗi `TikTok - Make Your Day`; YouTube thì không có `class="note"`.
  - `thoát ký tự XML` (Review Focus 2): dựng với bản sao guide có `title: 'A & <B>'` → kết quả chứa `A &amp; &lt;B&gt;` và không chứa `<B>`.
  - `không có tài nguyên ngoài`: bỏ chuỗi `xmlns="http://www.w3.org/2000/svg"` đi thì kết quả không còn `http://` hoặc `https://`.
  - `nền trắng`: có `<rect` phủ toàn bộ với `fill="#ffffff"`.

- [ ] **Step 2: Chạy test, xác nhận fail.** Chạy `node --test tests/render-svg.test.js`. Kỳ vọng: FAIL, `Cannot find module '../src/render-svg.js'`.

- [ ] **Step 3: Viết `src/render-svg.js`** (UMD, xuất `RenderSvg`). Bố cục trong SVG, từ trên xuống: nền trắng; tiêu đề và phụ đề (căn trái tại `margin`); hàng 4 khung điện thoại; hàng chú thích dưới mỗi khung; ghi chú (nếu có); lề dưới. Mỗi khung điện thoại:
  - Một `<svg x y width=phoneWidth height=…>` lồng nhau với `viewBox="0 <cropTop> <width> <height-cropTop>"`, trong đó `<image href=data-URI width=<width> height=<height>>` và khung `<rect class="hl">` theo tọa độ ảnh gốc.
  - Góc bo tròn và viền mảnh `#dcd8cf` quanh khung điện thoại (đặt bằng `clip-path` hoặc `rx`).
  - Độ dày khung và bán kính badge số ở góc khung highlight tính bằng `đơn vị bố cục / scale`, với `scale = phoneWidth / image.width`, để chiều dày nhìn thấy trên màn hình như nhau ở cả hai mục (khoảng 5 đơn vị bố cục cho viền, 16 cho badge).
  - Mũi tên `<g class="arrow">` giữa các khung, ở giữa chiều cao khung, màu xám trung tính.
  - Chú thích: số bước ở dạng chấm tròn màu của bước, rồi `text` và `target` (target in đậm, màu của bước).
  - Dùng `font-family` trong Global Constraints, ghi trực tiếp lên phần tử `<text>` để PNG khớp màn hình.
  - Mọi chuỗi từ dữ liệu đi qua `escapeXml`.
  - Ghi chú dài đã tách sẵn thành mảng dòng trong dữ liệu, mỗi dòng một `<text class="note">`, không tự xuống dòng.

- [ ] **Step 4: Chạy test, xác nhận pass.** Chạy `npm test`. Kỳ vọng: toàn bộ test của hai file PASS.

---

### Task 3: Script build

**Files:**
- Create: `tools/build.js`, `src/index.template.html` (bản tối thiểu, hoàn thiện ở Task 4), `src/style.css` (rỗng, điền ở Task 4), `src/app.js` (rỗng, điền ở Task 4)
- Test: `tests/build.test.js`

**Interfaces:**
- Consumes: `assets/<khóa>.jpg` (Task 1), `src/guide-data.js`, `src/render-svg.js`.
- Produces:
  - `buildHtml(parts: {template: string, styles: string, scripts: Record<string,string>, images: Record<string,string>}): string`: thay các dấu `<!--STYLE-->`, `<!--IMAGES-->` và `<!--SCRIPT:<tên file>-->` trong `template`. Ảnh được nhúng thành `<script>window.IMAGES = {…};</script>`, giá trị là `data:image/jpeg;base64,…`.
  - Chạy `node tools/build.js` ghi `index.html` ở gốc dự án; các file được nhúng theo thứ tự `guide-data.js`, `render-svg.js`, `app.js`.

- [ ] **Step 1: Viết test `tests/build.test.js` (phải fail).** Test:
  - `buildHtml thay hết dấu thay thế`: với `template` chứa `<!--STYLE-->`, `<!--IMAGES-->`, `<!--SCRIPT:a.js-->`, kết quả chứa nội dung style, `window.IMAGES`, nội dung `a.js` và không còn `<!--`.
  - `ảnh là data URI jpeg`: kết quả chứa `data:image/jpeg;base64,` đúng số ảnh đưa vào.
  - `build thật tạo index.html tự chứa`: gọi hàm build của `tools/build.js` (xuất thêm `build(rootDir)`), đọc `index.html` và kiểm tra: có 8 data URI jpeg, không có `<script src=`, không có `<link `, không có `http://` hoặc `https://` ngoài chuỗi `http://www.w3.org/2000/svg`.

- [ ] **Step 2: Chạy test, xác nhận fail.** Chạy `node --test tests/build.test.js`. Kỳ vọng: FAIL, `Cannot find module '../tools/build.js'`.

- [ ] **Step 3: Viết `tools/build.js`**: xuất `buildHtml` và `build(rootDir)`; khi chạy trực tiếp (`require.main === module`) thì gọi `build(<gốc dự án>)` và in đường dẫn file đã ghi cùng dung lượng (KB). Template tối thiểu chỉ cần chứa ba loại dấu thay thế.

- [ ] **Step 4: Chạy test, xác nhận pass.** Chạy `npm test`, rồi `npm run build`. Kỳ vọng: toàn bộ test PASS, và `index.html` được tạo với dung lượng khoảng 1,5–2 MB.

---

### Task 4: Giao diện trang, chuyển mục và xuất PNG

**Files:**
- Modify: `src/index.template.html`, `src/style.css`, `src/app.js`

**Interfaces:**
- Consumes: `GuideData.GUIDES`, `RenderSvg.buildGuideSvg(guide, images)`, `RenderSvg.guideSize(guide)`, `window.IMAGES` (Task 3).
- Produces (global `window.GuideApp`):
  - `showGuide(id: 'tiktok'|'youtube'): void`: hiển thị SVG của mục đó trong `#stage`, đặt `aria-selected` đúng cho nút chuyển.
  - `exportPng(guide: Guide, images: Record<string,string>, targetWidth: number): Promise<Blob>`: dựng SVG, nạp vào `Image`, vẽ lên canvas có nền trắng rộng `targetWidth` (chiều cao theo tỷ lệ), trả về Blob `image/png`.
  - `currentId: string`.

Cấu trúc HTML cố định (để test trình duyệt và CSS bám vào): `<div id="tabs" role="tablist">` chứa hai `<button role="tab" data-guide="tiktok|youtube">`; `<button id="export-btn">Xuất PNG</button>`; `<div id="stage">`.

- [ ] **Step 1: Viết `src/index.template.html` và `src/style.css`.** Đặt `<html lang="vi">`, tiêu đề trang "Lưu link vào Raindrop". Nút chuyển kiểu segmented control: nút đang chọn nền mực `#1d1c1a`, chữ trắng. Nút "Xuất PNG" đặt cùng hàng, canh phải. `#stage` là thẻ trắng viền `#dcd8cf`, `overflow-x: auto`; SVG bên trong có `min-width: 960px; width: 100%; height: auto; display: block`. Thân trang không được cuộn ngang. Vùng bấm của nút tối thiểu 44px chiều cao.

- [ ] **Step 2: Viết `src/app.js`** theo Interfaces. Mở trang thì gọi `showGuide('tiktok')`. Bấm "Xuất PNG" gọi `exportPng(GUIDES[currentId], IMAGES, 2000)`, tạo `<a download=guide.fileName href=URL.createObjectURL(blob)>` rồi `.click()`, sau đó thu hồi URL. Tránh `foreignObject`, không dùng web font (SVG làm ảnh không tải được font ngoài).

- [ ] **Step 3: Build và mở bằng `file://`.** Chạy `npm run build`, rồi mở `file:///C:/Users/Duong/VibeCoding/Guide-app/Save-to-raindrop/index.html` trong trình duyệt (công cụ `preview_*`). Kỳ vọng: trang hiện mục TikTok với 4 bước. Bấm nút "YouTube" thì SVG đổi sang mục YouTube, và nút được chọn đổi theo.

- [ ] **Step 4: Kiểm tra xuất PNG trên `file://`** (Review Focus 1). Chạy trong console của trang:
  ```js
  const b = await GuideApp.exportPng(GuideData.GUIDES.tiktok, IMAGES, 2000);
  const bm = await createImageBitmap(b);
  [b.type, bm.width, bm.height]
  ```
  Kỳ vọng: `["image/png", 2000, <số nguyên = round(2000 × height/width của SVG)>]` và không ném `SecurityError`. Lặp lại với `youtube`, kỳ vọng cùng kết quả về dạng.

- [ ] **Step 5: Kiểm tra nút Xuất PNG.** Trong console, thay `HTMLAnchorElement.prototype.click` bằng hàm ghi lại `this.download` vào biến, rồi bấm `#export-btn` ở mục TikTok và ở mục YouTube. Kỳ vọng: lần lượt ghi nhận `huong-dan-tiktok-raindrop.png` và `huong-dan-youtube-raindrop.png`.

---

### Task 5: Nghiệm thu hình ảnh

**Files:**
- Modify: `src/guide-data.js` (chỉ chỉnh tọa độ `highlight` nếu lệch)

**Interfaces:**
- Consumes: `index.html` đã build (Task 4).

- [ ] **Step 1: Kiểm tra từng khung trong 8 bước.** Mở `index.html` ở độ rộng 1280px, phóng to từng khung điện thoại bằng ảnh chụp màn hình. Mỗi khung highlight phải bao trọn nút cần bấm (và nhãn chữ bên dưới nếu có), chừa lề khoảng 8px, và không che nút lân cận. Ghi lại khung nào lệch, rồi chỉnh `highlight` trong `src/guide-data.js`.

- [ ] **Step 2: Build lại và chạy test.** Chạy `npm run build && npm test`. Kỳ vọng: test PASS, trong đó có test highlight nằm trong vùng ảnh.

- [ ] **Step 3: Kiểm tra màn hình điện thoại** (Review Focus 4). Đặt độ rộng cửa sổ 390px. Chạy trong console:
  ```js
  document.documentElement.scrollWidth <= window.innerWidth
  ```
  Kỳ vọng: `true` (trang không cuộn ngang), còn `#stage` cuộn ngang được và cuộn đến bước ④. Nút chuyển và nút Xuất PNG đều thấy được, cao ít nhất 44px.

- [ ] **Step 4: Kiểm tra chữ trong PNG** (Review Focus 5). Xuất PNG cả hai mục, mở ảnh và đọc bằng mắt. Tiêu đề, chú thích và ghi chú TikTok có dấu tiếng Việt hiển thị đúng, không có ô vuông. Ảnh khớp với trang: cùng 4 khung, cùng màu, cùng chú thích.

- [ ] **Step 5: Đối chiếu với spec.** Kiểm tra từng mục "Mục tiêu" trong design doc: hai mục tách riêng, 4 bước trái→phải, màu và badge số, border dày, chú thích, nút xuất PNG, mở được bằng `file://`, cuộn ngang trên điện thoại. Báo cáo kết quả kèm ảnh chụp màn hình; mục nào chưa đạt thì nêu rõ.

---

## Tự rà soát

- **Phủ spec:** hai mục chuyển bằng nút (Task 4); 4 bước ngang, màu, badge, border, chú thích (Task 1–2); xuất PNG 2000px nền trắng (Task 4); `file://` và không mạng (Task 3–4); cuộn ngang trên điện thoại (Task 4–5); ghi chú TikTok (Task 1–2); cắt thanh trạng thái (Task 2, bằng `viewBox`); anti-goals về khung lệch (Task 1, 5), PNG khác trang (kiến trúc một SVG, Task 4–5), trông như đồ AI sinh (Global Constraints). Không có mục spec nào thiếu task.
- **Nhất quán tên:** `GuideData`, `RenderSvg`, `GuideApp`, `buildGuideSvg`, `guideSize`, `escapeXml`, `exportPng`, `showGuide`, `buildHtml` giữ nguyên ở mọi task.
- **Chỗ lệch so với design doc (đã nêu trong Architecture):** thay vì "lớp SVG phủ lên từng ảnh" cộng một hàm xuất riêng, tôi dựng **một SVG cho cả hướng dẫn** và dùng chung cho hiển thị và xuất PNG. Cách này vẫn đúng ràng buộc của design doc (viewBox theo pixel ảnh gốc, khai báo tọa độ một chỗ), và loại bỏ nguy cơ PNG khác trang. Cái giá phải trả là bố cục SVG cố định, nên trên điện thoại phải cuộn ngang.
