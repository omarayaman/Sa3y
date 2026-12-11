/**
 * src/dashboard.js
 * -----------------------------------------------------------------------------
 * كود سجل الأيام (Checkbox Tracker للنهاردة وامبارح وأي يوم) + ملخص الأسبوع وهدف الأسبوع.
 */

const closeDashBtn = document.getElementById('closeDashBtn');
const tabTrackerBtn = document.getElementById('tabTrackerBtn');
const tabSummaryBtn = document.getElementById('tabSummaryBtn');
const tabTrackerPane = document.getElementById('tabTrackerPane');
const tabSummaryPane = document.getElementById('tabSummaryPane');

const prevWeekBtn1 = document.getElementById('prevWeekBtn1');
const nextWeekBtn1 = document.getElementById('nextWeekBtn1');
const weekLabel1 = document.getElementById('weekLabel1');
const prevWeekBtn2 = document.getElementById('prevWeekBtn2');
const nextWeekBtn2 = document.getElementById('nextWeekBtn2');
const weekLabel2 = document.getElementById('weekLabel2');

// عناصر تبويب السجل (Checkbox)
const trackerDayPills = document.getElementById('trackerDayPills');
const trackerDayBanner = document.getElementById('trackerDayBanner');
const trackerPrayerChips = document.getElementById('trackerPrayerChips');
const trackerDuaToast = document.getElementById('trackerDuaToast');
const dashRelInput = document.getElementById('dashRelInput');
const dashAddRelBtn = document.getElementById('dashAddRelBtn');
const trackerRelList = document.getElementById('trackerRelList');
const trackerWorkList = document.getElementById('trackerWorkList');

// عناصر تبويب الملخص
const dashGoalInput = document.getElementById('dashGoalInput');
const saveDashGoalBtn = document.getElementById('saveDashGoalBtn');
const dashGoalSavedTag = document.getElementById('dashGoalSavedTag');
const toggleDashGoalBtn = document.getElementById('toggleDashGoalBtn');
const goalStatusPill = document.getElementById('goalStatusPill');

const statDoneEl = document.getElementById('statDone');
const statPrayersEl = document.getElementById('statPrayers');
const statReligiousEl = document.getElementById('statReligious');
const statWorkEl = document.getElementById('statWork');
const dashTrophy = document.getElementById('dashTrophy');
const dashCheerText = document.getElementById('dashCheerText');

const weekBarsEl = document.getElementById('weekBars');
const dayDetailTitle = document.getElementById('dayDetailTitle');
const dayDetailMeta = document.getElementById('dayDetailMeta');
const dayDoneList = document.getElementById('dayDoneList');
const dayUndoneList = document.getElementById('dayUndoneList');

const PRAYER_LABELS = [
  { key: 'fajr', nameAr: 'الفجر' },
  { key: 'dhuhr', nameAr: 'الظهر' },
  { key: 'asr', nameAr: 'العصر' },
  { key: 'maghrib', nameAr: 'المغرب' },
  { key: 'isha', nameAr: 'العشاء' },
];

window.drawPixelArt(dashTrophy, 'trophy');

let weekOffset = 0;
let currentSummary = null;
let selectedDateKey = null;
let duaTimer = null;
let lastSavedGoalText = '';

function switchDashTab(tab) {
  const isTracker = tab === 'tracker';
  tabTrackerBtn.classList.toggle('active', isTracker);
  tabSummaryBtn.classList.toggle('active', !isTracker);
  tabTrackerPane.style.display = isTracker ? 'flex' : 'none';
  tabSummaryPane.style.display = isTracker ? 'none' : 'flex';
}

function formatWorkTime(seconds) {
  const totalMins = Math.floor((Number(seconds) || 0) / 60);
  if (totalMins < 60) return `${totalMins} د`;
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return m === 0 ? `${h} س` : `${h} س ${m} د`;
}

function showTrackerDua(text) {
  if (!text) return;
  trackerDuaToast.textContent = `🤲 ${text}`;
  trackerDuaToast.style.display = 'block';
  if (duaTimer) clearTimeout(duaTimer);
  duaTimer = setTimeout(() => {
    trackerDuaToast.style.display = 'none';
  }, 5500);
}

function pickCheerMessage(totals) {
  if (totals.totalTasks === 0 && totals.prayersDoneTotal === 0) {
    return 'لسه الأسبوع بيبدأ — علّم على صلاتك ومهامك وشوف الإنجاز!';
  }
  if (totals.percent >= 85) {
    return `ما شاء الله! منجز ${totals.percent}% من مهام الشغل + ${totals.salawatCount} صلاة على النبي ﷺ 🔥`;
  }
  if (totals.percent >= 50) {
    return `عاش! خلّصت ${totals.percent}% من مهامك — كمّل على نفس النسق 💪`;
  }
  return `خلّصت ${totals.doneTasks} من ${totals.totalTasks} شغل • وصليت ${totals.prayersDoneTotal} صلاة 🕌`;
}

function syncDashGoalSavedUI() {
  const current = dashGoalInput.value.trim();
  const isSaved = Boolean(lastSavedGoalText) && current === lastSavedGoalText;
  dashGoalInput.classList.toggle('goal-input-saved', isSaved);
  dashGoalSavedTag.classList.toggle('show', isSaved);
}

function renderGoal(goal) {
  const g = goal || { text: '', done: false };
  lastSavedGoalText = String(g.text || '').trim();
  if (document.activeElement !== dashGoalInput) {
    dashGoalInput.value = lastSavedGoalText;
  }
  syncDashGoalSavedUI();
  if (!g.text) {
    goalStatusPill.textContent = 'لسه ما اتحددش';
    goalStatusPill.className = 'goal-status-pill';
    toggleDashGoalBtn.textContent = 'تم الهدف ✓';
    toggleDashGoalBtn.classList.remove('active-goal');
  } else if (g.done) {
    goalStatusPill.textContent = 'الحمد لله اتحقق! 🏆';
    goalStatusPill.className = 'goal-status-pill is-done';
    toggleDashGoalBtn.textContent = 'رجّعه قيد التنفيذ';
    toggleDashGoalBtn.classList.add('active-goal');
  } else {
    goalStatusPill.textContent = 'شغالين عليه 💪';
    goalStatusPill.className = 'goal-status-pill';
    toggleDashGoalBtn.textContent = 'تم الهدف ✓';
    toggleDashGoalBtn.classList.remove('active-goal');
  }
}

function getDayTagLabel(day) {
  if (day.isToday) return 'النهاردة';
  if (day.isYesterday) return 'امبارح';
  return day.arabicDayName;
}

function renderTrackerPills(summary) {
  trackerDayPills.innerHTML = '';
  summary.days.forEach((day) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `day-pill-btn${day.dateKey === selectedDateKey ? ' selected' : ''}${day.isToday ? ' today' : ''}`;

    const totalAll = day.tasks.length + day.religiousTotalCount + 5;
    const doneAll = day.doneCount + day.religiousDoneCount + day.prayersDoneCount;

    const label = document.createElement('span');
    label.className = 'day-pill-name';
    label.textContent = getDayTagLabel(day);

    const sub = document.createElement('span');
    sub.className = 'day-pill-sub';
    sub.textContent = `${day.shortDate} (${doneAll}/${totalAll})`;

    btn.appendChild(label);
    btn.appendChild(sub);
    btn.addEventListener('click', () => {
      selectedDateKey = day.dateKey;
      renderAllViews();
    });
    trackerDayPills.appendChild(btn);
  });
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

function renderTrackerDay(day) {
  if (!day) return;
  trackerDayBanner.textContent =
    `${getDayTagLabel(day)} (${day.longDate}) — شغل: ${formatWorkTime(day.workSeconds)} • صلاة على النبي ﷺ: ${day.salawatCount}`;

  // 1. الصلوات الخمس
  trackerPrayerChips.innerHTML = '';
  PRAYER_LABELS.forEach((p) => {
    const checked = Boolean(day.prayersDone && day.prayersDone[p.key]);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `prayer-chip${checked ? ' checked' : ''}`;
    chip.textContent = `${checked ? '☑' : '☐'} ${p.nameAr}`;
    chip.addEventListener('click', async () => {
      const res = await window.timerAPI.togglePrayer(day.dateKey, p.key, !checked);
      if (res && res.dua) showTrackerDua(res.dua);
      await loadWeek(weekOffset);
    });
    trackerPrayerChips.appendChild(chip);
  });

  // 2. الجزء الديني اليومي
  trackerRelList.innerHTML = '';
  if (!day.religiousItems || day.religiousItems.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'day-empty';
    empty.textContent = 'ضيف أول مهمة دينية يومية فوق';
    trackerRelList.appendChild(empty);
  } else {
    day.religiousItems.forEach((item) => {
      const li = document.createElement('li');
      li.className = `px-check-row${item.done ? ' is-checked' : ''}`;

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'px-check-toggle';
      const boxSpan = document.createElement('span');
      boxSpan.className = 'px-box';
      boxSpan.textContent = item.done ? '✓' : '';
      const textSpan = document.createElement('span');
      textSpan.className = 'px-check-text';
      textSpan.textContent = item.name;
      toggleBtn.appendChild(boxSpan);
      toggleBtn.appendChild(textSpan);
      toggleBtn.addEventListener('click', async () => {
        await window.timerAPI.toggleReligiousTask(day.dateKey, item.id, !item.done);
        await loadWeek(weekOffset);
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'task-edit-btn';
      editBtn.textContent = '✎';
      editBtn.title = 'تعديل الاسم';
      editBtn.addEventListener('click', () => {
        startInlineRename(
          toggleBtn,
          item.name,
          async (newName) => {
            await window.timerAPI.renameReligiousTemplate(item.id, newName);
            await loadWeek(weekOffset);
          },
          () => renderAllViews()
        );
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'task-del-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'حذف المهمة المتكررة';
      delBtn.addEventListener('click', async () => {
        await window.timerAPI.deleteReligiousTemplate(item.id);
        await loadWeek(weekOffset);
      });

      li.appendChild(toggleBtn);
      li.appendChild(editBtn);
      li.appendChild(delBtn);
      trackerRelList.appendChild(li);
    });
  }

  // 3. مهام الشغل لليوم ده (قابلة للتعليم بالـ Checkbox حتى للأيام السابقة)
  trackerWorkList.innerHTML = '';
  if (!day.tasks || day.tasks.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'day-empty';
    empty.textContent = 'مفيش مهام شغل متسجلة لليوم ده';
    trackerWorkList.appendChild(empty);
  } else {
    day.tasks.forEach((t) => {
      const li = document.createElement('li');
      li.className = `px-check-row${t.done ? ' is-checked' : ''}`;

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'px-check-toggle';
      const boxSpan = document.createElement('span');
      boxSpan.className = 'px-box';
      boxSpan.textContent = t.done ? '✓' : '';
      const textSpan = document.createElement('span');
      textSpan.className = 'px-check-text';
      textSpan.textContent = t.name;
      const minsSpan = document.createElement('span');
      minsSpan.className = 'task-mins';
      minsSpan.textContent = `${t.mins} د`;
      toggleBtn.appendChild(boxSpan);
      toggleBtn.appendChild(textSpan);
      toggleBtn.appendChild(minsSpan);
      toggleBtn.addEventListener('click', async () => {
        await window.timerAPI.toggleDayTask(day.dateKey, t.id, !t.done);
        await loadWeek(weekOffset);
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'task-edit-btn';
      editBtn.textContent = '✎';
      editBtn.title = 'تعديل اسم المهمة';
      editBtn.addEventListener('click', () => {
        startInlineRename(
          toggleBtn,
          t.name,
          async (newName) => {
            await window.timerAPI.renameTask(day.dateKey, t.id, newName);
            await loadWeek(weekOffset);
          },
          () => renderAllViews()
        );
      });

      li.appendChild(toggleBtn);
      li.appendChild(editBtn);
      trackerWorkList.appendChild(li);
    });
  }
}

function renderDayDetails(day) {
  if (!day) return;
  dayDetailTitle.textContent = `تفاصيل ${getDayTagLabel(day)} — ${day.longDate}`;
  dayDetailMeta.textContent =
    `الصلوات: ${day.prayersDoneCount}/5 • الجزء الديني: ${day.religiousDoneCount}/${day.religiousTotalCount} • شغل: ${formatWorkTime(day.workSeconds)}`;

  dayDoneList.innerHTML = '';
  dayUndoneList.innerHTML = '';

  const doneWork = day.tasks.filter((t) => t.done).map((t) => `💼 ${t.name} (${t.mins} د)`);
  const doneRel = (day.religiousItems || []).filter((r) => r.done).map((r) => `🕌 ${r.name}`);
  const donePrayers = PRAYER_LABELS.filter((p) => day.prayersDone && day.prayersDone[p.key]).map(
    (p) => `🤲 صلاة ${p.nameAr}`
  );
  const allDone = [...donePrayers, ...doneRel, ...doneWork];

  const undoneWork = day.tasks.filter((t) => !t.done).map((t) => `💼 ${t.name} (${t.mins} د)`);
  const undoneRel = (day.religiousItems || []).filter((r) => !r.done).map((r) => `🕌 ${r.name}`);
  const allUndone = [...undoneWork, ...undoneRel];

  if (allDone.length === 0) {
    const li = document.createElement('li');
    li.className = 'day-empty';
    li.textContent = 'مفيش حاجة اتعملت اليوم ده';
    dayDoneList.appendChild(li);
  } else {
    allDone.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = `✓ ${text}`;
      dayDoneList.appendChild(li);
    });
  }

  if (allUndone.length === 0) {
    const li = document.createElement('li');
    li.className = 'day-empty';
    li.textContent = 'كله تمام ما شاء الله! 🎉';
    dayUndoneList.appendChild(li);
  } else {
    allUndone.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = `• ${text}`;
      dayUndoneList.appendChild(li);
    });
  }
}

function renderWeekBars(summary) {
  weekBarsEl.innerHTML = '';
  const maxItems = Math.max(
    1,
    ...summary.days.map((d) => d.tasks.length + d.religiousTotalCount + 5)
  );

  summary.days.forEach((day) => {
    const col = document.createElement('button');
    col.type = 'button';
    col.className = `day-col-btn${day.dateKey === selectedDateKey ? ' selected' : ''}${day.isToday ? ' today' : ''}`;

    const totalItems = day.tasks.length + day.religiousTotalCount + 5;
    const doneItems = day.doneCount + day.religiousDoneCount + day.prayersDoneCount;

    const barTrack = document.createElement('div');
    barTrack.className = 'day-bar-track';

    const totalPct = Math.round((totalItems / maxItems) * 100);
    const donePct = totalItems > 0 ? Math.round((doneItems / totalItems) * totalPct) : 0;

    const totalFill = document.createElement('div');
    totalFill.className = 'day-bar-total';
    totalFill.style.height = `${Math.max(12, totalPct)}%`;
    barTrack.appendChild(totalFill);

    if (doneItems > 0) {
      const doneFill = document.createElement('div');
      doneFill.className = 'day-bar-done';
      doneFill.style.height = `${Math.max(12, donePct)}%`;
      barTrack.appendChild(doneFill);
    }

    const ratio = document.createElement('div');
    ratio.className = 'day-ratio';
    ratio.textContent = `${doneItems}/${totalItems}`;

    const name = document.createElement('div');
    name.className = 'day-name';
    name.textContent = getDayTagLabel(day);

    const dt = document.createElement('div');
    dt.className = 'day-short-date';
    dt.textContent = day.shortDate;

    col.appendChild(barTrack);
    col.appendChild(ratio);
    col.appendChild(name);
    col.appendChild(dt);

    col.addEventListener('click', () => {
      selectedDateKey = day.dateKey;
      renderAllViews();
    });

    weekBarsEl.appendChild(col);
  });
}

function renderAllViews() {
  if (!currentSummary) return;
  const day =
    currentSummary.days.find((d) => d.dateKey === selectedDateKey) ||
    currentSummary.days.find((d) => d.isToday) ||
    currentSummary.days[0];
  selectedDateKey = day ? day.dateKey : null;

  renderTrackerPills(currentSummary);
  renderTrackerDay(day);
  renderWeekBars(currentSummary);
  renderDayDetails(day);
}

async function loadWeek(offset) {
  weekOffset = offset;
  const summary = await window.timerAPI.getWeeklySummary(weekOffset);
  currentSummary = summary;

  let labelText = summary.weekLabel;
  if (weekOffset === 0) labelText = `الأسبوع ده (${summary.weekLabel})`;
  else if (weekOffset === 1) labelText = `الأسبوع الجاي (${summary.weekLabel})`;
  else if (weekOffset === -1) labelText = `الأسبوع اللي فات (${summary.weekLabel})`;
  weekLabel1.textContent = labelText;
  weekLabel2.textContent = labelText;

  statDoneEl.textContent = `${summary.totals.doneTasks}/${summary.totals.totalTasks}`;
  statPrayersEl.textContent = `${summary.totals.prayersDoneTotal}/35`;
  statReligiousEl.textContent = `${summary.totals.religiousDoneTotal}/${summary.totals.religiousTotal}`;
  statWorkEl.textContent = formatWorkTime(summary.totals.workSeconds);
  dashCheerText.textContent = pickCheerMessage(summary.totals);

  renderGoal(summary.goal);

  const todayDay = summary.days.find((d) => d.isToday);
  const firstActive = summary.days.find((d) => d.tasks.length > 0);
  if (!selectedDateKey || !summary.days.some((d) => d.dateKey === selectedDateKey)) {
    selectedDateKey = (todayDay || firstActive || summary.days[0]).dateKey;
  }

  renderAllViews();
}

async function saveCurrentGoal(doneOverride = null) {
  if (!currentSummary) return;
  const text = dashGoalInput.value.trim();
  const nextDone =
    doneOverride !== null
      ? doneOverride
      : Boolean(currentSummary.goal && currentSummary.goal.done);

  const saved = await window.timerAPI.saveWeeklyGoal({
    weekStartKey: currentSummary.weekStartKey,
    text,
    done: nextDone,
  });
  currentSummary.goal = saved;
  renderGoal(saved);
}

async function addDashReligiousTask() {
  const name = dashRelInput.value.trim();
  if (!name) {
    dashRelInput.focus();
    return;
  }
  dashRelInput.value = '';
  await window.timerAPI.addReligiousTemplate(name);
  await loadWeek(weekOffset);
  dashRelInput.focus();
}

tabTrackerBtn.addEventListener('click', () => switchDashTab('tracker'));
tabSummaryBtn.addEventListener('click', () => switchDashTab('summary'));

prevWeekBtn1.addEventListener('click', () => loadWeek(weekOffset - 1));
prevWeekBtn2.addEventListener('click', () => loadWeek(weekOffset - 1));
nextWeekBtn1.addEventListener('click', () => loadWeek(weekOffset + 1));
nextWeekBtn2.addEventListener('click', () => loadWeek(weekOffset + 1));

dashAddRelBtn.addEventListener('click', addDashReligiousTask);
dashRelInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addDashReligiousTask();
});

saveDashGoalBtn.addEventListener('click', async () => {
  await saveCurrentGoal();
});

dashGoalInput.addEventListener('input', syncDashGoalSavedUI);
dashGoalInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') saveCurrentGoal();
});

toggleDashGoalBtn.addEventListener('click', async () => {
  if (!currentSummary) return;
  const currentDone = Boolean(currentSummary.goal && currentSummary.goal.done);
  await saveCurrentGoal(!currentDone);
});

closeDashBtn.addEventListener('click', () => window.timerAPI.closeDashboard());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') window.timerAPI.closeDashboard();
});

window.timerAPI.onJournalUpdate(() => {
  loadWeek(weekOffset);
});

loadWeek(0);
