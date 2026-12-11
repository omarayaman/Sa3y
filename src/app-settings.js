/**
 * src/app-settings.js
 * -----------------------------------------------------------------------------
 * يحفظ ويقرأ إعدادات التطبيق الإضافية (مواقيت الصلاة، تذكير الأذكار،
 * تعديل الدقائق لكل صلاة، وتكرار عداد الصلاة على النبي ﷺ) داخل app-settings.json.
 */

const path = require('path');
const { writeJsonAtomicSync, readJsonWithBackupSync } = require('./atomic-fs');

const PRAYER_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

const DEFAULT_APP_SETTINGS = {
  prayer: {
    enabled: true,
    adhkarEnabled: true,
    cityId: 'tenth_of_ramadan',
    remindBeforeMinutes: 10,
    followUpAfterMinutes: 20,
    offsets: {
      fajr: 0,
      dhuhr: 0,
      asr: 0,
      maghrib: 0,
      isha: 0,
    },
  },
  salawat: {
    enabled: true,
    everyMinutes: 30,
  },
};

function getAppSettingsPath(app) {
  return path.join(app.getPath('userData'), 'app-settings.json');
}

function clampInt(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function sanitizeSettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const rawPrayer = src.prayer && typeof src.prayer === 'object' ? src.prayer : {};
  const rawOffsets = rawPrayer.offsets && typeof rawPrayer.offsets === 'object' ? rawPrayer.offsets : {};
  const rawSalawat = src.salawat && typeof src.salawat === 'object' ? src.salawat : {};

  const offsets = {};
  for (const key of PRAYER_KEYS) {
    offsets[key] = clampInt(rawOffsets[key], -30, 30, 0);
  }

  return {
    prayer: {
      enabled: rawPrayer.enabled !== undefined ? Boolean(rawPrayer.enabled) : true,
      adhkarEnabled:
        rawPrayer.adhkarEnabled !== undefined ? Boolean(rawPrayer.adhkarEnabled) : true,
      cityId:
        typeof rawPrayer.cityId === 'string' && rawPrayer.cityId.trim()
          ? rawPrayer.cityId.trim()
          : DEFAULT_APP_SETTINGS.prayer.cityId,
      remindBeforeMinutes: clampInt(
        rawPrayer.remindBeforeMinutes,
        0,
        30,
        DEFAULT_APP_SETTINGS.prayer.remindBeforeMinutes
      ),
      followUpAfterMinutes: clampInt(
        rawPrayer.followUpAfterMinutes,
        0,
        90,
        DEFAULT_APP_SETTINGS.prayer.followUpAfterMinutes
      ),
      offsets,
    },
    salawat: {
      enabled: rawSalawat.enabled !== undefined ? Boolean(rawSalawat.enabled) : true,
      everyMinutes: clampInt(
        rawSalawat.everyMinutes,
        5,
        180,
        DEFAULT_APP_SETTINGS.salawat.everyMinutes
      ),
    },
  };
}

function loadAppSettings(filePath) {
  const readResult = readJsonWithBackupSync(filePath);
  if (readResult.status === 'ok' || readResult.status === 'recovered') {
    return sanitizeSettings(readResult.data);
  }
  return sanitizeSettings(DEFAULT_APP_SETTINGS);
}

function saveAppSettings(filePath, settings) {
  const clean = sanitizeSettings(settings);
  writeJsonAtomicSync(filePath, clean, { backup: true });
  return clean;
}

module.exports = {
  DEFAULT_APP_SETTINGS,
  PRAYER_KEYS,
  getAppSettingsPath,
  loadAppSettings,
  saveAppSettings,
};
