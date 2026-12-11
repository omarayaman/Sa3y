/**
 * src/tasks-store.js
 * -----------------------------------------------------------------------------
 * مسؤول عن حفظ وقراءة قائمة المهام اليومية على جهازك في ملف JSON
 * داخل مجلد بيانات المستخدم (userData) عشان المهام تفضل موجودة حتى لو قفلت التطبيق.
 */

const path = require('path');
const { writeJsonAtomicSync, readJsonWithBackupSync } = require('./atomic-fs');

/**
 * يرجع مسار ملف المهام tasks.json داخل مجلد بيانات التطبيق على ويندوز
 * @param {Electron.App} app
 * @returns {string}
 */
function getTasksPath(app) {
  return path.join(app.getPath('userData'), 'tasks.json');
}

/**
 * يقرأ المهام المحفوظة من القرص بأمان (متوافق مع المهام القديمة والجديدة)
 * @param {string} filePath
 * @returns {Array<{id: string, name: string, mins: number, remainingSec: number, done: boolean, reward: null | {title: string, sub: string, icon: string, color: string}}>}
 */
function loadTasks(filePath) {
  const readResult = readJsonWithBackupSync(filePath);
  const parsed = readResult.data;
  if ((readResult.status !== 'ok' && readResult.status !== 'recovered') || !Array.isArray(parsed)) {
    return [];
  }

  return parsed
    .filter((t) => t && typeof t.name === 'string' && t.name.trim())
    .map((t, index) => {
      const mins = Math.max(1, Number(t.mins) || 60);
      const hasRemaining =
        typeof t.remainingSec === 'number' &&
        Number.isFinite(t.remainingSec) &&
        t.remainingSec >= 0;
      const remainingSec = hasRemaining ? Math.round(t.remainingSec) : mins * 60;

      let reward = null;
      if (t.reward && typeof t.reward.title === 'string' && t.reward.title.trim()) {
        reward = {
          title: t.reward.title.trim(),
          sub: String(t.reward.sub || '').trim(),
          icon: String(t.reward.icon || 'gift'),
          color: String(t.reward.color || 'purple'),
        };
      }

      return {
        id: String(t.id || `${Date.now()}-${index}`),
        name: t.name.trim(),
        mins,
        remainingSec,
        done: Boolean(t.done),
        reward,
      };
    });
}

/**
 * يحفظ قائمة المهام على القرص بصيغة JSON منسقة
 * @param {string} filePath
 * @param {Array} tasks
 */
function saveTasks(filePath, tasks) {
  const clean = Array.isArray(tasks) ? tasks : [];
  writeJsonAtomicSync(filePath, clean, { backup: true });
}

module.exports = {
  getTasksPath,
  loadTasks,
  saveTasks,
};
