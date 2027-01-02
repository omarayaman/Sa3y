/**
 * main.js
 * -----------------------------------------------------------------------------
 * العملية الرئيسية (Main Process) لتطبيق "تايمر المكافآت" — الإصدار 3.1.
 * بتتحكم في:
 *  1. التايمر العام + العد التنازلي لكل مهمة + حفظ وقت الشغل اليومي
 *  2. تذكير "قوم افرد ضهرك" كل 30 دقيقة + عداد الصلاة على النبي ﷺ بالتبادل
 *  3. مواعيد الصلاة Offline + تشيك "صليت؟" عند الفتح + دعوة بعد كل صلاة + تذكير الأذكار
 *  4. الجزء الديني اليومي (الصلوات + المهام الدينية المتكررة) مربوط بالداشبورد
 *  5. سجل كل يوم بـ Checkboxes + الداشبورد الأسبوعي + هدف الأسبوع
 */

const fs = require('fs');
const path = require('path');
const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  Notification,
  dialog,
  ipcMain,
  screen,
  nativeImage,
  shell,
} = require('electron');

const { getConfigPath, loadConfig, saveConfig } = require('./src/config-loader');
const { getTasksPath } = require('./src/tasks-store');
const {
  getNotesPath,
  loadNotes,
  saveNotes,
  sanitizeNote,
  sortNotes,
} = require('./src/notes-store');
const { getAppSettingsPath, loadAppSettings, saveAppSettings } = require('./src/app-settings');
const { getPrayerSchedule } = require('./src/prayer-times');
const { pickAfterPrayerDua, ADHKAR_CONTENT, ADHKAR_LIBRARY } = require('./src/duas');
const {
  isValidDateKey,
  getJournalPath,
  getLocalDateKey,
  getWeekStartKey,
  loadJournal,
  saveJournal,
  ensureDay,
  ensureWeeklyGoal,
  getDaySnapshot,
  computeStreak,
  getWeeklySummary,
} = require('./src/journal-store');
const { createTrayIcon } = require('./src/tray-icon');
const { createUpdater } = require('./src/updater');
const {
  getJourneyPath,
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
} = require('./src/journey-store');

app.setAppUserModelId('Sa3y.DesktopApp');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let cachedAppIcon = null;
function getAppIcon() {
  if (cachedAppIcon) return cachedAppIcon;
  const iconPath = path.join(__dirname, 'src', 'assets', 'icon.png');
  if (fs.existsSync(iconPath)) {
    const img = nativeImage.createFromPath(iconPath);
    if (!img.isEmpty()) {
      cachedAppIcon = img;
      return cachedAppIcon;
    }
  }
  cachedAppIcon = createTrayIcon(nativeImage);
  return cachedAppIcon;
}

function migrateLegacyUserData() {
  try {
    if (!app.isPackaged) return;
    const targetDir = app.getPath('userData');
    const targetJournal = path.join(targetDir, 'journal.json');
    if (fs.existsSync(targetJournal)) return;
    const legacyDir = path.join(app.getPath('appData'), 'RewardTimer');
    if (!fs.existsSync(legacyDir) || path.resolve(legacyDir) === path.resolve(targetDir)) return;
    fs.mkdirSync(targetDir, { recursive: true });
    ['journal.json', 'tasks.json', 'app-settings.json', 'rewards.txt'].forEach((file) => {
      const src = path.join(legacyDir, file);
      const dst = path.join(targetDir, file);
      if (fs.existsSync(src) && !fs.existsSync(dst)) {
        fs.copyFileSync(src, dst);
      }
    });
  } catch (err) {
    console.warn('[migrateLegacyUserData] skipped:', err && err.message ? err.message : err);
  }
}

// =============================================================================
// أبعاد النوافذ وحالة التطبيق
// =============================================================================
const WIDGET_WIDTH = 436;
const WIDGET_COMPACT_HEIGHT = 266;
const WIDGET_MENU_HEIGHT = 566;
const WIDGET_EXPANDED_WIDTH = 476;
const WIDGET_EXPANDED_HEIGHT = 760;
const WIDGET_MINI_WIDTH = 150;
const WIDGET_MINI_HEIGHT = 140;
const WIDGET_MINI_PEEK_HEIGHT = 172;
const EDGE_SNAP_PX = 18;

let isSnappingWidget = false;
let widgetPosSaveTimer = null;

const isTestMode = process.argv.includes('--test');

let widgetWindow = null;
let popupWindow = null;
let settingsWindow = null;
let salawatWindow = null;
let welcomeWindow = null;
let dashboardWindow = null;
let pendingDashboardNav = null;
let notesWindow = null;
let notesFilePath = '';
let notesData = [];
let pendingNotesFocusId = null;
let tray = null;
let updater = null;

let tickInterval = null;
let prayerCheckInterval = null;

let elapsedSeconds = 0;
let manualPaused = false;
let popupOpen = false;
let startupGateActive = false;
let startupAwaitingWelcomeClose = false;
let startupPendingAdhkar = null;
let startupWaitingForDua = false;
let pendingShowStartupDua = false;
const alertQueue = [];
let todoExpanded = false;
let miniMode = false;
let widgetMenuOpen = false;
let lastResolvedTheme = null;
let miniPeekTimer = null;
let lastStandAt = 0;
let lastRewardAt = 0;
let nextSalawatAt = isTestMode ? 6 : 900;
let lastRewardIndex = -1;
let currentPopupData = null;
let welcomeMode = 'full';
let isQuitting = false;
let widgetExplicitlyHidden = false;
let widgetGuardInterval = null;
let miniHoverInterval = null;
let lastMiniHovered = false;
let shownHideNotice = false;

let activeTaskId = null;
let activeBreak = null; // null | { title, icon, totalSec, remainingSec }
let journalSaveCounter = 0;
const firedPrayerAlerts = new Set();
const prayerFollowUpSnooze = new Map();
const dismissedFollowUps = new Set();

let configPath = '';
let appSettingsPath = '';
let journalPath = '';
let journeyPath = '';
let appSettings = null;
let journal = null;
let journey = null;
let focusSecondsRemainder = 0;
let currentDateKey = getLocalDateKey();

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

app.on('second-instance', () => {
  showWidget();
});

// =============================================================================
// دوال مساعدة للوقت والسجل والمكافآت
// =============================================================================
function formatClock(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getTodayEntry(allowRolloverAlert = true) {
  const realKey = getLocalDateKey();
  if (realKey !== currentDateKey) {
    currentDateKey = realKey;
    activeTaskId = null;
    ensureDay(journal, currentDateKey);
    saveJournal(journalPath, journal);
    broadcastTasks();
    broadcastWeeklyGoal();
    broadcastJournalUpdate();
    if (allowRolloverAlert && !isTestMode) {
      setTimeout(() => openWelcomeWindow('full'), 500);
    }
  }
  return ensureDay(journal, currentDateKey);
}

function getTodayTasks() {
  return getTodayEntry().tasks;
}

function getIntervals() {
  const config = loadConfig(configPath);
  const salawatEveryMin =
    appSettings && appSettings.salawat ? appSettings.salawat.everyMinutes : 30;

  if (isTestMode) {
    return {
      standIntervalSec: 14,
      rewardIntervalSec: 28,
      salawatIntervalSec: 16,
      config,
    };
  }
  return {
    standIntervalSec: Math.max(60, Math.round(config.standMinutes * 60)),
    rewardIntervalSec: Math.max(60, Math.round(config.rewardMinutes * 60)),
    salawatIntervalSec: Math.max(300, Math.round(salawatEveryMin * 60)),
    config,
  };
}

function pickReward(avoidLast = true) {
  const { config } = getIntervals();
  const list = config.rewards;
  if (list.length === 1) {
    lastRewardIndex = 0;
    return list[0];
  }
  let idx;
  do {
    idx = Math.floor(Math.random() * list.length);
  } while (avoidLast && idx === lastRewardIndex);
  lastRewardIndex = idx;
  return list[idx];
}

function sanitizeTaskReward(rawReward) {
  if (!rawReward || typeof rawReward.title !== 'string' || !rawReward.title.trim()) {
    return null;
  }
  return {
    title: rawReward.title.trim(),
    sub: String(rawReward.sub || '').trim(),
    icon: String(rawReward.icon || 'gift'),
    color: String(rawReward.color || 'purple'),
  };
}

function getPrayerPayload() {
  const settings = appSettings ? appSettings.prayer : {};
  const schedule = getPrayerSchedule(new Date(), settings);
  return {
    enabled: settings.enabled !== false,
    adhkarEnabled: settings.adhkarEnabled !== false,
    remindBeforeMinutes: settings.remindBeforeMinutes ?? 10,
    ...schedule,
  };
}

function getPassedUncheckedPrayers() {
  const payload = getPrayerPayload();
  if (!payload.enabled) return [];
  const today = getTodayEntry(false);
  const nowMs = Date.now();
  return payload.todayList.filter((p) => p.timeMs <= nowMs && !today.prayersDone[p.key]);
}

function getWidgetAlwaysOnTop() {
  return !(appSettings && appSettings.ui && appSettings.ui.alwaysOnTop === false);
}

function getOpenAtLogin() {
  return !(appSettings && appSettings.ui && appSettings.ui.openAtLogin === false);
}

function applyAutoStartSetting() {
  if (!app.isPackaged) return;
  try {
    app.setLoginItemSettings({
      openAtLogin: getOpenAtLogin(),
      path: process.execPath,
      args: [],
    });
  } catch (_err) {}
}

function applyWidgetAlwaysOnTop() {
  if (!widgetWindow || widgetWindow.isDestroyed()) return;
  const onTop = getWidgetAlwaysOnTop();
  if (onTop) {
    widgetWindow.setAlwaysOnTop(true, 'screen-saver', 0);
    try {
      widgetWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    } catch (_err) {}
  } else {
    widgetWindow.setAlwaysOnTop(false);
  }
}

function normalizeTrayFinishValue(rawFinish) {
  const valid = ['brass', 'emerald', 'desert', 'sinai', 'cream', 'night'];
  const picked = valid.includes(rawFinish) ? rawFinish : 'brass';
  if (picked === 'sinai') {
    const unlocked = journey && Array.isArray(journey.unlockedFinishes) && journey.unlockedFinishes.includes('sinai');
    if (!unlocked) return 'brass';
  }
  return picked;
}

function resolveTheme() {
  const ui = (appSettings && appSettings.ui) || {};
  const themeMode = ui.theme === 'light' || ui.theme === 'dark' ? ui.theme : 'auto';
  const animations = ui.animations !== false;
  const resetAnim = ui.resetAnim === 'sweep' ? 'sweep' : 'stomp';
  const trayShape = ui.trayShape === 'oct' ? 'oct' : 'hex';
  const trayFinish = normalizeTrayFinishValue(ui.trayFinish);
  const characterGender = ui.characterGender === 'girl' ? 'girl' : 'boy';
  const buddyName =
    typeof ui.buddyName === 'string'
      ? ui.buddyName.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 20)
      : '';
  const buddyEnergy =
    ui.buddyEnergy === 'calm' || ui.buddyEnergy === 'still' ? ui.buddyEnergy : 'lively';
  const buddyOutfit =
    ui.buddyOutfit === 'home' || ui.buddyOutfit === 'street' ? ui.buddyOutfit : 'casual';
  const buddyColor = ['teal', 'navy', 'burgundy', 'olive', 'plum', 'charcoal'].includes(ui.buddyColor)
    ? ui.buddyColor
    : 'teal';
  const tooltipLang = ui.tooltipLang === 'en' ? 'en' : 'ar';
  const alwaysOnTop = ui.alwaysOnTop !== false;

  let resolvedTheme = 'light';
  if (themeMode === 'dark') {
    resolvedTheme = 'dark';
  } else if (themeMode === 'auto') {
    const now = new Date();
    const nowMs = now.getTime();
    const payload = getPrayerPayload();
    const todayList = Array.isArray(payload.todayList) ? payload.todayList : [];
    const fajr = todayList.find((p) => p.key === 'fajr');
    const maghrib = todayList.find((p) => p.key === 'maghrib');

    if (fajr && maghrib) {
      resolvedTheme = nowMs >= maghrib.timeMs || nowMs < fajr.timeMs ? 'dark' : 'light';
    } else {
      const h = now.getHours();
      resolvedTheme = h >= 18 || h < 5 ? 'dark' : 'light';
    }
  }

  return { themeMode, resolvedTheme, animations, resetAnim, trayShape, trayFinish, characterGender, buddyName, buddyEnergy, buddyOutfit, buddyColor, tooltipLang, alwaysOnTop };
}

function broadcastTheme(force = false) {
  const info = resolveTheme();
  if (!force && info.resolvedTheme === lastResolvedTheme) {
    return info;
  }
  lastResolvedTheme = info.resolvedTheme;
  [
    widgetWindow,
    dashboardWindow,
    notesWindow,
    popupWindow,
    settingsWindow,
    welcomeWindow,
    salawatWindow,
  ].forEach((win) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send('ui:theme-update', info);
    }
  });
  return info;
}

function buildStateSnapshot() {
  const { standIntervalSec, rewardIntervalSec } = getIntervals();
  const nextStandSec = Math.max(0, standIntervalSec - (elapsedSeconds - lastStandAt));
  const nextRewardSec = Math.max(0, rewardIntervalSec - (elapsedSeconds - lastRewardAt));

  const todayTasks = getTodayEntry(false).tasks;
  let activeTask = null;
  if (activeTaskId) {
    const found = todayTasks.find((t) => t.id === activeTaskId && !t.done);
    if (found) {
      activeTask = {
        id: found.id,
        name: found.name,
        mins: found.mins,
        remainingSec: found.remainingSec,
        category: found.category || '',
      };
    }
  }

  const streakInfo = computeStreak(journal, new Date());
  const ui = (appSettings && appSettings.ui) || {};
  const animations = ui.animations !== false;
  const resetAnim = ui.resetAnim === 'sweep' ? 'sweep' : 'stomp';
  const trayShape = ui.trayShape === 'oct' ? 'oct' : 'hex';
  const trayFinish = normalizeTrayFinishValue(ui.trayFinish);
  const characterGender = ui.characterGender === 'girl' ? 'girl' : 'boy';
  const buddyName =
    typeof ui.buddyName === 'string'
      ? ui.buddyName.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 20)
      : '';
  const buddyEnergy =
    ui.buddyEnergy === 'calm' || ui.buddyEnergy === 'still' ? ui.buddyEnergy : 'lively';
  const buddyOutfit =
    ui.buddyOutfit === 'home' || ui.buddyOutfit === 'street' ? ui.buddyOutfit : 'casual';
  const buddyColor = ['teal', 'navy', 'burgundy', 'olive', 'plum', 'charcoal'].includes(ui.buddyColor)
    ? ui.buddyColor
    : 'teal';
  const tooltipLang = ui.tooltipLang === 'en' ? 'en' : 'ar';
  const alwaysOnTop = ui.alwaysOnTop !== false;

  const cfg = configPath ? loadConfig(configPath) : { breakMinutes: 15 };
  const defaultBreakMins = cfg.breakMinutes || 15;
  const journeySummary = journey ? buildJourneySummary(journey, streakInfo.current) : null;

  return {
    elapsedSeconds,
    paused: manualPaused || popupOpen,
    startupWaiting: startupGateActive,
    manualPaused,
    popupOpen,
    todoExpanded,
    miniMode,
    nextStandSec,
    nextRewardSec,
    standIntervalSec,
    rewardIntervalSec,
    activeTaskId: activeTask ? activeTask.id : null,
    activeTask,
    activeBreak: activeBreak ? { ...activeBreak } : null,
    defaultBreakMins,
    streak: streakInfo.current,
    journey: journeySummary
      ? {
          coins: journeySummary.coins,
          km: journeySummary.km,
          freezes: journeySummary.freezes,
          equippedTitle: journeySummary.equippedTitle,
          stampsCount: journeySummary.stampsCount,
          totalStamps: journeySummary.totalStamps,
          rank: journeySummary.rank,
          stationInfo: journeySummary.stationInfo,
          unlockedFinishes: journeySummary.unlockedFinishes,
        }
      : null,
    animations,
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
    isTestMode,
  };
}

function broadcastState() {
  const state = buildStateSnapshot();
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.webContents.send('timer:update', state);
  }
  if (tray && !tray.isDestroyed()) {
    if (state.activeBreak) {
      tray.setToolTip(`سَعْي · استراحة ${formatClock(state.activeBreak.remainingSec)} (${state.activeBreak.title})`);
    } else {
      const statusText = state.startupWaiting
        ? ' (في انتظار البدء)'
        : state.paused
          ? ' (متوقف)'
          : '';
      const taskPart = state.activeTask ? ` | ${state.activeTask.name}` : '';
      const prayer = getPrayerPayload();
      const prayerPart =
        prayer.enabled && prayer.nextPrayer
          ? ` | الصلاة الجاية: ${prayer.nextPrayer.nameAr} ${prayer.nextPrayer.timeText}`
          : '';
      tray.setToolTip(`سَعْي · ${formatClock(elapsedSeconds)}${statusText}${taskPart}${prayerPart}`);
    }
  }
}

function broadcastTasks() {
  const list = getTodayEntry(false).tasks;
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.webContents.send('tasks:update', list);
  }
}

function broadcastConfig() {
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.webContents.send('config:update', loadConfig(configPath));
  }
}

function broadcastPrayer() {
  const payload = getPrayerPayload();
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.webContents.send('prayer:update', payload);
  }
}

function broadcastWeeklyGoal() {
  const weekStartKey = getWeekStartKey(new Date());
  const goal = ensureWeeklyGoal(journal, weekStartKey);
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.webContents.send('weekly-goal:update', goal);
  }
}

function broadcastJournalUpdate() {
  const snap = getDaySnapshot(journal, currentDateKey);
  [widgetWindow, dashboardWindow, welcomeWindow].forEach((win) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send('journal:update', snap);
    }
  });
}

function broadcastJourneyUpdate() {
  if (!journey) return;
  const streak = computeStreak(journal, new Date()).current;
  const summary = buildJourneySummary(journey, streak);
  [widgetWindow, dashboardWindow, settingsWindow].forEach((win) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send('journey:update', summary);
    }
  });
}

function broadcastNotes() {
  notesData = sortNotes(notesData);
  [widgetWindow, notesWindow].forEach((win) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send('notes:update', notesData);
    }
  });
}

// =============================================================================
// النوافذ (الودجت + التنبيهات + عداد الصلاة + رسالة البداية + الداشبورد + الإعدادات)
// =============================================================================
function getInitialWidgetPosition(width, height) {
  const primaryWorkArea = screen.getPrimaryDisplay().workArea;
  const saved = appSettings && appSettings.ui && appSettings.ui.widgetPos;
  if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
    const displays = screen.getAllDisplays();
    const matched = displays.find((d) => {
      const wa = d.workArea;
      const overlapX = Math.min(saved.x + width, wa.x + wa.width) - Math.max(saved.x, wa.x);
      const overlapY = Math.min(saved.y + height, wa.y + wa.height) - Math.max(saved.y, wa.y);
      return overlapX >= 80 && overlapY >= 60;
    });
    if (matched) {
      const clamped = clampWindowBounds(matched.workArea, width, height, saved.x, saved.y);
      return { x: clamped.x, y: clamped.y };
    }
  }
  return {
    x: Math.round(primaryWorkArea.x + (primaryWorkArea.width - width) / 2),
    y: primaryWorkArea.y + 12,
  };
}

function scheduleSaveWidgetPos(x, y) {
  if (widgetPosSaveTimer) clearTimeout(widgetPosSaveTimer);
  widgetPosSaveTimer = setTimeout(() => {
    widgetPosSaveTimer = null;
    if (!appSettingsPath) return;
    appSettings = saveAppSettings(appSettingsPath, {
      ...(appSettings || {}),
      ui: {
        ...((appSettings && appSettings.ui) || {}),
        widgetPos: { x: Math.round(x), y: Math.round(y) },
      },
    });
  }, 400);
}

function clampWindowBounds(workArea, desiredWidth, desiredHeight, desiredX = null, desiredY = null) {
  const width = Math.min(desiredWidth, Math.max(200, workArea.width - 16));
  const height = Math.min(desiredHeight, Math.max(120, workArea.height - 16));

  let x = desiredX === null ? Math.round(workArea.x + (workArea.width - width) / 2) : Math.round(desiredX);
  let y = desiredY === null ? Math.round(workArea.y + (workArea.height - height) / 2) : Math.round(desiredY);

  x = Math.min(Math.max(x, workArea.x), workArea.x + workArea.width - width);
  y = Math.min(Math.max(y, workArea.y), workArea.y + workArea.height - height);

  return { x, y, width, height };
}

function resetWidgetPosition() {
  if (!widgetWindow || widgetWindow.isDestroyed()) return;
  const bounds = widgetWindow.getBounds();
  const workArea = screen.getPrimaryDisplay().workArea;
  const width = bounds.width;
  const height = bounds.height;
  const nextBounds = clampWindowBounds(
    workArea,
    width,
    height,
    Math.round(workArea.x + (workArea.width - width) / 2),
    workArea.y + 12
  );
  widgetWindow.setResizable(true);
  widgetWindow.setBounds(nextBounds);
  widgetWindow.setResizable(false);
  applyWidgetAlwaysOnTop();
  const saveX = miniMode
    ? Math.min(
        Math.max(
          Math.round(nextBounds.x + (nextBounds.width - WIDGET_WIDTH) / 2),
          workArea.x
        ),
        workArea.x + workArea.width - WIDGET_WIDTH
      )
    : nextBounds.x;
  scheduleSaveWidgetPos(saveX, nextBounds.y);
}

function createWidgetWindow() {
  widgetExplicitlyHidden = false;
  const { x, y } = getInitialWidgetPosition(WIDGET_WIDTH, WIDGET_COMPACT_HEIGHT);

  widgetWindow = new BrowserWindow({
    width: WIDGET_WIDTH,
    height: WIDGET_COMPACT_HEIGHT,
    x,
    y,
    icon: getAppIcon(),
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    movable: true,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: getWidgetAlwaysOnTop(),
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  applyWidgetAlwaysOnTop();
  widgetWindow.loadFile(path.join(__dirname, 'src', 'widget.html'));

  widgetWindow.webContents.once('did-finish-load', () => {
    if (pendingShowStartupDua && widgetWindow && !widgetWindow.isDestroyed()) {
      pendingShowStartupDua = false;
      widgetWindow.webContents.send('widget:show-startup-dua');
    }
  });

  widgetWindow.on('show', () => {
    applyWidgetAlwaysOnTop();
  });

  widgetWindow.on('minimize', (event) => {
    event.preventDefault();
    if (!widgetExplicitlyHidden && !isQuitting && widgetWindow && !widgetWindow.isDestroyed()) {
      widgetWindow.restore();
      applyWidgetAlwaysOnTop();
    }
  });

  widgetWindow.on('hide', () => {
    if (!widgetExplicitlyHidden && !isQuitting && getWidgetAlwaysOnTop()) {
      setTimeout(() => {
        if (widgetWindow && !widgetWindow.isDestroyed() && !widgetExplicitlyHidden && !isQuitting) {
          widgetWindow.showInactive();
          applyWidgetAlwaysOnTop();
        }
      }, 60);
    }
  });

  widgetWindow.on('blur', () => {
    if (!widgetExplicitlyHidden && !isQuitting && getWidgetAlwaysOnTop() && !popupOpen) {
      applyWidgetAlwaysOnTop();
    }
  });

  widgetWindow.on('moved', () => {
    if (isSnappingWidget || !widgetWindow || widgetWindow.isDestroyed()) return;
    const bounds = widgetWindow.getBounds();
    const wa = screen.getDisplayMatching(bounds).workArea;
    let nextX = bounds.x;
    let nextY = bounds.y;

    if (Math.abs(bounds.x - wa.x) <= EDGE_SNAP_PX) {
      nextX = wa.x;
    } else if (Math.abs(bounds.x + bounds.width - (wa.x + wa.width)) <= EDGE_SNAP_PX) {
      nextX = wa.x + wa.width - bounds.width;
    }

    if (Math.abs(bounds.y - wa.y) <= EDGE_SNAP_PX) {
      nextY = wa.y;
    } else if (Math.abs(bounds.y + bounds.height - (wa.y + wa.height)) <= EDGE_SNAP_PX) {
      nextY = wa.y + wa.height - bounds.height;
    }

    if (nextX !== bounds.x || nextY !== bounds.y) {
      isSnappingWidget = true;
      widgetWindow.setPosition(nextX, nextY);
      setTimeout(() => {
        isSnappingWidget = false;
      }, 60);
    }

    applyWidgetAlwaysOnTop();

    const saveX = miniMode
      ? Math.min(
          Math.max(Math.round(nextX + (bounds.width - WIDGET_WIDTH) / 2), wa.x),
          wa.x + wa.width - WIDGET_WIDTH
        )
      : nextX;
    scheduleSaveWidgetPos(saveX, nextY);
  });

  widgetWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      hideWidget();
    }
  });
}

function resizeWidgetForTodo(expanded) {
  todoExpanded = Boolean(expanded);
  widgetMenuOpen = false;
  if (!widgetWindow || widgetWindow.isDestroyed()) return;

  const bounds = widgetWindow.getBounds();
  const workArea = screen.getDisplayMatching(bounds).workArea;
  const expandedH = Math.min(WIDGET_EXPANDED_HEIGHT, Math.max(460, workArea.height - 20));
  const targetWidth = todoExpanded ? WIDGET_EXPANDED_WIDTH : WIDGET_WIDTH;
  const targetHeight = todoExpanded ? expandedH : WIDGET_COMPACT_HEIGHT;

  let targetX = Math.round(bounds.x + (bounds.width - targetWidth) / 2);
  const targetY = bounds.y;
  if (miniMode && todoExpanded) {
    miniMode = false;
    if (miniPeekTimer) {
      clearTimeout(miniPeekTimer);
      miniPeekTimer = null;
    }
    targetX = Math.round(bounds.x + (bounds.width - targetWidth) / 2);
  }

  const nextBounds = clampWindowBounds(workArea, targetWidth, targetHeight, targetX, targetY);

  widgetWindow.setResizable(true);
  widgetWindow.setBounds(nextBounds);
  widgetWindow.setResizable(false);
  applyWidgetAlwaysOnTop();
  broadcastState();
  updateTrayMenu();
}

function setWidgetMenuOpen(open) {
  widgetMenuOpen = Boolean(open);
  if (todoExpanded || miniMode || !widgetWindow || widgetWindow.isDestroyed()) return;

  const bounds = widgetWindow.getBounds();
  const workArea = screen.getDisplayMatching(bounds).workArea;
  const targetHeight = widgetMenuOpen ? WIDGET_MENU_HEIGHT : WIDGET_COMPACT_HEIGHT;
  const nextBounds = clampWindowBounds(workArea, WIDGET_WIDTH, targetHeight, bounds.x, bounds.y);

  widgetWindow.setResizable(true);
  widgetWindow.setBounds(nextBounds);
  widgetWindow.setResizable(false);
  applyWidgetAlwaysOnTop();
}

function stopMiniHoverWatch() {
  if (miniHoverInterval) {
    clearInterval(miniHoverInterval);
    miniHoverInterval = null;
  }
  lastMiniHovered = false;
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    try {
      widgetWindow.webContents.send('widget:mini-hover', false);
    } catch (_err) {}
  }
}

function startMiniHoverWatch() {
  stopMiniHoverWatch();
  miniHoverInterval = setInterval(() => {
    if (!miniMode || !widgetWindow || widgetWindow.isDestroyed() || !widgetWindow.isVisible()) {
      if (lastMiniHovered) {
        lastMiniHovered = false;
        if (widgetWindow && !widgetWindow.isDestroyed()) {
          try {
            widgetWindow.webContents.send('widget:mini-hover', false);
          } catch (_err) {}
        }
      }
      return;
    }
    const pt = screen.getCursorScreenPoint();
    const b = widgetWindow.getBounds();
    const inside = pt.x >= b.x && pt.x <= b.x + b.width && pt.y >= b.y && pt.y <= b.y + b.height;
    if (inside !== lastMiniHovered) {
      lastMiniHovered = inside;
      try {
        widgetWindow.webContents.send('widget:mini-hover', inside);
      } catch (_err) {}
    }
  }, 120);
}

function setWidgetMiniMode(mini) {
  miniMode = Boolean(mini);
  widgetMenuOpen = false;
  if (miniMode) {
    todoExpanded = false;
    startMiniHoverWatch();
  } else {
    stopMiniHoverWatch();
  }
  if (miniPeekTimer) {
    clearTimeout(miniPeekTimer);
    miniPeekTimer = null;
  }
  if (!widgetWindow || widgetWindow.isDestroyed()) return;

  const curBounds = widgetWindow.getBounds();
  const workArea = screen.getDisplayMatching(curBounds).workArea;
  const width = miniMode
    ? WIDGET_MINI_WIDTH
    : todoExpanded
      ? WIDGET_EXPANDED_WIDTH
      : WIDGET_WIDTH;
  const expandedH = Math.min(WIDGET_EXPANDED_HEIGHT, Math.max(460, workArea.height - 20));
  const height = miniMode
    ? WIDGET_MINI_HEIGHT
    : todoExpanded
      ? expandedH
      : WIDGET_COMPACT_HEIGHT;
  const targetX = Math.round(curBounds.x + (curBounds.width - width) / 2);
  const targetY = curBounds.y;
  const nextBounds = clampWindowBounds(workArea, width, height, targetX, targetY);

  widgetWindow.setResizable(true);
  widgetWindow.setBounds(nextBounds);
  widgetWindow.setResizable(false);
  applyWidgetAlwaysOnTop();
  if (!miniMode) {
    scheduleSaveWidgetPos(nextBounds.x, nextBounds.y);
  }
  broadcastState();
  updateTrayMenu();
}

function triggerMiniPeek(emoji = '') {
  if (!miniMode || !widgetWindow || widgetWindow.isDestroyed()) return;
  if (appSettings && appSettings.ui && appSettings.ui.animations === false) return;

  if (miniPeekTimer) {
    clearTimeout(miniPeekTimer);
    miniPeekTimer = null;
  }

  const bounds = widgetWindow.getBounds();
  const deltaH = WIDGET_MINI_PEEK_HEIGHT - WIDGET_MINI_HEIGHT;
  const workArea = screen.getDisplayMatching(bounds).workArea;
  const peekBounds = clampWindowBounds(
    workArea,
    WIDGET_MINI_WIDTH,
    WIDGET_MINI_PEEK_HEIGHT,
    bounds.x,
    bounds.y - deltaH
  );
  widgetWindow.setResizable(true);
  widgetWindow.setBounds(peekBounds);
  widgetWindow.setResizable(false);
  applyWidgetAlwaysOnTop();
  widgetWindow.webContents.send('widget:mini-peek', { active: true, emoji });

  miniPeekTimer = setTimeout(() => {
    miniPeekTimer = null;
    if (!miniMode || !widgetWindow || widgetWindow.isDestroyed()) return;
    widgetWindow.webContents.send('widget:mini-peek', { active: false, emoji: '' });
    setTimeout(() => {
      if (!miniMode || !widgetWindow || widgetWindow.isDestroyed()) return;
      const cur = widgetWindow.getBounds();
      const curWa = screen.getDisplayMatching(cur).workArea;
      const collapsedY = cur.y + (cur.height - WIDGET_MINI_HEIGHT);
      const collapsedBounds = clampWindowBounds(
        curWa,
        WIDGET_MINI_WIDTH,
        WIDGET_MINI_HEIGHT,
        cur.x,
        collapsedY
      );
      widgetWindow.setResizable(true);
      widgetWindow.setBounds(collapsedBounds);
      widgetWindow.setResizable(false);
      applyWidgetAlwaysOnTop();
    }, 240);
  }, 1750);
}

function showWidget() {
  widgetExplicitlyHidden = false;
  if (!widgetWindow || widgetWindow.isDestroyed()) {
    createWidgetWindow();
    return;
  }
  widgetWindow.show();
  widgetWindow.focus();
  applyWidgetAlwaysOnTop();
  if (miniMode) startMiniHoverWatch();
}

function hideWidget() {
  widgetExplicitlyHidden = true;
  stopMiniHoverWatch();
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.hide();
    if (!shownHideNotice && Notification.isSupported()) {
      shownHideNotice = true;
      new Notification({
        title: 'سَعْي',
        body: 'البوصلة مستخبية جنب الساعة ولسه شغّالة',
        icon: getAppIcon(),
        silent: true,
      }).show();
    }
  }
}

function showWindowsNotification(kind, payload) {
  if (!Notification.isSupported()) return;

  let title = '🏝️ وصلت للواحة!';
  let body = '';

  if (kind === 'stand') {
    title = 'قوم حرّك جسمك شوية!';
    body = 'قاعد بقالك نص ساعة — اتمطّع دقيقتين وريّح عينيك وضهرك';
  } else if (kind === 'break-ended') {
    title = 'وقت الواحة خلص! ⏰';
    body = 'انتهت الاستراحة — يلا نكمّل رحلتنا بنشاط 🧭';
  } else if (kind === 'task-timeout') {
    title = 'وقت المحطة خلص!';
    const taskName = payload && payload.task ? payload.task.name : 'المحطة';
    body = `وقت «${taskName}» خلص — ختمتها ولا نزوّد شوية؟`;
  } else if (kind === 'prayer-adhan') {
    const prayer = payload && payload.prayer ? payload.prayer : { nameAr: 'الصلاة', timeText: '' };
    title = `أذان ${prayer.nameAr} دلوقتي 🕌`;
    body = `الساعة ${prayer.timeText} — سيب اللي في إيدك، صلّي وارجع ببركة`;
  } else if (kind === 'prayer-followup') {
    const prayer = payload && payload.prayer ? payload.prayer : { nameAr: 'الصلاة' };
    title = 'طمنّي — صلّيت ولا لسه؟';
    body = `عدّى وقت على أذان ${prayer.nameAr} — لو لسه ما صليتهاش قوم صلّيها في وقتها`;
  } else if (kind === 'adhkar') {
    const content = payload && payload.content ? payload.content : ADHKAR_CONTENT.morning;
    title = content.title;
    body = content.subtitle;
  } else if (kind === 'eod') {
    title = '🏆 ما شاء الله — ختمت محطات اليوم!';
    body =
      payload && payload.title
        ? `ختمت كل محطاتك النهاردة! استراحتك: ${payload.title}`
        : 'ختمت كل محطاتك النهاردة! تستاهل استراحة حلوة 🏝️';
  } else if (kind === 'note-reminder') {
    const note = payload && payload.note ? payload.note : {};
    title = `🔔 تذكير من مذكرة الرحلة: ${note.title || 'ملاحظة سريعة'}`;
    body = String(note.body || '').trim().slice(0, 140) || 'ميعاد التذكير اللي حدّدته وصل دلوقتي';
  } else if (kind === 'reward-choice') {
    title = '🏝️ وصلت للواحة! وقت الاستراحة';
    body =
      payload && payload.taskName
        ? `ختمت «${payload.taskName}» — اختار تذكرة استراحتك دلوقتي`
        : 'عدّت ساعة تركيز كاملة — اختار تذكرة الاستراحة اللي تريّحك';
  } else {
    const reward = payload || { title: 'خد استراحة شوية', sub: '' };
    title = '🏝️ تذكرة الواحة جاهزة!';
    body = `${reward.title}${reward.sub ? ' — ' + reward.sub : ''}`;
  }

  const notif = new Notification({ title, body, icon: getAppIcon(), silent: true });
  notif.on('click', () => {
    if (popupWindow && !popupWindow.isDestroyed()) {
      popupWindow.show();
      popupWindow.focus();
    } else {
      showWidget();
    }
  });
  notif.show();
}

function getAlertDedupKey(kind, payload) {
  if (kind === 'prayer-adhan' || kind === 'prayer-followup') {
    const p = payload && payload.prayer;
    return p ? `${kind}:${p.dateKey}:${p.key}` : kind;
  }
  if (kind === 'adhkar') {
    return `adhkar:${(payload && payload.period) || 'morning'}`;
  }
  if (kind === 'note-reminder') {
    const n = payload && payload.note;
    return n && n.id ? `note:${n.id}` : kind;
  }
  if (kind === 'task-timeout') {
    const t = payload && payload.task;
    return t && t.id ? `task:${t.id}` : kind;
  }
  return kind;
}

function enqueuePopup(kind, payload = null, opts = {}) {
  const dedupKey = getAlertDedupKey(kind, payload);
  const welcomeOpen = Boolean(welcomeWindow && !welcomeWindow.isDestroyed());
  const blockedByStartup = startupGateActive || welcomeOpen || startupWaitingForDua;
  const shouldQueue = !opts.forceImmediate && (popupOpen || blockedByStartup);

  if (!shouldQueue) {
    openPopup(kind, payload);
    return;
  }

  if (alertQueue.some((item) => item.dedupKey === dedupKey)) {
    return;
  }
  alertQueue.push({ kind, payload, dedupKey });
}

function flushAlertQueue() {
  if (popupOpen || startupGateActive || startupWaitingForDua) return;
  if (welcomeWindow && !welcomeWindow.isDestroyed()) return;
  if (alertQueue.length === 0) return;
  const next = alertQueue.shift();
  openPopup(next.kind, next.payload);
}

function advanceStartupFlow() {
  if (isTestMode || miniMode) {
    startupPendingAdhkar = null;
    startupWaitingForDua = false;
    startupGateActive = false;
    pendingShowStartupDua = false;
    broadcastState();
    updateTrayMenu();
    flushAlertQueue();
    return;
  }

  if (startupPendingAdhkar) {
    const nextAdhkar = startupPendingAdhkar;
    startupPendingAdhkar = null;
    startupWaitingForDua = true;
    openPopup('adhkar', nextAdhkar);
    return;
  }

  startupWaitingForDua = false;
  startOpeningDuaFlow();
}

function openPopup(kind, payload = null) {
  popupOpen = true;
  const streak = computeStreak(journal, new Date()).current;
  if (kind === 'stand') {
    currentPopupData = { kind: 'stand' };
  } else if (kind === 'eod') {
    currentPopupData = { kind: 'eod', reward: payload || null, streak };
  } else if (kind === 'task-timeout') {
    currentPopupData = { kind: 'task-timeout', task: payload.task };
  } else if (kind === 'prayer-adhan') {
    currentPopupData = {
      kind: 'prayer-adhan',
      prayer: payload.prayer,
      dua: pickAfterPrayerDua(),
    };
  } else if (kind === 'prayer-followup') {
    currentPopupData = {
      kind: 'prayer-followup',
      prayer: payload.prayer,
      elapsedMins: payload.elapsedMins || 20,
      dua: pickAfterPrayerDua(),
    };
  } else if (kind === 'adhkar') {
    currentPopupData = {
      kind: 'adhkar',
      period: payload.period,
      content: payload.content,
    };
  } else if (kind === 'note-reminder') {
    currentPopupData = {
      kind: 'note-reminder',
      note: payload && payload.note ? payload.note : null,
    };
  } else if (kind === 'reward-choice') {
    currentPopupData = {
      kind: 'reward-choice',
      source: (payload && payload.source) || 'hourly',
      taskName: (payload && payload.taskName) || '',
      streak,
    };
  } else {
    currentPopupData = { kind: 'reward', reward: payload, streak };
  }

  broadcastState();
  updateTrayMenu();
  showWindowsNotification(kind, payload);

  if (kind === 'reward-choice' || kind === 'reward' || kind === 'eod') {
    if (widgetWindow && !widgetWindow.isDestroyed()) {
      widgetWindow.webContents.send('widget:celebrate', { kind });
    }
    if (miniMode) triggerMiniPeek('🎁');
  } else if (kind === 'prayer-adhan' || kind === 'prayer-followup') {
    if (miniMode) triggerMiniPeek('🕌');
  } else if (kind === 'note-reminder') {
    if (miniMode) triggerMiniPeek('🔔');
  }

  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.webContents.send('popup:data', currentPopupData);
    popupWindow.show();
    popupWindow.focus();
    return;
  }

  const workArea = screen.getPrimaryDisplay().workArea;
  const popupBounds = clampWindowBounds(workArea, 486, Math.min(570, workArea.height - 30));

  popupWindow = new BrowserWindow({
    ...popupBounds,
    icon: getAppIcon(),
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    movable: true,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  popupWindow.setAlwaysOnTop(true, 'screen-saver', 2);
  popupWindow.loadFile(path.join(__dirname, 'src', 'popup.html'));

  popupWindow.webContents.once('did-finish-load', () => {
    if (popupWindow && !popupWindow.isDestroyed() && currentPopupData) {
      popupWindow.webContents.send('popup:data', currentPopupData);
    }
  });

  popupWindow.on('closed', () => {
    popupWindow = null;
    popupOpen = false;
    currentPopupData = null;
    broadcastState();
    updateTrayMenu();
    if (startupWaitingForDua) {
      setTimeout(() => advanceStartupFlow(), 260);
    } else if (!startupGateActive) {
      setTimeout(() => flushAlertQueue(), 320);
    }
  });
}

function openSalawatWindow() {
  if (salawatWindow && !salawatWindow.isDestroyed()) {
    salawatWindow.showInactive();
    return;
  }

  const workArea = screen.getPrimaryDisplay().workArea;
  const salawatBounds = clampWindowBounds(
    workArea,
    328,
    226,
    workArea.x + workArea.width - 328 - 12,
    workArea.y + workArea.height - 226 - 16
  );

  salawatWindow = new BrowserWindow({
    ...salawatBounds,
    icon: getAppIcon(),
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    movable: true,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  salawatWindow.setAlwaysOnTop(true, 'screen-saver', 1);
  salawatWindow.loadFile(path.join(__dirname, 'src', 'salawat.html'));

  salawatWindow.once('ready-to-show', () => {
    if (salawatWindow && !salawatWindow.isDestroyed()) {
      salawatWindow.showInactive();
    }
  });

  salawatWindow.on('closed', () => {
    salawatWindow = null;
  });
}

function startOpeningDuaFlow() {
  if (isTestMode || miniMode) {
    startupGateActive = false;
    pendingShowStartupDua = false;
    broadcastState();
    updateTrayMenu();
    return;
  }
  startupGateActive = true;
  if (widgetWindow && !widgetWindow.isDestroyed() && !widgetWindow.webContents.isLoading()) {
    if (!widgetWindow.isVisible()) widgetWindow.showInactive();
    widgetWindow.webContents.send('widget:show-startup-dua');
  } else {
    pendingShowStartupDua = true;
  }
  broadcastState();
  updateTrayMenu();
}

function openWelcomeWindow(mode = 'full') {
  welcomeMode = mode;
  const primaryWa = screen.getPrimaryDisplay().workArea;
  const desiredWidth = mode === 'prayers-only' ? 484 : 540;
  const desiredHeight =
    mode === 'prayers-only'
      ? Math.min(410, primaryWa.height - 30)
      : Math.min(640, primaryWa.height - 30);

  if (welcomeWindow && !welcomeWindow.isDestroyed()) {
    const workArea = screen.getDisplayMatching(welcomeWindow.getBounds()).workArea;
    const bounds = clampWindowBounds(workArea, desiredWidth, desiredHeight);
    welcomeWindow.setMinimumSize(420, mode === 'prayers-only' ? 350 : 500);
    welcomeWindow.setBounds(bounds);
    welcomeWindow.webContents.reload();
    welcomeWindow.show();
    welcomeWindow.focus();
    return;
  }

  const bounds = clampWindowBounds(primaryWa, desiredWidth, desiredHeight);

  welcomeWindow = new BrowserWindow({
    ...bounds,
    icon: getAppIcon(),
    minWidth: 420,
    minHeight: mode === 'prayers-only' ? 350 : 500,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    movable: true,
    resizable: true,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  welcomeWindow.setAlwaysOnTop(true, 'screen-saver', 1);
  welcomeWindow.loadFile(path.join(__dirname, 'src', 'welcome.html'));

  welcomeWindow.on('closed', () => {
    welcomeWindow = null;
    // لو المستخدم قفل نافذة "صليت؟" من غير ما يعلّم على الصلاة الحالية، نأجل المتابعة 15 دقيقة
    const payload = getPrayerPayload();
    if (payload.enabled) {
      const currentPrayer = getCurrentActivePrayer(payload.todayList, Date.now());
      const today = getTodayEntry(false);
      if (currentPrayer && !today.prayersDone[currentPrayer.key]) {
        const fKey = `${currentPrayer.dateKey}:${currentPrayer.key}`;
        prayerFollowUpSnooze.set(fKey, Date.now() + 15 * 60 * 1000);
      }
    }
    if (startupAwaitingWelcomeClose) {
      startupAwaitingWelcomeClose = false;
      setTimeout(() => advanceStartupFlow(), 260);
    } else if (!startupGateActive) {
      setTimeout(() => flushAlertQueue(), 300);
    }
  });
}

function openDashboardWindow(opts = null) {
  if (opts && opts.tab) {
    pendingDashboardNav = opts;
  }
  if (dashboardWindow && !dashboardWindow.isDestroyed()) {
    if (dashboardWindow.isMinimized()) dashboardWindow.restore();
    dashboardWindow.show();
    dashboardWindow.focus();
    if (pendingDashboardNav) {
      dashboardWindow.webContents.send('dashboard:switch-tab', pendingDashboardNav);
      pendingDashboardNav = null;
    }
    return;
  }

  const workArea = screen.getPrimaryDisplay().workArea;
  const dashBounds = clampWindowBounds(
    workArea,
    Math.min(820, workArea.width - 40),
    Math.min(730, workArea.height - 40)
  );

  dashboardWindow = new BrowserWindow({
    ...dashBounds,
    icon: getAppIcon(),
    minWidth: 600,
    minHeight: 520,
    frame: false,
    transparent: false,
    backgroundColor: '#1f7f7a',
    hasShadow: true,
    movable: true,
    resizable: true,
    minimizable: true,
    maximizable: true,
    fullscreenable: false,
    alwaysOnTop: false,
    skipTaskbar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  dashboardWindow.loadFile(path.join(__dirname, 'src', 'dashboard.html'));

  dashboardWindow.webContents.once('did-finish-load', () => {
    if (dashboardWindow && !dashboardWindow.isDestroyed() && pendingDashboardNav) {
      dashboardWindow.webContents.send('dashboard:switch-tab', pendingDashboardNav);
      pendingDashboardNav = null;
    }
  });

  dashboardWindow.on('closed', () => {
    dashboardWindow = null;
  });
}

function openNotesWindow(opts = null) {
  if (opts && typeof opts.editId === 'string' && opts.editId.trim()) {
    pendingNotesFocusId = opts.editId.trim();
  }
  if (notesWindow && !notesWindow.isDestroyed()) {
    if (notesWindow.isMinimized()) notesWindow.restore();
    notesWindow.show();
    notesWindow.focus();
    if (pendingNotesFocusId) {
      notesWindow.webContents.send('notes:focus-edit', pendingNotesFocusId);
      pendingNotesFocusId = null;
    }
    return;
  }

  const workArea = screen.getPrimaryDisplay().workArea;
  const notesBounds = clampWindowBounds(
    workArea,
    Math.min(820, workArea.width - 40),
    Math.min(640, workArea.height - 40)
  );

  notesWindow = new BrowserWindow({
    ...notesBounds,
    icon: getAppIcon(),
    minWidth: 520,
    minHeight: 480,
    frame: false,
    transparent: false,
    backgroundColor: '#1f7f7a',
    hasShadow: true,
    movable: true,
    resizable: true,
    minimizable: true,
    maximizable: true,
    fullscreenable: false,
    alwaysOnTop: false,
    skipTaskbar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  notesWindow.loadFile(path.join(__dirname, 'src', 'notes.html'));

  notesWindow.webContents.once('did-finish-load', () => {
    if (notesWindow && !notesWindow.isDestroyed() && pendingNotesFocusId) {
      notesWindow.webContents.send('notes:focus-edit', pendingNotesFocusId);
      pendingNotesFocusId = null;
    }
  });

  notesWindow.on('closed', () => {
    notesWindow = null;
  });
}

function checkNoteReminders() {
  if (!Array.isArray(notesData) || notesData.length === 0) return;
  if (startupGateActive || startupWaitingForDua || (welcomeWindow && !welcomeWindow.isDestroyed())) {
    return;
  }
  const now = Date.now();
  const due = notesData.find((n) => n && n.reminderAt && !n.reminderFired && n.reminderAt <= now);
  if (!due) return;

  due.reminderFired = true;
  due.updatedAt = now;
  notesData = saveNotes(notesFilePath, notesData);
  broadcastNotes();
  enqueuePopup('note-reminder', { note: { ...due } });
}

function openSettingsWindow() {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    if (settingsWindow.isMinimized()) settingsWindow.restore();
    settingsWindow.show();
    settingsWindow.focus();
    return;
  }

  const workArea = screen.getPrimaryDisplay().workArea;
  const settingsBounds = clampWindowBounds(
    workArea,
    Math.min(720, workArea.width - 40),
    Math.min(760, workArea.height - 30)
  );

  settingsWindow = new BrowserWindow({
    ...settingsBounds,
    icon: getAppIcon(),
    minWidth: 520,
    minHeight: 540,
    frame: false,
    transparent: false,
    backgroundColor: '#1f7f7a',
    hasShadow: true,
    movable: true,
    resizable: true,
    minimizable: true,
    maximizable: true,
    fullscreenable: false,
    alwaysOnTop: false,
    skipTaskbar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  settingsWindow.loadFile(path.join(__dirname, 'src', 'settings.html'));

  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });
}

// =============================================================================
// فحص مواعيد الصلاة وتذكير الأذكار
// =============================================================================
function getCurrentActivePrayer(todayList, nowMs) {
  let latest = null;
  for (const p of todayList || []) {
    if (p.timeMs <= nowMs) {
      latest = p;
    }
  }
  return latest;
}

function checkPrayers() {
  const payload = getPrayerPayload();
  broadcastPrayer();
  broadcastState();
  broadcastTheme(false);

  if (!payload.enabled) return;

  const nowMs = Date.now();
  const remindBeforeMs = (payload.remindBeforeMinutes || 0) * 60 * 1000;
  const today = getTodayEntry(false);

  // 1. تذكير قبل الأذان
  if (remindBeforeMs > 0 && payload.nextPrayer) {
    const np = payload.nextPrayer;
    const preKey = `${np.dateKey}:${np.key}:pre`;
    if (
      np.remainingMs <= remindBeforeMs &&
      np.remainingMs > 60 * 1000 &&
      !firedPrayerAlerts.has(preKey)
    ) {
      firedPrayerAlerts.add(preKey);
      if (Notification.isSupported()) {
        new Notification({
          title: `قرّب موعد صلاة ${np.nameAr}`,
          body: `فاضل ${np.remainingText} على أذان ${np.nameAr} (${np.timeText}) — استعد وتوضأ`,
          silent: false,
        }).show();
      }
    }
  }

  // 2. تنبيه وقت الأذان الفعلي
  for (const p of payload.todayList) {
    const adhanKey = `${p.dateKey}:${p.key}:adhan`;
    const diff = nowMs - p.timeMs;
    if (diff >= 0 && diff < 2 * 60 * 1000 && !firedPrayerAlerts.has(adhanKey)) {
      firedPrayerAlerts.add(adhanKey);
      enqueuePopup('prayer-adhan', { prayer: p });
      return;
    }
  }

  // 3. تذكير أذكار الصباح والمساء حسب مواعيد الفجر والعصر
  if (payload.adhkarEnabled && payload.todayList.length === 5) {
    const [fajr, dhuhr, asr, _maghrib, isha] = payload.todayList;
    const morningKey = `${payload.dateKey}:adhkar:morning`;
    const eveningKey = `${payload.dateKey}:adhkar:evening`;

    const isMorningDue =
      nowMs >= fajr.timeMs + 20 * 60 * 1000 &&
      nowMs < dhuhr.timeMs - 15 * 60 * 1000 &&
      !today.religiousDone['rel-morning-adhkar'] &&
      !firedPrayerAlerts.has(morningKey);

    const isEveningDue =
      nowMs >= asr.timeMs + 15 * 60 * 1000 &&
      nowMs < isha.timeMs &&
      !today.religiousDone['rel-evening-adhkar'] &&
      !firedPrayerAlerts.has(eveningKey);

    if (isMorningDue) {
      firedPrayerAlerts.add(morningKey);
      const adhkarPayload = { period: 'morning', content: ADHKAR_CONTENT.morning };
      if (startupGateActive || startupAwaitingWelcomeClose || (welcomeWindow && !welcomeWindow.isDestroyed())) {
        if (!startupPendingAdhkar) startupPendingAdhkar = adhkarPayload;
        else enqueuePopup('adhkar', adhkarPayload);
      } else {
        enqueuePopup('adhkar', adhkarPayload);
      }
      return;
    }

    if (isEveningDue) {
      firedPrayerAlerts.add(eveningKey);
      const adhkarPayload = { period: 'evening', content: ADHKAR_CONTENT.evening };
      if (startupGateActive || startupAwaitingWelcomeClose || (welcomeWindow && !welcomeWindow.isDestroyed())) {
        if (!startupPendingAdhkar) startupPendingAdhkar = adhkarPayload;
        else enqueuePopup('adhkar', adhkarPayload);
      } else {
        enqueuePopup('adhkar', adhkarPayload);
      }
      return;
    }
  }

  // 4. متابعة تلقائية: "صليت [الصلاة] ولا لسه؟" لو عدّى وقت على الأذان ولسه ما اتعلمتش
  const followUpMins =
    payload.followUpAfterMinutes !== undefined
      ? payload.followUpAfterMinutes
      : appSettings && appSettings.prayer
        ? appSettings.prayer.followUpAfterMinutes ?? 20
        : 20;

  if (
    followUpMins > 0 &&
    !popupOpen &&
    !startupGateActive &&
    !startupWaitingForDua &&
    !(welcomeWindow && !welcomeWindow.isDestroyed())
  ) {
    const currentPrayer = getCurrentActivePrayer(payload.todayList, nowMs);
    if (currentPrayer && !today.prayersDone[currentPrayer.key]) {
      const fKey = `${currentPrayer.dateKey}:${currentPrayer.key}`;
      const dueAt = Math.max(
        currentPrayer.timeMs + followUpMins * 60 * 1000,
        prayerFollowUpSnooze.get(fKey) || 0
      );
      if (nowMs >= dueAt && !dismissedFollowUps.has(fKey)) {
        dismissedFollowUps.add(fKey);
        enqueuePopup('prayer-followup', {
          prayer: currentPrayer,
          elapsedMins: Math.max(1, Math.round((nowMs - currentPrayer.timeMs) / 60000)),
        });
      }
    }
  }
}

// =============================================================================
// أيقونة الـ System Tray والقائمة
// =============================================================================
function updateTrayMenu() {
  if (!tray || tray.isDestroyed()) return;

  const isVisible = widgetWindow && !widgetWindow.isDestroyed() && widgetWindow.isVisible();

  const menu = Menu.buildFromTemplate([
    ...(activeBreak
      ? [
          {
            label: '⏹ إنهاء الاستراحة والرجوع للشغل',
            click: () => stopBreakTimer(),
          },
          { type: 'separator' },
        ]
      : []),
    {
      label: isVisible ? 'إخفاء البوصلة' : 'إظهار البوصلة',
      click: () => (isVisible ? hideWidget() : showWidget()),
    },
    {
      label: miniMode ? 'البوصلة الكاملة' : 'البوصلة المصغّرة',
      click: () => {
        showWidget();
        setWidgetMiniMode(!miniMode);
      },
    },
    {
      label: 'محطات اليوم والورد',
      click: () => {
        showWidget();
        resizeWidgetForTodo(true);
      },
    },
    {
      label: 'تثبيت البوصلة فوق النوافذ',
      type: 'checkbox',
      checked: getWidgetAlwaysOnTop(),
      click: (menuItem) => {
        appSettings = saveAppSettings(appSettingsPath, {
          ...(appSettings || {}),
          ui: {
            ...((appSettings && appSettings.ui) || {}),
            alwaysOnTop: Boolean(menuItem.checked),
          },
        });
        applyWidgetAlwaysOnTop();
        broadcastTheme(true);
        broadcastState();
        updateTrayMenu();
      },
    },
    {
      label: 'إعادة البوصلة لمكانها',
      click: () => {
        showWidget();
        resetWidgetPosition();
      },
    },
    {
      label: '🧭 رحلتي وسجل الإنجاز',
      click: () => openDashboardWindow(),
    },
    {
      label: '📿 الأذكار (الصباح والمساء)',
      click: () => openDashboardWindow({ tab: 'adhkar' }),
    },
    {
      label: '📌 مذكرة الرحلة والتذكيرات',
      click: () => openNotesWindow(),
    },
    {
      label: 'تسجيل الصلوات السريع',
      click: () => openWelcomeWindow('prayers-only'),
    },
    {
      label: 'تخطيط محطات اليوم',
      click: () => openWelcomeWindow('full'),
    },
    { type: 'separator' },
    {
      label: manualPaused ? 'استكمال الرحلة' : 'إيقاف مؤقت',
      click: () => toggleManualPause(),
    },
    {
      label: 'تصفير البوصلة',
      click: () => resetTimerState(),
    },
    { type: 'separator' },
    {
      label: 'إعدادات رحلة سَعْي ومواعيد الصلاة',
      click: () => openSettingsWindow(),
    },
    {
      label: 'تشغيل تلقائي مع الويندوز',
      type: 'checkbox',
      checked: getOpenAtLogin(),
      click: (menuItem) => {
        appSettings = saveAppSettings(appSettingsPath, {
          ...(appSettings || {}),
          ui: {
            ...((appSettings && appSettings.ui) || {}),
            openAtLogin: Boolean(menuItem.checked),
          },
        });
        applyAutoStartSetting();
        updateTrayMenu();
      },
    },
    ...(updater ? [updater.getTrayMenuItem()] : []),
    {
      label: 'تعديل ملف rewards.txt في Notepad',
      click: () => shell.openPath(configPath),
    },
    { type: 'separator' },
    {
      label: 'تجربة: قوم حرّك جسمك',
      click: () => openPopup('stand'),
    },
    {
      label: 'تجربة: عداد الصلاة على النبي ﷺ',
      click: () => openSalawatWindow(),
    },
    {
      label: 'تجربة: تذكرة الواحة',
      click: () => openPopup('reward-choice', { source: 'hourly' }),
    },
    {
      label: 'تجربة: تنبيه الأذان',
      click: () => {
        const p = getPrayerPayload().nextPrayer;
        openPopup('prayer-adhan', { prayer: p });
      },
    },
    {
      label: 'تجربة: تذكير صليت ولا لسه؟',
      click: () => {
        const info = getPrayerPayload();
        const p = getCurrentActivePrayer(info.todayList, Date.now()) || info.nextPrayer;
        openPopup('prayer-followup', { prayer: p, elapsedMins: 20 });
      },
    },
    {
      label: 'تجربة: تذكير أذكار الصباح',
      click: () => openPopup('adhkar', { period: 'morning', content: ADHKAR_CONTENT.morning }),
    },
    {
      label: 'تجربة: تذكير أذكار المساء',
      click: () => openPopup('adhkar', { period: 'evening', content: ADHKAR_CONTENT.evening }),
    },
    {
      label: 'تجربة: وقت المهمة خلص',
      click: () => {
        const undone = getTodayTasks().find((t) => !t.done);
        const demoTask = undone
          ? { ...undone }
          : { id: '__demo__', name: 'مهمة تجريبية', mins: 30, reward: pickReward() };
        openPopup('task-timeout', { task: demoTask });
      },
    },
    {
      label: 'تجربة: إنجاز نهاية اليوم',
      click: () => openPopup('eod'),
    },
    {
      label: 'تجربة: انتهاء وقت الواحة',
      click: () => openPopup('break-ended', { breakInfo: { title: 'استراحة', totalSec: 900 } }),
    },
    { type: 'separator' },
    {
      label: 'خروج',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(menu);
}

function createTray() {
  const icon = createTrayIcon(nativeImage);
  tray = new Tray(icon);
  tray.setToolTip('سَعْي · 0:00:00');

  tray.on('click', () => {
    if (widgetWindow && !widgetWindow.isDestroyed() && widgetWindow.isVisible()) {
      hideWidget();
    } else {
      showWidget();
    }
    updateTrayMenu();
  });

  updateTrayMenu();
}

// =============================================================================
// منطق التحكم في التايمر والمهام
// =============================================================================
function toggleManualPause() {
  if (startupGateActive) {
    startupGateActive = false;
    startupWaitingForDua = false;
    startupPendingAdhkar = null;
    pendingShowStartupDua = false;
    manualPaused = false;
    broadcastState();
    updateTrayMenu();
    flushAlertQueue();
    return;
  } else {
    manualPaused = !manualPaused;
  }
  broadcastState();
  updateTrayMenu();
}

function startBreakTimer(payload = {}) {
  const cfg = configPath ? loadConfig(configPath) : { breakMinutes: 15 };
  const rawMins = Number(payload && payload.mins);
  const mins = Number.isFinite(rawMins) && rawMins > 0
    ? Math.max(1, Math.min(120, Math.round(rawMins)))
    : (cfg.breakMinutes || 15);
  const totalSec = isTestMode ? 8 : Math.round(mins * 60);
  const title = String((payload && payload.title) || 'استراحة').trim().slice(0, 50) || 'استراحة';
  const icon = String((payload && payload.icon) || 'tea').trim();

  activeBreak = {
    title,
    icon,
    totalSec,
    remainingSec: totalSec,
  };
  manualPaused = false;
  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.close();
  }
  broadcastState();
  updateTrayMenu();
}

function stopBreakTimer() {
  if (!activeBreak) return;
  activeBreak = null;
  broadcastState();
  updateTrayMenu();
}

function resetTimerState() {
  const prevElapsed = elapsedSeconds;
  elapsedSeconds = 0;
  activeBreak = null;
  lastStandAt = 0;
  lastRewardAt = 0;
  const { salawatIntervalSec } = getIntervals();
  nextSalawatAt = isTestMode ? 6 : Math.round(salawatIntervalSec / 2);
  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.close();
  }
  broadcastState();
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.webContents.send('timer:reset-anim', { fromSeconds: prevElapsed });
  }
  if (miniMode) {
    triggerMiniPeek('↺');
  }
}

function startTimerLoop() {
  if (tickInterval) clearInterval(tickInterval);

  tickInterval = setInterval(() => {
    const today = getTodayEntry(true);

    if (manualPaused || popupOpen || startupGateActive) {
      return;
    }

    if (activeBreak) {
      activeBreak.remainingSec = Math.max(0, activeBreak.remainingSec - 1);
      if (activeBreak.remainingSec <= 0) {
        const finishedBreak = { ...activeBreak };
        activeBreak = null;
        broadcastState();
        updateTrayMenu();
        openPopup('break-ended', { breakInfo: finishedBreak });
      } else {
        broadcastState();
      }
      return;
    }

    elapsedSeconds += 1;
    today.workSeconds += 1;

    if (journey) {
      focusSecondsRemainder += 1;
      if (focusSecondsRemainder >= 60) {
        focusSecondsRemainder -= 60;
        const streakNow = computeStreak(journal, new Date()).current;
        awardFocusMinutes(journey, 1, journal, streakNow, currentDateKey);
        journey = saveJourney(journeyPath, journey);
        broadcastJourneyUpdate();
      }
    }

    const { standIntervalSec, rewardIntervalSec, salawatIntervalSec } = getIntervals();

    if (appSettings && appSettings.salawat && appSettings.salawat.enabled) {
      if (elapsedSeconds >= nextSalawatAt) {
        nextSalawatAt = elapsedSeconds + salawatIntervalSec;
        openSalawatWindow();
      }
    }

    if (activeTaskId) {
      const activeTask = today.tasks.find((t) => t.id === activeTaskId && !t.done);
      if (!activeTask) {
        activeTaskId = null;
      } else {
        const step = isTestMode ? Math.max(1, Math.ceil((activeTask.mins * 60) / 10)) : 1;
        activeTask.remainingSec = Math.max(0, activeTask.remainingSec - step);
        broadcastTasks();

        if (activeTask.remainingSec <= 0) {
          activeTaskId = null;
          saveJournal(journalPath, journal);
          broadcastTasks();
          broadcastState();
          broadcastJournalUpdate();
          openPopup('task-timeout', { task: { ...activeTask } });
          return;
        }
      }
    }

    journalSaveCounter += 1;
    if (journalSaveCounter >= 30) {
      journalSaveCounter = 0;
      saveJournal(journalPath, journal);
    }

    broadcastState();

    if (elapsedSeconds - lastRewardAt >= rewardIntervalSec) {
      lastRewardAt = elapsedSeconds;
      lastStandAt = elapsedSeconds;
      openPopup('reward-choice', { source: 'hourly' });
      return;
    }

    if (elapsedSeconds - lastStandAt >= standIntervalSec) {
      lastStandAt = elapsedSeconds;
      openPopup('stand');
    }
  }, 1000);
}

// =============================================================================
// استقبال الرسائل من الواجهة (IPC Handlers)
// =============================================================================
ipcMain.handle('timer:get-state', () => buildStateSnapshot());
ipcMain.on('timer:toggle-pause', () => toggleManualPause());
ipcMain.on('timer:reset', () => resetTimerState());
ipcMain.on('timer:start-break', (_event, payload) => startBreakTimer(payload));
ipcMain.on('timer:stop-break', () => stopBreakTimer());
ipcMain.on('widget:hide', () => {
  hideWidget();
  updateTrayMenu();
});
ipcMain.on('app:quit', () => {
  isQuitting = true;
  app.quit();
});
ipcMain.on('widget:set-mini-mode', (_event, mini) => {
  setWidgetMiniMode(mini);
});
ipcMain.on('widget:set-todo-expanded', (_event, expanded) => {
  resizeWidgetForTodo(expanded);
});
ipcMain.on('widget:set-menu-open', (_event, open) => {
  setWidgetMenuOpen(open);
});
ipcMain.on('widget:reset-position', () => {
  resetWidgetPosition();
});

ipcMain.handle('ui:get-theme', () => resolveTheme());
ipcMain.handle('ui:toggle-theme', () => {
  const current = resolveTheme();
  const nextTheme = current.resolvedTheme === 'dark' ? 'light' : 'dark';
  appSettings = saveAppSettings(appSettingsPath, {
    ...(appSettings || {}),
    ui: {
      ...((appSettings && appSettings.ui) || {}),
      theme: nextTheme,
    },
  });
  return broadcastTheme(true);
});
ipcMain.handle('ui:toggle-always-on-top', () => {
  const nextOnTop = !getWidgetAlwaysOnTop();
  appSettings = saveAppSettings(appSettingsPath, {
    ...(appSettings || {}),
    ui: {
      ...((appSettings && appSettings.ui) || {}),
      alwaysOnTop: nextOnTop,
    },
  });
  applyWidgetAlwaysOnTop();
  const info = broadcastTheme(true);
  broadcastState();
  updateTrayMenu();
  return info;
});

ipcMain.handle('updater:get-state', () =>
  updater ? updater.getState() : { supported: false, status: 'idle', currentVersion: app.getVersion(), latestVersion: null, progress: 0, message: '' }
);
ipcMain.handle('updater:check', () =>
  updater ? updater.checkForUpdates(true) : { ok: false, reason: 'unavailable' }
);
ipcMain.on('updater:install', () => {
  if (updater) updater.installNow();
});

ipcMain.on('startup:dua-done', () => {
  if (startupGateActive) {
    startupGateActive = false;
    startupWaitingForDua = false;
    pendingShowStartupDua = false;
    broadcastState();
    updateTrayMenu();
    setTimeout(() => flushAlertQueue(), 300);
  }
});

ipcMain.on('settings:open', () => openSettingsWindow());
ipcMain.on('settings:minimize', () => {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.minimize();
  }
});
ipcMain.on('settings:close', () => {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.close();
  }
});

ipcMain.on('config:open', () => shell.openPath(configPath));
ipcMain.handle('config:get', () => loadConfig(configPath));
ipcMain.handle('config:save', (_event, newConfig) => {
  saveConfig(configPath, newConfig);
  broadcastState();
  broadcastConfig();
  return { ok: true, config: loadConfig(configPath) };
});

// --- إعدادات الصلاة والأذكار والصلاة على النبي ---
ipcMain.handle('app-settings:get', () => appSettings);
ipcMain.handle('app-settings:save', (_event, nextSettings) => {
  const existingPos = appSettings && appSettings.ui && appSettings.ui.widgetPos;
  const mergedUi = {
    ...((nextSettings && nextSettings.ui) || {}),
  };
  if (mergedUi.widgetPos === undefined && existingPos) {
    mergedUi.widgetPos = existingPos;
  }
  appSettings = saveAppSettings(appSettingsPath, {
    ...(nextSettings || {}),
    ui: mergedUi,
  });
  firedPrayerAlerts.clear();
  prayerFollowUpSnooze.clear();
  dismissedFollowUps.clear();
  applyWidgetAlwaysOnTop();
  applyAutoStartSetting();
  checkPrayers();
  broadcastTheme(true);
  broadcastState();
  updateTrayMenu();
  return { ok: true, settings: appSettings };
});

ipcMain.handle('prayer:get-info', () => getPrayerPayload());
ipcMain.handle('prayer:preview', (_event, prayerSettings) =>
  getPrayerSchedule(new Date(), prayerSettings && typeof prayerSettings === 'object' ? prayerSettings : {})
);
ipcMain.on('stand:snooze', (_event, mins = 5) => {
  const { standIntervalSec } = getIntervals();
  const snoozeSec = isTestMode
    ? 10
    : Math.max(60, Math.min(1800, Math.round((Number(mins) || 5) * 60)));
  lastStandAt = elapsedSeconds - Math.max(0, standIntervalSec - snoozeSec);
  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.close();
  }
  broadcastState();
});

ipcMain.on('prayer:snooze-followup', (_event, payload) => {
  const key = isValidDateKey(payload && payload.dateKey) ? payload.dateKey : currentDateKey;
  const prayerKey = payload && payload.prayerKey;
  const mins = Math.max(1, Math.min(180, Number(payload && payload.mins) || 15));
  if (prayerKey) {
    const fKey = `${key}:${prayerKey}`;
    dismissedFollowUps.delete(fKey);
    prayerFollowUpSnooze.set(fKey, Date.now() + mins * 60 * 1000);
  }
  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.close();
  }
});

// --- عداد الصلاة على النبي ﷺ ---
ipcMain.on('salawat:complete', (_event, count) => {
  const num = Math.max(1, Math.min(100, Number(count) || 10));
  const today = getTodayEntry(false);
  today.salawatCount += num;
  saveJournal(journalPath, journal);
  broadcastJournalUpdate();
});
ipcMain.on('salawat:close', () => {
  if (salawatWindow && !salawatWindow.isDestroyed()) {
    salawatWindow.close();
  }
});

// --- رسالة بداية اليوم وتشيك الصلاة ---
ipcMain.handle('welcome:get-data', () => {
  const today = getTodayEntry(false);
  const weekStartKey = getWeekStartKey(new Date());
  return {
    mode: welcomeMode,
    dateKey: currentDateKey,
    tasks: today.tasks,
    prayersDone: today.prayersDone,
    weeklyGoal: ensureWeeklyGoal(journal, weekStartKey),
    prayer: getPrayerPayload(),
    duaSample: pickAfterPrayerDua(),
  };
});
ipcMain.on('welcome:close', () => {
  if (welcomeWindow && !welcomeWindow.isDestroyed()) {
    welcomeWindow.close();
  }
});

// --- الملاحظات والتذكيرات (Notes & Reminders) ---
ipcMain.handle('notes:get', () => sortNotes(notesData));

ipcMain.handle('notes:add', (_event, payload) => {
  const now = Date.now();
  const candidate = sanitizeNote({
    ...(payload && typeof payload === 'object' ? payload : {}),
    id: `note-${now}-${Math.random().toString(36).slice(2, 7)}`,
    reminderFired: false,
    createdAt: now,
    updatedAt: now,
  });
  if (!candidate) {
    return { ok: false, error: 'اكتب عنوان أو نص للملاحظة الأول' };
  }
  notesData = saveNotes(notesFilePath, [candidate, ...notesData]);
  broadcastNotes();
  return { ok: true, note: candidate, notes: notesData };
});

ipcMain.handle('notes:update', (_event, payload) => {
  if (!payload || typeof payload !== 'object' || !payload.id) {
    return { ok: false, error: 'معرّف الملاحظة غير صالح' };
  }
  const idx = notesData.findIndex((n) => n.id === payload.id);
  if (idx === -1) {
    return { ok: false, error: 'الملاحظة غير موجودة' };
  }
  const prev = notesData[idx];
  const now = Date.now();
  const hasReminderKey = Object.prototype.hasOwnProperty.call(payload, 'reminderAt');
  const nextRem = hasReminderKey ? payload.reminderAt : prev.reminderAt;
  let nextFired = prev.reminderFired;
  if (hasReminderKey) {
    const parsedRem = nextRem === null || nextRem === undefined || nextRem === '' ? null : Number(nextRem);
    if (!parsedRem || !Number.isFinite(parsedRem)) {
      nextFired = false;
    } else if (parsedRem !== prev.reminderAt) {
      nextFired = false;
    }
  }
  if (Object.prototype.hasOwnProperty.call(payload, 'reminderFired')) {
    nextFired = Boolean(payload.reminderFired);
  }
  const merged = sanitizeNote({
    ...prev,
    title: Object.prototype.hasOwnProperty.call(payload, 'title') ? payload.title : prev.title,
    body: Object.prototype.hasOwnProperty.call(payload, 'body') ? payload.body : prev.body,
    color: Object.prototype.hasOwnProperty.call(payload, 'color') ? payload.color : prev.color,
    pinned: Object.prototype.hasOwnProperty.call(payload, 'pinned') ? payload.pinned : prev.pinned,
    reminderAt: nextRem,
    reminderFired: nextFired,
    updatedAt: now,
  });
  if (!merged) {
    return { ok: false, error: 'الملاحظة مينفعش تبقى فاضية' };
  }
  const nextList = notesData.slice();
  nextList[idx] = merged;
  notesData = saveNotes(notesFilePath, nextList);
  broadcastNotes();
  return { ok: true, note: merged, notes: notesData };
});

ipcMain.handle('notes:delete', (_event, id) => {
  notesData = saveNotes(
    notesFilePath,
    notesData.filter((n) => n.id !== id)
  );
  broadcastNotes();
  return { ok: true, notes: notesData };
});

ipcMain.on('notes:snooze-reminder', (_event, payload) => {
  const id = payload && payload.id;
  const rawMins = Number(payload && payload.mins);
  const mins = Math.max(1, Math.min(1440, Number.isFinite(rawMins) ? Math.round(rawMins) : 10));
  const idx = notesData.findIndex((n) => n.id === id);
  if (idx !== -1) {
    const now = Date.now();
    const nextList = notesData.slice();
    nextList[idx] = {
      ...nextList[idx],
      reminderAt: now + mins * 60 * 1000,
      reminderFired: false,
      updatedAt: now,
    };
    notesData = saveNotes(notesFilePath, nextList);
    broadcastNotes();
  }
  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.close();
  }
});

ipcMain.on('notes:ack-reminder', (_event, id) => {
  const idx = notesData.findIndex((n) => n.id === id);
  if (idx !== -1) {
    const now = Date.now();
    const nextList = notesData.slice();
    nextList[idx] = {
      ...nextList[idx],
      reminderFired: true,
      updatedAt: now,
    };
    notesData = saveNotes(notesFilePath, nextList);
    broadcastNotes();
  }
  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.close();
  }
});

ipcMain.on('notes:open', (_event, opts) => openNotesWindow(opts));
ipcMain.on('notes:minimize', () => {
  if (notesWindow && !notesWindow.isDestroyed()) notesWindow.minimize();
});
ipcMain.on('notes:close', () => {
  if (notesWindow && !notesWindow.isDestroyed()) notesWindow.close();
});

// --- الداشبورد الأسبوعي، سجل الأيام (Checkbox)، والجزء الديني ---
ipcMain.on('dashboard:open', (_event, opts) => openDashboardWindow(opts));
ipcMain.on('dashboard:minimize', () => {
  if (dashboardWindow && !dashboardWindow.isDestroyed()) {
    dashboardWindow.minimize();
  }
});
ipcMain.on('dashboard:close', () => {
  if (dashboardWindow && !dashboardWindow.isDestroyed()) {
    dashboardWindow.close();
  }
});

ipcMain.handle('journal:get-weekly', (_event, weekOffset = 0) =>
  getWeeklySummary(journal, weekOffset, new Date())
);

ipcMain.handle('journal:get-day', (_event, dateKey) => {
  const key = isValidDateKey(dateKey) ? dateKey : currentDateKey;
  return getDaySnapshot(journal, key, new Date());
});

ipcMain.handle('journal:toggle-prayer', (_event, payload) => {
  const key = isValidDateKey(payload && payload.dateKey) ? payload.dateKey : currentDateKey;
  const prayerKey = payload && payload.prayerKey;
  const done = Boolean(payload && payload.done);
  const day = ensureDay(journal, key);

  if (prayerKey && Object.prototype.hasOwnProperty.call(day.prayersDone, prayerKey)) {
    day.prayersDone[prayerKey] = done;
    saveJournal(journalPath, journal);
    if (done && journey) {
      const streakNow = computeStreak(journal, new Date()).current;
      awardPrayerDone(journey, key, prayerKey, journal, streakNow);
      journey = saveJourney(journeyPath, journey);
      broadcastJourneyUpdate();
      broadcastState();
    }
    broadcastJournalUpdate();
  }

  return {
    ok: true,
    snapshot: getDaySnapshot(journal, key, new Date()),
    dua: done ? pickAfterPrayerDua() : '',
  };
});

ipcMain.handle('journal:toggle-religious', (_event, payload) => {
  const key = isValidDateKey(payload && payload.dateKey) ? payload.dateKey : currentDateKey;
  const templateId = payload && payload.templateId;
  const done = Boolean(payload && payload.done);
  const day = ensureDay(journal, key);

  if (typeof templateId === 'string' && templateId.trim()) {
    day.religiousDone[templateId.trim()] = done;
    saveJournal(journalPath, journal);
    if (done && journey) {
      const streakNow = computeStreak(journal, new Date()).current;
      awardAdhkarDone(journey, key, templateId.trim(), journal, streakNow);
      journey = saveJourney(journeyPath, journey);
      broadcastJourneyUpdate();
      broadcastState();
    }
    broadcastJournalUpdate();
  }

  return getDaySnapshot(journal, key, new Date());
});

ipcMain.handle('journal:toggle-task', (_event, payload) => {
  const key = isValidDateKey(payload && payload.dateKey) ? payload.dateKey : currentDateKey;
  const taskId = payload && payload.taskId;
  const done = Boolean(payload && payload.done);
  const day = ensureDay(journal, key);
  const target = day.tasks.find((t) => t.id === taskId);

  if (target) {
    target.done = done;
    if (done) {
      target.remainingSec = 0;
      if (key === currentDateKey && activeTaskId === taskId) {
        activeTaskId = null;
      }
      if (journey) {
        const streakNow = computeStreak(journal, new Date()).current;
        awardTaskDone(journey, key, taskId, journal, streakNow);
        journey = saveJourney(journeyPath, journey);
        broadcastJourneyUpdate();
      }
    } else if (!target.remainingSec || target.remainingSec <= 0) {
      target.remainingSec = target.mins * 60;
    }
    saveJournal(journalPath, journal);
    if (key === currentDateKey) {
      broadcastTasks();
      broadcastState();
    }
    broadcastJournalUpdate();
  }

  return getDaySnapshot(journal, key, new Date());
});

ipcMain.handle('journal:add-religious-template', (_event, rawName) => {
  const name = String(rawName || '').trim();
  if (!name) return journal.religiousTemplates;

  if (!Array.isArray(journal.religiousTemplates)) {
    journal.religiousTemplates = [];
  }
  journal.religiousTemplates.push({
    id: `rel-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name,
  });
  saveJournal(journalPath, journal);
  broadcastJournalUpdate();
  return journal.religiousTemplates;
});

ipcMain.handle('journal:delete-religious-template', (_event, id) => {
  if (Array.isArray(journal.religiousTemplates)) {
    journal.religiousTemplates = journal.religiousTemplates.filter((item) => item.id !== id);
    saveJournal(journalPath, journal);
    broadcastJournalUpdate();
  }
  return journal.religiousTemplates || [];
});

ipcMain.handle('journal:rename-religious-template', (_event, payload) => {
  const id = payload && payload.id;
  const name = String((payload && payload.name) || '').trim();
  if (id && name && Array.isArray(journal.religiousTemplates)) {
    const target = journal.religiousTemplates.find((item) => item.id === id);
    if (target) {
      target.name = name;
      saveJournal(journalPath, journal);
      broadcastJournalUpdate();
    }
  }
  return journal.religiousTemplates || [];
});

ipcMain.handle('adhkar:get-library', () => ADHKAR_LIBRARY);

ipcMain.handle('adhkar:mark-done', (_event, period) => {
  const p = period === 'evening' ? 'evening' : 'morning';
  const content = ADHKAR_CONTENT[p];
  const today = getTodayEntry(false);
  today.religiousDone[content.id] = true;
  saveJournal(journalPath, journal);
  if (journey) {
    const streakNow = computeStreak(journal, new Date()).current;
    awardAdhkarDone(journey, currentDateKey, content.id, journal, streakNow);
    journey = saveJourney(journeyPath, journey);
    broadcastJourneyUpdate();
    broadcastState();
  }
  broadcastJournalUpdate();
  return { ok: true, dua: content.dua };
});

// --- رحلة سَعْي وجواز السفر ومتجر الإنجاز ---
ipcMain.handle('journey:get', () => {
  if (!journey) return null;
  const streakNow = computeStreak(journal, new Date()).current;
  const newly = syncDerivedStamps(journey, journal, streakNow, currentDateKey);
  if (newly.length > 0) journey = saveJourney(journeyPath, journey);
  return buildJourneySummary(journey, streakNow);
});

ipcMain.handle('journey:buy', (_event, itemId) => {
  if (!journey) return { ok: false, error: 'بيانات الرحلة غير جاهزة' };
  const res = buyShopItem(journey, String(itemId || ''));
  if (!res.ok) return res;
  journey = saveJourney(journeyPath, journey);
  const streakNow = computeStreak(journal, new Date()).current;
  const summary = buildJourneySummary(journey, streakNow);
  broadcastJourneyUpdate();
  broadcastState();
  broadcastTheme(true);
  return { ok: true, item: res.item, journey: summary };
});

ipcMain.handle('journey:equip-title', (_event, titleText) => {
  if (!journey) return { ok: false, error: 'بيانات الرحلة غير جاهزة' };
  const res = equipTitle(journey, titleText);
  if (!res.ok) return res;
  journey = saveJourney(journeyPath, journey);
  const streakNow = computeStreak(journal, new Date()).current;
  const summary = buildJourneySummary(journey, streakNow);
  broadcastJourneyUpdate();
  broadcastState();
  return { ok: true, equippedTitle: res.equippedTitle, journey: summary };
});

ipcMain.handle('journey:save-passport-png', async (_event, dataUrl) => {
  try {
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/png;base64,')) {
      return { ok: false, error: 'صيغة الصورة غير صالحة' };
    }
    const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
    const buf = Buffer.from(base64, 'base64');
    if (buf.length === 0 || buf.length > 12 * 1024 * 1024) {
      return { ok: false, error: 'حجم الصورة غير مناسب' };
    }
    const defaultName = `Sa3y-Passport-${currentDateKey}.png`;
    const parent = dashboardWindow && !dashboardWindow.isDestroyed() ? dashboardWindow : undefined;
    const { canceled, filePath } = await dialog.showSaveDialog(parent, {
      title: 'حفظ بطاقة جواز سفر سَعْي',
      defaultPath: path.join(app.getPath('pictures'), defaultName),
      filters: [{ name: 'PNG Image', extensions: ['png'] }],
    });
    if (canceled || !filePath) return { ok: false, canceled: true };
    fs.writeFileSync(filePath, buf);
    return { ok: true, filePath };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : 'تعذّر حفظ الصورة' };
  }
});

ipcMain.handle('journal:get-weekly-goal', () => {
  const weekStartKey = getWeekStartKey(new Date());
  return ensureWeeklyGoal(journal, weekStartKey);
});

ipcMain.handle('journal:save-weekly-goal', (_event, payload) => {
  const weekStartKey = isValidDateKey(payload && payload.weekStartKey)
    ? payload.weekStartKey
    : getWeekStartKey(new Date());
  if (!journal.weeklyGoals || typeof journal.weeklyGoals !== 'object') {
    journal.weeklyGoals = {};
  }
  const cleanGoal = {
    text: String((payload && payload.text) || '').trim().slice(0, 120),
    done: Boolean(payload && payload.done),
  };
  journal.weeklyGoals[weekStartKey] = cleanGoal;
  saveJournal(journalPath, journal);
  broadcastWeeklyGoal();
  broadcastJournalUpdate();
  return cleanGoal;
});

// --- إدارة مهام الشغل ومؤقت كل مهمة ---
ipcMain.handle('tasks:get', () => getTodayTasks());

ipcMain.handle('tasks:add', (_event, payload) => {
  const name = String((payload && payload.name) || '').trim().slice(0, 80);
  const key = isValidDateKey(payload && payload.dateKey) ? payload.dateKey : currentDateKey;
  const day = ensureDay(journal, key);
  if (!name) return day.tasks;

  const parsedMins = parseInt(payload && payload.mins, 10);
  const mins = Math.max(1, Math.min(600, Number.isFinite(parsedMins) ? parsedMins : 30));
  const reward = sanitizeTaskReward(payload && payload.reward);
  const rawCat = typeof (payload && payload.category) === 'string' ? payload.category.trim() : '';
  const category = ['study', 'work', 'personal'].includes(rawCat) ? rawCat : '';

  const newTask = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    mins,
    remainingSec: mins * 60,
    done: false,
    reward,
    category,
    subtasks: [],
  };

  day.tasks.push(newTask);
  saveJournal(journalPath, journal);
  if (key === currentDateKey) {
    broadcastTasks();
    broadcastState();
  }
  broadcastJournalUpdate();
  return day.tasks;
});

ipcMain.handle('tasks:start-timer', (_event, id) => {
  const today = getTodayEntry(false);
  const target = today.tasks.find((t) => t.id === id && !t.done);
  if (!target) return today.tasks;

  if (!target.remainingSec || target.remainingSec <= 0) {
    target.remainingSec = target.mins * 60;
  }

  activeTaskId = target.id;
  let releasedGate = false;
  if (startupGateActive) {
    startupGateActive = false;
    startupWaitingForDua = false;
    startupPendingAdhkar = null;
    pendingShowStartupDua = false;
    releasedGate = true;
  }
  if (manualPaused) {
    manualPaused = false;
  }

  saveJournal(journalPath, journal);
  broadcastTasks();
  broadcastState();
  updateTrayMenu();
  if (releasedGate) flushAlertQueue();
  return today.tasks;
});

ipcMain.handle('tasks:stop-timer', () => {
  const today = getTodayEntry(false);
  activeTaskId = null;
  saveJournal(journalPath, journal);
  broadcastTasks();
  broadcastState();
  return today.tasks;
});

ipcMain.handle('tasks:extend', (_event, payload) => {
  const today = getTodayEntry(false);
  const id = payload && payload.id;
  const parsedExtra = parseInt(payload && payload.extraMins, 10);
  const extraMins = Math.max(1, Math.min(180, Number.isFinite(parsedExtra) ? parsedExtra : 10));
  const target = today.tasks.find((t) => t.id === id && !t.done);
  if (!target) return today.tasks;

  const base = target.remainingSec > 0 ? target.remainingSec : 0;
  target.remainingSec = base + extraMins * 60;
  activeTaskId = target.id;

  saveJournal(journalPath, journal);
  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.close();
  }
  broadcastTasks();
  broadcastState();
  return today.tasks;
});

ipcMain.handle('tasks:finish', (_event, id) => {
  const today = getTodayEntry(false);
  const target = today.tasks.find((t) => t.id === id);
  if (!target || target.done) return today.tasks;

  target.done = true;
  target.remainingSec = 0;
  if (activeTaskId === id) {
    activeTaskId = null;
  }

  saveJournal(journalPath, journal);
  if (journey) {
    const streakNow = computeStreak(journal, new Date()).current;
    awardTaskDone(journey, currentDateKey, id, journal, streakNow);
    journey = saveJourney(journeyPath, journey);
    broadcastJourneyUpdate();
  }
  broadcastTasks();
  broadcastState();
  broadcastJournalUpdate();

  const taskReward = target.reward || null;
  const allDone = today.tasks.length > 0 && today.tasks.every((t) => t.done);

  if (allDone) {
    openPopup('eod', taskReward);
  } else if (taskReward) {
    openPopup('reward', taskReward);
  } else {
    openPopup('reward-choice', { source: 'task', taskName: target.name });
  }

  return today.tasks;
});

ipcMain.handle('tasks:delete', (_event, payload) => {
  const id = typeof payload === 'string' ? payload : payload && payload.id;
  const key =
    typeof payload === 'object' && payload && isValidDateKey(payload.dateKey)
      ? payload.dateKey
      : currentDateKey;
  const day = ensureDay(journal, key);
  if (key === currentDateKey && activeTaskId === id) {
    activeTaskId = null;
  }
  day.tasks = day.tasks.filter((t) => t.id !== id);
  saveJournal(journalPath, journal);
  if (key === currentDateKey) {
    broadcastTasks();
    broadcastState();
  }
  broadcastJournalUpdate();
  return day.tasks;
});

ipcMain.handle('tasks:rename', (_event, payload) => {
  const key = isValidDateKey(payload && payload.dateKey) ? payload.dateKey : currentDateKey;
  const taskId = payload && payload.taskId;
  const name = String((payload && payload.name) || '').trim().slice(0, 80);
  const day = ensureDay(journal, key);

  if (taskId && name) {
    const target = day.tasks.find((t) => t.id === taskId);
    if (target) {
      target.name = name;
      saveJournal(journalPath, journal);
      if (key === currentDateKey) {
        broadcastTasks();
        broadcastState();
      }
      broadcastJournalUpdate();
    }
  }
  return day.tasks;
});

ipcMain.handle('tasks:add-subtask', (_event, payload) => {
  const today = getTodayEntry(false);
  const taskId = payload && payload.taskId;
  const text = String((payload && payload.text) || '').trim().slice(0, 80);
  const target = today.tasks.find((t) => t.id === taskId);
  if (target && text) {
    if (!Array.isArray(target.subtasks)) target.subtasks = [];
    if (target.subtasks.length < 15) {
      target.subtasks.push({
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text,
        done: false,
      });
      saveJournal(journalPath, journal);
      broadcastTasks();
      broadcastJournalUpdate();
    }
  }
  return today.tasks;
});

ipcMain.handle('tasks:toggle-subtask', (_event, payload) => {
  const today = getTodayEntry(false);
  const taskId = payload && payload.taskId;
  const subId = payload && payload.subId;
  const target = today.tasks.find((t) => t.id === taskId);
  if (target && Array.isArray(target.subtasks)) {
    const sub = target.subtasks.find((s) => s.id === subId);
    if (sub) {
      sub.done = Boolean(payload && payload.done);
      saveJournal(journalPath, journal);
      broadcastTasks();
      broadcastJournalUpdate();
    }
  }
  return today.tasks;
});

ipcMain.handle('tasks:delete-subtask', (_event, payload) => {
  const today = getTodayEntry(false);
  const taskId = payload && payload.taskId;
  const subId = payload && payload.subId;
  const target = today.tasks.find((t) => t.id === taskId);
  if (target && Array.isArray(target.subtasks)) {
    target.subtasks = target.subtasks.filter((s) => s.id !== subId);
    saveJournal(journalPath, journal);
    broadcastTasks();
    broadcastJournalUpdate();
  }
  return today.tasks;
});

ipcMain.handle('tasks:clear', () => {
  const today = getTodayEntry(false);
  activeTaskId = null;
  today.tasks = [];
  saveJournal(journalPath, journal);
  if (journey) {
    const streakNow = computeStreak(journal, new Date()).current;
    awardTaskDone(journey, currentDateKey, id, journal, streakNow);
    journey = saveJourney(journeyPath, journey);
    broadcastJourneyUpdate();
  }
  broadcastTasks();
  broadcastState();
  broadcastJournalUpdate();
  return today.tasks;
});

// --- نافذة التنبيه ---
ipcMain.handle('popup:get-data', () => currentPopupData);
ipcMain.handle('popup:get-rewards-list', () => loadConfig(configPath).rewards);
ipcMain.handle('popup:another-reward', () => {
  const nextReward = pickReward(true);
  currentPopupData = { kind: 'reward', reward: nextReward };
  return nextReward;
});
ipcMain.on('popup:close', () => {
  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.close();
  }
});

// =============================================================================
// دورة حياة التطبيق
// =============================================================================
app.whenReady().then(() => {
  migrateLegacyUserData();
  configPath = getConfigPath(app);
  appSettingsPath = getAppSettingsPath(app);
  journalPath = getJournalPath(app);
  journeyPath = getJourneyPath(app);
  notesFilePath = getNotesPath(app);

  appSettings = loadAppSettings(appSettingsPath);
  journal = loadJournal(journalPath, getTasksPath(app));
  journey = loadJourney(journeyPath);
  notesData = loadNotes(notesFilePath).notes;
  currentDateKey = getLocalDateKey();
  const initialStreak = computeStreak(journal, new Date()).current;
  const didHydrate = hydrateFromJournalIfNeeded(journey, journal, initialStreak, currentDateKey);
  if (didHydrate) {
    journey = saveJourney(journeyPath, journey);
  }
  applyAutoStartSetting();

  const { salawatIntervalSec } = getIntervals();
  nextSalawatAt = isTestMode ? 6 : Math.round(salawatIntervalSec / 2);

  createWidgetWindow();
  createTray();
  updater = createUpdater({
    app,
    dialog,
    Notification,
    onStateChange: (nextState) => {
      updateTrayMenu();
      if (settingsWindow && !settingsWindow.isDestroyed()) {
        settingsWindow.webContents.send('updater:status', nextState);
      }
    },
    onBeforeInstall: () => {
      isQuitting = true;
      if (journal && journalPath) {
        saveJournal(journalPath, journal);
      }
    },
  });
  updateTrayMenu();
  updater.start();
  if (!isTestMode) {
    startupGateActive = true;
  }
  startTimerLoop();
  checkPrayers();
  checkNoteReminders();
  prayerCheckInterval = setInterval(() => {
    checkPrayers();
    checkNoteReminders();
  }, 15000);
  widgetGuardInterval = setInterval(() => {
    if (
      !widgetWindow ||
      widgetWindow.isDestroyed() ||
      widgetExplicitlyHidden ||
      isQuitting ||
      !getWidgetAlwaysOnTop()
    ) {
      return;
    }
    if (widgetWindow.isMinimized()) {
      widgetWindow.restore();
    }
    if (!widgetWindow.isVisible()) {
      widgetWindow.showInactive();
    }
    const secondaryFocused = [
      popupWindow,
      dashboardWindow,
      notesWindow,
      settingsWindow,
      welcomeWindow,
      salawatWindow,
    ].some((w) => w && !w.isDestroyed() && w.isFocused());
    if (!secondaryFocused) {
      try {
        widgetWindow.setAlwaysOnTop(true, 'screen-saver', 0);
      } catch (_err) {}
    }
  }, 2000);
  broadcastState();
  broadcastTheme(true);

  // عند كل فتح للبرنامج: التايمر متوقف تماماً لحد ما كل تنبيهات البداية تخلص بالترتيب:
  // (1) تخطيط اليوم أو تشيك الصلاة «صليت؟» ← (2) دعاء بداية المذاكرة والعمل المنفصل ← (3) يبدأ العد!
  if (!isTestMode) {
    const today = getTodayEntry(false);
    if (!today.welcomeShown) {
      today.welcomeShown = true;
      saveJournal(journalPath, journal);
      startupAwaitingWelcomeClose = true;
      setTimeout(() => openWelcomeWindow('full'), 600);
    } else if (getPassedUncheckedPrayers().length > 0) {
      startupAwaitingWelcomeClose = true;
      setTimeout(() => openWelcomeWindow('prayers-only'), 600);
    } else {
      setTimeout(() => advanceStartupFlow(), 600);
    }
  }
});

app.on('before-quit', () => {
  isQuitting = true;
  if (updater) updater.stop();
  if (tickInterval) clearInterval(tickInterval);
  if (prayerCheckInterval) clearInterval(prayerCheckInterval);
  if (widgetGuardInterval) clearInterval(widgetGuardInterval);
  stopMiniHoverWatch();
  if (journal && journalPath) {
    saveJournal(journalPath, journal);
  }
  if (journey && journeyPath) {
    saveJourney(journeyPath, journey);
  }
});

app.on('window-all-closed', (event) => {
  if (!isQuitting) {
    event.preventDefault();
  }
});
