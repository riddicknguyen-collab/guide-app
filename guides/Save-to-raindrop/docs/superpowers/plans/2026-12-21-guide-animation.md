> **Đã thay thế (2026-12-21):** phần animation theo bước (làm mờ bước, nút Phát lại, khung "thở", badge nảy) đã được gỡ theo yêu cầu. Hiện chỉ còn animation đường line của các mũi tên bằng CSS (`#stage .arrow line`, keyframes `arrow-flow`), tắt khi bật giảm chuyển động. Tài liệu bên dưới chỉ còn giá trị lịch sử.

# Animation nhấn mạnh luồng 4 bước — Kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trang tự chạy một lượt từ bước ① đến ④ (bước đang chạy sáng rõ, khung highlight vẽ dần, mũi tên chạy), rồi các khung "thở" nhẹ; có nút Phát lại; PNG xuất ra vẫn tĩnh.

**Architecture:** SVG chỉ thêm các thẻ nhóm và thuộc tính `data-*` (không có style hay animation bên trong), nên PNG không đổi. Mọi chuyển động nằm ở CSS của trang, điều khiển bằng thuộc tính `data-step` trên `#stage`. Một bộ điều phối thời gian thuần JS (`Sequence`) đổi `data-step` theo từng bước và được test bằng đồng hồ giả trong Node.

**Tech Stack:** HTML/CSS/JS thuần (classic script, UMD), Node 26 (`node --test`), CSS animation, không thêm thư viện.

**Spec:** `docs/superpowers/specs/2026-12-21-guide-animation-design.md` (bổ sung cho `2026-12-21-save-to-raindrop-guide-design.md`)

## Global Constraints

- Thư mục không phải git repo: không có bước commit. Theo dõi tiến độ bằng ledger như lần trước.
- Không thêm thư viện. Chỉ CSS và JS thuần. Mọi file nguồn mới là classic script bọc UMD (Node → `module.exports`; trình duyệt → `window.<Tên>`).
- Vẫn phải qua cả 23 test hiện có.
- Một lượt chạy: 4 bước × 1500 ms, rồi `done` sau thêm 1500 ms, tổng 6000 ms. Nhịp "thở" 2,4 s một vòng. Mức mờ của bước không phải bước đang chạy: opacity `0.45`.
- Nhãn nút mới: `Phát lại`.
- **PNG vẫn tĩnh, đủ 4 bước sáng đủ.** SVG do `buildGuideSvg` trả về không được chứa `<style>`, `<animate>`, `<set>`, `@keyframes`, `animation` hay `<script>`.
- Người bật `prefers-reduced-motion: reduce`: không có `data-step`, không animation, nút Phát lại ẩn.
- Không đổi tọa độ, màu hay chú thích đã có.
- "Chú thích đậm lên" trong spec được hiểu là chú thích chuyển từ mờ (0.45) sang rõ (1) cùng nhóm bước. Không đổi `font-weight` vì làm chữ nhảy độ rộng.

## Review Focus

1. PNG xuất giữa lúc animation đang chạy phải giống hệt PNG tĩnh. (Task 1: test SVG không chứa markup animation. Task 4: so sánh byte.)
2. Bấm Phát lại liên tiếp hoặc đổi tab giữa chừng: các lượt chạy không chồng nhau, thứ tự luôn 1, 2, 3, 4, done. (Task 2: test `Sequence`. Task 4: kiểm bằng trình duyệt.)
3. `prefers-reduced-motion: reduce`: trang hiện tĩnh, không animation. (Task 4)
4. Màn hình 390px: khung hướng dẫn tự cuộn theo bước đang chạy, trang không cuộn ngang. (Task 1: `stepCenterX`. Task 4.)
5. Sau khi chạy xong, khung highlight không bị để mờ hoặc ẩn. (Task 4)

---

## Cấu trúc file

| File | Thay đổi |
|---|---|
| `src/render-svg.js` | Thêm thẻ nhóm bước, `data-arrow`, `class="badge"`, `pathLength`, hàm `stepCenterX` |
| `src/sequence.js` | **Mới.** Bộ điều phối thời gian thuần JS |
| `src/app.js` | Nối Sequence, nút Phát lại, reduced-motion, tự cuộn theo bước |
| `src/style.css` | Toàn bộ animation |
| `src/index.template.html` | Nút Phát lại, marker `sequence.js` |
| `tools/build.js` | Thêm `sequence.js` vào `SCRIPT_FILES` |
| `tests/render-svg.test.js`, `tests/sequence.test.js`, `tests/build.test.js` | Test |

---

### Task 1: Đánh dấu cấu trúc trong SVG

**Files:**
- Modify: `src/render-svg.js`
- Test: `tests/render-svg.test.js`

**Interfaces:**
- Consumes: `buildGuideSvg(guide, images)`, `LAYOUT` (đã có).
- Produces:
  - Mỗi bước nằm trong `<g class="step" data-step="N">` (N = 1..4) bao quanh khung điện thoại (clipPath, ảnh, khung highlight, badge, viền) **và** chú thích của bước đó.
  - Mỗi mũi tên là `<g class="arrow" data-arrow="N">` (N = 1..3, nối bước N sang N+1). Thuộc tính `class="arrow"` giữ nguyên.
  - `<rect class="hl" …>` giữ `class="hl"` là thuộc tính đầu tiên và có thêm `pathLength="100"`.
  - Vòng tròn và số của badge ở góc khung bọc chung trong `<g class="badge">`.
  - `RenderSvg.stepCenterX(guide: Guide, n: number): number`: tọa độ x (đơn vị bố cục) của tâm khung điện thoại bước `n`, `LAYOUT.margin + (n-1)*(LAYOUT.phoneWidth + LAYOUT.gap) + LAYOUT.phoneWidth/2`.

- [ ] **Step 1: Viết test (phải fail)** thêm vào `tests/render-svg.test.js`, dùng `fakeImages` và `count` đã có:
  - `mỗi bước nằm trong nhóm step đúng thứ tự`: `count(svg, '<g class="step" data-step="')` = 4 và các giá trị `data-step` theo thứ tự xuất hiện là `1,2,3,4`.
  - `nhóm step chứa ảnh, khung, badge và chú thích của đúng bước`: cắt chuỗi SVG theo vị trí mở nhóm step; đoạn của bước n chứa `images[imageKey]` của bước n, đúng một `class="hl"`, đúng một `class="badge"` và `caption.target` của bước n.
  - `mũi tên có data-arrow 1 đến 3`: có `<g class="arrow" data-arrow="1">`, `"2"`, `"3"` và không có `data-arrow="4"`.
  - `khung highlight có pathLength 100`: cả 4 thẻ `<rect class="hl"` chứa `pathLength="100"`.
  - `SVG không chứa markup animation`: không chứa `<style`, `<animate`, `<set `, `@keyframes`, `animation`, `<script`.
  - `stepCenterX trả về tâm khung điện thoại`: bước 1 → `240`, bước 4 → `1590`.

- [ ] **Step 2: Chạy test, xác nhận fail.** Chạy `npm test`. Expected: các test mới FAIL (thiếu `data-step`, `stepCenterX` không phải hàm); 23 test cũ vẫn PASS.

- [ ] **Step 3: Sửa `src/render-svg.js`** theo mục Produces: bọc `phoneSvg` và `captionSvg` của từng bước vào `<g class="step" data-step="n">…</g>` ở `buildGuideSvg`; thêm `data-arrow` trong `arrowSvg`; bọc badge và đặt `pathLength` trong `phoneSvg`; xuất thêm `stepCenterX`. Không thêm style hay animation vào SVG.

- [ ] **Step 4: Chạy test, xác nhận pass.** Chạy `npm test`. Expected: toàn bộ PASS (23 cũ và 6 mới).

---

### Task 2: Bộ điều phối thời gian

**Files:**
- Create: `src/sequence.js`
- Modify: `tools/build.js` (thêm `'sequence.js'` vào `SCRIPT_FILES`, đặt trước `app.js`), `src/index.template.html` (thêm `<!--SCRIPT:sequence.js-->` trước dòng `app.js`)
- Test: `tests/sequence.test.js`, `tests/build.test.js`

**Interfaces:**
- Produces: `Sequence.create(options): { start(): void, stop(): void }` với
  `options = { total: number, stepMs: number, onStep: (value: number | 'done') => void, setTimer?: (fn: () => void, ms: number) => unknown, clearTimer?: (id: unknown) => void }`.
  Mặc định `setTimer`/`clearTimer` là `setTimeout`/`clearTimeout` của môi trường.
  `start()`: hủy lượt đang chạy (nếu có), gọi `onStep(1)` ngay, rồi `onStep(2)`…`onStep(total)` cách nhau `stepMs`, rồi `onStep('done')` sau thêm `stepMs`. `stop()`: hủy hẹn giờ đang chờ, không gọi `onStep` nữa; gọi khi chưa chạy thì không lỗi.

- [ ] **Step 1: Viết `tests/sequence.test.js` (phải fail).** Dùng đồng hồ giả: `setTimer` đẩy `{fn, at}` vào hàng đợi, một hàm `advance(ms)` chạy các hẹn giờ đến hạn theo thứ tự thời gian. Các test:
  - `start gọi 1 ngay rồi 2, 3, 4, done theo từng stepMs`: `total: 4, stepMs: 1500`; sau `start()` thì log là `[1]`; sau `advance(1500)` là `[1,2]`; sau tổng `advance(6000)` là `[1,2,3,4,'done']`.
  - `start lần hai khi đang chạy hủy lượt cũ`: `start()`, `advance(1500)` (log `[1,2]`), `start()` lần hai → log `[1,2,1]`; sau `advance(6000)` log kết thúc đúng `[1,2,1,2,3,4,'done']` (không có giá trị lặp từ lượt cũ).
  - `stop hủy lượt đang chờ`: `start()`, `stop()`, `advance(10000)` → log vẫn `[1]`.
  - `stop khi chưa chạy không lỗi`: gọi `stop()` ngay sau `create` không ném lỗi.
  - Thêm vào `tests/build.test.js`: `index.html build ra có chứa Sequence`: `html.includes('window.Sequence')` hoặc đoạn khai báo UMD tương ứng của `Sequence` (đọc `tests/build.test.js` hiện có để chọn cách khớp phù hợp với cách `guide-data.js` đang được kiểm).

- [ ] **Step 2: Chạy test, xác nhận fail.** Chạy `npm test`. Expected: FAIL, `Cannot find module '../src/sequence.js'`.

- [ ] **Step 3: Viết `src/sequence.js`** (UMD, xuất `Sequence = { create }`) và cập nhật `tools/build.js`, `src/index.template.html`.

- [ ] **Step 4: Chạy test, xác nhận pass.** Chạy `npm test`. Expected: toàn bộ PASS, kể cả test build mới.

---

### Task 3: Nối animation vào trang

**Files:**
- Modify: `src/index.template.html`, `src/style.css`, `src/app.js`

**Interfaces:**
- Consumes: `Sequence.create(...)` (Task 2); thẻ nhóm `.step[data-step]`, `.arrow[data-arrow]`, `.hl`, `.badge` và `RenderSvg.stepCenterX(guide, n)`, `RenderSvg.guideSize(guide)` (Task 1).
- Produces:
  - `#stage[data-step]` nhận giá trị `"1"`…`"4"` hoặc `"done"` khi đang animation; không có thuộc tính này nghĩa là hiển thị tĩnh.
  - `window.GuideApp.play(): void` (chạy lại từ ① cho mục đang xem) và `window.GuideApp.stop(): void` (dừng và gỡ `data-step`, về hiển thị tĩnh).
  - Nút `<button type="button" id="replay-btn">Phát lại</button>`, đặt cạnh `#export-btn` trong cùng một khối `<div class="actions">`.

- [ ] **Step 1: Sửa `src/index.template.html`.** Bọc `#replay-btn` và `#export-btn` trong `<div class="actions">`; `.bar` vẫn canh trái (tabs) và phải (actions). Nút Phát lại cùng kiểu viền với nút Xuất PNG, cao tối thiểu 44px.

- [ ] **Step 2: Viết CSS trong `src/style.css`.** Mọi quy tắc nằm trong phạm vi `#stage[data-step]` (nên tĩnh khi không có thuộc tính này):
  - Bước không phải bước đang chạy: `opacity: 0.45`, `transition: opacity 0.3s`. Bước đang chạy (`.step[data-step=N]` khi `#stage[data-step=N]`): `opacity: 1`. Khi `done`: mọi bước `opacity: 1`.
  - Khung `.hl` của bước đang chạy: `stroke-dasharray: 100; stroke-dashoffset: 100` rồi vẽ về `0` trong 0,6 s (`ease-out`, `forwards`). Các bước khác hiển thị khung đầy đủ.
  - `.badge` của bước đang chạy nảy 1 → 1.35 → 1 trong 0,4 s (`transform-box: fill-box; transform-origin: center`).
  - `.arrow[data-arrow=N]` sáng (opacity 1) khi bước hiện tại ≥ N+1 hoặc `done`, trước đó opacity 0.25. Khi vừa sáng, chạy một lượt hiệu ứng `stroke-dashoffset` chuyển trái sang phải trong 0,5 s.
  - `done`: `.hl` "thở" 2,4 s mỗi vòng, `alternate`, `infinite`, trên `fill-opacity` 0.12 ↔ 0.3 và `stroke-opacity` 0.7 ↔ 1.
  - `@media (prefers-reduced-motion: reduce)`: `#stage *` có `animation: none !important; transition: none !important`, và `#replay-btn { display: none }`.

- [ ] **Step 3: Viết logic trong `src/app.js`.**
  - Hằng số `STEP_MS = 1500`. Tạo một `Sequence` cho mục đang xem (`total: 4`); `onStep(value)` đặt `stage.dataset.step = String(value)` và, nếu `value` là số, gọi `scrollToStep(value)`.
  - `scrollToStep(n)`: chỉ khi `stage.scrollWidth > stage.clientWidth`, đặt `stage.scrollTo({ left: stepCenterX(guide, n) * (svgWidth / guideSize(guide).width) - stage.clientWidth / 2, behavior: 'smooth' })`, với `svgWidth` là chiều rộng đang hiển thị của thẻ `<svg>`.
  - `play()`: nếu `matchMedia('(prefers-reduced-motion: reduce)').matches` thì `stop()` và thoát; ngược lại `sequence.start()`. `stop()`: `sequence.stop()` và xóa `data-step`.
  - `showGuide(id)` gọi `play()` sau khi vẽ SVG (tạo `Sequence` mới cho mục mới; `stop()` lượt cũ trước). Bấm `#replay-btn` gọi `play()`. Lắng nghe sự kiện `change` của `matchMedia`: bật giảm chuyển động thì `stop()`, tắt đi thì `play()`.
  - Không thay đổi `exportPng`.

- [ ] **Step 4: Build và kiểm tra bằng trình duyệt** (mở `file:///C:/Users/Duong/VibeCoding/Guide-app/Save-to-raindrop/index.html` bằng Chrome DevTools MCP). Chạy `npm run build`, rồi trong console ghi lại các thay đổi của `data-step` bằng `MutationObserver` trong 7 giây sau khi tải lại trang.
  Expected: chuỗi (đã bỏ trùng liền kề) là `["1","2","3","4","done"]`, mỗi lần chuyển cách nhau 1500 ms ± 300 ms. Ở bước 2, `getComputedStyle` của `.step[data-step="2"]` có `opacity` `1` còn `.step[data-step="1"]` khoảng `0.45`. Ở `done`, `document.getAnimations().length > 0`.

- [ ] **Step 5: Chạy `npm test`.** Expected: toàn bộ PASS.

---

### Task 4: Nghiệm thu

**Files:** chỉ chỉnh `src/style.css` hoặc `src/app.js` nếu bước nào không đạt.

**Interfaces:** Consumes `index.html` đã build (Task 3).

- [ ] **Step 1: PNG không bị ảnh hưởng** (Review Focus 1). Trong console, lấy byte của `exportPng(GuideData.GUIDES.tiktok, IMAGES, 2000)` ở ba trạng thái: giữa lượt chạy (`data-step="2"`), sau khi `done`, và sau khi `GuideApp.stop()`. Expected: cả ba mảng byte bằng nhau từng phần tử. Làm lại với mục YouTube.

- [ ] **Step 2: Bấm Phát lại liên tiếp và đổi tab giữa chừng** (Review Focus 2). Bấm `#replay-btn` 3 lần cách nhau 200 ms; ghi lại `data-step` bằng `MutationObserver`. Expected: sau lần bấm cuối, chuỗi (bỏ trùng liền kề) là đúng `["1","2","3","4","done"]` và `done` đến sau khoảng 6000 ms ± 300 ms kể từ lần bấm cuối. Sau đó bấm tab YouTube lúc đang ở bước 2: chuỗi mới là đúng `["1","2","3","4","done"]` cho YouTube, không có giá trị của lượt cũ chen vào.

- [ ] **Step 3: Giảm chuyển động** (Review Focus 3). Bật `prefers-reduced-motion: reduce` bằng công cụ `emulate` rồi tải lại trang. Expected: `stage.dataset.step === undefined`, `document.getAnimations().length === 0`, `#replay-btn` có `getComputedStyle(...).display === 'none'`, mọi `.step` có `opacity` `1`. Tắt lại chế độ này sau khi kiểm.

- [ ] **Step 4: Màn hình 390px** (Review Focus 4). Đặt viewport `390x844` (có `mobile`). Chạy lượt animation và kiểm tra `stage.scrollLeft`. Expected: ở bước 1 gần `0`, ở bước 4 lớn hơn `400`, và `document.documentElement.scrollWidth <= window.innerWidth` trong suốt lượt chạy. Các nút cao ít nhất 44px và nút Phát lại không đẩy nút Xuất PNG ra ngoài màn hình.

- [ ] **Step 5: Trạng thái cuối** (Review Focus 5). Khi `data-step="done"`, mọi `.hl` có `stroke-dashoffset` bằng `0` (hoặc không dùng dash) và không có phần tử `.step`/`.hl` nào bị `opacity: 0` hay `display: none`.

- [ ] **Step 6: Nhìn bằng mắt.** Chụp màn hình ở bước 2 (các bước khác mờ, khung bước 2 sáng) và ở `done`, rồi đọc ảnh. Kiểm tra khung và badge không bị xê dịch so với lúc tĩnh, chữ không nhảy. Báo cáo kết quả kèm ảnh chụp; mục nào chưa đạt thì nêu rõ và sửa.

---

## Tự rà soát

- **Phủ spec:** chạy một lượt ①→④ với bước đang chạy sáng, khung vẽ viền, badge nảy, bước khác mờ, mũi tên chạy (Task 3); "thở" ở trạng thái cuối (Task 3); nút Phát lại và đổi tab dừng lượt cũ (Task 2, 3, 4); tự cuộn trên điện thoại (Task 1 `stepCenterX`, Task 3, 4); giảm chuyển động (Task 3, 4); PNG tĩnh (Task 1, 4); không thư viện (Global Constraints). Không có mục spec nào thiếu task.
- **Nhất quán tên:** `Sequence.create/start/stop`, `onStep`, `data-step`, `data-arrow`, `stepCenterX`, `GuideApp.play/stop`, `#replay-btn` giữ nguyên ở mọi task.
- **Điểm hiểu spec (đã ghi trong Global Constraints):** "chú thích đậm lên" thực hiện bằng cách chuyển chú thích từ mờ sang rõ cùng nhóm bước, không đổi `font-weight`.
- **Rủi ro cần xem khi làm:** `pathLength="100"` trên `<rect>` cần được trình duyệt hỗ trợ để hiệu ứng vẽ viền hoạt động. Nếu Task 3 Step 4 hoặc Task 4 Step 6 cho thấy viền không vẽ dần, thay bằng hiệu ứng `stroke-opacity`/`stroke-width` và ghi một Ruling vào ledger.
