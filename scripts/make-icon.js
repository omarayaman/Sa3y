/**
 * scripts/make-icon.js
 * -----------------------------------------------------------------------------
 * سكريبت توليد أيقونة تطبيق "سَعْي" (Sa3y) — الاختيار 2 (تحديث رحلة سَعْي):
 * سداسي نحاس ملكي + خلفية زمردية عميقة + 4 علامات اتجاه بوصلة + حرف "س" هندسي ذهبي.
 * يُشغّل عبر: npx electron scripts/make-icon.js
 *
 * يولّد:
 * - src/assets/icon.svg      (المصدر المتجهي)
 * - src/assets/icon.png      (256×256 للنوافذ والإشعارات)
 * - src/assets/tray-icon.png (32×32 لأيقونة System Tray)
 * - build/icon.ico           (ملف ICO متعدد المقاسات: 16/24/32/48/64 BMP + 128/256 PNG)
 */

const fs = require('fs');
const path = require('path');

if (!process.versions || !process.versions.electron) {
  console.error('Run this script with Electron: npx electron scripts/make-icon.js');
  process.exit(1);
}

const { app, BrowserWindow } = require('electron');

function buildFullDetailSvg() {
  const ticks = [];
  for (let i = 0; i < 24; i++) {
    if (i % 6 === 0) continue;
    const isLit = i <= 16;
    const color = isLit ? '#f2c95f' : '#245d57';
    const op = isLit ? '0.92' : '0.85';
    ticks.push(
      `<rect x="-1.1" y="-33.2" width="2.2" height="5.2" rx="1.1" transform="rotate(${(i * 360) / 24})" fill="${color}" opacity="${op}"/>`
    );
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="256" height="256">
  <defs>
    <linearGradient id="brass" x1="12%" y1="6%" x2="88%" y2="94%">
      <stop offset="0%" stop-color="#ffe294"/>
      <stop offset="48%" stop-color="#c8942c"/>
      <stop offset="100%" stop-color="#6f4910"/>
    </linearGradient>
    <radialGradient id="screen" cx="50%" cy="34%" r="72%">
      <stop offset="0%" stop-color="#165e57"/>
      <stop offset="56%" stop-color="#0c3633"/>
      <stop offset="100%" stop-color="#071b1a"/>
    </radialGradient>
    <linearGradient id="goldGlyph" gradientUnits="userSpaceOnUse" x1="40" y1="48" x2="88" y2="82">
      <stop offset="0%" stop-color="#fff5cf"/>
      <stop offset="50%" stop-color="#f2c95f"/>
      <stop offset="100%" stop-color="#c8942c"/>
    </linearGradient>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="2.1" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <polygon points="35.5,14.5 92.5,14.5 119.5,64 92.5,113.5 35.5,113.5 8.5,64" fill="#4a310a"/>
  <polygon points="37,17 91,17 116.5,64 91,111 37,111 11.5,64" fill="url(#brass)"/>
  <polygon points="41.5,25.5 86.5,25.5 107.2,64 86.5,102.5 41.5,102.5 20.8,64" fill="none" stroke="#ffe7a6" stroke-opacity="0.45" stroke-width="1"/>
  <polygon points="42.5,27 85.5,27 105.5,64 85.5,101 42.5,101 22.5,64" fill="url(#screen)" stroke="#06211f" stroke-width="1.6"/>
  <g transform="translate(64,64)">
    <circle r="31.5" fill="none" stroke="#f2c95f" stroke-opacity="0.18" stroke-width="0.9"/>
    ${ticks.join('\n    ')}
    <polygon points="0,-36.8 4.4,-27.2 -4.4,-27.2" fill="#e0614c" stroke="#ffe294" stroke-width="0.8"/>
    <polygon points="35.5,0 27.6,3.4 27.6,-3.4" fill="#f2c95f"/>
    <polygon points="0,35.5 3.4,27.6 -3.4,27.6" fill="#d4a640"/>
    <polygon points="-35.5,0 -27.6,3.4 -27.6,-3.4" fill="#f2c95f"/>
  </g>
  <g filter="url(#glow)" fill="none" stroke="url(#goldGlyph)" stroke-width="6.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M84,54 V62 C84,67 76,67 76,62 V56 C76,61 76,62 76,62 C76,67 68,67 68,62 V54 V62 C68,78 44,82 42,67 C41.5,63.5 42.5,59 44.5,56"/>
  </g>
</svg>`;
}

function buildSmallCrispSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="64" height="64">
  <defs>
    <linearGradient id="brass" x1="12%" y1="6%" x2="88%" y2="94%">
      <stop offset="0%" stop-color="#ffe294"/>
      <stop offset="48%" stop-color="#c8942c"/>
      <stop offset="100%" stop-color="#6f4910"/>
    </linearGradient>
    <radialGradient id="screen" cx="50%" cy="34%" r="72%">
      <stop offset="0%" stop-color="#165e57"/>
      <stop offset="56%" stop-color="#0c3633"/>
      <stop offset="100%" stop-color="#071b1a"/>
    </radialGradient>
    <linearGradient id="goldGlyph" gradientUnits="userSpaceOnUse" x1="40" y1="48" x2="88" y2="82">
      <stop offset="0%" stop-color="#fff5cf"/>
      <stop offset="50%" stop-color="#f2c95f"/>
      <stop offset="100%" stop-color="#c8942c"/>
    </linearGradient>
  </defs>
  <polygon points="35,12 93,12 121,64 93,116 35,116 7,64" fill="#4a310a"/>
  <polygon points="37,16 91,16 117,64 91,112 37,112 11,64" fill="url(#brass)"/>
  <polygon points="43,27 85,27 105,64 85,101 43,101 23,64" fill="url(#screen)"/>
  <polygon points="64,19 72,33 56,33" fill="#e0614c"/>
  <g fill="none" stroke="url(#goldGlyph)" stroke-width="6.0" stroke-linecap="round" stroke-linejoin="round">
    <path d="M89,54 V64 C89,70 79,70 79,64 V56 V64 C79,70 69,70 69,64 V54 V64 C69,83 41,87 39,69 C38.5,65 39.5,60.5 42,57"/>
  </g>
</svg>`;
}

function rgbaToBmpDib(rgba, width, height) {
  const headerSize = 40;
  const xorSize = width * height * 4;
  const andRowBytes = Math.ceil(width / 32) * 4;
  const andSize = andRowBytes * height;
  const buf = Buffer.alloc(headerSize + xorSize + andSize);

  // BITMAPINFOHEADER
  buf.writeUInt32LE(headerSize, 0);
  buf.writeInt32LE(width, 4);
  buf.writeInt32LE(height * 2, 8); // XOR + AND mask height
  buf.writeUInt16LE(1, 12); // planes
  buf.writeUInt16LE(32, 14); // bit count
  buf.writeUInt32LE(0, 16); // BI_RGB
  buf.writeUInt32LE(xorSize + andSize, 20);

  // XOR bitmap (bottom-up, BGRA)
  for (let y = 0; y < height; y++) {
    const srcY = height - 1 - y;
    for (let x = 0; x < width; x++) {
      const srcIdx = (srcY * width + x) * 4;
      const dstIdx = headerSize + (y * width + x) * 4;
      const r = rgba[srcIdx];
      const g = rgba[srcIdx + 1];
      const b = rgba[srcIdx + 2];
      const a = rgba[srcIdx + 3];
      buf[dstIdx] = b;
      buf[dstIdx + 1] = g;
      buf[dstIdx + 2] = r;
      buf[dstIdx + 3] = a;

      // AND mask bit (1 = transparent when alpha == 0)
      if (a === 0) {
        const byteIdx = headerSize + xorSize + y * andRowBytes + (x >> 3);
        const bitMask = 0x80 >> (x & 7);
        buf[byteIdx] |= bitMask;
      }
    }
  }

  return buf;
}

function buildMultiSizeIco(images) {
  const count = images.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // ICO
  header.writeUInt16LE(count, 4);

  const dir = Buffer.alloc(16 * count);
  let offset = 6 + 16 * count;
  const chunks = [header, dir];

  images.forEach((img, idx) => {
    const pos = idx * 16;
    dir[pos] = img.size >= 256 ? 0 : img.size;
    dir[pos + 1] = img.size >= 256 ? 0 : img.size;
    dir[pos + 2] = 0;
    dir[pos + 3] = 0;
    dir.writeUInt16LE(1, pos + 4);
    dir.writeUInt16LE(32, pos + 6);
    dir.writeUInt32LE(img.data.length, pos + 8);
    dir.writeUInt32LE(offset, pos + 12);
    chunks.push(img.data);
    offset += img.data.length;
  });

  return Buffer.concat(chunks);
}

async function rasterizeSvg(win, svg, size) {
  const b64 = Buffer.from(svg, 'utf8').toString('base64');
  const dataUrl = `data:image/svg+xml;base64,${b64}`;
  const result = await win.webContents.executeJavaScript(`
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = ${size};
        c.height = ${size};
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, ${size}, ${size});
        ctx.drawImage(img, 0, 0, ${size}, ${size});
        const pngDataUrl = c.toDataURL('image/png');
        const rgba = Array.from(ctx.getImageData(0, 0, ${size}, ${size}).data);
        resolve({ pngBase64: pngDataUrl.split(',')[1], rgba });
      };
      img.onerror = (err) => reject(new Error('SVG load failed'));
      img.src = ${JSON.stringify(dataUrl)};
    });
  `);
  return {
    png: Buffer.from(result.pngBase64, 'base64'),
    rgba: Buffer.from(result.rgba),
  };
}

app.whenReady().then(async () => {
  let win = null;
  try {
    const rootDir = path.join(__dirname, '..');
    const assetsDir = path.join(rootDir, 'src', 'assets');
    const buildDir = path.join(rootDir, 'build');
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.mkdirSync(buildDir, { recursive: true });

    const fullSvg = buildFullDetailSvg();
    const smallSvg = buildSmallCrispSvg();
    fs.writeFileSync(path.join(assetsDir, 'icon.svg'), fullSvg, 'utf8');

    win = new BrowserWindow({
      width: 300,
      height: 300,
      show: false,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
      },
    });
    await win.loadURL('about:blank');

    const sizes = [16, 24, 32, 48, 64, 128, 256];
    const icoImages = [];

    for (const size of sizes) {
      const svg = size < 48 ? smallSvg : fullSvg;
      const { png, rgba } = await rasterizeSvg(win, svg, size);

      if (size === 32) {
        fs.writeFileSync(path.join(assetsDir, 'tray-icon.png'), png);
      }
      if (size === 256) {
        fs.writeFileSync(path.join(assetsDir, 'icon.png'), png);
      }

      if (size <= 64) {
        icoImages.push({ size, data: rgbaToBmpDib(rgba, size, size) });
      } else {
        icoImages.push({ size, data: png });
      }
    }

    const icoBuf = buildMultiSizeIco(icoImages);
    const icoPath = path.join(buildDir, 'icon.ico');
    fs.writeFileSync(icoPath, icoBuf);

    console.log(`Generated icon.svg, icon.png (256x256), tray-icon.png (32x32), and ${icoPath} (${icoBuf.length} bytes, ${icoImages.length} sizes)`);
  } catch (err) {
    console.error('ICON_GEN_ERROR:', err);
    process.exitCode = 1;
  } finally {
    if (win && !win.isDestroyed()) win.destroy();
    app.quit();
  }
});
