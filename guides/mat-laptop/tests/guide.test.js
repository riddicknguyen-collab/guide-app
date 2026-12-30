const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const template = fs.readFileSync(path.join(root,'src/index.template.html'),'utf8');
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
const pdf = require('../src/kanban-pdf.js');
test('HTML được build từ template và PDF', () => {
  const code = fs.readFileSync(path.join(root,'src/kanban-pdf.js'),'utf8');
  assert.equal(html,template.replace('<!--SCRIPT:kanban-pdf.js-->', () => '<script>\n'+code+'\n</script>'));
});
test('23 thao tác duy nhất, bốn cột, ba liên kết khẩn cấp đúng đích', () => {
  const keys = [...html.matchAll(/data-key="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(keys.length,23);
  assert.equal(new Set(keys).size,keys.length);
  assert.equal([...html.matchAll(/class="lane"/g)].length,4);
  const urgent = [...html.matchAll(/class="now-action" href="#([^"]+)"/g)];
  assert.equal(urgent.length,3);
  for(const [,id] of urgent) assert.ok(html.includes('id="'+id+'" class="cluster'));
});
test('PDF một trang A4 ngang', () => {
  const data = Buffer.from(pdf.pdfFromJpeg(new Uint8Array([255,216,255,217]),10,10)).toString();
  assert.match(data,/\/Count 1/);
  assert.match(data,/\/MediaBox \[0 0 841\.89 595\.28\]/);
});
