const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.template.html'), 'utf8');
const tabs = [...html.matchAll(/<button[^>]*role="tab"[^>]*>[\s\S]*?<\/button>/g)].map((m) => m[0]);

test('có bốn nút chuyển theo thứ tự tiktok, youtube, raindrop, raindrop-desktop', () => {
  assert.equal(tabs.length, 4);
  assert.deepEqual(tabs.map((t) => /data-guide="([^"]+)"/.exec(t)[1]), ['tiktok', 'youtube', 'raindrop', 'raindrop-desktop']);
  assert.deepEqual(tabs.map((t) => /aria-selected="([^"]+)"/.exec(t)[1]), ['true', 'false', 'false', 'false']);
});

test('nhãn tab rút gọn', () => {
  ['TikTok', 'YouTube', 'Raindrop iPhone/iPad', 'Raindrop Desktop'].forEach((label, i) =>
    assert.ok(tabs[i].includes(label), label)
  );
  assert.equal(html.includes('Xem lại trên'), false);
});

test('dock chứa các tab và nút Xuất PDF; không còn thanh trên cùng và Xuất PNG', () => {
  assert.ok(html.includes('<nav class="dock"'));
  const btn = /<button[^>]*id="export-btn"[^>]*>[\s\S]*?<\/button>/.exec(html);
  assert.ok(btn, 'thiếu nút export-btn');
  assert.ok(btn[0].includes('aria-label="Xuất PDF"'));
  assert.ok(btn[0].includes('Xuất PDF'));
  assert.ok(btn[0].includes('class="dock-primary"'));
  assert.equal(html.includes('<header class="bar"'), false);
  assert.equal(html.includes('Xuất PNG'), false);
});

test('icon là trang trí: mọi <img class="tab-icon"> có alt rỗng', () => {
  const imgs = html.match(/<img[^>]*class="tab-icon"[^>]*>/g);
  assert.equal(imgs.length, 3);
  imgs.forEach((tag) => assert.ok(/\salt=""/.test(tag), tag));
});

test('nút tiktok và hai nút raindrop dùng dấu thay thế ICON, nút youtube dùng svg', () => {
  assert.ok(tabs[0].includes('<!--ICON:tiktok-->'));
  assert.ok(tabs[2].includes('<!--ICON:raindrop-->'));
  assert.ok(tabs[3].includes('<!--ICON:raindrop-->'));
  assert.ok(tabs[1].includes('<svg class="tab-icon"'));
  assert.ok(tabs[1].includes('aria-hidden="true"'));
});
