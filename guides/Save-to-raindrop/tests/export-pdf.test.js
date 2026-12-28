const { test } = require('node:test');
const assert = require('node:assert/strict');
const { collectPages } = require('../src/export-pdf.js');

const page = (id) => ({ jpeg: Uint8Array.from([1]), width: 10, height: 5, id });

test('vẽ tuần tự theo đúng thứ tự tab, báo tiến độ trước mỗi trang', async () => {
  const log = [];
  let running = 0;
  const pages = await collectPages(
    ['a', 'b', 'c'],
    async (id) => {
      running++;
      assert.equal(running, 1, 'không vẽ hai trang cùng lúc');
      log.push('render ' + id);
      await new Promise((r) => setTimeout(r, 5));
      running--;
      return page(id);
    },
    (i, n) => log.push(`progress ${i}/${n}`)
  );
  assert.deepEqual(pages.map((p) => p.id), ['a', 'b', 'c']);
  assert.deepEqual(log, ['progress 1/3', 'render a', 'progress 2/3', 'render b', 'progress 3/3', 'render c']);
});

test('một trang lỗi thì dừng, báo lỗi đó, không vẽ các trang sau', async () => {
  const rendered = [];
  await assert.rejects(
    collectPages(
      ['a', 'b', 'c'],
      async (id) => {
        rendered.push(id);
        if (id === 'b') throw new Error('Ảnh chụp màn hình chưa được vẽ, hãy thử lại');
        return page(id);
      },
      () => {}
    ),
    /chưa được vẽ/
  );
  assert.deepEqual(rendered, ['a', 'b']);
});

test('không có tab nào thì báo lỗi', async () => {
  await assert.rejects(collectPages([], async () => page('x'), () => {}));
});
