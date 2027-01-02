/**
 * src/widget.js
 * -----------------------------------------------------------------------------
 * واجهة "قهوة الشغل" العائمة:
 * - الصينية السداسية / الثمانية النحاسية الناعمة (CSS/SVG 40-tick ring + كوباية شاي ازاز ببخار)
 * - القهوجي المتحرك (شغّال / يقدّم صينية / نوم Zzz / نطّة تصفير / مسح / احتفال)
 * - النوتة (كراسة مسطّرة بخط أحمر وخط أزرق وشطب أحمر على اللي خلص)
 * - الوضع المصغّر: كوباية شاي صغيرة بتتملي + رأس القهوجي بتطلّ في الأحداث
 */

const shellEl = document.getElementById('widgetShell');
const fxLayerEl = document.getElementById('fxLayer');
const trayWrapEl = document.getElementById('trayWrap');
const trayUnitEl = document.getElementById('trayUnit');
const trayTopBtn = document.getElementById('trayTopBtn');
const trayLedEl = document.getElementById('trayLed');
const trayRingSvg = document.getElementById('trayRingSvg');
const trayTeaFillEl = document.getElementById('trayTeaFill');
const trayCompassNeedleEl = document.getElementById('trayCompassNeedle');
const miniCompassNeedleEl = document.getElementById('miniCompassNeedle');
const trayPctLabelEl = document.getElementById('trayPctLabel');
const traySteamEl = document.getElementById('traySteam');
const wsJourneyStripEl = document.getElementById('wsJourneyStrip');
const wsJourneyRankEl = document.getElementById('wsJourneyRank');
const wsJourneyCoinsEl = document.getElementById('wsJourneyCoins');
const wsJourneyFillEl = document.getElementById('wsJourneyFill');
const wsJourneyNextEl = document.getElementById('wsJourneyNext');
const wsJourneyStampsEl = document.getElementById('wsJourneyStamps');
const trayClockEl = document.getElementById('trayClock');
const traySubEl = document.getElementById('traySub');

const statusPillEl = document.getElementById('statusPill');
const testBadgeEl = document.getElementById('testBadge');

const buddyCanvas = document.getElementById('miniBuddy');
const widgetStreakPillEl = document.getElementById('widgetStreakPill');
const widgetBuddyNameEl = document.getElementById('widgetBuddyName');
const startupDuaCardEl = document.getElementById('startupDuaCard');
const startupDuaTextEl = document.getElementById('startupDuaText');
const startupDuaSourceEl = document.getElementById('startupDuaSource');
const startupDuaNextBtn = document.getElementById('startupDuaNextBtn');
const startupDuaCloseBtn = document.getElementById('startupDuaCloseBtn');
const startupDuaAmeenBtn = document.getElementById('startupDuaAmeenBtn');
const buddyBubbleEl = document.getElementById('buddyBubble');
const buddyZzEl = document.getElementById('buddyZz');

const pauseBtn = document.getElementById('pauseBtn');
const quickMiniBtn = document.getElementById('quickMiniBtn');
const moreBtn = document.getElementById('moreBtn');
const widgetMenuEl = document.getElementById('widgetMenu');
const menuThemeBtn = document.getElementById('menuThemeBtn');
const menuPinBtn = document.getElementById('menuPinBtn');
const menuPinBadgeEl = document.getElementById('menuPinBadge');
const trayPinBadgeEl = document.getElementById('trayPinBadge');

const prayerDotsEl = document.getElementById('prayerDots');
const prayerStripEl = document.getElementById('prayerStrip');
const endBreakBtn = document.getElementById('endBreakBtn');
const todoToggleBtn = document.getElementById('todoToggleBtn');
const taskCountTextEl = document.getElementById('taskCountText');
const expandArrowEl = document.getElementById('expandArrow');

const miniWrapEl = document.getElementById('miniWrap');
const miniPeekHeadEl = document.getElementById('miniPeekHead');
const miniRingSvg = document.getElementById('miniRingSvg');
const miniTeaFillEl = document.getElementById('miniTeaFill');
const miniPillEl = document.getElementById('miniPill');
const miniDotEl = document.getElementById('miniDot');
const miniClockEl = document.getElementById('miniClock');
const miniPauseBtn = document.getElementById('miniPauseBtn');
const miniExpandBtn = document.getElementById('miniExpandBtn');
const miniHideBtn = document.getElementById('miniHideBtn');

// عناصر النوتة
const todoPanel = document.getElementById('todoPanel');
const noteDayLabelEl = document.getElementById('noteDayLabel');
const newDayBtn = document.getElementById('newDayBtn');
const weeklyGoalBanner = document.getElementById('weeklyGoalBanner');
const weeklyGoalBannerText = document.getElementById('weeklyGoalBannerText');
const activeTaskBarEl = document.getElementById('activeTaskBar');
const activeTaskNameEl = document.getElementById('activeTaskName');
const activeTaskRemEl = document.getElementById('activeTaskRem');
const activeTaskFillEl = document.getElementById('activeTaskFill');
const activeTaskStopBtn = document.getElementById('activeTaskStopBtn');

const quickTaskInput = document.getElementById('quickTaskInput');
const quickDurRowEl = document.getElementById('quickDurRow');
const quickCatRowEl = document.getElementById('quickCatRow');
const wsTabTasksBtn = document.getElementById('wsTabTasksBtn');
const wsTabHabitsBtn = document.getElementById('wsTabHabitsBtn');
const wsTabNotesBtn = document.getElementById('wsTabNotesBtn');
const wsPaneTasksEl = document.getElementById('wsPaneTasks');
const wsPaneHabitsEl = document.getElementById('wsPaneHabits');
const wsPaneNotesEl = document.getElementById('wsPaneNotes');
const wsTasksBadgeEl = document.getElementById('wsTasksBadge');
const wsHabitsBadgeEl = document.getElementById('wsHabitsBadge');
const wsNotesBadgeEl = document.getElementById('wsNotesBadge');
const openNotesBoardBtn = document.getElementById('openNotesBoardBtn');
const quickNoteInputEl = document.getElementById('quickNoteInput');
const addQuickNoteBtn = document.getElementById('addQuickNoteBtn');
const quickNoteColorRowEl = document.getElementById('quickNoteColorRow');
const quickNoteRemRowEl = document.getElementById('quickNoteRemRow');
const quickNoteCustomTimeRowEl = document.getElementById('quickNoteCustomTimeRow');
const quickNoteCustomTimeEl = document.getElementById('quickNoteCustomTime');
const drawerNotesListEl = document.getElementById('drawerNotesList');
const wsCatFilterRowEl = document.getElementById('wsCatFilterRow');
const addTaskBtn = document.getElementById('addTaskBtn');
const dailyMotiveTextEl = document.getElementById('dailyMotiveText');
const dailyPctBadgeEl = document.getElementById('dailyPctBadge');
const dailyProgressFillEl = document.getElementById('dailyProgressFill');
const taskListEl = document.getElementById('taskList');

const drawerRelChips = document.getElementById('drawerRelChips');
const relProgressMini = document.getElementById('relProgressMini');
const relTaskInput = document.getElementById('relTaskInput');
const addRelTaskBtn = document.getElementById('addRelTaskBtn');
const drawerDuaToast = document.getElementById('drawerDuaToast');

const statTasksEl = document.getElementById('statTasks');
const statWorkEl = document.getElementById('statWork');
const statPrayersEl = document.getElementById('statPrayers');
const statSalawatEl = document.getElementById('statSalawat');
const statStreakEl = document.getElementById('statStreak');

const ARABIC_DAYS_SHORT = ['الحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
const PRAYER_LABELS = [
  { key: 'fajr', nameAr: 'الفجر' },
  { key: 'dhuhr', nameAr: 'الظهر' },
  { key: 'asr', nameAr: 'العصر' },
  { key: 'maghrib', nameAr: 'المغرب' },
  { key: 'isha', nameAr: 'العشاء' },
];

const RING_TICKS = 40;
let ringRects = [];
const MINI_RING_TICKS = 28;
let miniRingRects = [];

let isTodoOpen = false;
let isMenuOpen = false;
let selectedQuickMins = 30;
let selectedQuickCat = '';
let activeWsTab = 'tasks';
let activeCatFilter = 'all';
let cachedNotes = [];
let selectedQuickNoteColor = 'butter';
let selectedQuickRemMode = '';
const NOTE_VALID_COLORS = ['butter', 'mint', 'peach', 'lavender'];
const expandedSubtaskIds = new Set();
const CAT_META = {
  study: { label: 'مذاكرة', icon: '📚' },
  work: { label: 'شغل', icon: '💼' },
  personal: { label: 'شخصي', icon: '🌿' },
};
let confirmNewDayTimer = null;
let awaitingNewDayConfirm = false;

let latestState = null;
let latestPrayer = null;
let currentTasks = [];
let currentActiveTaskId = null;
let currentDaySnap = null;
let duaToastTimer = null;
let isInlineRenamingWork = false;
let pendingTasksSnapshot = null;
let lastRenderedTasksKey = '';

// حالة المظهر والأنيميشن
let animationsEnabled = true;
let resetAnimStyle = 'stomp';
let trayShape = 'hex';
let trayFinish = 'brass';
let isNightMode = false;

let buddyBusy = false;
let clockAnimLocked = false;
let displayedClockOverride = null;
let displayedProgressOverride = null;
let currentAnimToken = 0;
let idleTick = 0;
let bubbleTimer = null;
let currentSleepMode = false;
let characterGender =
  window.__appThemeState && window.__appThemeState.characterGender === 'girl' ? 'girl' : 'boy';
let buddyName =
  window.__appThemeState && typeof window.__appThemeState.buddyName === 'string'
    ? window.__appThemeState.buddyName.trim().slice(0, 20)
    : '';
let startupDuaIdx = Math.floor(Math.random() * 4);
let startupDuaAutoTimer = null;
let startupDuaIsGate = false;
let startupDuaHovered = false;

const OPENING_DUAS = [
  {
    text: 'اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي، وَعَلِّمْنِي مَا يَنْفَعُنِي، وَزِدْنِي عِلْمًا.',
    source: 'رواه الترمذي وابن ماجه',
  },
  {
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا.',
    source: 'رواه ابن ماجه',
  },
  {
    text: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا.',
    source: 'رواه ابن حبان',
  },
  {
    text: 'رَبِّ اشْرَحْ لِي صَدْرِي، وَيَسِّرْ لِي أَمْرِي، وَاحْلُلْ عُقْدَةً مِنْ لِسَانِي يَفْقَهُوا قَوْلِي.',
    source: 'سورة طه: 25–28',
  },
];

function syncBuddyNameUI(name) {
  const clean = String(name || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 20);
  buddyName = clean;
  if (widgetBuddyNameEl) {
    if (clean) {
      widgetBuddyNameEl.textContent = clean;
      widgetBuddyNameEl.style.display = 'inline-flex';
    } else {
      widgetBuddyNameEl.textContent = '';
      widgetBuddyNameEl.style.display = 'none';
    }
  }
  if (buddyCanvas) {
    buddyCanvas.setAttribute('data-tip', clean ? `دوس على ${clean} للتفاعل 😊` : 'دوس عليا للتفاعل 😊');
    buddyCanvas.setAttribute('data-tip-en', clean ? `Click ${clean} to interact 😊` : 'Click me to interact 😊');
  }
}

function renderOpeningDua() {
  const item = OPENING_DUAS[startupDuaIdx % OPENING_DUAS.length];
  if (startupDuaTextEl) startupDuaTextEl.textContent = item.text;
  if (startupDuaSourceEl) startupDuaSourceEl.textContent = item.source;
}

function hideStartupDua() {
  if (startupDuaAutoTimer) {
    clearTimeout(startupDuaAutoTimer);
    startupDuaAutoTimer = null;
  }
  const shouldReleaseGate = startupDuaIsGate;
  startupDuaIsGate = false;
  if (startupDuaCardEl) {
    startupDuaCardEl.classList.remove('show');
    setTimeout(() => {
      if (startupDuaCardEl && !startupDuaCardEl.classList.contains('show')) {
        startupDuaCardEl.style.display = 'none';
      }
    }, 180);
  }
  if (shouldReleaseGate && window.timerAPI && typeof window.timerAPI.completeStartupDua === 'function') {
    window.timerAPI.completeStartupDua();
  }
}

function scheduleStartupDuaAutoHide() {
  if (startupDuaAutoTimer) clearTimeout(startupDuaAutoTimer);
  if (startupDuaIsGate) return;
  startupDuaAutoTimer = setTimeout(() => {
    if (!startupDuaHovered && !startupDuaIsGate) hideStartupDua();
  }, 16000);
}

function showStartupDua(opts = {}) {
  if (!startupDuaCardEl) return;
  if (opts && opts.isStartupGate) {
    startupDuaIsGate = true;
  }
  renderOpeningDua();
  startupDuaCardEl.style.display = 'flex';
  requestAnimationFrame(() => startupDuaCardEl.classList.add('show'));
  scheduleStartupDuaAutoHide();
}

if (startupDuaCardEl) {
  startupDuaCardEl.addEventListener('mouseenter', () => {
    startupDuaHovered = true;
    if (startupDuaAutoTimer) clearTimeout(startupDuaAutoTimer);
  });
  startupDuaCardEl.addEventListener('mouseleave', () => {
    startupDuaHovered = false;
    scheduleStartupDuaAutoHide();
  });
}
if (startupDuaNextBtn) {
  startupDuaNextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startupDuaIdx = (startupDuaIdx + 1) % OPENING_DUAS.length;
    renderOpeningDua();
    scheduleStartupDuaAutoHide();
  });
}
if (startupDuaCloseBtn) {
  startupDuaCloseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    hideStartupDua();
  });
}
if (startupDuaAmeenBtn) {
  startupDuaAmeenBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    hideStartupDua();
    const hero = gWord('بطل', 'بطلة');
    const msg = buddyName
      ? `أنا ${buddyName}.. توكّلنا على الله! ✨`
      : `توكّلنا على الله! بالتوفيق يا ${hero} ✨`;
    triggerBuddyMoment('wink', msg, {
      durationMs: 3600,
      bubbleMs: 3400,
      particles: ['#f6c945', '#4ce0d2'],
      hop: true,
    });
  });
}
let buddyEnergy =
  window.__appThemeState &&
  (window.__appThemeState.buddyEnergy === 'calm' || window.__appThemeState.buddyEnergy === 'still')
    ? window.__appThemeState.buddyEnergy
    : 'lively';
let buddyActionUntil = 0;
let prevPausedState = null;
let lastMilestoneBucket = 0;
let recentPokeTimes = [];
let nextIdlePlayAt = 0;
let didGreetingPlay = false;
let miniPeekTimeout = null;
let idleAnticIdx = 0;
const lastPickedLineByPool = Object.create(null);

let trayFlashTicks = 0;
let trayBlinkTick = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function formatCountdown(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function formatRemaining(seconds, isTestMode) {
  if (isTestMode) {
    return `${Math.max(1, Math.ceil(seconds))} ث`;
  }
  return `${Math.max(1, Math.ceil(seconds / 60))} د`;
}

function formatWorkShort(seconds) {
  const totalMins = Math.floor((Number(seconds) || 0) / 60);
  if (totalMins < 60) return `${totalMins} د`;
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return m === 0 ? `${h} س` : `${h} س ${m} د`;
}

function parseQuickTask(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  const normalized = text.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const match = normalized.match(/^(.*?)\s+(\d+)\s*(د|دقيقة|دقايق|m)?$/i);
  if (match && match[1] && match[1].trim()) {
    const mins = Math.max(1, Math.min(600, parseInt(match[2], 10) || selectedQuickMins));
    return { name: match[1].trim().slice(0, 75), mins };
  }
  return { name: text.slice(0, 75), mins: selectedQuickMins };
}

// =============================================================================
// الصينية السداسية / الثمانية الناعمة (SVG 40-Tick Ring + Glass Tea Cup)
// =============================================================================
function initTrayRing() {
  if (!trayRingSvg) return;
  const ns = 'http://www.w3.org/2000/svg';
  trayRingSvg.textContent = '';
  ringRects = [];

  const defs = document.createElementNS(ns, 'defs');
  const filter = document.createElementNS(ns, 'filter');
  filter.setAttribute('id', 'trayTickGlow');
  filter.setAttribute('x', '-60%');
  filter.setAttribute('y', '-60%');
  filter.setAttribute('width', '220%');
  filter.setAttribute('height', '220%');
  const blur = document.createElementNS(ns, 'feGaussianBlur');
  blur.setAttribute('stdDeviation', '1.5');
  blur.setAttribute('result', 'b');
  const merge = document.createElementNS(ns, 'feMerge');
  const mergeBlur = document.createElementNS(ns, 'feMergeNode');
  mergeBlur.setAttribute('in', 'b');
  const mergeSrc = document.createElementNS(ns, 'feMergeNode');
  mergeSrc.setAttribute('in', 'SourceGraphic');
  merge.appendChild(mergeBlur);
  merge.appendChild(mergeSrc);
  filter.appendChild(blur);
  filter.appendChild(merge);
  defs.appendChild(filter);
  trayRingSvg.appendChild(defs);

  const guide = document.createElementNS(ns, 'circle');
  guide.setAttribute('cx', '0');
  guide.setAttribute('cy', '0');
  guide.setAttribute('r', '37.5');
  guide.setAttribute('fill', 'none');
  guide.setAttribute('stroke', 'rgba(246, 201, 69, 0.12)');
  guide.setAttribute('stroke-width', '0.9');
  trayRingSvg.appendChild(guide);

  for (let i = 0; i < RING_TICKS; i++) {
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', '-1.65');
    rect.setAttribute('y', '-47');
    rect.setAttribute('width', '3.3');
    rect.setAttribute('height', '8');
    rect.setAttribute('rx', '1.2');
    rect.setAttribute('class', 'tray-tick');
    rect.setAttribute('transform', `rotate(${(i * 360) / RING_TICKS})`);
    rect.setAttribute('fill', '#3a3026');
    trayRingSvg.appendChild(rect);
    ringRects.push(rect);
  }
}

function initMiniRing() {
  if (!miniRingSvg) return;
  const ns = 'http://www.w3.org/2000/svg';
  miniRingSvg.textContent = '';
  miniRingRects = [];
  for (let i = 0; i < MINI_RING_TICKS; i++) {
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', '-1.7');
    rect.setAttribute('y', '-47');
    rect.setAttribute('width', '3.4');
    rect.setAttribute('height', '7.5');
    rect.setAttribute('rx', '0.9');
    rect.setAttribute('transform', `rotate(${(i * 360) / MINI_RING_TICKS})`);
    rect.setAttribute('fill', '#3a3026');
    miniRingSvg.appendChild(rect);
    miniRingRects.push(rect);
  }
}

function getCurrentTrayProgress() {
  if (typeof displayedProgressOverride === 'number') {
    return Math.max(0, Math.min(1, displayedProgressOverride));
  }
  if (!latestState) return 0;
  if (latestState.activeBreak) {
    return Math.max(
      0,
      Math.min(1, latestState.activeBreak.remainingSec / Math.max(1, latestState.activeBreak.totalSec))
    );
  }
  const total = Math.max(1, latestState.rewardIntervalSec || 3600);
  const rem = Math.max(0, latestState.nextRewardSec || 0);
  return Math.max(0, Math.min(1, (total - rem) / total));
}

function applyTrayAppearanceClasses() {
  const isOct = trayShape === 'oct';
  const finish =
    trayFinish === 'cream' ? 'desert' : trayFinish === 'night' ? 'emerald' : trayFinish || 'brass';
  const isFlash = trayFlashTicks > 0;
  [trayUnitEl, miniPillEl].forEach((el) => {
    if (!el) return;
    el.classList.toggle('shape-oct', isOct);
    el.classList.toggle('finish-emerald', finish === 'emerald');
    el.classList.toggle('finish-desert', finish === 'desert');
    el.classList.toggle('finish-sinai', finish === 'sinai');
    el.classList.toggle('finish-cream', trayFinish === 'cream');
    el.classList.toggle('finish-night', trayFinish === 'night');
    el.classList.toggle('is-flashing', isFlash);
  });
}

function renderJourneyStrip(j) {
  if (!wsJourneyStripEl || !j) return;
  const rank = j.rank && j.rank.current ? j.rank.current : { icon: '🌱', titleAr: 'مسافر جديد' };
  const nextSt = j.stationInfo && j.stationInfo.nextStation ? j.stationInfo.nextStation : null;
  const legPct = j.stationInfo ? Number(j.stationInfo.legPct) || 0 : 0;
  if (wsJourneyRankEl) {
    wsJourneyRankEl.textContent = `${rank.icon} ${rank.titleAr} · ${j.km || 0} كم`;
  }
  if (wsJourneyCoinsEl) {
    wsJourneyCoinsEl.textContent = `🪙 ${j.coins || 0}`;
  }
  if (wsJourneyFillEl) {
    wsJourneyFillEl.style.width = `${Math.max(0, Math.min(100, legPct))}%`;
  }
  if (wsJourneyNextEl) {
    wsJourneyNextEl.textContent = nextSt
      ? `المحطة الجاية: ${nextSt.icon} ${nextSt.nameAr} (${nextSt.km} كم)`
      : '🏔️ وصلت قمة السَّعْي!';
  }
  if (wsJourneyStampsEl) {
    wsJourneyStampsEl.textContent = `${j.stampsCount || 0}/${j.totalStamps || 13} ختم`;
  }
}

function renderSmoothTray() {
  applyTrayAppearanceClasses();
  const isBreak = Boolean(latestState && latestState.activeBreak);
  const paused = Boolean(latestState && latestState.paused);
  const running = !paused;
  const p = getCurrentTrayProgress();
  const filled = Math.floor(p * RING_TICKS);
  const blinkOn = trayBlinkTick % 2 === 0;
  const onColor = isBreak
    ? '#b18cff'
    : trayFinish === 'emerald' || trayFinish === 'night'
      ? '#6ce0d3'
      : trayFinish === 'sinai'
        ? '#ffd18a'
        : trayFinish === 'desert'
          ? '#f0ca75'
          : '#f2c95f';
  const headColor = isBreak
    ? '#e5d4ff'
    : trayFinish === 'emerald' || trayFinish === 'night'
      ? '#b5f7ee'
      : '#fff3c4';
  const dimColor = isBreak
    ? '#69509e'
    : trayFinish === 'emerald' || trayFinish === 'night'
      ? '#1c5a53'
      : trayFinish === 'sinai'
        ? '#9c5240'
        : '#9b7d2a';
  const offColor = '#3a3026';

  if (trayUnitEl) {
    trayUnitEl.classList.toggle('is-running', running && !isBreak);
    trayUnitEl.classList.toggle('is-break', isBreak);
    trayUnitEl.classList.toggle('is-paused', paused);
  }

  for (let i = 0; i < ringRects.length; i++) {
    const rect = ringRects[i];
    let color = offColor;
    let opacity = '1';
    let hasGlow = false;
    let isHead = false;

    if (trayFlashTicks > 0) {
      color = (i + trayFlashTicks * 2) % 8 < 4 ? '#ffe47a' : '#d4a640';
      hasGlow = true;
    } else if (i < filled) {
      color = running ? onColor : dimColor;
      if (i === filled - 1 && running) hasGlow = true;
    } else if (i === filled && running && animationsEnabled) {
      color = headColor;
      opacity = blinkOn ? '1' : '0.55';
      hasGlow = true;
      isHead = true;
    }

    rect.setAttribute('fill', color);
    rect.setAttribute('opacity', opacity);
    rect.classList.toggle('is-head', isHead);
    if (hasGlow) {
      rect.setAttribute('filter', 'url(#trayTickGlow)');
    } else {
      rect.removeAttribute('filter');
    }
  }

  const miniFilled = Math.floor(p * MINI_RING_TICKS);
  for (let i = 0; i < miniRingRects.length; i++) {
    let color = offColor;
    if (trayFlashTicks > 0) {
      color = (i + trayFlashTicks * 2) % 8 < 4 ? '#ffe47a' : '#d4a640';
    } else if (i < miniFilled || (i === miniFilled && running && blinkOn && animationsEnabled)) {
      color = running ? onColor : dimColor;
    }
    miniRingRects[i].setAttribute('fill', color);
  }

  const pctStr = `${Math.round(p * 100)}%`;
  if (trayTeaFillEl) trayTeaFillEl.style.height = pctStr;
  if (trayPctLabelEl) trayPctLabelEl.textContent = pctStr;
  if (miniTeaFillEl) miniTeaFillEl.style.height = pctStr;
  const needleDeg = Math.round(p * 360);
  if (trayCompassNeedleEl) {
    trayCompassNeedleEl.style.transform = `rotate(${needleDeg}deg)`;
  }
  if (miniCompassNeedleEl) {
    miniCompassNeedleEl.style.transform = `rotate(${needleDeg}deg)`;
  }
  if (traySteamEl) {
    traySteamEl.classList.toggle('on', p >= 0.72 || trayFlashTicks > 0);
  }
  if (latestState && latestState.journey) {
    renderJourneyStrip(latestState.journey);
  }

  if (widgetStreakPillEl) {
    const streakNum = latestState && Number(latestState.streak) > 0 ? Math.floor(Number(latestState.streak)) : 0;
    if (streakNum > 0) {
      const dayUnit = streakNum >= 3 && streakNum <= 10 ? 'أيام' : 'يوم';
      const tipAr = `سلسلة الالتزام: ${streakNum} ${dayUnit} ورا بعض 🔥`;
      const tipEn = `Daily Streak: ${streakNum} ${streakNum === 1 ? 'day' : 'days'} in a row 🔥`;
      widgetStreakPillEl.textContent = `🔥 ${streakNum}`;
      widgetStreakPillEl.setAttribute('data-tip', tipAr);
      widgetStreakPillEl.setAttribute('data-tip-en', tipEn);
      widgetStreakPillEl.setAttribute('aria-label', tipAr);
      widgetStreakPillEl.style.display = 'inline-flex';
    } else {
      widgetStreakPillEl.style.display = 'none';
    }
  }

  const clockStr =
    displayedClockOverride !== null
      ? displayedClockOverride
      : latestState
        ? latestState.activeBreak
          ? formatCountdown(latestState.activeBreak.remainingSec)
          : latestState.activeTask
            ? formatCountdown(latestState.activeTask.remainingSec)
            : formatClock(latestState.elapsedSeconds)
        : '0:00:00';

  if (trayClockEl) {
    trayClockEl.textContent = clockStr;
    trayClockEl.classList.toggle('blink-dim', !running && !blinkOn && animationsEnabled && !clockAnimLocked);
  }

  if (miniClockEl) {
    miniClockEl.classList.toggle('blink-dim', !running && !blinkOn && animationsEnabled && !clockAnimLocked);
  }

  if (traySubEl) {
    if (isBreak) {
      traySubEl.textContent = paused ? 'الواحة متوقفة' : 'وقت الواحة';
    } else if (latestState && latestState.startupWaiting && !latestState.manualPaused) {
      traySubEl.textContent = 'هننطلق بعد تنبيهات البداية';
    } else if (!running) {
      traySubEl.textContent = 'متوقف مؤقتاً…';
    } else if (latestState) {
      traySubEl.textContent = `الواحة بعد ${formatRemaining(latestState.nextRewardSec || 0, latestState.isTestMode)}`;
    } else {
      traySubEl.textContent = 'الواحة بعد 60 د';
    }
  }

  if (trayLedEl) {
    trayLedEl.classList.toggle('paused', paused);
  }
}

setInterval(() => {
  if (document.hidden) return;
  trayBlinkTick += 1;
  if (trayFlashTicks > 0) trayFlashTicks -= 1;
  renderSmoothTray();
}, 420);

if (trayTopBtn) {
  trayTopBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    trayTopBtn.classList.add('pressed');
    spawnBurstAtElement(trayTopBtn, '#f6c945', 8, true);
    window.timerAPI.togglePause();
    setTimeout(() => trayTopBtn.classList.remove('pressed'), 150);
  });
}

if (trayUnitEl) {
  trayUnitEl.addEventListener('dblclick', (e) => {
    if (e.target.closest('#trayTopBtn')) return;
    enterMiniMode();
  });
}

// =============================================================================
// حركات القهوجي والموشن جرافيك
// =============================================================================
function spawnParticles(x, y, colors = ['#f6c945', '#c8382e', '#1f7f7a'], count = 12, spreadY = 38) {
  if (!animationsEnabled || !fxLayerEl) return;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('div');
    dot.className = 'dust-px';
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    dot.style.background = colors[i % colors.length];
    const sz = i % 3 === 0 ? 6 : 4;
    dot.style.width = `${sz}px`;
    dot.style.height = `${sz}px`;
    fxLayerEl.appendChild(dot);

    const angle = (Math.PI * 2 * i) / Math.max(1, count) + (Math.random() - 0.5) * 0.4;
    const dist = 20 + Math.random() * 24;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * (dist * 0.65) - spreadY * 0.35;

    const anim = dot.animate(
      [
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.7)`, opacity: 0 },
      ],
      { duration: 480 + Math.random() * 180, easing: 'steps(6)' }
    );
    anim.finished.then(() => dot.remove()).catch(() => dot.remove());
  }
}

function spawnBurstAtElement(el, color = '#f6c945', count = 10, atTop = false) {
  if (!el || !shellEl) return;
  const r = el.getBoundingClientRect();
  const s = shellEl.getBoundingClientRect();
  const x = r.left - s.left + r.width / 2;
  const y = atTop ? r.top - s.top + 8 : r.top - s.top + r.height / 2;
  spawnParticles(x, y, Array.isArray(color) ? color : [color, '#f5ecd7', '#d4a640'], count, 28);
}

function showBuddyBubble(text, ms = 1600) {
  if (!text) return;
  buddyBubbleEl.textContent = text;
  buddyBubbleEl.classList.add('show');
  if (bubbleTimer) clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => {
    buddyBubbleEl.classList.remove('show');
  }, ms);
}

function syncSleepZz(sleeping) {
  if (sleeping === currentSleepMode) return;
  currentSleepMode = sleeping;
  buddyZzEl.textContent = '';
  if (!sleeping || !animationsEnabled) return;

  const z1 = document.createElement('span');
  z1.className = 'z-char';
  z1.style.right = '6px';
  z1.style.top = '-2px';
  z1.textContent = 'Z';

  const z2 = document.createElement('span');
  z2.className = 'z-char';
  z2.style.right = '-2px';
  z2.style.top = '-8px';
  z2.style.animationDelay = '0.5s';
  z2.textContent = 'z';

  buddyZzEl.appendChild(z1);
  buddyZzEl.appendChild(z2);
}

function rollTrayToZero(fromSeconds, fromProgress, ms, token) {
  return new Promise((resolve) => {
    const startVal = Math.max(0, Number(fromSeconds) || 0);
    const t0 = performance.now();
    function step(now) {
      if (token !== currentAnimToken) {
        resolve();
        return;
      }
      const p = Math.min(1, (now - t0) / ms);
      const ease = (1 - p) * (1 - p);
      displayedClockOverride = formatClock(Math.round(startVal * ease));
      displayedProgressOverride = fromProgress * ease;
      renderSmoothTray();
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        displayedClockOverride = formatClock(0);
        displayedProgressOverride = 0;
        renderSmoothTray();
        resolve();
      }
    }
    requestAnimationFrame(step);
  });
}

async function playStompReset(fromSeconds) {
  const token = ++currentAnimToken;
  buddyCanvas.getAnimations().forEach((a) => a.cancel());
  buddyCanvas.style.transform = '';

  if (!animationsEnabled || (latestState && latestState.miniMode)) {
    clockAnimLocked = false;
    displayedClockOverride = null;
    displayedProgressOverride = null;
    renderSmoothTray();
    return;
  }

  buddyBusy = true;
  clockAnimLocked = true;
  syncSleepZz(false);
  const startProgress = latestState
    ? Math.max(0, Math.min(1, (fromSeconds % Math.max(1, latestState.rewardIntervalSec || 3600)) / Math.max(1, latestState.rewardIntervalSec || 3600)))
    : 0.4;

  try {
    const bRect = buddyCanvas.getBoundingClientRect();
    const tRect = trayUnitEl.getBoundingClientRect();
    const dx = tRect.left + tRect.width / 2 - (bRect.left + bRect.width / 2);
    const dy = tRect.top - bRect.bottom + 24;

    window.setAhwagiState(buddyCanvas, 'squash');
    await sleep(90);
    if (token !== currentAnimToken) return;

    window.setAhwagiState(buddyCanvas, 'cheer');
    await buddyCanvas.animate(
      [
        { transform: 'translate(0, 0)' },
        { transform: `translate(${dx * 0.5}px, ${dy - 22}px)` },
        { transform: `translate(${dx}px, ${dy}px)` },
      ],
      { duration: 340, easing: 'ease-out', fill: 'forwards' }
    ).finished;
    if (token !== currentAnimToken) return;

    window.setAhwagiState(buddyCanvas, 'squash');
    trayWrapEl.classList.remove('tray-shake');
    void trayWrapEl.offsetWidth;
    trayWrapEl.classList.add('tray-shake');
    spawnBurstAtElement(trayUnitEl, ['#f6c945', '#d4a640', '#c9bfa8'], 14, true);

    const rollPromise = rollTrayToZero(fromSeconds, startProgress, 480, token);
    await sleep(260);
    if (token !== currentAnimToken) return;

    window.setAhwagiState(buddyCanvas, 'cheer');
    await buddyCanvas.animate(
      [
        { transform: `translate(${dx}px, ${dy}px)` },
        { transform: `translate(${dx * 0.5}px, ${dy - 20}px)` },
        { transform: 'translate(0, 0)' },
      ],
      { duration: 330, easing: 'ease-in', fill: 'forwards' }
    ).finished;
    await rollPromise;
    if (token !== currentAnimToken) return;

    window.setAhwagiState(buddyCanvas, 'squash');
    await sleep(90);
    window.setAhwagiState(buddyCanvas, 'serve');
    showBuddyBubble('يلا نبدأ من الأول 💪', 1500);
    await sleep(260);
  } catch (_err) {
  } finally {
    if (token === currentAnimToken) {
      buddyCanvas.getAnimations().forEach((a) => a.cancel());
      buddyCanvas.style.transform = '';
      clockAnimLocked = false;
      displayedClockOverride = null;
      displayedProgressOverride = null;
      buddyBusy = false;
      renderSmoothTray();
      if (latestState) syncSleepZz(Boolean(latestState.paused));
    }
  }
}

async function playSweepAnimation({
  fromSeconds = 0,
  wipeClock = true,
  bubbleText = 'صفّرنا وبدأنا على نضافة ✨',
} = {}) {
  const token = ++currentAnimToken;
  buddyCanvas.getAnimations().forEach((a) => a.cancel());
  buddyCanvas.style.transform = '';

  if (!animationsEnabled || (latestState && latestState.miniMode)) {
    if (wipeClock) {
      clockAnimLocked = false;
      displayedClockOverride = null;
      displayedProgressOverride = null;
      renderSmoothTray();
    }
    if (bubbleText && !(latestState && latestState.miniMode)) {
      showBuddyBubble(bubbleText, 1300);
    }
    return;
  }

  buddyBusy = true;
  syncSleepZz(false);
  const startClockText = formatClock(fromSeconds);
  if (wipeClock) {
    clockAnimLocked = true;
    displayedClockOverride = startClockText;
    renderSmoothTray();
  }

  let walkerId = null;
  let wipeId = null;

  try {
    const bRect = buddyCanvas.getBoundingClientRect();
    const tRect = trayUnitEl.getBoundingClientRect();
    const sRect = shellEl.getBoundingClientRect();
    const dist = tRect.left - bRect.left - 8;

    window.setAhwagiState(buddyCanvas, 'walk');

    const forwardAnim = buddyCanvas.animate(
      [{ transform: 'translate(0, 0)' }, { transform: `translate(${dist}px, 0)` }],
      { duration: 1100, easing: 'linear', fill: 'forwards' }
    );

    wipeId = setInterval(() => {
      if (token !== currentAnimToken) return;
      const bx = buddyCanvas.getBoundingClientRect().left;
      if (wipeClock) {
        const p = Math.max(0, Math.min(1, (tRect.right - bx) / Math.max(1, tRect.width)));
        const k = Math.round(p * startClockText.length);
        displayedClockOverride = startClockText
          .split('')
          .map((ch, i) => (i >= startClockText.length - k && ch !== ':' ? '0' : ch))
          .join('');
        displayedProgressOverride = Math.max(0, 1 - p) * 0.5;
        renderSmoothTray();
      }
      if (Math.random() < 0.5) {
        spawnParticles(
          bx - sRect.left + 20,
          tRect.top - sRect.top + tRect.height * 0.6,
          ['#f6c945', '#f5ecd7'],
          3,
          18
        );
      }
    }, 65);

    await forwardAnim.finished;
    if (wipeId) { clearInterval(wipeId); wipeId = null; }
    if (walkerId) { clearInterval(walkerId); walkerId = null; }
    if (token !== currentAnimToken) return;

    if (wipeClock) {
      displayedClockOverride = formatClock(0);
      displayedProgressOverride = 0;
      renderSmoothTray();
    }
    window.setAhwagiState(buddyCanvas, 'serve');
    if (bubbleText) showBuddyBubble(bubbleText, 1300);
    await sleep(420);
    if (token !== currentAnimToken) return;

    window.setAhwagiState(buddyCanvas, 'walk');

    await buddyCanvas.animate(
      [{ transform: `translate(${dist}px, 0)` }, { transform: 'translate(0, 0)' }],
      { duration: 780, easing: 'ease-in-out', fill: 'forwards' }
    ).finished;
    window.setAhwagiState(buddyCanvas, 'idle');
  } catch (_err) {
  } finally {
    if (wipeId) clearInterval(wipeId);
    if (walkerId) clearInterval(walkerId);
    if (token === currentAnimToken) {
      buddyCanvas.getAnimations().forEach((a) => a.cancel());
      buddyCanvas.style.transform = '';
      clockAnimLocked = false;
      displayedClockOverride = null;
      displayedProgressOverride = null;
      buddyBusy = false;
      renderSmoothTray();
      if (latestState) syncSleepZz(Boolean(latestState.paused));
    }
  }
}

async function playCelebrateJump(bubbleText = 'عاش! تستاهل استراحة في الواحة 🏝️') {
  trayFlashTicks = 12;
  renderSmoothTray();
  if (!animationsEnabled || (latestState && latestState.miniMode)) return;

  const token = ++currentAnimToken;
  buddyCanvas.getAnimations().forEach((a) => a.cancel());
  buddyCanvas.style.transform = '';
  buddyBusy = true;
  syncSleepZz(false);

  try {
    for (let i = 0; i < 2; i++) {
      if (token !== currentAnimToken) return;
      window.setAhwagiState(buddyCanvas, 'squash');
      await sleep(80);
      if (token !== currentAnimToken) return;
      window.setAhwagiState(buddyCanvas, 'cheer');
      spawnBurstAtElement(buddyCanvas, ['#f6c945', '#c8382e', '#3a9a4a', '#1f7f7a'], 9, true);
      await buddyCanvas.animate(
        [
          { transform: 'translate(0, 0)' },
          { transform: 'translate(0, -18px)' },
          { transform: 'translate(0, 0)' },
        ],
        { duration: 310, easing: 'ease-out' }
      ).finished;
    }
    if (token !== currentAnimToken) return;
    showBuddyBubble(bubbleText, 1800);
    window.setAhwagiState(buddyCanvas, 'serve');
  } catch (_err) {
  } finally {
    if (token === currentAnimToken) {
      buddyCanvas.style.transform = '';
      buddyBusy = false;
    }
  }
}

window.mountAhwagi3D(buddyCanvas, { mode: 'full', state: 'idle' });
window.mountAhwagi3D(miniPeekHeadEl, { mode: 'head', state: 'idle' });

const STUDY_KW_RE = /مذاكر|شابتر|درس|محاضر|كورس|قرآن|حفظ|امتحان|ملخص|كتاب|study|exam|course|read/i;
const WORK_KW_RE = /شغل|مشروع|عميل|كود|برمج|عرض|تقرير|اجتماع|تصميم|work|code|project|client|meeting|report/i;

function gWord(boy, girl) {
  return characterGender === 'girl' ? girl : boy;
}

function pickLine(poolKey, lines) {
  if (!Array.isArray(lines) || lines.length === 0) return '';
  if (lines.length === 1) return lines[0];
  const prev = lastPickedLineByPool[poolKey];
  let pool = lines.filter((line) => line !== prev);
  if (pool.length === 0) pool = lines;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  lastPickedLineByPool[poolKey] = picked;
  return picked;
}

function inferActivityState(state) {
  if (!state) return 'idle';
  if (state.paused) return 'sleep';
  if (state.activeBreak) return idleTick % 6 < 3 ? 'stretch' : 'idle';
  const task = state.activeTask;
  if (task) {
    if (task.category === 'study') return 'study';
    if (task.category === 'work') return 'work';
    const name = String(task.name || '');
    if (STUDY_KW_RE.test(name)) return 'study';
    if (WORK_KW_RE.test(name)) return 'work';
    return 'work';
  }
  return 'idle';
}

function scheduleNextIdlePlay(isMini = false) {
  const now = Date.now();
  if (buddyEnergy === 'still') {
    nextIdlePlayAt = now + 600000;
    return;
  }
  if (isMini) {
    nextIdlePlayAt = now + (360000 + Math.random() * 120000);
    return;
  }
  if (buddyEnergy === 'calm') {
    nextIdlePlayAt = now + (480000 + Math.random() * 120000);
  } else {
    nextIdlePlayAt = now + (180000 + Math.random() * 120000);
  }
}

function triggerBuddyMoment(
  stateName,
  bubbleText,
  { durationMs = 3400, bubbleMs = 3200, particles = null, hop = false } = {}
) {
  if (buddyBusy || (latestState && latestState.miniMode)) return;
  buddyActionUntil = Date.now() + durationMs;
  syncSleepZz(false);
  window.setAhwagiState(buddyCanvas, stateName);
  if (bubbleText) showBuddyBubble(bubbleText, bubbleMs);
  if (particles && animationsEnabled) {
    spawnBurstAtElement(buddyCanvas, particles, 8, true);
  }
  if (hop && animationsEnabled && buddyCanvas && typeof buddyCanvas.animate === 'function') {
    buddyCanvas.animate(
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(-10px)' },
        { transform: 'translateY(0)' },
      ],
      { duration: 360, easing: 'cubic-bezier(0.22, 1.35, 0.4, 1)' }
    );
  }
}

function getStudyLines() {
  const hero = gWord('بطل', 'بطلة');
  return [
    'طلّعت الدفتر والقلم.. نذاكر سوا! ✍️',
    'صفحة بصفحة وهتخلص أسرع مما تتخيل 📚',
    `كوباية مية وكمّل مذاكرة يا ${hero} ✍️`,
    'لو حتة صعبة، قسّمها خطوات فرعية 💡',
  ];
}

function getWorkLines() {
  const hero = gWord('بطل', 'بطلة');
  return [
    'فتحت اللاب وشغّال معاك أهوه 💻',
    `دوس يا ${hero}، الإنجاز قرّب! ⚡`,
    'تركيز عالي.. إحنا قدّها ونص 💻',
    'الشغل ده هيطلع عظمة بإذن الله 🔥',
  ];
}

function getPeekLines() {
  const rem = latestState
    ? formatRemaining(latestState.nextRewardSec || 0, latestState.isTestMode)
    : '60 د';
  return [
    `فاضل ${rem} بس على الواحة 🏝️`,
    `عاش والله، ${rem} وتاخد راحتك 🔥`,
    'بصّيت عالعداد.. ماشي زي الفل ما شاء الله ✨',
    `هانت! ${rem} ونحتفل سوا 🎯`,
  ];
}

function getWinkLines() {
  const hero = gWord('بطل', 'بطلة');
  return [
    `عاش يا ${hero}، كمّل! 💪`,
    'تركيزك ده يدرسوه في الجامعات والله 😄',
    'الله ينوّر، خطوة كمان وتفرق ✨',
    'أنا قاعد أشجعك من هنا، ما تقلقش ✋',
    'صلّيت على النبي؟ 🤍',
  ];
}

function getStretchLines() {
  return [
    'افرد ضهرك واشرب بق مية 💧',
    'كتافك لورا وخد نفس عميق 🌿',
    'مية + نفس عميق = تركيز مضاعف 💧',
  ];
}

function getLateNightLines() {
  const sahr = gWord('سهران', 'سهرانة');
  return [
    `عاش يا ${sahr}، بس نام كويس برضه 🌙`,
    'الهدوء بالليل حلو، بس عينيك أمانة 🌙',
  ];
}

function handleBuddyPoke(e) {
  if (e) e.stopPropagation();
  if (buddyBusy) return;
  const now = Date.now();
  recentPokeTimes = recentPokeTimes.filter((ts) => now - ts < 3500);
  recentPokeTimes.push(now);

  const hero = gWord('بطل', 'بطلة');
  if (recentPokeTimes.length >= 3) {
    recentPokeTimes = [];
    const text = pickLine('surprise', [
      'يا عم سيبني أركّز معاك 😂',
      'خلاص خلاص شغّالين أهوه! 😅',
      `إيه الزغزغة دي، وراك شغل يا ${hero}! 😂`,
    ]);
    triggerBuddyMoment('surprise', text, {
      durationMs: 2800,
      bubbleMs: 2600,
      particles: ['#f6c945', '#e2457a', '#4ce0d2'],
      hop: true,
    });
    return;
  }

  const options = [
    { state: 'play', text: 'هاي فايف! ✋', hop: true, particles: ['#f6c945', '#1f7f7a'] },
    { state: 'wink', text: `في ضهرك يا ${hero}! 💪`, hop: false, particles: ['#f6c945', '#f5ecd7'] },
    { state: 'serve', text: 'اللهم صلّ وسلّم على نبينا محمد 🤍', hop: false, particles: ['#ffe799', '#3a9a4a'] },
    { state: 'cool', text: 'شوف النضارة.. شغل عالي أوي 😎', hop: false, particles: ['#f6c945', '#4ce0d2'] },
    { state: 'wink', text: 'حاضر حاضر، مركز معاك والله 😄', hop: true, particles: ['#f6c945'] },
    { state: 'cheer', text: 'محتاج زقّة؟ يلا ننجز دي سوا! 🚀', hop: true, particles: ['#f6c945', '#c8382e'] },
  ];
  const prevIdx = lastPickedLineByPool.__pokeIdx;
  let pickIdx = Math.floor(Math.random() * options.length);
  if (pickIdx === prevIdx) pickIdx = (pickIdx + 1) % options.length;
  lastPickedLineByPool.__pokeIdx = pickIdx;
  const chosen = options[pickIdx];
  triggerBuddyMoment(chosen.state, chosen.text, {
    durationMs: 3200,
    bubbleMs: 3000,
    particles: chosen.particles,
    hop: chosen.hop,
  });
}

if (buddyCanvas) {
  buddyCanvas.addEventListener('click', handleBuddyPoke);
}

function runSpontaneousBuddyAntic() {
  if (buddyBusy || !latestState || latestState.paused || latestState.activeBreak) return;
  if (buddyEnergy === 'still') return;

  if (latestState.miniMode) {
    if (buddyEnergy === 'lively' && animationsEnabled && miniWrapEl) {
      miniWrapEl.classList.add('is-peeking');
      if (miniPeekTimeout) clearTimeout(miniPeekTimeout);
      miniPeekTimeout = setTimeout(() => {
        miniWrapEl.classList.remove('is-peeking');
      }, 2200);
    }
    scheduleNextIdlePlay(true);
    return;
  }

  const baseActivity = inferActivityState(latestState);
  if (baseActivity === 'study') {
    triggerBuddyMoment('study', pickLine('study', getStudyLines()), {
      durationMs: 4200,
      bubbleMs: 3600,
    });
    scheduleNextIdlePlay(false);
    return;
  }
  if (baseActivity === 'work') {
    triggerBuddyMoment('work', pickLine('work', getWorkLines()), {
      durationMs: 4200,
      bubbleMs: 3600,
    });
    scheduleNextIdlePlay(false);
    return;
  }

  const hour = new Date().getHours();
  if ((hour >= 23 || hour < 4) && Math.random() < 0.25) {
    triggerBuddyMoment('wink', pickLine('night', getLateNightLines()), {
      durationMs: 4000,
      bubbleMs: 3600,
    });
    scheduleNextIdlePlay(false);
    return;
  }

  const step = idleAnticIdx % 5;
  idleAnticIdx += 1;
  if (step === 0) {
    triggerBuddyMoment('peek', pickLine('peek', getPeekLines()), {
      durationMs: 3800,
      bubbleMs: 3400,
    });
  } else if (step === 1) {
    triggerBuddyMoment('wink', pickLine('wink', getWinkLines()), {
      durationMs: 3600,
      bubbleMs: 3400,
      particles: ['#f6c945'],
    });
  } else if (step === 2) {
    triggerBuddyMoment('stretch', pickLine('stretch', getStretchLines()), {
      durationMs: 4200,
      bubbleMs: 3600,
    });
  } else if (step === 3) {
    triggerBuddyMoment('play', pickLine('wink', getWinkLines()), {
      durationMs: 3200,
      bubbleMs: 3000,
      hop: true,
      particles: ['#f6c945', '#1f7f7a'],
    });
  } else {
    triggerBuddyMoment('work', pickLine('work', getWorkLines()), {
      durationMs: 10000,
      bubbleMs: 3800,
    });
  }
  scheduleNextIdlePlay(false);
}

scheduleNextIdlePlay(false);

setTimeout(() => {
  if (didGreetingPlay || buddyBusy || !latestState) return;
  if (buddyEnergy === 'lively' && !latestState.paused && !latestState.miniMode && !latestState.activeBreak) {
    didGreetingPlay = true;
    const base = inferActivityState(latestState);
    if (base === 'study') {
      triggerBuddyMoment('study', pickLine('study', getStudyLines()), { durationMs: 3600, bubbleMs: 3400 });
    } else if (base === 'work') {
      triggerBuddyMoment('work', pickLine('work', getWorkLines()), { durationMs: 3600, bubbleMs: 3400 });
    } else {
      const greetTxt = buddyName
        ? `أنا ${buddyName} — يلا نبدأ سَعْي النهاردة! ✨`
        : 'يلا نبدأ سَعْي النهاردة! ✨';
      triggerBuddyMoment('wink', greetTxt, {
        durationMs: 3400,
        bubbleMs: 3200,
        particles: ['#f6c945'],
      });
    }
  }
}, 8000);

setInterval(() => {
  if (buddyBusy) return;
  idleTick += 1;
  const paused = Boolean(latestState && latestState.paused);

  if (paused) {
    syncSleepZz(true);
    window.setAhwagiState(buddyCanvas, 'sleep');
    return;
  }

  syncSleepZz(false);
  if (Date.now() < buddyActionUntil) return;

  if (latestState && !latestState.activeBreak && buddyEnergy !== 'still' && Date.now() >= nextIdlePlayAt) {
    runSpontaneousBuddyAntic();
    return;
  }

  const baseState = inferActivityState(latestState);
  if (baseState === 'idle' && animationsEnabled && buddyEnergy !== 'still' && idleTick % 6 === 0) {
    window.setAhwagiState(buddyCanvas, 'serve');
  } else {
    window.setAhwagiState(buddyCanvas, baseState);
  }
}, 900);

// =============================================================================
// قائمة ⋯ والوضع الليلي وإعدادات الصينية
// =============================================================================
function setMenuOpen(open, { notifyMain = true } = {}) {
  isMenuOpen = Boolean(open);
  widgetMenuEl.classList.toggle('open', isMenuOpen);
  document.body.classList.toggle('menu-open', isMenuOpen);
  if (notifyMain) {
    window.timerAPI.setWidgetMenuOpen(isMenuOpen);
  }
}

function enterMiniMode() {
  if (isMenuOpen) setMenuOpen(false, { notifyMain: false });
  if (isTodoOpen) setTodoPanelVisible(false);
  window.timerAPI.setMiniMode(true);
}

function syncPinMenuLabel(onTop) {
  const pinned = onTop !== false;
  if (menuPinBtn) {
    menuPinBtn.classList.toggle('is-pinned', pinned);
    menuPinBtn.setAttribute('aria-pressed', String(pinned));
  }
  if (menuPinBadgeEl) {
    menuPinBadgeEl.textContent = pinned ? '✓ مفعّل' : 'مغلق';
  }
  if (trayPinBadgeEl) {
    trayPinBadgeEl.classList.toggle('is-pinned', pinned);
    trayPinBadgeEl.setAttribute('aria-pressed', String(pinned));
    const tipAr = pinned
      ? 'مثبّت فوق النوافذ ✓ (دوس للإلغاء)'
      : 'غير مثبّت (دوس للتثبيت فوق النوافذ)';
    const tipEn = pinned
      ? 'Pinned on top ✓ (Click to unpin)'
      : 'Unpinned (Click to pin on top)';
    trayPinBadgeEl.setAttribute('data-tip', tipAr);
    trayPinBadgeEl.setAttribute('data-tip-en', tipEn);
    trayPinBadgeEl.setAttribute('aria-label', tipAr);
  }
}

function applyThemeInfo(info) {
  if (!info) return;
  isNightMode = info.resolvedTheme === 'dark';
  document.documentElement.classList.toggle('no-anim', info.animations === false);
  menuThemeBtn.textContent = isNightMode ? '☀️ الوضع النهاري' : '🌙 الوضع الليلي';
  if (typeof info.alwaysOnTop === 'boolean') syncPinMenuLabel(info.alwaysOnTop);
  if (typeof info.animations === 'boolean') animationsEnabled = info.animations;
  if (info.resetAnim === 'sweep' || info.resetAnim === 'stomp') resetAnimStyle = info.resetAnim;
  if (info.trayShape === 'oct' || info.trayShape === 'hex') trayShape = info.trayShape;
  if (['brass', 'emerald', 'desert', 'sinai', 'cream', 'night'].includes(info.trayFinish)) {
    trayFinish = info.trayFinish;
  }
  if (info.characterGender === 'boy' || info.characterGender === 'girl') {
    characterGender = info.characterGender;
  }
  if (typeof info.buddyName === 'string') {
    syncBuddyNameUI(info.buddyName);
  }
  if (info.buddyEnergy === 'lively' || info.buddyEnergy === 'calm' || info.buddyEnergy === 'still') {
    buddyEnergy = info.buddyEnergy;
  }
  if (typeof info.buddyOutfit === 'string' && typeof window.setAhwagiStyle === 'function') {
    window.setAhwagiStyle(buddyCanvas, info.buddyOutfit);
  }
  if (typeof info.buddyColor === 'string' && typeof window.setAhwagiColor === 'function') {
    window.setAhwagiColor(buddyCanvas, info.buddyColor);
  }
  renderSmoothTray();
}

window.addEventListener('app-theme-change', (e) => applyThemeInfo(e.detail));
if (window.__appThemeState) applyThemeInfo(window.__appThemeState);

// =============================================================================
// النوتة + الصلوات + المهام + الإحصائيات
// =============================================================================
if (noteDayLabelEl) {
  noteDayLabelEl.textContent = `محطات اليوم — ${ARABIC_DAYS_SHORT[new Date().getDay()]}`;
}

function setTodoPanelVisible(expanded) {
  isTodoOpen = Boolean(expanded);
  todoPanel.classList.toggle('open', isTodoOpen);
  todoToggleBtn.classList.toggle('active', isTodoOpen);
  expandArrowEl.textContent = isTodoOpen ? '▴' : '▾';
}

function showDrawerDua(text) {
  if (!text) return;
  if (!isTodoOpen) {
    showBuddyBubble('تقبّل الله 🤍', 1700);
    return;
  }
  drawerDuaToast.textContent = `🤲 ${text}`;
  drawerDuaToast.style.display = 'block';
  if (duaToastTimer) clearTimeout(duaToastTimer);
  duaToastTimer = setTimeout(() => {
    drawerDuaToast.style.display = 'none';
  }, 5000);
}

function buildPrayerArchSvg(status) {
  const check = status === 'done'
    ? '<path class="arch-check" d="M5.4 11.2 L7.2 13 L10.8 8.9"/>'
    : '';
  return `<svg viewBox="0 0 16 19" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <circle class="arch-finial" cx="8" cy="2" r="1.2"/>
    <path class="arch-body" d="M2.2 17 V9.8 C2.2 6.2 5.2 4.4 8 2.8 C10.8 4.4 13.8 6.2 13.8 9.8 V17 Z"/>
    ${check}
  </svg>`;
}

function renderPrayerDots() {
  prayerDotsEl.innerHTML = '';
  const todayList = latestPrayer && Array.isArray(latestPrayer.todayList) ? latestPrayer.todayList : [];
  const nextPrayer = latestPrayer && latestPrayer.nextPrayer;
  const prayersDone = (currentDaySnap && currentDaySnap.prayersDone) || {};

  PRAYER_LABELS.forEach((p) => {
    const done = Boolean(prayersDone[p.key]);
    const isNext = Boolean(
      !done &&
      latestPrayer &&
      latestPrayer.enabled &&
      nextPrayer &&
      !nextPrayer.isTomorrow &&
      nextPrayer.key === p.key
    );
    const info = todayList.find((item) => item.key === p.key);
    const status = done ? 'done' : isNext ? 'next' : 'pending';

    const enNames = {
      fajr: 'Fajr',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
    };
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `prayer-dot${done ? ' done' : ''}${isNext ? ' next' : ''}`;
    const tipAr = `صلاة ${p.nameAr}${info ? ' · ' + info.timeText : ''}${done ? ' ✓' : ' (دوس للتعليم)'}`;
    const timeEn = info
      ? String(info.timeText || '').replace(/\s*ص(?=\s|$)/g, ' AM').replace(/\s*م(?=\s|$)/g, ' PM')
      : '';
    const tipEn = `${enNames[p.key] || p.nameAr}${timeEn ? ' · ' + timeEn : ''}${done ? ' ✓' : ' (Click to mark)'}`;
    dot.setAttribute('data-tip', tipAr);
    dot.setAttribute('data-tip-en', tipEn);
    dot.setAttribute('aria-label', tipAr);
    dot.setAttribute('aria-pressed', String(done));
    dot.innerHTML = buildPrayerArchSvg(status);
    dot.addEventListener('click', async (e) => {
      e.stopPropagation();
      const dateKey = currentDaySnap ? currentDaySnap.dateKey : null;
      const res = await window.timerAPI.togglePrayer(dateKey, p.key, !done);
      if (res && res.snapshot) {
        currentDaySnap = res.snapshot;
        renderPrayerDots();
        renderFooterStats();
      }
      if (res && res.dua) showDrawerDua(res.dua);
    });
    prayerDotsEl.appendChild(dot);
  });
}

function renderPrayerInfo(prayer) {
  latestPrayer = prayer;
  if (!prayer) return;

  if (!prayer.enabled) {
    prayerStripEl.textContent = '🕌 تنبيهات الصلاة واقفة';
  } else if (prayer.nextPrayer) {
    const np = prayer.nextPrayer;
    const tomorrowTag = np.isTomorrow ? ' (بكرة)' : '';
    prayerStripEl.textContent = `🕌 ${np.nameAr}${tomorrowTag} ${np.timeText} · بعد ${np.remainingText}`;
  }
  renderPrayerDots();
}

function renderWeeklyGoal(goal) {
  const g = goal || { text: '', done: false };
  weeklyGoalBanner.classList.toggle('goal-done', Boolean(g.done && g.text));
  if (!g.text) {
    weeklyGoalBannerText.textContent = 'هدف الأسبوع: دوس تحدد هدفك...';
  } else if (g.done) {
    weeklyGoalBannerText.textContent = `هدف الأسبوع: ${g.text} ✓`;
  } else {
    weeklyGoalBannerText.textContent = `هدف الأسبوع: ${g.text}`;
  }
}

function startInlineRename(targetEl, currentName, onCommit, onCancel) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'px-input inline-edit-input';
  input.maxLength = 75;
  input.value = currentName;

  isInlineRenamingWork = true;
  let finished = false;
  const finish = async (save) => {
    if (finished) return;
    finished = true;
    const nextVal = input.value.trim();
    if (save && nextVal && nextVal !== currentName) {
      try {
        await onCommit(nextVal);
      } finally {
        isInlineRenamingWork = false;
        const nextTasks = pendingTasksSnapshot;
        pendingTasksSnapshot = null;
        if (nextTasks) renderTasks(nextTasks);
        else renderTasks(currentTasks);
      }
      return;
    }
    isInlineRenamingWork = false;
    const nextTasks = pendingTasksSnapshot;
    pendingTasksSnapshot = null;
    if (nextTasks) renderTasks(nextTasks);
    else onCancel();
  };

  input.addEventListener('click', (e) => e.stopPropagation());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      finish(true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      finish(false);
    }
  });
  input.addEventListener('blur', () => finish(true));

  targetEl.replaceWith(input);
  input.focus();
  input.select();
}

function renderFooterStats() {
  const doneWork = currentTasks.filter((t) => t.done).length;
  const totalWork = currentTasks.length;
  const pct = totalWork > 0 ? Math.round((doneWork / totalWork) * 100) : 0;
  taskCountTextEl.textContent = `${doneWork}/${totalWork}`;
  statTasksEl.textContent = `✅ ${doneWork}/${totalWork} محطات`;

  if (dailyPctBadgeEl) dailyPctBadgeEl.textContent = `${pct}%`;
  if (dailyProgressFillEl) {
    dailyProgressFillEl.style.width = `${pct}%`;
    dailyProgressFillEl.classList.toggle('complete', totalWork > 0 && doneWork === totalWork);
  }
  if (dailyMotiveTextEl) {
    if (totalWork === 0) {
      dailyMotiveTextEl.textContent = 'جاهز تنطلق؟ اكتب أول محطة وابدأ رحلتك 🧭';
    } else if (doneWork === 0) {
      const unit = totalWork >= 3 && totalWork <= 10 ? 'محطات' : 'محطة';
      dailyMotiveTextEl.textContent = `عندك ${totalWork} ${unit} — ابدأ بأخف واحدة وتوكل على الله 💪`;
    } else if (doneWork === totalWork) {
      dailyMotiveTextEl.textContent = 'يا سلام! ختمت كل محطات النهاردة 🏆';
    } else if (pct >= 50) {
      dailyMotiveTextEl.textContent = `عاش! عدّيت النص — باقي ${totalWork - doneWork} بس ⚡`;
    } else {
      dailyMotiveTextEl.textContent = `انطلاقة جامدة! ختمت ${doneWork} من ${totalWork} — كمّل 🔥`;
    }
  }

  if (currentDaySnap) {
    statWorkEl.textContent = `⏱ ${formatWorkShort(currentDaySnap.workSeconds)} تركيز`;
    statPrayersEl.textContent = `🕌 ${currentDaySnap.prayersDoneCount}/5`;
    statSalawatEl.textContent = `📿 ${currentDaySnap.salawatCount} ﷺ`;
  }
  const streak = latestState && typeof latestState.streak === 'number' ? latestState.streak : 0;
  statStreakEl.textContent = `🔥 ${streak}`;
}

function renderDayReligious(snapshot) {
  if (!snapshot) return;
  currentDaySnap = snapshot;
  renderPrayerDots();

  drawerRelChips.innerHTML = '';
  const items = Array.isArray(snapshot.religiousItems) ? snapshot.religiousItems : [];
  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'ws-empty-state';
    empty.innerHTML = '<span>📿</span><span>ضيف أول ورد أو عادة يومية تحت</span>';
    drawerRelChips.appendChild(empty);
  } else {
    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = `ws-habit-card${item.done ? ' is-done' : ''}`;

      const chk = document.createElement('span');
      chk.className = `ws-chk${item.done ? ' on' : ''}`;
      chk.textContent = item.done ? '✓' : '';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'ws-habit-name';
      nameSpan.textContent = item.name;

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'ws-icon-btn ws-hover-act ws-del-btn';
      delBtn.textContent = '✕';
      delBtn.setAttribute('data-tip', 'حذف من العادات اليومية');
      delBtn.setAttribute('data-tip-en', 'Remove daily habit');
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await window.timerAPI.deleteReligiousTemplate(item.id);
      });

      card.addEventListener('click', async () => {
        const updated = await window.timerAPI.toggleReligiousTask(
          snapshot.dateKey,
          item.id,
          !item.done
        );
        renderDayReligious(updated);
      });

      card.appendChild(chk);
      card.appendChild(nameSpan);
      card.appendChild(delBtn);
      drawerRelChips.appendChild(card);
    });
  }

  const progText = `${snapshot.religiousDoneCount}/${snapshot.religiousTotalCount}`;
  relProgressMini.textContent = progText;
  if (wsHabitsBadgeEl) wsHabitsBadgeEl.textContent = progText;
  renderFooterStats();
}

function renderState(state) {
  if (!state) return;
  latestState = state;
  if (typeof state.alwaysOnTop === 'boolean') syncPinMenuLabel(state.alwaysOnTop);
  if (typeof state.animations === 'boolean') {
    animationsEnabled = state.animations;
    document.documentElement.classList.toggle('no-anim', !animationsEnabled);
  }
  if (state.resetAnim === 'sweep' || state.resetAnim === 'stomp') resetAnimStyle = state.resetAnim;
  if (state.trayShape === 'oct' || state.trayShape === 'hex') trayShape = state.trayShape;
  if (state.trayFinish === 'brass' || state.trayFinish === 'cream' || state.trayFinish === 'night') {
    trayFinish = state.trayFinish;
  }
  if (state.characterGender === 'boy' || state.characterGender === 'girl') {
    characterGender = state.characterGender;
  }
  if (typeof state.buddyName === 'string') {
    syncBuddyNameUI(state.buddyName);
  }
  if (state.buddyEnergy === 'lively' || state.buddyEnergy === 'calm' || state.buddyEnergy === 'still') {
    buddyEnergy = state.buddyEnergy;
  }
  if (typeof state.buddyOutfit === 'string' && typeof window.setAhwagiStyle === 'function') {
    window.setAhwagiStyle(buddyCanvas, state.buddyOutfit);
  }
  if (typeof state.buddyColor === 'string' && typeof window.setAhwagiColor === 'function') {
    window.setAhwagiColor(buddyCanvas, state.buddyColor);
  }

  const wasPaused = prevPausedState;
  prevPausedState = Boolean(state.paused);
  const prevActiveId = currentActiveTaskId;
  currentActiveTaskId = state.activeTaskId || null;

  if (state.activeTask) {
    activeTaskBarEl.classList.add('show');
    activeTaskNameEl.textContent = `▶ شغّال دلوقتي: ${state.activeTask.name}`;
    activeTaskRemEl.textContent = formatCountdown(state.activeTask.remainingSec);
    const fullSec = Math.max(1, (state.activeTask.mins || 30) * 60);
    const taskPct = Math.max(0, Math.min(100, ((fullSec - state.activeTask.remainingSec) / fullSec) * 100));
    activeTaskFillEl.style.width = `${taskPct}%`;
  } else {
    activeTaskBarEl.classList.remove('show');
  }

  const isBreak = Boolean(state.activeBreak);
  document.body.classList.toggle('is-break', isBreak);
  shellEl.classList.toggle('is-paused', Boolean(state.paused));
  statusPillEl.classList.remove('paused', 'break', 'waiting');
  if (isBreak) {
    statusPillEl.textContent = 'في الواحة';
    statusPillEl.classList.add('break');
  } else if (state.popupOpen) {
    statusPillEl.textContent = 'في الواحة';
    statusPillEl.classList.add('break');
  } else if (state.startupWaiting && !state.manualPaused) {
    statusPillEl.textContent = 'جاهز';
    statusPillEl.classList.add('waiting');
  } else if (state.paused) {
    statusPillEl.textContent = 'متوقف';
    statusPillEl.classList.add('paused');
  } else {
    statusPillEl.textContent = 'سائر';
  }

  testBadgeEl.classList.toggle('show', Boolean(state.isTestMode));
  pauseBtn.textContent = state.manualPaused ? '▶' : '⏸';
  syncSleepZz(Boolean(state.paused) && !buddyBusy);

  document.body.classList.toggle('is-mini', Boolean(state.miniMode));
  miniPillEl.classList.toggle('is-break', isBreak);
  if (isBreak) {
    miniClockEl.textContent = formatCountdown(state.activeBreak.remainingSec);
    miniPillEl.classList.remove('has-task');
  } else if (state.activeTask) {
    miniClockEl.textContent = formatCountdown(state.activeTask.remainingSec);
    miniPillEl.classList.add('has-task');
  } else {
    miniClockEl.textContent = formatClock(state.elapsedSeconds);
    miniPillEl.classList.remove('has-task');
  }
  miniDotEl.classList.toggle('paused', Boolean(state.paused));
  miniPillEl.classList.toggle('paused', Boolean(state.paused));
  miniPauseBtn.textContent = state.manualPaused ? '▶' : '⏸';

  if (typeof state.todoExpanded === 'boolean' && state.todoExpanded !== isTodoOpen) {
    setTodoPanelVisible(state.todoExpanded);
  }

  let triggeredTaskStart = false;
  if (prevActiveId !== currentActiveTaskId) {
    renderTasks(currentTasks);
    if (state.activeTask && !state.paused && !buddyBusy) {
      triggeredTaskStart = true;
      const nextAct = inferActivityState(state);
      if (nextAct === 'study') {
        triggerBuddyMoment('study', pickLine('study', getStudyLines()), {
          durationMs: 4200,
          bubbleMs: 3600,
        });
      } else if (nextAct === 'work') {
        triggerBuddyMoment('work', pickLine('work', getWorkLines()), {
          durationMs: 4200,
          bubbleMs: 3600,
        });
      } else if (buddyEnergy !== 'still') {
        triggerBuddyMoment('play', 'يلا نبدأ المهمة سوا! 🚀', {
          durationMs: 3000,
          bubbleMs: 2800,
          hop: true,
        });
      }
    }
  } else if (wasPaused === true && !state.paused && !buddyBusy && !state.miniMode) {
    triggerBuddyMoment('play', 'صحينا! يلا نكمّل ⚡', {
      durationMs: 2800,
      bubbleMs: 2600,
      hop: true,
      particles: ['#f6c945', '#4ce0d2'],
    });
  }

  if (!triggeredTaskStart && !state.paused && !state.activeBreak && buddyEnergy !== 'still' && !buddyBusy) {
    const totalR = Math.max(1, state.rewardIntervalSec || 3600);
    const remR = Math.max(0, state.nextRewardSec || 0);
    const pct = (totalR - remR) / totalR;
    if (pct < 0.2) {
      lastMilestoneBucket = 0;
    } else if (pct >= 0.85 && lastMilestoneBucket < 85) {
      lastMilestoneBucket = 85;
      triggerBuddyMoment('cheer', 'فاضل تكة على تذكرة الواحة! 🎉', {
        durationMs: 3800,
        bubbleMs: 3600,
        particles: ['#f6c945', '#c8382e', '#3a9a4a'],
        hop: true,
      });
    } else if (pct >= 0.5 && lastMilestoneBucket < 50) {
      lastMilestoneBucket = 50;
      triggerBuddyMoment('peek', 'عدّيت النص! استمر 🔥', {
        durationMs: 3600,
        bubbleMs: 3400,
      });
    }
  }

  renderSmoothTray();
  renderFooterStats();
}

function formatTaskTimeText(task, isRunning) {
  const fullSec = task.mins * 60;
  if (!task.done && (isRunning || (typeof task.remainingSec === 'number' && task.remainingSec < fullSec))) {
    return isRunning
      ? `\u2066${formatCountdown(task.remainingSec)}\u2069`
      : `\u2066${formatCountdown(task.remainingSec)}\u2069 / ${task.mins} د`;
  }
  return `${task.mins} د`;
}

function buildTasksStructureKey(list) {
  return JSON.stringify({
    filter: activeCatFilter,
    expanded: [...expandedSubtaskIds].sort(),
    tasks: list.map((t) => [
      t.id,
      t.name,
      Boolean(t.done),
      t.mins,
      t.category || '',
      !t.done && t.id === currentActiveTaskId,
      Array.isArray(t.subtasks) ? t.subtasks.map((s) => [s.id, s.text, Boolean(s.done)]) : [],
    ]),
  });
}

function updateTaskTimesInPlace(list) {
  list.forEach((task) => {
    const isRunning = !task.done && task.id === currentActiveTaskId;
    const escId = CSS.escape(String(task.id));
    const chip = taskListEl.querySelector(`.task-mins[data-task-id="${escId}"]`);
    if (chip) {
      chip.textContent = formatTaskTimeText(task, isRunning);
    }
    if (isRunning) {
      const fill = taskListEl.querySelector(`.ws-task-prog-fill[data-task-id="${escId}"]`);
      if (fill) {
        const fullSec = Math.max(1, (task.mins || 30) * 60);
        const pct = Math.max(0, Math.min(100, ((fullSec - task.remainingSec) / fullSec) * 100));
        fill.style.width = `${pct}%`;
      }
    }
  });
}

function renderCatFilterRow(list) {
  if (!wsCatFilterRowEl) return;
  const usedCats = [...new Set(list.map((t) => t.category).filter((c) => c && CAT_META[c]))];
  if (usedCats.length === 0) {
    activeCatFilter = 'all';
    wsCatFilterRowEl.style.display = 'none';
    wsCatFilterRowEl.innerHTML = '';
    return;
  }
  if (activeCatFilter !== 'all' && !usedCats.includes(activeCatFilter)) {
    activeCatFilter = 'all';
  }
  wsCatFilterRowEl.style.display = 'flex';
  wsCatFilterRowEl.innerHTML = '';

  const allBtn = document.createElement('button');
  allBtn.type = 'button';
  allBtn.className = `ws-filter-chip${activeCatFilter === 'all' ? ' active' : ''}`;
  allBtn.textContent = `الكل (${list.length})`;
  allBtn.addEventListener('click', () => {
    activeCatFilter = 'all';
    renderTasks(currentTasks);
  });
  wsCatFilterRowEl.appendChild(allBtn);

  usedCats.forEach((catKey) => {
    const meta = CAT_META[catKey];
    const count = list.filter((t) => t.category === catKey).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `ws-filter-chip cat-${catKey}${activeCatFilter === catKey ? ' active' : ''}`;
    btn.textContent = `${meta.icon} ${meta.label} (${count})`;
    btn.addEventListener('click', () => {
      activeCatFilter = catKey;
      renderTasks(currentTasks);
    });
    wsCatFilterRowEl.appendChild(btn);
  });
}

function setActiveWsTab(tab) {
  activeWsTab = tab === 'habits' || tab === 'notes' ? tab : 'tasks';
  if (wsTabTasksBtn) {
    wsTabTasksBtn.classList.toggle('active', activeWsTab === 'tasks');
    wsTabTasksBtn.setAttribute('aria-selected', String(activeWsTab === 'tasks'));
  }
  if (wsTabHabitsBtn) {
    wsTabHabitsBtn.classList.toggle('active', activeWsTab === 'habits');
    wsTabHabitsBtn.setAttribute('aria-selected', String(activeWsTab === 'habits'));
  }
  if (wsTabNotesBtn) {
    wsTabNotesBtn.classList.toggle('active', activeWsTab === 'notes');
    wsTabNotesBtn.setAttribute('aria-selected', String(activeWsTab === 'notes'));
  }
  if (wsPaneTasksEl) wsPaneTasksEl.classList.toggle('active', activeWsTab === 'tasks');
  if (wsPaneHabitsEl) wsPaneHabitsEl.classList.toggle('active', activeWsTab === 'habits');
  if (wsPaneNotesEl) wsPaneNotesEl.classList.toggle('active', activeWsTab === 'notes');
}

function formatQuickNoteReminder(note) {
  if (!note || !note.reminderAt) return null;
  if (note.reminderFired) {
    return { text: '✓ تم التذكير', cls: 'fired' };
  }
  const diffMs = note.reminderAt - Date.now();
  const dt = new Date(note.reminderAt);
  const hh = dt.getHours();
  const mm = String(dt.getMinutes()).padStart(2, '0');
  const h12 = hh % 12 || 12;
  const suffix = hh >= 12 ? 'م' : 'ص';
  const timeStr = `${h12}:${mm} ${suffix}`;
  if (diffMs <= 0) return { text: `⏰ الآن · ${timeStr}`, cls: 'soon' };
  const mins = Math.ceil(diffMs / 60000);
  if (mins < 60) return { text: `⏰ بعد ${mins} د`, cls: mins <= 15 ? 'soon' : 'upcoming' };
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return { text: `⏰ بعد ${hrs} س · ${timeStr}`, cls: 'upcoming' };
  return { text: `⏰ ${dt.getDate()}/${dt.getMonth() + 1} · ${timeStr}`, cls: 'upcoming' };
}

function renderNotesDrawer(notes) {
  cachedNotes = Array.isArray(notes) ? notes : [];
  const activeRems = cachedNotes.filter((n) => n && n.reminderAt && !n.reminderFired).length;
  if (wsNotesBadgeEl) {
    wsNotesBadgeEl.textContent = String(cachedNotes.length);
    wsNotesBadgeEl.classList.toggle('has-reminder', activeRems > 0);
  }
  if (!drawerNotesListEl) return;
  drawerNotesListEl.innerHTML = '';

  if (cachedNotes.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'ws-notes-empty';
    empty.textContent = '📌 سجّل فكرة سريعة أو اضبط تذكير فوق — وهفكّرك في ميعادها!';
    drawerNotesListEl.appendChild(empty);
    return;
  }

  cachedNotes.forEach((n) => {
    const safeColor = NOTE_VALID_COLORS.includes(n.color) ? n.color : 'butter';
    const card = document.createElement('div');
    card.className = `ws-note-card note-color-${safeColor}`;

    const top = document.createElement('div');
    top.className = 'ws-note-card-top';

    const clickable = document.createElement('div');
    clickable.className = 'ws-note-clickable';
    clickable.title = 'افتح في بورد الملاحظات للتعديل';
    clickable.addEventListener('click', () => {
      if (window.timerAPI.openNotes) window.timerAPI.openNotes({ editId: n.id });
    });

    const titleEl = document.createElement('div');
    titleEl.className = 'ws-note-title';
    titleEl.textContent = n.title || (n.body ? n.body.split('\n')[0].slice(0, 50) : 'ملاحظة سريعة');
    clickable.appendChild(titleEl);

    if (n.body && n.body.trim() && n.title) {
      const bodyEl = document.createElement('div');
      bodyEl.className = 'ws-note-body';
      bodyEl.textContent = n.body;
      clickable.appendChild(bodyEl);
    }

    const btns = document.createElement('div');
    btns.className = 'ws-note-btns';

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = `ws-note-icon-btn${n.pinned ? ' is-pinned' : ''}`;
    pinBtn.title = n.pinned ? 'فك التثبيت' : 'تثبيت بالأعلى';
    pinBtn.textContent = '📌';
    pinBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.timerAPI.updateNote) {
        window.timerAPI.updateNote({ id: n.id, pinned: !n.pinned });
      }
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'ws-note-icon-btn';
    editBtn.title = 'تعديل في البورد';
    editBtn.textContent = '✏️';
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.timerAPI.openNotes) window.timerAPI.openNotes({ editId: n.id });
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'ws-note-icon-btn';
    delBtn.title = 'حذف الملاحظة';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.timerAPI.deleteNote) window.timerAPI.deleteNote(n.id);
    });

    btns.appendChild(pinBtn);
    btns.appendChild(editBtn);
    btns.appendChild(delBtn);

    top.appendChild(clickable);
    top.appendChild(btns);
    card.appendChild(top);

    const remInfo = formatQuickNoteReminder(n);
    if (remInfo) {
      const remBadge = document.createElement('span');
      remBadge.className = `note-rem-badge ${remInfo.cls}`;
      remBadge.textContent = remInfo.text;
      card.appendChild(remBadge);
    }

    drawerNotesListEl.appendChild(card);
  });
}

async function handleAddQuickNote() {
  if (!quickNoteInputEl || !window.timerAPI.addNote) return;
  const raw = quickNoteInputEl.value.trim();
  if (!raw) {
    quickNoteInputEl.focus();
    return;
  }

  let reminderAt = null;
  if (selectedQuickRemMode === 'custom') {
    const val = quickNoteCustomTimeEl ? quickNoteCustomTimeEl.value : '';
    if (!val) {
      if (quickNoteCustomTimeEl) quickNoteCustomTimeEl.focus();
      showBuddyLine('اختار وقت التذكير الأول 🕐', 2400);
      return;
    }
    const parsed = new Date(val).getTime();
    if (!Number.isFinite(parsed) || parsed <= 0) {
      showBuddyLine('الوقت ده مش صحيح — جرّب تاني', 2400);
      return;
    }
    reminderAt = Math.round(parsed);
  } else if (selectedQuickRemMode) {
    const mins = parseInt(selectedQuickRemMode, 10);
    if (Number.isFinite(mins) && mins > 0) {
      reminderAt = Date.now() + mins * 60000;
    }
  }

  const title = raw.length <= 55 ? raw : raw.slice(0, 52) + '...';
  const body = raw.length <= 55 ? '' : raw;
  const res = await window.timerAPI.addNote({
    title,
    body,
    color: selectedQuickNoteColor,
    pinned: false,
    reminderAt,
  });

  if (res && res.ok) {
    quickNoteInputEl.value = '';
    selectedQuickRemMode = '';
    if (quickNoteCustomTimeEl) quickNoteCustomTimeEl.value = '';
    if (quickNoteCustomTimeRowEl) quickNoteCustomTimeRowEl.style.display = 'none';
    if (quickNoteRemRowEl) {
      quickNoteRemRowEl.querySelectorAll('.note-rem-chip').forEach((b) => {
        b.classList.toggle('active', b.dataset.rem === '');
      });
    }
    if (Array.isArray(res.notes)) renderNotesDrawer(res.notes);
    showBuddyLine(
      reminderAt ? 'تمام! هفكّرك في ميعادها 🔔' : 'حفظتلك الملاحظة في مذكرة الرحلة 📌',
      2500
    );
  }
}

function renderTasks(tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  currentTasks = list;
  const doneCount = list.filter((t) => t.done).length;
  if (wsTasksBadgeEl) wsTasksBadgeEl.textContent = `${doneCount}/${list.length}`;

  if (isInlineRenamingWork) {
    pendingTasksSnapshot = list;
    updateTaskTimesInPlace(list);
    renderFooterStats();
    return;
  }

  renderCatFilterRow(list);

  const nextKey = buildTasksStructureKey(list);
  if (list.length > 0 && nextKey === lastRenderedTasksKey) {
    updateTaskTimesInPlace(list);
    renderFooterStats();
    return;
  }

  const prevScroll = taskListEl.scrollTop;
  taskListEl.innerHTML = '';
  lastRenderedTasksKey = nextKey;

  const filteredList =
    activeCatFilter === 'all' ? list : list.filter((t) => t.category === activeCatFilter);

  if (filteredList.length === 0) {
    const emptyEl = document.createElement('li');
    emptyEl.className = 'ws-empty-state';
    emptyEl.innerHTML =
      list.length === 0
        ? '<span>✨</span><span>اكتب أول مهمة فوق وقسّم يومك ببساطة</span>'
        : '<span>🔍</span><span>مفيش مهام في التصنيف ده حالياً</span>';
    taskListEl.appendChild(emptyEl);
    renderFooterStats();
    return;
  }

  filteredList.forEach((task) => {
    const isRunning = !task.done && task.id === currentActiveTaskId;
    const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
    const subDone = subtasks.filter((s) => s.done).length;
    const isSubOpen = expandedSubtaskIds.has(task.id);

    const li = document.createElement('li');
    li.className = `ws-task-card${task.done ? ' is-done' : ''}${isRunning ? ' is-active' : ''}${isSubOpen ? ' has-subtasks-open' : ''}`;

    const mainRow = document.createElement('div');
    mainRow.className = 'ws-task-main';

    const chkBtn = document.createElement('button');
    chkBtn.type = 'button';
    chkBtn.className = `ws-chk${task.done ? ' on' : ''}`;
    chkBtn.textContent = task.done ? '✓' : '';
    chkBtn.setAttribute('data-tip', task.done ? 'إرجاعها لسه شغّالة' : 'تمت المهمة ✓');
    chkBtn.setAttribute('data-tip-en', task.done ? 'Mark incomplete' : 'Mark done ✓');
    chkBtn.addEventListener('click', async () => {
      if (!task.done) {
        await window.timerAPI.finishTask(task.id);
        triggerBuddyMoment('cool', 'عظمة على عظمة! خلّصتها 😎', {
          durationMs: 4200,
          bubbleMs: 3600,
          particles: ['#f6c945', '#4ce0d2', '#3a9a4a', '#c8382e'],
          hop: true,
        });
      } else {
        const dateKey = currentDaySnap ? currentDaySnap.dateKey : null;
        await window.timerAPI.toggleDayTask(dateKey, task.id, false);
      }
    });
    mainRow.appendChild(chkBtn);

    const body = document.createElement('div');
    body.className = 'ws-task-body';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'ws-task-title';
    nameSpan.textContent = task.name;
    nameSpan.setAttribute('data-tip', 'دبل كليك لتعديل الاسم');
    nameSpan.setAttribute('data-tip-en', 'Double-click to rename');
    const triggerWorkRename = () => {
      startInlineRename(
        nameSpan,
        task.name,
        async (newName) => {
          const updated = await window.timerAPI.renameTask(null, task.id, newName);
          renderTasks(updated);
        },
        () => renderTasks(currentTasks)
      );
    };
    nameSpan.addEventListener('dblclick', triggerWorkRename);
    body.appendChild(nameSpan);

    const metaRow = document.createElement('div');
    metaRow.className = 'ws-task-meta';

    if (task.category && CAT_META[task.category]) {
      const catBadge = document.createElement('span');
      catBadge.className = `ws-cat-pill cat-${task.category}`;
      catBadge.textContent = `${CAT_META[task.category].icon} ${CAT_META[task.category].label}`;
      metaRow.appendChild(catBadge);
    }

    const timeSpan = document.createElement('span');
    timeSpan.className = 'task-mins ws-time-pill mono';
    timeSpan.dataset.taskId = String(task.id);
    timeSpan.textContent = formatTaskTimeText(task, isRunning);
    metaRow.appendChild(timeSpan);

    if (subtasks.length > 0) {
      const subBadge = document.createElement('button');
      subBadge.type = 'button';
      subBadge.className = `ws-sub-pill mono${subDone === subtasks.length ? ' is-all-done' : ''}`;
      subBadge.textContent = `↳ ${subDone}/${subtasks.length}`;
      subBadge.setAttribute('data-tip', isSubOpen ? 'إخفاء الخطوات الفرعية' : 'عرض الخطوات الفرعية');
      subBadge.setAttribute('data-tip-en', isSubOpen ? 'Hide subtasks' : 'Show subtasks');
      subBadge.addEventListener('click', () => {
        if (expandedSubtaskIds.has(task.id)) expandedSubtaskIds.delete(task.id);
        else expandedSubtaskIds.add(task.id);
        renderTasks(currentTasks);
      });
      metaRow.appendChild(subBadge);
    }

    body.appendChild(metaRow);
    mainRow.appendChild(body);

    const actions = document.createElement('div');
    actions.className = 'ws-task-actions';

    if (!task.done) {
      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = `ws-play-btn${isRunning ? ' running' : ''}`;
      playBtn.textContent = isRunning ? '⏸' : '▶';
      playBtn.setAttribute('data-tip', isRunning ? 'إيقاف مؤقت' : 'ابدأ عدّاد المهمة');
      playBtn.setAttribute('data-tip-en', isRunning ? 'Pause timer' : 'Start task timer');
      playBtn.addEventListener('click', () => {
        if (isRunning) window.timerAPI.stopTaskTimer();
        else window.timerAPI.startTaskTimer(task.id);
      });
      actions.appendChild(playBtn);
    }

    const subToggleBtn = document.createElement('button');
    subToggleBtn.type = 'button';
    subToggleBtn.className = `ws-icon-btn${isSubOpen || subtasks.length > 0 ? ' is-pinned-vis' : ' ws-hover-act'}${isSubOpen ? ' active' : ''}`;
    subToggleBtn.textContent = '↳';
    subToggleBtn.setAttribute('data-tip', 'خطوات فرعية (Subtasks)');
    subToggleBtn.setAttribute('data-tip-en', 'Subtasks');
    subToggleBtn.addEventListener('click', () => {
      if (expandedSubtaskIds.has(task.id)) expandedSubtaskIds.delete(task.id);
      else expandedSubtaskIds.add(task.id);
      renderTasks(currentTasks);
    });
    actions.appendChild(subToggleBtn);

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'ws-icon-btn ws-hover-act';
    editBtn.textContent = '✎';
    editBtn.setAttribute('data-tip', 'تعديل الاسم');
    editBtn.setAttribute('data-tip-en', 'Rename');
    editBtn.addEventListener('click', triggerWorkRename);
    actions.appendChild(editBtn);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'ws-icon-btn ws-hover-act ws-del-btn';
    delBtn.textContent = '✕';
    delBtn.setAttribute('data-tip', 'حذف المهمة');
    delBtn.setAttribute('data-tip-en', 'Delete task');
    delBtn.addEventListener('click', () => {
      expandedSubtaskIds.delete(task.id);
      window.timerAPI.deleteTask(task.id);
    });
    actions.appendChild(delBtn);

    mainRow.appendChild(actions);
    li.appendChild(mainRow);

    if (isRunning) {
      const fullSec = Math.max(1, (task.mins || 30) * 60);
      const pct = Math.max(0, Math.min(100, ((fullSec - task.remainingSec) / fullSec) * 100));
      const prog = document.createElement('div');
      prog.className = 'ws-task-prog';
      const fill = document.createElement('i');
      fill.className = 'ws-task-prog-fill';
      fill.dataset.taskId = String(task.id);
      fill.style.width = `${pct}%`;
      prog.appendChild(fill);
      li.appendChild(prog);
    }

    if (isSubOpen) {
      const subWrap = document.createElement('div');
      subWrap.className = 'ws-subtasks-wrap';

      subtasks.forEach((sub) => {
        const sRow = document.createElement('div');
        sRow.className = `ws-sub-row${sub.done ? ' is-done' : ''}`;

        const sChk = document.createElement('button');
        sChk.type = 'button';
        sChk.className = `ws-sub-chk${sub.done ? ' on' : ''}`;
        sChk.textContent = sub.done ? '✓' : '';
        sChk.addEventListener('click', async () => {
          if (window.timerAPI.toggleSubtask) {
            const becomingDone = !sub.done;
            const updated = await window.timerAPI.toggleSubtask(task.id, sub.id, becomingDone);
            renderTasks(updated);
            if (becomingDone && buddyEnergy !== 'still') {
              triggerBuddyMoment('play', 'خطوة حلوة، اللي بعده! ✓', {
                durationMs: 2600,
                bubbleMs: 2400,
                particles: ['#3a9a4a', '#f6c945'],
                hop: true,
              });
            }
          }
        });

        const sText = document.createElement('span');
        sText.className = 'ws-sub-text';
        sText.textContent = sub.text;

        const sDel = document.createElement('button');
        sDel.type = 'button';
        sDel.className = 'ws-sub-del';
        sDel.textContent = '✕';
        sDel.addEventListener('click', async () => {
          if (window.timerAPI.deleteSubtask) {
            const updated = await window.timerAPI.deleteSubtask(task.id, sub.id);
            renderTasks(updated);
          }
        });

        sRow.appendChild(sChk);
        sRow.appendChild(sText);
        sRow.appendChild(sDel);
        subWrap.appendChild(sRow);
      });

      const addSubRow = document.createElement('div');
      addSubRow.className = 'ws-sub-add-row';

      const subInput = document.createElement('input');
      subInput.type = 'text';
      subInput.className = 'ws-sub-input';
      subInput.placeholder = 'أضف خطوة فرعية...';
      subInput.maxLength = 80;

      const subAddBtn = document.createElement('button');
      subAddBtn.type = 'button';
      subAddBtn.className = 'ws-sub-add-btn';
      subAddBtn.textContent = '+';
      subAddBtn.setAttribute('data-tip', 'إضافة خطوة');
      subAddBtn.setAttribute('data-tip-en', 'Add step');

      const submitSub = async () => {
        const text = subInput.value.trim();
        if (!text || !window.timerAPI.addSubtask) {
          subInput.focus();
          return;
        }
        subInput.value = '';
        const updated = await window.timerAPI.addSubtask(task.id, text);
        renderTasks(updated);
        const nextInput = taskListEl.querySelector(`.ws-sub-input[data-sub-for="${CSS.escape(String(task.id))}"]`);
        if (nextInput) nextInput.focus();
      };
      subInput.dataset.subFor = String(task.id);
      subInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitSub();
        }
      });
      subAddBtn.addEventListener('click', submitSub);

      addSubRow.appendChild(subInput);
      addSubRow.appendChild(subAddBtn);
      subWrap.appendChild(addSubRow);

      li.appendChild(subWrap);
    }

    taskListEl.appendChild(li);
  });

  taskListEl.scrollTop = prevScroll;
  renderFooterStats();
}

async function handleAddTask() {
  const parsed = parseQuickTask(quickTaskInput.value);
  if (!parsed) {
    quickTaskInput.focus();
    return;
  }
  quickTaskInput.value = '';
  const updated = await window.timerAPI.addTask(parsed.name, parsed.mins, null, null, selectedQuickCat);
  renderTasks(updated);
  if (buddyEnergy !== 'still') {
    triggerBuddyMoment('wink', 'اتسجّلت في محطات اليوم! يلا بينا 🧭', {
      durationMs: 2600,
      bubbleMs: 2400,
    });
  }
  quickTaskInput.focus();
}

async function handleAddReligiousTask() {
  const name = relTaskInput.value.trim();
  if (!name) {
    relTaskInput.focus();
    return;
  }
  relTaskInput.value = '';
  await window.timerAPI.addReligiousTemplate(name);
  const snap = await window.timerAPI.getDaySnapshot();
  renderDayReligious(snap);
  relTaskInput.focus();
}

function resetNewDayConfirm() {
  awaitingNewDayConfirm = false;
  newDayBtn.textContent = 'يوم جديد';
  newDayBtn.classList.remove('danger');
  if (confirmNewDayTimer) {
    clearTimeout(confirmNewDayTimer);
    confirmNewDayTimer = null;
  }
}

// ربط الأزرار والأحداث
todoToggleBtn.addEventListener('click', () => {
  if (isMenuOpen) setMenuOpen(false);
  const next = !isTodoOpen;
  setTodoPanelVisible(next);
  window.timerAPI.setTodoExpanded(next);
});

pauseBtn.addEventListener('click', () => window.timerAPI.togglePause());
if (endBreakBtn) {
  endBreakBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    window.timerAPI.stopBreak();
  });
}
if (quickMiniBtn) {
  quickMiniBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    enterMiniMode();
  });
}
activeTaskStopBtn.addEventListener('click', () => window.timerAPI.stopTaskTimer());
weeklyGoalBanner.addEventListener('click', () => window.timerAPI.openDashboard());
if (wsJourneyStripEl) {
  wsJourneyStripEl.addEventListener('click', () => {
    window.timerAPI.openDashboard({ tab: 'journey' });
  });
}

moreBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  setMenuOpen(!isMenuOpen);
});

widgetMenuEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;

  if (act === 'mini') {
    enterMiniMode();
    return;
  }
  if (act === 'hide') {
    setMenuOpen(false, { notifyMain: false });
    window.timerAPI.hideWidget();
    return;
  }
  if (act === 'quit') {
    setMenuOpen(false, { notifyMain: false });
    window.timerAPI.quitApp();
    return;
  }

  setMenuOpen(false);

  if (act === 'dashboard') window.timerAPI.openDashboard();
  else if (act === 'adhkar') window.timerAPI.openDashboard({ tab: 'adhkar' });
  else if (act === 'notes') { if (window.timerAPI.openNotes) window.timerAPI.openNotes(); }
  else if (act === 'opening-dua') showStartupDua();
  else if (act === 'settings') window.timerAPI.openSettings();
  else if (act === 'theme') window.timerAPI.toggleTheme();
  else if (act === 'pin') window.timerAPI.toggleAlwaysOnTop();
  else if (act === 'reset') window.timerAPI.resetTimer();
});

document.addEventListener('click', (e) => {
  if (isMenuOpen && !e.target.closest('.more-wrap')) setMenuOpen(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isMenuOpen) setMenuOpen(false);
  if (e.ctrlKey && e.key.toLowerCase() === 'm') {
    e.preventDefault();
    if (document.body.classList.contains('is-mini')) {
      window.timerAPI.setMiniMode(false);
    } else {
      enterMiniMode();
    }
  }
});

window.addEventListener('blur', () => {
  if (isMenuOpen) setMenuOpen(false);
});

if (trayPinBadgeEl) {
  trayPinBadgeEl.addEventListener('click', (e) => {
    e.stopPropagation();
    window.timerAPI.toggleAlwaysOnTop();
  });
}

miniPauseBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  window.timerAPI.togglePause();
});
miniExpandBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  window.timerAPI.setMiniMode(false);
});
if (miniHideBtn) {
  miniHideBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    window.timerAPI.hideWidget();
  });
}
miniPillEl.addEventListener('dblclick', (e) => {
  if (e.target.closest('.mini-pill-btns')) return;
  window.timerAPI.setMiniMode(false);
});

addTaskBtn.addEventListener('click', handleAddTask);
quickTaskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleAddTask();
});
if (quickDurRowEl) {
  quickDurRowEl.addEventListener('click', (e) => {
    const chip = e.target.closest('.dur-chip[data-mins]');
    if (!chip) return;
    const mins = parseInt(chip.dataset.mins, 10);
    if (!Number.isFinite(mins)) return;
    selectedQuickMins = mins;
    quickDurRowEl.querySelectorAll('.dur-chip').forEach((btn) => {
      btn.classList.toggle('active', btn === chip);
    });
    quickTaskInput.focus();
  });
}

if (quickCatRowEl) {
  quickCatRowEl.addEventListener('click', (e) => {
    const chip = e.target.closest('.ws-cat-chip');
    if (!chip) return;
    selectedQuickCat = chip.dataset.cat || '';
    quickCatRowEl.querySelectorAll('.ws-cat-chip').forEach((btn) => {
      btn.classList.toggle('active', btn === chip);
    });
    quickTaskInput.focus();
  });
}

if (wsTabTasksBtn) {
  wsTabTasksBtn.addEventListener('click', () => setActiveWsTab('tasks'));
}
if (wsTabHabitsBtn) {
  wsTabHabitsBtn.addEventListener('click', () => setActiveWsTab('habits'));
}
if (wsTabNotesBtn) {
  wsTabNotesBtn.addEventListener('click', () => setActiveWsTab('notes'));
}
if (openNotesBoardBtn) {
  openNotesBoardBtn.addEventListener('click', () => {
    if (window.timerAPI.openNotes) window.timerAPI.openNotes();
  });
}
if (quickNoteColorRowEl) {
  quickNoteColorRowEl.addEventListener('click', (e) => {
    const dot = e.target.closest('.note-dot-btn[data-color]');
    if (!dot) return;
    selectedQuickNoteColor = dot.dataset.color;
    quickNoteColorRowEl.querySelectorAll('.note-dot-btn').forEach((b) => {
      b.classList.toggle('active', b === dot);
    });
  });
}
if (quickNoteRemRowEl) {
  quickNoteRemRowEl.addEventListener('click', (e) => {
    const chip = e.target.closest('.note-rem-chip');
    if (!chip) return;
    selectedQuickRemMode = chip.dataset.rem || '';
    quickNoteRemRowEl.querySelectorAll('.note-rem-chip').forEach((b) => {
      b.classList.toggle('active', b === chip);
    });
    if (quickNoteCustomTimeRowEl) {
      quickNoteCustomTimeRowEl.style.display = selectedQuickRemMode === 'custom' ? 'flex' : 'none';
    }
  });
}
if (addQuickNoteBtn) {
  addQuickNoteBtn.addEventListener('click', handleAddQuickNote);
}
if (quickNoteInputEl) {
  quickNoteInputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAddQuickNote();
  });
}

addRelTaskBtn.addEventListener('click', handleAddReligiousTask);
relTaskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleAddReligiousTask();
});

newDayBtn.addEventListener('click', async () => {
  if (!awaitingNewDayConfirm) {
    awaitingNewDayConfirm = true;
    newDayBtn.textContent = 'متأكد؟';
    newDayBtn.classList.add('danger');
    confirmNewDayTimer = setTimeout(resetNewDayConfirm, 3000);
    return;
  }
  resetNewDayConfirm();
  const updated = await window.timerAPI.clearTasks();
  renderTasks(updated);
  playSweepAnimation({ wipeClock: false, bubbleText: 'بداية يوم جديد بالتوفيق! ✨' });
});

window.timerAPI.onTimerUpdate(renderState);
window.timerAPI.onTasksUpdate(renderTasks);
window.timerAPI.onPrayerUpdate(renderPrayerInfo);
window.timerAPI.onWeeklyGoalUpdate(renderWeeklyGoal);
window.timerAPI.onJournalUpdate(renderDayReligious);
if (window.timerAPI.onNotesUpdate) {
  window.timerAPI.onNotesUpdate(renderNotesDrawer);
}
if (window.timerAPI.onJourneyUpdate) {
  window.timerAPI.onJourneyUpdate(renderJourneyStrip);
}

window.timerAPI.onResetAnim((payload) => {
  const fromSec = payload && typeof payload.fromSeconds === 'number' ? payload.fromSeconds : 0;
  if (resetAnimStyle === 'sweep') {
    playSweepAnimation({ fromSeconds: fromSec, wipeClock: true, bubbleText: 'صفّرنا وبدأنا على نضافة ✨' });
  } else {
    playStompReset(fromSec);
  }
});

window.timerAPI.onWidgetCelebrate(() => {
  playCelebrateJump('عاش! تستاهل استراحة في الواحة 🏝️');
});

window.timerAPI.onMiniPeek((payload) => {
  miniWrapEl.classList.toggle('is-peeking', Boolean(payload && payload.active));
});
if (window.timerAPI.onMiniHover) {
  window.timerAPI.onMiniHover((hovered) => {
    if (miniPillEl) miniPillEl.classList.toggle('is-hovered', Boolean(hovered));
  });
}

initTrayRing();
initMiniRing();
syncBuddyNameUI(buddyName);
renderSmoothTray();
if (window.timerAPI.onShowStartupDua) {
  window.timerAPI.onShowStartupDua(() => {
    showStartupDua({ isStartupGate: true });
  });
}
window.timerAPI.getState().then(renderState);
window.timerAPI.getTasks().then(renderTasks);
window.timerAPI.getPrayerInfo().then(renderPrayerInfo);
window.timerAPI.getWeeklyGoal().then(renderWeeklyGoal);
window.timerAPI.getDaySnapshot().then(renderDayReligious);
if (window.timerAPI.getNotes) {
  window.timerAPI.getNotes().then(renderNotesDrawer);
}
