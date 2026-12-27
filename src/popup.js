/**
 * src/popup.js
 * -----------------------------------------------------------------------------
 * نافذة التنبيهات والمكافآت — "القهوجي جه!":
 * - حركة دخول القهوجي (مشي → هبوط → تقديم الصينية) + كونفيتي بيكسل + بلالين كلام بالعامية
 * - اختيار بون من 3 بونات مشرشرة (بون #xxx) مع ختم "جاي حالاً! ✓"
 * - قوم فُكّ رجليك (حركة تمطّع القهوجي)
 * - الأذان ومتابعة الصلاة (عامية لطيفة في العنوان مع إبقاء الأدعية والأذكار بالفصحى كاملة)
 */

const titleBarEl = document.getElementById('popTitleBar');
const titleEl = document.getElementById('popTitle');
const bodyEl = document.getElementById('popCard') || document.getElementById('popBody');
const popConfettiEl = document.getElementById('popConfetti');
const ahwagiSceneEl = document.getElementById('ahwagiScene');
const popAhwagiHost = document.getElementById('popAhwagiHost');
const canvasEl = document.getElementById('popCanvas');
const popBubbleEl = document.getElementById('popBubble');

if (popAhwagiHost && window.mountAhwagi3D) {
  window.mountAhwagi3D(popAhwagiHost, { mode: 'full', state: 'idle' });
}
const msgEl = document.getElementById('popMsg');
const subEl = document.getElementById('popSub');
const motiveEl = document.getElementById('popMotive');
const streakEl = document.getElementById('popStreak');
const btnsEl = document.getElementById('popBtns');
const closeXBtn = document.getElementById('popCloseX');

const REWARD_MOTIVES = [
  'الطلب بعد الشغل، مش قبله',
  'طلب واحد يخلص أحسن من عشرة مفتوحين',
  'اللي بدأته يستاهل يتخلّص',
  'خطوة خطوة، الشغل مش هيطير',
];

const REWARD_COLORS = {
  red: '#c8382e',
  green: '#3a9a4a',
  blue: '#1f7f7a',
  pink: '#e2457a',
  purple: '#7b5ea7',
};

let audioCtx = null;
let popupStage = 'normal';
let openChestAction = null;
let charAnimTimer = null;
let charAnimTick = 0;
let animationsEnabled = true;
let activeCharMode = 'idle';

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
    if (kind === 'stamp') notes = [740, 988];
    if (kind === 'task-timeout') notes = [523, 659, 523, 784];
    if (kind === 'prayer') notes = [523, 587, 659, 784];
    if (kind === 'eod') notes = [523, 659, 784, 1046, 1318];

    notes.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const start = audioCtx.currentTime + index * 0.1;

      osc.type = kind === 'prayer' ? 'triangle' : 'square';
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(0.05, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.095);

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
  ['choiceGrid', 'adhkarBox', 'chestStageBox', 'lootCardsBox', 'orderSlipsBox'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
}

function stopPopupCharAnim() {
  if (charAnimTimer) {
    clearInterval(charAnimTimer);
    charAnimTimer = null;
  }
  canvasEl.getAnimations().forEach((a) => a.cancel());
  canvasEl.style.transform = '';
  canvasEl.classList.remove('pop-pulse-slow');
  if (popAhwagiHost) {
    popAhwagiHost.getAnimations().forEach((a) => a.cancel());
    popAhwagiHost.style.transform = '';
  }
}

function spawnConfetti(count = 20) {
  if (!animationsEnabled || !popConfettiEl) return;
  const colors = ['#f6c945', '#c8382e', '#1f7f7a', '#3a9a4a', '#e2457a', '#d4a640'];
  const cx = popConfettiEl.clientWidth / 2 || 200;
  const cy = 62;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'confetti-px';
    p.style.left = `${cx + (Math.random() - 0.5) * 60}px`;
    p.style.top = `${cy}px`;
    p.style.background = colors[i % colors.length];
    p.style.width = `${i % 2 === 0 ? 7 : 5}px`;
    p.style.height = `${i % 3 === 0 ? 7 : 5}px`;
    popConfettiEl.appendChild(p);

    const dx = (Math.random() - 0.5) * 260;
    const dy = -40 - Math.random() * 60;
    const fallY = 120 + Math.random() * 140;
    const rot = (Math.random() - 0.5) * 320;

    const anim = p.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${dx * 0.5}px, ${dy}px) rotate(${rot * 0.5}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${dx}px, ${fallY}px) rotate(${rot}deg)`, opacity: 0 },
      ],
      { duration: 950 + Math.random() * 450, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' }
    );
    anim.finished.then(() => p.remove()).catch(() => p.remove());
  }
}

function setBubble(text) {
  if (!text) {
    popBubbleEl.style.display = 'none';
    ahwagiSceneEl.classList.remove('has-bubble');
    return;
  }
  popBubbleEl.textContent = text;
  popBubbleEl.style.display = 'block';
  ahwagiSceneEl.classList.add('has-bubble');
}

function startPopupCharAnim(mode, staticSprite = null) {
  stopPopupCharAnim();
  activeCharMode = mode;
  charAnimTick = 0;

  if (mode === 'static' || mode === 'mosque' || mode === 'star' || mode === 'trophy') {
    if (popAhwagiHost) popAhwagiHost.style.display = 'none';
    canvasEl.style.display = 'block';
    if (mode === 'static') {
      window.drawPixelArt(canvasEl, staticSprite || 'gift');
    } else {
      window.drawPixelArt(canvasEl, mode);
      if (animationsEnabled) canvasEl.classList.add('pop-pulse-slow');
    }
    return;
  }

  // أوضاع القهوجي 3D الناعم
  canvasEl.style.display = 'none';
  if (popAhwagiHost) popAhwagiHost.style.display = 'inline-flex';

  if (!animationsEnabled) {
    if (mode === 'stretch') window.setAhwagiState(popAhwagiHost, 'stretch');
    else if (mode === 'cheer') window.setAhwagiState(popAhwagiHost, 'cheer');
    else window.setAhwagiState(popAhwagiHost, 'serve');
    return;
  }

  if (mode === 'ahwagi-enter') {
    window.setAhwagiState(popAhwagiHost, 'walk');
    const walkAnim = popAhwagiHost.animate(
      [
        { transform: 'translateX(84px)' },
        { transform: 'translateX(0px)' },
      ],
      { duration: 640, easing: 'ease-out' }
    );

    walkAnim.finished
      .then(() => {
        if (activeCharMode !== 'ahwagi-enter') return;
        window.setAhwagiState(popAhwagiHost, 'squash');
        spawnConfetti(24);
        setTimeout(() => {
          if (activeCharMode !== 'ahwagi-enter') return;
          window.setAhwagiState(popAhwagiHost, 'serve');
        }, 120);
      })
      .catch(() => {});
    return;
  }

  if (mode === 'cheer') {
    window.setAhwagiState(popAhwagiHost, 'cheer');
    spawnConfetti(26);
    popAhwagiHost.animate(
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(-14px)' },
        { transform: 'translateY(0)' },
      ],
      { duration: 480, easing: 'ease-out' }
    );
    return;
  }

  if (mode === 'stretch') {
    window.setAhwagiState(popAhwagiHost, 'stretch');
    return;
  }

  window.setAhwagiState(popAhwagiHost, 'idle');
}

function renderStreakBadge(streak) {
  const n = Number(streak) || 0;
  if (n > 0) {
    const unit = n >= 3 && n <= 10 ? 'أيام' : 'يوم';
    streakEl.textContent = `🔥 سلسلة: ${n} ${unit} ورا بعض`;
    streakEl.style.display = 'inline-block';
  } else {
    streakEl.style.display = 'none';
  }
}

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function renderOrderSlipsStage(rewardsList, streak) {
  popupStage = 'cards';
  openChestAction = null;
  clearDynamicBoxes();
  btnsEl.innerHTML = '';
  ahwagiSceneEl.style.display = 'flex';
  msgEl.textContent = '';
  subEl.textContent = 'اختار بون من التلاتة:';
  motiveEl.style.display = 'none';

  const pickThree = shuffleArray(rewardsList).slice(0, 3);
  const slipsBox = document.createElement('div');
  slipsBox.className = 'order-slips';
  slipsBox.id = 'orderSlipsBox';

  let picked = false;
  pickThree.forEach((item, idx) => {
    const slip = document.createElement('button');
    slip.type = 'button';
    slip.className = 'order-slip';
    slip.style.animationDelay = `${idx * 85}ms`;

    const slipNo = document.createElement('div');
    slipNo.className = 'order-slip-no mono';
    const numSpan = document.createElement('span');
    numSpan.dir = 'ltr';
    numSpan.style.unicodeBidi = 'isolate';
    numSpan.textContent = `#${100 + Math.floor(Math.random() * 899)}`;
    slipNo.textContent = 'بون ';
    slipNo.appendChild(numSpan);

    const iconCvs = document.createElement('canvas');
    iconCvs.width = 40;
    iconCvs.height = 40;
    window.drawPixelArt(iconCvs, item.icon || 'tea');

    const title = document.createElement('div');
    title.className = 'order-slip-title';
    title.textContent = item.title;

    const sub = document.createElement('div');
    sub.className = 'order-slip-sub';
    sub.textContent = item.sub || 'على حساب القهوة';

    const bar = document.createElement('div');
    bar.className = 'loot-card-bar';
    bar.style.background = REWARD_COLORS[item.color] || REWARD_COLORS.blue;

    slip.appendChild(slipNo);
    slip.appendChild(iconCvs);
    slip.appendChild(title);
    slip.appendChild(sub);
    slip.appendChild(bar);

    slip.addEventListener('click', () => {
      if (picked) return;
      picked = true;
      playChime('stamp');
      slip.classList.add('is-stamped');
      const stamp = document.createElement('span');
      stamp.className = 'slip-stamp';
      stamp.textContent = 'جاي حالاً! ✓';
      slip.appendChild(stamp);
      [...slipsBox.children].forEach((el) => {
        if (el !== slip) el.style.opacity = '0.35';
      });
      setBubble(`«${item.title}» جاي حالاً! بالهنا والشفا 🙌`);
      startPopupCharAnim('cheer');
      setTimeout(() => {
        renderPopup({ kind: 'reward', reward: item, streak }, false);
      }, 650);
    });

    slipsBox.appendChild(slip);
  });

  bodyEl.insertBefore(slipsBox, streakEl);

  if (rewardsList.length > 3) {
    const rerollBtn = document.createElement('button');
    rerollBtn.type = 'button';
    rerollBtn.className = 'pbtn gold';
    rerollBtn.textContent = '🔔 نادي القهوجي تاني';
    rerollBtn.addEventListener('click', () => {
      playChime('switch');
      renderOrderSlipsStage(rewardsList, streak);
    });
    btnsEl.appendChild(rerollBtn);

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'pbtn alt';
    allBtn.textContent = '📋 كل المنيو';
    allBtn.addEventListener('click', () => {
      playChime('switch');
      renderAllRewardsGrid(rewardsList, streak);
    });
    btnsEl.appendChild(allBtn);
  }

  const freeBtn = document.createElement('button');
  freeBtn.type = 'button';
  freeBtn.className = 'pbtn';
  freeBtn.textContent = 'بريك بطريقتي ✓';
  freeBtn.addEventListener('click', () => window.timerAPI.closePopup());
  btnsEl.appendChild(freeBtn);
}

function renderAllRewardsGrid(rewardsList, streak) {
  popupStage = 'normal';
  clearDynamicBoxes();
  btnsEl.innerHTML = '';
  ahwagiSceneEl.style.display = 'none';
  msgEl.textContent = '';
  subEl.textContent = 'اختار طلبك من المنيو كله:';
  motiveEl.style.display = 'none';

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
    window.drawPixelArt(iconCvs, item.icon || 'tea');

    const label = document.createElement('span');
    label.textContent = item.title;

    chip.appendChild(iconCvs);
    chip.appendChild(label);
    chip.addEventListener('click', () => {
      playChime('stamp');
      renderPopup({ kind: 'reward', reward: item, streak }, false);
    });
    grid.appendChild(chip);
  });

  bodyEl.insertBefore(grid, streakEl);

  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'pbtn gold';
  backBtn.textContent = '🧾 3 بونات';
  backBtn.addEventListener('click', () => {
    playChime('switch');
    renderOrderSlipsStage(rewardsList, streak);
  });

  const freeBtn = document.createElement('button');
  freeBtn.type = 'button';
  freeBtn.className = 'pbtn';
  freeBtn.textContent = 'بريك بطريقتي ✓';
  freeBtn.addEventListener('click', () => window.timerAPI.closePopup());

  btnsEl.appendChild(backBtn);
  btnsEl.appendChild(freeBtn);
}

async function renderPopup(data, withSound = true) {
  if (!data) return;
  popupStage = 'normal';
  openChestAction = null;
  btnsEl.innerHTML = '';
  clearDynamicBoxes();
  ahwagiSceneEl.style.display = 'flex';
  canvasEl.style.display = 'block';
  motiveEl.style.display = 'inline-block';
  setBubble('');
  renderStreakBadge(0);

  // 1. قوم فُكّ رجليك!
  if (data.kind === 'stand') {
    titleBarEl.className = 'ahwa-sign-header';
    titleEl.textContent = 'قوم فُكّ رجليك!';
    startPopupCharAnim('stretch');
    setBubble('اتمطّع دقيقتين يا معلّم!');
    msgEl.textContent = 'قاعد بقالك نص ساعة، قوم حرّك ضهرك ورجليك';
    subEl.textContent = 'لفّ الشقة وبُص بعيد عن الشاشة شوية';
    motiveEl.textContent = 'عينيك وضهرك هيدعولك';

    const okBtn = document.createElement('button');
    okBtn.className = 'pbtn';
    okBtn.textContent = 'فكّيت رجلي ✓';
    okBtn.addEventListener('click', () => window.timerAPI.closePopup());
    btnsEl.appendChild(okBtn);

    if (withSound) playChime('stand');
    return;
  }

  // 2. تنبيه موعد الصلاة (العنوان بالعامية، الدعاء بالفصحى)
  if (data.kind === 'prayer-adhan') {
    const prayer = data.prayer || { key: 'dhuhr', nameAr: 'الصلاة', timeText: '', dateKey: '' };
    const duaText = data.dua || 'اللهم أعنّي على ذكرك وشكرك وحسن عبادتك 🤍';

    titleBarEl.className = 'ahwa-sign-header is-green';
    titleEl.textContent = `${prayer.nameAr} أذّن يا معلّم 🕌`;
    startPopupCharAnim('mosque');
    msgEl.textContent = `حيّ على الصلاة — صلاة ${prayer.nameAr}`;
    subEl.textContent = `${prayer.timeText ? 'الساعة ' + prayer.timeText + ' • ' : ''}سيب اللي في إيدك، صلّي وارجع ببركة. الشغل مش هيطير`;
    motiveEl.textContent = `🤲 ${duaText}`;

    const prayedBtn = document.createElement('button');
    prayedBtn.className = 'pbtn';
    prayedBtn.textContent = '☑ صلّيت — الحمد لله';
    prayedBtn.addEventListener('click', async () => {
      const res = await window.timerAPI.togglePrayer(prayer.dateKey, prayer.key, true);
      playChime('switch');
      msgEl.textContent = 'تقبّل الله صلاتك 🤍';
      subEl.textContent = (res && res.dua) || duaText;
      motiveEl.textContent = 'اتسجّلت في سبورة صلواتك النهاردة ✓';
      btnsEl.innerHTML = '';
      setTimeout(() => window.timerAPI.closePopup(), 1800);
    });

    const goingBtn = document.createElement('button');
    goingBtn.className = 'pbtn alt';
    goingBtn.textContent = 'هقوم أصلّي حالاً';
    goingBtn.addEventListener('click', () => window.timerAPI.closePopup());

    btnsEl.appendChild(prayedBtn);
    btnsEl.appendChild(goingBtn);

    if (withSound) playChime('prayer');
    return;
  }

  // 2ب. متابعة: صلّيت ولا لسه؟
  if (data.kind === 'prayer-followup') {
    const prayer = data.prayer || { key: 'dhuhr', nameAr: 'الصلاة', timeText: '', dateKey: '' };
    const duaText = data.dua || 'اللهم أعنّي على ذكرك وشكرك وحسن عبادتك 🤍';

    titleBarEl.className = 'ahwa-sign-header is-green';
    titleEl.textContent = 'طمنّي — صلّيت ولا لسه؟ 🕌';
    startPopupCharAnim('mosque');
    msgEl.textContent = `صلّيت ${prayer.nameAr} ولا لسه يا بطل؟`;
    subEl.textContent = `أذان ${prayer.nameAr}${prayer.timeText ? ' كان الساعة ' + prayer.timeText : ''} — لو لسه، قوم صلّيها في وقتها`;
    motiveEl.textContent = `🤲 ${duaText}`;

    const prayedBtn = document.createElement('button');
    prayedBtn.className = 'pbtn';
    prayedBtn.textContent = '☑ أيوة صلّيت — الحمد لله';
    prayedBtn.addEventListener('click', async () => {
      const res = await window.timerAPI.togglePrayer(prayer.dateKey, prayer.key, true);
      playChime('switch');
      msgEl.textContent = 'تقبّل الله صلاتك 🤍';
      subEl.textContent = (res && res.dua) || duaText;
      motiveEl.textContent = 'اتسجّلت في سبورة صلواتك النهاردة ✓';
      btnsEl.innerHTML = '';
      setTimeout(() => window.timerAPI.closePopup(), 1800);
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

  // 3. تذكير الأذكار (بالفصحى كاملة)
  if (data.kind === 'adhkar') {
    const period = data.period === 'evening' ? 'evening' : 'morning';
    const content = data.content || {
      title: 'تذكير الأذكار',
      subtitle: 'اذكر الله يذكرك',
      lines: [],
      dua: 'جزاك الله خيراً 🤍',
    };

    titleBarEl.className = 'ahwa-sign-header is-green';
    titleEl.textContent = content.title;
    startPopupCharAnim('star');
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
      motiveEl.textContent = 'اتعلّمت ✓ في وردك النهاردة';
      btnsEl.innerHTML = '';
      setTimeout(() => window.timerAPI.closePopup(), 1700);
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

  // 4. خلص وقت الطلب
  if (data.kind === 'task-timeout') {
    const task = data.task || { id: '__demo__', name: 'الطلب', reward: null };
    titleBarEl.className = 'ahwa-sign-header';
    titleEl.textContent = 'خلص وقت الطلب!';
    startPopupCharAnim('idle');
    setBubble('خلصانة ولا نزوّد شوية؟');
    msgEl.textContent = task.name;
    subEl.textContent = task.reward
      ? `مكافأتك مستنياك: ${task.reward.title}`
      : 'المدة المحددة خلصت — علّم لو خلصته أو زوّد دقايق';
    motiveEl.textContent = 'اللي بدأته يستاهل يتخلّص';

    const doneBtn = document.createElement('button');
    doneBtn.className = 'pbtn';
    doneBtn.textContent = 'خلصانة! 🎁';
    doneBtn.addEventListener('click', async () => {
      if (task.id === '__demo__') {
        renderPopup({ kind: 'reward-choice', source: 'task', taskName: task.name }, true);
        return;
      }
      await window.timerAPI.finishTask(task.id);
    });

    const extendBtn = document.createElement('button');
    extendBtn.className = 'pbtn gold';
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
    laterBtn.textContent = 'بعدين';
    laterBtn.addEventListener('click', () => window.timerAPI.closePopup());

    btnsEl.appendChild(doneBtn);
    btnsEl.appendChild(extendBtn);
    btnsEl.appendChild(laterBtn);

    if (withSound) playChime('task-timeout');
    return;
  }

  // 5. القهوجي جه! (اختيار بون من 3 بونات مشرشرة مباشرة بعد دخول القهوجي)
  if (data.kind === 'reward-choice') {
    popupStage = 'chest';
    titleBarEl.className = 'ahwa-sign-header';
    titleEl.textContent = 'القهوجي جه! ☕';
    const shout =
      data.source === 'task' && data.taskName
        ? `خلصانة! «${data.taskName}» — يستاهل طلب حلو 😎`
        : data.source === 'eod'
          ? 'قفّلنا القهوة على نضافة! تستاهل التحلية 🍰'
          : 'واحد شاي في الخمسينة للبطل! عدّت ساعة شغل 👏';

    startPopupCharAnim('ahwagi-enter');
    setBubble(shout);
    renderStreakBadge(data.streak);

    const rewardsList = await window.timerAPI.getRewardsList();
    const safeList =
      Array.isArray(rewardsList) && rewardsList.length > 0
        ? rewardsList
        : [{ title: 'شاي بالنعناع', sub: '٥ دقايق على رواقة', icon: 'tea', color: 'green' }];

    renderOrderSlipsStage(safeList, data.streak);
    motiveEl.style.display = 'inline-block';
    motiveEl.textContent = pickRandomMotive();
    openChestAction = () => renderOrderSlipsStage(safeList, data.streak);

    if (withSound) playChime('reward');
    return;
  }

  // 6. التحلية (نهاية اليوم)
  if (data.kind === 'eod') {
    const taskReward = data.reward || null;
    titleBarEl.className = 'ahwa-sign-header';
    titleEl.textContent = 'الحمد لله — قفّلنا القهوة!';
    startPopupCharAnim('cheer');
    setBubble('قفّلنا على نضافة! تستاهل التحلية 🍰');
    msgEl.textContent = 'خلصت كل طلباتك النهاردة!';
    subEl.textContent = taskReward
      ? `التحلية: ${taskReward.title}${taskReward.sub ? ' — ' + taskReward.sub : ''}`
      : 'الحمد لله على التوفيق والإنجاز — اختار اللي يريّحك';
    motiveEl.textContent = 'الحمد لله الذي بنعمته تتم الصالحات';
    renderStreakBadge(data.streak);

    const okBtn = document.createElement('button');
    okBtn.className = 'pbtn';
    okBtn.textContent = 'الحمد لله';
    okBtn.addEventListener('click', () => window.timerAPI.closePopup());

    const pickBtn = document.createElement('button');
    pickBtn.className = 'pbtn gold';
    pickBtn.textContent = 'اختار بون التحلية 🧾';
    pickBtn.addEventListener('click', () => {
      playChime('switch');
      renderPopup({ kind: 'reward-choice', source: 'eod', streak: data.streak }, false);
    });

    btnsEl.appendChild(okBtn);
    btnsEl.appendChild(pickBtn);

    if (withSound) playChime('eod');
    return;
  }

  // 7. تأكيد الطلب المختار
  const reward = data.reward || {
    title: 'شاي بالنعناع',
    sub: 'على حساب القهوة يا معلّم',
    icon: 'tea',
    color: 'green',
  };

  titleBarEl.className = 'ahwa-sign-header';
  titleEl.textContent = 'طلبك جاهز يا معلّم!';
  startPopupCharAnim('cheer');
  setBubble(`«${reward.title}» بالهنا والشفا 🙌`);
  msgEl.textContent = reward.title;
  subEl.textContent = reward.sub || 'التايمر مستنّيك لحد ما ترجع ✨';
  motiveEl.textContent = pickRandomMotive();
  renderStreakBadge(data.streak);

  const okBtn = document.createElement('button');
  okBtn.className = 'pbtn';
  okBtn.textContent = 'رجعت، يلا نكمّل';
  okBtn.addEventListener('click', () => window.timerAPI.closePopup());

  const backBtn = document.createElement('button');
  backBtn.className = 'pbtn alt';
  backBtn.textContent = 'أختار بون تاني';
  backBtn.addEventListener('click', () => {
    playChime('switch');
    renderPopup({ kind: 'reward-choice', source: 'hourly', streak: data.streak }, false);
  });

  btnsEl.appendChild(okBtn);
  btnsEl.appendChild(backBtn);

  if (withSound) playChime('reward');
}

window.addEventListener('app-theme-change', (e) => {
  if (e.detail && typeof e.detail.animations === 'boolean') {
    animationsEnabled = e.detail.animations;
    document.documentElement.classList.toggle('no-anim', !animationsEnabled);
  }
});

if (window.__appThemeState && typeof window.__appThemeState.animations === 'boolean') {
  animationsEnabled = window.__appThemeState.animations;
  document.documentElement.classList.toggle('no-anim', !animationsEnabled);
}

closeXBtn.addEventListener('click', () => window.timerAPI.closePopup());

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    window.timerAPI.closePopup();
    return;
  }
  if (popupStage === 'chest' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    if (typeof openChestAction === 'function') openChestAction();
    return;
  }
  if (event.key === 'Enter' && !(event.target && event.target.closest('button, a, input, select, textarea'))) {
    window.timerAPI.closePopup();
  }
});

window.addEventListener('beforeunload', stopPopupCharAnim);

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
