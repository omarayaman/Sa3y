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
const traySteamEl = document.getElementById('traySteam');
const trayClockEl = document.getElementById('trayClock');
const traySubEl = document.getElementById('traySub');

const statusPillEl = document.getElementById('statusPill');
const testBadgeEl = document.getElementById('testBadge');

const buddyCanvas = document.getElementById('miniBuddy');
const buddyBubbleEl = document.getElementById('buddyBubble');
const buddyZzEl = document.getElementById('buddyZz');

const pauseBtn = document.getElementById('pauseBtn');
const moreBtn = document.getElementById('moreBtn');
const widgetMenuEl = document.getElementById('widgetMenu');
const menuThemeBtn = document.getElementById('menuThemeBtn');
const menuPinBtn = document.getElementById('menuPinBtn');

const prayerDotsEl = document.getElementById('prayerDots');
const prayerStripEl = document.getElementById('prayerStrip');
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
const addTaskBtn = document.getElementById('addTaskBtn');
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
    const mins = Math.max(1, Math.min(600, parseInt(match[2], 10) || 30));
    return { name: match[1].trim().slice(0, 75), mins };
  }
  return { name: text.slice(0, 75), mins: 30 };
}

// =============================================================================
// الصينية السداسية / الثمانية الناعمة (SVG 40-Tick Ring + Glass Tea Cup)
// =============================================================================
function initTrayRing() {
  if (!trayRingSvg) return;
  const ns = 'http://www.w3.org/2000/svg';
  trayRingSvg.textContent = '';
  ringRects = [];
  for (let i = 0; i < RING_TICKS; i++) {
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', '-1.65');
    rect.setAttribute('y', '-47');
    rect.setAttribute('width', '3.3');
    rect.setAttribute('height', '8');
    rect.setAttribute('rx', '0.8');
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
  const total = Math.max(1, latestState.rewardIntervalSec || 3600);
  const rem = Math.max(0, latestState.nextRewardSec || 0);
  return Math.max(0, Math.min(1, (total - rem) / total));
}

function applyTrayAppearanceClasses() {
  const isOct = trayShape === 'oct';
  const isCream = trayFinish === 'cream';
  const isNight = trayFinish === 'night';
  const isFlash = trayFlashTicks > 0;
  [trayUnitEl, miniPillEl].forEach((el) => {
    if (!el) return;
    el.classList.toggle('shape-oct', isOct);
    el.classList.toggle('finish-cream', isCream);
    el.classList.toggle('finish-night', isNight);
    el.classList.toggle('is-flashing', isFlash);
  });
}

function renderSmoothTray() {
  applyTrayAppearanceClasses();
  const paused = Boolean(latestState && latestState.paused);
  const running = !paused;
  const p = getCurrentTrayProgress();
  const filled = Math.floor(p * RING_TICKS);
  const blinkOn = trayBlinkTick % 2 === 0;
  const onColor = trayFinish === 'night' ? '#2a9d8f' : '#f6c945';
  const dimColor = trayFinish === 'night' ? '#1c5a53' : '#9b7d2a';
  const offColor = '#3a3026';

  for (let i = 0; i < ringRects.length; i++) {
    let color = offColor;
    if (trayFlashTicks > 0) {
      color = (i + trayFlashTicks * 2) % 8 < 4 ? '#ffe47a' : '#d4a640';
    } else if (i < filled || (i === filled && running && blinkOn && animationsEnabled)) {
      color = running ? onColor : dimColor;
    }
    ringRects[i].setAttribute('fill', color);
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
  if (miniTeaFillEl) miniTeaFillEl.style.height = pctStr;
  if (traySteamEl) {
    traySteamEl.classList.toggle('on', p >= 0.72 || trayFlashTicks > 0);
  }

  const clockStr =
    displayedClockOverride !== null
      ? displayedClockOverride
      : latestState
        ? latestState.activeTask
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
    if (!running) {
      traySubEl.textContent = 'مستنيك…';
    } else if (latestState) {
      traySubEl.textContent = `الشاي بعد ${formatRemaining(latestState.nextRewardSec || 0, latestState.isTestMode)}`;
    } else {
      traySubEl.textContent = 'الشاي بعد 60 د';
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
    window.timerAPI.setMiniMode(true);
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
    showBuddyBubble('يلا من الأول يا معلّم! 💪', 1500);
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
  bubbleText = 'نضّفنا الترابيزة ✨',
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

async function playCelebrateJump(bubbleText = 'واحد شاي في الخمسينة! 🍵') {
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
  if (animationsEnabled && idleTick % 5 === 0) {
    window.setAhwagiState(buddyCanvas, 'serve');
  } else {
    window.setAhwagiState(buddyCanvas, 'idle');
  }
}, 900);

// =============================================================================
// قائمة ⋯ والوضع الليلي وإعدادات الصينية
// =============================================================================
function setMenuOpen(open) {
  isMenuOpen = Boolean(open);
  widgetMenuEl.classList.toggle('open', isMenuOpen);
  window.timerAPI.setWidgetMenuOpen(isMenuOpen);
}

function syncPinMenuLabel(onTop) {
  if (!menuPinBtn) return;
  menuPinBtn.textContent = onTop !== false ? '📌 عائم فوق الكل: شغّال' : '📌 عائم فوق الكل: مقفول';
}

function applyThemeInfo(info) {
  if (!info) return;
  isNightMode = info.resolvedTheme === 'dark';
  document.documentElement.classList.toggle('no-anim', info.animations === false);
  menuThemeBtn.textContent = isNightMode ? '☀️ وضع نهاري' : '🌙 وضع ليلي';
  if (typeof info.alwaysOnTop === 'boolean') syncPinMenuLabel(info.alwaysOnTop);
  if (typeof info.animations === 'boolean') animationsEnabled = info.animations;
  if (info.resetAnim === 'sweep' || info.resetAnim === 'stomp') resetAnimStyle = info.resetAnim;
  if (info.trayShape === 'oct' || info.trayShape === 'hex') trayShape = info.trayShape;
  if (info.trayFinish === 'brass' || info.trayFinish === 'cream' || info.trayFinish === 'night') {
    trayFinish = info.trayFinish;
  }
  renderSmoothTray();
}

window.addEventListener('app-theme-change', (e) => applyThemeInfo(e.detail));
if (window.__appThemeState) applyThemeInfo(window.__appThemeState);

// =============================================================================
// النوتة + الصلوات + المهام + الإحصائيات
// =============================================================================
if (noteDayLabelEl) {
  noteDayLabelEl.textContent = `طلبات النهاردة — ${ARABIC_DAYS_SHORT[new Date().getDay()]}`;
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

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `prayer-dot${done ? ' done' : ''}${isNext ? ' next' : ''}`;
    dot.title = `${p.nameAr}${info ? ' — ' + info.timeText : ''}${done ? ' ✓' : ''}`;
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
    weeklyGoalBannerText.textContent = 'نيّة الأسبوع: دوس تحدد نيّتك...';
  } else if (g.done) {
    weeklyGoalBannerText.textContent = `نيّة الأسبوع: ${g.text} ✓`;
  } else {
    weeklyGoalBannerText.textContent = `نيّة الأسبوع: ${g.text}`;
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
  taskCountTextEl.textContent = `${doneWork}/${totalWork}`;
  statTasksEl.textContent = `✅ ${doneWork}/${totalWork} طلبات`;

  if (currentDaySnap) {
    statWorkEl.textContent = `⏱ ${formatWorkShort(currentDaySnap.workSeconds)} قعدة`;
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
    const empty = document.createElement('span');
    empty.className = 'quick-hint';
    empty.textContent = 'ضيف أول ورد يومي تحت';
    drawerRelChips.appendChild(empty);
  } else {
    items.forEach((item) => {
      const chip = document.createElement('div');
      chip.className = `rel-chip${item.done ? ' on' : ''}`;

      const toggleSpan = document.createElement('span');
      toggleSpan.textContent = `${item.done ? '✓ ' : ''}${item.name}`;
      toggleSpan.style.cursor = 'pointer';
      chip.addEventListener('click', async () => {
        const updated = await window.timerAPI.toggleReligiousTask(
          snapshot.dateKey,
          item.id,
          !item.done
        );
        renderDayReligious(updated);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'rel-chip-del';
      delBtn.textContent = '✕';
      delBtn.title = 'حذف من الأوراد اليومية';
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await window.timerAPI.deleteReligiousTemplate(item.id);
      });

      chip.appendChild(toggleSpan);
      chip.appendChild(delBtn);
      drawerRelChips.appendChild(chip);
    });
  }

  relProgressMini.textContent = `${snapshot.religiousDoneCount}/${snapshot.religiousTotalCount}`;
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

  shellEl.classList.toggle('is-paused', Boolean(state.paused));
  statusPillEl.classList.remove('paused', 'break');
  if (state.popupOpen) {
    statusPillEl.textContent = 'بريك';
    statusPillEl.classList.add('break');
  } else if (state.paused) {
    statusPillEl.textContent = 'مستنيك';
    statusPillEl.classList.add('paused');
  } else {
    statusPillEl.textContent = 'شغّال';
  }

  testBadgeEl.classList.toggle('show', Boolean(state.isTestMode));
  pauseBtn.textContent = state.manualPaused ? '▶' : '⏸';
  syncSleepZz(Boolean(state.paused) && !buddyBusy);

  document.body.classList.toggle('is-mini', Boolean(state.miniMode));
  if (state.activeTask) {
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

  if (prevActiveId !== currentActiveTaskId) renderTasks(currentTasks);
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
  return JSON.stringify(
    list.map((t) => [
      t.id,
      t.name,
      Boolean(t.done),
      t.mins,
      !t.done && t.id === currentActiveTaskId,
    ])
  );
}

function updateTaskTimesInPlace(list) {
  list.forEach((task) => {
    const isRunning = !task.done && task.id === currentActiveTaskId;
    const chip = taskListEl.querySelector(`.task-mins[data-task-id="${CSS.escape(String(task.id))}"]`);
    if (chip) {
      chip.textContent = formatTaskTimeText(task, isRunning);
    }
  });
}

function renderTasks(tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  currentTasks = list;

  if (isInlineRenamingWork) {
    pendingTasksSnapshot = list;
    updateTaskTimesInPlace(list);
    renderFooterStats();
    return;
  }

  const nextKey = buildTasksStructureKey(list);
  if (list.length > 0 && nextKey === lastRenderedTasksKey) {
    updateTaskTimesInPlace(list);
    renderFooterStats();
    return;
  }

  const prevScroll = taskListEl.scrollTop;
  taskListEl.innerHTML = '';
  lastRenderedTasksKey = nextKey;

  if (list.length === 0) {
    const emptyEl = document.createElement('li');
    emptyEl.className = 'task-empty';
    emptyEl.textContent = 'النوتة فاضية — سجّل أول طلب فوق (مثلاً: التقرير 30)';
    taskListEl.appendChild(emptyEl);
    renderFooterStats();
    return;
  }

  list.forEach((task) => {
    const isRunning = !task.done && task.id === currentActiveTaskId;

    const li = document.createElement('li');
    li.className = `task-item${task.done ? ' done' : ''}${isRunning ? ' is-active' : ''}`;

    const chkBtn = document.createElement('button');
    chkBtn.type = 'button';
    chkBtn.className = `px-box note-tick${task.done ? ' on' : ''}`;
    chkBtn.textContent = task.done ? '✓' : '';
    chkBtn.title = task.done ? 'رجّعه لسه شغال' : 'خلصانة!';
    chkBtn.addEventListener('click', async () => {
      if (!task.done) {
        await window.timerAPI.finishTask(task.id);
      } else {
        const dateKey = currentDaySnap ? currentDaySnap.dateKey : null;
        await window.timerAPI.toggleDayTask(dateKey, task.id, false);
      }
    });
    li.appendChild(chkBtn);

    const nameSpan = document.createElement('span');
    nameSpan.className = 'task-name';
    nameSpan.textContent = task.name;
    nameSpan.title = 'دبل كليك تعدّل الاسم';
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
    li.appendChild(nameSpan);

    const timeSpan = document.createElement('span');
    timeSpan.className = 'task-mins mono';
    timeSpan.dataset.taskId = String(task.id);
    timeSpan.textContent = formatTaskTimeText(task, isRunning);
    li.appendChild(timeSpan);

    if (!task.done) {
      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = `task-play-btn${isRunning ? ' running' : ''}`;
      playBtn.textContent = isRunning ? '⏸' : '▶';
      playBtn.title = isRunning ? 'استنى شوية' : 'ابدأ عدّاد الطلب';
      playBtn.addEventListener('click', () => {
        if (isRunning) window.timerAPI.stopTaskTimer();
        else window.timerAPI.startTaskTimer(task.id);
      });
      li.appendChild(playBtn);
    }

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'task-edit-btn';
    editBtn.textContent = '✎';
    editBtn.title = 'تعديل الاسم';
    editBtn.addEventListener('click', triggerWorkRename);
    li.appendChild(editBtn);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'task-del-btn';
    delBtn.textContent = '✕';
    delBtn.title = 'مسح الطلب';
    delBtn.addEventListener('click', () => window.timerAPI.deleteTask(task.id));
    li.appendChild(delBtn);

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
  const updated = await window.timerAPI.addTask(parsed.name, parsed.mins, null);
  renderTasks(updated);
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
  newDayBtn.textContent = 'صباحية جديدة';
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
activeTaskStopBtn.addEventListener('click', () => window.timerAPI.stopTaskTimer());
weeklyGoalBanner.addEventListener('click', () => window.timerAPI.openDashboard());

moreBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  setMenuOpen(!isMenuOpen);
});

widgetMenuEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;
  setMenuOpen(false);

  if (act === 'dashboard') window.timerAPI.openDashboard();
  else if (act === 'settings') window.timerAPI.openSettings();
  else if (act === 'theme') window.timerAPI.toggleTheme();
  else if (act === 'pin') window.timerAPI.toggleAlwaysOnTop();
  else if (act === 'reset') window.timerAPI.resetTimer();
  else if (act === 'mini') window.timerAPI.setMiniMode(true);
  else if (act === 'hide') window.timerAPI.hideWidget();
});

document.addEventListener('click', (e) => {
  if (isMenuOpen && !e.target.closest('.more-wrap')) setMenuOpen(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isMenuOpen) setMenuOpen(false);
});

window.addEventListener('blur', () => {
  if (isMenuOpen) setMenuOpen(false);
});

miniPauseBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  window.timerAPI.togglePause();
});
miniExpandBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  window.timerAPI.setMiniMode(false);
});
miniPillEl.addEventListener('dblclick', (e) => {
  if (e.target.closest('.mini-pill-btns')) return;
  window.timerAPI.setMiniMode(false);
});

addTaskBtn.addEventListener('click', handleAddTask);
quickTaskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleAddTask();
});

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
  playSweepAnimation({ wipeClock: false, bubbleText: 'صباحية جديدة! ✨' });
});

window.timerAPI.onTimerUpdate(renderState);
window.timerAPI.onTasksUpdate(renderTasks);
window.timerAPI.onPrayerUpdate(renderPrayerInfo);
window.timerAPI.onWeeklyGoalUpdate(renderWeeklyGoal);
window.timerAPI.onJournalUpdate(renderDayReligious);

window.timerAPI.onResetAnim((payload) => {
  const fromSec = payload && typeof payload.fromSeconds === 'number' ? payload.fromSeconds : 0;
  if (resetAnimStyle === 'sweep') {
    playSweepAnimation({ fromSeconds: fromSec, wipeClock: true, bubbleText: 'نضّفنا الترابيزة ✨' });
  } else {
    playStompReset(fromSec);
  }
});

window.timerAPI.onWidgetCelebrate(() => {
  playCelebrateJump('واحد شاي في الخمسينة! 🍵');
});

window.timerAPI.onMiniPeek((payload) => {
  miniWrapEl.classList.toggle('is-peeking', Boolean(payload && payload.active));
});

initTrayRing();
initMiniRing();
renderSmoothTray();
window.timerAPI.getState().then(renderState);
window.timerAPI.getTasks().then(renderTasks);
window.timerAPI.getPrayerInfo().then(renderPrayerInfo);
window.timerAPI.getWeeklyGoal().then(renderWeeklyGoal);
window.timerAPI.getDaySnapshot().then(renderDayReligious);
