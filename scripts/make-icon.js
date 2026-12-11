/**
 * scripts/make-icon.js
 * -----------------------------------------------------------------------------
 * سكريبت Node.js خالص (من غير مكتبات خارجية) بيرسم نفس أيقونة الساعة الـ Pixel-Art
 * بمقاس 256×256 ويحفظها كملف Windows Icon صالح في build/icon.ico عشان الـ .exe.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ICON_GRID = [
  '....KKKKKKKK....',
  '...KRRRRRRRRK...',
  '..KRRRRRRRRRRK..',
  '.KRRRRRRRRRRRRK.',
  '.KCCCCCCCCCCCCK.',
  '.KCWWWWWWWWWWCK.',
  '.KCWWWWKKWWWWCK.',
  '.KCWWWWKKWWWWCK.',
  '.KCWWWWKKWWWWCK.',
  '.KCWWWWKKKKWWCK.',
  '.KCWWWWWWWWWWCK.',
  '.KCCCCCCCCCCCCK.',
  '.KCCCCCCCCCCCCK.',
  '..KCCCCCCCCCCK..',
  '...KCCCCCCCCK...',
  '....KKKKKKKK....',
];

const COLORS_RGBA = {
  '.': [0, 0, 0, 0],
  K: [17, 17, 17, 255],
  R: [224, 57, 62, 255],
  C: [246, 242, 234, 255],
  W: [255, 255, 255, 255],
};

// حساب CRC32 المطلوب لبناء أجزاء ملف الـ PNG
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) {
    c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function create256PngBuffer() {
  const srcSize = 16;
  const scale = 16;
  const size = srcSize * scale; // 256x256
  const stride = size * 4 + 1; // +1 لبايت الفلتر في بداية كل صف PNG
  const raw = Buffer.alloc(stride * size);

  for (let sy = 0; sy < srcSize; sy++) {
    const gridRow = ICON_GRID[sy];
    for (let dy = 0; dy < scale; dy++) {
      const y = sy * scale + dy;
      const rowOffset = y * stride;
      raw[rowOffset] = 0; // Filter type 0 (None)

      for (let sx = 0; sx < srcSize; sx++) {
        const [r, g, b, a] = COLORS_RGBA[gridRow[sx] || '.'] || COLORS_RGBA['.'];
        for (let dx = 0; dx < scale; dx++) {
          const x = sx * scale + dx;
          const px = rowOffset + 1 + x * 4;
          raw[px] = r;
          raw[px + 1] = g;
          raw[px + 2] = b;
          raw[px + 3] = a;
        }
      }
    }
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // Bit depth
  ihdr[9] = 6; // Color type: RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw);

  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function wrapPngInIco(pngBuffer) {
  // ترويسة ICO (6 بايت) + مدخل صورة واحد (16 بايت)
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type: 1 = ICO
  header.writeUInt16LE(1, 4); // Image count: 1

  const entry = Buffer.alloc(16);
  entry[0] = 0; // 0 تعني عرض 256px في صيغة ICO
  entry[1] = 0; // 0 تعني ارتفاع 256px
  entry[2] = 0; // Color palette count
  entry[3] = 0; // Reserved
  entry.writeUInt16LE(1, 4); // Color planes
  entry.writeUInt16LE(32, 6); // Bits per pixel
  entry.writeUInt32LE(pngBuffer.length, 8);
  entry.writeUInt32LE(22, 12); // Offset = 6 + 16

  return Buffer.concat([header, entry, pngBuffer]);
}

const outPath = path.join(__dirname, '..', 'build', 'icon.ico');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const png = create256PngBuffer();
const ico = wrapPngInIco(png);
fs.writeFileSync(outPath, ico);
console.log(`Generated ${outPath} (${ico.length} bytes)`);
