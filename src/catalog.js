(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Catalog = factory();
})(this, function () {
  // Duyệt cây theo thứ tự hiển thị; path là các thư mục từ gốc tới folder (gồm cả folder).
  function walk(folders, visit, parents) {
    (folders || []).forEach(function (folder) {
      var path = (parents || []).concat(folder);
      visit(folder, path);
      walk(folder.folders, visit, path);
    });
  }

  function folderPath(data, folderId) {
    var names = [];
    walk(data.folders, function (folder, path) {
      if (folder.id === folderId) names = path.map(function (f) { return f.name; });
    });
    return names;
  }

  // folderId null là mục "Tất cả"; thư mục cha gồm cả hướng dẫn trong thư mục con.
  function guidesIn(data, folderId) {
    if (folderId === null) return data.guides;
    var ids = new Set();
    walk(data.folders, function (folder, path) {
      if (path.some(function (f) { return f.id === folderId; })) ids.add(folder.id);
    });
    return data.guides.filter(function (guide) { return ids.has(guide.folder); });
  }

  // Hướng dẫn nội bộ dùng thumbnail riêng cùng thư mục; không đoán ảnh cho link ngoài.
  function thumbnailPath(href) {
    var file = href.replace(/[?#].*$/, '');
    return /^guides\/[^/]+\/index\.html$/.test(file) ? file.replace(/index\.html$/, 'og-image.jpg') : null;
  }

  function isMissing(value) {
    return typeof value !== 'string' || value.trim() === '';
  }

  // Trả về danh sách lỗi (rỗng nếu hợp lệ) để người sửa JSON thấy hết lỗi trong một lần build.
  function validate(data) {
    var errors = [];
    ['folders', 'guides'].forEach(function (key) {
      if (!Array.isArray(data[key])) errors.push('Thiếu danh sách "' + key + '".');
    });
    if (errors.length) return errors;

    var ids = new Set();
    walk(data.folders, function (folder) {
      var label = 'Thư mục "' + (folder.name || folder.id) + '": ';
      if (isMissing(folder.id)) errors.push(label + 'thiếu "id".');
      else if (ids.has(folder.id)) errors.push(label + 'trùng id "' + folder.id + '".');
      if (isMissing(folder.name)) errors.push(label + 'thiếu "name".');
      ids.add(folder.id);
    });

    data.guides.forEach(function (guide, i) {
      var label = isMissing(guide.title) ? 'Hướng dẫn thứ ' + (i + 1) + ': ' : 'Hướng dẫn "' + guide.title + '": ';
      ['title', 'description', 'href', 'folder'].forEach(function (key) {
        if (isMissing(guide[key])) errors.push(label + 'thiếu "' + key + '".');
      });
      if (!isMissing(guide.folder) && !ids.has(guide.folder)) {
        errors.push(label + 'thư mục "' + guide.folder + '" không tồn tại.');
      }
    });
    return errors;
  }

  return { validate: validate, guidesIn: guidesIn, folderPath: folderPath, thumbnailPath: thumbnailPath };
});
