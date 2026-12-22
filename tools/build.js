const fs = require('node:fs');
const path = require('node:path');
const Catalog = require('../src/catalog.js');

function readCatalog(rootDir) {
  // Notepad có thể lưu kèm BOM, JSON.parse không chấp nhận ký tự này.
  const text = fs.readFileSync(path.join(rootDir, 'guides.json'), 'utf8').replace(/^\uFEFF/, '');
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new Error(`guides.json sai cú pháp: ${e.message}`);
  }
  const errors = Catalog.validate(data);
  if (errors.length === 0) {
    for (const { title, href } of data.guides) {
      if (/^https?:/.test(href)) continue;
      const file = decodeURI(href.replace(/[?#].*$/, ''));
      if (!fs.existsSync(path.join(rootDir, file))) errors.push(`Hướng dẫn "${title}": không tìm thấy file "${href}".`);
    }
  }
  if (errors.length) throw new Error(`guides.json có lỗi:\n- ${errors.join('\n- ')}`);
  return data;
}

function render(rootDir) {
  const src = (f) => fs.readFileSync(path.join(rootDir, 'src', f), 'utf8');
  // Thoát "<" để nội dung không thể đóng sớm thẻ script.
  const data = JSON.stringify(readCatalog(rootDir)).replace(/</g, '\\u003c');
  // Dùng hàm thay thế (không dùng chuỗi) để ký tự `$` giữ nguyên.
  return src('index.template.html')
    .replace('<!--STYLE-->', () => `<style>\n${src('style.css')}</style>`)
    .replace('<!--SCRIPT:catalog.js-->', () => `<script>\n${src('catalog.js')}</script>`)
    .replace('<!--SCRIPT:app.js-->', () => `<script>\n${src('app.js')}</script>`)
    .replace('<!--DATA-->', () => data);
}

function build(rootDir) {
  const html = render(rootDir);
  const out = path.join(rootDir, 'index.html');
  fs.writeFileSync(out, html);
  return out;
}

if (require.main === module) {
  try {
    console.log(`Đã tạo ${build(path.join(__dirname, '..'))}`);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}

module.exports = { render, build };
