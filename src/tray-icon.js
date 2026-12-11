/**
 * src/tray-icon.js
 * -----------------------------------------------------------------------------
 * يرسم أيقونة Pixel-Art صغيرة (32x32) للـ System Tray بالكود مباشرة
 * بدون الحاجة لملف صورة خارجي.
 */

// خريطة 16×16 لتمثيل ساعة بيكسل كلاسيكية (تُضاعف لـ 32×32 لوضوح تام)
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

// ألوان الـ BGRA (مطلوبة لدالة nativeImage.createFromBitmap على ويندوز)
const COLORS_BGRA = {
  '.': [0, 0, 0, 0],         // شفاف
  K: [17, 17, 17, 255],      // #111111 حدود وعقارب
  R: [62, 57, 224, 255],     // #e0393e شريط علوي أحمر (BGRA)
  C: [234, 242, 246, 255],   // #f6f2ea كريمي دافئ
  W: [255, 255, 255, 255],   // #ffffff ميناء الساعة
};

/**
 * ينشئ Electron NativeImage لأيقونة الـ System Tray
 * @param {Electron.NativeImage} nativeImage
 * @returns {Electron.NativeImage}
 */
function createTrayIcon(nativeImage) {
  const srcSize = 16;
  const scale = 2;
  const size = srcSize * scale; // 32x32
  const buffer = Buffer.alloc(size * size * 4);

  for (let sy = 0; sy < srcSize; sy++) {
    const row = ICON_GRID[sy];
    for (let sx = 0; sx < srcSize; sx++) {
      const ch = row[sx] || '.';
      const [b, g, r, a] = COLORS_BGRA[ch] || COLORS_BGRA['.'];

      // رسم كل بيكسل بحجم 2×2
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const x = sx * scale + dx;
          const y = sy * scale + dy;
          const idx = (y * size + x) * 4;
          buffer[idx] = b;
          buffer[idx + 1] = g;
          buffer[idx + 2] = r;
          buffer[idx + 3] = a;
        }
      }
    }
  }

  return nativeImage.createFromBitmap(buffer, { width: size, height: size });
}

module.exports = { createTrayIcon };
