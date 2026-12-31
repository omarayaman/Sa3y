/**
 * src/welcome.js
 * -----------------------------------------------------------------------------
 * كود بطاقة بداية اليوم + تشيك "صليت النهاردة؟" اللي بيظهر عند فتح البرنامج.
 * عند تعليم أي صلاة بتظهر دعوة لطيفة مباشرة!
 */

const greetingEl = document.getElementById('welcomeGreeting');
const buddyCanvas = document.getElementById('welcomeBuddy');
const welcomeBuddyHost = document.getElementById('welcomeBuddyHost');
const headlineEl = document.getElementById('welcomeHeadline');
const subEl = document.getElementById('welcomeSub');
const prayerPillEl = document.getElementById('welcomePrayerPill');
const welcomeOpeningDuaTextEl = document.getElementById('welcomeOpeningDuaText');
const welcomeOpeningDuaSourceEl = document.getElementById('welcomeOpeningDuaSource');
const welcomeDuaNextBtn = document.getElementById('welcomeDuaNextBtn');

const WELCOME_OPENING_DUAS = [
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
let welcomeDuaIdx = Math.floor(Math.random() * WELCOME_OPENING_DUAS.length);
function renderWelcomeOpeningDua() {
  const item = WELCOME_OPENING_DUAS[welcomeDuaIdx % WELCOME_OPENING_DUAS.length];
  if (welcomeOpeningDuaTextEl) welcomeOpeningDuaTextEl.textContent = item.text;
  if (welcomeOpeningDuaSourceEl) welcomeOpeningDuaSourceEl.textContent = item.source;
}
renderWelcomeOpeningDua();
if (welcomeDuaNextBtn) {
  welcomeDuaNextBtn.addEventListener('click', () => {
    welcomeDuaIdx = (welcomeDuaIdx + 1) % WELCOME_OPENING_DUAS.length;
    renderWelcomeOpeningDua();
  });
}

const prayerChipsEl = document.getElementById('welcomePrayerChips');
const duaBoxEl = document.getElementById('welcomeDuaBox');

const goalCardEl = document.getElementById('welcomeGoalCard');
const tasksCardEl = document.getElementById('welcomeTasksCard');
const goalInput = document.getElementById('welcomeGoalInput');
const saveGoalBtn = document.getElementById('saveWelcomeGoalBtn');
const welcomeGoalSavedTag = document.getElementById('welcomeGoalSavedTag');
const taskNameInput = document.getElementById('welcomeTaskName');
const taskMinsInput = document.getElementById('welcomeTaskMins');
const addBtn = document.getElementById('welcomeAddBtn');
const taskListEl = document.getElementById('welcomeTaskList');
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
if (welcomeBuddyHost && window.mountAhwagi3D) {
  window.mountAhwagi3D(welcomeBuddyHost, { mode: 'full', state: 'serve' });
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
    empty.textContent = 'لسه ما ضفتش مهام — اكتب أول مهمة فوق';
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

startDayBtn.addEventListener('click', () => window.timerAPI.closeWelcome());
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

  if (data.mode === 'prayers-only') {
    welcomeIsPrayerOnly = true;
    if (welcomeBuddyHost) {
      welcomeBuddyHost.style.display = 'inline-flex';
      if (window.setAhwagiOutfit) window.setAhwagiOutfit(welcomeBuddyHost, 'prayer');
      window.setAhwagiState(welcomeBuddyHost, 'serve');
    }
    buddyCanvas.style.display = 'none';
    headlineEl.textContent = 'طمنّي — صلّيت النهاردة؟ 🕌';
    subEl.textContent = 'طمني على صلاتك الأول وبعدها نكمّل شغل بالبركة';
    goalCardEl.style.display = 'none';
    tasksCardEl.style.display = 'none';
    startDayBtn.textContent = 'الحمد لله — يلا نكمّل شغل ✨';
    laterBtn.style.display = 'none';
  } else {
    welcomeIsPrayerOnly = false;
    if (welcomeBuddyHost) {
      welcomeBuddyHost.style.display = 'inline-flex';
      if (window.setAhwagiOutfit) window.setAhwagiOutfit(welcomeBuddyHost, 'casual');
      window.setAhwagiState(welcomeBuddyHost, 'serve');
    }
    buddyCanvas.style.display = 'none';
    goalCardEl.style.display = 'block';
    tasksCardEl.style.display = 'flex';
    renderTasks(data.tasks);
    if (data.weeklyGoal && data.weeklyGoal.text) {
      lastSavedWelcomeGoal = data.weeklyGoal.text.trim();
      goalInput.value = lastSavedWelcomeGoal;
      syncWelcomeGoalSavedUI();
    }
    taskNameInput.focus();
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
