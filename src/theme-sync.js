/**
 * src/theme-sync.js
 * -----------------------------------------------------------------------------
 * يزامن الوضع النهاري / الليلي مع العملية الرئيسية ويملأ شريط الزينة (مثلثات) تلقائياً.
 */
(function initThemeSync() {
  function applyAppTheme(info) {
    const resolved = info && info.resolvedTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.classList.toggle('night', resolved === 'dark');
    window.__appThemeState = info || { themeMode: 'auto', resolvedTheme: resolved, animations: true };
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

  window.applyAppTheme = applyAppTheme;
  window.populateBunting = populateBunting;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', populateBunting);
  } else {
    populateBunting();
  }

  if (window.timerAPI && typeof window.timerAPI.getTheme === 'function') {
    window.timerAPI.getTheme().then(applyAppTheme).catch(() => {});
  }
  if (window.timerAPI && typeof window.timerAPI.onThemeUpdate === 'function') {
    window.timerAPI.onThemeUpdate(applyAppTheme);
  }
})();
