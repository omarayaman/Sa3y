/**
 * src/journey-store.js
 * -----------------------------------------------------------------------------
 * محرك «رحلة سَعْي» (journey.json):
 *  - 8 محطات على خريطة الرحلة (من الإسكندرية إلى قمة السعي)
 *  - 5 رتب مستكشف + 5 أختام ذهبية نادرة
 *  - عملات سَعْي ومتجر الإنجاز (تجميد السلسلة، خامة فيروز سيناء، ألقاب الرحلة)
 *  - الملابس والألوان الحالية للشخصية تظل مجانية 100% للجميع
 */

const path = require('path');
const { writeJsonAtomicSync, readJsonWithBackupSync } = require('./atomic-fs');

const KM_PER_FOCUS_MIN = 0.5;
const MAX_FREEZES = 5;

const STATIONS = [
  { id: 'alex', nameAr: 'الإسكندرية', icon: '⚓', km: 60, note: 'بداية الرحلة على البحر', x: 8, y: 74 },
  { id: 'sinai', nameAr: 'سيناء', icon: '🏜️', km: 180, note: 'ثبات وسط الجبال', x: 21, y: 42 },
  { id: 'aswan', nameAr: 'أسوان', icon: '⛵', km: 360, note: 'هدوء النيل والتركيز', x: 34, y: 70 },
  { id: 'makkah', nameAr: 'مكة المكرمة', icon: '🕋', km: 720, note: 'بركة الوقت والنية', x: 48, y: 36 },
  { id: 'madinah', nameAr: 'المدينة المنورة', icon: '🕌', km: 1200, note: 'سكينة واستمرارية', x: 61, y: 66 },
  { id: 'quds', nameAr: 'القدس', icon: '🌙', km: 1800, note: 'عزيمة لا تلين', x: 74, y: 34 },
  { id: 'cordoba', nameAr: 'قرطبة', icon: '📚', km: 2700, note: 'منارة علم وإتقان', x: 85, y: 64 },
  { id: 'summit', nameAr: 'قمة السَّعْي', icon: '🏔️', km: 4200, note: 'أسطورة التركيز والانضباط', x: 94, y: 26 },
];

const RANKS = [
  { id: 'new', titleAr: 'مسافر جديد', icon: '🌱', minMins: 0 },
  { id: 'explorer', titleAr: 'مستكشف', icon: '🧭', minMins: 300 },
  { id: 'nomad', titleAr: 'رحّالة مثابر', icon: '⛺', minMins: 1200 },
  { id: 'captain', titleAr: 'قائد القمة', icon: '🏔️', minMins: 3000 },
  { id: 'legend', titleAr: 'أسطورة السَّعْي', icon: '🌟', minMins: 7200 },
];

const RARE_STAMPS = [
  { id: 'dawn_3', nameAr: 'فارس الفجر', icon: '🌅', desc: 'علّمت على الفجر 3 أيام' },
  { id: 'prayers_5', nameAr: 'يوم مبارك', icon: '🕌', desc: 'كمّلت الصلوات الخمس في يوم واحد' },
  { id: 'tasks_100', nameAr: 'منجز المئة', icon: '💯', desc: 'أنجزت 100 مهمة تركيز' },
  { id: 'streak_7', nameAr: 'بطل الأسبوع', icon: '🔥', desc: 'سلسلة التزام 7 أيام متواصلة' },
  { id: 'sprint_3h', nameAr: 'ماراثون التركيز', icon: '⚡', desc: 'ركزت 3 ساعات أو أكتر في يوم واحد' },
];

const SHOP_ITEMS = [
  {
    id: 'freeze',
    kind: 'consumable',
    nameAr: 'تذكرة حماية السلسلة',
    icon: '🛡️',
    cost: 120,
    desc: 'تحمي أيامك لو فاتك يوم ظروف (حد أقصى 5)',
    maxOwned: MAX_FREEZES,
  },
  {
    id: 'finish_sinai',
    kind: 'finish',
    finishKey: 'sinai',
    nameAr: 'خامة بوصلة «شفق سيناء»',
    icon: '🎨',
    cost: 200,
    desc: 'تفتح فوراً على البوصلة السداسية!',
  },
  {
    id: 'title_dawn',
    kind: 'title',
    titleText: 'رحّالة الفجر',
    nameAr: 'لقب «رحّالة الفجر»',
    icon: '🌅',
    cost: 150,
    desc: 'يظهر جنب اسمك في جواز السفر وبطاقة المشاركة',
  },
  {
    id: 'title_sprint',
    kind: 'title',
    titleText: 'قناص المهام',
    nameAr: 'لقب «قناص المهام»',
    icon: '🎯',
    cost: 150,
    desc: 'لقب ذهبي لأهل الإنجاز السريع',
  },
  {
    id: 'title_himma',
    kind: 'title',
    titleText: 'صاحب الهمّة',
    nameAr: 'لقب «صاحب الهمّة»',
    icon: '🦅',
    cost: 150,
    desc: 'لقب ذهبي للمستمرين على الطريق',
  },
];

const REWARD_COINS = {
  focusMinute: 2,
  taskDone: 25,
  prayerDone: 15,
  adhkarDone: 20,
};

function getJourneyPath(app) {
  return path.join(app.getPath('userData'), 'journey.json');
}

function createDefaultJourney() {
  return {
    version: 1,
    hydratedFromJournal: false,
    coins: 0,
    lifetimeCoinsEarned: 0,
    focusMinsBonus: 0,
    totalFocusMinutes: 0,
    totalTasksDone: 0,
    totalPrayersDone: 0,
    totalAdhkarDone: 0,
    freezes: 0,
    unlockedFinishes: [],
    unlockedTitles: [],
    equippedTitle: '',
    rareStamps: {}, // id -> { unlockedAt: 'YYYY-MM-DD' }
    stationStamps: {}, // stationId -> { unlockedAt: 'YYYY-MM-DD' }
    awardedEvents: {}, // dateKey -> { prayers: [], tasks: [], adhkar: [] }
    recentRewards: [], // last 8 entries
  };
}

function sanitizeJourney(raw) {
  const base = createDefaultJourney();
  const src = raw && typeof raw === 'object' ? raw : {};

  base.hydratedFromJournal = Boolean(src.hydratedFromJournal);
  base.coins = Math.max(0, Math.round(Number(src.coins) || 0));
  base.lifetimeCoinsEarned = Math.max(0, Math.round(Number(src.lifetimeCoinsEarned) || 0));
  base.focusMinsBonus = Math.max(0, Math.round(Number(src.focusMinsBonus) || 0));
  base.totalFocusMinutes = Math.max(0, Math.round(Number(src.totalFocusMinutes) || 0));
  base.totalTasksDone = Math.max(0, Math.round(Number(src.totalTasksDone) || 0));
  base.totalPrayersDone = Math.max(0, Math.round(Number(src.totalPrayersDone) || 0));
  base.totalAdhkarDone = Math.max(0, Math.round(Number(src.totalAdhkarDone) || 0));
  base.freezes = Math.max(0, Math.min(MAX_FREEZES, Math.round(Number(src.freezes) || 0)));

  base.unlockedFinishes = Array.isArray(src.unlockedFinishes)
    ? [...new Set(src.unlockedFinishes.filter((v) => typeof v === 'string' && v.trim()))]
    : [];
  base.unlockedTitles = Array.isArray(src.unlockedTitles)
    ? [...new Set(src.unlockedTitles.filter((v) => typeof v === 'string' && v.trim()))]
    : [];
  base.equippedTitle =
    typeof src.equippedTitle === 'string' && base.unlockedTitles.includes(src.equippedTitle)
      ? src.equippedTitle
      : '';

  if (src.rareStamps && typeof src.rareStamps === 'object') {
    for (const def of RARE_STAMPS) {
      const entry = src.rareStamps[def.id];
      if (entry && typeof entry === 'object' && typeof entry.unlockedAt === 'string') {
        base.rareStamps[def.id] = { unlockedAt: entry.unlockedAt };
      }
    }
  }

  if (src.stationStamps && typeof src.stationStamps === 'object') {
    for (const st of STATIONS) {
      const entry = src.stationStamps[st.id];
      if (entry && typeof entry === 'object' && typeof entry.unlockedAt === 'string') {
        base.stationStamps[st.id] = { unlockedAt: entry.unlockedAt };
      }
    }
  }

  if (src.awardedEvents && typeof src.awardedEvents === 'object') {
    const keys = Object.keys(src.awardedEvents).sort().slice(-120);
    for (const dk of keys) {
      const ev = src.awardedEvents[dk];
      if (!ev || typeof ev !== 'object') continue;
      base.awardedEvents[dk] = {
        prayers: Array.isArray(ev.prayers) ? [...new Set(ev.prayers.filter((x) => typeof x === 'string'))] : [],
        tasks: Array.isArray(ev.tasks) ? [...new Set(ev.tasks.filter((x) => typeof x === 'string'))] : [],
        adhkar: Array.isArray(ev.adhkar) ? [...new Set(ev.adhkar.filter((x) => typeof x === 'string'))] : [],
      };
    }
  }

  if (Array.isArray(src.recentRewards)) {
    base.recentRewards = src.recentRewards
      .filter((r) => r && typeof r.label === 'string')
      .slice(0, 8)
      .map((r) => ({
        label: r.label.slice(0, 60),
        coins: Math.round(Number(r.coins) || 0),
        at: typeof r.at === 'string' ? r.at : '',
      }));
  }

  return base;
}

function loadJourney(filePath) {
  const res = readJsonWithBackupSync(filePath);
  if (res.status === 'ok' || res.status === 'recovered') {
    return sanitizeJourney(res.data);
  }
  return createDefaultJourney();
}

function saveJourney(filePath, journey) {
  const clean = sanitizeJourney(journey);
  writeJsonAtomicSync(filePath, clean, { backup: true });
  return clean;
}

function getDateEventBucket(journey, dateKey) {
  if (!journey.awardedEvents || typeof journey.awardedEvents !== 'object') {
    journey.awardedEvents = {};
  }
  if (!journey.awardedEvents[dateKey]) {
    journey.awardedEvents[dateKey] = { prayers: [], tasks: [], adhkar: [] };
  }
  return journey.awardedEvents[dateKey];
}

function pushRewardLog(journey, label, coins, dateKey) {
  if (!Array.isArray(journey.recentRewards)) journey.recentRewards = [];
  journey.recentRewards.unshift({ label: String(label).slice(0, 60), coins, at: dateKey || '' });
  journey.recentRewards = journey.recentRewards.slice(0, 8);
}

function grantCoins(journey, amount, label, dateKey) {
  const n = Math.max(0, Math.round(Number(amount) || 0));
  if (n <= 0) return 0;
  journey.coins += n;
  journey.lifetimeCoinsEarned += n;
  if (label) pushRewardLog(journey, label, n, dateKey);
  return n;
}

function computeDistanceKm(totalFocusMinutes) {
  return Math.max(0, Math.round(Number(totalFocusMinutes) || 0) * KM_PER_FOCUS_MIN);
}

function getRankInfo(totalFocusMinutes) {
  const mins = Math.max(0, Math.round(Number(totalFocusMinutes) || 0));
  let current = RANKS[0];
  let next = null;
  for (let i = 0; i < RANKS.length; i++) {
    if (mins >= RANKS[i].minMins) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  const progressPct = next
    ? Math.max(0, Math.min(100, Math.round(((mins - current.minMins) / Math.max(1, next.minMins - current.minMins)) * 100)))
    : 100;
  return { current, next, progressPct };
}

function getStationProgress(km) {
  let lastUnlocked = null;
  let nextStation = null;
  for (let i = 0; i < STATIONS.length; i++) {
    if (km >= STATIONS[i].km) {
      lastUnlocked = STATIONS[i];
    } else if (!nextStation) {
      nextStation = STATIONS[i];
    }
  }
  const prevKm = lastUnlocked ? lastUnlocked.km : 0;
  const targetKm = nextStation ? nextStation.km : STATIONS[STATIONS.length - 1].km;
  const legPct = nextStation
    ? Math.max(0, Math.min(100, Math.round(((km - prevKm) / Math.max(1, targetKm - prevKm)) * 100)))
    : 100;
  const overallPct = Math.max(0, Math.min(100, Math.round((km / STATIONS[STATIONS.length - 1].km) * 100)));
  return { currentStation: lastUnlocked, nextStation, prevKm, targetKm, legPct, overallPct };
}

function syncDerivedStamps(journey, journal, streakCurrent = 0, dateKey = '') {
  const newlyUnlocked = [];
  const km = computeDistanceKm(journey.totalFocusMinutes);

  for (const st of STATIONS) {
    if (km >= st.km && !journey.stationStamps[st.id]) {
      journey.stationStamps[st.id] = { unlockedAt: dateKey || new Date().toISOString().slice(0, 10) };
      newlyUnlocked.push({ type: 'station', id: st.id, nameAr: st.nameAr, icon: st.icon });
    }
  }

  let fajrDays = 0;
  let fullPrayerDay = false;
  let sprint3hDay = false;
  const daysObj = journal && journal.days && typeof journal.days === 'object' ? journal.days : {};
  for (const dk of Object.keys(daysObj)) {
    const day = daysObj[dk];
    if (!day || typeof day !== 'object') continue;
    const p = day.prayersDone || {};
    if (p.fajr) fajrDays += 1;
    if (p.fajr && p.dhuhr && p.asr && p.maghrib && p.isha) fullPrayerDay = true;
    if ((Number(day.workSeconds) || 0) >= 3 * 3600) sprint3hDay = true;
  }

  const stampDate = dateKey || new Date().toISOString().slice(0, 10);
  const checkRare = (id, cond) => {
    if (cond && !journey.rareStamps[id]) {
      journey.rareStamps[id] = { unlockedAt: stampDate };
      const meta = RARE_STAMPS.find((s) => s.id === id);
      if (meta) newlyUnlocked.push({ type: 'rare', id: meta.id, nameAr: meta.nameAr, icon: meta.icon });
    }
  };

  checkRare('dawn_3', fajrDays >= 3);
  checkRare('prayers_5', fullPrayerDay);
  checkRare('tasks_100', journey.totalTasksDone >= 100);
  checkRare('streak_7', Number(streakCurrent) >= 7);
  checkRare('sprint_3h', sprint3hDay);

  return newlyUnlocked;
}

/**
 * ترحيل تلقائي آمن أول مرة لتقدّم المستخدم القديم من journal.json
 * بحيث يحصل المستخدم العائد على مسافته وعملاته وأختامه فوراً.
 */
function hydrateFromJournalIfNeeded(journey, journal, streakCurrent = 0, dateKey = '') {
  if (journey.hydratedFromJournal) return false;
  journey.hydratedFromJournal = true;

  const daysObj = journal && journal.days && typeof journal.days === 'object' ? journal.days : {};
  let totalSec = 0;
  let totalTasksDone = 0;
  let totalPrayersDone = 0;
  let totalAdhkarDone = 0;

  for (const dk of Object.keys(daysObj)) {
    const d = daysObj[dk];
    if (!d || typeof d !== 'object') continue;
    totalSec += Math.max(0, Number(d.workSeconds) || 0);
    const ev = getDateEventBucket(journey, dk);

    if (Array.isArray(d.tasks)) {
      for (const t of d.tasks) {
        if (t && t.done && t.id) {
          totalTasksDone += 1;
          if (!ev.tasks.includes(t.id)) ev.tasks.push(t.id);
        }
      }
    }
    if (d.prayersDone && typeof d.prayersDone === 'object') {
      for (const pk of Object.keys(d.prayersDone)) {
        if (d.prayersDone[pk]) {
          totalPrayersDone += 1;
          if (!ev.prayers.includes(pk)) ev.prayers.push(pk);
        }
      }
    }
    if (d.religiousDone && typeof d.religiousDone === 'object') {
      for (const rk of Object.keys(d.religiousDone)) {
        if (d.religiousDone[rk]) {
          totalAdhkarDone += 1;
          if (!ev.adhkar.includes(rk)) ev.adhkar.push(rk);
        }
      }
    }
  }

  const totalMins = Math.floor(totalSec / 60);
  journey.totalFocusMinutes = Math.max(journey.totalFocusMinutes, totalMins);
  journey.totalTasksDone = Math.max(journey.totalTasksDone, totalTasksDone);
  journey.totalPrayersDone = Math.max(journey.totalPrayersDone, totalPrayersDone);
  journey.totalAdhkarDone = Math.max(journey.totalAdhkarDone, totalAdhkarDone);

  const starterCoins =
    totalMins * REWARD_COINS.focusMinute +
    totalTasksDone * REWARD_COINS.taskDone +
    totalPrayersDone * REWARD_COINS.prayerDone +
    totalAdhkarDone * REWARD_COINS.adhkarDone;

  if (starterCoins > 0) {
    grantCoins(journey, starterCoins, 'رصيد رحلتك السابقة', dateKey);
  }
  syncDerivedStamps(journey, journal, streakCurrent, dateKey);
  return true;
}

function awardFocusMinutes(journey, mins, journal, streakCurrent = 0, dateKey = '') {
  const n = Math.max(0, Math.round(Number(mins) || 0));
  if (n <= 0) return { coinsAwarded: 0, unlocked: [] };
  journey.totalFocusMinutes += n;
  const coinsAwarded = grantCoins(journey, n * REWARD_COINS.focusMinute, `تركيز ${n} د`, dateKey);
  const unlocked = syncDerivedStamps(journey, journal, streakCurrent, dateKey);
  return { coinsAwarded, unlocked };
}

function awardTaskDone(journey, dateKey, taskId, journal, streakCurrent = 0) {
  if (!dateKey || !taskId) return { coinsAwarded: 0, unlocked: [] };
  const ev = getDateEventBucket(journey, dateKey);
  if (ev.tasks.includes(taskId)) return { coinsAwarded: 0, unlocked: [] };
  ev.tasks.push(taskId);
  journey.totalTasksDone += 1;
  const coinsAwarded = grantCoins(journey, REWARD_COINS.taskDone, 'إنجاز مهمة', dateKey);
  const unlocked = syncDerivedStamps(journey, journal, streakCurrent, dateKey);
  return { coinsAwarded, unlocked };
}

function awardPrayerDone(journey, dateKey, prayerKey, journal, streakCurrent = 0) {
  if (!dateKey || !prayerKey) return { coinsAwarded: 0, unlocked: [] };
  const ev = getDateEventBucket(journey, dateKey);
  if (ev.prayers.includes(prayerKey)) return { coinsAwarded: 0, unlocked: [] };
  ev.prayers.push(prayerKey);
  journey.totalPrayersDone += 1;
  const coinsAwarded = grantCoins(journey, REWARD_COINS.prayerDone, 'صلاة في وقتها', dateKey);
  const unlocked = syncDerivedStamps(journey, journal, streakCurrent, dateKey);
  return { coinsAwarded, unlocked };
}

function awardAdhkarDone(journey, dateKey, itemId, journal, streakCurrent = 0) {
  if (!dateKey || !itemId) return { coinsAwarded: 0, unlocked: [] };
  const ev = getDateEventBucket(journey, dateKey);
  if (ev.adhkar.includes(itemId)) return { coinsAwarded: 0, unlocked: [] };
  ev.adhkar.push(itemId);
  journey.totalAdhkarDone += 1;
  const coinsAwarded = grantCoins(journey, REWARD_COINS.adhkarDone, 'ورد / أذكار', dateKey);
  const unlocked = syncDerivedStamps(journey, journal, streakCurrent, dateKey);
  return { coinsAwarded, unlocked };
}

function buyShopItem(journey, itemId) {
  const item = SHOP_ITEMS.find((s) => s.id === itemId);
  if (!item) {
    return { ok: false, error: 'العنصر غير موجود في المتجر' };
  }
  if (item.kind === 'consumable' && item.id === 'freeze') {
    if (journey.freezes >= MAX_FREEZES) {
      return { ok: false, error: `عندك الحد الأقصى (${MAX_FREEZES}) تجميدات` };
    }
    if (journey.coins < item.cost) {
      return { ok: false, error: `ناقصك ${item.cost - journey.coins} عملة 🪙` };
    }
    journey.coins -= item.cost;
    journey.freezes += 1;
    pushRewardLog(journey, `شراء: ${item.nameAr}`, -item.cost, new Date().toISOString().slice(0, 10));
    return { ok: true, item };
  }
  if (item.kind === 'finish') {
    if (journey.unlockedFinishes.includes(item.finishKey)) {
      return { ok: false, error: 'الخامة مفتوحة عندك بالفعل ✓' };
    }
    if (journey.coins < item.cost) {
      return { ok: false, error: `ناقصك ${item.cost - journey.coins} عملة 🪙` };
    }
    journey.coins -= item.cost;
    journey.unlockedFinishes.push(item.finishKey);
    pushRewardLog(journey, `شراء: ${item.nameAr}`, -item.cost, new Date().toISOString().slice(0, 10));
    return { ok: true, item };
  }
  if (item.kind === 'title') {
    if (journey.unlockedTitles.includes(item.titleText)) {
      return { ok: false, error: 'اللقب مفتوح عندك بالفعل ✓' };
    }
    if (journey.coins < item.cost) {
      return { ok: false, error: `ناقصك ${item.cost - journey.coins} عملة 🪙` };
    }
    journey.coins -= item.cost;
    journey.unlockedTitles.push(item.titleText);
    journey.equippedTitle = item.titleText;
    pushRewardLog(journey, `شراء: ${item.nameAr}`, -item.cost, new Date().toISOString().slice(0, 10));
    return { ok: true, item };
  }
  return { ok: false, error: 'نوع العنصر غير مدعوم' };
}

function equipTitle(journey, titleText) {
  const clean = String(titleText || '').trim();
  if (!clean) {
    journey.equippedTitle = '';
    return { ok: true, equippedTitle: '' };
  }
  if (!journey.unlockedTitles.includes(clean)) {
    return { ok: false, error: 'افتح اللقب من المتجر الأول' };
  }
  journey.equippedTitle = clean;
  return { ok: true, equippedTitle: clean };
}

function buildJourneySummary(journey, streakCurrent = 0) {
  const km = computeDistanceKm(journey.totalFocusMinutes);
  const rank = getRankInfo(journey.totalFocusMinutes);
  const stationInfo = getStationProgress(km);

  const stations = STATIONS.map((st) => ({
    ...st,
    unlocked: Boolean(journey.stationStamps[st.id]) || km >= st.km,
    unlockedAt: journey.stationStamps[st.id] ? journey.stationStamps[st.id].unlockedAt : null,
  }));

  const rareStamps = RARE_STAMPS.map((st) => ({
    ...st,
    unlocked: Boolean(journey.rareStamps[st.id]),
    unlockedAt: journey.rareStamps[st.id] ? journey.rareStamps[st.id].unlockedAt : null,
  }));

  const shop = SHOP_ITEMS.map((item) => {
    let owned = false;
    let maxed = false;
    if (item.kind === 'consumable' && item.id === 'freeze') {
      maxed = journey.freezes >= MAX_FREEZES;
    } else if (item.kind === 'finish') {
      owned = journey.unlockedFinishes.includes(item.finishKey);
    } else if (item.kind === 'title') {
      owned = journey.unlockedTitles.includes(item.titleText);
    }
    return { ...item, owned, maxed, canAfford: journey.coins >= item.cost };
  });

  return {
    coins: journey.coins,
    lifetimeCoinsEarned: journey.lifetimeCoinsEarned,
    totalFocusMinutes: journey.totalFocusMinutes,
    totalTasksDone: journey.totalTasksDone,
    totalPrayersDone: journey.totalPrayersDone,
    totalAdhkarDone: journey.totalAdhkarDone,
    km,
    freezes: journey.freezes,
    maxFreezes: MAX_FREEZES,
    streak: Number(streakCurrent) || 0,
    rank,
    stationInfo,
    stations,
    rareStamps,
    unlockedFinishes: [...journey.unlockedFinishes],
    unlockedTitles: [...journey.unlockedTitles],
    equippedTitle: journey.equippedTitle,
    shop,
    recentRewards: [...journey.recentRewards],
    stampsCount:
      stations.filter((s) => s.unlocked).length + rareStamps.filter((s) => s.unlocked).length,
    totalStamps: stations.length + rareStamps.length,
  };
}

module.exports = {
  STATIONS,
  RANKS,
  RARE_STAMPS,
  SHOP_ITEMS,
  REWARD_COINS,
  getJourneyPath,
  createDefaultJourney,
  loadJourney,
  saveJourney,
  hydrateFromJournalIfNeeded,
  syncDerivedStamps,
  awardFocusMinutes,
  awardTaskDone,
  awardPrayerDone,
  awardAdhkarDone,
  buyShopItem,
  equipTitle,
  buildJourneySummary,
  computeDistanceKm,
  getRankInfo,
  getStationProgress,
};
