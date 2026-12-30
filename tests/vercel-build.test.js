const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { publish } = require('../tools/build-vercel.js');
const root = path.join(__dirname, '..');

test('Build Vercel xuất đúng trang chủ, hướng dẫn và link cũ; không xuất mã nguồn hoặc file đã xóa', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-vercel-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(root, 'src'), path.join(dir, 'src'), { recursive: true });
  const config = JSON.parse(fs.readFileSync(path.join(root, 'guides.json'), 'utf8'));
  fs.copyFileSync(path.join(root, 'guides.json'), path.join(dir, 'guides.json'));
  const files = ['Save-to-raindrop/index.html', ...config.guides.filter(g => !/^https?:/.test(g.href)).map(g => decodeURI(g.href.replace(/[?#].*$/, '')))];
  for (const file of files) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.copyFileSync(path.join(root, file), path.join(dir, file));
  }
  const thumbnail = 'guides/mat-iphone/og-image.jpg';
  fs.copyFileSync(path.join(root, thumbnail), path.join(dir, thumbnail));
  fs.writeFileSync(path.join(dir, 'guides/mat-iphone/private-note.txt'), 'không xuất');
  fs.mkdirSync(path.join(dir, 'public'));
  fs.writeFileSync(path.join(dir, 'public', 'stale.html'), 'cũ');
  const out = publish(dir);
  assert.equal(out, path.join(dir, 'public'));
  for (const file of ['index.html', ...files, thumbnail]) {
    assert.deepEqual(fs.readFileSync(path.join(out, file)), fs.readFileSync(path.join(dir, file)));
  }
  for (const file of ['src', 'guides.json', 'stale.html', 'guides/mat-iphone/private-note.txt']) {
    assert.equal(fs.existsSync(path.join(out, file)), false);
  }
});
