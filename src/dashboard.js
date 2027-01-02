/**
 * src/dashboard.js
 * -----------------------------------------------------------------------------
 * الداشبورد الموحد:
 * - هدف الأسبوع (حفظ تلقائي) + شارة السلسلة 🔥
 * - 4 كروت KPI بأشرطة تقدّم ومقارنة بالأسبوع اللي فات
 * - أعمدة الأيام المزدوجة (الشغل أزرق + الصلاة والورد أخضر)
 * - محرر اليوم المختار مباشرة + جدول Heatmap للصلوات والأوراد
 */

const minDashBtn = document.getElementById('minDashBtn');
const closeDashBtn = document.getElementById('closeDashBtn');
const dashThemeBtn = document.getElementById('dashThemeBtn');
const dashStreakBadge = document.getElementById('dashStreakBadge');
const prevWeekBtn = document.getElementById('prevWeekBtn');
const nextWeekBtn = document.getElementById('nextWeekBtn');
const weekLabelEl = document.getElementById('weekLabel');

const tabOverviewBtn = document.getElementById('tabOverviewBtn');
const tabJourneyBtn = document.getElementById('tabJourneyBtn');
const tabMatrixBtn = document.getElementById('tabMatrixBtn');
const tabAdhkarBtn = document.getElementById('tabAdhkarBtn');
const tabOverviewPane = document.getElementById('tabOverviewPane');
const tabJourneyPane = document.getElementById('tabJourneyPane');
const tabMatrixPane = document.getElementById('tabMatrixPane');
const tabAdhkarPane = document.getElementById('tabAdhkarPane');

const journeyHeroSubEl = document.getElementById('journeyHeroSub');
const journeyCoinsChipEl = document.getElementById('journeyCoinsChip');
const journeyKmChipEl = document.getElementById('journeyKmChip');
const journeyFreezeChipEl = document.getElementById('journeyFreezeChip');
const journeyMapSvgEl = document.getElementById('journeyMapSvg');
const journeyNextLegLabelEl = document.getElementById('journeyNextLegLabel');
const journeyNextLegFillEl = document.getElementById('journeyNextLegFill');
const journeyNextLegPctEl = document.getElementById('journeyNextLegPct');
const passportBuddyHostEl = document.getElementById('passportBuddyHost');
const passportHolderNameEl = document.getElementById('passportHolderName');
const passportRankLineEl = document.getElementById('passportRankLine');
const passportTitleRowEl = document.getElementById('passportTitleRow');
const passportTitleBadgeEl = document.getElementById('passportTitleBadge');
const ppNextStationEl = document.getElementById('ppNextStation');
const ppStatKmEl = document.getElementById('ppStatKm');
const ppStatStampsEl = document.getElementById('ppStatStamps');
const ppStatStreakEl = document.getElementById('ppStatStreak');
const ppStatTasksEl = document.getElementById('ppStatTasks');
const rareStampsCountEl = document.getElementById('rareStampsCount');
const stationStampsGridEl = document.getElementById('stationStampsGrid');
const rareStampsGridEl = document.getElementById('rareStampsGrid');
const journeyShopGridEl = document.getElementById('journeyShopGrid');
const journeyToastEl = document.getElementById('journeyToast');
const exportPassportBtn = document.getElementById('exportPassportBtn');

let currentJourney = null;
let journeyToastTimer = null;
if (passportBuddyHostEl && window.mountAhwagi3D) {
  window.mountAhwagi3D(passportBuddyHostEl, { mode: 'full', state: 'serve' });
}

const adhkarCatBarEl = document.getElementById('adhkarCatBar');
const adhkarCatTitleEl = document.getElementById('adhkarCatTitle');
const adhkarCatSubEl = document.getElementById('adhkarCatSub');
const adhkarProgressTextEl = document.getElementById('adhkarProgressText');
const adhkarProgressFillEl = document.getElementById('adhkarProgressFill');
const adhkarResetBtn = document.getElementById('adhkarResetBtn');
const adhkarMarkDoneBtn = document.getElementById('adhkarMarkDoneBtn');
const adhkarDuaBannerEl = document.getElementById('adhkarDuaBanner');
const adhkarListEl = document.getElementById('adhkarList');

const goalChkBtn = document.getElementById('goalChkBtn');
const dashGoalInput = document.getElementById('dashGoalInput');
const goalStatusPill = document.getElementById('goalStatusPill');
const dashTrophy = document.getElementById('dashTrophy');
const dashCheerTitle = document.getElementById('dashCheerTitle');
const dashCheerText = document.getElementById('dashCheerText');

const kpiTeaCupsEl = document.getElementById('kpiTeaCups');
const kpiWorkEl = document.getElementById('kpiWork');
const kpiPrayEl = document.getElementById('kpiPray');
const kpiSalawatEl = document.getElementById('kpiSalawat');
const kpiTimeEl = document.getElementById('kpiTime');
const kpiDiffEl = document.getElementById('kpiDiff');

const weekBarsEl = document.getElementById('weekBars');
const dayTitleEl = document.getElementById('dayTitle');
const dayTagEl = document.getElementById('dayTag');
const dayMetaEl = document.getElementById('dayMeta');
const dashDuaToast = document.getElementById('dashDuaToast');

const dayPrayersEl = document.getElementById('dayPrayers');
const dayRelsEl = document.getElementById('dayRels');
const dashRelInput = document.getElementById('dashRelInput');
const dashAddRelBtn = document.getElementById('dashAddRelBtn');

const dayWorkCountEl = document.getElementById('dayWorkCount');
const dashTaskInput = document.getElementById('dashTaskInput');
const dashAddTaskBtn = document.getElementById('dashAddTaskBtn');
const dayTasksEl = document.getElementById('dayTasks');

const matrixScoreEl = document.getElementById('matrixScore');
const matrixTableEl = document.getElementById('matrixTable');
const matrixInsightEl = document.getElementById('matrixInsight');

const PRAYER_LABELS = [
  { key: 'fajr', nameAr: 'الفجر' },
  { key: 'dhuhr', nameAr: 'الظهر' },
  { key: 'asr', nameAr: 'العصر' },
  { key: 'maghrib', nameAr: 'المغرب' },
  { key: 'isha', nameAr: 'العشاء' },
];

let dashCheerMode = 'serve';
window.mountAhwagi3D(dashTrophy, { mode: 'full', state: 'serve' });

let weekOffset = 0;
let currentSummary = null;
let selectedDateKey = null;
let duaTimer = null;
let goalDebounceTimer = null;
let lastSavedGoalText = '';
let isInlineRenaming = false;
let pendingReloadAfterRename = false;

let adhkarLibrary = null;
let activeAdhkarCat = new Date().getHours() >= 14 ? 'evening' : 'morning';
const adhkarCounts = {};
const adhkarAutoMarked = new Set();

function updateThemeButton(info) {
  const isNight = info && info.resolvedTheme === 'dark';
  dashThemeBtn.textContent = isNight ? '☀️' : '🌙';
}

window.addEventListener('app-theme-change', (e) => updateThemeButton(e.detail));
if (window.__appThemeState) updateThemeButton(window.__appThemeState);

function switchDashTab(tab, opts = null) {
  const nextTab =
    tab === 'journey'
      ? 'journey'
      : tab === 'matrix'
        ? 'matrix'
        : tab === 'adhkar'
          ? 'adhkar'
          : 'overview';
  tabOverviewBtn.classList.toggle('active', nextTab === 'overview');
  if (tabJourneyBtn) tabJourneyBtn.classList.toggle('active', nextTab === 'journey');
  tabMatrixBtn.classList.toggle('active', nextTab === 'matrix');
  if (tabAdhkarBtn) tabAdhkarBtn.classList.toggle('active', nextTab === 'adhkar');
  tabOverviewPane.style.display = nextTab === 'overview' ? 'flex' : 'none';
  if (tabJourneyPane) tabJourneyPane.style.display = nextTab === 'journey' ? 'flex' : 'none';
  tabMatrixPane.style.display = nextTab === 'matrix' ? 'flex' : 'none';
  if (tabAdhkarPane) tabAdhkarPane.style.display = nextTab === 'adhkar' ? 'flex' : 'none';

  if (nextTab === 'adhkar') {
    if (opts && opts.period && ['morning', 'evening', 'sleep', 'after-prayer'].includes(opts.period)) {
      activeAdhkarCat = opts.period;
    }
    ensureAdhkarLoaded();
  } else if (nextTab === 'journey') {
    loadJourney();
  }
}

function showJourneyToast(text) {
  if (!journeyToastEl) return;
  journeyToastEl.textContent = text;
  if (journeyToastTimer) clearTimeout(journeyToastTimer);
  journeyToastTimer = setTimeout(() => {
    if (journeyToastEl.textContent === text) journeyToastEl.textContent = '';
  }, 3200);
}

function buildSmoothBezierPath(points) {
  if (!Array.isArray(points) || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].px} ${points[0].py}`;
  let d = `M ${points[0].px} ${points[0].py}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cx = Math.round((prev.px + curr.px) / 2);
    d += ` C ${cx} ${prev.py}, ${cx} ${curr.py}, ${curr.px} ${curr.py}`;
  }
  return d;
}

function renderJourneyMapSvg(j) {
  if (!journeyMapSvgEl || !j || !Array.isArray(j.stations)) return;
  const ns = 'http://www.w3.org/2000/svg';
  journeyMapSvgEl.textContent = '';

  const isNight = document.documentElement.classList.contains('night');
  const inkStroke = isNight ? '#f3ead6' : '#241b12';
  const stations = j.stations;
  const pts = stations.map((s) => ({
    ...s,
    px: Math.round((s.x / 100) * 620 + 40),
    py: Math.round((s.y / 100) * 100 + 20),
  }));

  // Topographic contour lines matching mockup
  [
    'M-10 124 Q140 88 285 122 T575 112 T710 126',
    'M-10 142 Q180 112 355 140 T710 132',
    'M45 30 Q210 8 360 32 T660 22',
  ].forEach((dStr, i) => {
    const topo = document.createElementNS(ns, 'path');
    topo.setAttribute('d', dStr);
    topo.setAttribute('fill', 'none');
    topo.setAttribute('stroke', inkStroke);
    topo.setAttribute('stroke-opacity', i === 1 ? '0.06' : '0.08');
    topo.setAttribute('stroke-width', '1.5');
    journeyMapSvgEl.appendChild(topo);
  });

  // Smooth dashed route path (future)
  const basePath = document.createElementNS(ns, 'path');
  basePath.setAttribute('d', buildSmoothBezierPath(pts));
  basePath.setAttribute('fill', 'none');
  basePath.setAttribute('stroke', inkStroke);
  basePath.setAttribute('stroke-opacity', isNight ? '0.26' : '0.25');
  basePath.setAttribute('stroke-width', '3.5');
  basePath.setAttribute('stroke-dasharray', '7 7');
  basePath.setAttribute('stroke-linecap', 'round');
  journeyMapSvgEl.appendChild(basePath);

  // Completed glowing teal path
  const nextIdx = pts.findIndex((p) => !p.unlocked);
  const completedEndIdx = nextIdx === -1 ? pts.length - 1 : Math.max(0, nextIdx);
  const unlockedPts = pts.slice(0, completedEndIdx + 1).filter((p, i) => p.unlocked || i === 0);
  if (unlockedPts.length >= 2) {
    const donePath = document.createElementNS(ns, 'path');
    donePath.setAttribute('d', buildSmoothBezierPath(unlockedPts));
    donePath.setAttribute('fill', 'none');
    donePath.setAttribute('stroke', '#1f8a82');
    donePath.setAttribute('stroke-width', '4.5');
    donePath.setAttribute('stroke-linecap', 'round');
    journeyMapSvgEl.appendChild(donePath);
  }

  const beaconPt = nextIdx === -1 ? pts[pts.length - 1] : pts[nextIdx];

  pts.forEach((p) => {
    const isBeacon = beaconPt && p.id === beaconPt.id && !p.unlocked;
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('transform', `translate(${p.px},${p.py})`);

    if (isBeacon) {
      const pulse = document.createElementNS(ns, 'circle');
      pulse.setAttribute('r', '20');
      pulse.setAttribute('fill', '#f2c95f');
      pulse.setAttribute('class', 'station-pulse');
      g.appendChild(pulse);
    }

    const circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('r', p.unlocked || isBeacon ? '14' : '12');
    if (p.unlocked) {
      circle.setAttribute('fill', '#145c57');
      circle.setAttribute('stroke', '#f2c95f');
      circle.setAttribute('stroke-width', '2.4');
    } else if (isBeacon) {
      circle.setAttribute('fill', '#c8382e');
      circle.setAttribute('stroke', '#fff6e0');
      circle.setAttribute('stroke-width', '2.4');
    } else {
      circle.setAttribute('fill', isNight ? '#1b2c3d' : '#efe3c8');
      circle.setAttribute('stroke', inkStroke);
      circle.setAttribute('stroke-opacity', '0.35');
      circle.setAttribute('stroke-width', '2');
    }
    g.appendChild(circle);

    const icon = document.createElementNS(ns, 'text');
    icon.setAttribute('y', '4.5');
    icon.setAttribute('text-anchor', 'middle');
    icon.setAttribute('font-size', p.unlocked ? '12' : '11');
    icon.setAttribute('fill', p.unlocked || isBeacon ? '#fff' : inkStroke);
    icon.setAttribute('font-weight', '900');
    icon.textContent = p.unlocked ? '✓' : p.icon;
    g.appendChild(icon);

    const label = document.createElementNS(ns, 'text');
    const below = p.py < 82;
    label.setAttribute('y', below ? '30' : '-20');
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('font-size', '11');
    label.setAttribute('font-weight', '900');
    label.setAttribute('font-family', 'Cairo, Dubai, sans-serif');
    label.setAttribute('fill', isBeacon ? '#c8942c' : inkStroke);
    label.setAttribute('fill-opacity', p.unlocked || isBeacon ? '1' : '0.72');
    label.textContent = p.nameAr;
    g.appendChild(label);

    const tip = document.createElementNS(ns, 'title');
    tip.textContent = `${p.nameAr} (${p.km} كم) — ${p.note}${p.unlocked ? ' ✓' : ''}`;
    g.appendChild(tip);

    journeyMapSvgEl.appendChild(g);
  });
}

function renderJourneyView(j) {
  if (!j) return;
  currentJourney = j;

  if (journeyCoinsChipEl) journeyCoinsChipEl.textContent = `🪙 ${j.coins} عملة`;
  if (journeyKmChipEl) journeyKmChipEl.textContent = `المسافة: ${j.km} كم`;
  if (journeyFreezeChipEl) journeyFreezeChipEl.textContent = `🛡️ ${j.freezes}/${j.maxFreezes || 5} حماية`;

  const nextSt = j.stationInfo && j.stationInfo.nextStation;
  if (journeyNextLegLabelEl) {
    journeyNextLegLabelEl.textContent = nextSt
      ? `المحطة الجاية: ${nextSt.icon} ${nextSt.nameAr} (${nextSt.km} كم)`
      : '🏔️ وصلت قمة السَّعْي — ما شاء الله!';
  }
  const legPct = j.stationInfo ? Number(j.stationInfo.legPct) || 0 : 0;
  if (journeyNextLegFillEl) journeyNextLegFillEl.style.width = `${legPct}%`;
  if (journeyNextLegPctEl) journeyNextLegPctEl.textContent = `${legPct}%`;
  if (journeyHeroSubEl) {
    journeyHeroSubEl.textContent = `قطعت ${j.km} كم بتركيز ${j.totalFocusMinutes} دقيقة · ${nextSt ? 'فاضل ' + Math.max(0, nextSt.km - j.km) + ' كم للمحطة الجاية' : 'القمة في إيدك!'}`;
  }

  const themeState = window.__appThemeState || {};
  const buddyName = typeof themeState.buddyName === 'string' ? themeState.buddyName.trim() : '';
  if (passportHolderNameEl) passportHolderNameEl.textContent = buddyName || 'مسافر سَعْي';
  if (passportRankLineEl && j.rank && j.rank.current) {
    passportRankLineEl.textContent = `${j.rank.current.icon} ${j.rank.current.titleAr}`;
  }
  if (passportTitleBadgeEl) {
    if (j.equippedTitle) {
      passportTitleBadgeEl.textContent = `🌅 ${j.equippedTitle}`;
      if (passportTitleRowEl) passportTitleRowEl.style.display = 'block';
    } else {
      if (passportTitleRowEl) passportTitleRowEl.style.display = 'none';
    }
  }
  if (ppNextStationEl) {
    ppNextStationEl.textContent = nextSt ? `${nextSt.nameAr} ${nextSt.icon}` : 'قمة السَّعْي 🏔️';
  }
  if (ppStatKmEl) ppStatKmEl.textContent = String(j.km);
  if (ppStatStampsEl) ppStatStampsEl.textContent = `${j.stampsCount} / ${j.totalStamps} ختم`;
  if (ppStatStreakEl) ppStatStreakEl.textContent = String(j.streak || 0);
  if (ppStatTasksEl) ppStatTasksEl.textContent = String(j.totalTasksDone || 0);

  renderJourneyMapSvg(j);

  const rotations = [-6, 5, -3, 3, -2, 4, -4, 3];
  const stampTones = ['stamp-teal', 'stamp-rust', 'stamp-gold', 'stamp-navy'];

  if (stationStampsGridEl) {
    stationStampsGridEl.innerHTML = '';
    (j.stations || []).forEach((s, idx) => {
      const tone = stampTones[idx % stampTones.length];
      const isCircle = idx === 0 || idx === 3 || idx === 6;
      const card = document.createElement('div');
      card.className = `ink-stamp ${tone}${isCircle ? ' stamp-circle' : ''}${s.unlocked ? ' unlocked' : ''}`;
      card.style.setProperty('--stamp-rot', `${rotations[idx % rotations.length]}deg`);
      card.title = s.note;

      const ico = document.createElement('span');
      ico.className = 'stamp-ico';
      ico.textContent = s.unlocked ? s.icon : '🔒';
      const nm = document.createElement('span');
      nm.className = 'stamp-name';
      nm.textContent = s.nameAr;
      const meta = document.createElement('span');
      meta.className = 'stamp-meta mono';
      meta.textContent = s.unlocked ? '✓ مختوم' : `${s.km} كم`;

      card.appendChild(ico);
      card.appendChild(nm);
      card.appendChild(meta);
      stationStampsGridEl.appendChild(card);
    });
  }

  if (rareStampsGridEl) {
    rareStampsGridEl.innerHTML = '';
    const unlockedRare = (j.rareStamps || []).filter((s) => s.unlocked).length;
    if (rareStampsCountEl) rareStampsCountEl.textContent = `${unlockedRare}/${(j.rareStamps || []).length}`;
    (j.rareStamps || []).forEach((s, idx) => {
      const tone = idx % 2 === 0 ? 'stamp-gold' : 'stamp-rust';
      const card = document.createElement('div');
      card.className = `ink-stamp ${tone}${s.unlocked ? ' unlocked' : ''}`;
      card.style.setProperty('--stamp-rot', `${rotations[(idx + 1) % rotations.length]}deg`);
      card.title = s.desc;

      const ico = document.createElement('span');
      ico.className = 'stamp-ico';
      ico.textContent = s.icon;
      const nm = document.createElement('span');
      nm.className = 'stamp-name';
      nm.textContent = s.nameAr;
      const meta = document.createElement('span');
      meta.className = 'stamp-meta';
      meta.textContent = s.unlocked ? 'ذهبي ✓' : 'مقفل';

      card.appendChild(ico);
      card.appendChild(nm);
      card.appendChild(meta);
      rareStampsGridEl.appendChild(card);
    });
  }

  if (journeyShopGridEl) {
    journeyShopGridEl.innerHTML = '';
    (j.shop || []).forEach((item) => {
      const card = document.createElement('div');
      card.className = 'shop-item-card';

      const info = document.createElement('div');
      info.className = 'shop-item-info';

      const head = document.createElement('div');
      head.className = 'shop-item-head';
      const nm = document.createElement('span');
      nm.className = 'shop-item-name';
      nm.textContent = `${item.icon} ${item.nameAr}`;
      head.appendChild(nm);

      const desc = document.createElement('div');
      desc.className = 'shop-item-desc';
      desc.textContent = item.desc;

      info.appendChild(head);
      info.appendChild(desc);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shop-item-btn mono';

      if (item.kind === 'title' && item.owned) {
        const isEquipped = j.equippedTitle === item.titleText;
        btn.textContent = isEquipped ? 'مفعّل ✓' : 'تفعيل اللقب';
        if (isEquipped) btn.classList.add('is-equipped');
        btn.addEventListener('click', async () => {
          const res = await window.timerAPI.equipJourneyTitle(isEquipped ? '' : item.titleText);
          if (res && res.ok && res.journey) {
            renderJourneyView(res.journey);
            showJourneyToast(isEquipped ? 'تم إزالة اللقب' : `تم تفعيل لقب «${item.titleText}» ✨`);
          }
        });
      } else if (item.owned) {
        btn.textContent = 'مفتوحة ✓';
        btn.classList.add('is-owned');
        btn.disabled = true;
      } else if (item.maxed) {
        btn.textContent = 'الحد الأقصى 5/5';
        btn.disabled = true;
      } else {
        btn.textContent = `${item.cost} 🪙`;
        btn.disabled = !item.canAfford;
        btn.addEventListener('click', async () => {
          const res = await window.timerAPI.buyJourneyItem(item.id);
          if (res && res.ok && res.journey) {
            renderJourneyView(res.journey);
            showJourneyToast(`مبروك! تم فتح «${item.nameAr}» 🎉`);
          } else if (res && res.error) {
            showJourneyToast(res.error);
          }
        });
      }

      card.appendChild(info);
      card.appendChild(btn);
      journeyShopGridEl.appendChild(card);
    });
  }
}

async function loadJourney() {
  if (!window.timerAPI.getJourney) return;
  const j = await window.timerAPI.getJourney();
  if (j) renderJourneyView(j);
}

async function exportPassportCardPng() {
  if (!currentJourney || !window.timerAPI.savePassportPng) return;
  const j = currentJourney;
  const themeState = window.__appThemeState || {};
  const holderName = (typeof themeState.buddyName === 'string' && themeState.buddyName.trim()) || 'مسافر سَعْي';
  const rank = j.rank && j.rank.current ? `${j.rank.current.icon} ${j.rank.current.titleAr}` : '🌱 مسافر جديد';

  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 520;
  const ctx = canvas.getContext('2d');

  // Deep emerald background
  const grad = ctx.createLinearGradient(0, 0, 900, 520);
  grad.addColorStop(0, '#0f4441');
  grad.addColorStop(0.55, '#165e59');
  grad.addColorStop(1, '#0a2b29');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 520);

  // Gold double frame
  ctx.strokeStyle = '#e5b84b';
  ctx.lineWidth = 5;
  ctx.strokeRect(20, 20, 860, 480);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(32, 32, 836, 456);

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';

  ctx.fillStyle = '#f6d57a';
  ctx.font = 'bold 20px Cairo, Dubai, Segoe UI, sans-serif';
  ctx.fillText('✦ جواز سفر رحلة سَعْي ✦', 450, 78);

  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 42px Cairo, Dubai, Segoe UI, sans-serif';
  ctx.fillText(holderName, 450, 146);

  ctx.fillStyle = '#ffe596';
  ctx.font = 'bold 24px Cairo, Dubai, Segoe UI, sans-serif';
  ctx.fillText(j.equippedTitle ? `${rank}  •  🏅 ${j.equippedTitle}` : rank, 450, 188);

  // 4 stat boxes
  const stats = [
    { label: 'كم مقطوعة', val: `${j.km} كم` },
    { label: 'أختام الجواز', val: `${j.stampsCount}/${j.totalStamps}` },
    { label: 'سلسلة الأيام', val: `${j.streak || 0} يوم` },
    { label: 'مهام منجزة', val: String(j.totalTasksDone || 0) },
  ];
  stats.forEach((st, i) => {
    const bx = 665 - i * 205;
    const by = 235;
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(bx - 165, by, 185, 110);
    ctx.strokeStyle = 'rgba(229,184,75,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx - 165, by, 185, 110);

    ctx.fillStyle = '#ffe69a';
    ctx.font = 'bold 30px Consolas, Cairo, sans-serif';
    ctx.fillText(st.val, bx - 72, by + 50);

    ctx.fillStyle = '#dfeee9';
    ctx.font = 'bold 16px Cairo, Dubai, sans-serif';
    ctx.fillText(st.label, bx - 72, by + 84);
  });

  // Footer unlocked stamps line
  const unlockedNames = (j.stations || []).filter((s) => s.unlocked).map((s) => `${s.icon} ${s.nameAr}`).join('  •  ');
  ctx.fillStyle = '#f6d57a';
  ctx.font = 'bold 17px Cairo, Dubai, sans-serif';
  ctx.fillText(unlockedNames || 'بداية الرحلة — أول محطة في انتظارك!', 450, 412);

  ctx.fillStyle = 'rgba(253,246,227,0.75)';
  ctx.font = '600 14px Cairo, Dubai, sans-serif';
  ctx.fillText('سَعْي · رفيقك للتركيز والعبادة والإنجاز اليومي', 450, 456);

  const dataUrl = canvas.toDataURL('image/png');
  const res = await window.timerAPI.savePassportPng(dataUrl);
  if (res && res.ok) {
    showJourneyToast('تم حفظ بطاقة جواز السفر بنجاح! 📸');
  } else if (res && !res.canceled && res.error) {
    showJourneyToast(res.error);
  }
}

function getCatCounts(catKey) {
  if (!adhkarCounts[catKey]) adhkarCounts[catKey] = {};
  return adhkarCounts[catKey];
}

function renderAdhkarReader() {
  if (!adhkarLibrary || !adhkarListEl) return;
  const section = adhkarLibrary[activeAdhkarCat] || adhkarLibrary.morning;
  if (!section) return;

  if (adhkarCatBarEl) {
    adhkarCatBarEl.querySelectorAll('.adhkar-cat-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === section.key);
    });
  }

  adhkarCatTitleEl.textContent = section.title;
  adhkarCatSubEl.textContent = section.subtitle;
  if (adhkarMarkDoneBtn) {
    adhkarMarkDoneBtn.style.display = section.journalId ? 'inline-flex' : 'none';
  }

  const counts = getCatCounts(section.key);
  const items = Array.isArray(section.items) ? section.items : [];
  let doneItems = 0;

  adhkarListEl.innerHTML = '';
  items.forEach((item) => {
    const current = Math.min(item.count, Number(counts[item.id]) || 0);
    const isDone = current >= item.count;
    if (isDone) doneItems += 1;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `adhkar-card${isDone ? ' done' : ''}`;
    card.dataset.dhikrId = item.id;

    const head = document.createElement('div');
    head.className = 'adhkar-card-head';

    const title = document.createElement('span');
    title.className = 'adhkar-card-title';
    title.textContent = item.title;

    const pill = document.createElement('span');
    pill.className = 'adhkar-count-pill';
    pill.textContent = isDone ? `✓ ${item.count}/${item.count}` : `${current} / ${item.count}`;

    head.appendChild(title);
    head.appendChild(pill);

    const textEl = document.createElement('div');
    textEl.className = 'adhkar-card-text';
    textEl.textContent = item.text;

    const descText = item.description ? String(item.description).trim() : '';
    let descEl = null;
    if (descText) {
      descEl = document.createElement('div');
      descEl.className = 'adhkar-card-desc';
      descEl.textContent = `✨ ${descText}`;
    }

    const foot = document.createElement('div');
    foot.className = 'adhkar-card-foot';
    const noteEl = document.createElement('span');
    const baseNote = item.note || `${item.count}×`;
    noteEl.textContent = item.reference ? `${baseNote} · ${item.reference}` : baseNote;
    const hintEl = document.createElement('span');
    hintEl.textContent = isDone ? 'تم بفضل الله ✓' : 'اضغط للعدّ';
    foot.appendChild(noteEl);
    foot.appendChild(hintEl);

    card.appendChild(head);
    card.appendChild(textEl);
    if (descEl) card.appendChild(descEl);
    card.appendChild(foot);

    const bump = async () => {
      const prevCount = Number(counts[item.id]) || 0;
      if (prevCount >= item.count) return;
      const nextCount = prevCount + 1;
      counts[item.id] = nextCount;
      const justCompleted = nextCount >= item.count;
      renderAdhkarReader();

      if (justCompleted) {
        const nextUnfinished = items.find((it) => (Number(counts[it.id]) || 0) < it.count);
        if (nextUnfinished) {
          const noAnim = document.documentElement.classList.contains('no-anim');
          setTimeout(() => {
            const targetCard = adhkarListEl.querySelector(
              `.adhkar-card[data-dhikr-id="${CSS.escape(String(nextUnfinished.id))}"]`
            );
            if (!targetCard) return;
            targetCard.scrollIntoView({
              behavior: noAnim ? 'auto' : 'smooth',
              block: 'center',
            });
            targetCard.classList.remove('adhkar-focus-pulse');
            void targetCard.offsetWidth;
            targetCard.classList.add('adhkar-focus-pulse');
            setTimeout(() => targetCard.classList.remove('adhkar-focus-pulse'), 1000);
          }, 220);
        }
      }

      const allDone = items.every((it) => (Number(counts[it.id]) || 0) >= it.count);
      if (allDone && section.journalId && !adhkarAutoMarked.has(section.key)) {
        adhkarAutoMarked.add(section.key);
        const res = await window.timerAPI.markAdhkarDone(section.key);
        adhkarDuaBannerEl.textContent = `🤲 ${(res && res.dua) || section.dua}`;
        adhkarDuaBannerEl.style.display = 'block';
        loadWeek(weekOffset);
      } else if (allDone && !section.journalId) {
        adhkarDuaBannerEl.textContent = `🤲 ${section.dua}`;
        adhkarDuaBannerEl.style.display = 'block';
      }
    };

    card.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      bump();
    });
    card.addEventListener('click', (e) => {
      if (e.detail === 0) bump();
    });

    adhkarListEl.appendChild(card);
  });

  const pct = items.length > 0 ? Math.round((doneItems / items.length) * 100) : 0;
  adhkarProgressTextEl.textContent = `${doneItems} / ${items.length}`;
  adhkarProgressFillEl.style.width = `${pct}%`;
  if (doneItems < items.length) {
    adhkarDuaBannerEl.style.display = 'none';
  }
}

async function ensureAdhkarLoaded() {
  if (!adhkarLibrary && window.timerAPI.getAdhkarLibrary) {
    adhkarLibrary = await window.timerAPI.getAdhkarLibrary();
  }
  renderAdhkarReader();
}

function formatWorkTime(seconds) {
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

function showDua(text) {
  if (!text) return;
  dashDuaToast.textContent = `🤲 ${text}`;
  dashDuaToast.style.display = 'block';
  if (duaTimer) clearTimeout(duaTimer);
  duaTimer = setTimeout(() => {
    dashDuaToast.style.display = 'none';
  }, 4800);
}

function startInlineRename(targetEl, currentName, onCommit, onCancel) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'px-input inline-edit-input';
  input.maxLength = 75;
  input.value = currentName;

  isInlineRenaming = true;
  let finished = false;
  const finish = async (save) => {
    if (finished) return;
    finished = true;
    const nextVal = input.value.trim();
    if (save && nextVal && nextVal !== currentName) {
      try {
        await onCommit(nextVal);
      } finally {
        isInlineRenaming = false;
        if (pendingReloadAfterRename) {
          pendingReloadAfterRename = false;
          loadWeek(weekOffset);
        }
      }
      return;
    }
    isInlineRenaming = false;
    if (pendingReloadAfterRename) {
      pendingReloadAfterRename = false;
      loadWeek(weekOffset);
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

function renderGoal(goal) {
  const g = goal || { text: '', done: false };
  lastSavedGoalText = String(g.text || '').trim();
  if (document.activeElement !== dashGoalInput) {
    dashGoalInput.value = lastSavedGoalText;
  }
  goalChkBtn.classList.toggle('on', Boolean(g.done));
  goalChkBtn.textContent = g.done ? '✓' : '';

  if (!g.text) {
    goalStatusPill.textContent = 'لسه ما اتكتبتش';
  } else if (g.done) {
    goalStatusPill.textContent = 'اتحققت الحمد لله 🏆';
  } else {
    goalStatusPill.textContent = 'شغالين عليها 💪';
  }
}

function renderKPIs(summary) {
  const t = summary.totals || {};
  const workTotal = t.totalTasks || 0;
  const workDone = t.doneTasks || 0;
  const workPct = workTotal > 0 ? Math.round((workDone / workTotal) * 100) : 0;

  const prayDone = t.prayersDoneTotal || 0;
  const prayMax = t.prayersMax || 35;
  const prayPct = prayMax > 0 ? Math.round((prayDone / prayMax) * 100) : 0;

  const workSec = t.workSeconds || 0;
  const prevSec = t.prevWorkSeconds || 0;
  const teaCups = Math.max(workDone, Math.floor(workSec / 3600));

  kpiTeaCupsEl.textContent = `${teaCups} تذكرة`;
  kpiWorkEl.textContent = `${workDone} من ${workTotal}`;
  kpiPrayEl.textContent = `${prayDone}/${prayMax}`;
  kpiSalawatEl.textContent = String(t.salawatCount || 0);
  kpiTimeEl.textContent = formatWorkTime(workSec);

  if (prevSec > 0) {
    const diffSec = workSec - prevSec;
    kpiDiffEl.textContent = `(${diffSec >= 0 ? '+' : '-'}${formatWorkTime(Math.abs(diffSec))})`;
    kpiDiffEl.style.color = diffSec >= 0 ? '#7ce08f' : '#ff9e8f';
  } else {
    kpiDiffEl.textContent = '';
  }

  // رسالة التشجيع وحالة الشخصية
  let nextOutfit = 'casual';
  if (workTotal === 0 && prayDone === 0) {
    dashCheerMode = 'idle';
    dashCheerTitle.textContent = 'لسه الأسبوع بيبدأ!';
    dashCheerText.textContent = 'سجّل صلاتك ومهامك هنا.';
  } else if (prayPct >= 85 && workPct >= 75) {
    dashCheerMode = 'cheer';
    dashCheerTitle.textContent = 'توازن رائع بين دينك وشغلك! 🏆';
    dashCheerText.textContent = `${workPct}% شغل · ${prayPct}% صلاة`;
  } else if (prayPct >= 80) {
    dashCheerMode = 'serve';
    nextOutfit = 'prayer';
    dashCheerTitle.textContent = 'صلواتك ثابتة ما شاء الله 🕌';
    dashCheerText.textContent = `فاضلك ${Math.max(0, workTotal - workDone)} مهمة بس.`;
  } else {
    dashCheerMode = 'serve';
    dashCheerTitle.textContent = 'خطوة خطوة ومكملين 💪';
    dashCheerText.textContent = `${workDone} مهمة · ${prayDone} صلاة`;
  }
  if (window.setAhwagiOutfit) window.setAhwagiOutfit(dashTrophy, nextOutfit);
  window.setAhwagiState(dashTrophy, dashCheerMode);
}

function buildTallyElement(count) {
  const wrap = document.createElement('div');
  wrap.className = 'tally-group mono';
  const n = Math.max(0, Math.min(5, Number(count) || 0));
  if (n === 0) {
    wrap.textContent = '—';
    return wrap;
  }
  if (n === 5) {
    const bundle = document.createElement('span');
    bundle.className = 'tally-five';
    bundle.textContent = '||||';
    wrap.appendChild(bundle);
  } else {
    wrap.textContent = '|'.repeat(n);
  }
  return wrap;
}

function renderWeekBars(summary) {
  weekBarsEl.innerHTML = '';
  summary.days.forEach((day) => {
    const wPct = day.tasks.length > 0 ? Math.round((day.doneCount / day.tasks.length) * 100) : 0;
    const dDone = day.prayersDoneCount + day.religiousDoneCount;
    const dMax = 5 + day.religiousTotalCount;
    const dPct = dMax > 0 ? Math.round((dDone / dMax) * 100) : 0;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chalk-day-box${day.dateKey === selectedDateKey ? ' selected' : ''}${day.isToday ? ' today' : ''}${day.isFuture ? ' future' : ''}`;

    const nameEl = document.createElement('div');
    nameEl.className = 'chalk-day-name';
    nameEl.textContent = day.isToday ? `${day.arabicDayName} ★` : day.arabicDayName;

    const tallyEl = buildTallyElement(day.prayersDoneCount);
    tallyEl.classList.add('chalk-day-tally');
    tallyEl.title = `صلوات اليوم: ${day.prayersDoneCount}/5`;

    const prayMeta = document.createElement('div');
    prayMeta.className = 'chalk-day-meta mono';
    prayMeta.textContent = `🕌 ${day.prayersDoneCount}/5`;

    const workMeta = document.createElement('div');
    workMeta.className = 'chalk-day-meta mono';
    workMeta.textContent = `✅ ${day.doneCount}/${day.tasks.length}`;

    const miniBars = document.createElement('div');
    miniBars.className = 'chalk-mini-bars';

    const wTrack = document.createElement('div');
    wTrack.className = 'chalk-mini-track';
    const wFill = document.createElement('i');
    wFill.style.width = `${wPct}%`;
    wFill.style.background = '#f6c945';
    wTrack.appendChild(wFill);

    const dTrack = document.createElement('div');
    dTrack.className = 'chalk-mini-track';
    const dFill = document.createElement('i');
    dFill.style.width = `${dPct}%`;
    dFill.style.background = '#7ce08f';
    dTrack.appendChild(dFill);

    miniBars.appendChild(wTrack);
    miniBars.appendChild(dTrack);

    btn.appendChild(nameEl);
    btn.appendChild(tallyEl);
    btn.appendChild(prayMeta);
    btn.appendChild(workMeta);
    btn.appendChild(miniBars);

    btn.addEventListener('click', () => {
      if (duaTimer) {
        clearTimeout(duaTimer);
        duaTimer = null;
      }
      dashDuaToast.style.display = 'none';
      selectedDateKey = day.dateKey;
      renderAllViews();
    });
    weekBarsEl.appendChild(btn);
  });
}

function renderSelectedDay(day) {
  if (!day) return;

  dayTitleEl.textContent = `${day.arabicDayName} — ${day.longDate}`;
  if (day.isToday) {
    dayTagEl.textContent = 'النهاردة';
    dayTagEl.style.background = 'var(--teal)';
  } else if (day.isYesterday) {
    dayTagEl.textContent = 'امبارح';
    dayTagEl.style.background = 'var(--purple)';
  } else if (day.isFuture) {
    dayTagEl.textContent = 'يوم جاي';
    dayTagEl.style.background = 'var(--muted)';
  } else {
    dayTagEl.textContent = 'يوم فات';
    dayTagEl.style.background = 'var(--purple)';
  }

  dayMetaEl.textContent =
    `⏱ ${formatWorkTime(day.workSeconds)} · 🕌 ${day.prayersDoneCount}/5 · 📿 ${day.salawatCount} ﷺ`;

  // 1. الصلوات الخمس
  dayPrayersEl.innerHTML = '';
  PRAYER_LABELS.forEach((p) => {
    const on = Boolean(day.prayersDone && day.prayersDone[p.key]);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `chip-toggle${on ? ' on' : ''}`;
    chip.textContent = `${on ? '✓ ' : ''}${p.nameAr}`;
    chip.addEventListener('click', async () => {
      const res = await window.timerAPI.togglePrayer(day.dateKey, p.key, !on);
      if (res && res.dua) showDua(res.dua);
      await loadWeek(weekOffset);
    });
    dayPrayersEl.appendChild(chip);
  });

  // 2. الأوراد والمهام الدينية اليومية
  dayRelsEl.innerHTML = '';
  if (!day.religiousItems || day.religiousItems.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'kpi-sub';
    empty.textContent = 'ضيف أول ورد يومي تحت';
    dayRelsEl.appendChild(empty);
  } else {
    day.religiousItems.forEach((item) => {
      const wrap = document.createElement('div');
      wrap.className = `rel-editor-item${item.done ? ' on' : ''}`;

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'chip-toggle rel';
      toggleBtn.textContent = `${item.done ? '✓ ' : ''}${item.name}`;
      toggleBtn.addEventListener('click', async () => {
        await window.timerAPI.toggleReligiousTask(day.dateKey, item.id, !item.done);
        await loadWeek(weekOffset);
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'mini-icon';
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
      delBtn.className = 'mini-icon';
      delBtn.textContent = '✕';
      delBtn.title = 'حذف من الأوراد اليومية';
      delBtn.addEventListener('click', async () => {
        await window.timerAPI.deleteReligiousTemplate(item.id);
        await loadWeek(weekOffset);
      });

      wrap.appendChild(toggleBtn);
      wrap.appendChild(editBtn);
      wrap.appendChild(delBtn);
      dayRelsEl.appendChild(wrap);
    });
  }

  // 3. مهام الشغل لليوم المختار
  dayWorkCountEl.textContent = `${day.doneCount}/${day.tasks.length} خلصوا`;
  dayTasksEl.innerHTML = '';
  if (!day.tasks || day.tasks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'day-empty';
    empty.textContent = 'مفيش مهام شغل متسجلة لليوم ده — ضيف أول مهمة فوق';
    dayTasksEl.appendChild(empty);
  } else {
    day.tasks.forEach((t) => {
      const row = document.createElement('div');
      row.className = `day-task-row${t.done ? ' done' : ''}`;

      const chk = document.createElement('button');
      chk.type = 'button';
      chk.className = `px-box${t.done ? ' on' : ''}`;
      chk.textContent = t.done ? '✓' : '';
      chk.addEventListener('click', async () => {
        await window.timerAPI.toggleDayTask(day.dateKey, t.id, !t.done);
        await loadWeek(weekOffset);
      });

      const nameSpan = document.createElement('span');
      nameSpan.className = 'day-task-name';
      nameSpan.textContent = t.name;

      const minsSpan = document.createElement('span');
      minsSpan.className = 'task-mins mono';
      minsSpan.textContent = `${t.mins}د`;

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'task-edit-btn';
      editBtn.textContent = '✎';
      editBtn.title = 'تعديل الاسم';
      editBtn.addEventListener('click', () => {
        startInlineRename(
          nameSpan,
          t.name,
          async (newName) => {
            await window.timerAPI.renameTask(day.dateKey, t.id, newName);
            await loadWeek(weekOffset);
          },
          () => renderAllViews()
        );
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'task-del-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'حذف المهمة';
      delBtn.addEventListener('click', async () => {
        await window.timerAPI.deleteTask(t.id, day.dateKey);
        await loadWeek(weekOffset);
      });

      row.appendChild(chk);
      row.appendChild(nameSpan);
      row.appendChild(minsSpan);
      row.appendChild(editBtn);
      row.appendChild(delBtn);
      dayTasksEl.appendChild(row);
    });
  }
}

function renderMatrix(summary) {
  matrixTableEl.innerHTML = '';
  const templates = Array.isArray(summary.religiousTemplates) ? summary.religiousTemplates : [];
  const rows = [
    ...PRAYER_LABELS.map((p) => ({ type: 'pray', id: p.key, label: `🕌 ${p.nameAr}` })),
    ...templates.map((r) => ({ type: 'rel', id: r.id, label: `📿 ${r.name}` })),
  ];

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  const firstTh = document.createElement('th');
  firstTh.textContent = 'العبادة / الورد';
  headRow.appendChild(firstTh);

  summary.days.forEach((d) => {
    const th = document.createElement('th');
    const nameDiv = document.createElement('div');
    nameDiv.textContent = d.arabicDayName;
    if (d.isToday) nameDiv.style.textDecoration = 'underline';
    const dtDiv = document.createElement('div');
    dtDiv.className = 'mono';
    dtDiv.style.fontWeight = '400';
    dtDiv.style.fontSize = '10px';
    dtDiv.style.color = 'var(--muted)';
    dtDiv.textContent = d.isToday ? 'النهاردة' : d.shortDate;
    th.appendChild(nameDiv);
    th.appendChild(dtDiv);
    headRow.appendChild(th);
  });

  const sumTh = document.createElement('th');
  sumTh.textContent = 'المجموع';
  headRow.appendChild(sumTh);
  thead.appendChild(headRow);
  matrixTableEl.appendChild(thead);

  const tbody = document.createElement('tbody');
  let totalChecked = 0;
  let totalPossible = 0;
  let worstPrayer = { label: '', count: 999, max: 0 };

  rows.forEach((row) => {
    const tr = document.createElement('tr');
    const labelTd = document.createElement('td');
    labelTd.textContent = row.label;
    tr.appendChild(labelTd);

    let rowCount = 0;
    let rowMax = 0;

    summary.days.forEach((d) => {
      const td = document.createElement('td');
      const isPray = row.type === 'pray';
      const relObj = !isPray && (d.religiousItems || []).find((x) => x.id === row.id);
      const on = isPray ? Boolean(d.prayersDone && d.prayersDone[row.id]) : Boolean(relObj && relObj.done);

      if (!d.isFuture) {
        rowMax += 1;
        totalPossible += 1;
        if (on) {
          rowCount += 1;
          totalChecked += 1;
        }
      }

      const cellBtn = document.createElement('button');
      cellBtn.type = 'button';
      cellBtn.className = `hm-cell${d.isFuture ? ' future' : ''}${on ? (isPray ? ' on' : ' rel-on') : ''}`;
      cellBtn.textContent = on ? '✓' : '';
      cellBtn.disabled = Boolean(d.isFuture);
      cellBtn.addEventListener('click', async () => {
        if (d.isFuture) return;
        if (isPray) {
          await window.timerAPI.togglePrayer(d.dateKey, row.id, !on);
        } else {
          await window.timerAPI.toggleReligiousTask(d.dateKey, row.id, !on);
        }
        await loadWeek(weekOffset);
      });

      td.appendChild(cellBtn);
      tr.appendChild(td);
    });

    if (row.type === 'pray' && rowMax > 0 && rowCount < worstPrayer.count) {
      worstPrayer = { label: row.label, count: rowCount, max: rowMax };
    }

    const totalTd = document.createElement('td');
    totalTd.className = 'mono';
    totalTd.style.fontWeight = '800';
    totalTd.textContent = `${rowCount}/${rowMax}`;
    tr.appendChild(totalTd);
    tbody.appendChild(tr);
  });

  matrixTableEl.appendChild(tbody);

  const pct = totalPossible > 0 ? Math.round((totalChecked / totalPossible) * 100) : 0;
  matrixScoreEl.textContent = `التزام الأسبوع: ${pct}%`;

  if (totalPossible === 0) {
    matrixInsightEl.textContent = '📅 ده أسبوع جاي — لسه مفيش أيام متاحة للتقييم.';
  } else if (worstPrayer.max > 0 && worstPrayer.count < worstPrayer.max) {
    matrixInsightEl.textContent =
      `💡 ملاحظة سريعة: أكتر صلاة محتاجة تركيز الأسبوع ده هي ${worstPrayer.label} (${worstPrayer.count}/${worstPrayer.max}) — ممكن تظبّط تذكير قبلها من الإعدادات.`;
  } else {
    matrixInsightEl.textContent =
      '🔥 ما شاء الله! محافظ على كل الصلوات في الأيام اللي عدّت بنسبة 100%.';
  }
}

function renderAllViews() {
  if (!currentSummary) return;
  const day =
    currentSummary.days.find((d) => d.dateKey === selectedDateKey) ||
    currentSummary.days.find((d) => d.isToday) ||
    currentSummary.days[0];
  selectedDateKey = day ? day.dateKey : null;

  renderWeekBars(currentSummary);
  renderSelectedDay(day);
  renderMatrix(currentSummary);
}

async function loadWeek(offset) {
  weekOffset = offset;
  const summary = await window.timerAPI.getWeeklySummary(weekOffset);
  currentSummary = summary;

  let labelText = summary.weekLabel;
  if (weekOffset === 0) labelText = `${summary.weekLabel} (الأسبوع ده)`;
  else if (weekOffset === 1) labelText = `${summary.weekLabel} (الأسبوع الجاي)`;
  else if (weekOffset === -1) labelText = `${summary.weekLabel} (الأسبوع اللي فات)`;
  weekLabelEl.textContent = labelText;

  const streakNum = summary.streak && typeof summary.streak.current === 'number' ? summary.streak.current : 0;
  dashStreakBadge.textContent = `🔥 سلسلة ${streakNum}`;

  renderGoal(summary.goal);
  renderKPIs(summary);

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

async function addDashWorkTask() {
  const parsed = parseQuickTask(dashTaskInput.value);
  if (!parsed || !selectedDateKey) {
    dashTaskInput.focus();
    return;
  }
  dashTaskInput.value = '';
  await window.timerAPI.addTask(parsed.name, parsed.mins, null, selectedDateKey);
  await loadWeek(weekOffset);
  dashTaskInput.focus();
}

tabOverviewBtn.addEventListener('click', () => switchDashTab('overview'));
if (tabJourneyBtn) tabJourneyBtn.addEventListener('click', () => switchDashTab('journey'));
tabMatrixBtn.addEventListener('click', () => switchDashTab('matrix'));
if (tabAdhkarBtn) tabAdhkarBtn.addEventListener('click', () => switchDashTab('adhkar'));
if (exportPassportBtn) exportPassportBtn.addEventListener('click', exportPassportCardPng);

if (adhkarCatBarEl) {
  adhkarCatBarEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.adhkar-cat-btn[data-cat]');
    if (!btn) return;
    activeAdhkarCat = btn.dataset.cat;
    ensureAdhkarLoaded();
  });
}

if (adhkarResetBtn) {
  adhkarResetBtn.addEventListener('click', () => {
    adhkarCounts[activeAdhkarCat] = {};
    adhkarAutoMarked.delete(activeAdhkarCat);
    if (adhkarDuaBannerEl) adhkarDuaBannerEl.style.display = 'none';
    renderAdhkarReader();
  });
}

if (adhkarMarkDoneBtn) {
  adhkarMarkDoneBtn.addEventListener('click', async () => {
    if (!adhkarLibrary) return;
    const section = adhkarLibrary[activeAdhkarCat];
    if (!section || !section.journalId) return;
    const counts = getCatCounts(section.key);
    (section.items || []).forEach((it) => { counts[it.id] = it.count; });
    adhkarAutoMarked.add(section.key);
    const res = await window.timerAPI.markAdhkarDone(section.key);
    adhkarDuaBannerEl.textContent = `🤲 ${(res && res.dua) || section.dua}`;
    adhkarDuaBannerEl.style.display = 'block';
    renderAdhkarReader();
    loadWeek(weekOffset);
  });
}

if (window.timerAPI.onDashboardSwitchTab) {
  window.timerAPI.onDashboardSwitchTab((opts) => {
    if (opts && opts.tab) {
      switchDashTab(opts.tab, opts);
    }
  });
}

prevWeekBtn.addEventListener('click', () => loadWeek(weekOffset - 1));
nextWeekBtn.addEventListener('click', () => loadWeek(weekOffset + 1));
dashThemeBtn.addEventListener('click', () => window.timerAPI.toggleTheme());

dashAddRelBtn.addEventListener('click', addDashReligiousTask);
dashRelInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addDashReligiousTask();
});

dashAddTaskBtn.addEventListener('click', addDashWorkTask);
dashTaskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addDashWorkTask();
});

dashGoalInput.addEventListener('input', () => {
  if (goalDebounceTimer) clearTimeout(goalDebounceTimer);
  goalDebounceTimer = setTimeout(() => {
    saveCurrentGoal();
  }, 400);
});

dashGoalInput.addEventListener('blur', () => {
  if (goalDebounceTimer) {
    clearTimeout(goalDebounceTimer);
    goalDebounceTimer = null;
  }
  if (dashGoalInput.value.trim() !== lastSavedGoalText) {
    saveCurrentGoal();
  }
});

dashGoalInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    if (goalDebounceTimer) {
      clearTimeout(goalDebounceTimer);
      goalDebounceTimer = null;
    }
    saveCurrentGoal();
  }
});

goalChkBtn.addEventListener('click', async () => {
  if (!currentSummary) return;
  const currentDone = Boolean(currentSummary.goal && currentSummary.goal.done);
  await saveCurrentGoal(!currentDone);
});

minDashBtn.addEventListener('click', () => window.timerAPI.minimizeDashboard());
closeDashBtn.addEventListener('click', () => window.timerAPI.closeDashboard());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') window.timerAPI.closeDashboard();
});

window.timerAPI.onJournalUpdate(() => {
  if (isInlineRenaming) {
    pendingReloadAfterRename = true;
    return;
  }
  loadWeek(weekOffset);
});
if (window.timerAPI.onJourneyUpdate) {
  window.timerAPI.onJourneyUpdate((j) => {
    renderJourneyView(j);
  });
}

loadWeek(0);
loadJourney();
