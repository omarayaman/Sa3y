/**
 * src/welcome.js
 * -----------------------------------------------------------------------------
 * نافذة بداية اليوم المتدرجة (خطوتين بالترتيب داخل نفس النافذة):
 *  1. تشيك الصلوات أولاً (بطقم الصلاة)
 *  2. تحديد هدف الأسبوع ومحطات اليوم (بطقم الرحلة الكاجوال)
 * بدون دعاء العمل هنا — دعاء العمل يظهر منفصلاً على الودجت بعد إغلاق النافذة
 * وانتهاء أي تذكير أذكار مستحق!
 */

const greetingEl = document.getElementById('welcomeGreeting');
const buddyCanvas = document.getElementById('welcomeBuddy');
const welcomeBuddyHost = document.getElementById('welcomeBuddyHost');
const welcomeBuddyPlanHost = document.getElementById('welcomeBuddyPlanHost');
const headlineEl = document.getElementById('welcomeHeadline');
const subEl = document.getElementById('welcomeSub');
const prayerPillEl = document.getElementById('welcomePrayerPill');
const prayerChipsEl = document.getElementById('welcomePrayerChips');
const duaBoxEl = document.getElementById('welcomeDuaBox');

const stepperEl = document.getElementById('welcomeStepper');
const stepDot1 = document.getElementById('welcomeStepDot1');
const stepDot2 = document.getElementById('welcomeStepDot2');
const stepLineEl = document.getElementById('welcomeStepLine');
const stepPrayersPanel = document.getElementById('welcomeStepPrayers');
const stepPlanPanel = document.getElementById('welcomeStepPlan');

const goalInput = document.getElementById('welcomeGoalInput');
const saveGoalBtn = document.getElementById('saveWelcomeGoalBtn');
const welcomeGoalSavedTag = document.getElementById('welcomeGoalSavedTag');
const taskNameInput = document.getElementById('welcomeTaskName');
const taskMinsInput = document.getElementById('welcomeTaskMins');
const addBtn = document.getElementById('welcomeAddBtn');
const taskListEl = document.getElementById('welcomeTaskList');
const backBtn = document.getElementById('welcomeBackBtn');
const startDayBtn = document.getElementById('startDayBtn');
const laterBtn = document.getElementById('laterBtn');
const closeXBtn = document.getElementById('closeWelcomeX');

const PRAYER_LABELS = [
  { key: 'fajr', nameAr: 'الفجر' },
  { key: 'dhuhr', nameAr: 'الظهر' },
  { key: 'asr', nameAr: 'العصر' },
  { key: 'maghrib', nameAr: 'المغرب' },
  { key: 'isha', nameAr: 'العشاء' },
];

let currentDateKey = '';
let currentPrayersDone = {};
let prayerScheduleList = [];
let lastSavedWelcomeGoal = '';
let welcomeGoalDebounce = null;
let welcomeIsPrayerOnly = false;
let currentStep = 1; // 1 = prayers, 2 = plan

if (welcomeBuddyHost && window.mountAhwagi3D) {
  window.mountAhwagi3D(welcomeBuddyHost, { mode: 'full', state: 'serve' });
  if (window.setAhwagiOutfit) window.setAhwagiOutfit(welcomeBuddyHost, 'prayer');
}
if (welcomeBuddyPlanHost && window.mountAhwagi3D) {
  window.mountAhwagi3D(welcomeBuddyPlanHost, { mode: 'full', state: 'serve' });
  if (window.setAhwagiOutfit) window.setAhwagiOutfit(welcomeBuddyPlanHost, 'casual');
}

function setGreetingByHour() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) {
    greetingEl.textContent = 'صباح الخير — يومك بركة! ☀️';
  } else if (h >= 12 && h < 17) {
    greetingEl.textContent = 'أهلاً بيك — يومك بركة! 🌤️';
  } else {
    greetingEl.textContent = 'مساء الخير — ربنا يبارك في وقتك! 🌙';
  }
}

function setWelcomeStep(step) {
  currentStep = welcomeIsPrayerOnly ? 1 : step === 2 ? 2 : 1;

  if (stepperEl) {
    stepperEl.style.display = welcomeIsPrayerOnly ? 'none' : 'flex';
  }
  if (stepDot1 && stepDot2 && stepLineEl) {
    stepDot1.classList.toggle('active', currentStep === 1);
    stepDot1.classList.toggle('done', currentStep === 2);
    stepDot2.classList.toggle('active', currentStep === 2);
    stepLineEl.classList.toggle('done', currentStep === 2);
  }

  if (stepPrayersPanel) {
    stepPrayersPanel.style.display = currentStep === 1 ? 'flex' : 'none';
  }
  if (stepPlanPanel) {
    stepPlanPanel.style.display = currentStep === 2 ? 'flex' : 'none';
  }

  if (welcomeIsPrayerOnly) {
    if (backBtn) backBtn.style.display = 'none';
    startDayBtn.textContent = 'الحمد لله — يلا نكمّل ✨';
    laterBtn.style.display = 'none';
  } else if (currentStep === 1) {
    if (backBtn) backBtn.style.display = 'none';
    startDayBtn.textContent = 'التالي: حدّد محطات اليوم 🧭';
    laterBtn.style.display = '';
    laterBtn.textContent = 'بعدين';
  } else {
    if (backBtn) backBtn.style.display = '';
    startDayBtn.textContent = 'توكّلنا على الله — جاهز 🚀';
    laterBtn.style.display = '';
    laterBtn.textContent = 'بعدين';
    setTimeout(() => {
      if (taskNameInput) taskNameInput.focus();
    }, 60);
  }

  if (welcomeBuddyHost && window.setAhwagiOutfit && currentStep === 1) {
    window.setAhwagiOutfit(welcomeBuddyHost, 'prayer');
    window.setAhwagiState(welcomeBuddyHost, 'serve');
  }
  if (welcomeBuddyPlanHost && window.setAhwagiOutfit && currentStep === 2) {
    window.setAhwagiOutfit(welcomeBuddyPlanHost, 'casual');
    window.setAhwagiState(welcomeBuddyPlanHost, 'serve');
  }
}

function renderPrayerCheckboxes() {
  prayerChipsEl.innerHTML = '';
  const nowMs = Date.now();

  PRAYER_LABELS.forEach((p) => {
    const info = prayerScheduleList.find((item) => item.key === p.key);
    const hasPassed = !info || info.timeMs <= nowMs;
    const checked = Boolean(currentPrayersDone[p.key]);

    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `prayer-chip${checked ? ' checked' : ''}${!hasPassed && !checked ? ' upcoming' : ''}`;
    chip.title = info ? `موعدها ${info.timeText}` : p.nameAr;

    const box = document.createElement('span');
    box.className = 'chip-box';
    box.textContent = checked ? '✓' : '';

    const lbl = document.createElement('span');
    lbl.className = 'chip-label';
    lbl.textContent = p.nameAr;

    chip.appendChild(box);
    chip.appendChild(lbl);

    chip.addEventListener('click', async () => {
      const nextVal = !currentPrayersDone[p.key];
      const res = await window.timerAPI.togglePrayer(currentDateKey, p.key, nextVal);
      if (res && res.snapshot) {
        currentPrayersDone = res.snapshot.prayersDone || {};
        renderPrayerCheckboxes();
      }
      if (res && res.dua) {
        duaBoxEl.textContent = `🤲 ${res.dua}`;
        duaBoxEl.style.display = 'block';
      }
    });

    prayerChipsEl.appendChild(chip);
  });
}

function renderTasks(tasks) {
  taskListEl.innerHTML = '';
  const list = Array.isArray(tasks) ? tasks : [];

  if (list.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'task-empty';
    empty.style.padding = '12px 6px';
    empty.textContent = 'لسه ما ضفتش مهام — اكتب أول محطة فوق';
    taskListEl.appendChild(empty);
    return;
  }

  list.forEach((t) => {
    const li = document.createElement('li');
    li.className = 'welcome-task-item';

    const name = document.createElement('span');
    name.textContent = `${t.done ? '✅ ' : '• '}${t.name}`;

    const mins = document.createElement('span');
    mins.className = 'task-mins';
    mins.textContent = `${t.mins} د`;

    const del = document.createElement('button');
    del.className = 'task-del-btn';
    del.textContent = '✕';
    del.addEventListener('click', async () => {
      const updated = await window.timerAPI.deleteTask(t.id);
      renderTasks(updated);
    });

    li.appendChild(name);
    li.appendChild(mins);
    li.appendChild(del);
    taskListEl.appendChild(li);
  });
}

async function addWelcomeTask() {
  const raw = taskNameInput.value.trim();
  if (!raw) {
    taskNameInput.focus();
    return;
  }
  const normalized = raw.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const match = normalized.match(/^(.*?)\s+(\d+)\s*(د|دقيقة|دقايق|m)?$/i);
  const name = match && match[1] && match[1].trim() ? match[1].trim() : raw;
  const fallbackMins = Math.max(1, parseInt(taskMinsInput.value, 10) || 30);
  const mins = match && match[1] && match[1].trim()
    ? Math.max(1, Math.min(600, parseInt(match[2], 10) || fallbackMins))
    : fallbackMins;

  taskNameInput.value = '';
  const updated = await window.timerAPI.addTask(name, mins, null);
  renderTasks(updated);
  taskNameInput.focus();
}

function syncWelcomeGoalSavedUI() {
  const current = goalInput.value.trim();
  const isSaved = Boolean(lastSavedWelcomeGoal) && current === lastSavedWelcomeGoal;
  goalInput.classList.toggle('goal-input-saved', isSaved);
  welcomeGoalSavedTag.classList.toggle('show', isSaved);
}

async function saveGoal() {
  const text = goalInput.value.trim();
  await window.timerAPI.saveWeeklyGoal({ text, done: false });
  lastSavedWelcomeGoal = text;
  syncWelcomeGoalSavedUI();
}

setGreetingByHour();

addBtn.addEventListener('click', addWelcomeTask);
taskNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addWelcomeTask();
});
saveGoalBtn.addEventListener('click', saveGoal);
goalInput.addEventListener('input', () => {
  syncWelcomeGoalSavedUI();
  if (welcomeGoalDebounce) clearTimeout(welcomeGoalDebounce);
  welcomeGoalDebounce = setTimeout(saveGoal, 450);
});
goalInput.addEventListener('blur', () => {
  if (welcomeGoalDebounce) {
    clearTimeout(welcomeGoalDebounce);
    welcomeGoalDebounce = null;
  }
  if (goalInput.value.trim() !== lastSavedWelcomeGoal) saveGoal();
});
goalInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') saveGoal();
});

if (stepDot1) {
  stepDot1.addEventListener('click', () => {
    if (!welcomeIsPrayerOnly) setWelcomeStep(1);
  });
}
if (stepDot2) {
  stepDot2.addEventListener('click', () => {
    if (!welcomeIsPrayerOnly) setWelcomeStep(2);
  });
}
if (backBtn) {
  backBtn.addEventListener('click', () => setWelcomeStep(1));
}

startDayBtn.addEventListener('click', () => {
  if (!welcomeIsPrayerOnly && currentStep === 1) {
    setWelcomeStep(2);
    return;
  }
  window.timerAPI.closeWelcome();
});
laterBtn.addEventListener('click', () => window.timerAPI.closeWelcome());
closeXBtn.addEventListener('click', () => window.timerAPI.closeWelcome());

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') window.timerAPI.closeWelcome();
});

window.timerAPI.getWelcomeData().then((data) => {
  if (!data) return;

  currentDateKey = data.dateKey || '';
  currentPrayersDone = data.prayersDone || {};
  prayerScheduleList =
    data.prayer && Array.isArray(data.prayer.todayList) ? data.prayer.todayList : [];

  if (buddyCanvas) buddyCanvas.style.display = 'none';

  if (data.mode === 'prayers-only') {
    welcomeIsPrayerOnly = true;
    headlineEl.textContent = 'طمنّي — صلّيت النهاردة؟ 🕌';
    subEl.textContent = 'طمني على صلاتك الأول وبعدها نكمّل رحلتك بالبركة';
    setWelcomeStep(1);
  } else {
    welcomeIsPrayerOnly = false;
    headlineEl.textContent = 'الخطوة ١: صلاتك أولاً 🕌';
    subEl.textContent = 'علّم على الصلوات اللي صلّيتها وبعدها نحدّد محطات اليوم';
    renderTasks(data.tasks);
    if (data.weeklyGoal && data.weeklyGoal.text) {
      lastSavedWelcomeGoal = data.weeklyGoal.text.trim();
      goalInput.value = lastSavedWelcomeGoal;
      syncWelcomeGoalSavedUI();
    }
    setWelcomeStep(1);
  }

  renderPrayerCheckboxes();

  if (data.prayer && data.prayer.enabled && data.prayer.nextPrayer) {
    const np = data.prayer.nextPrayer;
    const tomorrowTag = np.isTomorrow ? ' (بكرة)' : '';
    prayerPillEl.textContent =
      `🕌 ${data.prayer.city.nameAr} • الصلاة الجاية: ${np.nameAr}${tomorrowTag} ${np.timeText} (بعد ${np.remainingText})`;
  } else {
    prayerPillEl.textContent = '🕌 تذكير الصلاة متوقف حالياً من الإعدادات';
  }
});
