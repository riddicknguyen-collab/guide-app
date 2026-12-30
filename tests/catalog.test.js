const { test } = require('node:test');
const assert = require('node:assert/strict');
const Catalog = require('../src/catalog.js');

function sample() {
  return {
    folders: [
      {
        id: 'luu-tru',
        name: 'Lưu trữ',
        folders: [{ id: 'raindrop', name: 'Raindrop', folders: [{ id: 'ios', name: 'iOS' }] }]
      },
      { id: 'trong', name: 'Trống' }
    ],
    guides: [
      { title: 'A', description: 'a', href: 'a/index.html', folder: 'ios' },
      { title: 'B', description: 'b', href: 'b/index.html', folder: 'luu-tru' },
      { title: 'C', description: 'c', href: 'c/index.html', folder: 'raindrop' }
    ]
  };
}

const titles = (guides) => guides.map((g) => g.title).join('');

test('mục Tất cả trả về mọi hướng dẫn theo thứ tự trong JSON', () => {
  assert.equal(titles(Catalog.guidesIn(sample(), null)), 'ABC');
});

test('chọn thư mục cha gồm cả hướng dẫn trong mọi thư mục con', () => {
  assert.equal(titles(Catalog.guidesIn(sample(), 'luu-tru')), 'ABC');
  assert.equal(titles(Catalog.guidesIn(sample(), 'raindrop')), 'AC');
});

test('chọn thư mục con không lấy hướng dẫn của thư mục cha', () => {
  assert.equal(titles(Catalog.guidesIn(sample(), 'ios')), 'A');
});

test('thư mục trống trả về danh sách rỗng', () => {
  assert.deepEqual(Catalog.guidesIn(sample(), 'trong'), []);
});

test('folderPath trả về tên từ thư mục gốc tới thư mục được hỏi', () => {
  assert.deepEqual(Catalog.folderPath(sample(), 'ios'), ['Lưu trữ', 'Raindrop', 'iOS']);
  assert.deepEqual(Catalog.folderPath(sample(), 'trong'), ['Trống']);
});

test('dữ liệu hợp lệ không có lỗi', () => {
  assert.deepEqual(Catalog.validate(sample()), []);
});

test('báo lỗi khi hướng dẫn trỏ tới thư mục không tồn tại', () => {
  const data = sample();
  data.guides[0].folder = 'raindorp';
  assert.deepEqual(Catalog.validate(data), ['Hướng dẫn "A": thư mục "raindorp" không tồn tại.']);
});

test('báo lỗi khi hướng dẫn thiếu trường bắt buộc', () => {
  const data = sample();
  delete data.guides[1].title;
  data.guides[2].href = ' ';
  assert.deepEqual(Catalog.validate(data), [
    'Hướng dẫn thứ 2: thiếu "title".',
    'Hướng dẫn "C": thiếu "href".'
  ]);
});

test('báo lỗi khi trùng id thư mục, kể cả khác cấp', () => {
  const data = sample();
  data.folders[1].id = 'ios';
  assert.deepEqual(Catalog.validate(data), ['Thư mục "Trống": trùng id "ios".']);
});

test('báo lỗi khi thư mục thiếu id hoặc tên', () => {
  const data = sample();
  data.folders.push({ name: 'Không id' }, { id: 'khong-ten' });
  assert.deepEqual(Catalog.validate(data), [
    'Thư mục "Không id": thiếu "id".',
    'Thư mục "khong-ten": thiếu "name".'
  ]);
});

test('báo lỗi khi thiếu danh sách folders hoặc guides', () => {
  assert.deepEqual(Catalog.validate({}), ['Thiếu danh sách "folders".', 'Thiếu danh sách "guides".']);
});

test('thumbnail dùng đúng ảnh riêng cùng thư mục với từng hướng dẫn', () => {
  assert.equal(Catalog.thumbnailPath('guides/Save-to-raindrop/index.html'), 'guides/Save-to-raindrop/og-image.jpg');
  assert.equal(Catalog.thumbnailPath('guides/mat-iphone/index.html?preview=1#checklist'), 'guides/mat-iphone/og-image.jpg');
  assert.equal(Catalog.thumbnailPath('guides/T%C3%AAn/index.html'), 'guides/T%C3%AAn/og-image.jpg');
});

test('không tự đoán thumbnail cho link ngoài hoặc đường dẫn cũ', () => {
  assert.equal(Catalog.thumbnailPath('https://example.com/guides/a/index.html'), null);
  assert.equal(Catalog.thumbnailPath('Save-to-raindrop/index.html'), null);
});
