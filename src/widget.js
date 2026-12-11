/**
 * src/widget.js
 * -----------------------------------------------------------------------------
 * كود واجهة الودجت + تبويب الشغل + تبويب الجزء الديني المتزامن مع الداشبورد.
 */

const shellEl = document.getElementById('widgetShell');
const clockEl = document.getElementById('clock');
const nextlineEl = document.getElementById('nextline');
const prayerStripEl = document.getElementById('prayerStrip');
const pauseBadgeEl = document.getElementById('pauseBadge');
const testBadgeEl = document.getElementById('testBadge');

const todoToggleBtn = document.getElementById('todoToggleBtn');
const todoCountBadge = document.getElementById('todoCountBadge');
const dashboardBtn = document.getElementById('dashboardBtn');
const settingsBtn = document.getElementById('settingsBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const hideBtn = document.getElementById('hideBtn');
const buddyCanvas = document.getElementById('miniBuddy');

const miniPill = document.getElementById('miniPill');
const miniDot = document.getElementById('miniDot');
const miniClock = document.getElementById('miniClock');
const miniPauseBtn = document.getElementById('miniPauseBtn');
const miniExpandBtn = document.getElementById('miniExpandBtn');

// عناصر الدرج والتبويبات
const todoPanel = document.getElementById('todoPanel');
const newDayBtn = document.getElementById('newDayBtn');
const weeklyGoalBanner = document.getElementById('weeklyGoalBanner');
const weeklyGoalBannerText = document.getElementById('weeklyGoalBannerText');

const drawerTabWorkBtn = document.getElementById('drawerTabWorkBtn');
const drawerTabRelBtn = document.getElementById('drawerTabRelBtn');
const drawerWorkPane = document.getElementById('drawerWorkPane');
const drawerRelPane = document.getElementById('drawerRelPane');

// تبويب الشغل
const motiveLineEl = document.getElementById('motiveLine');
const taskNameInput = document.getElementById('taskName');
const taskMinsInput = document.getElementById('taskMins');
const taskRewardSelect = document.getElementById('taskRewardSelect');
const taskCustomReward = document.getElementById('taskCustomReward');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskListEl = document.getElementById('taskList');
const taskProgressText = document.getElementById('taskProgressText');
const taskTimeLeft = document.getElementById('taskTimeLeft');

// تبويب الجزء الديني
const drawerPrayerChips = document.getElementById('drawerPrayerChips');
const drawerDuaToast = document.getElementById('drawerDuaToast');
const relTaskInput = document.getElementById('relTaskInput');
const addRelTaskBtn = document.getElementById('addRelTaskBtn');
const drawerRelList = document.getElementById('drawerRelList');
const relProgressText = document.getElementById('relProgressText');

const PRAYER_LABELS = [
  { key: 'fajr', nameAr: 'الفجر' },
  { key: 'dhuhr', nameAr: 'الظهر' },
  { key: 'asr', nameAr: 'العصر' },
  { key: 'maghrib', nameAr: 'المغرب' },
  { key: 'isha', nameAr: 'العشاء' },
];

const MOTIVATION_LINES = [
  'المكافأة بعد المجهود، مش قبله',
  'مهمة واحدة تخلّصها أحسن من عشرة تبدأهم',
  'اللي بدأته يستاهل يتخلّص',
  'خطوة خطوة، بس للقدام',
];

let isTodoOpen = false;
let confirmNewDayTimer = null;
let awaitingNewDayConfirm = false;

let availableRewards = [];
let currentTasks = [];
let currentActiveTaskId = null;
let currentDaySnap = null;
let duaToastTimer = null;

function pickMotivation() {
  return MOTIVATION_LINES[Math.floor(Math.random() * MOTIVATION_LINES.length)];
}

motiveLineEl.textContent = pickMotivation();

function switchDrawerTab(tab) {
  const isWork = tab === 'work';
  drawerTabWorkBtn.classList.toggle('active', isWork);
  drawerTabRelBtn.classList.toggle('active', !isWork);
  drawerWorkPane.style.display = isWork ? 'flex' : 'none';
  drawerRelPane.style.display = isWork ? 'none' : 'flex';
}

function formatClock(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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

function populateRewardSelect(config) {
  availableRewards = Array.isArray(config && config.rewards) ? config.rewards : [];
  const previousValue = taskRewardSelect.value;

  taskRewardSelect.innerHTML = '';

  const noneOpt = document.createElement('option');
  noneOpt.value = '__none__';
  noneOpt.textContent = '✨ بدون مكافأة محددة (أختار وقتها)';
  taskRewardSelect.appendChild(noneOpt);

  availableRewards.forEach((reward, index) => {
    const opt = document.createElement('option');
    opt.value = `idx:${index}`;
    opt.textContent = `🎁 ${reward.title}`;
    taskRewardSelect.appendChild(opt);
  });

  const customOpt = document.createElement('option');
  customOpt.value = '__custom__';
  customOpt.textContent = '✏️ مكافأة مخصصة...';
  taskRewardSelect.appendChild(customOpt);

  if ([...taskRewardSelect.options].some((o) => o.value === previousValue)) {
    taskRewardSelect.value = previousValue;
  }
  syncCustomRewardVisibility();
}

function syncCustomRewardVisibility() {
  const isCustom = taskRewardSelect.value === '__custom__';
  taskCustomReward.classList.toggle('show', isCustom);
}

function setTodoPanelVisible(expanded) {
  isTodoOpen = Boolean(expanded);
  todoPanel.classList.toggle('open', isTodoOpen);
  todoToggleBtn.classList.toggle('active', isTodoOpen);
  if (isTodoOpen) {
    motiveLineEl.textContent = pickMotivation();
  }
}

function renderPrayerInfo(prayer) {
  if (!prayer) return;
  if (!prayer.enabled) {
    prayerStripEl.textContent = '🕌 تنبيهات الصلاة متوقفة (من الإعدادات)';
    return;
  }
  if (prayer.nextPrayer) {
    const np = prayer.nextPrayer;
    const tomorrowTag = np.isTomorrow ? ' (بكرة)' : '';
    prayerStripEl.textContent =
      `🕌 ${prayer.city.nameAr} • الصلاة الجاية: ${np.nameAr}${tomorrowTag} ${np.timeText} (بعد ${np.remainingText})`;
  }
}

function renderWeeklyGoal(goal) {
  const g = goal || { text: '', done: false };
  weeklyGoalBanner.classList.toggle('goal-done', Boolean(g.done && g.text));
  if (!g.text) {
    weeklyGoalBannerText.textContent = 'هدف الأسبوع: اضغط هنا واكتب هدفك للأسبوع...';
  } else if (g.done) {
    weeklyGoalBannerText.textContent = `هدف الأسبوع: ${g.text} (الحمد لله تم! ✓)`;
  } else {
    weeklyGoalBannerText.textContent = `هدف الأسبوع: ${g.text}`;
  }
}

function showDrawerDua(text) {
  if (!text) return;
  drawerDuaToast.textContent = `🤲 ${text}`;
  drawerDuaToast.style.display = 'block';
  if (duaToastTimer) clearTimeout(duaToastTimer);
  duaToastTimer = setTimeout(() => {
    drawerDuaToast.style.display = 'none';
  }, 5500);
}

function startInlineRename(targetEl, currentName, onCommit, onCancel) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'px-input inline-edit-input';
  input.maxLength = 60;
  input.value = currentName;

  let finished = false;
  const finish = (save) => {
    if (finished) return;
    finished = true;
    const nextVal = input.value.trim();
    if (save && nextVal && nextVal !== currentName) {
      onCommit(nextVal);
    } else {
      onCancel();
    }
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

function renderDayReligious(snapshot) {
  if (!snapshot) return;
  currentDaySnap = snapshot;

  drawerPrayerChips.innerHTML = '';
  PRAYER_LABELS.forEach((p) => {
    const checked = Boolean(snapshot.prayersDone && snapshot.prayersDone[p.key]);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `prayer-chip${checked ? ' checked' : ''}`;
    chip.textContent = `${checked ? '☑' : '☐'} ${p.nameAr}`;
    chip.addEventListener('click', async () => {
      const res = await window.timerAPI.togglePrayer(snapshot.dateKey, p.key, !checked);
      if (res && res.snapshot) {
        renderDayReligious(res.snapshot);
      }
      if (res && res.dua) {
        showDrawerDua(res.dua);
      }
    });
    drawerPrayerChips.appendChild(chip);
  });

  drawerRelList.innerHTML = '';
  const items = Array.isArray(snapshot.religiousItems) ? snapshot.religiousItems : [];
  if (items.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'task-empty';
    empty.textContent = 'ضيف أول مهمة دينية يومية فوق (زي: ورد القرآن)';
    drawerRelList.appendChild(empty);
  } else {
    items.forEach((item) => {
      const li = document.createElement('li');
      li.className = `px-check-row${item.done ? ' is-checked' : ''}`;

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'px-check-toggle';
      const boxSpan = document.createElement('span');
      boxSpan.className = 'px-box';
      boxSpan.textContent = item.done ? '✓' : '';
      const textSpan = document.createElement('span');
      textSpan.className = 'px-check-text';
      textSpan.textContent = item.name;
      checkBtn.appendChild(boxSpan);
      checkBtn.appendChild(textSpan);
      checkBtn.addEventListener('click', async () => {
        const updated = await window.timerAPI.toggleReligiousTask(
          snapshot.dateKey,
          item.id,
          !item.done
        );
        renderDayReligious(updated);
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'task-edit-btn';
      editBtn.textContent = '✎';
      editBtn.title = 'تعديل الاسم';
      editBtn.addEventListener('click', () => {
        startInlineRename(
          checkBtn,
          item.name,
          async (newName) => {
            await window.timerAPI.renameReligiousTemplate(item.id, newName);
          },
          () => renderDayReligious(currentDaySnap)
        );
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'task-del-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'حذف من المهام الدينية اليومية';
      delBtn.addEventListener('click', async () => {
        await window.timerAPI.deleteReligiousTemplate(item.id);
      });

      li.appendChild(checkBtn);
      li.appendChild(editBtn);
      li.appendChild(delBtn);
      drawerRelList.appendChild(li);
    });
  }

  relProgressText.textContent =
    `الصلوات: ${snapshot.prayersDoneCount}/5 • الجزء الديني: ${snapshot.religiousDoneCount}/${snapshot.religiousTotalCount}`;
}

function renderState(state) {
  if (!state) return;

  const prevActiveId = currentActiveTaskId;
  currentActiveTaskId = state.activeTaskId || null;

  clockEl.textContent = formatClock(state.elapsedSeconds);

  if (state.activeTask) {
    nextlineEl.textContent =
      `⏳ ${state.activeTask.name}: ${formatCountdown(state.activeTask.remainingSec)}` +
      ` • الوقفة: ${formatRemaining(state.nextStandSec, state.isTestMode)}`;
  } else {
    nextlineEl.textContent =
      `الوقفة: ${formatRemaining(state.nextStandSec, state.isTestMode)}` +
      ` • المكافأة: ${formatRemaining(state.nextRewardSec, state.isTestMode)}`;
  }

  shellEl.classList.toggle('is-paused', Boolean(state.paused));
  pauseBadgeEl.classList.toggle('show', Boolean(state.paused));
  testBadgeEl.classList.toggle('show', Boolean(state.isTestMode));
  pauseBtn.textContent = state.manualPaused ? '▶' : '⏸';

  // تحديث الوضع المصغر الظريف
  document.body.classList.toggle('is-mini', Boolean(state.miniMode));
  if (state.activeTask) {
    miniClock.textContent = `⏳ ${formatCountdown(state.activeTask.remainingSec)}`;
    miniPill.classList.add('has-task');
  } else {
    miniClock.textContent = formatClock(state.elapsedSeconds);
    miniPill.classList.remove('has-task');
  }
  miniDot.classList.toggle('paused', Boolean(state.paused));
  miniPill.classList.toggle('paused', Boolean(state.paused));
  miniPauseBtn.textContent = state.manualPaused ? '▶' : '⏸';

  if (typeof state.todoExpanded === 'boolean' && state.todoExpanded !== isTodoOpen) {
    setTodoPanelVisible(state.todoExpanded);
  }

  if (prevActiveId !== currentActiveTaskId) {
    renderTasks(currentTasks);
  }
}

function renderTasks(tasks) {
  const list = Array.isArray(tasks) ? tasks : [];
  currentTasks = list;
  taskListEl.innerHTML = '';

  const pendingTasks = list.filter((t) => !t.done);
  const doneCount = list.length - pendingTasks.length;

  if (pendingTasks.length > 0) {
    todoCountBadge.textContent = String(pendingTasks.length);
    todoCountBadge.classList.add('show');
  } else {
    todoCountBadge.classList.remove('show');
  }

  if (list.length === 0) {
    const emptyEl = document.createElement('li');
    emptyEl.className = 'task-empty';
    emptyEl.textContent = 'مفيش مهام لسه — اكتب أول مهمة فوق وابدأ';
    taskListEl.appendChild(emptyEl);
    taskProgressText.textContent = 'ضيف أول مهمة لنهاردة — خطوة خطوة';
    taskTimeLeft.textContent = '';
    return;
  }

  list.forEach((task) => {
    const isRunning = !task.done && task.id === currentActiveTaskId;

    const li = document.createElement('li');
    li.className = `task-item${task.done ? ' done' : ''}${isRunning ? ' is-active' : ''}`;

    const mainCol = document.createElement('div');
    mainCol.className = 'task-main';

    const nameSpan = document.createElement('div');
    nameSpan.className = 'task-name';
    nameSpan.textContent = task.name;
    nameSpan.title = 'اضغط مرتين لتعديل الاسم';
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
    mainCol.appendChild(nameSpan);

    const metaRow = document.createElement('div');
    metaRow.className = 'task-meta';

    const timeChip = document.createElement('span');
    timeChip.className = 'task-mins';
    const fullSec = task.mins * 60;
    if (!task.done && (isRunning || (typeof task.remainingSec === 'number' && task.remainingSec < fullSec))) {
      timeChip.textContent = isRunning
        ? `⏳ ${formatCountdown(task.remainingSec)}`
        : `${formatCountdown(task.remainingSec)} / ${task.mins} د`;
    } else {
      timeChip.textContent = `${task.mins} د`;
    }
    metaRow.appendChild(timeChip);

    if (task.reward && task.reward.title) {
      const rewardTag = document.createElement('span');
      rewardTag.className = 'task-reward-tag';
      rewardTag.textContent = `🎁 ${task.reward.title}`;
      metaRow.appendChild(rewardTag);
    }

    mainCol.appendChild(metaRow);
    li.appendChild(mainCol);

    if (!task.done) {
      const actions = document.createElement('div');
      actions.className = 'task-actions';

      const playBtn = document.createElement('button');
      playBtn.className = `task-play-btn${isRunning ? ' running' : ''}`;
      playBtn.textContent = isRunning ? '⏸' : '▶';
      playBtn.title = isRunning ? 'إيقاف مؤقت للمهمة' : 'ابدأ العد التنازلي للمهمة';
      playBtn.addEventListener('click', () => {
        if (isRunning) {
          window.timerAPI.stopTaskTimer();
        } else {
          window.timerAPI.startTaskTimer(task.id);
        }
      });

      const doneBtn = document.createElement('button');
      doneBtn.className = 'task-done-btn';
      doneBtn.textContent = 'خلّصتها';
      doneBtn.addEventListener('click', () => window.timerAPI.finishTask(task.id));

      actions.appendChild(playBtn);
      actions.appendChild(doneBtn);
      li.appendChild(actions);
    }

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'task-edit-btn';
    editBtn.textContent = '✎';
    editBtn.title = 'تعديل اسم المهمة';
    editBtn.addEventListener('click', triggerWorkRename);
    li.appendChild(editBtn);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'task-del-btn';
    delBtn.textContent = '✕';
    delBtn.title = 'حذف المهمة';
    delBtn.addEventListener('click', () => window.timerAPI.deleteTask(task.id));
    li.appendChild(delBtn);

    taskListEl.appendChild(li);
  });

  if (doneCount === list.length) {
    taskProgressText.textContent = `الحمد لله! خلّصت كل مهامك (${doneCount}/${list.length})`;
  } else {
    taskProgressText.textContent = `خلّصت ${doneCount} من ${list.length}`;
  }

  const remainingMins = pendingTasks.reduce((sum, t) => {
    const secs = typeof t.remainingSec === 'number' ? t.remainingSec : (Number(t.mins) || 0) * 60;
    return sum + Math.ceil(secs / 60);
  }, 0);
  taskTimeLeft.textContent = remainingMins > 0 ? `المتبقي: ${remainingMins} د` : '';
}

function getSelectedTaskReward() {
  const sel = taskRewardSelect.value;
  if (sel === '__custom__') {
    const customTitle = taskCustomReward.value.trim();
    if (!customTitle) return null;
    return {
      title: customTitle,
      sub: 'مكافأتك المخصصة على المهمة دي',
      icon: 'gift',
      color: 'purple',
    };
  }
  if (sel.startsWith('idx:')) {
    const idx = parseInt(sel.slice(4), 10);
    const chosen = availableRewards[idx];
    if (chosen) return { ...chosen };
  }
  return null;
}

async function handleAddTask() {
  const name = taskNameInput.value.trim();
  if (!name) {
    taskNameInput.focus();
    return;
  }

  const mins = Math.max(1, parseInt(taskMinsInput.value, 10) || 30);
  const reward = getSelectedTaskReward();

  taskNameInput.value = '';
  if (taskRewardSelect.value === '__custom__') {
    taskCustomReward.value = '';
  }

  const updated = await window.timerAPI.addTask(name, mins, reward);
  renderTasks(updated);
  taskNameInput.focus();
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

window.drawPixelArt(buddyCanvas, 'person');
setInterval(() => {
  window.drawPixelArt(buddyCanvas, 'personBlink');
  setTimeout(() => {
    window.drawPixelArt(buddyCanvas, 'person');
  }, 160);
}, 4200);

// أزرار الودجت والتبويبات
todoToggleBtn.addEventListener('click', () => {
  const next = !isTodoOpen;
  setTodoPanelVisible(next);
  window.timerAPI.setTodoExpanded(next);
});

drawerTabWorkBtn.addEventListener('click', () => switchDrawerTab('work'));
drawerTabRelBtn.addEventListener('click', () => switchDrawerTab('religion'));

dashboardBtn.addEventListener('click', () => window.timerAPI.openDashboard());
weeklyGoalBanner.addEventListener('click', () => window.timerAPI.openDashboard());
settingsBtn.addEventListener('click', () => window.timerAPI.openSettings());
pauseBtn.addEventListener('click', () => window.timerAPI.togglePause());
resetBtn.addEventListener('click', () => window.timerAPI.resetTimer());
hideBtn.addEventListener('click', () => window.timerAPI.setMiniMode(true));
miniPauseBtn.addEventListener('click', () => window.timerAPI.togglePause());
miniExpandBtn.addEventListener('click', () => window.timerAPI.setMiniMode(false));
miniPill.addEventListener('dblclick', () => window.timerAPI.setMiniMode(false));

taskRewardSelect.addEventListener('change', () => {
  syncCustomRewardVisibility();
  if (taskRewardSelect.value === '__custom__') {
    taskCustomReward.focus();
  }
});

addTaskBtn.addEventListener('click', handleAddTask);
taskNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleAddTask();
});
taskCustomReward.addEventListener('keydown', (e) => {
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
});

window.timerAPI.onTimerUpdate(renderState);
window.timerAPI.onTasksUpdate(renderTasks);
window.timerAPI.onConfigUpdate(populateRewardSelect);
window.timerAPI.onPrayerUpdate(renderPrayerInfo);
window.timerAPI.onWeeklyGoalUpdate(renderWeeklyGoal);
window.timerAPI.onJournalUpdate(renderDayReligious);

window.timerAPI.getConfig().then(populateRewardSelect);
window.timerAPI.getState().then(renderState);
window.timerAPI.getTasks().then(renderTasks);
window.timerAPI.getPrayerInfo().then(renderPrayerInfo);
window.timerAPI.getWeeklyGoal().then(renderWeeklyGoal);
window.timerAPI.getDaySnapshot().then(renderDayReligious);
