/**
 * src/prayer-times.js
 * -----------------------------------------------------------------------------
 * يحسب مواعيد الصلوات الخمسة بدون إنترنت (Offline) باستخدام مكتبة adhan
 * والطريقة المصرية (CalculationMethod.Egyptian)، مع دعم تقديم/تأخير دقائق لكل صلاة.
 */

const { Coordinates, CalculationMethod, PrayerTimes, Madhab } = require('adhan');

const CITIES = [
  { id: 'tenth_of_ramadan', nameAr: 'العاشر من رمضان - الشرقية', lat: 30.2967, lng: 31.7425 },
  { id: 'zagazig', nameAr: 'الزقازيق - الشرقية', lat: 30.5877, lng: 31.502 },
  { id: 'cairo', nameAr: 'القاهرة', lat: 30.0444, lng: 31.2357 },
  { id: 'giza', nameAr: 'الجيزة', lat: 30.0131, lng: 31.2089 },
  { id: 'alexandria', nameAr: 'الإسكندرية', lat: 31.2001, lng: 29.9187 },
  { id: 'mansoura', nameAr: 'المنصورة - الدقهلية', lat: 31.0409, lng: 31.3785 },
  { id: 'tanta', nameAr: 'طنطا - الغربية', lat: 30.7865, lng: 31.0004 },
  { id: 'assiut', nameAr: 'أسيوط', lat: 27.1809, lng: 31.1837 },
  { id: 'suez', nameAr: 'السويس', lat: 29.9668, lng: 32.5498 },
  { id: 'ismailia', nameAr: 'الإسماعيلية', lat: 30.5965, lng: 32.2715 },
  { id: 'portsaid', nameAr: 'بورسعيد', lat: 31.2653, lng: 32.3019 },
  { id: 'minya', nameAr: 'المنيا', lat: 28.1099, lng: 30.7503 },
];

const PRAYER_META = [
  { key: 'fajr', nameAr: 'الفجر' },
  { key: 'dhuhr', nameAr: 'الظهر' },
  { key: 'asr', nameAr: 'العصر' },
  { key: 'maghrib', nameAr: 'المغرب' },
  { key: 'isha', nameAr: 'العشاء' },
];

function getCityById(cityId) {
  return CITIES.find((c) => c.id === cityId) || CITIES[0];
}

function getDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatTime12Ar(date) {
  const d = date instanceof Date ? date : new Date(date);
  let hours = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'م' : 'ص';
  hours = hours % 12 || 12;
  return `${hours}:${mins} ${suffix}`;
}

function formatDurationAr(ms) {
  const totalMins = Math.max(1, Math.ceil(ms / 60000));
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h === 0) return `${m} د`;
  if (m === 0) return `${h} س`;
  return `${h} س ${m} د`;
}

function buildDayPrayers(dateObj, city, offsets) {
  const coords = new Coordinates(city.lat, city.lng);
  const params = CalculationMethod.Egyptian();
  params.madhab = Madhab.Shafi;

  const pt = new PrayerTimes(coords, dateObj, params);
  const dateKey = getDateKey(dateObj);

  return PRAYER_META.map((meta) => {
    const baseTime = pt[meta.key];
    const offsetMins = Number((offsets && offsets[meta.key]) || 0);
    const adjustedMs = baseTime.getTime() + offsetMins * 60 * 1000;
    const adjustedDate = new Date(adjustedMs);

    return {
      key: meta.key,
      nameAr: meta.nameAr,
      timeMs: adjustedMs,
      timeText: formatTime12Ar(adjustedDate),
      offsetMins,
      dateKey,
    };
  });
}

/**
 * يحسب جدول صلوات اليوم الحالي ويحدد الصلاة الجاية تلقائياً بناءً على الوقت الحالي
 * @param {Date} nowDate
 * @param {{ cityId?: string, offsets?: Record<string, number> }} prayerSettings
 */
function getPrayerSchedule(nowDate = new Date(), prayerSettings = {}) {
  const now = nowDate instanceof Date ? nowDate : new Date(nowDate);
  const city = getCityById(prayerSettings.cityId);
  const offsets = prayerSettings.offsets || {};
  const dateKey = getDateKey(now);

  const todayList = buildDayPrayers(now, city, offsets);
  const nowMs = now.getTime();

  let next = todayList.find((p) => p.timeMs > nowMs);
  let isTomorrow = false;

  if (!next) {
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12, 0, 0);
    const tomorrowList = buildDayPrayers(tomorrow, city, offsets);
    next = tomorrowList[0]; // فجر الغد
    isTomorrow = true;
  }

  const remainingMs = Math.max(0, next.timeMs - nowMs);

  return {
    city,
    dateKey,
    todayList,
    nextPrayer: {
      ...next,
      remainingMs,
      remainingText: formatDurationAr(remainingMs),
      isTomorrow,
    },
  };
}

module.exports = {
  CITIES,
  PRAYER_META,
  getCityById,
  getPrayerSchedule,
  formatTime12Ar,
  formatDurationAr,
};
