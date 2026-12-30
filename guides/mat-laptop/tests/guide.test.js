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
test('23 thao tác duy nhất, bốn cột, hai lối vào theo vai trò đúng đích', () => {
  const keys = [...html.matchAll(/data-key="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(keys.length,23);
  assert.equal(new Set(keys).size,keys.length);
  assert.equal([...html.matchAll(/class="lane"/g)].length,4);
  const urgent = [...html.matchAll(/class="now-action" href="#([^"]+)"/g)];
  assert.deepEqual(urgent.map(m=>m[1]),['report','account']);
  for(const [,id] of urgent) assert.ok(html.includes('id="'+id+'" class="cluster'));
});
test('Việc của người mất máy đứng đầu, phần chuẩn bị đứng cuối, số thứ tự liên tục', () => {
  const lanes = html.split('<section class="lane"').slice(1);
  assert.deepEqual(lanes.map(l=>[...l.matchAll(/data-key="/g)].length),[7,7,5,4]);
  assert.match(lanes[0],/Bạn vừa mất máy/);
  assert.match(lanes[3],/Chuẩn bị trước/);
  const numbers = [...html.matchAll(/class="task-no">(\d+)\./g)].map(m=>Number(m[1]));
  assert.deepEqual(numbers,Array.from({length:23},(_,i)=>i+1));
});
test('Swimlane nằm trong .board và chứa mỗi thẻ đúng một lần', () => {
  const board = html.slice(html.indexOf('<section class="board"'),html.indexOf('<aside class="warning"'));
  assert.deepEqual([...board.matchAll(/data-view="([^"]+)"/g)].map(m=>m[1]),['kanban','swim']);
  const placed = [...board.matchAll(/data-cards="([^"]*)"/g)].flatMap(m=>m[1].split(' ').filter(Boolean));
  const cards = [...board.matchAll(/<article id="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual([...placed].sort(),[...cards].sort());
});
test('PDF một trang A4 ngang', () => {
  const data = Buffer.from(pdf.pdfFromJpeg(new Uint8Array([255,216,255,217]),10,10)).toString();
  assert.match(data,/\/Count 1/);
  assert.match(data,/\/MediaBox \[0 0 841\.89 595\.28\]/);
});
