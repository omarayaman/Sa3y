/**
 * src/theme-sync.js
 * -----------------------------------------------------------------------------
 * يزامن الوضع النهاري / الليلي مع العملية الرئيسية، ويملأ شريط الزينة،
 * ويستبدل تلميحات الويندوز البيضاء الافتراضية (title) بتلميحات عائمة أنيقة
 * تدعم العربية (بخط Cairo/Dubai الناعم) والإنجليزية.
 */
(function initThemeSync() {
  function applyAppTheme(info) {
    const resolved = info && info.resolvedTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.classList.toggle('night', resolved === 'dark');
    window.__appThemeState = info || {
      themeMode: 'auto',
      resolvedTheme: resolved,
      animations: true,
      buddyName: '',
      buddyEnergy: 'lively',
      buddyOutfit: 'casual',
      buddyColor: 'teal',
      tooltipLang: 'ar',
    };
    window.dispatchEvent(new CustomEvent('app-theme-change', { detail: window.__appThemeState }));
  }

  function populateBunting() {
    const colors = ['#e2457a', '#f6c945', '#3a9a4a', '#1f7f7a', '#c8382e'];
    document.querySelectorAll('.bunting-triangles').forEach((bar) => {
      if (bar.childElementCount > 0) return;
      const count = parseInt(bar.getAttribute('data-count') || '30', 10) || 30;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const flag = document.createElement('i');
        flag.style.background = colors[i % colors.length];
        frag.appendChild(flag);
      }
      bar.appendChild(frag);
    });
  }

  const AR_TO_EN = {
    'القائمة': 'Menu & Options',
    'القائمة والخيارات': 'Menu & Options',
    'إيقاف مؤقت / استكمال': 'Pause / Resume',
    'إيقاف مؤقت أو استكمال': 'Pause / Resume',
    'الوضع المصغّر (Ctrl+M)': 'Mini Mode (Ctrl+M)',
    'تصغير للوضع العائم (Ctrl+M)': 'Mini Mode (Ctrl+M)',
    'اسحب التايمر لأي مكان على الشاشة': 'Drag compass anywhere',
    'اسحب التايمر لأي مكان': 'Drag compass anywhere',
    'اسحب البوصلة لأي مكان': 'Drag compass anywhere',
    'اسحب لتحريك التايمر': 'Drag to move compass',
    'اسحب لتحريك البوصلة': 'Drag to move compass',
    'مهام اليوم ووردك': "Today's Stations & Wird",
    'مهام النهاردة ووردك اليومي': "Today's Stations & Daily Wird",
    'محطات النهاردة ووردك اليومي': "Today's Stations & Daily Wird",
    'إنهاء الاستراحة والرجوع للشغل': 'End Oasis Break & Resume',
    'إنهاء الاستراحة والرجوع للتركيز': 'End Oasis Break & Resume',
    'إنهاء الواحة والرجوع للرحلة': 'End Oasis Break & Resume',
    'سلسلة أيامك المتواصلة': 'Daily Journey Streak',
    'سلسلة أيامك المتواصلة 🔥': 'Daily Journey Streak 🔥',
    'إغلاق': 'Close',
    'تصغير لشريط المهام': 'Minimize',
    'تبديل الوضع الليلي/النهاري': 'Toggle Dark / Light',
    'الأسبوع اللي فات': 'Previous Week',
    'الأسبوع الجاي': 'Next Week',
    'مسح مهام الشغل والبدء من جديد': 'Start Fresh Journey Day',
    'مسح محطات اليوم والبدء من جديد': 'Start Fresh Journey Day',
    'يوم جديد': 'Start Fresh Day',
    'تكبير التايمر': 'Expand Compass',
    'تكبير البوصلة': 'Expand Compass',
    'اسحب لأي مكان على الشاشة · دبل كليك لتكبير التايمر': 'Drag to move · Double-click to expand',
    'اسحب للتحريك · دبل كليك للتكبير': 'Drag to move · Double-click to expand',
    'إضافة المهمة': 'Add Station',
    'إضافة المحطة': 'Add Station',
    'إيقاف مؤقت': 'Pause',
    'إعادة العدّ من البداية': 'Reset Counter',
    'تسجيل كمنجز في ورد اليوم': 'Mark as Done',
    'علّم إن الهدف اتحقق': 'Mark Goal Achieved',
    'افتح لوحة الإنجاز وعدّل هدف الأسبوع': 'Edit Weekly Goal',
    'افتح سجل الرحلة وعدّل هدف الأسبوع': 'Open Journey Log & Weekly Goal',
    'افتح خريطة الرحلة وجواز السفر': 'Open Journey Map & Passport',
    'فتح ملف rewards.txt في محرر النصوص': 'Open rewards.txt',
  };

  function initCustomTooltips() {
    let tipEl = null;
    let activeTarget = null;
    let showTimer = null;

    function ensureTipEl() {
      if (!tipEl && document.body) {
        tipEl = document.createElement('div');
        tipEl.id = 'sa3yTooltip';
        tipEl.className = 'sa3y-tooltip';
        tipEl.setAttribute('role', 'tooltip');
        tipEl.setAttribute('aria-hidden', 'true');
        document.body.appendChild(tipEl);
      }
      return tipEl;
    }

    function migrateTitle(el) {
      if (!el || !el.hasAttribute || !el.hasAttribute('title')) return;
      const t = (el.getAttribute('title') || '').trim();
      if (t && !el.hasAttribute('data-tip')) {
        el.setAttribute('data-tip', t);
      }
      el.removeAttribute('title');
    }

    function migrateAll(root) {
      if (!root || !root.querySelectorAll) return;
      root.querySelectorAll('[title]').forEach(migrateTitle);
    }

    function getTipLang() {
      return window.__appThemeState && window.__appThemeState.tooltipLang === 'en' ? 'en' : 'ar';
    }

    function resolveTipText(el) {
      const lang = getTipLang();
      const ar = (el.getAttribute('data-tip') || '').trim();
      const en = (el.getAttribute('data-tip-en') || '').trim();
      if (lang === 'en') {
        return { lang: 'en', text: en || AR_TO_EN[ar] || ar };
      }
      return { lang: 'ar', text: ar || en };
    }

    function hideTooltip() {
      clearTimeout(showTimer);
      showTimer = null;
      activeTarget = null;
      if (tipEl) {
        tipEl.classList.remove('is-visible');
        tipEl.setAttribute('aria-hidden', 'true');
      }
    }

    function positionTooltip(target) {
      const el = ensureTipEl();
      if (!el || !target) return;
      if (document.body.classList.contains('menu-open')) {
        hideTooltip();
        return;
      }

      const { lang, text } = resolveTipText(target);
      if (!text) {
        hideTooltip();
        return;
      }

      el.textContent = text;
      el.dir = lang === 'en' ? 'ltr' : 'rtl';
      el.classList.toggle('is-en', lang === 'en');
      el.classList.remove('is-bottom');

      // Measure off-screen without flicker
      el.style.left = '-9999px';
      el.style.top = '-9999px';

      const rect = target.getBoundingClientRect();
      const tipW = el.offsetWidth || 80;
      const tipH = el.offsetHeight || 28;
      const vw = window.innerWidth || 436;
      const vh = window.innerHeight || 266;
      const gap = 9;
      const pad = 6;

      let placeBottom = false;
      let top = rect.top - tipH - gap;
      if (top < pad) {
        placeBottom = true;
        top = rect.bottom + gap;
      }
      if (top + tipH > vh - pad) {
        top = Math.max(pad, vh - tipH - pad);
      }

      const targetCx = rect.left + rect.width / 2;
      let left = targetCx - tipW / 2;
      left = Math.max(pad, Math.min(vw - tipW - pad, left));

      const arrowX = Math.max(10, Math.min(tipW - 10, targetCx - left));
      el.style.setProperty('--arrow-x', `${Math.round(arrowX)}px`);
      el.style.left = `${Math.round(left)}px`;
      el.style.top = `${Math.round(top)}px`;
      el.classList.toggle('is-bottom', placeBottom);
      el.setAttribute('aria-hidden', 'false');
      el.classList.add('is-visible');
    }

    function scheduleShow(target, immediate = false) {
      clearTimeout(showTimer);
      activeTarget = target;
      if (immediate) {
        positionTooltip(target);
      } else {
        showTimer = setTimeout(() => {
          if (activeTarget === target) positionTooltip(target);
        }, 90);
      }
    }

    function findTipTarget(node) {
      let cur = node && node.nodeType === 1 ? node : node && node.parentElement;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        if (cur.hasAttribute && cur.hasAttribute('title')) {
          migrateTitle(cur);
        }
        if (cur.hasAttribute && (cur.hasAttribute('data-tip') || cur.hasAttribute('data-tip-en'))) {
          return cur;
        }
        cur = cur.parentElement;
      }
      return null;
    }

    document.addEventListener('mouseover', (e) => {
      const target = findTipTarget(e.target);
      if (!target) {
        if (activeTarget) hideTooltip();
        return;
      }
      if (target !== activeTarget) {
        scheduleShow(target);
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (!activeTarget) return;
      const related = e.relatedTarget;
      if (related && activeTarget.contains(related)) return;
      const nextTarget = findTipTarget(related);
      if (nextTarget !== activeTarget) {
        hideTooltip();
      }
    });

    document.addEventListener('focusin', (e) => {
      const target = findTipTarget(e.target);
      if (target) scheduleShow(target);
    });

    document.addEventListener('focusout', hideTooltip);
    document.addEventListener('pointerdown', hideTooltip);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hideTooltip();
    });
    window.addEventListener('blur', hideTooltip);
    window.addEventListener('resize', hideTooltip);
    window.addEventListener('app-theme-change', () => {
      if (activeTarget && tipEl && tipEl.classList.contains('is-visible')) {
        positionTooltip(activeTarget);
      }
    });

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        ensureTipEl();
        migrateAll(document);
      });
    } else {
      ensureTipEl();
      migrateAll(document);
    }

    window.__sa3yTooltip = {
      showFor: (el) => scheduleShow(el, true),
      hide: hideTooltip,
      migrateAll,
    };
  }

  window.applyAppTheme = applyAppTheme;
  window.populateBunting = populateBunting;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', populateBunting);
  } else {
    populateBunting();
  }

  initCustomTooltips();

  if (window.timerAPI && typeof window.timerAPI.getTheme === 'function') {
    window.timerAPI.getTheme().then(applyAppTheme).catch(() => {});
  }
  if (window.timerAPI && typeof window.timerAPI.onThemeUpdate === 'function') {
    window.timerAPI.onThemeUpdate(applyAppTheme);
  }
})();
