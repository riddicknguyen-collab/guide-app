const fs = require('node:fs');
const path = require('node:path');
const { build } = require('./build.js');
const { BASE, validateSharePreview } = require('./share-preview.js');

function publish(rootDir) {
  // Tạo trang chủ từ danh mục, sau đó chỉ đưa các HTML tự đủ và thumbnail chia sẻ vào thư mục public.
  build(rootDir);
  const catalog = JSON.parse(fs.readFileSync(path.join(rootDir, 'guides.json'), 'utf8').replace(/^\uFEFF/, ''));
  const pages = new Set(['index.html', 'og-image.jpg', 'Save-to-raindrop/index.html']);
  validateSharePreview(rootDir, 'index.html', 'og-image.jpg', BASE);
  for (const { href } of catalog.guides) {
    if (/^https?:/.test(href)) continue;
    const file = decodeURI(href.replace(/[?#].*$/, ''));
    if (!/^guides\/[^/]+\/index\.html$/.test(file) || file.split('/').some(p => p === '..' || p === '.')) {
      throw new Error('Đường dẫn hướng dẫn không hợp lệ: ' + href);
    }
    pages.add(file);
    const thumbnail = path.posix.join(path.posix.dirname(file), 'og-image.jpg');
    validateSharePreview(rootDir, file, thumbnail, new URL(file, BASE).href);
    pages.add(thumbnail);
  }
  // Link cũ dùng metadata và ảnh của hướng dẫn Raindrop ở đường dẫn mới.
  validateSharePreview(rootDir, 'Save-to-raindrop/index.html', 'guides/Save-to-raindrop/og-image.jpg', BASE + 'guides/Save-to-raindrop/index.html');
  const output = path.join(rootDir, 'public');
  fs.rmSync(output, { recursive: true, force: true });
  for (const file of pages) {
    const dest = path.join(output, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(rootDir, file), dest);
  }
  return output;
}

if (require.main === module) {
  console.log('Đã tạo ' + publish(path.join(__dirname, '..')));
}
module.exports = { publish };
