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

test('Mọi giai đoạn và việc nhỏ có số thứ tự phân cấp duy nhất, giữ nguyên khóa checklist', () => {
  const steps = [...html.matchAll(/class="step-index">Bước ([1-5]) \/ /g)].map(m => m[1]);
  assert.deepEqual(steps, ['1', '2', '3', '4', '5']);
  const groups = [...html.matchAll(/<h3>([2-5]\.\d) /g)].map(m => m[1]);
  assert.deepEqual(groups, ['2.2','2.3','2.4','3.1','3.2','3.3','3.4','4.1','5.1']);
  assert.match(html, /1\.1 Chuẩn bị trước/);
  assert.match(html, /2\.1 Liên hệ khẩn cấp/);
  const numbers = [...html.matchAll(/class="task-no">([1-5]\.\d\.\d)</g)].map(m => m[1]);
  assert.equal(numbers.length, 30);
  assert.equal(new Set(numbers).size, 30);
  assert.deepEqual(numbers.slice(0, 3), ['1.1.1', '1.1.2', '1.1.3']);
  assert.deepEqual(numbers.slice(-3), ['5.1.1', '5.1.2', '5.1.3']);
  const keys = [...html.matchAll(/data-key="([pabcdefghi][1-3])"/g)].map(m => m[1]);
  assert.equal(keys.length, 30);
  assert.equal(new Set(keys).size, 30);
  assert.match(html, /iphone-emergency-checklist-v1/);
});
