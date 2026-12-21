(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PdfWriter = factory();
})(this, function () {
  // Bộ ghi PDF tối giản: mỗi trang A4 chứa một ảnh JPEG nhúng thẳng (DCTDecode), không cần thư viện ngoài.
  var A4_SHORT = 595.28;
  var A4_LONG = 841.89;
  var MARGIN = 24;

  // Trang xoay ngang khi ảnh rộng hơn cao; ảnh lớn hết mức trong lề và căn giữa. Gốc tọa độ PDF ở góc dưới trái.
  function pdfPageLayout(imgW, imgH) {
    var landscape = imgW > imgH;
    var pageW = landscape ? A4_LONG : A4_SHORT;
    var pageH = landscape ? A4_SHORT : A4_LONG;
    var scale = Math.min((pageW - 2 * MARGIN) / imgW, (pageH - 2 * MARGIN) / imgH);
    var w = imgW * scale;
    var h = imgH * scale;
    return { pageW: pageW, pageH: pageH, x: (pageW - w) / 2, y: (pageH - h) / 2, w: w, h: h };
  }

  function n(v) {
    return String(Number(v.toFixed(2)));
  }

  // Chuỗi ASCII/latin1 sang byte (mỗi ký tự một byte).
  function bytes(str) {
    var out = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
    return out;
  }

  function buildPdf(pages) {
    if (!pages || !pages.length) throw new Error('PDF cần ít nhất một trang');

    var chunks = [];
    var length = 0;
    var offsets = [];
    function push(part) {
      var b = typeof part === 'string' ? bytes(part) : part;
      chunks.push(b);
      length += b.length;
    }
    function object(id, body) {
      offsets[id] = length;
      push(id + ' 0 obj\n');
      body.forEach(push);
      push('\nendobj\n');
    }

    push('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');

    var kids = pages.map(function (_, i) { return (3 + 3 * i) + ' 0 R'; });
    object(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
    object(2, ['<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + pages.length + ' >>']);

    pages.forEach(function (page, i) {
      var pageId = 3 + 3 * i;
      var contentId = pageId + 1;
      var imageId = pageId + 2;
      var l = pdfPageLayout(page.width, page.height);
      var draw = 'q ' + n(l.w) + ' 0 0 ' + n(l.h) + ' ' + n(l.x) + ' ' + n(l.y) + ' cm /Im0 Do Q';
      object(pageId, [
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + n(l.pageW) + ' ' + n(l.pageH) + ']' +
          ' /Resources << /XObject << /Im0 ' + imageId + ' 0 R >> >> /Contents ' + contentId + ' 0 R >>'
      ]);
      object(contentId, ['<< /Length ' + draw.length + ' >>\nstream\n' + draw + '\nendstream']);
      object(imageId, [
        '<< /Type /XObject /Subtype /Image /Width ' + page.width + ' /Height ' + page.height +
          ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + page.jpeg.length +
          ' >>\nstream\n',
        page.jpeg,
        '\nendstream'
      ]);
    });

    var size = 3 + 3 * pages.length;
    var xrefOffset = length;
    var xref = 'xref\n0 ' + size + '\n0000000000 65535 f \n';
    for (var id = 1; id < size; id++) {
      xref += String(offsets[id]).padStart(10, '0') + ' 00000 n \n';
    }
    push(xref + 'trailer\n<< /Size ' + size + ' /Root 1 0 R >>\nstartxref\n' + xrefOffset + '\n%%EOF\n');

    var out = new Uint8Array(length);
    var pos = 0;
    chunks.forEach(function (c) {
      out.set(c, pos);
      pos += c.length;
    });
    return out;
  }

  return { pdfPageLayout: pdfPageLayout, buildPdf: buildPdf };
});
