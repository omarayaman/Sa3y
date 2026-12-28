/**
 * src/updater.js
 * -----------------------------------------------------------------------------
 * نظام التحديث التلقائي عبر GitHub Releases (omarayaman/Sa3y) باستخدام electron-updater.
 * يشتغل فقط في النسخة المثبّتة (NSIS Setup)، مش في وضع التطوير أو الـ Portable.
 */

const INITIAL_CHECK_DELAY_MS = 20 * 1000;
const PERIODIC_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // كل 6 ساعات

function createUpdater({
  app,
  dialog,
  Notification,
  onStateChange = () => {},
  onBeforeInstall = () => {},
}) {
  let autoUpdater = null;
  try {
    ({ autoUpdater } = require('electron-updater'));
  } catch (_err) {
    autoUpdater = null;
  }

  const currentVersion = app && typeof app.getVersion === 'function' ? app.getVersion() : '0.0.0';
  const isSupported = Boolean(
    autoUpdater && app && app.isPackaged && !process.env.PORTABLE_EXECUTABLE_DIR
  );

  let isManualCheck = false;
  let initialTimer = null;
  let intervalTimer = null;
  let lastProgressBroadcast = -1;

  const state = {
    supported: isSupported,
    status: 'idle', // idle | checking | available | downloading | downloaded | up-to-date | error
    currentVersion,
    latestVersion: null,
    progress: 0,
    message: isSupported ? '' : 'التحديث التلقائي شغّال في النسخة المثبّتة (Setup) فقط',
  };

  function emitState() {
    onStateChange({ ...state });
  }

  function showQuietNotification(title, body) {
    if (!Notification || typeof Notification.isSupported !== 'function') return;
    if (!Notification.isSupported()) return;
    try {
      new Notification({ title, body, silent: true }).show();
    } catch (_err) {}
  }

  function installNow() {
    if (!isSupported || !autoUpdater || state.status !== 'downloaded') {
      return false;
    }
    try {
      onBeforeInstall();
      autoUpdater.quitAndInstall(false, true);
      return true;
    } catch (err) {
      console.error('[updater] quitAndInstall failed:', err);
      return false;
    }
  }

  if (isSupported && autoUpdater) {
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.allowPrerelease = false;

    autoUpdater.on('checking-for-update', () => {
      state.status = 'checking';
      state.message = 'جاري فحص التحديثات...';
      emitState();
    });

    autoUpdater.on('update-available', (info) => {
      const nextVer = info && info.version ? String(info.version) : '';
      state.status = 'available';
      state.latestVersion = nextVer || null;
      state.progress = 0;
      state.message = nextVer
        ? `فيه تحديث جديد (v${nextVer}) — جاري التحميل في الخلفية...`
        : 'فيه تحديث جديد — جاري التحميل في الخلفية...';
      lastProgressBroadcast = -1;
      emitState();
      showQuietNotification(
        'تحديث جديد — قهوة الشغل ☕',
        state.message
      );
    });

    autoUpdater.on('download-progress', (prog) => {
      const pct = Math.max(0, Math.min(100, Math.round((prog && prog.percent) || 0)));
      state.status = 'downloading';
      state.progress = pct;
      state.message = `جاري تحميل التحديث (${pct}%)...`;
      // تقليل التحديثات المتكررة للـ Tray والواجهة
      if (pct === 100 || pct - lastProgressBroadcast >= 5 || lastProgressBroadcast === -1) {
        lastProgressBroadcast = pct;
        emitState();
      }
    });

    autoUpdater.on('update-downloaded', (info) => {
      const nextVer = (info && info.version ? String(info.version) : state.latestVersion) || '';
      state.status = 'downloaded';
      state.latestVersion = nextVer || null;
      state.progress = 100;
      state.message = nextVer
        ? `الإصدار v${nextVer} جاهز للتثبيت — أعد التشغيل`
        : 'التحديث جاهز للتثبيت — أعد التشغيل';
      isManualCheck = false;
      emitState();

      if (dialog && typeof dialog.showMessageBox === 'function') {
        dialog
          .showMessageBox({
            type: 'info',
            title: 'تحديث جديد جاهز — قهوة الشغل',
            message: nextVer
              ? `الإصدار v${nextVer} اتحمّل وجاهز للتثبيت ☕`
              : 'التحديث الجديد اتحمّل وجاهز للتثبيت ☕',
            detail: 'سجل صلواتك وطلباتك ومكافآتك محفوظين زي ما هما.',
            buttons: ['تثبيت وإعادة تشغيل دلوقتي', 'بعدين (مع قفل البرنامج)'],
            defaultId: 0,
            cancelId: 1,
          })
          .then((res) => {
            if (res && res.response === 0) {
              installNow();
            }
          })
          .catch(() => {});
      }
    });

    autoUpdater.on('update-not-available', () => {
      const manual = isManualCheck;
      isManualCheck = false;
      state.status = 'up-to-date';
      state.progress = 0;
      state.message = `أنت على أحدث إصدار (v${currentVersion}) ✓`;
      emitState();

      if (manual && dialog && typeof dialog.showMessageBox === 'function') {
        dialog
          .showMessageBox({
            type: 'info',
            title: 'فحص التحديثات — قهوة الشغل',
            message: `أنت على أحدث إصدار (v${currentVersion}) ✓`,
            detail: 'مفيش تحديثات جديدة حالياً على GitHub Releases.',
            buttons: ['تمام'],
          })
          .catch(() => {});
      }
    });

    autoUpdater.on('error', (err) => {
      const manual = isManualCheck;
      isManualCheck = false;
      console.error('[updater] error:', err && err.message ? err.message : err);
      state.status = 'error';
      state.message = 'تعذّر فحص التحديثات حالياً';
      emitState();

      if (manual && dialog && typeof dialog.showMessageBox === 'function') {
        dialog
          .showMessageBox({
            type: 'warning',
            title: 'فحص التحديثات — قهوة الشغل',
            message: 'تعذّر فحص التحديثات حالياً',
            detail: 'تأكد من الاتصال بالإنترنت أو إن فيه إصدار مرفوع على GitHub Releases (omarayaman/Sa3y).',
            buttons: ['تمام'],
          })
          .catch(() => {});
      }
    });
  }

  async function checkForUpdates(manual = false) {
    if (!isSupported || !autoUpdater) {
      if (manual && dialog && typeof dialog.showMessageBox === 'function') {
        dialog
          .showMessageBox({
            type: 'info',
            title: 'فحص التحديثات — قهوة الشغل',
            message: `الإصدار الحالي: v${currentVersion}`,
            detail: 'التحديث التلقائي شغّال فقط في النسخة المثبّتة من ملف Setup (مش في وضع التطوير أو الـ Portable).',
            buttons: ['تمام'],
          })
          .catch(() => {});
      }
      return { ok: false, reason: 'not-installed', currentVersion };
    }

    if (state.status === 'downloaded') {
      if (manual) installNow();
      return { ok: true, status: 'downloaded', currentVersion, latestVersion: state.latestVersion };
    }

    if (state.status === 'checking' || state.status === 'downloading') {
      return { ok: true, status: state.status, currentVersion };
    }

    isManualCheck = Boolean(manual);
    try {
      await autoUpdater.checkForUpdates();
      return { ok: true, status: state.status, currentVersion };
    } catch (err) {
      isManualCheck = false;
      console.error('[updater] checkForUpdates failed:', err && err.message ? err.message : err);
      return { ok: false, reason: 'error', currentVersion };
    }
  }

  function start() {
    if (!isSupported) return;
    if (initialTimer || intervalTimer) return;

    initialTimer = setTimeout(() => {
      initialTimer = null;
      checkForUpdates(false);
    }, INITIAL_CHECK_DELAY_MS);

    intervalTimer = setInterval(() => {
      checkForUpdates(false);
    }, PERIODIC_CHECK_INTERVAL_MS);
  }

  function stop() {
    if (initialTimer) {
      clearTimeout(initialTimer);
      initialTimer = null;
    }
    if (intervalTimer) {
      clearInterval(intervalTimer);
      intervalTimer = null;
    }
  }

  function getState() {
    return { ...state };
  }

  function getTrayMenuItem() {
    if (state.status === 'downloaded') {
      return {
        label: `✨ تثبيت التحديث وإعادة التشغيل${state.latestVersion ? ` (v${state.latestVersion})` : ''}`,
        click: () => installNow(),
      };
    }
    if (state.status === 'downloading') {
      return {
        label: `⬇ جاري تحميل التحديث (${state.progress}%)...`,
        enabled: false,
      };
    }
    if (state.status === 'checking') {
      return {
        label: '⏳ جاري فحص التحديثات...',
        enabled: false,
      };
    }
    return {
      label: `🔄 فحص التحديثات (v${currentVersion})`,
      click: () => checkForUpdates(true),
    };
  }

  return {
    start,
    stop,
    checkForUpdates,
    installNow,
    getState,
    getTrayMenuItem,
  };
}

module.exports = { createUpdater };
