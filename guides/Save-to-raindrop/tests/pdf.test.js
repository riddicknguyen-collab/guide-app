const { test } = require('node:test');
const assert = require('node:assert/strict');
const { pdfPageLayout, buildPdf } = require('../src/pdf.js');

const A4_SHORT = 595.28;
const A4_LONG = 841.89;
const MARGIN = 24;
const EPS = 1e-6;

function checkLayout(l, imgW, imgH) {
  assert.ok(l.x >= MARGIN - EPS && l.y >= MARGIN - EPS, 'nằm trong lề trái/dưới');
  assert.ok(l.x + l.w <= l.pageW - MARGIN + EPS, 'nằm trong lề phải');
  assert.ok(l.y + l.h <= l.pageH - MARGIN + EPS, 'nằm trong lề trên');
  assert.ok(Math.abs(l.w / l.h - imgW / imgH) < EPS, 'giữ tỉ lệ ảnh');
  assert.ok(Math.abs(l.x - (l.pageW - l.x - l.w)) < EPS, 'căn giữa ngang');
  assert.ok(Math.abs(l.y - (l.pageH - l.y - l.h)) < EPS, 'căn giữa dọc');
  assert.ok(Math.abs(Math.min(l.x, l.y) - MARGIN) < EPS, 'ảnh lớn hết mức trong lề');
}

test('ảnh rộng hơn cao: trang A4 ngang, ảnh vừa lề và căn giữa', () => {
  const l = pdfPageLayout(2000, 1130);
  assert.equal(l.pageW, A4_LONG);
  assert.equal(l.pageH, A4_SHORT);
  checkLayout(l, 2000, 1130);
});

test('ảnh cao hơn rộng: trang A4 dọc, ảnh vừa lề và căn giữa', () => {
  const l = pdfPageLayout(2000, 2327);
  assert.equal(l.pageW, A4_SHORT);
  assert.equal(l.pageH, A4_LONG);
  checkLayout(l, 2000, 2327);
});

function fakeJpeg(marker) {
  return Uint8Array.from([0xff, 0xd8, ...Buffer.from(marker, 'latin1'), 0x00, 0xff, 0x10, 0xff, 0xd9]);
}

const pages = [
  { jpeg: fakeJpeg('TRANG-MOT'), width: 2000, height: 1130 },
  { jpeg: fakeJpeg('TRANG-HAI'), width: 2000, height: 2327 }
];

const text = (bytes) => Buffer.from(bytes).toString('latin1');
const count = (s, sub) => s.split(sub).length - 1;

test('buildPdf: đầu/cuối file, catalog, số trang, ảnh JPEG nhúng nguyên vẹn', () => {
  const out = buildPdf(pages);
  assert.ok(out instanceof Uint8Array);
  const s = text(out);
  assert.ok(s.startsWith('%PDF-1.4'));
  assert.ok(s.endsWith('%%EOF\n'));
  assert.ok(s.includes('/Type /Catalog'));
  assert.ok(s.includes('/Count 2'));
  assert.equal(count(s, '/Type /Page '), 2);
  assert.equal(count(s, '/Filter /DCTDecode'), 2);
  assert.ok(s.includes('/Width 2000') && s.includes('/Height 1130') && s.includes('/Height 2327'));
  pages.forEach((p) => assert.ok(s.includes(text(p.jpeg)), 'JPEG nhúng nguyên vẹn'));
  assert.ok(s.indexOf('TRANG-MOT') < s.indexOf('TRANG-HAI'), 'giữ đúng thứ tự trang');
});

test('buildPdf: bảng xref trỏ đúng tới từng đối tượng', () => {
  const s = text(buildPdf(pages));
  const start = Number(/startxref\n(\d+)\n%%EOF\n$/.exec(s)[1]);
  assert.equal(s.slice(start, start + 4), 'xref');
  const head = /^xref\n0 (\d+)\n/.exec(s.slice(start));
  const n = Number(head[1]);
  const size = Number(/\/Size (\d+)/.exec(s)[1]);
  assert.equal(n, size);
  const table = s.slice(start + head[0].length, start + head[0].length + n * 20);
  assert.equal(table.slice(0, 20), '0000000000 65535 f \n');
  for (let k = 1; k < n; k++) {
    const entry = table.slice(k * 20, k * 20 + 20);
    assert.match(entry, /^\d{10} 00000 n \n$/, `mục ${k}`);
    const off = Number(entry.slice(0, 10));
    assert.equal(s.slice(off, off + `${k} 0 obj`.length), `${k} 0 obj`, `đối tượng ${k}`);
  }
});

test('buildPdf: không có trang thì báo lỗi', () => {
  assert.throws(() => buildPdf([]));
});
