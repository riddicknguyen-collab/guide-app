const fs = require('node:fs');
const path = require('node:path');

const SCRIPT_FILES = ['guide-data.js', 'render-svg.js', 'pdf.js', 'export-pdf.js', 'app.js'];

// Dùng hàm thay thế (không dùng chuỗi) để ký tự `$` trong script/base64 giữ nguyên.
function safeInline(code) {
  return code.replace(/<\/script/gi, '<\\/script');
}

function buildHtml({ template, styles, scripts, images, icons = {} }) {
  const imagesScript = `<script>window.IMAGES = ${JSON.stringify(images)};</script>`;
  return template
    .replace('<!--STYLE-->', () => `<style>${styles}</style>`)
    .replace('<!--IMAGES-->', () => imagesScript)
    .replace(/<!--ICON:([^>]+?)-->/g, (_, name) => icons[name] || '')
    .replace(/<!--SCRIPT:([^>]+?)-->/g, (_, name) => `<script>${safeInline(scripts[name] || '')}</script>`);
}

function build(rootDir) {
  const src = (f) => fs.readFileSync(path.join(rootDir, 'src', f), 'utf8');
  const images = {};
  for (const file of fs.readdirSync(path.join(rootDir, 'assets')).sort()) {
    if (!file.endsWith('.jpg')) continue;
    const data = fs.readFileSync(path.join(rootDir, 'assets', file)).toString('base64');
    images[path.basename(file, '.jpg')] = `data:image/jpeg;base64,${data}`;
  }
  const icons = {};
  for (const file of fs.readdirSync(path.join(rootDir, 'assets')).sort()) {
    const m = /^icon-(.+)\.png$/.exec(file);
    if (!m) continue;
    icons[m[1]] = `data:image/png;base64,${fs.readFileSync(path.join(rootDir, 'assets', file)).toString('base64')}`;
  }
  const scripts = {};
  for (const name of SCRIPT_FILES) scripts[name] = src(name);
  const html = buildHtml({ template: src('index.template.html'), styles: src('style.css'), scripts, images, icons });
  const out = path.join(rootDir, 'index.html');
  fs.writeFileSync(out, html);
  return out;
}

if (require.main === module) {
  const out = build(path.join(__dirname, '..'));
  console.log(`${out} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
}

module.exports = { buildHtml, build, SCRIPT_FILES };
