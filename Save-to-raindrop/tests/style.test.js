const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'style.css'), 'utf8');

test('đường line của mũi tên chạy bằng CSS arrow-flow', () => {
  assert.match(css, /@keyframes arrow-flow/);
  assert.match(css, /#stage \.arrow line\s*\{[^}]*animation:[^;}]*arrow-flow[^;}]*infinite/);
});

test('giảm chuyển động tắt animation của mũi tên', () => {
  const idx = css.indexOf('@media (prefers-reduced-motion: reduce)');
  assert.ok(idx > -1);
  const block = css.slice(idx);
  assert.match(block, /\.arrow[^{]*\{[^}]*animation:\s*none/);
});

test('viền khung highlight chạy nét đứt bằng CSS hl-march', () => {
  assert.match(css, /@keyframes hl-march/);
  const rule = /#stage \.hl\s*\{([^}]*)\}/.exec(css);
  assert.ok(rule, 'thiếu quy tắc #stage .hl');
  assert.match(rule[1], /stroke-dasharray:\s*var\(--dash\)\s+var\(--gap\)/);
  assert.match(rule[1], /animation:[^;]*hl-march[^;]*linear[^;]*infinite/);
});

test('giảm chuyển động tắt animation của khung highlight', () => {
  const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(block, /\.hl[^{]*\{[^}]*animation:\s*none/);
  assert.match(block, /stroke-dasharray:\s*none/);
});

test('không còn animation theo bước hay badge', () => {
  ['data-step', 'hl-draw', 'hl-breathe', 'badge-pop', 'arrow-run', 'replay-btn'].forEach((word) => {
    assert.equal(css.includes(word), false, word);
  });
});

test('các tab không làm trang cuộn ngang: dock giới hạn bề rộng, viên tab cuộn ngang bên trong', () => {
  assert.match(css, /\n\.dock\s*\{[^}]*max-width:\s*calc\(100% - 32px\)/);
  const glass = /\n\.dock-glass\s*\{([^}]*)\}/.exec(css);
  assert.ok(glass, 'thiếu quy tắc .dock-glass');
  assert.match(glass[1], /overflow-x:\s*auto/);
  assert.match(glass[1], /min-width:\s*0/);
});

test('icon trên nút có kích thước cố định và bo góc', () => {
  const rule = /\.tab-icon\s*\{([^}]*)\}/.exec(css);
  assert.ok(rule, 'thiếu quy tắc .tab-icon');
  assert.match(rule[1], /width:\s*\d+px/);
  assert.match(rule[1], /height:\s*\d+px/);
  assert.match(rule[1], /border-radius/);
});

// Lấy thân quy tắc theo bộ chọn nguyên văn (không lấy các quy tắc trong @media).
function body(selector) {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = new RegExp('(?:^|\\n)' + esc + '\\s*\\{([^}]*)\\}').exec(css);
  assert.ok(m, `thiếu quy tắc ${selector}`);
  return m[1];
}

// Thân khối @media theo điều kiện nguyên văn (đếm ngoặc để lấy cả các quy tắc lồng bên trong).
function media(condition) {
  const start = css.indexOf(`@media ${condition}`);
  assert.ok(start > -1, `thiếu @media ${condition}`);
  let depth = 0;
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++;
    if (css[i] === '}' && --depth === 0) return css.slice(start, i + 1);
  }
  throw new Error('khối @media không đóng');
}

test('dock nổi ở giữa đỉnh màn hình', () => {
  const r = body('.dock');
  assert.match(r, /position:\s*fixed/);
  assert.match(r, /left:\s*50%/);
  assert.match(r, /transform:\s*translateX\(-50%\)/);
  assert.match(r, /top:[^;]*env\(safe-area-inset-top\)/);
  assert.equal(/bottom:/.test(r), false);
  assert.match(body('#status'), /top:\s*100%/);
  assert.match(r, /z-index:\s*\d+/);
});

test('vật liệu kính đúng thông số', () => {
  const r = body('.dock-glass');
  assert.match(r, /background:\s*rgba\(255,\s*255,\s*255,\s*0\.55\)/);
  assert.match(r, /-webkit-backdrop-filter:\s*blur\(24px\) saturate\(180%\)/);
  assert.match(r, /(?:^|[^-])backdrop-filter:\s*blur\(24px\) saturate\(180%\)/);
  assert.match(r, /border:\s*1px solid rgba\(255,\s*255,\s*255,\s*0\.7\)/);
  assert.match(r, /box-shadow:\s*0 8px 32px rgba\(0,\s*0,\s*0,\s*0\.12\),\s*inset 0 1px 0 rgba\(255,\s*255,\s*255,\s*0\.8\)/);
});

test('tab chọn tô xanh nhạt, chữ màu nhấn', () => {
  const r = body('#tabs button[aria-selected="true"]');
  assert.match(r, /background:\s*rgba\(0,\s*102,\s*204,\s*0\.12\)/);
  assert.match(r, /color:\s*var\(--primary\)/);
  assert.match(body('button'), /border-radius:\s*9999px/); // pill chung cho mọi nút
});

test('nút Xuất PDF là nút chính tô xanh, mọi nút có trạng thái nhấn và focus', () => {
  const r = body('.dock-primary');
  assert.match(r, /background:\s*var\(--primary\)/);
  assert.match(r, /color:\s*var\(--canvas\)/);
  assert.match(body('button:active:not(:disabled)'), /transform:\s*scale\(0\.95\)/);
  assert.match(body('button:focus-visible'), /outline:\s*2px solid var\(--primary-focus\)/);
});

test('nút Xuất PDF đang khóa dùng chữ ink-muted-48', () => {
  assert.match(body('.dock-primary:disabled'), /color:\s*var\(--ink-48\)/);
});

test('giảm trong suốt: kính thành nền đặc; tăng tương phản: viền đậm', () => {
  const rt = media('(prefers-reduced-transparency: reduce)');
  assert.match(rt, /\.dock-glass\s*\{[^}]*background:\s*var\(--canvas\)/);
  assert.match(rt, /\.dock-glass\s*\{[^}]*(?:^|[^-])backdrop-filter:\s*none/);
  assert.match(media('(prefers-contrast: more)'), /\.dock-glass\s*\{[^}]*border:\s*1px solid var\(--ink\)/);
});

test('màn hẹp: nút Xuất PDF chỉ còn icon', () => {
  assert.match(media('(max-width: 640px)'), /\.dock-primary \.label\s*\{[^}]*display:\s*none/);
});

test('tile hướng dẫn: nền trắng, không bo, chừa chỗ cho dock', () => {
  const r = body('#stage');
  assert.match(r, /background:\s*var\(--canvas\)/);
  assert.match(r, /border-radius:\s*0/);
  assert.match(r, /padding:\s*var\(--dock-space\) 24px/);
  assert.match(body(':root'), /--dock-space:/);
});

test('dòng trạng thái ẩn khi trống', () => {
  assert.match(body('#status:empty'), /display:\s*none/);
});

test('trang nền parchment, chữ SF Pro Text 17px', () => {
  const r = body('body');
  assert.match(r, /background:\s*var\(--parchment\)/);
  assert.match(r, /font-family:\s*"SF Pro Text"/);
  assert.match(r, /font-size:\s*17px/);
  assert.match(r, /letter-spacing:\s*-0\.374px/);
});

test('trang không cuộn dọc: body cao đúng màn hình, ảnh co theo chiều cao còn lại', () => {
  const b = body('body');
  assert.match(b, /height:\s*100vh/);
  assert.match(b, /height:\s*100dvh/);
  assert.match(b, /overflow:\s*hidden/);
  assert.match(b, /display:\s*flex/);
  assert.match(b, /flex-direction:\s*column/);
  const m = body('main');
  assert.match(m, /flex:\s*1/);
  assert.match(m, /min-height:\s*0/);
  assert.match(m, /display:\s*flex/);
  assert.match(m, /flex-direction:\s*column/);
  const s = body('#stage');
  assert.match(s, /flex:\s*1/);
  assert.match(s, /min-height:\s*0/);
  assert.match(s, /overflow-x:\s*auto/);
  assert.match(s, /overflow-y:\s*hidden/);
  const svg = body('#stage svg');
  assert.match(svg, /height:\s*100%/);
  assert.match(svg, /width:\s*auto/);
  assert.match(svg, /max-width:\s*100%/);
  assert.match(svg, /margin:\s*auto/);
  const media = css.slice(css.indexOf('@media (max-width: 833px)'));
  assert.match(media, /#stage svg\s*\{[^}]*max-width:\s*none/);
});

test('tuân thủ DESIGN.md: không hover, gradient, weight 500/700; bóng chỉ ở dock; chỉ màu cho phép', () => {
  assert.equal(/:hover/.test(css), false, ':hover');
  assert.equal(/text-shadow/.test(css), false, 'text-shadow');
  // Liquid Glass chỉ áp cho lớp điều khiển: box-shadow chỉ được nằm trong quy tắc của .dock…
  [...css.matchAll(/([^{}]+)\{[^}]*box-shadow/g)].forEach((m) => {
    assert.match(m[1].trim(), /^\.dock/, `box-shadow ngoài dock: ${m[1].trim()}`);
  });
  assert.equal(/gradient/.test(css), false, 'gradient');
  assert.equal(/font-weight:\s*(500|700)/.test(css), false, 'weight 500/700');
  const allowed = ['#0066cc', '#0071e3', '#1d1d1f', '#333333', '#7a7a7a', '#ffffff', '#f5f5f7', '#e0e0e0'];
  (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).forEach((h) => assert.ok(allowed.includes(h.toLowerCase()), h));
});

// --- Sửa sau review ---
test('khoảng chừa cho dock đủ chỗ (dock 58 + lề 16 + trạng thái ~29) và cộng vùng an toàn iPhone', () => {
  const v = /--dock-space:\s*([^;]+);/.exec(body(':root'))[1];
  assert.match(v, /env\(safe-area-inset-top\)/);
  const px = Number(/(\d+)px/.exec(v)[1]);
  assert.ok(px >= 104, `--dock-space ${px}px < 104px`);
});

test('dòng trạng thái xuống dòng thay vì bị cắt trên màn hẹp', () => {
  const r = body('#status');
  assert.equal(/white-space:\s*nowrap/.test(r), false);
  assert.match(r, /max-width:\s*calc\(100vw - 32px\)/);
  assert.match(r, /text-align:\s*center/);
});

test('tab đang chọn có viền, không chỉ dựa vào màu (kể cả High Contrast)', () => {
  assert.match(body('#tabs button[aria-selected="true"]'), /outline:\s*1px solid var\(--primary\)/);
  assert.match(body('#tabs button[aria-selected="true"]'), /outline-offset:\s*-1px/);
});

test('vòng focus bàn phím vẫn hiện trên tab đang chọn (không bị viền chọn che)', () => {
  const sel = css.indexOf('#tabs button[aria-selected="true"]');
  const focus = css.indexOf('\n#tabs button:focus-visible');
  assert.ok(focus > sel, '#tabs button:focus-visible phải đứng sau quy tắc tab chọn');
  assert.match(body('#tabs button:focus-visible'), /outline:\s*2px solid var\(--primary-focus\)/);
  assert.match(body('#tabs button:focus-visible'), /outline-offset:\s*2px/);
});
