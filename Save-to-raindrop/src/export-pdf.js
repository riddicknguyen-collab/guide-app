(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ExportPdf = factory();
})(this, function () {
  // Vẽ tuần tự từng hướng dẫn thành một trang PDF, theo đúng thứ tự ids.
  // renderPage(id) -> Promise<{ jpeg, width, height }>; onProgress(số trang đang vẽ, tổng số trang).
  // Một trang lỗi thì dừng ngay và trả về lỗi đó.
  function collectPages(ids, renderPage, onProgress) {
    if (!ids.length) return Promise.reject(new Error('Không có hướng dẫn nào để xuất'));
    var pages = [];
    return ids
      .reduce(function (chain, id, i) {
        return chain.then(function () {
          onProgress(i + 1, ids.length);
          return renderPage(id).then(function (p) { pages.push(p); });
        });
      }, Promise.resolve())
      .then(function () { return pages; });
  }

  return { collectPages: collectPages };
});
