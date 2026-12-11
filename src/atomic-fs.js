/**
 * src/atomic-fs.js
 * -----------------------------------------------------------------------------
 * أدوات الكتابة الذرّية (Atomic Write) والاسترجاع التلقائي من النسخة الاحتياطية (.bak):
 *  1. الكتابة في ملف مؤقت (.tmp) مع fsync لضمان نزول البيانات فعلياً على القرص.
 *  2. الاحتفاظ بنسخة احتياطية (.bak) من آخر ملف سليم قبل الاستبدال.
 *  3. استبدال الملف الأصلي بـ renameSync (عملية ذرّية على مستوى نظام التشغيل).
 *  4. عند تلف الملف الأصلي، يتم حفظ نسخة منه (.corrupt-*) واسترجاع (.bak) تلقائياً.
 */

const fs = require('fs');
const path = require('path');

let tmpSeq = 0;
const RETRYABLE_CODES = new Set(['EPERM', 'EACCES', 'EBUSY']);
const sleepBuffer = new Int32Array(new SharedArrayBuffer(4));

function syncSleepMs(ms) {
  try {
    Atomics.wait(sleepBuffer, 0, 0, ms);
  } catch (_err) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      // fallback busy wait if Atomics.wait is unavailable
    }
  }
}

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-` +
    `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

function safeUnlinkSync(targetPath) {
  try {
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
  } catch (_err) {}
}

/**
 * ينظف أي ملفات مؤقتة (.tmp) قديمة متبقية من انقطاع كهرباء سابق لنفس الملف
 * @param {string} filePath
 */
function cleanupStaleTmpFilesSync(filePath) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) return;
    const basePrefix = `${path.basename(filePath)}.`;
    for (const entry of fs.readdirSync(dir)) {
      if (entry.startsWith(basePrefix) && entry.endsWith('.tmp')) {
        safeUnlinkSync(path.join(dir, entry));
      }
    }
  } catch (_err) {}
}

/**
 * ينفذ fsync ثم يغلق الملف المؤقت لضمان كتابة كل البايتات على الهارد فعلياً
 * @param {string} tmpPath
 * @param {string} content
 */
function writeAndFlushTmpSync(tmpPath, content) {
  const fd = fs.openSync(tmpPath, 'w');
  try {
    const buf = Buffer.from(content, 'utf8');
    fs.writeSync(fd, buf, 0, buf.length, 0);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * يستبدل الملف الهدف بالملف المؤقت مع إعادة المحاولة لتفادي قفل Windows Defender المؤقت
 * @param {string} tmpPath
 * @param {string} targetPath
 */
function atomicReplaceSync(tmpPath, targetPath) {
  const maxAttempts = 5;
  let lastErr = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      fs.renameSync(tmpPath, targetPath);
      return;
    } catch (err) {
      lastErr = err;
      if (!err || !RETRYABLE_CODES.has(err.code) || attempt === maxAttempts) {
        break;
      }
      syncSleepMs(15 * attempt);
    }
  }

  // حل بديل أخير على ويندوز لو برنامج حماية قافل rename مؤقتاً
  if (lastErr && RETRYABLE_CODES.has(lastErr.code)) {
    fs.copyFileSync(tmpPath, targetPath);
    safeUnlinkSync(tmpPath);
    return;
  }

  throw lastErr;
}

function isValidJsonFileSync(filePath) {
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size === 0) return false;
    // لو الملف أقل من 10 ميجابايت، نتأكد إنه JSON سليم قبل ما ننسخه فوق الـ .bak
    if (stat.size <= 10 * 1024 * 1024) {
      const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
      JSON.parse(raw);
    }
    return true;
  } catch (_err) {
    return false;
  }
}

/**
 * يكتب نصاً إلى ملف بشكل ذرّي (Atomic) مع خيار تحديث النسخة الاحتياطية (.bak)
 * @param {string} filePath
 * @param {string} content
 * @param {{ backup?: boolean, isJson?: boolean }} [options]
 */
function writeAtomicSync(filePath, content, options = {}) {
  const { backup = false, isJson = false } = options;
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });

  tmpSeq = (tmpSeq + 1) % 1000000;
  const tmpPath = `${filePath}.${process.pid}.${tmpSeq}.tmp`;

  try {
    // 1. نكتب البيانات الجديدة كاملة في ملف مؤقت ونعمل fsync
    writeAndFlushTmpSync(tmpPath, content);

    // 2. نحدّث النسخة الاحتياطية (.bak) فقط لو الملف الأصلي موجود وسليم
    if (backup && fs.existsSync(filePath)) {
      const canBackup = isJson
        ? isValidJsonFileSync(filePath)
        : (() => {
            try {
              return fs.statSync(filePath).size > 0;
            } catch (_err) {
              return false;
            }
          })();

      if (canBackup) {
        const bakPath = `${filePath}.bak`;
        const bakTmpPath = `${bakPath}.${process.pid}.${tmpSeq}.tmp`;
        try {
          fs.copyFileSync(filePath, bakTmpPath);
          atomicReplaceSync(bakTmpPath, bakPath);
        } catch (_err) {
          safeUnlinkSync(bakTmpPath);
        }
      }
    }

    // 3. نستبدل الملف الأصلي بالملف المؤقت في خطوة واحدة ذرّية
    atomicReplaceSync(tmpPath, filePath);
  } finally {
    safeUnlinkSync(tmpPath);
  }
}

function preserveCorruptFileSync(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const stat = fs.statSync(filePath);
    if (stat.size === 0) return null;
    const corruptPath = `${filePath}.corrupt-${formatTimestamp()}`;
    fs.copyFileSync(filePath, corruptPath);
    return corruptPath;
  } catch (_err) {
    return null;
  }
}

function tryParseJsonFileSync(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

/**
 * يقرأ ملف JSON بأمان، ولو كان تالفاً يحتفظ بنسخة منه ويسترجع (.bak) تلقائياً
 * @param {string} filePath
 * @returns {{ status: 'ok' | 'recovered' | 'missing' | 'corrupt', data: any, corruptCopyPath?: string | null }}
 */
function readJsonWithBackupSync(filePath) {
  cleanupStaleTmpFilesSync(filePath);
  const bakPath = `${filePath}.bak`;
  cleanupStaleTmpFilesSync(bakPath);

  let primaryExisted = false;
  let corruptCopyPath = null;

  if (fs.existsSync(filePath)) {
    primaryExisted = true;
    try {
      const parsed = tryParseJsonFileSync(filePath);
      // لو أول مرة ومفيش .bak لسه، ننشئ نسخة احتياطية مبدئية فوراً
      if (!fs.existsSync(bakPath)) {
        try {
          fs.copyFileSync(filePath, bakPath);
        } catch (_err) {}
      }
      return { status: 'ok', data: parsed, corruptCopyPath: null };
    } catch (_err) {
      corruptCopyPath = preserveCorruptFileSync(filePath);
    }
  }

  if (fs.existsSync(bakPath)) {
    try {
      const recovered = tryParseJsonFileSync(bakPath);
      // نستعيد الملف الأساسي من النسخة الاحتياطية السليمة بشكل ذرّي
      try {
        writeAtomicSync(filePath, JSON.stringify(recovered, null, 2), {
          backup: false,
          isJson: true,
        });
      } catch (_err) {}
      return { status: 'recovered', data: recovered, corruptCopyPath };
    } catch (_err) {
      preserveCorruptFileSync(bakPath);
    }
  }

  return {
    status: primaryExisted ? 'corrupt' : 'missing',
    data: null,
    corruptCopyPath,
  };
}

/**
 * يكتب كائن JSON بشكل ذرّي مع الحفاظ على نسخة احتياطية (.bak)
 * @param {string} filePath
 * @param {any} data
 * @param {{ backup?: boolean }} [options]
 */
function writeJsonAtomicSync(filePath, data, options = {}) {
  const { backup = true } = options;
  const serialized = JSON.stringify(data, null, 2);
  writeAtomicSync(filePath, serialized, { backup, isJson: true });
}

module.exports = {
  writeAtomicSync,
  writeJsonAtomicSync,
  readJsonWithBackupSync,
  cleanupStaleTmpFilesSync,
};
