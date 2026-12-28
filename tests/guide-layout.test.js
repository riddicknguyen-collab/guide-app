const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

test('Mọi hướng dẫn nội bộ đều nằm trong thư mục guides/', () => {
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'guides.json'), 'utf8'));
  assert.equal(catalog.folders.length, 1);
  assert.equal(catalog.folders[0].id, 'huong-dan');
  for (const guide of catalog.guides) {
    if (/^https?:/.test(guide.href)) continue;
    assert.match(guide.href, /^guides\/[^/]+\/index\.html$/);
    assert.ok(fs.existsSync(path.join(root, guide.href)), guide.href);
  }
});
