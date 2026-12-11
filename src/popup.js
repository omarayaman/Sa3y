/**
 * src/popup.js
 * -----------------------------------------------------------------------------
 * كود النافذة المنبثقة:
 * - تذكير "قوم افرد ضهرك!"
 * - اختيار المكافأة بنفسك (بدون فرض مكافأة افتراضية)
 * - تنبيه وقت الأذان (مع زر "☑ صليت — الحمد لله" + دعوة بعد الصلاة)
 * - تذكير أذكار الصباح والمساء
 * - انتهاء وقت المهمة
 * - مكافأة نهاية اليوم
 */

const titleBarEl = document.getElementById('popTitleBar');
const titleEl = document.getElementById('popTitle');
const canvasEl = document.getElementById('popCanvas');
const msgEl = document.getElementById('popMsg');
const subEl = document.getElementById('popSub');
const motiveEl = document.getElementById('popMotive');
const btnsEl = document.getElementById('popBtns');
const closeXBtn = document.getElementById('popCloseX');
const bodyEl = document.querySelector('.popup-body');

const REWARD_MOTIVES = [
  'المكافأة بعد المجهود، مش قبله',
  'مهمة واحدة تخلّصها أحسن من عشرة تبدأهم',
  'اللي بدأته يستاهل يتخلّص',
  'خطوة خطوة، بس للقدام',
];

let audioCtx = null;

function playChime(kind) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    let notes = [523, 659, 784, 1046];
    if (kind === 'stand') notes = [440, 554, 659];
    if (kind === 'switch') notes = [587, 740];
    if (kind === 'task-timeout') notes = [523, 659, 523, 784];
    if (kind === 'prayer') notes = [523, 587, 659, 784];
    if (kind === 'eod') notes = [523, 659, 784, 1046, 1318];

    notes.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const start = audioCtx.currentTime + index * 0.11;

      osc.type = kind === 'prayer' ? 'triangle' : 'square';
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(0.055, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.1);

      osc.connect(gain).connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.11);
    });
  } catch (_err) {}
}

function pickRandomMotive() {
  return REWARD_MOTIVES[Math.floor(Math.random() * REWARD_MOTIVES.length)];
}

function clearDynamicBoxes() {
  const existingGrid = document.getElementById('choiceGrid');
  if (existingGrid) existingGrid.remove();
  const existingAdhkar = document.getElementById('adhkarBox');
  if (existingAdhkar) existingAdhkar.remove();
}

async function renderPopup(data, withSound = true) {
  if (!data) return;
  btnsEl.innerHTML = '';
  clearDynamicBoxes();

  // 1. تذكير الوقفة الثابت
  if (data.kind === 'stand') {
    titleBarEl.className = 'titlebar c-blue';
    titleEl.textContent = 'قوم افرد ضهرك!';
    window.drawPixelArt(canvasEl, 'personStretch');
    msgEl.textContent = 'قعدت كتير، افرد ضهرك واتمطّع دقيقتين';
    subEl.textContent = 'حرّك كتافك وبص بعيد عن الشاشة شوية';
    motiveEl.textContent = 'عينيك وضهرك هيشكروك';

    const okBtn = document.createElement('button');
    okBtn.className = 'pbtn';
    okBtn.textContent = 'فردت ضهري ✓';
    okBtn.addEventListener('click', () => window.timerAPI.closePopup());
    btnsEl.appendChild(okBtn);

    if (withSound) playChime('stand');
    return;
  }

  // 2. تنبيه موعد الصلاة + دعوة + تشيك صليت
  if (data.kind === 'prayer-adhan') {
    const prayer = data.prayer || { key: 'dhuhr', nameAr: 'الصلاة', timeText: '', dateKey: '' };
    const duaText = data.dua || 'اللهم أعنّي على ذكرك وشكرك وحسن عبادتك 🤍';

    titleBarEl.className = 'titlebar c-green';
    titleEl.textContent = `حان الآن موعد صلاة ${prayer.nameAr}`;
    window.drawPixelArt(canvasEl, 'mosque');
    msgEl.textContent = `حيّ على الصلاة — صلاة ${prayer.nameAr}`;
    subEl.textContent = `${prayer.timeText ? 'الساعة ' + prayer.timeText + ' • ' : ''}سيّب اللي في إيدك وصلّي وارجع ببركة`;
    motiveEl.textContent = `🤲 ${duaText}`;

    const prayedBtn = document.createElement('button');
    prayedBtn.className = 'pbtn';
    prayedBtn.textContent = '☑ صليت — الحمد لله';
    prayedBtn.addEventListener('click', async () => {
      const res = await window.timerAPI.togglePrayer(prayer.dateKey, prayer.key, true);
      playChime('switch');
      msgEl.textContent = 'تقبّل الله صلاتك 🤍';
      subEl.textContent = (res && res.dua) || duaText;
      motiveEl.textContent = 'اتسجلت في سجل صلواتك النهاردة ✓';
      btnsEl.innerHTML = '';
      setTimeout(() => window.timerAPI.closePopup(), 1900);
    });

    const goingBtn = document.createElement('button');
    goingBtn.className = 'pbtn alt';
    goingBtn.textContent = 'هقوم أصلّي دلوقتي';
    goingBtn.addEventListener('click', () => window.timerAPI.closePopup());

    btnsEl.appendChild(prayedBtn);
    btnsEl.appendChild(goingBtn);

    if (withSound) playChime('prayer');
    return;
  }

  // 2ب. متابعة تلقائية: "صليت ولا لسه؟" بعد الأذان
  if (data.kind === 'prayer-followup') {
    const prayer = data.prayer || { key: 'dhuhr', nameAr: 'الصلاة', timeText: '', dateKey: '' };
    const duaText = data.dua || 'اللهم أعنّي على ذكرك وشكرك وحسن عبادتك 🤍';

    titleBarEl.className = 'titlebar c-green';
    titleEl.textContent = 'طمنّي — صليت ولا لسه؟ 🕌';
    window.drawPixelArt(canvasEl, 'mosque');
    msgEl.textContent = `صليت ${prayer.nameAr} ولا لسه يا بطل؟`;
    subEl.textContent =
      `أذان ${prayer.nameAr}${prayer.timeText ? ' كان الساعة ' + prayer.timeText : ''} — لو لسه، قوم صلّيها في وقتها`;
    motiveEl.textContent = `🤲 ${duaText}`;

    const prayedBtn = document.createElement('button');
    prayedBtn.className = 'pbtn';
    prayedBtn.textContent = '☑ أيوة صليت — الحمد لله';
    prayedBtn.addEventListener('click', async () => {
      const res = await window.timerAPI.togglePrayer(prayer.dateKey, prayer.key, true);
      playChime('switch');
      msgEl.textContent = 'تقبّل الله صلاتك 🤍';
      subEl.textContent = (res && res.dua) || duaText;
      motiveEl.textContent = 'اتسجلت في سجل صلواتك النهاردة ✓';
      btnsEl.innerHTML = '';
      setTimeout(() => window.timerAPI.closePopup(), 1900);
    });

    const snoozeBtn = document.createElement('button');
    snoozeBtn.className = 'pbtn alt';
    snoozeBtn.textContent = 'لسه — فكّرني بعد 15 د';
    snoozeBtn.addEventListener('click', () => {
      window.timerAPI.snoozePrayerFollowUp(prayer.dateKey, prayer.key, 15);
    });

    btnsEl.appendChild(prayedBtn);
    btnsEl.appendChild(snoozeBtn);

    if (withSound) playChime('prayer');
    return;
  }

  // 3. تذكير أذكار الصباح والمساء
  if (data.kind === 'adhkar') {
    const period = data.period === 'evening' ? 'evening' : 'morning';
    const content = data.content || {
      title: 'تذكير الأذكار',
      subtitle: 'اذكر الله يذكرك',
      lines: [],
      dua: 'جزاك الله خيراً 🤍',
    };

    titleBarEl.className = 'titlebar c-green';
    titleEl.textContent = content.title;
    window.drawPixelArt(canvasEl, 'star');
    msgEl.textContent = content.subtitle;
    subEl.textContent = '';

    const box = document.createElement('ul');
    box.className = 'adhkar-box';
    box.id = 'adhkarBox';
    (content.lines || []).forEach((line) => {
      const li = document.createElement('li');
      li.textContent = `• ${line}`;
      box.appendChild(li);
    });
    bodyEl.insertBefore(box, motiveEl);

    motiveEl.textContent = `🤲 ${content.dua}`;

    const doneBtn = document.createElement('button');
    doneBtn.className = 'pbtn';
    doneBtn.textContent = '☑ قرأتها — الحمد لله';
    doneBtn.addEventListener('click', async () => {
      const res = await window.timerAPI.markAdhkarDone(period);
      playChime('switch');
      clearDynamicBoxes();
      msgEl.textContent = 'تقبّل الله 🤍';
      subEl.textContent = (res && res.dua) || content.dua;
      motiveEl.textContent = 'اتعلّمت ✓ في الجزء الديني النهاردة';
      btnsEl.innerHTML = '';
      setTimeout(() => window.timerAPI.closePopup(), 1800);
    });

    const laterBtn = document.createElement('button');
    laterBtn.className = 'pbtn alt';
    laterBtn.textContent = 'بعد شوية';
    laterBtn.addEventListener('click', () => window.timerAPI.closePopup());

    btnsEl.appendChild(doneBtn);
    btnsEl.appendChild(laterBtn);

    if (withSound) playChime('prayer');
    return;
  }

  // 4. انتهاء وقت المهمة
  if (data.kind === 'task-timeout') {
    const task = data.task || { id: '__demo__', name: 'المهمة', reward: null };
    titleBarEl.className = 'titlebar c-blue';
    titleEl.textContent = 'خلص وقت المهمة!';
    window.drawPixelArt(canvasEl, (task.reward && task.reward.icon) || 'person');
    msgEl.textContent = task.name;
    subEl.textContent = task.reward
      ? `مكافأتك مستنياك: ${task.reward.title}`
      : 'خلصت المدة المحددة — خلّصتها ولا محتاج وقت زيادة؟';
    motiveEl.textContent = 'اللي بدأته يستاهل يتخلّص';

    const doneBtn = document.createElement('button');
    doneBtn.className = 'pbtn';
    doneBtn.textContent = 'خلّصتها! 🎁';
    doneBtn.addEventListener('click', async () => {
      if (task.id === '__demo__') {
        renderPopup({ kind: 'reward-choice', source: 'task', taskName: task.name }, true);
        return;
      }
      await window.timerAPI.finishTask(task.id);
    });

    const extendBtn = document.createElement('button');
    extendBtn.className = 'pbtn alt';
    extendBtn.textContent = '+10 دقايق';
    extendBtn.addEventListener('click', async () => {
      if (task.id === '__demo__') {
        window.timerAPI.closePopup();
        return;
      }
      await window.timerAPI.extendTask(task.id, 10);
    });

    const laterBtn = document.createElement('button');
    laterBtn.className = 'pbtn alt';
    laterBtn.textContent = 'لاحقاً';
    laterBtn.addEventListener('click', () => window.timerAPI.closePopup());

    btnsEl.appendChild(doneBtn);
    btnsEl.appendChild(extendBtn);
    btnsEl.appendChild(laterBtn);

    if (withSound) playChime('task-timeout');
    return;
  }

  // 5. اختيار المكافأة بنفسك (بدون فرض مكافأة افتراضية)
  if (data.kind === 'reward-choice') {
    titleBarEl.className = 'titlebar c-purple';
    titleEl.textContent = 'تستاهل مكافأة! 🎉';
    window.drawPixelArt(canvasEl, 'gift');
    msgEl.textContent =
      data.source === 'task' && data.taskName
        ? `عاش! خلّصت «${data.taskName}»`
        : 'عدّت ساعة شغل — عاش يا بطل!';
    subEl.textContent = 'اختار مكافأتك بنفسك (مفيش حاجة مفروضة عليك)';
    motiveEl.textContent = pickRandomMotive();

    const rewardsList = await window.timerAPI.getRewardsList();
    if (Array.isArray(rewardsList) && rewardsList.length > 0) {
      const grid = document.createElement('div');
      grid.className = 'choice-grid';
      grid.id = 'choiceGrid';

      rewardsList.forEach((item) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'choice-chip';

        const iconCvs = document.createElement('canvas');
        iconCvs.width = 22;
        iconCvs.height = 22;
        window.drawPixelArt(iconCvs, item.icon || 'gift');

        const label = document.createElement('span');
        label.textContent = item.title;

        chip.appendChild(iconCvs);
        chip.appendChild(label);
        chip.addEventListener('click', () => {
          playChime('switch');
          renderPopup({ kind: 'reward', reward: item }, false);
        });
        grid.appendChild(chip);
      });

      bodyEl.appendChild(grid);
    }

    const freeBtn = document.createElement('button');
    freeBtn.className = 'pbtn';
    freeBtn.textContent = 'هاخد بريك بطريقتي ✓';
    freeBtn.addEventListener('click', () => window.timerAPI.closePopup());
    btnsEl.appendChild(freeBtn);

    if (withSound) playChime('reward');
    return;
  }

  // 6. مكافأة نهاية اليوم
  if (data.kind === 'eod') {
    const taskReward = data.reward || null;
    titleBarEl.className = 'titlebar c-purple';
    titleEl.textContent = 'الحمد لله — يومك خلص!';
    window.drawPixelArt(canvasEl, (taskReward && taskReward.icon) || 'trophy');
    msgEl.textContent = 'خلصت كل مهامك النهاردة!';
    subEl.textContent = taskReward
      ? `مكافأتك: ${taskReward.title}${taskReward.sub ? ' — ' + taskReward.sub : ''}`
      : 'الحمد لله على التوفيق والإنجاز — اختار اللي يريّحك';
    motiveEl.textContent = 'الحمد لله الذي بنعمته تتم الصالحات';

    const okBtn = document.createElement('button');
    okBtn.className = 'pbtn';
    okBtn.textContent = 'الحمد لله';
    okBtn.addEventListener('click', () => window.timerAPI.closePopup());

    const pickBtn = document.createElement('button');
    pickBtn.className = 'pbtn alt';
    pickBtn.textContent = 'اختار مكافأة من قايمتي';
    pickBtn.addEventListener('click', () => {
      playChime('switch');
      renderPopup({ kind: 'reward-choice', source: 'eod' }, false);
    });

    btnsEl.appendChild(okBtn);
    btnsEl.appendChild(pickBtn);

    if (withSound) playChime('eod');
    return;
  }

  // 7. عرض مكافأة محددة
  const reward = data.reward || {
    title: 'استمتع ببريكك!',
    sub: 'إنت كسبته بمجهودك',
    icon: 'gift',
    color: 'purple',
  };

  titleBarEl.className = `titlebar c-${reward.color || 'red'}`;
  titleEl.textContent = 'مكافأتك جاهزة!';
  window.drawPixelArt(canvasEl, reward.icon || 'gift');
  msgEl.textContent = reward.title;
  subEl.textContent = reward.sub || 'استمتع ببريك سريع وارجع بنشاط';
  motiveEl.textContent = pickRandomMotive();

  const okBtn = document.createElement('button');
  okBtn.className = 'pbtn';
  okBtn.textContent = 'تمام';
  okBtn.addEventListener('click', () => window.timerAPI.closePopup());

  const backBtn = document.createElement('button');
  backBtn.className = 'pbtn alt';
  backBtn.textContent = 'أختار حاجة تانية';
  backBtn.addEventListener('click', () => {
    playChime('switch');
    renderPopup({ kind: 'reward-choice', source: 'hourly' }, false);
  });

  btnsEl.appendChild(okBtn);
  btnsEl.appendChild(backBtn);

  if (withSound) playChime('reward');
}

closeXBtn.addEventListener('click', () => window.timerAPI.closePopup());

document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === 'Escape') {
    window.timerAPI.closePopup();
  }
});

let hasRenderedInitial = false;
window.timerAPI.onPopupData((data) => {
  hasRenderedInitial = true;
  renderPopup(data, true);
});

window.timerAPI.getPopupData().then((data) => {
  if (data && !hasRenderedInitial) {
    renderPopup(data, true);
  }
});
