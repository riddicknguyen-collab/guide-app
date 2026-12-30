const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { publish } = require('../tools/build-vercel.js');
const root = path.join(__dirname, '..');

// Sao chép các trang và thumbnail bắt buộc; không đụng vào file thật.
function tempProject(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-vercel-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(root, 'src'), path.join(dir, 'src'), { recursive: true });
  const config = JSON.parse(fs.readFileSync(path.join(root, 'guides.json'), 'utf8'));
  fs.copyFileSync(path.join(root, 'guides.json'), path.join(dir, 'guides.json'));
  const guides = config.guides.filter(g => !/^https?:/.test(g.href)).map(g => decodeURI(g.href.replace(/[?#].*$/, '')));
  const files = ['Save-to-raindrop/index.html', 'og-image.jpg', ...guides, ...guides.map(file => path.posix.join(path.posix.dirname(file), 'og-image.jpg'))];
  for (const file of files) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.copyFileSync(path.join(root, file), path.join(dir, file));
  }
  return { dir, files };
}

test('Build Vercel xuất đúng trang chủ, hướng dẫn, thumbnail và link cũ; không xuất mã nguồn hoặc file lạ', (t) => {
  const { dir, files } = tempProject(t);
  fs.writeFileSync(path.join(dir, 'guides/mat-iphone/private-note.txt'), 'không xuất');
  fs.mkdirSync(path.join(dir, 'public'));
  fs.writeFileSync(path.join(dir, 'public', 'stale.html'), 'cũ');
  const out = publish(dir);
  assert.equal(out, path.join(dir, 'public'));
  for (const file of ['index.html', ...files]) {
    assert.deepEqual(fs.readFileSync(path.join(out, file)), fs.readFileSync(path.join(dir, file)));
  }
  for (const file of ['src', 'guides.json', 'stale.html', 'guides/mat-iphone/private-note.txt']) {
    assert.equal(fs.existsSync(path.join(out, file)), false);
  }
});

test('Build Vercel báo lỗi khi thiếu thumbnail một hướng dẫn', (t) => {
  const { dir } = tempProject(t);
  fs.unlinkSync(path.join(dir, 'guides/mat-iphone/og-image.jpg'));
  assert.throws(() => publish(dir), /thiếu ảnh guides\/mat-iphone\/og-image\.jpg/);
});

test('Build Vercel báo lỗi khi ảnh không phải JPEG 1200 × 630', (t) => {
  const { dir } = tempProject(t);
  fs.writeFileSync(path.join(dir, 'og-image.jpg'), 'không phải JPEG');
  assert.throws(() => publish(dir), /phải là JPEG 1200 × 630 px/);
});

test('Build Vercel báo lỗi khi metadata thiếu, trùng hoặc sai URL ảnh', (t) => {
  const { dir } = tempProject(t);
  const file = path.join(dir, 'guides/mat-iphone/index.html');
  const html = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, html.replace(/<meta property="og:title"[^>]*>/, ''));
  assert.throws(() => publish(dir), /thiếu, trùng hoặc rỗng thẻ og:title/);
  fs.writeFileSync(file, html.replace(/<meta property="og:image"[^>]*>/, '$&$&'));
  assert.throws(() => publish(dir), /thiếu, trùng hoặc rỗng thẻ og:image/);
  fs.writeFileSync(file, html.replace(/(<meta property="og:image" content=")[^"]+/, '$1https://example.com/og-image.jpg'));
  assert.throws(() => publish(dir), /og:image phải là https:\/\/guide\.rainy\.vn/);
});
