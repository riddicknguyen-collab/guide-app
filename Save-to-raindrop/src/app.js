(function () {
  var GUIDES = GuideData.GUIDES;
  var state = { currentId: null };

  function showGuide(id) {
    var guide = GUIDES[id];
    if (!guide) return;
    state.currentId = id;
    GuideApp.currentId = id;
    var stage = document.getElementById('stage');
    stage.innerHTML = RenderSvg.buildGuideSvg(guide, window.IMAGES);
    var tabs = document.querySelectorAll('#tabs [role="tab"]');
    for (var i = 0; i < tabs.length; i++) {
      var selected = tabs[i].getAttribute('data-guide') === id;
      tabs[i].setAttribute('aria-selected', String(selected));
      // Viên tab cuộn ngang trên màn hẹp: đưa tab đang chọn vào tầm nhìn.
      if (selected && tabs[i].scrollIntoView) tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    setStatus('');
  }

  function setStatus(text) {
    document.getElementById('status').textContent = text;
  }

  function decodeImage(img) {
    return img.decode ? img.decode() : Promise.resolve();
  }

  // Giải mã sẵn các ảnh nhúng: WebKit có thể gọi onload của SVG trước khi ảnh bên trong giải mã xong.
  function predecode(images) {
    return Promise.all(
      Object.keys(images).map(function (key) {
        var im = new Image();
        im.src = images[key];
        return decodeImage(im);
      })
    );
  }

  // Nếu lòng mọi khung đều trắng (trừ viền 12 đơn vị) thì ảnh chụp màn hình chưa được vẽ.
  // Quét cả lòng khung, không chỉ điểm giữa: ảnh chụp trình duyệt có thể trắng ở giữa.
  function phonesLookBlank(ctx, guide, size, scale) {
    var inset = 12;
    var rects = RenderSvg.frameRects(guide);
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      var x = Math.round((r.x + inset) * scale);
      var y = Math.round((r.y + inset) * scale);
      var w = Math.round((r.width - 2 * inset) * scale);
      var h = Math.round((r.height - 2 * inset) * scale);
      var px = ctx.getImageData(x, y, w, h).data;
      for (var j = 0; j < px.length; j += 28) {
        if (px[j] < 250 || px[j + 1] < 250 || px[j + 2] < 250) return false;
      }
    }
    return true;
  }

  // Vẽ lại đúng SVG đang hiển thị lên canvas nền trắng.
  function renderCanvas(guide, images, targetWidth) {
    var svg = RenderSvg.buildGuideSvg(guide, images);
    var size = RenderSvg.guideSize(guide);
    var targetHeight = Math.round((targetWidth * size.height) / size.width);
    var svgUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    function cleanup() { URL.revokeObjectURL(svgUrl); }
    return predecode(images).then(function () {
      return new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () {
          decodeImage(img).then(function () {
            var canvas = document.createElement('canvas');
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            var ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, targetWidth, targetHeight);
            ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
            if (phonesLookBlank(ctx, guide, size, targetWidth / size.width)) {
              throw new Error('Ảnh chụp màn hình chưa được vẽ, hãy thử lại');
            }
            cleanup();
            resolve(canvas);
          }).catch(function (err) {
            cleanup();
            reject(err);
          });
        };
        img.onerror = function () {
          cleanup();
          reject(new Error('Không dựng được ảnh từ SVG'));
        };
        img.src = svgUrl;
      });
    });
  }

  function download(blob, fileName) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  var PDF_NAME = 'huong-dan-luu-link-raindrop.pdf';

  function jpegBytes(canvas) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (!blob) return reject(new Error('Không nén được ảnh JPEG'));
        blob.arrayBuffer().then(function (buf) { resolve(new Uint8Array(buf)); }, reject);
      }, 'image/jpeg', 0.92);
    });
  }

  // Vẽ lần lượt từng hướng dẫn theo thứ tự tab, mỗi hướng dẫn thành một trang PDF.
  function exportPdf() {
    var ids = Array.prototype.map.call(document.querySelectorAll('#tabs [role="tab"]'), function (t) {
      return t.getAttribute('data-guide');
    });
    function renderPage(id) {
      return renderCanvas(GUIDES[id], window.IMAGES, 2000).then(function (canvas) {
        return jpegBytes(canvas).then(function (jpeg) {
          return { jpeg: jpeg, width: canvas.width, height: canvas.height };
        });
      });
    }
    function onProgress(i, n) {
      setStatus('Đang tạo trang ' + i + '/' + n + '…');
    }
    return ExportPdf.collectPages(ids, renderPage, onProgress).then(function (pages) {
      return new Blob([PdfWriter.buildPdf(pages)], { type: 'application/pdf' });
    });
  }

  function onExport() {
    var btn = document.getElementById('export-btn');
    btn.disabled = true;
    exportPdf().then(
      function (blob) {
        download(blob, PDF_NAME);
        setStatus('Đã tải ' + PDF_NAME);
        btn.disabled = false;
      },
      function (err) {
        setStatus('Xuất PDF không thành công: ' + err.message);
        btn.disabled = false;
      }
    );
  }

  var GuideApp = (window.GuideApp = { showGuide: showGuide, exportPdf: exportPdf, currentId: null });

  document.getElementById('tabs').addEventListener('click', function (e) {
    var tab = e.target.closest('[role="tab"]');
    if (tab) showGuide(tab.getAttribute('data-guide'));
  });
  document.getElementById('export-btn').addEventListener('click', onExport);
  showGuide('tiktok');
})();
