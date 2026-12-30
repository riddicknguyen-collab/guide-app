const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'src/index.template.html'), 'utf8');
const pdf = fs.readFileSync(path.join(root, 'src/kanban-pdf.js'), 'utf8');
fs.writeFileSync(path.join(root, 'index.html'), html.replace('<!--SCRIPT:kanban-pdf.js-->', () => '<script>\n' + pdf + '\n</script>'));
console.log('Đã tạo ' + path.join(root, 'index.html'));
