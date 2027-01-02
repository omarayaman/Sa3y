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
  ui: {
    theme: 'auto',
    animations: true,
    resetAnim: 'stomp',
    trayShape: 'hex',
    trayFinish: 'brass',
    characterGender: 'boy',
    buddyName: '',
    buddyEnergy: 'lively',
    buddyOutfit: 'casual',
    buddyColor: 'teal',
    tooltipLang: 'ar',
    alwaysOnTop: true,
    openAtLogin: true,
    widgetPos: null,
  },
};

const VALID_THEMES = ['auto', 'light', 'dark'];
const VALID_RESET_ANIMS = ['stomp', 'sweep'];
const VALID_TRAY_SHAPES = ['hex', 'oct'];
const VALID_TRAY_FINISHES = ['brass', 'emerald', 'desert', 'sinai', 'cream', 'night'];
const VALID_CHARACTER_GENDERS = ['boy', 'girl'];
const VALID_BUDDY_ENERGIES = ['lively', 'calm', 'still'];
const VALID_BUDDY_OUTFITS = ['casual', 'home', 'street'];
const VALID_BUDDY_COLORS = ['teal', 'navy', 'burgundy', 'olive', 'plum', 'charcoal'];
const VALID_TOOLTIP_LANGS = ['ar', 'en'];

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
  const rawUi = src.ui && typeof src.ui === 'object' ? src.ui : {};

  const offsets = {};
  for (const key of PRAYER_KEYS) {
    offsets[key] = clampInt(rawOffsets[key], -30, 30, 0);
  }

  const themeRaw = typeof rawUi.theme === 'string' ? rawUi.theme.trim() : '';
  const theme = VALID_THEMES.includes(themeRaw) ? themeRaw : DEFAULT_APP_SETTINGS.ui.theme;
  const resetAnimRaw = typeof rawUi.resetAnim === 'string' ? rawUi.resetAnim.trim() : '';
  const resetAnim = VALID_RESET_ANIMS.includes(resetAnimRaw)
    ? resetAnimRaw
    : DEFAULT_APP_SETTINGS.ui.resetAnim;
  const trayShapeRaw = typeof rawUi.trayShape === 'string' ? rawUi.trayShape.trim() : '';
  const trayShape = VALID_TRAY_SHAPES.includes(trayShapeRaw)
    ? trayShapeRaw
    : DEFAULT_APP_SETTINGS.ui.trayShape;
  const trayFinishRaw = typeof rawUi.trayFinish === 'string' ? rawUi.trayFinish.trim() : '';
  const trayFinish = VALID_TRAY_FINISHES.includes(trayFinishRaw)
    ? trayFinishRaw
    : DEFAULT_APP_SETTINGS.ui.trayFinish;
  const characterGenderRaw =
    typeof rawUi.characterGender === 'string' ? rawUi.characterGender.trim() : '';
  const characterGender = VALID_CHARACTER_GENDERS.includes(characterGenderRaw)
    ? characterGenderRaw
    : DEFAULT_APP_SETTINGS.ui.characterGender;
  const buddyName =
    typeof rawUi.buddyName === 'string'
      ? rawUi.buddyName.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 20)
      : '';
  const buddyEnergyRaw =
    typeof rawUi.buddyEnergy === 'string' ? rawUi.buddyEnergy.trim() : '';
  const buddyEnergy = VALID_BUDDY_ENERGIES.includes(buddyEnergyRaw)
    ? buddyEnergyRaw
    : DEFAULT_APP_SETTINGS.ui.buddyEnergy;
  const buddyOutfitRaw =
    typeof rawUi.buddyOutfit === 'string' ? rawUi.buddyOutfit.trim() : '';
  const buddyOutfit = VALID_BUDDY_OUTFITS.includes(buddyOutfitRaw)
    ? buddyOutfitRaw
    : DEFAULT_APP_SETTINGS.ui.buddyOutfit;
  const buddyColorRaw =
    typeof rawUi.buddyColor === 'string' ? rawUi.buddyColor.trim() : '';
  const buddyColor = VALID_BUDDY_COLORS.includes(buddyColorRaw)
    ? buddyColorRaw
    : DEFAULT_APP_SETTINGS.ui.buddyColor;
  const tooltipLangRaw =
    typeof rawUi.tooltipLang === 'string' ? rawUi.tooltipLang.trim() : '';
  const tooltipLang = VALID_TOOLTIP_LANGS.includes(tooltipLangRaw)
    ? tooltipLangRaw
    : DEFAULT_APP_SETTINGS.ui.tooltipLang;
  const alwaysOnTop = rawUi.alwaysOnTop !== undefined ? Boolean(rawUi.alwaysOnTop) : true;
  const openAtLogin = rawUi.openAtLogin !== undefined ? Boolean(rawUi.openAtLogin) : true;
  let widgetPos = null;
  if (
    rawUi.widgetPos &&
    typeof rawUi.widgetPos === 'object' &&
    Number.isFinite(Number(rawUi.widgetPos.x)) &&
    Number.isFinite(Number(rawUi.widgetPos.y))
  ) {
    const x = Math.round(Number(rawUi.widgetPos.x));
    const y = Math.round(Number(rawUi.widgetPos.y));
    if (Math.abs(x) <= 20000 && Math.abs(y) <= 20000) {
      widgetPos = { x, y };
    }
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
    ui: {
      theme,
      animations: rawUi.animations !== undefined ? Boolean(rawUi.animations) : true,
      resetAnim,
      trayShape,
      trayFinish,
      characterGender,
      buddyName,
      buddyEnergy,
      buddyOutfit,
      buddyColor,
      tooltipLang,
      alwaysOnTop,
      openAtLogin,
      widgetPos,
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
