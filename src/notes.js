/**
 * src/notes.js
 * -----------------------------------------------------------------------------
 * بورد الملاحظات والتذكيرات المستقل — «ملاحظات سَعْي»
 * - يستخدم createElement + textContent فقط لمنع أي XSS
 * - بحث فوري، فلاتر، تثبيت، 4 ألوان ورق لاصق، وتذكير بالوقت
 */

const notesSummaryBadge = document.getElementById('notesSummaryBadge');
const minNotesBtn = document.getElementById('minNotesBtn');
const closeNotesBtn = document.getElementById('closeNotesBtn');

const notesSearchInput = document.getElementById('notesSearchInput');
const notesFilterRow = document.getElementById('notesFilterRow');
const newNoteToggleBtn = document.getElementById('newNoteToggleBtn');

const noteEditorPanel = document.getElementById('noteEditorPanel');
const noteEditorHeading = document.getElementById('noteEditorHeading');
const notePinToggleBtn = document.getElementById('notePinToggleBtn');
const noteTitleInput = document.getElementById('noteTitleInput');
const noteBodyInput = document.getElementById('noteBodyInput');
const editorColorRow = document.getElementById('editorColorRow');
const editorRemChips = document.getElementById('editorRemChips');
const noteReminderInput = document.getElementById('noteReminderInput');
const noteEditorError = document.getElementById('noteEditorError');
const cancelNoteBtn = document.getElementById('cancelNoteBtn');
const saveNoteBtn = document.getElementById('saveNoteBtn');

const notesBoardGrid = document.getElementById('notesBoardGrid');

const VALID_COLORS = ['butter', 'mint', 'peach', 'lavender'];

let allNotes = [];
let activeFilter = 'all';
let searchQuery = '';

let editingNoteId = null;
let editorColor = 'butter';
let editorPinned = false;

function toLocalDateTimeValue(ms) {
  if (!ms || !Number.isFinite(ms)) return '';
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatReminderLabel(note) {
  if (!note || !note.reminderAt) return null;
  if (note.reminderFired) {
    return { text: '✓ تم التذكير', cls: 'fired' };
  }
  const diffMs = note.reminderAt - Date.now();
  const dt = new Date(note.reminderAt);
  const hh = dt.getHours();
  const mm = String(dt.getMinutes()).padStart(2, '0');
  const h12 = hh % 12 || 12;
  const suffix = hh >= 12 ? 'م' : 'ص';
  const timeStr = `${h12}:${mm} ${suffix}`;

  if (diffMs <= 0) {
    return { text: `⏰ الآن · ${timeStr}`, cls: 'soon' };
  }
  const mins = Math.ceil(diffMs / 60000);
  if (mins < 60) {
    return { text: `⏰ بعد ${mins} د`, cls: mins <= 15 ? 'soon' : 'upcoming' };
  }
  const hrs = Math.round(mins / 60);
  if (hrs < 24) {
    return { text: `⏰ بعد ${hrs} س · ${timeStr}`, cls: 'upcoming' };
  }
  const day = dt.getDate();
  const mon = dt.getMonth() + 1;
  return { text: `⏰ ${day}/${mon} · ${timeStr}`, cls: 'upcoming' };
}

function formatDateShort(ms) {
  if (!ms) return '';
  const d = new Date(ms);
  const hh = d.getHours();
  const mm = String(d.getMinutes()).padStart(2, '0');
  const h12 = hh % 12 || 12;
  const suffix = hh >= 12 ? 'م' : 'ص';
  return `${d.getDate()}/${d.getMonth() + 1} · ${h12}:${mm} ${suffix}`;
}

function syncEditorUI() {
  notePinToggleBtn.classList.toggle('active', editorPinned);
  notePinToggleBtn.setAttribute('aria-pressed', String(editorPinned));
  notePinToggleBtn.textContent = editorPinned ? '📌 مثبّتة بالأعلى ✓' : '📌 تثبيت بالأعلى';

  editorColorRow.querySelectorAll('.editor-color-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.color === editorColor);
  });
}

function syncRemChipSelection(activeKey) {
  editorRemChips.querySelectorAll('.editor-rem-chip').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.rem === activeKey);
  });
}

function openEditor(note = null) {
  noteEditorError.textContent = '';
  if (note) {
    editingNoteId = note.id;
    noteEditorHeading.textContent = '✏️ تعديل الملاحظة';
    noteTitleInput.value = note.title || '';
    noteBodyInput.value = note.body || '';
    editorColor = VALID_COLORS.includes(note.color) ? note.color : 'butter';
    editorPinned = Boolean(note.pinned);
    noteReminderInput.value = note.reminderAt ? toLocalDateTimeValue(note.reminderAt) : '';
    syncRemChipSelection(note.reminderAt ? '__custom__' : '');
  } else {
    editingNoteId = null;
    noteEditorHeading.textContent = '✨ ملاحظة جديدة';
    noteTitleInput.value = '';
    noteBodyInput.value = '';
    editorColor = 'butter';
    editorPinned = false;
    noteReminderInput.value = '';
    syncRemChipSelection('');
  }
  syncEditorUI();
  noteEditorPanel.style.display = 'flex';
  noteTitleInput.focus();
}

function closeEditor() {
  noteEditorPanel.style.display = 'none';
  noteEditorError.textContent = '';
  editingNoteId = null;
}

function applyReminderChip(key) {
  if (!key) {
    noteReminderInput.value = '';
    syncRemChipSelection('');
    return;
  }
  if (key === 'tomorrow9') {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    noteReminderInput.value = toLocalDateTimeValue(d.getTime());
    syncRemChipSelection('tomorrow9');
    return;
  }
  const mins = parseInt(key, 10);
  if (Number.isFinite(mins) && mins > 0) {
    noteReminderInput.value = toLocalDateTimeValue(Date.now() + mins * 60000);
    syncRemChipSelection(key);
  }
}

async function handleSaveNote() {
  noteEditorError.textContent = '';
  const title = noteTitleInput.value.trim();
  const body = noteBodyInput.value.trimEnd();
  if (!title && !body.trim()) {
    noteEditorError.textContent = 'اكتب عنوان أو نص للملاحظة الأول';
    noteBodyInput.focus();
    return;
  }

  let reminderAt = null;
  if (noteReminderInput.value) {
    const parsed = new Date(noteReminderInput.value).getTime();
    if (!Number.isFinite(parsed) || parsed <= 0) {
      noteEditorError.textContent = 'اختار وقت تذكير صحيح';
      return;
    }
    reminderAt = Math.round(parsed);
  }

  const payload = {
    title,
    body,
    color: editorColor,
    pinned: editorPinned,
    reminderAt,
  };

  let res;
  if (editingNoteId) {
    res = await window.timerAPI.updateNote({ id: editingNoteId, ...payload });
  } else {
    res = await window.timerAPI.addNote(payload);
  }

  if (res && res.ok) {
    closeEditor();
    if (Array.isArray(res.notes)) renderBoard(res.notes);
  } else {
    noteEditorError.textContent = (res && res.error) || 'حصل خطأ أثناء الحفظ';
  }
}

function getFilteredNotes() {
  const q = searchQuery.trim().toLowerCase();
  return allNotes.filter((n) => {
    if (activeFilter === 'pinned' && !n.pinned) return false;
    if (activeFilter === 'reminders' && !(n.reminderAt && !n.reminderFired)) return false;
    if (q) {
      const hay = `${n.title || ''} ${n.body || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderSummary() {
  const total = allNotes.length;
  const activeRems = allNotes.filter((n) => n.reminderAt && !n.reminderFired).length;
  const countText = total === 1 ? 'ملاحظة واحدة' : `${total} ملاحظات`;
  const remText = activeRems > 0 ? ` · ${activeRems} تذكير نشط` : '';
  notesSummaryBadge.textContent = countText + remText;
}

function renderBoard(notes) {
  if (Array.isArray(notes)) {
    allNotes = notes;
  }
  renderSummary();

  const list = getFilteredNotes();
  notesBoardGrid.innerHTML = '';

  if (list.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'notes-empty-state';
    const icon = document.createElement('div');
    icon.className = 'notes-empty-icon';
    icon.textContent = '📌';
    const txt = document.createElement('div');
    txt.textContent =
      allNotes.length === 0
        ? 'لوحتك فاضية دلوقتي — دوس «+ ملاحظة جديدة» وابدأ سجّل أفكارك وتذكيراتك!'
        : 'مفيش ملاحظات مطابقة للبحث أو الفلتر الحالي';
    empty.appendChild(icon);
    empty.appendChild(txt);
    notesBoardGrid.appendChild(empty);
    return;
  }

  list.forEach((n) => {
    const safeColor = VALID_COLORS.includes(n.color) ? n.color : 'butter';
    const card = document.createElement('article');
    card.className = `sticky-board-card note-color-${safeColor}${n.pinned ? ' is-pinned' : ''}`;

    const head = document.createElement('div');
    head.className = 'sticky-card-head';

    const titleEl = document.createElement('h3');
    titleEl.className = 'sticky-card-title';
    titleEl.textContent = n.title || 'ملاحظة سريعة';
    head.appendChild(titleEl);

    if (n.pinned) {
      const pinMark = document.createElement('span');
      pinMark.className = 'sticky-pin-mark';
      pinMark.title = 'مثبّتة';
      pinMark.textContent = '📌';
      head.appendChild(pinMark);
    }

    card.appendChild(head);

    if (n.body && n.body.trim()) {
      const bodyEl = document.createElement('div');
      bodyEl.className = 'sticky-card-body';
      bodyEl.textContent = n.body;
      card.appendChild(bodyEl);
    }

    const metaRow = document.createElement('div');
    metaRow.className = 'sticky-card-meta';

    const remInfo = formatReminderLabel(n);
    if (remInfo) {
      const remBadge = document.createElement('span');
      remBadge.className = `note-rem-badge ${remInfo.cls}`;
      remBadge.textContent = remInfo.text;
      metaRow.appendChild(remBadge);
    }

    const dateSpan = document.createElement('span');
    dateSpan.className = 'sticky-card-date';
    dateSpan.textContent = formatDateShort(n.updatedAt || n.createdAt);
    metaRow.appendChild(dateSpan);

    card.appendChild(metaRow);

    const actions = document.createElement('div');
    actions.className = 'sticky-card-actions';

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = `sticky-act-btn${n.pinned ? ' is-active' : ''}`;
    pinBtn.textContent = n.pinned ? '📌 فك التثبيت' : '📌 تثبيت';
    pinBtn.addEventListener('click', () => {
      window.timerAPI.updateNote({ id: n.id, pinned: !n.pinned });
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'sticky-act-btn';
    editBtn.textContent = '✏️ تعديل';
    editBtn.addEventListener('click', () => openEditor(n));

    const quickRemBtn = document.createElement('button');
    quickRemBtn.type = 'button';
    quickRemBtn.className = 'sticky-act-btn';
    quickRemBtn.textContent = '⏰ +15 د';
    quickRemBtn.title = 'اضبط تذكير بعد 15 دقيقة';
    quickRemBtn.addEventListener('click', () => {
      window.timerAPI.updateNote({
        id: n.id,
        reminderAt: Date.now() + 15 * 60000,
        reminderFired: false,
      });
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'sticky-act-btn danger';
    delBtn.textContent = '🗑 حذف';
    delBtn.addEventListener('click', () => {
      window.timerAPI.deleteNote(n.id);
      if (editingNoteId === n.id) closeEditor();
    });

    actions.appendChild(pinBtn);
    actions.appendChild(editBtn);
    actions.appendChild(quickRemBtn);
    actions.appendChild(delBtn);

    card.appendChild(actions);
    notesBoardGrid.appendChild(card);
  });
}

// الأحداث
minNotesBtn.addEventListener('click', () => window.timerAPI.minimizeNotes());
closeNotesBtn.addEventListener('click', () => window.timerAPI.closeNotes());

newNoteToggleBtn.addEventListener('click', () => {
  if (noteEditorPanel.style.display !== 'none' && !editingNoteId) {
    closeEditor();
  } else {
    openEditor(null);
  }
});

cancelNoteBtn.addEventListener('click', closeEditor);
saveNoteBtn.addEventListener('click', handleSaveNote);

notePinToggleBtn.addEventListener('click', () => {
  editorPinned = !editorPinned;
  syncEditorUI();
});

editorColorRow.addEventListener('click', (e) => {
  const pill = e.target.closest('.editor-color-pill[data-color]');
  if (!pill) return;
  editorColor = pill.dataset.color;
  syncEditorUI();
});

editorRemChips.addEventListener('click', (e) => {
  const chip = e.target.closest('.editor-rem-chip');
  if (!chip) return;
  applyReminderChip(chip.dataset.rem || '');
});

noteReminderInput.addEventListener('input', () => {
  syncRemChipSelection(noteReminderInput.value ? '__custom__' : '');
});

notesSearchInput.addEventListener('input', () => {
  searchQuery = notesSearchInput.value || '';
  renderBoard();
});

notesFilterRow.addEventListener('click', (e) => {
  const btn = e.target.closest('.notes-filter-btn[data-filter]');
  if (!btn) return;
  activeFilter = btn.dataset.filter;
  notesFilterRow.querySelectorAll('.notes-filter-btn').forEach((el) => {
    el.classList.toggle('active', el === btn);
  });
  renderBoard();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (noteEditorPanel.style.display !== 'none') {
      closeEditor();
    } else {
      window.timerAPI.closeNotes();
    }
  } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && noteEditorPanel.style.display !== 'none') {
    handleSaveNote();
  }
});

window.timerAPI.onNotesUpdate((notes) => renderBoard(notes));
window.timerAPI.onNotesFocusEdit((editId) => {
  const found = allNotes.find((n) => n.id === editId);
  if (found) openEditor(found);
});

window.timerAPI.getNotes().then((notes) => {
  renderBoard(Array.isArray(notes) ? notes : []);
});

// تحديث العداد النسبي للتذكيرات كل 30 ثانية
setInterval(() => {
  if (allNotes.some((n) => n.reminderAt && !n.reminderFired)) {
    renderBoard();
  }
}, 30000);
