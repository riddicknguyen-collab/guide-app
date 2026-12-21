# Mục "Xem lại trên Raindrop" và icon trên nút — Kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm mục thứ ba "Xem lại trên Raindrop" (2 bước) vào trang hướng dẫn và đặt icon TikTok, YouTube, Raindrop lên ba nút chuyển.

**Architecture:** Dữ liệu hướng dẫn đã khai báo trong `guide-data.js`, nên mục mới chỉ là một mục dữ liệu thứ ba; phần dựng SVG chỉ cần bỏ giả định "luôn 4 bước". Tên tài khoản được sơn thẳng lên file ảnh trong `assets/` trước khi nhúng. Icon TikTok và Raindrop là PNG cắt từ ảnh có sẵn, nhúng base64 qua một dấu thay thế mới trong template; icon YouTube là SVG nhúng thẳng trong nút.

**Tech Stack:** HTML/CSS/JS thuần, Node 26 (`node --test`), PowerShell + `System.Drawing` để xử lý ảnh một lần (không thêm thư viện).

**Spec:** `docs/superpowers/specs/2026-12-21-review-in-raindrop-design.md`

## Global Constraints

- Thư mục không phải git repo: không có bước commit. Theo dõi tiến độ bằng ledger như các lần trước.
- Không thêm thư viện, không cần mạng. Vẫn phải qua toàn bộ 30 test hiện có (trừ các test được sửa nêu rõ dưới đây).
- Màu bước dùng chung: `STEP_COLORS = ['#e8590c', '#1971c2', '#2f9e44', '#7048e8']`; mục 2 bước dùng hai màu đầu.
- Nhãn nút thứ ba: `Xem lại trên Raindrop`. `data-guide` của mục mới: `raindrop`.
- Tên file PNG xuất: `huong-dan-xem-lai-raindrop.png`; PNG vẫn rộng 2000px, nền trắng.
- Ảnh mới có kích thước 738×1600; dùng `cropTop: 100` như ảnh YouTube.
- Hai mục cũ không đổi: PNG xuất ra phải nặng đúng **1654762 byte (TikTok)** và **1156951 byte (YouTube)**.
- Animation vẫn chỉ nằm ở CSS của trang; SVG do `buildGuideSvg` trả về không chứa `<style>`, `<animate>`, `<set>`, `@keyframes`, `animation`, `<script>`.
- Tên tài khoản (`JD_nguyen`) không được đọc được ở trang, ở PNG, hay trong ảnh nhúng của `index.html`.
- Font, màu nền, màu mực, viền: giữ như `src/style.css` hiện có (`--page #f4f2ed`, `--ink #1d1c1a`, `--line #dcd8cf`).

## Review Focus

1. Tên tài khoản còn đọc được trong ảnh nhúng (không chỉ trên màn hình). (Task 2: kiểm bằng pixel; Task 4: kiểm trong trình duyệt)
2. Hai mục cũ đổi hình hoặc đổi kích thước PNG sau khi sửa phần dựng SVG. (Task 1: test; Task 4: so byte)
3. Màn hình 390px: ba nút làm trang cuộn ngang hoặc nút bị cắt. (Task 3: test CSS; Task 4)
4. Mục 2 bước: chú thích bước 2 dài hơn khung điện thoại, bị cắt ở mép phải ảnh; SVG quá rộng/hẹp so với khung trang. (Task 1: test; Task 4: nhìn bằng mắt)
5. Icon: nút được chọn (nền tối) làm icon khó thấy; tên truy cập của nút bị icon làm sai. (Task 3: test; Task 4)

---

## Cấu trúc file

| File | Thay đổi |
|---|---|
| `src/render-svg.js` | `guideSize` tính theo `guide.steps.length` |
| `src/guide-data.js` | Thêm mục `raindrop` (2 bước) |
| `assets/raindrop-1.jpg`, `assets/raindrop-2.jpg` | Ảnh mới (ảnh 1 đã che tên tài khoản) |
| `assets/icon-tiktok.png`, `assets/icon-raindrop.png` | Icon cắt từ `assets/tiktok-3.jpg` |
| `src/index.template.html` | Nút thứ ba + icon trên cả ba nút |
| `src/style.css` | Kiểu icon, nút tự xuống dòng |
| `src/app.js` | Giới hạn độ rộng SVG theo khung hướng dẫn |
| `tools/build.js` | Dấu thay thế `<!--ICON:tên-->` |
| `tests/*.test.js` | Sửa và thêm test |

---

### Task 1: Dựng SVG với số bước bất kỳ

**Files:**
- Modify: `src/render-svg.js`
- Test: `tests/render-svg.test.js`

**Interfaces:**
- Consumes: `buildGuideSvg(guide, images)`, `guideSize(guide)`, `LAYOUT` (đã có).
- Produces: `guideSize(guide)` trả `width = 2 * LAYOUT.margin + n * LAYOUT.phoneWidth + (n - 1) * LAYOUT.gap` với `n = guide.steps.length`. Với `n = 4` bằng `1830` như cũ, với `n = 2` bằng `930`.

- [ ] **Step 1: Sửa và thêm test (phải fail).** Trong `tests/render-svg.test.js`:
  - Test `svg hợp lệ gốc`: thay phép so `width` với công thức bằng `2 * LAYOUT.margin + g.steps.length * LAYOUT.phoneWidth + (g.steps.length - 1) * LAYOUT.gap` (giữ phép so `1830`).
  - Thêm test `hướng dẫn 2 bước có width 930, 1 mũi tên và 2 khung`: tạo `g = { ...GUIDES.youtube, steps: GUIDES.youtube.steps.slice(0, 2) }`; kỳ vọng `guideSize(g).width === 930`, `buildGuideSvg(g, fakeImages(GUIDES.youtube))` chứa `viewBox="0 0 930 <height>"`, `count(svg, 'class="arrow"') === 1`, `count(svg, 'class="hl"') === 2`, và `count(svg, '<g clip-path="url(#clip-youtube-') === 2`.
  - Thêm test `phần tử cuối không bị tràn ra ngoài svg`: với `g` 2 bước ở trên, vị trí x của khung điện thoại cuối cộng `LAYOUT.phoneWidth` nhỏ hơn hoặc bằng `guideSize(g).width - LAYOUT.margin`.

- [ ] **Step 2: Chạy test, xác nhận fail.** Chạy `npm test`. Expected: các test mới FAIL (`width` ra `1830`, không phải `930`); các test còn lại PASS.

- [ ] **Step 3: Sửa `guideSize` trong `src/render-svg.js`** để dùng `guide.steps.length` thay vì số `4` và `3` cố định. Không đổi gì khác.

- [ ] **Step 4: Chạy test, xác nhận pass.** Chạy `npm test`. Expected: toàn bộ PASS.

---

### Task 2: Ảnh và dữ liệu mục "Xem lại trên Raindrop"

**Files:**
- Create: `assets/raindrop-1.jpg`, `assets/raindrop-2.jpg`
- Modify: `src/guide-data.js`, `tests/guide-data.test.js`, `tests/build.test.js`

**Interfaces:**
- Produces: `GuideData.GUIDES.raindrop` với `id: 'raindrop'`, `tabLabel: 'Xem lại trên Raindrop'`, `title: 'Xem lại video đã lưu trên Raindrop'`, `subtitle: 'Làm trên iPhone · 2 bước'`, `fileName: 'huong-dan-xem-lai-raindrop.png'`, `image: {width: 738, height: 1600, cropTop: 100}`, không có `note`, và 2 bước:

  | n | imageKey | caption.text | caption.target | highlight {x, y, w, h} |
  |---|---|---|---|---|
  | 1 | `raindrop-1` | `Bấm` | `All items` | 36, 316, 638, 86 |
  | 2 | `raindrop-2` | `Bấm vào` | `video vừa lưu` | 22, 222, 696, 302 |

  `color` của bước `i` là `STEP_COLORS[i]`.

- [ ] **Step 1: Chuẩn bị ảnh.** Ảnh gốc đã giải nén ở `…\scratchpad\whatsapp-zip-review\` (thư mục riêng, không nằm trong dự án). Copy `WhatsApp Image 2026-12-21 at 15.07.52 (1).jpeg` thành `assets/raindrop-2.jpg`. Copy `WhatsApp Image 2026-12-21 at 15.07.52.jpeg` thành `assets/raindrop-1.jpg`, rồi **sơn che tên tài khoản** bằng `System.Drawing` (PowerShell): lấy mẫu màu nền ở điểm `(520, 260)`, tô hình chữ nhật `x=22, y=226, w=340, h=72` bằng đúng màu đó, lưu lại JPEG chất lượng 92 vào `assets/raindrop-1.jpg`. Ảnh gốc không bị sửa.

- [ ] **Step 2: Kiểm tra việc che tên** (Review Focus 1). Đọc `assets/raindrop-1.jpg` bằng mắt: dòng chữ "JD_nguyen" không còn, vùng đó phẳng màu nền. Kiểm tra bằng số: bằng `System.Drawing`, mọi điểm ảnh trong khung `(22, 226, 340, 72)` lệch màu nền không quá 6 trên mỗi kênh. Expected: cả hai đều đạt. Đồng thời xác nhận các nút `settings` (góc trái) và `…` (góc phải) ở phía trên vẫn còn nguyên.

- [ ] **Step 3: Sửa test (phải fail).** Trong `tests/guide-data.test.js`:
  - `hai hướng dẫn…` đổi thành `ba hướng dẫn: tiktok 4 bước, youtube 4 bước, raindrop 2 bước`: kiểm `Object.keys(GUIDES).sort()` là `['raindrop','tiktok','youtube']`, số bước lần lượt 4, 4, 2, và `n` của mỗi bước là `1..số bước`.
  - `màu bước…`: với mọi hướng dẫn, `steps[i].color === STEP_COLORS[i]`.
  - `chú thích đúng…`: chỉ áp cho `tiktok` và `youtube` (target `Chia sẻ, More, Raindrop.io, Save`, text `Bấm`); thêm kiểm cho `raindrop`: target `['All items', 'video vừa lưu']`, text `['Bấm', 'Bấm vào']`.
  - `khóa ảnh duy nhất…`: tổng 10 khóa, đều duy nhất, mỗi khóa có `assets/<khóa>.jpg`.
  - `kích thước ảnh khai báo khớp ảnh thật`: thêm `raindrop` 738×1600 (đọc từ SOF của JPEG như đã có).
  - `chỉ TikTok có ghi chú`: `youtube.note` và `raindrop.note` đều là `undefined`.
  - `tên file xuất là ASCII`: thêm `raindrop.fileName === 'huong-dan-xem-lai-raindrop.png'`.
  - Trong `tests/build.test.js`, `build thật tạo index.html tự chứa`: số data URI jpeg kỳ vọng đổi từ `8` thành `10`.

- [ ] **Step 4: Chạy test, xác nhận fail.** Chạy `npm test`. Expected: các test vừa sửa FAIL (chưa có mục `raindrop`); không có lỗi khác.

- [ ] **Step 5: Thêm mục `raindrop` vào `src/guide-data.js`** theo bảng Interfaces. Dùng lại hàm `steps(prefix, boxes)` hiện có, mở rộng để nhận mảng chú thích riêng (`text`, `target`) thay vì `TARGETS` cố định, sao cho hai mục cũ cho ra đúng dữ liệu như trước.

- [ ] **Step 6: Chạy test, xác nhận pass.** Chạy `npm test`. Expected: toàn bộ PASS.

---

### Task 3: Nút thứ ba và icon trên nút

**Files:**
- Create: `assets/icon-tiktok.png`, `assets/icon-raindrop.png`, `tests/template.test.js`
- Modify: `src/index.template.html`, `src/style.css`, `src/app.js`, `tools/build.js`, `tests/build.test.js`, `tests/style.test.js`

**Interfaces:**
- Consumes: `GUIDES.raindrop` (Task 2), `data-guide` của nút khớp khóa trong `GUIDES`.
- Produces:
  - Dấu thay thế `<!--ICON:tên-->` trong template, thay bằng `data:image/png;base64,…` của `assets/icon-<tên>.png`.
  - `buildHtml({ template, styles, scripts, images, icons })`, trong đó `icons: Record<string, string>` ánh xạ `tên` sang data URI.
  - Ba nút `[role="tab"]` với `data-guide` là `tiktok`, `youtube`, `raindrop`; mỗi nút có icon là phần tử đầu tiên, rồi nhãn.

- [ ] **Step 1: Cắt icon.** Từ `assets/tiktok-3.jpg` (1179×2556), bằng `System.Drawing`, cắt hai vùng, thu về 96×96, lưu PNG:
  - `assets/icon-tiktok.png`: vùng `(109, 1527, 182, 182)` (biểu tượng TikTok trong bảng chia sẻ).
  - `assets/icon-raindrop.png`: vùng `(623, 1815, 188, 188)` (biểu tượng Raindrop.io).
  Đọc cả hai ảnh bằng mắt: biểu tượng nằm trọn, không dính mép nền khác. Chỉnh vùng cắt nếu cần.

- [ ] **Step 2: Viết test (phải fail).**
  - `tests/template.test.js` (đọc `src/index.template.html`): `có ba nút chuyển theo thứ tự tiktok, youtube, raindrop` (các `data-guide` đúng thứ tự; chỉ nút `tiktok` có `aria-selected="true"`); `nhãn nút thứ ba là Xem lại trên Raindrop`; `icon là trang trí: mọi <img class="tab-icon"> có alt rỗng`; `nút tiktok và raindrop dùng dấu thay thế ICON, nút youtube dùng svg`: kiểm `<!--ICON:tiktok-->`, `<!--ICON:raindrop-->` và một `<svg class="tab-icon"`.
  - `tests/build.test.js`: `buildHtml thay dấu ICON bằng data URI png` (template `<img src="<!--ICON:a-->">`, `icons: {a: 'data:image/png;base64,AA'}` → kết quả chứa data URI, không còn `<!--`); và trong `build thật…` kiểm có đúng 2 chuỗi `data:image/png;base64,` trong `index.html`.
  - `tests/style.test.js`: `ba nút chuyển không làm trang cuộn ngang trên màn hình hẹp` (CSS có `#tabs` với `flex-wrap: wrap` và `max-width: 100%`); `icon trên nút có kích thước cố định và bo góc` (có quy tắc `.tab-icon` với `width`, `height` và `border-radius`).

- [ ] **Step 3: Chạy test, xác nhận fail.** Chạy `npm test`. Expected: các test mới FAIL; test cũ PASS.

- [ ] **Step 4: Sửa `src/index.template.html`.** Thêm nút thứ ba và icon theo cấu trúc: `<button type="button" role="tab" data-guide="…" aria-selected="…"><img class="tab-icon" alt="" src="<!--ICON:tên-->">Nhãn</button>`. Nút YouTube dùng SVG nhúng thẳng, chép đúng:
  `<svg class="tab-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#ff0000"/><path d="M10 9l5.5 3L10 15z" fill="#ffffff"/></svg>`

- [ ] **Step 5: Sửa `tools/build.js`:** `buildHtml` nhận thêm `icons`; `build(rootDir)` đọc mọi `assets/icon-*.png` thành `icons` với khóa là phần giữa `icon-` và `.png`.

- [ ] **Step 6: Sửa `src/style.css`:**
  - `#tabs` thêm `flex-wrap: wrap` và `max-width: 100%`; `#tabs button` dùng `display: inline-flex; align-items: center; gap: 8px`.
  - `.tab-icon { width: 22px; height: 22px; flex: none; border-radius: 24%; box-shadow: 0 0 0 1px var(--line); }`. Với nút đang chọn (nền tối) icon vẫn thấy rõ.
  - `@media (max-width: 520px) { #tabs button { padding: 0 12px; } }`.
  - `#stage svg` thêm `margin: 0 auto`.

- [ ] **Step 7: Sửa `src/app.js`:** sau khi gán `innerHTML` trong `showGuide`, đặt `svg.style.maxWidth = RenderSvg.guideSize(guide).width + 'px'` để mục 2 bước không phóng quá khổ trong khung trang. Không đổi `exportPng`.

- [ ] **Step 8: Build và chạy test.** Chạy `npm run build && npm test`. Expected: toàn bộ PASS, `index.html` có 10 data URI jpeg và 2 data URI png.

---

### Task 4: Nghiệm thu

**Files:** chỉ chỉnh `src/guide-data.js` (tọa độ highlight, chú thích) hoặc `src/style.css` nếu bước nào không đạt.

**Interfaces:** Consumes `index.html` đã build (Task 3).

- [ ] **Step 1: Khung highlight của mục mới.** Mở `index.html` bằng Chrome (`file://`), chọn nút "Xem lại trên Raindrop", phóng to từng khung. Khung bước 1 bao trọn dòng "All items" (biểu tượng, chữ, số 1.659) và không chạm dòng "Unsorted"; khung bước 2 bao trọn một mục đầu danh sách (ảnh bìa, tiêu đề, nhãn Unsorted, nguồn) và không chạm mục thứ hai. Chỉnh tọa độ nếu lệch.

- [ ] **Step 2: Tên tài khoản** (Review Focus 1). Trong console, giải mã `IMAGES['raindrop-1']`, vẽ lên canvas, đọc vùng `(22, 226, 340, 72)` và đo độ lệch lớn nhất so với màu nền. Expected: không quá 6 trên mỗi kênh. Xuất PNG của mục mới và đọc ảnh bằng mắt: không còn tên tài khoản.

- [ ] **Step 3: PNG hai mục cũ không đổi** (Review Focus 2). Xuất PNG TikTok và YouTube. Expected: nặng đúng `1654762` và `1156951` byte.

- [ ] **Step 4: PNG mục mới.** Xuất bằng nút (click thật). Expected: file `huong-dan-xem-lai-raindrop.png`, rộng 2000px, cao `round(2000 × height / 930)`; chú thích bước 2 không bị cắt ở mép phải (Review Focus 4). Nếu chú thích dài hơn khung điện thoại và sát hoặc vượt mép ảnh, rút ngắn chú thích (ghi Ruling) hoặc tăng lề phải của SVG.

- [ ] **Step 5: Màn hình 390px** (Review Focus 3). Đặt viewport `390x844`. Expected: `document.documentElement.scrollWidth <= window.innerWidth` ở cả ba mục; ba nút nằm trong màn hình (tự xuống dòng nếu cần), mỗi nút cao ít nhất 44px.

- [ ] **Step 6: Icon và nút** (Review Focus 5). Expected: hai `<img class="tab-icon">` có `naturalWidth > 0`; chụp màn hình khi từng nút được chọn: icon TikTok, YouTube, Raindrop đều nhìn rõ, không méo, không dính nền lạ ở góc. Tên truy cập của ba nút (đọc từ snapshot trợ năng) là `TikTok`, `YouTube`, `Xem lại trên Raindrop`.

- [ ] **Step 7: Chuyển động.** Ở mục mới: có đúng 3 animation (1 mũi tên và 2 khung); giả lập `prefers-reduced-motion: reduce` thì còn 0. Bấm lần lượt cả ba nút: `aria-selected` luôn đúng một nút là `true`.

- [ ] **Step 8: Báo cáo** kèm ảnh chụp từng mục và icon; mục nào chưa đạt thì nêu rõ và sửa.

---

## Tự rà soát

- **Phủ spec:** nút thứ ba và 2 bước (Task 2, 3); khung nhấn một mục ở bước 2 (Task 2 dữ liệu, Task 4 Step 1); icon trên cả ba nút (Task 3); che tên tài khoản trong dữ liệu ảnh (Task 2 Step 1–2, Task 4 Step 2); xuất PNG mục mới (Task 4 Step 4); hai mục cũ không đổi (Task 4 Step 3); số bước linh hoạt (Task 1); 390px (Task 3, 4). Không thiếu mục nào.
- **Nhất quán tên:** `GUIDES.raindrop`, khóa ảnh `raindrop-1`/`raindrop-2`, `data-guide="raindrop"`, `<!--ICON:tên-->`, `icons`, `guideSize` giữ nguyên ở mọi task.
- **Điểm khác design doc gốc:** thanh che trong SVG được thay bằng sơn thẳng lên ảnh; đã nêu trong design doc mới.
- **Rủi ro cần xem khi làm:** chú thích "Bấm vào video vừa lưu" dài khoảng 325 đơn vị so với khung điện thoại 360 trừ phần số bước; SVG của mục mới chỉ rộng 930 nên chú thích sát mép phải. Task 4 Step 4 kiểm tra việc này.
