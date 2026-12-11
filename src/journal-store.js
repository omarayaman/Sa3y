/**
 * src/journal-store.js
 * -----------------------------------------------------------------------------
 * سجل الأيام والأهداف الأسبوعية والجزء الديني (journal.json):
 * - يخزن كل يوم بتاريخه (مهام الشغل، الصلوات الخمس، المهام الدينية اليومية، وقت الشغل، والصلاة على النبي ﷺ).
 * - يدعم مهام دينية متكررة يحددها المستخدم وتظهر كل يوم كـ Checkbox.
 */

const fs = require('fs');
const path = require('path');
const { loadTasks } = require('./tasks-store');
const { writeJsonAtomicSync, readJsonWithBackupSync } = require('./atomic-fs');

const ARABIC_DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

const PRAYER_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

const DEFAULT_RELIGIOUS_TEMPLATES = [
  { id: 'rel-morning-adhkar', name: 'أذكار الصباح' },
  { id: 'rel-evening-adhkar', name: 'أذكار المساء' },
  { id: 'rel-quran', name: 'ورد القرآن' },
];

function getJournalPath(app) {
  return path.join(app.getPath('userData'), 'journal.json');
}

function getLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseDateKey(dateKey) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

function shiftDateKey(dateKey, deltaDays) {
  const base = parseDateKey(dateKey);
  base.setDate(base.getDate() + deltaDays);
  return getLocalDateKey(base);
}

function getWeekStartKey(date = new Date()) {
  const d =
    date instanceof Date
      ? new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0)
      : parseDateKey(date);
  const daysSinceSaturday = (d.getDay() + 1) % 7;
  d.setDate(d.getDate() - daysSinceSaturday);
  return getLocalDateKey(d);
}

function sanitizeTasks(rawTasks) {
  if (!Array.isArray(rawTasks)) return [];
  return rawTasks
    .filter((t) => t && typeof t.name === 'string' && t.name.trim())
    .map((t, index) => {
      const mins = Math.max(1, Number(t.mins) || 60);
      const hasRemaining =
        typeof t.remainingSec === 'number' &&
        Number.isFinite(t.remainingSec) &&
        t.remainingSec >= 0;
      const remainingSec = hasRemaining ? Math.round(t.remainingSec) : mins * 60;

      let reward = null;
      if (t.reward && typeof t.reward.title === 'string' && t.reward.title.trim()) {
        reward = {
          title: t.reward.title.trim(),
          sub: String(t.reward.sub || '').trim(),
          icon: String(t.reward.icon || 'gift'),
          color: String(t.reward.color || 'purple'),
        };
      }

      return {
        id: String(t.id || `${Date.now()}-${index}`),
        name: t.name.trim(),
        mins,
        remainingSec,
        done: Boolean(t.done),
        reward,
      };
    });
}

function sanitizeReligiousTemplates(raw) {
  if (!Array.isArray(raw)) {
    return DEFAULT_RELIGIOUS_TEMPLATES.map((item) => ({ ...item }));
  }
  return raw
    .filter((item) => item && typeof item.name === 'string' && item.name.trim())
    .map((item, idx) => ({
      id: String(item.id || `rel-${Date.now()}-${idx}`),
      name: item.name.trim(),
    }));
}

function sanitizePrayersDone(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const out = {};
  for (const key of PRAYER_KEYS) {
    out[key] = Boolean(src[key]);
  }
  return out;
}

function sanitizeReligiousDone(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const out = {};
  for (const key of Object.keys(src)) {
    out[key] = Boolean(src[key]);
  }
  return out;
}

function ensureDay(journal, dateKey) {
  if (!journal.days || typeof journal.days !== 'object') {
    journal.days = {};
  }
  if (!journal.days[dateKey] || typeof journal.days[dateKey] !== 'object') {
    journal.days[dateKey] = {
      date: dateKey,
      tasks: [],
      prayersDone: sanitizePrayersDone(null),
      religiousDone: {},
      workSeconds: 0,
      salawatCount: 0,
      welcomeShown: false,
    };
  }
  const day = journal.days[dateKey];
  day.date = dateKey;
  day.tasks = sanitizeTasks(day.tasks);
  day.prayersDone = sanitizePrayersDone(day.prayersDone);
  day.religiousDone = sanitizeReligiousDone(day.religiousDone);
  day.workSeconds = Math.max(0, Number(day.workSeconds) || 0);
  day.salawatCount = Math.max(0, Number(day.salawatCount) || 0);
  day.welcomeShown = Boolean(day.welcomeShown);
  return day;
}

function ensureWeeklyGoal(journal, weekStartKey) {
  if (!journal.weeklyGoals || typeof journal.weeklyGoals !== 'object') {
    journal.weeklyGoals = {};
  }
  const existing = journal.weeklyGoals[weekStartKey];
  if (!existing || typeof existing !== 'object') {
    return { text: '', done: false };
  }
  return {
    text: String(existing.text || '').trim(),
    done: Boolean(existing.done),
  };
}

function saveJournal(filePath, journal) {
  const clean = {
    days: journal && journal.days ? journal.days : {},
    weeklyGoals: journal && journal.weeklyGoals ? journal.weeklyGoals : {},
    religiousTemplates: sanitizeReligiousTemplates(journal && journal.religiousTemplates),
  };
  writeJsonAtomicSync(filePath, clean, { backup: true });
}

function loadJournal(filePath, legacyTasksPath = null) {
  const todayKey = getLocalDateKey();
  const readResult = readJsonWithBackupSync(filePath);

  if (
    (readResult.status === 'ok' || readResult.status === 'recovered') &&
    readResult.data &&
    typeof readResult.data === 'object'
  ) {
    const parsed = readResult.data;
    const journal = {
      days: parsed && typeof parsed.days === 'object' && parsed.days ? parsed.days : {},
      weeklyGoals:
        parsed && typeof parsed.weeklyGoals === 'object' && parsed.weeklyGoals
          ? parsed.weeklyGoals
          : {},
      religiousTemplates:
        parsed && Array.isArray(parsed.religiousTemplates)
          ? sanitizeReligiousTemplates(parsed.religiousTemplates)
          : DEFAULT_RELIGIOUS_TEMPLATES.map((item) => ({ ...item })),
    };
    for (const key of Object.keys(journal.days)) {
      ensureDay(journal, key);
    }
    ensureDay(journal, todayKey);
    return journal;
  }

  const fresh = {
    days: {},
    weeklyGoals: {},
    religiousTemplates: DEFAULT_RELIGIOUS_TEMPLATES.map((item) => ({ ...item })),
  };
  const todayEntry = ensureDay(fresh, todayKey);

  if (legacyTasksPath && fs.existsSync(legacyTasksPath)) {
    const legacyTasks = loadTasks(legacyTasksPath);
    if (legacyTasks.length > 0) {
      todayEntry.tasks = sanitizeTasks(legacyTasks);
    }
  }

  return fresh;
}

function formatShortArDate(dateKey) {
  const d = parseDateKey(dateKey);
  return `${d.getDate()} ${ARABIC_MONTHS[d.getMonth()]}`;
}

function buildDayReligiousInfo(journal, day) {
  const templates = sanitizeReligiousTemplates(journal && journal.religiousTemplates);
  const doneMap = (day && day.religiousDone) || {};
  const religiousItems = templates.map((tpl) => ({
    id: tpl.id,
    name: tpl.name,
    done: Boolean(doneMap[tpl.id]),
  }));
  const religiousDoneCount = religiousItems.filter((item) => item.done).length;
  const prayersDone = sanitizePrayersDone(day && day.prayersDone);
  const prayersDoneCount = PRAYER_KEYS.filter((k) => prayersDone[k]).length;

  return {
    prayersDone,
    prayersDoneCount,
    religiousItems,
    religiousDoneCount,
    religiousTotalCount: religiousItems.length,
  };
}

function getDaySnapshot(journal, dateKey, refDate = new Date()) {
  const todayKey = getLocalDateKey(refDate);
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const dObj = parseDateKey(dateKey);
  const stored = journal && journal.days && journal.days[dateKey];

  const tasks = stored ? sanitizeTasks(stored.tasks) : [];
  const doneCount = tasks.filter((t) => t.done).length;
  const undoneCount = tasks.length - doneCount;
  const workSeconds = stored ? Math.max(0, Number(stored.workSeconds) || 0) : 0;
  const salawatCount = stored ? Math.max(0, Number(stored.salawatCount) || 0) : 0;
  const relInfo = buildDayReligiousInfo(journal, stored);

  return {
    dateKey,
    arabicDayName: ARABIC_DAYS[dObj.getDay()],
    shortDate: `${dObj.getDate()}/${dObj.getMonth() + 1}`,
    longDate: formatShortArDate(dateKey),
    isToday: dateKey === todayKey,
    isYesterday: dateKey === yesterdayKey,
    tasks,
    doneCount,
    undoneCount,
    workSeconds,
    salawatCount,
    ...relInfo,
  };
}

function getWeeklySummary(journal, weekOffset = 0, refDate = new Date()) {
  const currentWeekStart = getWeekStartKey(refDate);
  const weekStartKey = shiftDateKey(currentWeekStart, (Number(weekOffset) || 0) * 7);
  const weekEndKey = shiftDateKey(weekStartKey, 6);

  const days = [];
  let totalTasks = 0;
  let doneTasks = 0;
  let workSeconds = 0;
  let salawatCount = 0;
  let prayersDoneTotal = 0;
  let religiousDoneTotal = 0;
  let religiousTotal = 0;

  for (let i = 0; i < 7; i++) {
    const dateKey = shiftDateKey(weekStartKey, i);
    const snap = getDaySnapshot(journal, dateKey, refDate);

    totalTasks += snap.tasks.length;
    doneTasks += snap.doneCount;
    workSeconds += snap.workSeconds;
    salawatCount += snap.salawatCount;
    prayersDoneTotal += snap.prayersDoneCount;
    religiousDoneTotal += snap.religiousDoneCount;
    religiousTotal += snap.religiousTotalCount;

    days.push(snap);
  }

  const undoneTasks = totalTasks - doneTasks;
  const percent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const goal = ensureWeeklyGoal(journal, weekStartKey);

  return {
    weekStartKey,
    weekEndKey,
    weekOffset: Number(weekOffset) || 0,
    weekLabel: `${formatShortArDate(weekStartKey)} — ${formatShortArDate(weekEndKey)}`,
    goal,
    religiousTemplates: sanitizeReligiousTemplates(journal && journal.religiousTemplates),
    days,
    totals: {
      totalTasks,
      doneTasks,
      undoneTasks,
      workSeconds,
      salawatCount,
      prayersDoneTotal,
      religiousDoneTotal,
      religiousTotal,
      percent,
    },
  };
}

module.exports = {
  DEFAULT_RELIGIOUS_TEMPLATES,
  PRAYER_KEYS,
  getJournalPath,
  getLocalDateKey,
  getWeekStartKey,
  shiftDateKey,
  loadJournal,
  saveJournal,
  ensureDay,
  ensureWeeklyGoal,
  getDaySnapshot,
  getWeeklySummary,
};
