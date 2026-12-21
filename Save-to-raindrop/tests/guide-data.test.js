const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const GuideData = require('../src/guide-data.js');
const { GUIDES } = GuideData;

const ROOT = path.join(__dirname, '..');

function jpegSize(file) {
  const buf = fs.readFileSync(file);
  let i = 2;
  while (i < buf.length) {
    assert.equal(buf[i], 0xff, 'marker expected');
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker === 0xc0 || marker === 0xc2) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  throw new Error('SOF marker not found');
}

test('bốn hướng dẫn: tiktok 4 bước, youtube 4 bước, raindrop 2 bước, raindrop-desktop 2 bước', () => {
  assert.deepEqual(Object.keys(GUIDES).sort(), ['raindrop', 'raindrop-desktop', 'tiktok', 'youtube']);
  assert.deepEqual(['tiktok', 'youtube', 'raindrop', 'raindrop-desktop'].map((id) => GUIDES[id].steps.length), [4, 4, 2, 2]);
  for (const g of Object.values(GUIDES)) {
    assert.deepEqual(g.steps.map((s) => s.n), g.steps.map((_, i) => i + 1));
  }
});

test('mỗi mục có surface, không còn màu riêng theo bước', () => {
  assert.deepEqual(
    Object.fromEntries(Object.entries(GUIDES).map(([k, g]) => [k, g.surface])),
    { tiktok: 'light', youtube: 'dark', raindrop: 'light', 'raindrop-desktop': 'light' }
  );
  assert.equal('STEP_COLORS' in GuideData, false);
  for (const g of Object.values(GUIDES)) {
    for (const s of g.steps) assert.equal('color' in s, false, s.imageKey);
  }
});

test('surface theo từng bước: bước 1 TikTok nằm trên video tối, còn lại theo mục', () => {
  assert.deepEqual(GUIDES.tiktok.steps.map((s) => s.surface), ['dark', 'light', 'light', 'light']);
  assert.deepEqual(GUIDES.youtube.steps.map((s) => s.surface), ['dark', 'dark', 'dark', 'dark']);
  assert.deepEqual(GUIDES.raindrop.steps.map((s) => s.surface), ['light', 'light']);
  assert.deepEqual(GUIDES['raindrop-desktop'].steps.map((s) => s.surface), ['light', 'light']);
});

test('chú thích đúng: target là Chia sẻ, More, Raindrop.io, Save', () => {
  for (const g of [GUIDES.tiktok, GUIDES.youtube]) {
    assert.deepEqual(g.steps.map((s) => s.caption.target), ['Chia sẻ', 'More', 'Raindrop.io', 'Save']);
    assert.deepEqual(g.steps.map((s) => s.caption.text), ['Bấm', 'Bấm', 'Bấm', 'Bấm']);
  }
});

test('chú thích mục Raindrop desktop: Raindrop, All bookmarks', () => {
  assert.deepEqual(GUIDES['raindrop-desktop'].steps.map((s) => s.caption.target), ['Raindrop', 'All bookmarks']);
  assert.deepEqual(GUIDES['raindrop-desktop'].steps.map((s) => s.caption.text), ['Bấm', 'Bấm']);
});

test('chú thích mục xem lại: All items, video vừa lưu', () => {
  assert.deepEqual(GUIDES.raindrop.steps.map((s) => s.caption.target), ['All items', 'video vừa lưu']);
  assert.deepEqual(GUIDES.raindrop.steps.map((s) => s.caption.text), ['Bấm', 'Bấm vào']);
});

test('khóa ảnh duy nhất và mỗi khóa có file assets/<khóa>.jpg', () => {
  const keys = Object.values(GUIDES).flatMap((g) => g.steps.map((s) => s.imageKey));
  assert.equal(keys.length, 12);
  assert.equal(new Set(keys).size, 12);
  for (const k of keys) {
    assert.ok(fs.existsSync(path.join(ROOT, 'assets', `${k}.jpg`)), `thiếu assets/${k}.jpg`);
  }
});

test('mọi bước có image, guide không còn image', () => {
  for (const g of Object.values(GUIDES)) {
    assert.equal('image' in g, false, g.id);
    for (const s of g.steps) {
      ['width', 'height', 'cropTop'].forEach((k) => assert.equal(typeof s.image[k], 'number', `${s.imageKey} ${k}`));
    }
  }
});

test('kích thước ảnh khai báo khớp ảnh thật', () => {
  const dims = (g) => g.steps.map((s) => ({ w: s.image.width, h: s.image.height, c: s.image.cropTop }));
  assert.deepEqual(dims(GUIDES.tiktok), Array(4).fill({ w: 1179, h: 2556, c: 130 }));
  assert.deepEqual(dims(GUIDES.youtube), Array(4).fill({ w: 738, h: 1600, c: 100 }));
  assert.deepEqual(dims(GUIDES.raindrop), Array(2).fill({ w: 738, h: 1600, c: 100 }));
  assert.deepEqual(dims(GUIDES['raindrop-desktop']), [{ w: 571, h: 316, c: 0 }, { w: 767, h: 572, c: 0 }]);
  for (const g of Object.values(GUIDES)) {
    for (const s of g.steps) {
      const real = jpegSize(path.join(ROOT, 'assets', `${s.imageKey}.jpg`));
      assert.deepEqual(real, { width: s.image.width, height: s.image.height }, s.imageKey);
    }
  }
});

test('highlight nằm trong vùng hiển thị', () => {
  for (const g of Object.values(GUIDES)) {
    for (const s of g.steps) {
      const { width, height, cropTop } = s.image;
      const { x, y, w, h } = s.highlight;
      assert.ok(w > 0 && h > 0, `${s.imageKey} w/h`);
      assert.ok(x >= 0 && x + w <= width, `${s.imageKey} theo chiều ngang`);
      assert.ok(y >= cropTop && y + h <= height, `${s.imageKey} theo chiều dọc`);
    }
  }
});

test('chỉ TikTok có ghi chú', () => {
  assert.ok(Array.isArray(GUIDES.tiktok.note));
  assert.ok(GUIDES.tiktok.note.some((l) => l.includes('TikTok - Make Your Day')));
  assert.equal(GUIDES.youtube.note, undefined);
  assert.equal(GUIDES.raindrop.note, undefined);
  assert.equal(GUIDES['raindrop-desktop'].note, undefined);
});

test('tên file xuất là ASCII', () => {
  assert.equal(GUIDES.tiktok.fileName, 'huong-dan-tiktok-raindrop.png');
  assert.equal(GUIDES.youtube.fileName, 'huong-dan-youtube-raindrop.png');
  assert.equal(GUIDES.raindrop.fileName, 'huong-dan-xem-lai-raindrop.png');
  assert.equal(GUIDES['raindrop-desktop'].fileName, 'huong-dan-xem-lai-raindrop-desktop.png');
  for (const g of Object.values(GUIDES)) assert.match(g.fileName, /^[a-z0-9-]+\.png$/);
});

test('mục Raindrop desktop: khung rộng 600, phụ đề; phụ đề mục iPhone/iPad', () => {
  assert.equal(GUIDES['raindrop-desktop'].frameWidth, 600);
  assert.equal(GUIDES['raindrop-desktop'].subtitle, 'Làm trên máy tính · 2 bước');
  assert.equal(GUIDES.raindrop.subtitle, 'Làm trên iPhone/iPad · 2 bước');
});
