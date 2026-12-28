(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RenderSvg = factory();
})(this, function () {
  var LAYOUT = {
    margin: 60,
    phoneWidth: 360,
    gap: 90,
    headerHeight: 180, // từ đầu trang đến mép trên hàng điện thoại
    captionHeight: 110, // khoảng dưới điện thoại dành cho chú thích
    noteLineHeight: 36,
    notePadding: 24,
    phoneRadius: 18,
    frameStroke: 5, // độ dày khung highlight trên màn hình (đơn vị bố cục)
    badgeRadius: 16, // bán kính badge số ở góc khung highlight (đơn vị bố cục)
    dashCycle: 22 // độ dài một chu kỳ nét đứt chạy quanh khung highlight (đơn vị bố cục)
  };
  var FONT = "'SF Pro Text', system-ui, -apple-system, sans-serif";
  var FONT_DISPLAY = "'SF Pro Display', system-ui, -apple-system, sans-serif";
  var INK = '#1d1d1f';
  var INK_80 = '#333333';
  var INK_48 = '#7a7a7a';
  var HAIRLINE = '#e0e0e0';
  var PARCHMENT = '#f5f5f7';
  var ACCENT = '#0066cc'; // primary: bề mặt sáng
  var ACCENT_ON_DARK = '#2997ff'; // primary-on-dark: chỉ dùng đè lên ảnh nền tối

  function escapeXml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function num(n) {
    return String(Math.round(n * 10) / 10);
  }

  // Chiều rộng khung của cả hướng dẫn (điện thoại 360; ảnh máy tính ngang rộng hơn thì tự khai báo).
  function frameWidth(guide) {
    return guide.frameWidth || LAYOUT.phoneWidth;
  }

  // Mỗi bước có ảnh riêng nên chiều cao khung tính theo ảnh của bước đó.
  function frameHeight(guide, step) {
    var img = step.image;
    return Math.round((frameWidth(guide) * (img.height - img.cropTop)) / img.width);
  }

  // Chiều cao hàng = khung cao nhất; khung thấp hơn được căn giữa trong hàng.
  function rowHeight(guide) {
    return Math.max.apply(null, guide.steps.map(function (s) { return frameHeight(guide, s); }));
  }

  // Vị trí từng khung trong hệ tọa độ bố cục của SVG; app.js dùng nó để kiểm tra ảnh đã vẽ chưa.
  function frameRects(guide) {
    var fw = frameWidth(guide);
    var rowH = rowHeight(guide);
    return guide.steps.map(function (step, i) {
      var h = frameHeight(guide, step);
      return {
        x: LAYOUT.margin + i * (fw + LAYOUT.gap),
        y: LAYOUT.headerHeight + Math.round((rowH - h) / 2),
        width: fw,
        height: h
      };
    });
  }

  function noteBlockHeight(guide) {
    if (!guide.note || !guide.note.length) return 0;
    return 2 * LAYOUT.notePadding + guide.note.length * LAYOUT.noteLineHeight;
  }

  function guideSize(guide) {
    var n = guide.steps.length;
    var width = 2 * LAYOUT.margin + n * frameWidth(guide) + (n - 1) * LAYOUT.gap;
    var noteH = noteBlockHeight(guide);
    var height =
      LAYOUT.headerHeight + rowHeight(guide) + LAYOUT.captionHeight + (noteH ? noteH + 30 : 0) + LAYOUT.margin;
    return { width: width, height: height };
  }

  function phoneSvg(guide, step, images, rect) {
    var x = rect.x;
    var y = rect.y;
    var fw = rect.width;
    var h = rect.height;
    var img = step.image;
    var scale = fw / img.width;
    var hl = step.highlight;
    var accent = step.surface === 'dark' ? ACCENT_ON_DARK : ACCENT;
    var stroke = LAYOUT.frameStroke / scale;
    var badgeR = LAYOUT.badgeRadius / scale;
    // Nét đứt quanh khung: chọn số chu kỳ nguyên để vòng đứt khép kín đều, không bị lệch ở điểm bắt đầu.
    var r = Math.min(14 / scale, hl.w / 2, hl.h / 2);
    var perimeter = 2 * (hl.w + hl.h) - 8 * r + 2 * Math.PI * r;
    var cycle = perimeter / Math.max(4, Math.round(perimeter / (LAYOUT.dashCycle / scale)));
    var clipId = 'clip-' + guide.id + '-' + step.n;
    return (
      // Bóng nằm trên một hình chữ nhật riêng phía dưới, vì clip-path của ảnh sẽ cắt mất bóng.
      '<rect x="' + x + '" y="' + y + '" width="' + fw + '" height="' + h + '" rx="' +
      LAYOUT.phoneRadius + '" fill="#ffffff" filter="url(#product-shadow)"/>' +
      '<clipPath id="' + clipId + '"><rect x="' + x + '" y="' + y + '" width="' + fw +
      '" height="' + h + '" rx="' + LAYOUT.phoneRadius + '"/></clipPath>' +
      '<g clip-path="url(#' + clipId + ')">' +
      '<svg x="' + x + '" y="' + y + '" width="' + fw + '" height="' + h +
      '" viewBox="0 ' + img.cropTop + ' ' + img.width + ' ' + (img.height - img.cropTop) + '">' +
      '<image href="' + escapeXml(images[step.imageKey]) + '" x="0" y="0" width="' + img.width +
      '" height="' + img.height + '"/>' +
      '<rect class="hl" x="' + hl.x + '" y="' + hl.y + '" width="' + hl.w + '" height="' + hl.h +
      '" rx="' + num(r) + '" fill="' + accent + '" fill-opacity="0.12" stroke="' + accent +
      '" stroke-width="' + num(stroke) + '" style="--dash:' + (cycle * 0.6).toFixed(3) + 'px;--gap:' +
      (cycle * 0.4).toFixed(3) + 'px"/>' +
      '<circle cx="' + hl.x + '" cy="' + hl.y + '" r="' + num(badgeR) + '" fill="' + accent + '"/>' +
      '<text x="' + hl.x + '" y="' + num(hl.y + (badgeR * 0.4)) + '" text-anchor="middle" font-size="' +
      num(badgeR * 1.2) + '" font-weight="600" fill="#ffffff">' + step.n + '</text>' +
      '</svg></g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + fw + '" height="' + h + '" rx="' +
      LAYOUT.phoneRadius + '" fill="none" stroke="' + HAIRLINE + '" stroke-width="2"/>'
    );
  }

  function captionSvg(step, x, y) {
    return (
      '<circle cx="' + (x + 22) + '" cy="' + y + '" r="22" fill="' + ACCENT + '"/>' +
      '<text x="' + (x + 22) + '" y="' + (y + 9) + '" text-anchor="middle" font-size="26" font-weight="600" fill="#ffffff">' +
      step.n + '</text>' +
      '<text x="' + (x + 56) + '" y="' + (y + 10) + '" font-size="30" font-weight="400" letter-spacing="-0.66" fill="' + INK + '">' +
      escapeXml(step.caption.text) + ' <tspan font-weight="600" fill="' + ACCENT + '">' +
      escapeXml(step.caption.target) + '</tspan></text>'
    );
  }

  function arrowSvg(x1, x2, y) {
    return (
      '<g class="arrow" stroke="' + INK_48 + '" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '"/>' +
      '<polyline points="' + (x2 - 14) + ',' + (y - 12) + ' ' + x2 + ',' + y + ' ' + (x2 - 14) + ',' + (y + 12) + '"/>' +
      '</g>'
    );
  }

  function noteSvg(guide, y, width) {
    var h = noteBlockHeight(guide);
    var out =
      '<rect x="' + LAYOUT.margin + '" y="' + y + '" width="' + (width - 2 * LAYOUT.margin) + '" height="' + h +
      '" rx="18" fill="' + PARCHMENT + '"/>';
    guide.note.forEach(function (line, i) {
      out +=
        '<text class="note" x="' + (LAYOUT.margin + 28) + '" y="' +
        (y + LAYOUT.notePadding + (i + 1) * LAYOUT.noteLineHeight - 10) +
        '" font-size="24" font-weight="400" letter-spacing="-0.4" fill="' + INK_80 + '">' + escapeXml(line) + '</text>';
    });
    return out;
  }

  function buildGuideSvg(guide, images) {
    var size = guideSize(guide);
    var phonesTop = LAYOUT.headerHeight;
    var fw = frameWidth(guide);
    var rowH = rowHeight(guide);
    var rects = frameRects(guide);
    var captionY = phonesTop + rowH + 50;
    var body = '';

    // Một bóng đổ duy nhất của hệ thiết kế: rgba(0,0,0,0.22) 3px 5px 30px (blur 30 ≈ stdDeviation 15).
    body +=
      '<defs><filter id="product-shadow" x="-20%" y="-10%" width="140%" height="125%">' +
      '<feDropShadow dx="3" dy="5" stdDeviation="15" flood-color="#000000" flood-opacity="0.22"/>' +
      '</filter></defs>' +
      '<rect width="' + size.width + '" height="' + size.height + '" fill="#ffffff"/>' +
      '<text x="' + LAYOUT.margin + '" y="' + (LAYOUT.margin + 44) + '" font-family="' + FONT_DISPLAY +
      '" font-size="40" font-weight="600" letter-spacing="-0.4" fill="' + INK + '">' + escapeXml(guide.title) + '</text>' +
      '<text x="' + LAYOUT.margin + '" y="' + (LAYOUT.margin + 94) + '" font-size="28" font-weight="400" letter-spacing="0.2" fill="' +
      INK_80 + '">' + escapeXml(guide.subtitle) + '</text>';

    guide.steps.forEach(function (step, i) {
      var x = rects[i].x;
      body += phoneSvg(guide, step, images, rects[i]);
      body += captionSvg(step, x, captionY);
      if (i < guide.steps.length - 1) {
        var x1 = x + fw + 18;
        var x2 = x + fw + LAYOUT.gap - 18;
        body += arrowSvg(x1, x2, phonesTop + Math.round(rowH / 2));
      }
    });

    if (guide.note && guide.note.length) {
      body += noteSvg(guide, phonesTop + rowH + LAYOUT.captionHeight, size.width);
    }

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size.width + ' ' + size.height +
      '" width="' + size.width + '" height="' + size.height + '" font-family="' + FONT + '">' + body + '</svg>'
    );
  }

  return {
    LAYOUT: LAYOUT,
    guideSize: guideSize,
    frameRects: frameRects,
    buildGuideSvg: buildGuideSvg,
    escapeXml: escapeXml
  };
});
