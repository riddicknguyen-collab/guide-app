const { test } = require('node:test');
const assert = require('node:assert/strict');
const { GUIDES } = require('../src/guide-data.js');
const { buildGuideSvg, guideSize, escapeXml, LAYOUT } = require('../src/render-svg.js');

const XMLNS = 'xmlns="http://www.w3.org/2000/svg"';

function fakeImages(guide) {
  const images = {};
  guide.steps.forEach((s, i) => {
    images[s.imageKey] = `data:image/jpeg;base64,AAA${i + 1}${guide.id}`;
  });
  return images;
}
const count = (s, sub) => s.split(sub).length - 1;
const strokeOf = (svg) => Number(/class="hl"[^>]*stroke-width="([\d.]+)"/.exec(svg)[1]);

test('svg hợp lệ gốc', () => {
  const g = GUIDES.tiktok;
  const svg = buildGuideSvg(g, fakeImages(g));
  const { width, height } = guideSize(g);
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.includes(XMLNS));
  assert.ok(svg.includes(`viewBox="0 0 ${width} ${height}"`));
  assert.equal(width, 2 * LAYOUT.margin + g.steps.length * LAYOUT.phoneWidth + (g.steps.length - 1) * LAYOUT.gap);
  assert.equal(width, 1830);
});

test('mỗi bước có ảnh đúng khóa theo thứ tự 1 đến 4', () => {
  const g = GUIDES.tiktok;
  const images = fakeImages(g);
  const svg = buildGuideSvg(g, images);
  const positions = g.steps.map((s) => svg.indexOf(images[s.imageKey]));
  positions.forEach((p) => assert.ok(p > -1));
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
});

test('có đúng 4 khung highlight và 3 mũi tên', () => {
  const g = GUIDES.youtube;
  const svg = buildGuideSvg(g, fakeImages(g));
  assert.equal(count(svg, 'class="hl"'), 4);
  assert.equal(count(svg, 'class="arrow"'), 3);
});

test('khung highlight dùng một màu nhấn theo bề mặt ảnh của từng bước', () => {
  const light = '#0066cc';
  const dark = '#2997ff';
  const expected = {
    tiktok: [dark, light, light, light], // bước 1 nằm trên video tối
    youtube: [dark, dark, dark, dark],
    raindrop: [light, light]
  };
  Object.entries(expected).forEach(([id, colors]) => {
    const g = GUIDES[id];
    const hls = buildGuideSvg(g, fakeImages(g)).match(/<rect class="hl"[^>]*>/g);
    assert.equal(hls.length, g.steps.length);
    hls.forEach((tag, i) => assert.ok(tag.includes(`stroke="${colors[i]}"`), `${id} bước ${i + 1}: ${tag}`));
  });
});

test('chú thích dưới ảnh luôn #0066cc, kể cả mục nền tối', () => {
  const g = GUIDES.youtube;
  const svg = buildGuideSvg(g, fakeImages(g));
  assert.equal((svg.match(/<circle cx="[\d.]+" cy="[\d.]+" r="22" fill="#0066cc"/g) || []).length, 4);
  assert.equal((svg.match(/<tspan[^>]*fill="#0066cc"/g) || []).length, 4);
  assert.ok((svg.match(/fill="#2997ff"/g) || []).length >= 8);
});

test('không còn 4 màu bước cũ', () => {
  Object.values(GUIDES).forEach((g) => {
    const svg = buildGuideSvg(g, fakeImages(g));
    ['#e8590c', '#1971c2', '#2f9e44', '#7048e8'].forEach((c) => assert.equal(svg.includes(c), false, `${g.id} ${c}`));
  });
});

test('viewBox mỗi ảnh đã cắt thanh trạng thái', () => {
  const t = GUIDES.tiktok;
  const y = GUIDES.youtube;
  assert.ok(buildGuideSvg(t, fakeImages(t)).includes('viewBox="0 130 1179 2426"'));
  assert.ok(buildGuideSvg(y, fakeImages(y)).includes('viewBox="0 100 738 1500"'));
});

test('độ dày khung bù theo tỷ lệ thu nhỏ của ảnh', () => {
  const t = GUIDES.tiktok;
  const y = GUIDES.youtube;
  // TikTok thu nhỏ nhiều hơn nên cần stroke lớn hơn trong hệ tọa độ ảnh
  assert.ok(strokeOf(buildGuideSvg(t, fakeImages(t))) > strokeOf(buildGuideSvg(y, fakeImages(y))));
  assert.ok(strokeOf(buildGuideSvg(t, fakeImages(t))) > 8);
});

test('chú thích có chữ đúng', () => {
  const g = GUIDES.tiktok;
  const svg = buildGuideSvg(g, fakeImages(g));
  ['Chia sẻ', 'More', 'Raindrop.io', 'Save', 'Bấm'].forEach((w) => assert.ok(svg.includes(w), w));
});

test('ghi chú chỉ xuất hiện khi có note', () => {
  const t = GUIDES.tiktok;
  const y = GUIDES.youtube;
  const tsvg = buildGuideSvg(t, fakeImages(t));
  assert.ok(tsvg.includes('class="note"'));
  assert.ok(tsvg.includes('TikTok - Make Your Day'));
  assert.equal(buildGuideSvg(y, fakeImages(y)).includes('class="note"'), false);
});

test('thoát ký tự XML', () => {
  const g = { ...GUIDES.youtube, title: 'A & <B>' };
  const svg = buildGuideSvg(g, fakeImages(g));
  assert.ok(svg.includes('A &amp; &lt;B&gt;'));
  assert.equal(svg.includes('<B>'), false);
  assert.equal(escapeXml('a&b<c>"d\''), 'a&amp;b&lt;c&gt;&quot;d&#39;');
});

test('không có tài nguyên ngoài', () => {
  const g = GUIDES.tiktok;
  const svg = buildGuideSvg(g, fakeImages(g)).replace(XMLNS, '');
  assert.equal(/https?:\/\//.test(svg), false);
});

test('nền trắng phủ toàn bộ', () => {
  const g = GUIDES.youtube;
  const { width, height } = guideSize(g);
  const svg = buildGuideSvg(g, fakeImages(g));
  assert.ok(svg.includes(`<rect width="${width}" height="${height}" fill="#ffffff"`));
});

test('clip-path đặt trên <g> bọc ngoài, không đặt trên <svg> lồng', () => {
  const g = GUIDES.tiktok;
  const svg = buildGuideSvg(g, fakeImages(g));
  assert.equal(/<svg[^>]*clip-path=/.test(svg), false, 'clip-path trên <svg> lồng bị áp theo viewBox');
  assert.equal(count(svg, '<g clip-path="url(#clip-tiktok-'), 4);
});

test('SVG không chứa markup animation (chuyển động chỉ nằm ở CSS của trang)', () => {
  const g = GUIDES.tiktok;
  const svg = buildGuideSvg(g, fakeImages(g));
  ['<style', '<animate', '<set ', '@keyframes', 'animation', '<script'].forEach((bad) => {
    assert.equal(svg.includes(bad), false, bad);
  });
});

test('khung highlight có --dash và --gap chia đều chu vi để nét đứt khép kín', () => {
  Object.values(GUIDES).forEach((g) => {
    const tags = buildGuideSvg(g, fakeImages(g)).match(/<rect class="hl"[^>]*>/g);
    assert.equal(tags.length, g.steps.length);
    tags.forEach((tag) => {
      const num = (re) => Number(re.exec(tag)[1]);
      const dash = num(/--dash:([\d.]+)/);
      const gap = num(/--gap:([\d.]+)/);
      const w = num(/ width="([\d.]+)"/);
      const h = num(/ height="([\d.]+)"/);
      const r = num(/ rx="([\d.]+)"/);
      assert.ok(dash > 0 && gap > 0, tag);
      assert.ok(Math.abs(dash / (dash + gap) - 0.6) < 0.01, 'tỷ lệ nét/khoảng hở 6:4');
      const perimeter = 2 * (w + h) - 8 * r + 2 * Math.PI * r;
      const cycles = perimeter / (dash + gap);
      assert.ok(cycles >= 4, `ít nhất 4 nét mỗi khung: ${cycles}`);
      assert.ok(Math.abs(cycles - Math.round(cycles)) < 0.01, `chu vi chia hết: ${cycles}`);
    });
  });
});

function twoStepGuide() {
  return { ...GUIDES.youtube, steps: GUIDES.youtube.steps.slice(0, 2) };
}

test('hướng dẫn 2 bước có width 930, 1 mũi tên và 2 khung', () => {
  const g = twoStepGuide();
  const { width, height } = guideSize(g);
  assert.equal(width, 930);
  const svg = buildGuideSvg(g, fakeImages(GUIDES.youtube));
  assert.ok(svg.includes(`viewBox="0 0 930 ${height}"`));
  assert.equal(count(svg, 'class="arrow"'), 1);
  assert.equal(count(svg, 'class="hl"'), 2);
  assert.equal(count(svg, '<g clip-path="url(#clip-youtube-'), 2);
});

test('khung điện thoại cuối không tràn ra ngoài svg', () => {
  const g = twoStepGuide();
  const { width } = guideSize(g);
  const lastX = LAYOUT.margin + (g.steps.length - 1) * (LAYOUT.phoneWidth + LAYOUT.gap);
  assert.ok(lastX + LAYOUT.phoneWidth <= width - LAYOUT.margin);
});

// --- Giao diện theo DESIGN.md ---
const ALLOWED_HEX = ['#0066cc', '#2997ff', '#1d1d1f', '#333333', '#7a7a7a', '#ffffff', '#f5f5f7', '#e0e0e0', '#000000'];

test('font: SF Pro Text ở gốc, SF Pro Display ở tiêu đề', () => {
  const g = GUIDES.tiktok;
  const svg = buildGuideSvg(g, fakeImages(g));
  assert.match(/<svg[^>]*font-family="([^"]*)"/.exec(svg)[1], /^'SF Pro Text'/);
  const title = new RegExp(`<text[^>]*>${g.title}</text>`).exec(svg)[0];
  assert.ok(title.includes(`font-family="'SF Pro Display'`), title);
  assert.ok(title.includes('font-size="40"'), title);
  assert.ok(title.includes('font-weight="600"'), title);
});

test('font-weight chỉ gồm 300, 400, 600', () => {
  Object.values(GUIDES).forEach((g) => {
    const weights = [...buildGuideSvg(g, fakeImages(g)).matchAll(/font-weight="(\d+)"/g)].map((m) => m[1]);
    assert.ok(weights.length > 0);
    weights.forEach((w) => assert.ok(['300', '400', '600'].includes(w), `${g.id}: ${w}`));
  });
});

test('khung điện thoại bo 18 và có hairline #e0e0e0', () => {
  const g = GUIDES.tiktok;
  const svg = buildGuideSvg(g, fakeImages(g));
  assert.equal(LAYOUT.phoneRadius, 18);
  assert.equal(LAYOUT.headerHeight, 180);
  assert.equal((svg.match(/<clipPath[^>]*><rect[^>]*rx="18"/g) || []).length, 4);
  assert.ok(svg.includes('stroke="#e0e0e0"'));
});

test('bóng đổ duy nhất dưới mỗi khung điện thoại', () => {
  Object.values(GUIDES).forEach((g) => {
    const svg = buildGuideSvg(g, fakeImages(g));
    assert.equal(count(svg, '<filter'), 1, g.id);
    const filter = /<filter id="product-shadow"[\s\S]*?<\/filter>/.exec(svg)[0];
    ['dx="3"', 'dy="5"', 'stdDeviation="15"', 'flood-color="#000000"', 'flood-opacity="0.22"'].forEach((a) =>
      assert.ok(filter.includes(a), a)
    );
    assert.equal(count(svg, 'filter="url(#product-shadow)"'), g.steps.length);
  });
});

test('khung ghi chú bo 18 nền parchment, mũi tên xám ink-muted-48', () => {
  const g = GUIDES.tiktok;
  const svg = buildGuideSvg(g, fakeImages(g));
  assert.ok(svg.includes('rx="18" fill="#f5f5f7"'));
  assert.ok(/class="arrow" stroke="#7a7a7a"/.test(svg));
});

test('SVG chỉ dùng màu trong DESIGN.md', () => {
  Object.values(GUIDES).forEach((g) => {
    const hexes = buildGuideSvg(g, fakeImages(g)).match(/#[0-9a-fA-F]{6}\b/g) || [];
    hexes.forEach((h) => assert.ok(ALLOWED_HEX.includes(h.toLowerCase()), `${g.id}: ${h}`));
  });
});

// --- Ảnh và khung theo từng bước ---
const { frameRects } = require('../src/render-svg.js');

test('frameRects: khung đều nhau của mục cũ, y = headerHeight', () => {
  const rects = frameRects(GUIDES.tiktok);
  assert.equal(rects.length, 4);
  rects.forEach((r, i) => {
    assert.equal(r.width, LAYOUT.phoneWidth);
    assert.equal(r.y, LAYOUT.headerHeight);
    assert.equal(r.x, LAYOUT.margin + i * (LAYOUT.phoneWidth + LAYOUT.gap));
  });
});

function landscapeGuide() {
  const hl = { x: 10, y: 10, w: 60, h: 30 };
  return {
    id: 't', title: 'T', subtitle: 'S', surface: 'light', frameWidth: 600,
    steps: [
      { n: 1, surface: 'light', imageKey: 't-1', caption: { text: 'Bấm', target: 'A' }, highlight: hl, image: { width: 571, height: 316, cropTop: 0 } },
      { n: 2, surface: 'light', imageKey: 't-2', caption: { text: 'Bấm', target: 'B' }, highlight: hl, image: { width: 767, height: 572, cropTop: 0 } }
    ]
  };
}

test('hướng dẫn tự khai báo frameWidth và ảnh khác kích thước', () => {
  const g = landscapeGuide();
  const images = { 't-1': 'data:image/jpeg;base64,AAA1', 't-2': 'data:image/jpeg;base64,AAA2' };
  const h1 = Math.round((600 * 316) / 571);
  const h2 = Math.round((600 * 572) / 767);
  const rowH = Math.max(h1, h2);
  const rects = frameRects(g);
  assert.equal(guideSize(g).width, 2 * 60 + 2 * 600 + 90);
  assert.deepEqual(rects.map((r) => [r.width, r.height]), [[600, h1], [600, h2]]);
  assert.equal(rects[0].y, LAYOUT.headerHeight + Math.round((rowH - h1) / 2));
  assert.equal(rects[1].y, LAYOUT.headerHeight + Math.round((rowH - h2) / 2));
  const svg = buildGuideSvg(g, images);
  assert.ok(svg.includes('viewBox="0 0 571 316"'));
  assert.ok(svg.includes('viewBox="0 0 767 572"'));
  const y = LAYOUT.headerHeight + Math.round(rowH / 2);
  assert.ok(svg.includes(`<line x1="`) && svg.includes(`y1="${y}" x2=`) && svg.includes(`y2="${y}"`), 'mũi tên ở giữa hàng');
  assert.equal(guideSize(g).height, LAYOUT.headerHeight + rowH + LAYOUT.captionHeight + LAYOUT.margin);
});

test('mục desktop: 2 khung, 1 mũi tên, rộng 1410, khung highlight #0066cc', () => {
  const g = GUIDES['raindrop-desktop'];
  const svg = buildGuideSvg(g, fakeImages(g));
  assert.equal(guideSize(g).width, 1410);
  assert.equal(count(svg, 'class="arrow"'), 1);
  assert.equal(count(svg, 'class="hl"'), 2);
  (svg.match(/<rect class="hl"[^>]*>/g) || []).forEach((tag) => assert.ok(tag.includes('stroke="#0066cc"'), tag));
  assert.ok(svg.includes('viewBox="0 0 571 316"') && svg.includes('viewBox="0 0 767 572"'));
});
