const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('HTML được build đúng từ nguồn tự đủ', () => {
  assert.equal(html, fs.readFileSync(path.join(root, 'src', 'index.template.html'), 'utf8'));
  assert.match(html, /<meta name="viewport"/);
  assert.doesNotMatch(html, /<script[^>]+\ssrc=/);
  assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"/);
});

test('Sơ đồ, 30 checkbox và khóa lưu trạng thái', () => {
  assert.equal((html.match(/class="step /g) || []).length, 5);
  assert.equal((html.match(/type="checkbox" data-key=/g) || []).length, 30);
  assert.match(html, /localStorage\.setItem/);
  assert.match(html, /@keyframes route-v/);
});

test('Chế độ in A4 ngang và script hợp lệ', () => {
  assert.match(html, /@page\s*\{size:A4 landscape/);
  assert.match(html, /window\.print\(\)/);
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(() => new Function(script));
});
