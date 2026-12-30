const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildHtml, build } = require('../tools/build.js');

const ROOT = path.join(__dirname, '..');
const XMLNS = 'http://www.w3.org/2000/svg';

test('buildHtml thay hết dấu thay thế', () => {
  const html = buildHtml({
    template: '<style><!--STYLE--></style><!--IMAGES--><!--SCRIPT:a.js-->',
    styles: 'body{margin:0}',
    scripts: { 'a.js': 'var a = "$&";' },
    images: { 'k-1': 'data:image/jpeg;base64,AAAA' }
  });
  assert.ok(html.includes('body{margin:0}'));
  assert.ok(html.includes('window.IMAGES'));
  assert.ok(html.includes('var a = "$&";'), 'ký tự $ trong script phải giữ nguyên');
  assert.equal(html.includes('<!--'), false);
});

test('buildHtml thay dấu ICON bằng data URI png', () => {
  const html = buildHtml({
    template: '<img src="<!--ICON:a-->"><img src="<!--ICON:b-->">',
    styles: '',
    scripts: {},
    images: {},
    icons: { a: 'data:image/png;base64,AA', b: 'data:image/png;base64,BB' }
  });
  assert.equal(html.split('data:image/png;base64,').length - 1, 2);
  assert.equal(html.includes('<!--'), false);
});

test('ảnh là data URI jpeg', () => {
  const html = buildHtml({
    template: '<!--IMAGES-->',
    styles: '',
    scripts: {},
    images: { a: 'data:image/jpeg;base64,AA', b: 'data:image/jpeg;base64,BB', c: 'data:image/jpeg;base64,CC' }
  });
  assert.equal(html.split('data:image/jpeg;base64,').length - 1, 3);
});

test('build thật tạo index.html tự chứa', () => {
  const out = build(ROOT);
  const html = fs.readFileSync(out, 'utf8');
  assert.equal(html.split('data:image/jpeg;base64,').length - 1, 12);
  assert.equal(html.split('data:image/png;base64,').length - 1, 3); // icon TikTok + icon Raindrop (dùng ở hai tab)
  assert.equal(/<script[^>]*\ssrc=/.test(html), false);
  assert.equal(/<link\s/.test(html), false);
  // URL ảnh chia sẻ nằm trong metadata tĩnh, không phải tài nguyên tải vào giao diện.
  const withoutShareMeta = html.replace(/<meta (?:property|name)="(?:og:url|og:image|og:image:secure_url|twitter:image)" content="https:\/\/guide\.rainy\.vn\/guides\/Save-to-raindrop\/(?:index\.html|og-image\.jpg)">/g, '');
  assert.equal(/https?:\/\//.test(withoutShareMeta.split(XMLNS).join('')), false);
});
