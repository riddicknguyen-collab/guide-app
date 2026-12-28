const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
// HTML độc lập: style, script và các biểu tượng đã được nhúng trong nguồn.
const source = path.join(root, 'src', 'index.template.html');
const output = path.join(root, 'index.html');
const SCRIPT_FILES = ['kanban-pdf.js'];
let html = fs.readFileSync(source, 'utf8');
for (const name of SCRIPT_FILES) {
  html = html.replace('<!--SCRIPT:'+name+'-->', () => '<script>\n'+fs.readFileSync(path.join(root,'src',name),'utf8')+'\n</script>');
}
fs.writeFileSync(output, html);
console.log('Đã tạo ' + output);
