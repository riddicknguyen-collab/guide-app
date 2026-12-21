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

test('ba nút chuyển không làm trang cuộn ngang trên màn hình hẹp', () => {
  const rule = /#tabs\s*\{([^}]*)\}/.exec(css);
  assert.ok(rule, 'thiếu quy tắc #tabs');
  assert.match(rule[1], /flex-wrap:\s*wrap/);
  assert.match(rule[1], /max-width:\s*100%/);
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

test('thanh nút .bar là sub-nav frosted dính đầu trang', () => {
  const r = body('.bar');
  assert.match(r, /position:\s*sticky/);
  assert.match(r, /top:\s*0/);
  assert.match(r, /z-index:\s*\d+/);
  assert.match(r, /min-height:\s*52px/);
  assert.match(r, /background:\s*rgba\(245,\s*245,\s*247,\s*0\.8\)/);
  assert.match(r, /backdrop-filter:[^;]*saturate\(180%\)[^;]*blur\(20px\)/);
  assert.match(r, /border-bottom:\s*1px solid rgba\(0,\s*0,\s*0,\s*0\.08\)/);
});

test('nút Xuất PNG là button-primary, mọi nút có trạng thái nhấn và focus', () => {
  const r = body('#export-btn');
  assert.match(r, /background:\s*var\(--primary\)/);
  assert.match(r, /color:\s*var\(--canvas\)/);
  assert.match(r, /padding:\s*11px 22px/);
  assert.match(body('button'), /border-radius:\s*9999px/); // pill chung cho mọi nút
  assert.match(body('button:active:not(:disabled)'), /transform:\s*scale\(0\.95\)/);
  assert.match(body('button:focus-visible'), /outline:\s*2px solid var\(--primary-focus\)/);
});

test('nút Xuất PNG đang khóa dùng chữ ink-muted-48', () => {
  assert.match(body('#export-btn:disabled'), /color:\s*var\(--ink-48\)/);
});

test('tab là chip pill, tab chọn viền 2px primary-focus', () => {
  const r = body('#tabs button');
  assert.match(body('button'), /border-radius:\s*9999px/);
  assert.match(r, /border:\s*1px solid var\(--hairline\)/);
  assert.match(body('#tabs button[aria-selected="true"]'), /border:\s*2px solid var\(--primary-focus\)/);
});

test('tile hướng dẫn: nền trắng, không bo', () => {
  const r = body('#stage');
  assert.match(r, /background:\s*var\(--canvas\)/);
  assert.match(r, /border-radius:\s*0/);
  assert.match(r, /padding:\s*12px 24px/);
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

test('tuân thủ DESIGN.md: không hover, bóng, gradient, weight 500/700; chỉ màu cho phép', () => {
  assert.equal(/:hover/.test(css), false, ':hover');
  assert.equal(/box-shadow|text-shadow/.test(css), false, 'shadow');
  assert.equal(/gradient/.test(css), false, 'gradient');
  assert.equal(/font-weight:\s*(500|700)/.test(css), false, 'weight 500/700');
  const allowed = ['#0066cc', '#0071e3', '#1d1d1f', '#333333', '#7a7a7a', '#ffffff', '#f5f5f7', '#e0e0e0'];
  (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).forEach((h) => assert.ok(allowed.includes(h.toLowerCase()), h));
});
