const fs = require('node:fs');
const path = require('node:path');

const BASE = 'https://guide.rainy.vn/';
// Đọc kích thước thật từ header JPEG (SOF), không cần dependency ngoài.
function jpegDimensions(data) {
  if (data.length < 4 || data.readUInt16BE(0) !== 0xffd8) return null;
  for (let pos = 2; pos + 3 < data.length;) {
    if (data[pos++] !== 0xff) return null;
    while (data[pos] === 0xff) pos++;
    const marker = data[pos++];
    if (marker === 0xd9 || marker === 0xda || pos + 2 > data.length) return null;
    const length = data.readUInt16BE(pos);
    if (length < 2 || pos + length > data.length) return null;
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
      if (length < 8) return null;
      return [data.readUInt16BE(pos + 5), data.readUInt16BE(pos + 3)];
    }
    pos += length;
  }
  return null;
}

// Chỉ đọc metadata tĩnh trong head, chấp nhận cả dấu nháy đơn và kép.
function metadata(html) {
  const head = /<head(?:\s[^>]*)?>([\s\S]*?)<\/head\s*>/i.exec(html)?.[1] || '';
  const tags = new Map();
  for (const match of head.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[\s\S]*?<\/script\s*>/gi, '').replace(/<style\b[\s\S]*?<\/style\s*>/gi, '').matchAll(/<meta\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)) {
    const attrs = Object.fromEntries([...match[0].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m => [m[1].toLowerCase(), m[2] ?? m[3]]));
    const name = (attrs.property || attrs.name || '').toLowerCase();
    if (name) tags.set(name, [...(tags.get(name) || []), attrs.content || '']);
  }
  return tags;
}

function validateSharePreview(rootDir, page, thumbnail, canonical) {
  const error = message => { throw new Error('Thumbnail chia sẻ (' + page + '): ' + message); };
  const imagePath = path.join(rootDir, thumbnail);
  if (!fs.existsSync(imagePath) || !fs.statSync(imagePath).isFile()) error('thiếu ảnh ' + thumbnail);
  const dims = jpegDimensions(fs.readFileSync(imagePath));
  if (!dims || dims[0] !== 1200 || dims[1] !== 630) error(thumbnail + ' phải là JPEG 1200 × 630 px');
  const imageUrl = new URL(thumbnail, BASE).href;
  const tags = metadata(fs.readFileSync(path.join(rootDir, page), 'utf8'));
  const required = {
    description: null,
    'og:type': 'website', 'og:locale': 'vi_VN', 'og:site_name': 'Rainy Guide',
    'og:title': null, 'og:description': null, 'og:url': canonical,
    'og:image': imageUrl, 'og:image:secure_url': imageUrl, 'og:image:type': 'image/jpeg',
    'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': null,
    'twitter:card': 'summary_large_image', 'twitter:title': null,
    'twitter:description': null, 'twitter:image': imageUrl, 'twitter:image:alt': null
  };
  for (const [name, expected] of Object.entries(required)) {
    const values = tags.get(name);
    if (!values || values.length !== 1 || !values[0].trim()) error('thiếu, trùng hoặc rỗng thẻ ' + name);
    if (expected !== null && values[0] !== expected) error(name + ' phải là ' + expected);
  }
}

module.exports = { BASE, validateSharePreview };
