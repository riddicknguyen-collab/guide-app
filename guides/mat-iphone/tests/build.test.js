const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('HTML được build đúng từ nguồn tự đủ', () => {
  assert.equal(html, fs.readFileSync(path.join(root, 'src', 'index.template.html'), 'utf8').replace('<!--SCRIPT:kanban-pdf.js-->', () => '<script>\n'+fs.readFileSync(path.join(root,'src','kanban-pdf.js'),'utf8')+'\n</script>'));
  assert.match(html, /<meta name="viewport"/);
  assert.doesNotMatch(html, /<script[^>]+\ssrc=/);
  assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"/);
});

test('Sơ đồ, 30 checkbox và khóa lưu trạng thái', () => {
  assert.equal((html.match(/class="step /g) || []).length, 4);
  assert.equal((html.match(/type="checkbox" data-key=/g) || []).length, 30);
  assert.match(html, /localStorage\.setItem/);
  assert.match(html, /@keyframes route-v/);
});

test('Chế độ in A4 ngang và script hợp lệ', () => {
  assert.match(html, /@page\s*\{size:A4 landscape/);
  assert.match(html, /window\.print\(\)/);
  assert.match(html, /KanbanPDF.download\(document\)/);
  for (const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => new Function(script[1]));
});


test('Cụm lớn dùng A–K, sơ đồ khớp cụm và các việc được đánh số liên tục từ 1 đến 30', () => {
  const steps = [...html.matchAll(/class="step-copy"><strong>([^<]+)<\/strong>/g)].map(m => m[1]);
  assert.deepEqual(steps, ['Chuẩn bị', 'Khẩn cấp', 'Bảo vệ tài khoản', 'Kiểm soát &amp; Khôi phục']);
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

test('Bảng Kanban có 4 cột và 11 thẻ nằm đúng giai đoạn, không lặp mốc thời gian hoặc nhãn ưu tiên', () => {
  const lanes = [...html.matchAll(/<section class="lane" aria-label="[^"]+">([\s\S]*?)<\/section>/g)].map(m => m[1]);
  assert.equal(lanes.length, 4);
  const ids = lanes.map(l => [...l.matchAll(/(?:article|aside) class="[^"]+" id="([^"]+)"/g)].map(m => m[1]));
  assert.deepEqual(ids, [
    ['prep'],
    ['contact', 'group-a', 'group-b', 'group-c'],
    ['group-d', 'group-e', 'group-f', 'group-g'],
    ['group-h', 'group-i']
  ]);
  assert.doesNotMatch(html, /class="step-index"|class="priority"|0–15 phút|15–60 phút|1–24 giờ/);
  assert.match(html, /\.board\{display:grid;grid-template-columns:minmax/);
  assert.match(html, /@media screen and \(max-width:1023px\)/);
  assert.match(html, /grid-template-columns:minmax\(0,\.80fr\) minmax\(0,1\.60fr\) minmax\(0,1\.60fr\) minmax\(0,1\.00fr\)/);
});

test('PDF có đúng một trang A4 ngang và nhúng ảnh JPEG', () => {
  const pdf = require('../src/kanban-pdf.js');
  const bytes = Buffer.from(pdf.pdfFromJpeg(Uint8Array.of(255,216,255,217), 3368, 2381));
  const text = bytes.toString('latin1');
  assert.match(text, /\/Count 1\b/);
  assert.match(text, /\/MediaBox \[0 0 841.89 595.28\]/);
  assert.match(text, /\/Filter \/DCTDecode/);
  const start = Number(text.match(/startxref\n(\d+)/)[1]);
  assert.equal(text.slice(start,start+4),'xref');
});

test('Ba việc làm ngay dẫn tới thẻ khẩn cấp; hành động được rút gọn', () => {
  const links = [...html.matchAll(/class="now-action" href="#([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(links, ['group-a','group-b','group-c']);
  const tasks = [...html.matchAll(/class="task-no">\d+\.<\/span><span>(.*?)<\/span><\/label>/g)].map(m=>m[1].replace(/<[^>]+>/g,''));
  assert.equal(tasks.length,30);
  assert.ok(tasks.join(' ').split(/\s+/).length <= 340);
  assert.match(html, /LIÊN ANH KHÔI/);
  assert.match(html, /090 822 4183/);
  assert.match(html, /model\.urgent\.forEach/);
});

test('Chỉ bảng checklist cuộn trong viewport; khung trên và dưới không co', () => {
  const screen = html.match(/\/\* Khung nhìn cố định: chỉ cuộn bảng\. \*\/\s*@media screen\s*\{([\s\S]*?)\n\}/)?.[1];
  assert.ok(screen, 'quy tắc phải chỉ áp dụng trên màn hình, không ảnh hưởng bản in');
  assert.match(screen, /html,body\{[^}]*overflow:hidden/);
  assert.match(screen, /body\{[^}]*height:100vh;\s*height:100dvh/);
  assert.match(screen, /\.sheet\{[^}]*display:flex;[^}]*flex-direction:column;[^}]*min-height:0/);
  assert.match(screen, /\.sheet>\s*:not\(\.board\)\{[^}]*flex:0 0 auto/);
  assert.match(screen, /\.board\{[^}]*flex:1 1 0;[^}]*min-height:0;[^}]*overflow-y:auto;[^}]*overflow-x:hidden;[^}]*overscroll-behavior-y:contain/);
  assert.match(html, /<section class="board"[^>]*tabindex="0"/);
  assert.match(html, /<header class="masthead"[\s\S]*<section class="board"[\s\S]*<aside class="warning"[\s\S]*<footer class="footer"/);
});
