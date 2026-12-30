/**
 * src/config-loader.js
 * -----------------------------------------------------------------------------
 * مسؤول عن قراءة وحفظ ملف الإعدادات البسيط (rewards.txt).
 * ميزته إن أي تعديل سواء من شاشة الإعدادات أو من Notepad بيتحفظ ويتقرأ مباشرة
 * من غير ما تعدّل في الكود.
 */

const fs = require('fs');
const path = require('path');
const { writeAtomicSync, cleanupStaleTmpFilesSync } = require('./atomic-fs');

const VALID_ICONS = ['tea', 'game', 'match', 'series', 'coffee', 'gift'];
const VALID_COLORS = ['red', 'green', 'blue', 'pink', 'purple'];

const FALLBACK_REWARD = {
  title: 'خد بريك شوية',
  sub: 'إنت كسبته بمجهودك',
  icon: 'gift',
  color: 'purple',
};

/**
 * يحدد مسار ملف rewards.txt سواء أثناء التطوير أو بعد التغليف كـ .exe
 * @param {Electron.App} app
 * @returns {string}
 */
function getConfigPath(app) {
  if (!app || !app.isPackaged) {
    return path.join(__dirname, '..', 'rewards.txt');
  }

  const userDataPath = path.join(app.getPath('userData'), 'rewards.txt');

  // لو النسخة Portable حقيقية نحاول استخدام الملف بجانب الـ .exe أولاً
  if (process.env.PORTABLE_EXECUTABLE_DIR) {
    const portablePath = path.join(process.env.PORTABLE_EXECUTABLE_DIR, 'rewards.txt');
    try {
      if (!fs.existsSync(portablePath)) {
        const bundledPath = path.join(process.resourcesPath, 'rewards.txt');
        if (fs.existsSync(bundledPath)) {
          fs.copyFileSync(bundledPath, portablePath);
        }
      }
      fs.accessSync(path.dirname(portablePath), fs.constants.W_OK);
      return portablePath;
    } catch (_err) {
      // فولباك آمن لـ userData لو الفولدر للقراءة فقط
    }
  }

  // النسخة المثبّتة (NSIS): نحفظ rewards.txt بأمان داخل userData
  if (!fs.existsSync(userDataPath)) {
    try {
      fs.mkdirSync(path.dirname(userDataPath), { recursive: true });
      const legacyExePath = path.join(path.dirname(app.getPath('exe')), 'rewards.txt');
      const bundledPath = process.resourcesPath
        ? path.join(process.resourcesPath, 'rewards.txt')
        : null;
      if (fs.existsSync(legacyExePath)) {
        fs.copyFileSync(legacyExePath, userDataPath);
      } else if (bundledPath && fs.existsSync(bundledPath)) {
        fs.copyFileSync(bundledPath, userDataPath);
      }
    } catch (_err) {
      const bundledPath = process.resourcesPath
        ? path.join(process.resourcesPath, 'rewards.txt')
        : null;
      if (bundledPath && fs.existsSync(bundledPath)) return bundledPath;
    }
  }

  return userDataPath;
}

/**
 * يقرأ نص ملف rewards.txt ويستخرج الدقائق وقائمة المكافآت
 * @param {string} filePath
 * @returns {{ standMinutes: number, rewardMinutes: number, rewards: Array<{title: string, sub: string, icon: string, color: string}> }}
 */
function loadConfig(filePath) {
  let standMinutes = 30;
  let rewardMinutes = 60;
  let breakMinutes = 15;
  const rewards = [];

  cleanupStaleTmpFilesSync(filePath);
  let raw = '';
  try {
    raw = fs.readFileSync(filePath, 'utf8');
    if (!raw.trim() && fs.existsSync(`${filePath}.bak`)) {
      raw = fs.readFileSync(`${filePath}.bak`, 'utf8');
    }
  } catch (_err) {
    try {
      raw = fs.readFileSync(`${filePath}.bak`, 'utf8');
    } catch (_bakErr) {
      return {
        standMinutes,
        rewardMinutes,
        breakMinutes,
        rewards: [{ ...FALLBACK_REWARD }],
      };
    }
  }

  // إزالة علامة الـ BOM (لو المستخدم حفظ الملف من Notepad في ويندوز)
  const cleanText = raw.replace(/^\uFEFF/, '');
  const lines = cleanText.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    // التحقق من سطور الإعدادات الرقمية مثل: stand_minutes = 30
    const settingMatch = line.match(/^(stand_minutes|reward_minutes|break_minutes)\s*=\s*(.+)$/i);
    if (settingMatch) {
      const key = settingMatch[1].toLowerCase();
      const value = Number(settingMatch[2].trim());
      if (Number.isFinite(value) && value > 0) {
        if (key === 'stand_minutes') standMinutes = value;
        if (key === 'reward_minutes') rewardMinutes = value;
        if (key === 'break_minutes') breakMinutes = Math.max(1, Math.min(120, Math.round(value)));
      }
      continue;
    }

    // قراءة سطر المكافأة: العنوان | الوصف | الأيقونة | اللون
    const parts = line.split('|').map((part) => part.trim());
    const title = parts[0] || '';
    if (!title) {
      continue;
    }

    const sub = parts[1] || '';
    const iconRaw = (parts[2] || '').toLowerCase();
    const colorRaw = (parts[3] || '').toLowerCase();

    const icon = VALID_ICONS.includes(iconRaw) ? iconRaw : 'gift';
    const color = VALID_COLORS.includes(colorRaw) ? colorRaw : 'purple';

    rewards.push({ title, sub, icon, color });
  }

  if (rewards.length === 0) {
    rewards.push({ ...FALLBACK_REWARD });
  }

  return { standMinutes, rewardMinutes, breakMinutes, rewards };
}

/**
 * ينظف أي علامة | داخل النصوص عشان ما تبوّظش تنسيق السطر في rewards.txt
 * @param {string} value
 * @returns {string}
 */
function sanitizeField(value) {
  return String(value || '')
    .replace(/\|/g, '-')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

/**
 * يحفظ الإعدادات والمكافآت في ملف rewards.txt بصيغة منظمة وواضحة
 * @param {string} filePath
 * @param {{ standMinutes: number, rewardMinutes: number, rewards: Array<{title: string, sub?: string, icon?: string, color?: string}> }} config
 */
function saveConfig(filePath, config) {
  const standNum = Number(config && config.standMinutes);
  const rewardNum = Number(config && config.rewardMinutes);
  const breakNum = Number(config && config.breakMinutes);

  const standMinutes = Number.isFinite(standNum) && standNum > 0 ? Math.round(standNum) : 30;
  const rewardMinutes = Number.isFinite(rewardNum) && rewardNum > 0 ? Math.round(rewardNum) : 60;
  const breakMinutes =
    Number.isFinite(breakNum) && breakNum > 0 ? Math.max(1, Math.min(120, Math.round(breakNum))) : 15;

  const rawRewards = Array.isArray(config && config.rewards) ? config.rewards : [];
  const cleanRewards = rawRewards
    .map((item) => {
      const title = sanitizeField(item && item.title);
      if (!title) return null;
      const sub = sanitizeField(item && item.sub);
      const iconRaw = String((item && item.icon) || '').toLowerCase();
      const colorRaw = String((item && item.color) || '').toLowerCase();
      return {
        title,
        sub,
        icon: VALID_ICONS.includes(iconRaw) ? iconRaw : 'gift',
        color: VALID_COLORS.includes(colorRaw) ? colorRaw : 'purple',
      };
    })
    .filter(Boolean);

  if (cleanRewards.length === 0) {
    cleanRewards.push({ ...FALLBACK_REWARD });
  }

  const lines = [
    '# ==============================================================================',
    '# ملف إعدادات تايمر المكافآت (rewards.txt)',
    '# تقدر تعدّل الملف ده من شاشة الإعدادات جوا التطبيق أو مباشرة بالـ Notepad.',
    '# ==============================================================================',
    '',
    '# كل كام دقيقة يفكّرك تقوم اتمطّع',
    `stand_minutes = ${standMinutes}`,
    '',
    '# كل كام دقيقة تظهرلك نافذة المكافأة',
    `reward_minutes = ${rewardMinutes}`,
    '',
    '# مدة الاستراحة / المكافأة الافتراضية (دقيقة)',
    `break_minutes = ${breakMinutes}`,
    '',
    '# ------------------------------------------------------------------------------',
    '# قايمة المكافآت: العنوان | وصف قصير | الأيقونة | اللون',
    '# الأيقونات: tea / game / match / series / coffee / gift',
    '# الألوان:    red / green / blue / pink / purple',
    '# ------------------------------------------------------------------------------',
    '',
    ...cleanRewards.map((r) => `${r.title} | ${r.sub} | ${r.icon} | ${r.color}`),
    '',
  ];

  writeAtomicSync(filePath, lines.join('\n'), { backup: true });
}

module.exports = {
  getConfigPath,
  loadConfig,
  saveConfig,
  VALID_ICONS,
  VALID_COLORS,
};
