const fs = require('node:fs');
const path = require('node:path');
const { build } = require('./build.js');

function publish(rootDir) {
  // Tạo trang chủ từ danh mục, sau đó chỉ đưa các HTML tự đủ và thumbnail chia sẻ vào thư mục public.
  build(rootDir);
  const catalog = JSON.parse(fs.readFileSync(path.join(rootDir, 'guides.json'), 'utf8').replace(/^\uFEFF/, ''));
  const pages = new Set(['index.html', 'Save-to-raindrop/index.html']);
  for (const { href } of catalog.guides) {
    if (/^https?:/.test(href)) continue;
    const file = decodeURI(href.replace(/[?#].*$/, ''));
    if (!/^guides\/[^/]+\/index\.html$/.test(file) || file.split('/').some(p => p === '..' || p === '.')) {
      throw new Error('Đường dẫn hướng dẫn không hợp lệ: ' + href);
    }
    pages.add(file);
    const thumbnail = path.posix.join(path.posix.dirname(file), 'og-image.jpg');
    if (fs.existsSync(path.join(rootDir, thumbnail))) pages.add(thumbnail);
  }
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
