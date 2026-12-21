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

test('nhãn nút thứ ba và thứ tư', () => {
  assert.ok(tabs[2].includes('Xem lại trên Raindrop iPhone/iPad'));
  assert.ok(tabs[3].includes('Xem lại trên Raindrop Desktop'));
  assert.ok(tabs[0].includes('TikTok'));
  assert.ok(tabs[1].includes('YouTube'));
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
