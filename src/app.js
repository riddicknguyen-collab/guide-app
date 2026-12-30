(function () {
  var VIEW_KEY = 'guide-app-view';
  var data = JSON.parse(document.getElementById('catalog').textContent);
  var tree = document.getElementById('tree');
  var list = document.getElementById('guides');
  var viewButtons = document.querySelectorAll('.views button');

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.appendChild(document.createElementNS(ns, 'use')).setAttribute('href', '#' + name);
    return svg;
  }

  function guideItem(guide) {
    var link = el('a', 'item');
    link.href = guide.href;
    var thumbnail = Catalog.thumbnailPath(guide.href);
    if (thumbnail) {
      var image = el('img', 'thumbnail');
      image.alt = ''; // Tiêu đề ngay bên dưới đã mô tả hướng dẫn.
      image.width = 1200;
      image.height = 630;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', function () { image.hidden = true; });
      image.src = thumbnail;
      link.append(image);
    }
    link.append(
      el('h3', '', guide.title),
      el('p', '', guide.description),
      el('p', 'path', Catalog.folderPath(data, guide.folder).join(' › ')),
      el('span', 'go', 'Mở hướng dẫn →')
    );
    var li = el('li');
    li.append(link);
    return li;
  }

  // folderId null là mục "Tất cả".
  function select(button, folderId, name) {
    var current = tree.querySelector('[aria-current]');
    if (current) current.removeAttribute('aria-current');
    button.setAttribute('aria-current', 'true');

    var guides = Catalog.guidesIn(data, folderId);
    document.getElementById('folder-title').textContent = name;
    document.getElementById('guide-count').textContent = guides.length + ' hướng dẫn';
    document.getElementById('empty').hidden = guides.length > 0;
    list.replaceChildren.apply(list, guides.map(guideItem));
  }

  function folderButton(iconName, folderId, name) {
    var button = el('button', 'folder');
    button.type = 'button';
    button.append(icon(iconName), el('span', 'name', name), el('span', 'count', Catalog.guidesIn(data, folderId).length));
    button.addEventListener('click', function () { select(button, folderId, name); });
    return button;
  }

  function folderNode(folder) {
    var li = el('li');
    var row = el('div', 'row');
    var button = folderButton('i-folder', folder.id, folder.name);
    row.append(button);
    li.append(row);
    if (!folder.folders || !folder.folders.length) return li;

    var children = el('ul');
    children.append.apply(children, folder.folders.map(folderNode));
    li.append(children);

    var toggle = el('button', 'toggle');
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Thư mục con của ' + folder.name);
    toggle.setAttribute('aria-expanded', 'true');
    toggle.append(icon('i-chevron'));
    toggle.addEventListener('click', function () {
      children.hidden = !children.hidden;
      toggle.setAttribute('aria-expanded', String(!children.hidden));
      // Thu gọn thư mục đang chứa mục được chọn thì chuyển chọn sang chính nó, để luôn thấy mục đang chọn.
      if (children.hidden && children.querySelector('[aria-current]')) button.click();
    });
    row.prepend(toggle);
    return li;
  }

  function setView(view) {
    list.dataset.view = view;
    viewButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    });
  }

  // localStorage có thể bị trình duyệt chặn; khi đó chỉ mất phần nhớ dạng xem.
  function savedView() {
    try { return localStorage.getItem(VIEW_KEY); } catch (e) { return null; }
  }
  function saveView(view) {
    try { localStorage.setItem(VIEW_KEY, view); } catch (e) { /* không nhớ được thì thôi */ }
  }

  viewButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      setView(button.dataset.view);
      saveView(button.dataset.view);
    });
  });

  var all = folderButton('i-all', null, 'Tất cả');
  var allItem = el('li');
  var allRow = el('div', 'row');
  allRow.append(all);
  allItem.append(allRow);
  tree.append(allItem);
  tree.append.apply(tree, data.folders.map(folderNode));

  setView(savedView() === 'list' ? 'list' : 'card');
  select(all, null, 'Tất cả');
})();
