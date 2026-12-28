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


test('Cụm lớn dùng A–K, sơ đồ khớp cụm và các việc được đánh số liên tục từ 1 đến 30', () => {
  const steps = [...html.matchAll(/class="step-copy"><strong>([^<]+)<\/strong>/g)].map(m => m[1]);
  assert.deepEqual(steps, ['Chuẩn bị', 'Khẩn cấp', 'Bảo vệ tài khoản', 'Kiểm soát', 'Khôi phục']);
  assert.match(html, /A\. Chuẩn bị trước/);
  assert.match(html, /B\. Liên hệ khẩn cấp/);
  const groups = [...html.matchAll(/<h3>([C-K])\. /g)].map(m => m[1]);
  assert.deepEqual(groups, ['C','D','E','F','G','H','I','J','K']);
  const numbers = [...html.matchAll(/class="task-no">(\d+)\.</g)].map(m => Number(m[1]));
  assert.deepEqual(numbers, Array.from({length:30}, (_,i)=>i+1));
  const keys = [...html.matchAll(/data-key="([pabcdefghi][1-3])"/g)].map(m => m[1]);
  assert.equal(keys.length, 30);
  assert.equal(new Set(keys).size, 30);
  assert.match(html, /iphone-emergency-checklist-v1/);
});

test('Bảng Kanban có 5 cột và 11 thẻ nằm đúng giai đoạn, không lặp mốc thời gian hoặc nhãn ưu tiên', () => {
  const lanes = [...html.matchAll(/<section class="lane" aria-label="[^"]+">([\s\S]*?)<\/section>/g)].map(m => m[1]);
  assert.equal(lanes.length, 5);
  const ids = lanes.map(l => [...l.matchAll(/(?:article|aside) class="[^"]+" id="([^"]+)"/g)].map(m => m[1]));
  assert.deepEqual(ids, [
    ['prep'],
    ['contact', 'group-a', 'group-b', 'group-c'],
    ['group-d', 'group-e', 'group-f', 'group-g'],
    ['group-h'],
    ['group-i']
  ]);
  assert.doesNotMatch(html, /class="step-index"|class="priority"|0–15 phút|15–60 phút|1–24 giờ/);
  assert.match(html, /\.board\{display:grid;grid-template-columns:minmax/);
  assert.match(html, /@media screen and \(max-width:1023px\)/);
  assert.match(html, /grid-template-columns:repeat\(15,minmax\(0,1fr\)\)/);
});
