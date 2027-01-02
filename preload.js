/**
 * preload.js
 * -----------------------------------------------------------------------------
 * حلقة الوصل الآمنة بين الواجهات (Renderer) والعملية الرئيسية (Main Process).
 */

const { contextBridge, ipcRenderer } = require('electron');

function subscribe(channel, callback) {
  const listener = (_event, payload) => callback(payload);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('timerAPI', {
  // --- دوال التايمر والودجت ---
  getState: () => ipcRenderer.invoke('timer:get-state'),
  onTimerUpdate: (cb) => subscribe('timer:update', cb),
  togglePause: () => ipcRenderer.send('timer:toggle-pause'),
  resetTimer: () => ipcRenderer.send('timer:reset'),
  startBreak: (payload) => ipcRenderer.send('timer:start-break', payload),
  stopBreak: () => ipcRenderer.send('timer:stop-break'),
  hideWidget: () => ipcRenderer.send('widget:hide'),
  quitApp: () => ipcRenderer.send('app:quit'),
  setMiniMode: (mini) => ipcRenderer.send('widget:set-mini-mode', mini),
  setTodoExpanded: (expanded) => ipcRenderer.send('widget:set-todo-expanded', expanded),
  setWidgetMenuOpen: (open) => ipcRenderer.send('widget:set-menu-open', open),
  resetWidgetPosition: () => ipcRenderer.send('widget:reset-position'),
  onResetAnim: (cb) => subscribe('timer:reset-anim', cb),
  onWidgetCelebrate: (cb) => subscribe('widget:celebrate', cb),
  onMiniPeek: (cb) => subscribe('widget:mini-peek', cb),
  onMiniHover: (cb) => subscribe('widget:mini-hover', cb),
  onShowStartupDua: (cb) => subscribe('widget:show-startup-dua', cb),
  completeStartupDua: () => ipcRenderer.send('startup:dua-done'),
  openSettings: () => ipcRenderer.send('settings:open'),
  minimizeSettings: () => ipcRenderer.send('settings:minimize'),
  openRewardsFile: () => ipcRenderer.send('config:open'),

  // --- دوال التحديث التلقائي (GitHub Releases) ---
  getUpdateState: () => ipcRenderer.invoke('updater:get-state'),
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  installUpdateNow: () => ipcRenderer.send('updater:install'),
  onUpdateStatus: (cb) => subscribe('updater:status', cb),

  // --- دوال المظهر والوضع الليلي ---
  getTheme: () => ipcRenderer.invoke('ui:get-theme'),
  toggleTheme: () => ipcRenderer.invoke('ui:toggle-theme'),
  toggleAlwaysOnTop: () => ipcRenderer.invoke('ui:toggle-always-on-top'),
  onThemeUpdate: (cb) => subscribe('ui:theme-update', cb),

  // --- دوال قائمة مهام الشغل ومؤقت المهمة ---
  getTasks: () => ipcRenderer.invoke('tasks:get'),
  addTask: (name, mins, reward = null, dateKey = null, category = '') =>
    ipcRenderer.invoke('tasks:add', { name, mins, reward, dateKey, category }),
  addSubtask: (taskId, text) =>
    ipcRenderer.invoke('tasks:add-subtask', { taskId, text }),
  toggleSubtask: (taskId, subId, done) =>
    ipcRenderer.invoke('tasks:toggle-subtask', { taskId, subId, done }),
  deleteSubtask: (taskId, subId) =>
    ipcRenderer.invoke('tasks:delete-subtask', { taskId, subId }),
  startTaskTimer: (id) => ipcRenderer.invoke('tasks:start-timer', id),
  stopTaskTimer: () => ipcRenderer.invoke('tasks:stop-timer'),
  extendTask: (id, extraMins = 10) =>
    ipcRenderer.invoke('tasks:extend', { id, extraMins }),
  finishTask: (id) => ipcRenderer.invoke('tasks:finish', id),
  deleteTask: (id, dateKey = null) => ipcRenderer.invoke('tasks:delete', { id, dateKey }),
  clearTasks: () => ipcRenderer.invoke('tasks:clear'),
  onTasksUpdate: (cb) => subscribe('tasks:update', cb),

  // --- دوال نافذة التنبيه والمكافآت والأذكار ---
  getPopupData: () => ipcRenderer.invoke('popup:get-data'),
  onPopupData: (cb) => subscribe('popup:data', cb),
  getAnotherReward: () => ipcRenderer.invoke('popup:another-reward'),
  getRewardsList: () => ipcRenderer.invoke('popup:get-rewards-list'),
  markAdhkarDone: (period) => ipcRenderer.invoke('adhkar:mark-done', period),
  getAdhkarLibrary: () => ipcRenderer.invoke('adhkar:get-library'),
  closePopup: () => ipcRenderer.send('popup:close'),
  snoozeStand: (mins = 5) => ipcRenderer.send('stand:snooze', mins),

  // --- دوال إعدادات المكافآت + مواعيد الصلاة والأذكار ---
  getConfig: () => ipcRenderer.invoke('config:get'),
  saveConfig: (config) => ipcRenderer.invoke('config:save', config),
  onConfigUpdate: (cb) => subscribe('config:update', cb),
  closeSettings: () => ipcRenderer.send('settings:close'),

  getAppSettings: () => ipcRenderer.invoke('app-settings:get'),
  saveAppSettings: (settings) => ipcRenderer.invoke('app-settings:save', settings),
  getPrayerInfo: () => ipcRenderer.invoke('prayer:get-info'),
  previewPrayerSchedule: (prayerSettings) =>
    ipcRenderer.invoke('prayer:preview', prayerSettings),
  snoozePrayerFollowUp: (dateKey, prayerKey, mins = 15) =>
    ipcRenderer.send('prayer:snooze-followup', { dateKey, prayerKey, mins }),
  onPrayerUpdate: (cb) => subscribe('prayer:update', cb),

  // --- دوال عداد الصلاة على النبي ﷺ الجانبي ---
  completeSalawat: (count) => ipcRenderer.send('salawat:complete', count),
  closeSalawat: () => ipcRenderer.send('salawat:close'),

  // --- دوال رسالة بداية اليوم وتشيك الصلاة ("صليت؟") ---
  getWelcomeData: () => ipcRenderer.invoke('welcome:get-data'),
  closeWelcome: () => ipcRenderer.send('welcome:close'),

  // --- دوال الملاحظات والتذكيرات (Notes & Reminders) ---
  getNotes: () => ipcRenderer.invoke('notes:get'),
  addNote: (payload) => ipcRenderer.invoke('notes:add', payload),
  updateNote: (payload) => ipcRenderer.invoke('notes:update', payload),
  deleteNote: (id) => ipcRenderer.invoke('notes:delete', id),
  snoozeNoteReminder: (id, mins = 10) =>
    ipcRenderer.send('notes:snooze-reminder', { id, mins }),
  ackNoteReminder: (id) => ipcRenderer.send('notes:ack-reminder', id),
  openNotes: (opts = null) => ipcRenderer.send('notes:open', opts),
  minimizeNotes: () => ipcRenderer.send('notes:minimize'),
  closeNotes: () => ipcRenderer.send('notes:close'),
  onNotesUpdate: (cb) => subscribe('notes:update', cb),
  onNotesFocusEdit: (cb) => subscribe('notes:focus-edit', cb),

  // --- دوال الداشبورد الأسبوعي، سجل الأيام (Checkbox)، والجزء الديني ---
  openDashboard: (opts = null) => ipcRenderer.send('dashboard:open', opts),
  onDashboardSwitchTab: (cb) => subscribe('dashboard:switch-tab', cb),
  minimizeDashboard: () => ipcRenderer.send('dashboard:minimize'),
  closeDashboard: () => ipcRenderer.send('dashboard:close'),
  getWeeklySummary: (weekOffset = 0) =>
    ipcRenderer.invoke('journal:get-weekly', weekOffset),
  getDaySnapshot: (dateKey) => ipcRenderer.invoke('journal:get-day', dateKey),
  togglePrayer: (dateKey, prayerKey, done) =>
    ipcRenderer.invoke('journal:toggle-prayer', { dateKey, prayerKey, done }),
  toggleReligiousTask: (dateKey, templateId, done) =>
    ipcRenderer.invoke('journal:toggle-religious', { dateKey, templateId, done }),
  toggleDayTask: (dateKey, taskId, done) =>
    ipcRenderer.invoke('journal:toggle-task', { dateKey, taskId, done }),
  renameTask: (dateKey, taskId, name) =>
    ipcRenderer.invoke('tasks:rename', { dateKey, taskId, name }),
  addReligiousTemplate: (name) =>
    ipcRenderer.invoke('journal:add-religious-template', name),
  renameReligiousTemplate: (id, name) =>
    ipcRenderer.invoke('journal:rename-religious-template', { id, name }),
  deleteReligiousTemplate: (id) =>
    ipcRenderer.invoke('journal:delete-religious-template', id),
  getWeeklyGoal: () => ipcRenderer.invoke('journal:get-weekly-goal'),
  saveWeeklyGoal: (goal) => ipcRenderer.invoke('journal:save-weekly-goal', goal),
  onWeeklyGoalUpdate: (cb) => subscribe('weekly-goal:update', cb),
  onJournalUpdate: (cb) => subscribe('journal:update', cb),

  // --- دوال رحلة سَعْي وجواز السفر ومتجر الإنجاز ---
  getJourney: () => ipcRenderer.invoke('journey:get'),
  buyJourneyItem: (itemId) => ipcRenderer.invoke('journey:buy', itemId),
  equipJourneyTitle: (titleText) => ipcRenderer.invoke('journey:equip-title', titleText),
  savePassportPng: (dataUrl) => ipcRenderer.invoke('journey:save-passport-png', dataUrl),
  onJourneyUpdate: (cb) => subscribe('journey:update', cb),
});
