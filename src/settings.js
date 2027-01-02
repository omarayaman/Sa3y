/**
 * src/settings.js
 * -----------------------------------------------------------------------------
 * كود شاشة الإعدادات (تبويب التايمر والمكافآت + تبويب مواعيد الصلاة وتظبيط الدقائق).
 */

const tabTimerBtn = document.getElementById('tabTimerBtn');
const tabPrayerBtn = document.getElementById('tabPrayerBtn');
const tabTimerPane = document.getElementById('tabTimerPane');
const tabPrayerPane = document.getElementById('tabPrayerPane');

const standMinsInput = document.getElementById('standMinsInput');
const rewardMinsInput = document.getElementById('rewardMinsInput');
const breakMinsInput = document.getElementById('breakMinsInput');
const salawatEnabledChk = document.getElementById('salawatEnabledChk');
const salawatEveryInput = document.getElementById('salawatEveryInput');
const trayShapeSelect = document.getElementById('trayShapeSelect');
const trayFinishSelect = document.getElementById('trayFinishSelect');
const characterGenderSelect = document.getElementById('characterGenderSelect');
const buddyEnergySelect = document.getElementById('buddyEnergySelect');
const buddyOutfitSelect = document.getElementById('buddyOutfitSelect');
const buddyColorSelect = document.getElementById('buddyColorSelect');
const tooltipLangSelect = document.getElementById('tooltipLangSelect');
const alwaysOnTopChk = document.getElementById('alwaysOnTopChk');
const openAtLoginChk = document.getElementById('openAtLoginChk');
const appVersionLabel = document.getElementById('appVersionLabel');
const updateStatusText = document.getElementById('updateStatusText');
const checkUpdateBtn = document.getElementById('checkUpdateBtn');
const themeModeSelect = document.getElementById('themeModeSelect');
const animationsEnabledChk = document.getElementById('animationsEnabledChk');
const resetAnimSelect = document.getElementById('resetAnimSelect');

const rewardsCountEl = document.getElementById('rewardsCount');
const rewardsListEl = document.getElementById('rewardsList');

const newRewardTitle = document.getElementById('newRewardTitle');
const newRewardSub = document.getElementById('newRewardSub');
const iconPickerEl = document.getElementById('iconPicker');
const colorPickerEl = document.getElementById('colorPicker');
const addRewardBtn = document.getElementById('addRewardBtn');

// تبويب الصلاة
const prayerEnabledChk = document.getElementById('prayerEnabledChk');
const adhkarEnabledChk = document.getElementById('adhkarEnabledChk');
const prayerCitySelect = document.getElementById('prayerCitySelect');
const prayerBeforeInput = document.getElementById('prayerBeforeInput');
const prayerFollowUpInput = document.getElementById('prayerFollowUpInput');
const prayerOffsetsList = document.getElementById('prayerOffsetsList');

const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const openTxtBtn = document.getElementById('openTxtBtn');
const minSettingsBtn = document.getElementById('minSettingsBtn');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const saveStatusEl = document.getElementById('saveStatus');
const settingsBuddyPreview = document.getElementById('settingsBuddyPreview');
const settingsBuddyBubble = document.getElementById('settingsBuddyBubble');
const buddyNameInput = document.getElementById('buddyNameInput');
const settingsBuddyNameTag = document.getElementById('settingsBuddyNameTag');

function syncBuddyNameTag(raw) {
  const clean = String(raw || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 20);
  if (settingsBuddyNameTag) {
    if (clean) {
      settingsBuddyNameTag.textContent = clean;
      settingsBuddyNameTag.style.display = 'inline-flex';
    } else {
      settingsBuddyNameTag.textContent = '';
      settingsBuddyNameTag.style.display = 'none';
    }
  }
  return clean;
}

if (buddyNameInput) {
  buddyNameInput.addEventListener('input', () => {
    const clean = syncBuddyNameTag(buddyNameInput.value);
    if (clean && settingsBuddyPreview && typeof window.setAhwagiState === 'function') {
      window.setAhwagiState(settingsBuddyPreview, 'play');
      showPreviewBubble(`أنا ${clean}! جاهز ننجز سوا 💪`);
    }
  });
}
let previewBubbleTimer = null;
let previewPoseIdx = 0;

function showPreviewBubble(text, ms = 2600) {
  if (!settingsBuddyBubble || !text) return;
  settingsBuddyBubble.textContent = text;
  settingsBuddyBubble.classList.add('pop');
  if (previewBubbleTimer) clearTimeout(previewBubbleTimer);
  previewBubbleTimer = setTimeout(() => {
    settingsBuddyBubble.classList.remove('pop');
  }, 280);
}

function syncVisualPillsFromSelects() {
  document.querySelectorAll('.choice-pill-group[data-bind-select]').forEach((group) => {
    const sel = document.getElementById(group.dataset.bindSelect);
    if (!sel) return;
    group.querySelectorAll('.choice-pill[data-val]').forEach((btn) => {
      const isMatch = btn.dataset.val === sel.value;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
  });
}

let unlockedTrayFinishes = [];

function syncSinaiFinishLock(unlockedList) {
  unlockedTrayFinishes = Array.isArray(unlockedList) ? unlockedList : [];
  const sinaiUnlocked = unlockedTrayFinishes.includes('sinai');
  const pill = document.getElementById('finishSinaiPill');
  if (pill) {
    pill.classList.toggle('is-locked-pill', !sinaiUnlocked);
    pill.textContent = '';
    const dot = document.createElement('i');
    dot.className = 'swatch-dot sw-sinai';
    pill.appendChild(dot);
    pill.appendChild(document.createTextNode(sinaiUnlocked ? ' شفق سيناء' : ' شفق سيناء 🔒'));
    pill.title = sinaiUnlocked
      ? 'مفتوحة من متجر الإنجاز ✓'
      : 'افتحها من متجر الإنجاز داخل تبويب رحلتي (200 عملة)';
  }
}

document.querySelectorAll('.choice-pill-group[data-bind-select]').forEach((group) => {
  const selectId = group.dataset.bindSelect;
  group.addEventListener('click', (e) => {
    const pill = e.target.closest('.choice-pill[data-val]');
    if (!pill) return;
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const val = pill.dataset.val;
    if (selectId === 'trayFinishSelect' && val === 'sinai' && !unlockedTrayFinishes.includes('sinai')) {
      saveStatusEl.textContent = 'خامة «شفق سيناء» تُفتح من متجر الإنجاز في تبويب رحلتي (200 🪙)';
      setTimeout(() => {
        if (saveStatusEl.textContent.includes('شفق سيناء')) saveStatusEl.textContent = '';
      }, 3200);
      return;
    }
    sel.value = val;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    syncVisualPillsFromSelects();

    if (settingsBuddyPreview && typeof window.setAhwagiState === 'function') {
      if (selectId === 'characterGenderSelect' && typeof window.setAhwagiGender === 'function') {
        window.setAhwagiGender(settingsBuddyPreview, val);
        window.setAhwagiState(settingsBuddyPreview, 'play');
        showPreviewBubble(val === 'girl' ? 'أهلاً بيكي! يلا نبدأ سَعْي ✨' : 'أهلاً بيك! جاهز ننجز سوا 💪');
      } else if (selectId === 'buddyEnergySelect') {
        if (val === 'lively') {
          window.setAhwagiState(settingsBuddyPreview, 'play');
          showPreviewBubble('هشجعك وألعب معاك كل شوية ⚡');
        } else if (val === 'calm') {
          window.setAhwagiState(settingsBuddyPreview, 'wink');
          showPreviewBubble('هادي ورايق معاك على فترات 🌿');
        } else {
          window.setAhwagiState(settingsBuddyPreview, 'idle');
          showPreviewBubble('ساكت خالص عشان تركّز 🧘');
        }
      } else if (selectId === 'buddyOutfitSelect' && typeof window.setAhwagiStyle === 'function') {
        window.setAhwagiOutfit(settingsBuddyPreview, 'casual');
        window.setAhwagiStyle(settingsBuddyPreview, val);
        window.setAhwagiState(settingsBuddyPreview, 'idle');
        if (val === 'home') showPreviewBubble('مود البيت الرايق 🛋️');
        else if (val === 'street') showPreviewBubble('الستايل الصايع جاهز! 🔥');
        else showPreviewBubble('الستايل الكاجوال الأصلي 🧥');
      } else if (selectId === 'buddyColorSelect' && typeof window.setAhwagiColor === 'function') {
        window.setAhwagiColor(settingsBuddyPreview, val);
        showPreviewBubble('اللون ده جامد أوي! 🎨');
      } else if (selectId === 'resetAnimSelect') {
        if (val === 'stomp') {
          window.setAhwagiState(settingsBuddyPreview, 'cheer');
          showPreviewBubble('نطّة جامدة فوق البوصلة! 🦘');
        } else {
          window.setAhwagiState(settingsBuddyPreview, 'walk');
          showPreviewBubble('همسحها بهدوء 🚶');
        }
      }
    }
  });
});

if (settingsBuddyPreview && typeof window.mountAhwagi3D === 'function') {
  window.mountAhwagi3D(settingsBuddyPreview, { mode: 'full', state: 'idle' });
  settingsBuddyPreview.addEventListener('click', () => {
    const isGirl = characterGenderSelect && characterGenderSelect.value === 'girl';
    const hero = isGirl ? 'بطلة' : 'بطل';
    const demos = [
      { state: 'study', text: 'نذاكر سوا في محطة اليوم ✍️' },
      { state: 'work', text: 'فاتح اللاب وشغّال معاك 💻' },
      { state: 'cool', text: 'عظمة على عظمة! 😎' },
      { state: 'sleep', text: 'هاخد غفوة لحد ما ترجع 😴' },
      { state: 'idle', text: `عاش يا ${hero}! يلا بينا ✋` },
    ];
    const item = demos[previewPoseIdx % demos.length];
    previewPoseIdx += 1;
    window.setAhwagiState(settingsBuddyPreview, item.state);
    showPreviewBubble(item.text);
  });
}

const ICONS = [
  { id: 'tea', label: 'شاي' },
  { id: 'game', label: 'ألعاب' },
  { id: 'match', label: 'كورة' },
  { id: 'series', label: 'مسلسل' },
  { id: 'coffee', label: 'قهوة' },
  { id: 'gift', label: 'هدية' },
];

const COLORS = [
  { id: 'red', hex: '#e0393e', label: 'أحمر' },
  { id: 'green', hex: '#2e8b57', label: 'أخضر' },
  { id: 'blue', hex: '#3b6fd4', label: 'أزرق' },
  { id: 'pink', hex: '#e0559a', label: 'وردي' },
  { id: 'purple', hex: '#7b5cd6', label: 'بنفسجي' },
];

const CITIES = [
  { id: 'tenth_of_ramadan', nameAr: 'العاشر من رمضان - الشرقية' },
  { id: 'zagazig', nameAr: 'الزقازيق - الشرقية' },
  { id: 'cairo', nameAr: 'القاهرة' },
  { id: 'giza', nameAr: 'الجيزة' },
  { id: 'alexandria', nameAr: 'الإسكندرية' },
  { id: 'mansoura', nameAr: 'المنصورة - الدقهلية' },
  { id: 'tanta', nameAr: 'طنطا - الغربية' },
  { id: 'assiut', nameAr: 'أسيوط' },
  { id: 'suez', nameAr: 'السويس' },
  { id: 'ismailia', nameAr: 'الإسماعيلية' },
  { id: 'portsaid', nameAr: 'بورسعيد' },
  { id: 'minya', nameAr: 'المنيا' },
];

let currentRewards = [];
let selectedIcon = 'tea';
let selectedColor = 'red';
let prayerOffsets = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };

function switchTab(tab) {
  const isTimer = tab === 'timer';
  tabTimerBtn.classList.toggle('active', isTimer);
  tabPrayerBtn.classList.toggle('active', !isTimer);
  tabTimerPane.style.display = isTimer ? 'flex' : 'none';
  tabPrayerPane.style.display = isTimer ? 'none' : 'flex';
}

function colorHex(colorId) {
  const found = COLORS.find((c) => c.id === colorId);
  return found ? found.hex : '#7b5cd6';
}

function populateCities() {
  prayerCitySelect.innerHTML = '';
  CITIES.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.nameAr;
    prayerCitySelect.appendChild(opt);
  });
}

function renderPickers() {
  iconPickerEl.innerHTML = '';
  ICONS.forEach((icon) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `icon-pick${selectedIcon === icon.id ? ' selected' : ''}`;
    btn.title = icon.label;

    const artEl = document.createElement('div');
    artEl.className = 'reward-art-host reward-art-picker';
    if (window.mountRewardArt) {
      window.mountRewardArt(artEl, icon.id, { size: 'picker', animate: selectedIcon === icon.id });
    }
    btn.appendChild(artEl);

    btn.addEventListener('click', () => {
      selectedIcon = icon.id;
      renderPickers();
    });
    iconPickerEl.appendChild(btn);
  });

  colorPickerEl.innerHTML = '';
  COLORS.forEach((color) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `swatch-pick${selectedColor === color.id ? ' selected' : ''}`;
    btn.style.background = color.hex;
    btn.title = color.label;

    btn.addEventListener('click', () => {
      selectedColor = color.id;
      renderPickers();
    });
    colorPickerEl.appendChild(btn);
  });
}

function renderRewardsList() {
  rewardsListEl.innerHTML = '';
  rewardsCountEl.textContent = String(currentRewards.length);

  currentRewards.forEach((reward, index) => {
    const row = document.createElement('div');
    row.className = 'reward-row';

    const artEl = document.createElement('div');
    artEl.className = 'reward-art-host reward-art-row';
    if (window.mountRewardArt) {
      window.mountRewardArt(artEl, reward.icon || 'gift', { size: 'picker', animate: false });
    }

    const dot = document.createElement('span');
    dot.className = 'color-dot';
    dot.style.background = colorHex(reward.color);

    const info = document.createElement('div');
    info.className = 'reward-info';

    const titleEl = document.createElement('div');
    titleEl.className = 'reward-title-line';
    titleEl.textContent = reward.title;

    const subEl = document.createElement('div');
    subEl.className = 'reward-sub-line';
    subEl.textContent = reward.sub || '—';

    info.appendChild(titleEl);
    info.appendChild(subEl);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'task-del-btn';
    delBtn.textContent = '✕';
    delBtn.title = 'حذف الاستراحة';
    delBtn.addEventListener('click', () => {
      if (currentRewards.length <= 1) {
        saveStatusEl.textContent = 'لازم تفضل استراحة واحدة على الأقل في الواحة';
        return;
      }
      currentRewards.splice(index, 1);
      saveStatusEl.textContent = '';
      renderRewardsList();
    });

    row.appendChild(artEl);
    row.appendChild(dot);
    row.appendChild(info);
    row.appendChild(delBtn);
    rewardsListEl.appendChild(row);
  });
}

async function renderPrayerOffsetsPreview() {
  const schedule = await window.timerAPI.previewPrayerSchedule({
    cityId: prayerCitySelect.value,
    offsets: prayerOffsets,
  });

  prayerOffsetsList.innerHTML = '';
  if (!schedule || !Array.isArray(schedule.todayList)) return;

  schedule.todayList.forEach((p) => {
    const row = document.createElement('div');
    row.className = 'prayer-offset-row';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'prayer-name-col';
    nameSpan.textContent = p.nameAr;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'prayer-time-col';
    timeSpan.textContent = p.timeText;

    const controls = document.createElement('div');
    controls.className = 'offset-controls';

    const minusBtn = document.createElement('button');
    minusBtn.type = 'button';
    minusBtn.className = 'mini-btn';
    minusBtn.textContent = '-';
    minusBtn.title = 'تقديم دقيقة (-1)';
    minusBtn.addEventListener('click', () => {
      prayerOffsets[p.key] = Math.max(-30, (prayerOffsets[p.key] || 0) - 1);
      renderPrayerOffsetsPreview();
    });

    const valSpan = document.createElement('span');
    valSpan.className = 'offset-val';
    const off = prayerOffsets[p.key] || 0;
    valSpan.textContent = off > 0 ? `+${off} د` : off < 0 ? `${off} د` : '0 د';

    const plusBtn = document.createElement('button');
    plusBtn.type = 'button';
    plusBtn.className = 'mini-btn';
    plusBtn.textContent = '+';
    plusBtn.title = 'تأخير دقيقة (+1)';
    plusBtn.addEventListener('click', () => {
      prayerOffsets[p.key] = Math.min(30, (prayerOffsets[p.key] || 0) + 1);
      renderPrayerOffsetsPreview();
    });

    controls.appendChild(minusBtn);
    controls.appendChild(valSpan);
    controls.appendChild(plusBtn);

    row.appendChild(nameSpan);
    row.appendChild(timeSpan);
    row.appendChild(controls);
    prayerOffsetsList.appendChild(row);
  });
}

function addRewardItem() {
  const title = newRewardTitle.value.trim();
  if (!title) {
    newRewardTitle.focus();
    return;
  }
  const sub = newRewardSub.value.trim();

  currentRewards.push({
    title,
    sub,
    icon: selectedIcon,
    color: selectedColor,
  });

  newRewardTitle.value = '';
  newRewardSub.value = '';
  saveStatusEl.textContent = '';
  renderRewardsList();
  newRewardTitle.focus();
}

async function saveAllSettings() {
  const standMinutes = Math.max(1, parseInt(standMinsInput.value, 10) || 30);
  const rewardMinutes = Math.max(1, parseInt(rewardMinsInput.value, 10) || 60);
  const breakMinutes = Math.max(1, Math.min(120, parseInt(breakMinsInput.value, 10) || 15));

  const cfgRes = await window.timerAPI.saveConfig({
    standMinutes,
    rewardMinutes,
    breakMinutes,
    rewards: currentRewards,
  });

  const appRes = await window.timerAPI.saveAppSettings({
    prayer: {
      enabled: prayerEnabledChk.checked,
      adhkarEnabled: adhkarEnabledChk.checked,
      cityId: prayerCitySelect.value,
      remindBeforeMinutes: Math.max(0, Math.min(30, parseInt(prayerBeforeInput.value, 10) || 0)),
      followUpAfterMinutes: (() => {
        const v = parseInt(prayerFollowUpInput.value, 10);
        return Math.max(0, Math.min(90, Number.isNaN(v) ? 20 : v));
      })(),
      offsets: prayerOffsets,
    },
    salawat: {
      enabled: salawatEnabledChk.checked,
      everyMinutes: Math.max(5, Math.min(180, parseInt(salawatEveryInput.value, 10) || 30)),
    },
    ui: {
      theme: themeModeSelect.value || 'auto',
      animations: animationsEnabledChk.checked,
      resetAnim: resetAnimSelect.value === 'sweep' ? 'sweep' : 'stomp',
      trayShape: trayShapeSelect.value === 'oct' ? 'oct' : 'hex',
      trayFinish:
        ['brass', 'emerald', 'desert', 'sinai', 'cream', 'night'].includes(trayFinishSelect.value)
          ? trayFinishSelect.value
          : 'brass',
      characterGender: characterGenderSelect.value === 'girl' ? 'girl' : 'boy',
      buddyName: buddyNameInput
        ? buddyNameInput.value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 20)
        : '',
      buddyEnergy:
        buddyEnergySelect && (buddyEnergySelect.value === 'calm' || buddyEnergySelect.value === 'still')
          ? buddyEnergySelect.value
          : 'lively',
      buddyOutfit:
        buddyOutfitSelect && (buddyOutfitSelect.value === 'home' || buddyOutfitSelect.value === 'street')
          ? buddyOutfitSelect.value
          : 'casual',
      buddyColor:
        buddyColorSelect && ['teal', 'navy', 'burgundy', 'olive', 'plum', 'charcoal'].includes(buddyColorSelect.value)
          ? buddyColorSelect.value
          : 'teal',
      tooltipLang: tooltipLangSelect && tooltipLangSelect.value === 'en' ? 'en' : 'ar',
      alwaysOnTop: alwaysOnTopChk.checked,
      openAtLogin: openAtLoginChk.checked,
    },
  });

  if (cfgRes && cfgRes.ok && cfgRes.config) {
    standMinsInput.value = cfgRes.config.standMinutes;
    rewardMinsInput.value = cfgRes.config.rewardMinutes;
    breakMinsInput.value = cfgRes.config.breakMinutes || 15;
    currentRewards = cfgRes.config.rewards;
    renderRewardsList();
  }

  if (appRes && appRes.ok) {
    saveStatusEl.textContent = 'تم حفظ إعدادات الرحلة ✓';
    setTimeout(() => {
      if (saveStatusEl.textContent.includes('تم حفظ')) {
        saveStatusEl.textContent = '';
      }
    }, 2500);
  }
}

tabTimerBtn.addEventListener('click', () => switchTab('timer'));
tabPrayerBtn.addEventListener('click', () => switchTab('prayer'));
prayerCitySelect.addEventListener('change', renderPrayerOffsetsPreview);

addRewardBtn.addEventListener('click', addRewardItem);
newRewardTitle.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addRewardItem();
});

saveSettingsBtn.addEventListener('click', saveAllSettings);
openTxtBtn.addEventListener('click', () => window.timerAPI.openRewardsFile());
minSettingsBtn.addEventListener('click', () => window.timerAPI.minimizeSettings());
closeSettingsBtn.addEventListener('click', () => window.timerAPI.closeSettings());

let currentUpdateState = null;
function renderUpdateState(st) {
  if (!st) return;
  currentUpdateState = st;
  appVersionLabel.textContent = `الإصدار v${st.currentVersion || '3.5.0'}`;
  updateStatusText.textContent = st.message || '';

  if (st.status === 'downloaded') {
    checkUpdateBtn.disabled = false;
    checkUpdateBtn.textContent = `✨ تثبيت v${st.latestVersion || ''}`;
  } else if (st.status === 'downloading') {
    checkUpdateBtn.disabled = true;
    checkUpdateBtn.textContent = `⬇ جاري التحميل ${st.progress || 0}%`;
  } else if (st.status === 'checking') {
    checkUpdateBtn.disabled = true;
    checkUpdateBtn.textContent = '⏳ جاري الفحص...';
  } else {
    checkUpdateBtn.disabled = false;
    checkUpdateBtn.textContent = '🔄 فحص التحديثات';
  }
}

checkUpdateBtn.addEventListener('click', async () => {
  if (currentUpdateState && currentUpdateState.status === 'downloaded') {
    window.timerAPI.installUpdateNow();
    return;
  }
  await window.timerAPI.checkForUpdates();
});

window.timerAPI.onUpdateStatus(renderUpdateState);
window.timerAPI.getUpdateState().then(renderUpdateState).catch(() => {});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    window.timerAPI.closeSettings();
  }
});

// تهيئة الشاشة وتحميل الإعدادات
populateCities();
renderPickers();

Promise.all([window.timerAPI.getConfig(), window.timerAPI.getAppSettings()]).then(
  ([cfg, appCfg]) => {
    if (cfg) {
      standMinsInput.value = cfg.standMinutes;
      rewardMinsInput.value = cfg.rewardMinutes;
      breakMinsInput.value = cfg.breakMinutes || 15;
      currentRewards = Array.isArray(cfg.rewards) ? cfg.rewards : [];
      renderRewardsList();
    }

    if (appCfg) {
      if (appCfg.salawat) {
        salawatEnabledChk.checked = appCfg.salawat.enabled !== false;
        salawatEveryInput.value = appCfg.salawat.everyMinutes || 30;
      }
      if (appCfg.prayer) {
        prayerEnabledChk.checked = appCfg.prayer.enabled !== false;
        adhkarEnabledChk.checked = appCfg.prayer.adhkarEnabled !== false;
        prayerCitySelect.value = appCfg.prayer.cityId || 'tenth_of_ramadan';
        prayerBeforeInput.value =
          appCfg.prayer.remindBeforeMinutes !== undefined
            ? appCfg.prayer.remindBeforeMinutes
            : 10;
        prayerFollowUpInput.value =
          appCfg.prayer.followUpAfterMinutes !== undefined
            ? appCfg.prayer.followUpAfterMinutes
            : 20;
        prayerOffsets = { ...(appCfg.prayer.offsets || {}) };
      }
      if (appCfg.ui) {
        themeModeSelect.value = appCfg.ui.theme || 'auto';
        animationsEnabledChk.checked = appCfg.ui.animations !== false;
        resetAnimSelect.value = appCfg.ui.resetAnim === 'sweep' ? 'sweep' : 'stomp';
        trayShapeSelect.value = appCfg.ui.trayShape === 'oct' ? 'oct' : 'hex';
        trayFinishSelect.value =
          ['brass', 'emerald', 'desert', 'sinai', 'cream', 'night'].includes(appCfg.ui.trayFinish)
            ? (appCfg.ui.trayFinish === 'cream'
                ? 'desert'
                : appCfg.ui.trayFinish === 'night'
                  ? 'emerald'
                  : appCfg.ui.trayFinish)
            : 'brass';
        characterGenderSelect.value = appCfg.ui.characterGender === 'girl' ? 'girl' : 'boy';
        if (buddyNameInput) {
          buddyNameInput.value = typeof appCfg.ui.buddyName === 'string' ? appCfg.ui.buddyName : '';
          syncBuddyNameTag(buddyNameInput.value);
        }
        if (buddyEnergySelect) {
          buddyEnergySelect.value =
            appCfg.ui.buddyEnergy === 'calm' || appCfg.ui.buddyEnergy === 'still'
              ? appCfg.ui.buddyEnergy
              : 'lively';
        }
        if (buddyOutfitSelect) {
          buddyOutfitSelect.value =
            appCfg.ui.buddyOutfit === 'home' || appCfg.ui.buddyOutfit === 'street'
              ? appCfg.ui.buddyOutfit
              : 'casual';
        }
        if (buddyColorSelect) {
          buddyColorSelect.value = ['teal', 'navy', 'burgundy', 'olive', 'plum', 'charcoal'].includes(appCfg.ui.buddyColor)
            ? appCfg.ui.buddyColor
            : 'teal';
        }
        if (tooltipLangSelect) {
          tooltipLangSelect.value = appCfg.ui.tooltipLang === 'en' ? 'en' : 'ar';
        }
        alwaysOnTopChk.checked = appCfg.ui.alwaysOnTop !== false;
        openAtLoginChk.checked = appCfg.ui.openAtLogin !== false;
      }
    }

    syncVisualPillsFromSelects();
    if (settingsBuddyPreview && appCfg && appCfg.ui) {
      if (typeof window.setAhwagiGender === 'function') {
        window.setAhwagiGender(settingsBuddyPreview, appCfg.ui.characterGender === 'girl' ? 'girl' : 'boy');
      }
      if (typeof window.setAhwagiStyle === 'function') {
        window.setAhwagiStyle(settingsBuddyPreview, appCfg.ui.buddyOutfit || 'casual');
      }
      if (typeof window.setAhwagiColor === 'function') {
        window.setAhwagiColor(settingsBuddyPreview, appCfg.ui.buddyColor || 'teal');
      }
    }
    renderPrayerOffsetsPreview();
  }
);

if (window.timerAPI.getJourney) {
  window.timerAPI.getJourney().then((j) => {
    if (j) syncSinaiFinishLock(j.unlockedFinishes);
  }).catch(() => {});
}
if (window.timerAPI.onJourneyUpdate) {
  window.timerAPI.onJourneyUpdate((j) => {
    if (j) syncSinaiFinishLock(j.unlockedFinishes);
  });
}
