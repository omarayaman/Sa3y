/**
 * src/notes-store.js
 * -----------------------------------------------------------------------------
 * مخزن ملاحظات وتذكيرات «سَعْي» (notes.json):
 * - حفظ آمن (atomic write + backup) باستخدام atomic-fs
 * - يدعم الألوان الأربعة، التثبيت، وميعاد التذكير
 */

const path = require('path');
const { writeJsonAtomicSync, readJsonWithBackupSync } = require('./atomic-fs');

const VALID_NOTE_COLORS = ['butter', 'mint', 'peach', 'lavender'];
const MAX_NOTES = 200;

function getNotesPath(app) {
  return path.join(app.getPath('userData'), 'notes.json');
}

function sanitizeNote(raw, idx = 0) {
  if (!raw || typeof raw !== 'object') return null;

  const title = String(raw.title || '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 80);

  const body = String(raw.body || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trimEnd()
    .slice(0, 2000);

  if (!title && !body.trim()) return null;

  const rawColor = typeof raw.color === 'string' ? raw.color.trim() : '';
  const color = VALID_NOTE_COLORS.includes(rawColor) ? rawColor : 'butter';

  const now = Date.now();
  const rawRem = raw.reminderAt;
  const parsedRem = rawRem === null || rawRem === undefined || rawRem === '' ? NaN : Number(rawRem);
  const reminderAt = Number.isFinite(parsedRem) && parsedRem > 0 ? Math.round(parsedRem) : null;
  const reminderFired = reminderAt === null ? false : Boolean(raw.reminderFired);

  const rawCreated = Number(raw.createdAt);
  const createdAt = Number.isFinite(rawCreated) && rawCreated > 0 ? Math.round(rawCreated) : now;
  const rawUpdated = Number(raw.updatedAt);
  const updatedAt = Number.isFinite(rawUpdated) && rawUpdated > 0 ? Math.round(rawUpdated) : createdAt;

  const rawId = typeof raw.id === 'string' ? raw.id.trim() : '';
  const id =
    rawId && rawId.length <= 80
      ? rawId
      : `note-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`;

  return {
    id,
    title,
    body,
    color,
    pinned: Boolean(raw.pinned),
    reminderAt,
    reminderFired,
    createdAt,
    updatedAt,
  };
}

function sortNotes(list) {
  const arr = Array.isArray(list) ? list.slice() : [];
  return arr.sort((a, b) => {
    const pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
    if (pinDiff !== 0) return pinDiff;

    const aActiveRem = Boolean(a.reminderAt && !a.reminderFired);
    const bActiveRem = Boolean(b.reminderAt && !b.reminderFired);
    if (aActiveRem && bActiveRem) {
      return a.reminderAt - b.reminderAt;
    }
    if (aActiveRem !== bActiveRem) {
      return aActiveRem ? -1 : 1;
    }

    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });
}

function normalizeNotesList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const out = [];
  for (let i = 0; i < rawList.length; i++) {
    const clean = sanitizeNote(rawList[i], i);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    out.push(clean);
  }
  return sortNotes(out).slice(0, MAX_NOTES);
}

function loadNotes(filePath) {
  const readResult = readJsonWithBackupSync(filePath);
  if (
    (readResult.status === 'ok' || readResult.status === 'recovered') &&
    readResult.data &&
    typeof readResult.data === 'object'
  ) {
    const notes = normalizeNotesList(readResult.data.notes);
    return { notes };
  }
  return { notes: [] };
}

function saveNotes(filePath, notes) {
  const clean = normalizeNotesList(notes);
  writeJsonAtomicSync(filePath, { notes: clean }, { backup: true });
  return clean;
}

module.exports = {
  VALID_NOTE_COLORS,
  MAX_NOTES,
  getNotesPath,
  sanitizeNote,
  sortNotes,
  loadNotes,
  saveNotes,
};
