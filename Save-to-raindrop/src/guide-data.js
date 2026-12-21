(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GuideData = factory();
})(this, function () {
  var SAVE_CAPTIONS = [
    ['Bấm', 'Chia sẻ'],
    ['Bấm', 'More'],
    ['Bấm', 'Raindrop.io'],
    ['Bấm', 'Save']
  ];

  // boxes: tọa độ highlight [x, y, w, h] theo pixel của ảnh gốc, mỗi phần tử là một bước.
  // captions: [text, target] cho từng bước.
  // surface: giao diện nền ảnh của cả mục; overrides: { chỉ số bước: surface } cho bước có nền khác.
  // image: { width, height, cropTop } của ảnh gốc, dùng chung cho mọi bước, hoặc mảng theo từng bước.
  function steps(prefix, boxes, captions, surface, overrides, image) {
    return boxes.map(function (box, i) {
      return {
        n: i + 1,
        surface: (overrides && overrides[i]) || surface,
        image: Array.isArray(image) ? image[i] : image,
        imageKey: prefix + '-' + (i + 1),
        caption: { text: captions[i][0], target: captions[i][1] },
        highlight: { x: box[0], y: box[1], w: box[2], h: box[3] }
      };
    });
  }

  var GUIDES = {
    tiktok: {
      id: 'tiktok',
      surface: 'light', // giao diện ảnh chụp: quyết định màu nhấn của khung highlight
      tabLabel: 'TikTok',
      title: 'Lưu link TikTok vào Raindrop.io',
      subtitle: 'Làm trên iPhone · 4 bước',
      fileName: 'huong-dan-tiktok-raindrop.png',
      steps: steps('tiktok', [
        [1000, 1925, 170, 175],
        [960, 1888, 176, 230],
        [598, 1792, 238, 300],
        [913, 243, 232, 158]
      ], SAVE_CAPTIONS, 'light', { 0: 'dark' }, { width: 1179, height: 2556, cropTop: 130 }), // bước 1: nút Chia sẻ nằm trên video tối
      note: [
        'Raindrop sẽ lưu tiêu đề chung "TikTok - Make Your Day" và ô ảnh bìa để trống.',
        'Bạn có thể thêm ghi chú hoặc tag trước khi bấm Save.'
      ]
    },
    youtube: {
      id: 'youtube',
      surface: 'dark',
      tabLabel: 'YouTube',
      title: 'Lưu video YouTube vào Raindrop.io',
      subtitle: 'Làm trên iPhone · 4 bước',
      fileName: 'huong-dan-youtube-raindrop.png',
      steps: steps('youtube', [
        [506, 658, 78, 80],
        [583, 935, 100, 145],
        [376, 1122, 146, 182],
        [570, 150, 148, 104]
      ], SAVE_CAPTIONS, 'dark', null, { width: 738, height: 1600, cropTop: 100 })
    },
    raindrop: {
      id: 'raindrop',
      surface: 'light',
      tabLabel: 'Xem lại trên Raindrop iPhone/iPad',
      title: 'Xem lại video đã lưu trên Raindrop',
      subtitle: 'Làm trên iPhone/iPad · 2 bước',
      fileName: 'huong-dan-xem-lai-raindrop.png',
      steps: steps('raindrop', [
        [36, 316, 638, 86],
        [22, 222, 696, 302]
      ], [
        ['Bấm', 'All items'],
        ['Bấm vào', 'video vừa lưu']
      ], 'light', null, { width: 738, height: 1600, cropTop: 100 })
    },
    'raindrop-desktop': {
      id: 'raindrop-desktop',
      surface: 'light',
      frameWidth: 600, // ảnh chụp trình duyệt nằm ngang nên khung rộng hơn khung điện thoại
      tabLabel: 'Xem lại trên Raindrop Desktop',
      title: 'Xem lại video đã lưu trên Raindrop',
      subtitle: 'Làm trên máy tính · 2 bước',
      fileName: 'huong-dan-xem-lai-raindrop-desktop.png',
      steps: steps('raindrop-desktop', [
        [112, 73, 86, 30],
        [30, 164, 266, 36] // bắt đầu từ x=30 để badge số ở góc trái không bị mép ảnh cắt
      ], [
        ['Bấm', 'Raindrop'],
        ['Bấm', 'All bookmarks']
      ], 'light', null, [
        { width: 571, height: 316, cropTop: 0 },
        { width: 767, height: 572, cropTop: 0 }
      ])
    }
  };

  return { GUIDES: GUIDES };
});
