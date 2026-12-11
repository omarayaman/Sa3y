/**
 * src/welcome.js
 * -----------------------------------------------------------------------------
 * كود بطاقة بداية اليوم + تشيك "صليت النهاردة؟" اللي بيظهر عند فتح البرنامج.
 * عند تعليم أي صلاة بتظهر دعوة لطيفة مباشرة!
 */

const greetingEl = document.getElementById('welcomeGreeting');
const buddyCanvas = document.getElementById('welcomeBuddy');
const headlineEl = document.getElementById('welcomeHeadline');
const subEl = document.getElementById('welcomeSub');
const prayerPillEl = document.getElementById('welcomePrayerPill');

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

window.drawPixelArt(buddyCanvas, 'person');

function setGreetingByHour() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) {
    greetingEl.textContent = 'صباح الفل يا بطل! ☀️';
  } else if (h >= 12 && h < 17) {
    greetingEl.textContent = 'أهلاً يا بطل — يومك سعيد! 🌤️';
  } else {
    greetingEl.textContent = 'مساء الفل يا بطل! 🌙';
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
    chip.textContent = `${checked ? '☑' : '☐'} ${p.nameAr}`;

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
  const name = taskNameInput.value.trim();
  if (!name) {
    taskNameInput.focus();
    return;
  }
  const mins = Math.max(1, parseInt(taskMinsInput.value, 10) || 30);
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
goalInput.addEventListener('input', syncWelcomeGoalSavedUI);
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
    window.drawPixelArt(buddyCanvas, 'mosque');
    headlineEl.textContent = 'صليت يا بطل؟ 🕌';
    subEl.textContent = 'طمني على صلاتك الأول وبعدها نكمل شغل بالبركة';
    goalCardEl.style.display = 'none';
    tasksCardEl.style.display = 'none';
    startDayBtn.textContent = 'الحمد لله — يلا نكمل شغل 🚀';
    laterBtn.style.display = 'none';
  } else {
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
    prayerPillEl.textContent =
      `🕌 ${data.prayer.city.nameAr} • الصلاة الجاية: ${np.nameAr} ${np.timeText} (بعد ${np.remainingText})`;
  } else {
    prayerPillEl.textContent = '🕌 تذكير الصلاة متوقف حالياً من الإعدادات';
  }
});
