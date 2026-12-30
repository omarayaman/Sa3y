/**
 * src/salawat.js
 * -----------------------------------------------------------------------------
 * كود بطاقة عداد الصلاة على النبي ﷺ (من 0 لـ 10) اللي بتطلع من جنب الشاشة.
 */

const textEl = document.getElementById('salawatText');
const barsEl = document.getElementById('salawatBars');
const countBtn = document.getElementById('salawatCountBtn');
const counterEl = document.getElementById('salawatCounter');
const closeBtn = document.getElementById('closeSalawatBtn');

const TARGET = 10;
let count = 0;
let finished = false;
let audioCtx = null;

function playTick(isDone = false) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const notes = isDone ? [523, 659, 784, 1046] : [620 + count * 28];
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const start = audioCtx.currentTime + idx * 0.08;

      osc.type = isDone ? 'triangle' : 'sine';
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(isDone ? 0.06 : 0.04, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.09);

      osc.connect(gain).connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.1);
    });
  } catch (_err) {}
}

function renderBars() {
  barsEl.innerHTML = '';
  for (let i = 0; i < TARGET; i++) {
    const cell = document.createElement('span');
    cell.className = `salawat-cell${i < count ? ' filled' : ''}`;
    barsEl.appendChild(cell);
  }
}

function incrementCount() {
  if (finished) return;
  count += 1;
  counterEl.textContent = `${count} / ${TARGET}`;
  renderBars();
  countBtn.classList.remove('tap-pop');
  void countBtn.offsetWidth;
  countBtn.classList.add('tap-pop');

  if (count >= TARGET) {
    finished = true;
    textEl.textContent = 'تقبّل الله 🤍 — جزاك الله خيراً';
    countBtn.classList.add('done');
    playTick(true);
    window.timerAPI.completeSalawat(TARGET);
    setTimeout(() => window.timerAPI.closeSalawat(), 1450);
  } else {
    playTick(false);
  }
}

countBtn.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  e.preventDefault();
  incrementCount();
});
countBtn.addEventListener('click', (e) => {
  if (e.detail === 0) {
    incrementCount();
  }
});
closeBtn.addEventListener('click', () => window.timerAPI.closeSalawat());

document.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    if (document.activeElement === closeBtn) return;
    e.preventDefault();
    incrementCount();
  } else if (e.key === 'Escape') {
    window.timerAPI.closeSalawat();
  }
});

renderBars();
playTick(false);
