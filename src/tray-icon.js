/**
 * src/tray-icon.js
 * -----------------------------------------------------------------------------
 * يحمّل أيقونة تطبيق "سعي" (Sa3y) من ملفات الأصول المولّدة عبر scripts/make-icon.js.
 */

const fs = require('fs');
const path = require('path');

/**
 * ينشئ Electron NativeImage لأيقونة الـ System Tray
 * @param {Electron.NativeImage} nativeImage
 * @returns {Electron.NativeImage}
 */
function createTrayIcon(nativeImage) {
  const trayPath = path.join(__dirname, 'assets', 'tray-icon.png');
  if (fs.existsSync(trayPath)) {
    const img = nativeImage.createFromPath(trayPath);
    if (!img.isEmpty()) return img;
  }

  const fullPath = path.join(__dirname, 'assets', 'icon.png');
  if (fs.existsSync(fullPath)) {
    const img = nativeImage.createFromPath(fullPath);
    if (!img.isEmpty()) return img.resize({ width: 32, height: 32 });
  }

  return nativeImage.createEmpty();
}

module.exports = { createTrayIcon };
