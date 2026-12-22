const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { render, build } = require('../tools/build.js');

const ROOT = path.join(__dirname, '..');

// Bản sao tạm của trang chủ để thử dữ liệu khác mà không đụng tới file thật.
function tempHome(t, guides) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-home-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  fs.cpSync(path.join(ROOT, 'src'), path.join(dir, 'src'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'a'));
  fs.writeFileSync(path.join(dir, 'a', 'index.html'), '');
  fs.writeFileSync(path.join(dir, 'index.html'), 'bản cũ');
  fs.writeFileSync(
    path.join(dir, 'guides.json'),
    JSON.stringify({ folders: [{ id: 'f', name: 'F' }], guides })
  );
  return dir;
}

const guide = (over) => ({ title: 'A', description: 'a', href: 'a/index.html', folder: 'f', ...over });

function embedded(html) {
  return JSON.parse(/<script type="application\/json" id="catalog">([\s\S]*?)<\/script>/.exec(html)[1]);
}

test('dữ liệu nhúng giữ nguyên ký tự đặc biệt và không đóng sớm thẻ script', (t) => {
  const title = '</script><!-- <b>$& $1</b>';
  const html = render(tempHome(t, [guide({ title })]));
  assert.equal(embedded(html).guides[0].title, title);
});

test('build ghi index.html', (t) => {
  const dir = tempHome(t, [guide()]);
  build(dir);
  assert.equal(embedded(fs.readFileSync(path.join(dir, 'index.html'), 'utf8')).guides[0].title, 'A');
});

test('dữ liệu sai thì build báo lỗi và giữ nguyên index.html cũ', (t) => {
  const dir = tempHome(t, [guide({ folder: 'x' })]);
  assert.throws(() => build(dir), /Hướng dẫn "A": thư mục "x" không tồn tại\./);
  assert.equal(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), 'bản cũ');
});

test('href nội bộ không có file thì báo lỗi, link web thì không', (t) => {
  assert.throws(
    () => render(tempHome(t, [guide({ href: 'b/index.html' })])),
    /Hướng dẫn "A": không tìm thấy file "b\/index\.html"\./
  );
  assert.doesNotThrow(() => render(tempHome(t, [guide({ href: 'https://example.com/' })])));
});

test('trang tự đủ: không còn dấu thay thế, không tải script hay style ngoài', () => {
  const html = render(ROOT);
  assert.equal(/<!--[A-Z]+/.test(html), false);
  assert.equal(/<script[^>]*\ssrc=/.test(html), false);
  assert.equal(/<link\s/.test(html), false);
});

test('index.html đã được build lại từ guides.json và src/ hiện tại', () => {
  const lf = (s) => s.replace(/\r\n/g, '\n');
  const current = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(lf(current) === lf(render(ROOT)), 'index.html đã cũ, hãy chạy npm run build');
});
