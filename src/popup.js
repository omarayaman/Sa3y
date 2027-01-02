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
const prayerSceneHost = document.getElementById('prayerSceneHost');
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
  'الاستراحة بعد السَّعْي، مش قبله',
  'محطة واحدة تختمها أحسن من عشرة مفتوحين',
  'اللي بدأته يستاهل تكمّله للآخر',
  'خطوة خطوة، ربنا يبارك في وقتك',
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
let standCountdownTimer = null;
let standLockSec = 0;
let standLockTimer = null;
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
    if (kind === 'break-ended') notes = [587, 784, 988, 1175];
    if (kind === 'reminder') notes = [587, 740, 880];
    if (kind === 'switch') notes = [587, 740];
    if (kind === 'stamp') notes = [740, 988];
    if (kind === 'task-timeout') notes = [523, 659, 523, 784];
    if (kind === 'prayer') notes = [523, 587, 659, 784];
    if (kind === 'eod') notes = [523, 659, 784, 1046, 1318];

    notes.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const start = audioCtx.currentTime + index * 0.1;

      osc.type = kind === 'prayer' || kind === 'reminder' ? 'triangle' : 'square';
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

function stopStandCountdown() {
  if (standCountdownTimer) {
    clearInterval(standCountdownTimer);
    standCountdownTimer = null;
  }
}

function stopStandLock() {
  if (standLockTimer) {
    clearInterval(standLockTimer);
    standLockTimer = null;
  }
  standLockSec = 0;
  if (closeXBtn) closeXBtn.classList.remove('is-lock-guarded');
}

function nudgeStandSnooze() {
  const snoozeBtn = document.getElementById('standSnoozeBtn');
  if (!snoozeBtn) return;
  snoozeBtn.classList.remove('nudge');
  void snoozeBtn.offsetWidth;
  snoozeBtn.classList.add('nudge');
  setTimeout(() => snoozeBtn.classList.remove('nudge'), 380);
}

function clearDynamicBoxes() {
  stopStandCountdown();
  stopStandLock();
  ['choiceGrid', 'adhkarBox', 'chestStageBox', 'lootCardsBox', 'orderSlipsBox', 'rewardHeroBox', 'breakDurBox', 'standTimerBox', 'noteReminderBox'].forEach((id) => {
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

  // أوضاع الشخصية 3D الناعمة
  canvasEl.style.display = 'none';
  if (popAhwagiHost) {
    popAhwagiHost.style.display = 'inline-flex';
    if (window.setAhwagiOutfit) {
      window.setAhwagiOutfit(popAhwagiHost, mode === 'prayer' ? 'prayer' : 'casual');
    }
  }

  if (!animationsEnabled) {
    if (mode === 'stretch') window.setAhwagiState(popAhwagiHost, 'stretch');
    else if (mode === 'cheer') window.setAhwagiState(popAhwagiHost, 'cheer');
    else window.setAhwagiState(popAhwagiHost, 'serve');
    return;
  }

  if (mode === 'prayer') {
    window.setAhwagiState(popAhwagiHost, 'serve');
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
  subEl.textContent = 'اختار تذكرة استراحة من التلاتة:';
  motiveEl.style.display = 'none';

  const pickThree = shuffleArray(rewardsList).slice(0, 3);
  const slipsBox = document.createElement('div');
  slipsBox.className = 'order-slips';
  slipsBox.id = 'orderSlipsBox';

  let picked = false;
  pickThree.forEach((item, idx) => {
    const slip = document.createElement('button');
    slip.type = 'button';
    slip.className = 'order-slip boarding-pass';
    slip.style.animationDelay = `${idx * 85}ms`;

    const banner = document.createElement('div');
    banner.className = 'boarding-pass-banner';
    const bLabel = document.createElement('span');
    bLabel.textContent = 'تذكرة الواحة';
    const numSpan = document.createElement('span');
    numSpan.className = 'mono';
    numSpan.dir = 'ltr';
    numSpan.style.unicodeBidi = 'isolate';
    numSpan.textContent = `#${100 + Math.floor(Math.random() * 899)}`;
    banner.appendChild(bLabel);
    banner.appendChild(numSpan);

    const artBox = document.createElement('div');
    artBox.className = 'reward-art-host reward-art-card';
    if (window.mountRewardArt) {
      window.mountRewardArt(artBox, item.icon || 'tea', { size: 'card', animate: true });
    }

    const perf = document.createElement('div');
    perf.className = 'boarding-pass-perf';

    const title = document.createElement('div');
    title.className = 'order-slip-title';
    title.textContent = item.title;

    const sub = document.createElement('div');
    sub.className = 'order-slip-sub';
    sub.textContent = item.sub || 'استراحة مستحقة ✓';

    const bar = document.createElement('div');
    bar.className = 'loot-card-bar';
    bar.style.background = REWARD_COLORS[item.color] || REWARD_COLORS.blue;

    slip.appendChild(banner);
    slip.appendChild(artBox);
    slip.appendChild(perf);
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
      stamp.textContent = 'استراحة مستحقة ✓';
      slip.appendChild(stamp);
      [...slipsBox.children].forEach((el) => {
        if (el !== slip) el.style.opacity = '0.35';
      });
      setBubble(`«${item.title}» استمتع باستراحتك 🙌`);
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
    rerollBtn.textContent = '🔄 تذاكر تانية';
    rerollBtn.addEventListener('click', () => {
      playChime('switch');
      renderOrderSlipsStage(rewardsList, streak);
    });
    btnsEl.appendChild(rerollBtn);

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'pbtn alt';
    allBtn.textContent = '📋 كل الاستراحات';
    allBtn.addEventListener('click', () => {
      playChime('switch');
      renderAllRewardsGrid(rewardsList, streak);
    });
    btnsEl.appendChild(allBtn);
  }

  const freeBtn = document.createElement('button');
  freeBtn.type = 'button';
  freeBtn.className = 'pbtn';
  freeBtn.textContent = 'استراحة بطريقتي ✓';
  freeBtn.addEventListener('click', () => {
    playChime('switch');
    renderPopup(
      {
        kind: 'reward',
        reward: { title: 'استراحة قصيرة', sub: 'خد نفس وارجع بنشاط', icon: 'gift', color: 'purple' },
        streak,
      },
      false
    );
  });
  btnsEl.appendChild(freeBtn);
}

function renderAllRewardsGrid(rewardsList, streak) {
  popupStage = 'normal';
  clearDynamicBoxes();
  btnsEl.innerHTML = '';
  ahwagiSceneEl.style.display = 'none';
  msgEl.textContent = '';
  subEl.textContent = 'اختار استراحتك من القائمة:';
  motiveEl.style.display = 'none';

  const grid = document.createElement('div');
  grid.className = 'choice-grid';
  grid.id = 'choiceGrid';

  rewardsList.forEach((item) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'choice-chip';

    const artBox = document.createElement('div');
    artBox.className = 'reward-art-host reward-art-chip';
    if (window.mountRewardArt) {
      window.mountRewardArt(artBox, item.icon || 'tea', { size: 'chip', animate: false });
    }

    const label = document.createElement('span');
    label.textContent = item.title;

    chip.appendChild(artBox);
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
  backBtn.textContent = '🎴 3 اقتراحات';
  backBtn.addEventListener('click', () => {
    playChime('switch');
    renderOrderSlipsStage(rewardsList, streak);
  });

  const freeBtn = document.createElement('button');
  freeBtn.type = 'button';
  freeBtn.className = 'pbtn';
  freeBtn.textContent = 'استراحة بطريقتي ✓';
  freeBtn.addEventListener('click', () => {
    playChime('switch');
    renderPopup(
      {
        kind: 'reward',
        reward: { title: 'استراحة قصيرة', sub: 'خد نفس وارجع بنشاط', icon: 'gift', color: 'purple' },
        streak,
      },
      false
    );
  });

  btnsEl.appendChild(backBtn);
  btnsEl.appendChild(freeBtn);
}

function setPrayerScene(themeKeyOrNull) {
  if (!themeKeyOrNull) {
    ahwagiSceneEl.classList.remove('is-prayer-scene');
    if (bodyEl) bodyEl.classList.remove('is-prayer-scene');
    if (prayerSceneHost) {
      prayerSceneHost.style.display = 'none';
      prayerSceneHost.innerHTML = '';
    }
    return;
  }
  ahwagiSceneEl.classList.add('is-prayer-scene');
  if (bodyEl) bodyEl.classList.add('is-prayer-scene');
  if (prayerSceneHost) {
    prayerSceneHost.style.display = 'block';
    if (window.mountPrayerScene) {
      window.mountPrayerScene(prayerSceneHost, themeKeyOrNull);
    }
  }
}

async function renderPopup(data, withSound = true) {
  if (!data) return;
  popupStage = 'normal';
  openChestAction = null;
  btnsEl.innerHTML = '';
  clearDynamicBoxes();
  setPrayerScene(null);
  ahwagiSceneEl.style.display = 'flex';
  canvasEl.style.display = 'block';
  motiveEl.style.display = 'inline-block';
  setBubble('');
  renderStreakBadge(0);

  // 0. تذكير من مذكرة الرحلة
  if (data.kind === 'note-reminder') {
    const note = data.note || {};
    titleBarEl.className = 'ahwa-sign-header';
    titleEl.textContent = '🔔 تذكير من مذكرة الرحلة';
    startPopupCharAnim('play');
    setBubble('ميعاد التذكير وصل! 🔔');
    msgEl.textContent = note.title || 'ملاحظة سريعة';

    let remLabel = 'ميعاد التذكير دلوقتي';
    if (note.reminderAt) {
      const dt = new Date(note.reminderAt);
      const hh = dt.getHours();
      const mm = String(dt.getMinutes()).padStart(2, '0');
      const h12 = hh % 12 || 12;
      const suffix = hh >= 12 ? 'م' : 'ص';
      remLabel = `⏰ ميعاد التذكير · ${h12}:${mm} ${suffix}`;
    }
    subEl.textContent = remLabel;

    const noteBodyText = String(note.body || '').trim();
    if (noteBodyText) {
      const noteCard = document.createElement('div');
      noteCard.id = 'noteReminderBox';
      const safeColor = ['butter', 'mint', 'peach', 'lavender'].includes(note.color)
        ? note.color
        : 'butter';
      noteCard.className = `pop-note-card note-color-${safeColor}`;
      noteCard.textContent = noteBodyText;
      bodyEl.insertBefore(noteCard, motiveEl);
    }

    motiveEl.textContent = 'خلي بالك منها وخلصها على طول ✨';

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'pbtn green';
    okBtn.textContent = 'تمام ✓';
    okBtn.addEventListener('click', () => {
      if (note.id) window.timerAPI.ackNoteReminder(note.id);
      else window.timerAPI.closePopup();
    });

    const sn10Btn = document.createElement('button');
    sn10Btn.type = 'button';
    sn10Btn.className = 'pbtn alt';
    sn10Btn.textContent = '⏰ أجّل 10 د';
    sn10Btn.addEventListener('click', () => {
      if (note.id) window.timerAPI.snoozeNoteReminder(note.id, 10);
      else window.timerAPI.closePopup();
    });

    const sn30Btn = document.createElement('button');
    sn30Btn.type = 'button';
    sn30Btn.className = 'pbtn alt';
    sn30Btn.textContent = '⏰ أجّل 30 د';
    sn30Btn.addEventListener('click', () => {
      if (note.id) window.timerAPI.snoozeNoteReminder(note.id, 30);
      else window.timerAPI.closePopup();
    });

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'pbtn alt';
    openBtn.textContent = '📌 مذكرة الرحلة';
    openBtn.addEventListener('click', () => {
      window.timerAPI.openNotes(note.id ? { editId: note.id } : null);
      window.timerAPI.closePopup();
    });

    btnsEl.appendChild(okBtn);
    btnsEl.appendChild(sn10Btn);
    btnsEl.appendChild(sn30Btn);
    btnsEl.appendChild(openBtn);

    if (withSound) playChime('reminder');
    return;
  }

  // 1. قوم فُكّ رجليك!
  if (data.kind === 'stand') {
    titleBarEl.className = 'ahwa-sign-header';
    titleEl.textContent = 'قوم حرّك جسمك شوية!';
    startPopupCharAnim('stretch');
    setBubble('اتمطّع دقيقتين وريّح ضهرك!');
    msgEl.textContent = 'قاعد بقالك نص ساعة، قوم حرّك ضهرك ورجليك';
    subEl.textContent = 'اتمشّى شوية وبُص بعيد عن الشاشة';
    motiveEl.textContent = 'عينيك وضهرك هيشكروك';

    let totalSec = 120;
    let remainingSec = 120;
    let isPaused = false;
    let isDone = false;
    const RING_R = 26;
    const RING_C = 2 * Math.PI * RING_R;

    const formatMMSS = (sec) => {
      const s = Math.max(0, Math.floor(sec));
      const mm = String(Math.floor(s / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      return `${mm}:${ss}`;
    };

    const getCue = (sec) => {
      if (sec <= 0) return '✅ خلصت الدقيقتين — جسمك وعينيك اتنشّطوا!';
      if (sec > 90) return '🙆 افرد ضهرك وكتافك وقُم من الكرسي';
      if (sec > 60) return '👀 بُص على حاجة بعيدة 20 ثانية لراحة عينيك';
      if (sec > 30) return '💧 اشرب كوباية مية واتمشّى خطوتين';
      return '✨ نَفَس عميق.. قربت تخلّص الدقيقتين';
    };

    const box = document.createElement('div');
    box.id = 'standTimerBox';
    box.className = 'stand-timer-box';

    box.innerHTML = `
      <div class="stand-ring-wrap">
        <svg class="stand-ring-svg" viewBox="0 0 66 66" aria-hidden="true">
          <circle class="stand-ring-bg" cx="33" cy="33" r="${RING_R}"></circle>
          <circle class="stand-ring-fg" id="standRingFg" cx="33" cy="33" r="${RING_R}" stroke-dasharray="${RING_C.toFixed(2)}" stroke-dashoffset="0"></circle>
        </svg>
        <span class="stand-ring-clock mono" id="standTimerClock">02:00</span>
      </div>
      <div class="stand-timer-info">
        <div class="stand-timer-cue" id="standTimerCue">${getCue(remainingSec)}</div>
        <div class="stand-timer-track"><i class="stand-timer-fill" id="standTimerFill"></i></div>
        <div class="stand-timer-controls">
          <button type="button" class="stand-ctrl-btn" id="standPauseBtn" data-tip="إيقاف مؤقت أو استكمال" data-tip-en="Pause / Resume">⏸ إيقاف</button>
          <button type="button" class="stand-ctrl-btn" id="standResetBtn" data-tip="إعادة العدّ لدقيقتين" data-tip-en="Reset to 02:00">↺ إعادة</button>
          <button type="button" class="stand-ctrl-btn" id="standPlusBtn" data-tip="زيادة دقيقة" data-tip-en="Add 1 minute"><span dir="ltr" style="unicode-bidi:isolate;">+1</span> د</button>
        </div>
      </div>
    `;
    bodyEl.insertBefore(box, motiveEl);

    const ringFg = box.querySelector('#standRingFg');
    const clockText = box.querySelector('#standTimerClock');
    const cueEl = box.querySelector('#standTimerCue');
    const fillEl = box.querySelector('#standTimerFill');
    const pauseToggleBtn = box.querySelector('#standPauseBtn');
    const resetStandBtn = box.querySelector('#standResetBtn');
    const plusBtn = box.querySelector('#standPlusBtn');

    const updateStandUI = () => {
      clockText.textContent = formatMMSS(remainingSec);
      const frac = Math.max(0, Math.min(1, remainingSec / Math.max(1, totalSec)));
      ringFg.style.strokeDashoffset = (RING_C * (1 - frac)).toFixed(2);
      fillEl.style.width = `${Math.round((1 - frac) * 100)}%`;
      cueEl.textContent = getCue(remainingSec);
      box.classList.toggle('is-paused', isPaused && !isDone);
      box.classList.toggle('is-done', isDone);
      pauseToggleBtn.textContent = isPaused ? '▶ استكمال' : '⏸ إيقاف';
      pauseToggleBtn.disabled = isDone;
    };

    const startTick = () => {
      stopStandCountdown();
      standCountdownTimer = setInterval(() => {
        if (isPaused || isDone) return;
        remainingSec = Math.max(0, remainingSec - 1);
        if (remainingSec === 0) {
          isDone = true;
          stopStandCountdown();
          updateStandUI();
          playChime('break-ended');
          spawnConfetti(22);
          startPopupCharAnim('cheer');
          setBubble('عاش! جسمك وعينيك اتنشّطوا 💪');
          motiveEl.textContent = 'جاهز ترجع لتركيزك بنشاط ✨';
          return;
        }
        updateStandUI();
      }, 1000);
    };

    pauseToggleBtn.addEventListener('click', () => {
      if (isDone) return;
      isPaused = !isPaused;
      updateStandUI();
    });

    resetStandBtn.addEventListener('click', () => {
      totalSec = 120;
      remainingSec = 120;
      isPaused = false;
      isDone = false;
      motiveEl.textContent = 'عينيك وضهرك هيشكروك';
      setBubble('اتمطّع دقيقتين وريّح ضهرك!');
      startPopupCharAnim('stretch');
      updateStandUI();
      startTick();
    });

    plusBtn.addEventListener('click', () => {
      const maxSec = 300;
      remainingSec = Math.min(maxSec, remainingSec + 60);
      totalSec = Math.max(totalSec, remainingSec);
      if (isDone && remainingSec > 0) {
        isDone = false;
        isPaused = false;
        startTick();
      }
      updateStandUI();
    });

    updateStandUI();
    startTick();

    const LOCK_TOTAL = 20;
    standLockSec = LOCK_TOTAL;
    if (closeXBtn) closeXBtn.classList.add('is-lock-guarded');

    const okBtn = document.createElement('button');
    okBtn.id = 'standOkBtn';
    okBtn.type = 'button';
    okBtn.className = 'pbtn stand-ok-btn is-locked';
    okBtn.disabled = true;

    const okFill = document.createElement('span');
    okFill.className = 'stand-ok-fill';
    okFill.style.width = '0%';

    const okLabel = document.createElement('span');
    okLabel.className = 'stand-ok-label';
    okLabel.textContent = `⏳ استنى ${standLockSec} ث لراحة عينيك`;

    okBtn.appendChild(okFill);
    okBtn.appendChild(okLabel);
    okBtn.addEventListener('click', () => {
      if (standLockSec > 0) {
        nudgeStandSnooze();
        return;
      }
      stopStandCountdown();
      stopStandLock();
      window.timerAPI.closePopup();
    });

    const snoozeBtn = document.createElement('button');
    snoozeBtn.id = 'standSnoozeBtn';
    snoozeBtn.type = 'button';
    snoozeBtn.className = 'pbtn alt';
    snoozeBtn.setAttribute('data-tip', 'تأجيل التذكير 5 دقايق');
    snoozeBtn.setAttribute('data-tip-en', 'Snooze reminder for 5 min');
    snoozeBtn.innerHTML = 'مشغول دلوقتي (<span dir="ltr" style="unicode-bidi:isolate;">+5</span> د)';
    snoozeBtn.addEventListener('click', () => {
      stopStandCountdown();
      stopStandLock();
      if (window.timerAPI.snoozeStand) window.timerAPI.snoozeStand(5);
      else window.timerAPI.closePopup();
    });

    standLockTimer = setInterval(() => {
      standLockSec = Math.max(0, standLockSec - 1);
      const pct = Math.round(((LOCK_TOTAL - standLockSec) / LOCK_TOTAL) * 100);
      okFill.style.width = `${pct}%`;
      if (standLockSec <= 0) {
        stopStandLock();
        okBtn.disabled = false;
        okBtn.classList.remove('is-locked');
        okFill.style.width = '100%';
        okLabel.textContent = 'تمام، اتحركت ✓';
        return;
      }
      okLabel.textContent = `⏳ استنى ${standLockSec} ث لراحة عينيك`;
    }, 1000);

    btnsEl.appendChild(okBtn);
    btnsEl.appendChild(snoozeBtn);

    if (withSound) playChime('stand');
    return;
  }

  // 1ب. انتهاء وقت الواحة / الاستراحة
  if (data.kind === 'break-ended') {
    titleBarEl.className = 'ahwa-sign-header is-green';
    titleEl.textContent = '⏰ وقت الواحة خلص!';
    startPopupCharAnim('stretch');
    setBubble('استعدّيت؟ يلا نكمّل الرحلة! 🧭');
    msgEl.textContent = 'انتهت الاستراحة — جاهز نكمّل الرحلة؟';
    subEl.textContent = 'استعدت نشاطك؟ يلا نرجع نكمّل خطواتنا وربنا يبارك في وقتك';
    motiveEl.textContent = 'الاستمرارية تصنع الفرق';

    const backToWorkBtn = document.createElement('button');
    backToWorkBtn.className = 'pbtn';
    backToWorkBtn.textContent = '🧭 يلا نكمل الرحلة';
    backToWorkBtn.addEventListener('click', () => window.timerAPI.closePopup());

    const extraBtn = document.createElement('button');
    extraBtn.className = 'pbtn gold';
    extraBtn.textContent = '+5 دقايق زيادة';
    extraBtn.addEventListener('click', () => {
      window.timerAPI.startBreak({ title: 'استراحة إضافية', icon: 'tea', mins: 5 });
    });

    btnsEl.appendChild(backToWorkBtn);
    btnsEl.appendChild(extraBtn);

    if (withSound) playChime('break-ended');
    return;
  }

  // 2. تنبيه موعد الصلاة (العنوان بالعامية، الدعاء بالفصحى)
  if (data.kind === 'prayer-adhan') {
    const prayer = data.prayer || { key: 'dhuhr', nameAr: 'الصلاة', timeText: '', dateKey: '' };
    const duaText = data.dua || 'اللهم أعنّي على ذكرك وشكرك وحسن عبادتك 🤍';

    titleBarEl.className = 'ahwa-sign-header is-green';
    titleEl.textContent = `أذان ${prayer.nameAr} دلوقتي 🕌`;
    setPrayerScene(prayer.key || 'dhuhr');
    startPopupCharAnim('prayer');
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
      motiveEl.textContent = 'اتسجّلت في سجل صلواتك النهاردة ✓';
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
    setPrayerScene(prayer.key || 'asr');
    startPopupCharAnim('prayer');
    msgEl.textContent = `صلّيت ${prayer.nameAr} ولا لسه؟`;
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
      motiveEl.textContent = 'اتسجّلت في سجل صلواتك النهاردة ✓';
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
    setPrayerScene(period === 'evening' ? 'evening' : 'morning');
    startPopupCharAnim('prayer');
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

    const readBtn = document.createElement('button');
    readBtn.className = 'pbtn gold';
    readBtn.textContent = '📖 افتح الأذكار للقراءة';
    readBtn.addEventListener('click', () => {
      window.timerAPI.openDashboard({ tab: 'adhkar', period });
      window.timerAPI.closePopup();
    });

    const laterBtn = document.createElement('button');
    laterBtn.className = 'pbtn alt';
    laterBtn.textContent = 'بعد شوية';
    laterBtn.addEventListener('click', () => window.timerAPI.closePopup());

    btnsEl.appendChild(readBtn);
    btnsEl.appendChild(doneBtn);
    btnsEl.appendChild(laterBtn);

    if (withSound) playChime('prayer');
    return;
  }

  // 4. وقت المهمة خلص
  if (data.kind === 'task-timeout') {
    const task = data.task || { id: '__demo__', name: 'المهمة', reward: null };
    titleBarEl.className = 'ahwa-sign-header';
    titleEl.textContent = 'وقت المهمة خلص!';
    startPopupCharAnim('idle');
    setBubble('خلّصتها ولا نزوّد شوية؟');
    msgEl.textContent = task.name;
    subEl.textContent = task.reward
      ? `استراحتك مستنياك: ${task.reward.title}`
      : 'المدة المحددة خلصت — علّم لو خلّصتها أو زوّد دقايق';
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

  // 5. تذكرة الواحة (اختيار استراحة من 3 تذاكر)
  if (data.kind === 'reward-choice') {
    popupStage = 'chest';
    titleBarEl.className = 'ahwa-sign-header';
    titleEl.textContent = '🏝️ وصلت للواحة! وقت الاستراحة';
    const shout =
      data.source === 'task' && data.taskName
        ? `ختمت محطة «${data.taskName}» — تستاهل استراحة حلوة 👏`
        : data.source === 'eod'
          ? 'ما شاء الله ختمت كل محطات يومك! تستاهل استراحة كبيرة 🎉'
          : 'عاش! عدّت ساعة تركيز كاملة — اختار تذكرة استراحتك 🏝️';

    startPopupCharAnim('ahwagi-enter');
    setBubble(shout);
    renderStreakBadge(data.streak);

    const rewardsList = await window.timerAPI.getRewardsList();
    const safeList =
      Array.isArray(rewardsList) && rewardsList.length > 0
        ? rewardsList
        : [{ title: 'مشروب دافي', sub: '15 دقيقة على رواقة', icon: 'tea', color: 'green' }];

    renderOrderSlipsStage(safeList, data.streak);
    motiveEl.style.display = 'inline-block';
    motiveEl.textContent = pickRandomMotive();
    openChestAction = () => renderOrderSlipsStage(safeList, data.streak);

    if (withSound) playChime('reward');
    return;
  }

  // 6. إنجاز نهاية اليوم
  if (data.kind === 'eod') {
    const taskReward = data.reward || null;
    titleBarEl.className = 'ahwa-sign-header';
    titleEl.textContent = '🏆 ما شاء الله — ختمت محطات اليوم!';
    startPopupCharAnim('cheer');
    setBubble('يوم جميل ومليان إنجاز 🎉');
    msgEl.textContent = 'ختمت كل محطاتك النهاردة!';
    subEl.textContent = taskReward
      ? `استراحة اليوم: ${taskReward.title}${taskReward.sub ? ' — ' + taskReward.sub : ''}`
      : 'الحمد لله على التوفيق والإنجاز — اختار الاستراحة اللي تريّحك';
    motiveEl.textContent = 'الحمد لله الذي بنعمته تتم الصالحات';
    renderStreakBadge(data.streak);

    const okBtn = document.createElement('button');
    okBtn.className = 'pbtn';
    okBtn.textContent = 'الحمد لله';
    okBtn.addEventListener('click', () => window.timerAPI.closePopup());

    const pickBtn = document.createElement('button');
    pickBtn.className = 'pbtn gold';
    pickBtn.textContent = 'اختار استراحة اليوم 🏝️';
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
    title: 'استراحة قصيرة',
    sub: 'استراحة مستحقة ✨',
    icon: 'tea',
    color: 'green',
  };

  titleBarEl.className = 'ahwa-sign-header';
  titleEl.textContent = '🏝️ تذكرة الواحة جاهزة!';
  startPopupCharAnim('cheer');
  setBubble(`«${reward.title}» استمتع باستراحتك 🙌`);
  const heroBox = document.createElement('div');
  heroBox.id = 'rewardHeroBox';
  heroBox.className = 'reward-art-host reward-art-hero';
  if (window.mountRewardArt) {
    window.mountRewardArt(heroBox, reward.icon || 'gift', { size: 'hero', animate: true });
  }
  bodyEl.insertBefore(heroBox, msgEl);
  msgEl.textContent = reward.title;
  subEl.textContent = reward.sub || 'البوصلة مستنّياك لحد ما ترجع بنشاط ✨';
  motiveEl.textContent = pickRandomMotive();
  renderStreakBadge(data.streak);

  let defaultMins = 15;
  try {
    const cfg = await window.timerAPI.getConfig();
    if (cfg && Number.isFinite(Number(cfg.breakMinutes)) && Number(cfg.breakMinutes) > 0) {
      defaultMins = Math.max(1, Math.min(120, Math.round(Number(cfg.breakMinutes))));
    }
  } catch (_err) {}
  let selectedBreakMins = defaultMins;

  const breakDurBox = document.createElement('div');
  breakDurBox.id = 'breakDurBox';
  breakDurBox.className = 'break-dur-box';

  const breakLabel = document.createElement('span');
  breakLabel.className = 'break-dur-label';
  breakLabel.textContent = '⏱ مدة الاستراحة:';

  const chipsWrap = document.createElement('div');
  chipsWrap.className = 'break-dur-chips';

  const customInput = document.createElement('input');
  customInput.type = 'number';
  customInput.min = '1';
  customInput.max = '120';
  customInput.className = 'px-input break-custom-input';
  customInput.value = String(selectedBreakMins);
  customInput.title = 'تحديد مدة مخصصة بالدقائق';

  const startBreakBtn = document.createElement('button');
  startBreakBtn.className = 'pbtn';
  startBreakBtn.textContent = `▶ ابدأ الاستراحة (${selectedBreakMins} د)`;

  const presetValues = [...new Set([5, 10, 15, 20, 30, defaultMins])].sort((a, b) => a - b);
  function syncBreakMins(next) {
    selectedBreakMins = Math.max(1, Math.min(120, Math.round(Number(next) || defaultMins)));
    customInput.value = String(selectedBreakMins);
    startBreakBtn.textContent = `▶ ابدأ الاستراحة (${selectedBreakMins} د)`;
    chipsWrap.querySelectorAll('.break-dur-chip').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.mins) === selectedBreakMins);
    });
  }

  presetValues.forEach((m) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `break-dur-chip${m === selectedBreakMins ? ' active' : ''}`;
    chip.dataset.mins = String(m);
    chip.textContent = `${m} د`;
    chip.addEventListener('click', () => syncBreakMins(m));
    chipsWrap.appendChild(chip);
  });

  customInput.addEventListener('input', () => {
    const v = parseInt(customInput.value, 10);
    if (Number.isFinite(v) && v >= 1 && v <= 120) {
      selectedBreakMins = v;
      startBreakBtn.textContent = `▶ ابدأ الاستراحة (${selectedBreakMins} د)`;
      chipsWrap.querySelectorAll('.break-dur-chip').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.mins) === selectedBreakMins);
      });
    }
  });

  chipsWrap.appendChild(customInput);
  breakDurBox.appendChild(breakLabel);
  breakDurBox.appendChild(chipsWrap);
  bodyEl.insertBefore(breakDurBox, motiveEl);

  startBreakBtn.addEventListener('click', () => {
    window.timerAPI.startBreak({
      title: reward.title,
      icon: reward.icon || 'tea',
      mins: selectedBreakMins,
    });
  });

  const okBtn = document.createElement('button');
  okBtn.className = 'pbtn alt';
  okBtn.textContent = 'تخطّي الآن';
  okBtn.addEventListener('click', () => window.timerAPI.closePopup());

  const backBtn = document.createElement('button');
  backBtn.className = 'pbtn alt';
  backBtn.textContent = 'أختار تذكرة تانية';
  backBtn.addEventListener('click', () => {
    playChime('switch');
    renderPopup({ kind: 'reward-choice', source: 'hourly', streak: data.streak }, false);
  });

  btnsEl.appendChild(startBreakBtn);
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

closeXBtn.addEventListener('click', () => {
  if (standLockSec > 0) {
    nudgeStandSnooze();
    return;
  }
  window.timerAPI.closePopup();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (standLockSec > 0) {
      nudgeStandSnooze();
      return;
    }
    window.timerAPI.closePopup();
    return;
  }
  if (popupStage === 'chest' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    if (typeof openChestAction === 'function') openChestAction();
    return;
  }
  if (event.key === 'Enter' && !(event.target && event.target.closest('button, a, input, select, textarea'))) {
    if (standLockSec > 0) {
      nudgeStandSnooze();
      return;
    }
    window.timerAPI.closePopup();
  }
});

window.addEventListener('beforeunload', () => {
  stopPopupCharAnim();
  stopStandCountdown();
  stopStandLock();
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
