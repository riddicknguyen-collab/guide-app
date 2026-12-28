const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
// HTML độc lập: style, script và các biểu tượng đã được nhúng trong nguồn.
const source = path.join(root, 'src', 'index.template.html');
const output = path.join(root, 'index.html');
fs.copyFileSync(source, output);
console.log('Đã tạo ' + output);
