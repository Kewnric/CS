/* ============================================================
   BRAIN TODO — a Task card of its own
   ------------------------------------------------------------
   Insert > Task (or right-click the canvas > Add Task, or double-click the
   canvas after making one). A card for one thing to do, instead of a note
   with a timer on it:

     ☐ Title                                   ⚑
       Details (optional, a line or a few)
       [To do]  [Due today 5:00 PM]
       ▶ 24:59 ─────────  25m                   (its timer, optional)
       Steps 2 / 5 ─────
         ☑ step  ☐ step …
       + Add a step                     ⏱  ≡

   - The round box (or the status chip's last step) marks it done; done by
     hand or when its timer runs out, the arrows from it start the next
     task's timer, exactly as a note with a timer did (brain-tasks.js).
   - Status: To do → Doing → Done. Doing starts its timer if it has one.
   - Priority flag: none, low, medium, high (click to change).
   - Due: a date and a time ("Due in 40m", "Due tomorrow 9:00 AM",
     "Overdue · 2h" in red). When one comes due while the app is open, a
     chime and a toast say so, once.
   - Steps: a checklist with a count and a bar; double-click to rename.
   - Timer: the same engine as a note's (task = { dur, state, … }), drawn
     inside the card instead of floating above it; a linked Time range sets
     its length like any note's.
   - The Tasks panel (sidebar button) lists every task on every canvas:
     overdue, today, upcoming, no date, done; click one to go to it.
   - A note with a timer can be turned into a Task card (its menu's Timer
     box): first line the title, a list below it the steps, the rest details.

   DATA: todo = { title, note?, pri? (1-3), due? (epoch ms), dueSeen?, doing?,
                  subs?: [{ id, t, ok? }] }
         on a note with no text; done is the note's own `checked` (with
         checkedAt), the timer its own `task`.
   Every change is one undo step, saved at once, the card redrawn in place.
   ============================================================ */

const BRAIN_TODO_MAX_SUBS = 100;
const BRAIN_TODO_MAX_LEN = 200;        // a title or a step
const BRAIN_TODO_NOTE_MAX = 1000;      // details
const BRAIN_TODO_RECENT_MS = 10 * 60000;   // a due time passed longer ago than this (app closed) is not announced
const BRAIN_TODO_PRI = ['', 'Low', 'Medium', 'High'];

let _btkTimer = 0;       // the live bits (timer digits, due chips) repainted while a card is on screen
let _btkDueTimer = 0;    // the next due reminder, app-wide
let _btkPopFor = null;   // { id, kind: 'due' | 'dur' } the open popover is for
let _btkPanelTimer = 0;
let _btkPanelView = 'open';

const _BTK_SVG = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 22V4"/><path d="M4 4h13l-2.5 4L17 12H4"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2h4"/><path d="M12 14l3-3"/><circle cx="12" cy="14" r="8"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" fill="currentColor"/></svg>',
  reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="6" height="6" rx="1"/><path d="m3 17 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>'
};

/* ── Time words (no DOM) ──────────────────────────────────────── */

/** "5:00 PM" -- always 12-hour. */
function _btkClock(d) {
  const h = d.getHours(), m = d.getMinutes();
  return (h % 12 || 12) + ':' + String(m).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM');
}

/** Midnight at the start of d's day, as epoch ms. */
function _btkDay(t) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** "5m", "3h", "1h 20m", "4d". */
function brainTodoSpan(ms) {
  const m = Math.max(0, Math.round(ms / 60000));
  if (m < 60) return m + 'm';
  const h = Math.floor(m / 60), r = m % 60;
  if (h < 3 && r) return h + 'h ' + r + 'm';
  if (h < 48) return h + 'h';
  return Math.floor(h / 24) + 'd';
}

const _BTK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const _BTK_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "today 5:00 PM", "tomorrow 9:00 AM", "Fri 9:00 AM", "Dec 20, 9:00 AM", "Jan 3, 2028, 9:00 AM". */
function brainTodoWhen(due, now) {
  const d = new Date(due), today = _btkDay(now);
  const days = Math.round((_btkDay(due) - today) / 86400000);
  const clock = _btkClock(d);
  if (days === 0) return 'today ' + clock;
  if (days === 1) return 'tomorrow ' + clock;
  if (days === -1) return 'yesterday ' + clock;
  if (days > 1 && days < 7) return _BTK_DAYS[d.getDay()] + ' ' + clock;
  const year = d.getFullYear() !== new Date(now).getFullYear() ? ', ' + d.getFullYear() : '';
  return _BTK_MONTHS[d.getMonth()] + ' ' + d.getDate() + year + ', ' + clock;
}

/**
 * The due chip: { state, text }.
 *   over   past due and not done: "Overdue · 2h"
 *   soon   within the hour: "Due in 40m"
 *   today  later today: "Due today 5:00 PM"
 *   later  any later day: "Due tomorrow 9:00 AM"
 *   done   finished: "Was due today 5:00 PM"
 */
function brainTodoDue(due, now, done) {
  if (!(due > 0)) return null;
  if (done) return { state: 'done', text: 'Was due ' + brainTodoWhen(due, now) };
  const diff = due - now;
  if (diff < 0) return { state: 'over', text: 'Overdue · ' + brainTodoSpan(-diff) };
  if (diff < 3600000) return { state: 'soon', text: 'Due in ' + brainTodoSpan(Math.max(60000, diff)) };
  if (_btkDay(due) === _btkDay(now)) return { state: 'today', text: 'Due ' + brainTodoWhen(due, now) };
  return { state: 'later', text: 'Due ' + brainTodoWhen(due, now) };
}

/** The popover's quick picks that are still ahead: [{ k, label, t }]. */
function brainTodoQuick(now) {
  const at = (dayOffset, h, m) => {
    const d = new Date(now);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(h, m || 0, 0, 0);
    return d.getTime();
  };
  const hour = Math.ceil((now + 3600000) / 300000) * 300000;   // in an hour, on a 5-minute mark
  const out = [{ k: 'hour', label: 'In 1 hour', t: hour }];
  if (at(0, 17) > now + 15 * 60000) out.push({ k: 'today', label: 'Today 5:00 PM', t: at(0, 17) });
  if (at(0, 21) > now + 15 * 60000) out.push({ k: 'tonight', label: 'Tonight 9:00 PM', t: at(0, 21) });
  out.push({ k: 'tomorrow', label: 'Tomorrow 9:00 AM', t: at(1, 9) });
  const d = new Date(now);
  const toMonday = ((8 - d.getDay()) % 7) || 7;
  out.push({ k: 'week', label: 'Next Monday 9:00 AM', t: at(toMonday, 9) });
  return out;
}

/** Where a task stands: 'done', 'doing' (its timer running or paused, or marked Doing) or 'todo'. */
function brainTodoStatus(n) {
  if (!n || !n.todo) return 'todo';
  if (n.checked) return 'done';
  const s = n.task && n.task.state;
  if (s === 'running' || s === 'paused' || n.todo.doing) return 'doing';
  return 'todo';
}

/** { total, ok } of its steps. */
function brainTodoSubStats(todo) {
  const subs = (todo && todo.subs) || [];
  return { total: subs.length, ok: subs.filter(s => s.ok).length };
}

function _btkId() {
  return 'ts_' + (typeof generateId === 'function' ? generateId() : Math.random().toString(36).slice(2, 10));
}

function _btkClean(text, max) {
  return String(text == null ? '' : text).replace(/\s+/g, ' ').trim().slice(0, max);
}

/** Add steps (one per line); how many went in. */
function brainTodoAddSubs(todo, text) {
  const names = String(text == null ? '' : text).split(/\r?\n/).map(s => _btkClean(s, BRAIN_TODO_MAX_LEN)).filter(Boolean);
  if (!todo.subs) todo.subs = [];
  const room = Math.max(0, BRAIN_TODO_MAX_SUBS - todo.subs.length);
  names.slice(0, room).forEach(t => todo.subs.push({ id: _btkId(), t }));
  if (!todo.subs.length) delete todo.subs;
  return Math.min(names.length, room);
}

/**
 * A note's text as a task: its first line the title, the list under it the
 * steps ("- x", "* x", "• x", "1. x", "[ ] x", "[x] x" ticked), the rest
 * the details.
 */
function brainTodoFromText(text) {
  const lines = String(text || '').split('\n').map(s => s.trim());
  const first = lines.findIndex(Boolean);
  const todo = { title: first < 0 ? 'Task' : _btkClean(lines[first].replace(/^#+\s*/, ''), BRAIN_TODO_MAX_LEN) || 'Task' };
  const subs = [], rest = [];
  lines.slice(first + 1).forEach(l => {
    if (!l) { if (rest.length) rest.push(''); return; }
    const m = l.match(/^(?:[-*•]\s+|\d+[.)]\s+)?\[([ xX✓])\]\s*(.+)$/) || l.match(/^(?:[-*•]|\d+[.)])\s+()(.+)$/);
    if (m) subs.push({ id: _btkId(), t: _btkClean(m[2], BRAIN_TODO_MAX_LEN), ok: /[xX✓]/.test(m[1] || '') });
    else rest.push(l);
  });
  subs.forEach(s => { if (!s.ok) delete s.ok; });
  if (subs.length) todo.subs = subs.slice(0, BRAIN_TODO_MAX_SUBS);
  const note = rest.join('\n').trim().slice(0, BRAIN_TODO_NOTE_MAX);
  if (note) todo.note = note;
  return todo;
}

/* ── Making one ───────────────────────────────────────────────── */

function brainTodoInsert(x, y) {
  if (typeof vizClosePopups === 'function') vizClosePopups();
  brainPushUndo();
  _brainEnsureVersion();
  const placed = x != null && y != null;
  const c = document.getElementById('viz-canvas-container');
  const r = c ? c.getBoundingClientRect() : { width: 800, height: 600 };
  const node = {
    id: 'bn_' + generateId(), commentContent: '', color: null,
    x: Math.round(placed ? x : (r.width / 2 - brain.pan.x) / brain.zoom - 140),
    y: Math.round(placed ? y : (r.height / 2 - brain.pan.y) / brain.zoom - 70),
    todo: { title: 'Task' }
  };
  if (typeof brainRememberKind === 'function') brainRememberKind(node);   // the next double-click makes another
  const look = typeof _brainLastStyle === 'function' ? _brainLastStyle() : {};
  ['color', 'bg', 'textColor'].forEach(k => { if (look[k] != null) node[k] = look[k]; });
  brain.nodes.push(node);
  brain.selectedNodeId = node.id;
  brainRenderCanvas(); brainSaveCurrentVersion();
  setTimeout(() => brainTodoRename(node.id), 0);   // ready for its name
  return node;
}

function brainCtxAddTodo() {
  brainHideAllMenus();
  brainTodoInsert(brain.contextPos && brain.contextPos.x, brain.contextPos && brain.contextPos.y);
}

/** Notes with a timer (or any plain notes) become Task cards: same place, links, timer and check. */
function brainTodoConvert(nodes) {
  const ok = nodes.filter(n => n && !n.todo && !n.time && !n.wallet && !n.cash && !n.pack && !n.shape && !n.ref);
  const pics = ok.filter(n => Array.isArray(n.images) && n.images.length);
  const go = ok.filter(n => !pics.includes(n));
  if (pics.length && typeof toast === 'function') toast('A note with pictures stays a note: a Task card has no room for them.', { type: 'info' });
  if (!go.length) return 0;
  brainPushUndo();
  go.forEach(n => {
    n.todo = brainTodoFromText(n.commentContent);
    n.commentContent = '';
    delete n.codeLang;
    if (n.task && n.task.state === 'running') n.todo.doing = true;
  });
  brainRenderCanvas(); brainSaveCurrentVersion();
  brainTodoAfter();
  return go.length;
}

/** The note menu's Timer box: Turn into a Task card. */
function brainCtxTodoFromNote() {
  const targets = typeof brainCtxTargets === 'function' ? brainCtxTargets() : [];
  brainHideAllMenus();
  const n = brainTodoConvert(targets);
  if (n && typeof toast === 'function') toast(n === 1 ? 'Now a Task card.' : n + ' notes are now Task cards.', { type: 'success' });
}

/* ── Drawing ──────────────────────────────────────────────────── */

const _BTK_STATUS = { todo: 'To do', doing: 'Doing', done: 'Done' };

function _btkTimerHTML(n) {
  const t = n.task;
  if (!t) return '';
  const left = typeof brainTaskLeft === 'function' ? brainTaskLeft(t) : t.dur;
  const frac = t.dur > 0 ? Math.min(1, left / t.dur) : 0;
  const running = t.state === 'running';
  const label = t.state === 'done' ? 'Done' : (typeof brainTaskFmt === 'function' ? brainTaskFmt(left) : String(Math.round(left)));
  const play = running ? 'Pause' : t.state === 'paused' ? 'Resume' : t.state === 'done' ? 'Run again' : 'Start';
  const mins = Math.round(t.dur / 60);
  const durText = t.dur % 60 ? brainTaskFmt(t.dur) : (mins >= 60 && mins % 60 === 0 ? mins / 60 + 'h' : mins + 'm');
  return `<div class="btk-timer" data-state="${t.state}" role="timer">`
    + `<button type="button" class="btk-play btk-ctl" title="${play}" aria-label="${play}">${running ? _BTK_SVG.pause : t.state === 'done' ? _BTK_SVG.reset : _BTK_SVG.play}</button>`
    + `<span class="btk-time">${label}</span>`
    + `<span class="btk-tbar" aria-hidden="true"><i style="width:${(frac * 100).toFixed(2)}%"></i></span>`
    + `<button type="button" class="btk-dur btk-ctl" title="Change the time">${durText}</button>`
    + (t.state !== 'idle' ? `<button type="button" class="btk-treset btk-ctl" title="Back to the start" aria-label="Reset the timer">${_BTK_SVG.reset}</button>` : '')
    + '</div>';
}

function _btkSubHTML(s) {
  const t = escapeHTML(s.t);
  return `<li class="btk-sub${s.ok ? ' is-ok' : ''}" data-sub="${s.id}">`
    + `<button type="button" class="btk-sbox btk-ctl" role="checkbox" aria-checked="${!!s.ok}" aria-label="Done: ${t}">${_BTK_SVG.check}</button>`
    + `<span class="btk-st btk-ctl" title="Double-click to rename">${t}</span>`
    + `<button type="button" class="btk-sx btk-ctl" title="Remove this step" aria-label="Remove ${t}">${_BTK_SVG.x}</button></li>`;
}

function _btkInner(n, now) {
  const td = n.todo;
  const status = brainTodoStatus(n);
  const done = status === 'done';
  const pri = td.pri > 0 ? Math.min(3, td.pri) : 0;
  const due = brainTodoDue(td.due, now == null ? Date.now() : now, done);
  const subs = brainTodoSubStats(td);
  const statusWord = status === 'doing' && n.task && n.task.state === 'paused' ? 'Paused' : _BTK_STATUS[status];
  const next = { todo: n.task ? 'Start it (and its timer)' : 'Mark it as being done', doing: 'Mark it done', done: 'Back to do' }[status];
  let html = `<div class="btk-head">`
    + `<button type="button" class="btk-check btk-ctl" role="checkbox" aria-checked="${done}" aria-label="Done" title="${done ? 'Done: click to undo' : 'Mark it done'}">${_BTK_SVG.check}</button>`
    + `<button type="button" class="btk-title btk-ctl" title="Click to rename">${escapeHTML(td.title || 'Task')}</button>`
    + `<button type="button" class="btk-pri btk-ctl" data-pri="${pri}" title="Priority: ${pri ? BRAIN_TODO_PRI[pri] : 'none'} (click to change)" aria-label="Priority: ${pri ? BRAIN_TODO_PRI[pri] : 'none'}">${_BTK_SVG.flag}</button></div>`;
  if (td.note) html += `<button type="button" class="btk-note btk-ctl" title="Click to edit">${escapeHTML(td.note)}</button>`;
  html += `<div class="btk-meta"><button type="button" class="btk-status btk-ctl" data-s="${status}" title="${next}">${statusWord}</button>`
    + (due ? `<button type="button" class="btk-due btk-ctl is-${due.state}" title="Change the due date">${_BTK_SVG.cal}<span>${escapeHTML(due.text)}</span></button>`
      : `<button type="button" class="btk-due btk-ctl is-none" title="Set a due date and time">${_BTK_SVG.cal}<span>Due date</span></button>`)
    + '</div>';
  html += _btkTimerHTML(n);
  if (subs.total) {
    html += `<div class="btk-subs-head"><span>Steps</span><span class="btk-subs-count">${subs.ok} / ${subs.total}</span></div>`
      + `<div class="btk-bar" aria-hidden="true"><i style="width:${(subs.ok / subs.total * 100).toFixed(1)}%"></i></div>`
      + `<ul class="btk-subs">${td.subs.map(_btkSubHTML).join('')}</ul>`;
  }
  html += `<div class="btk-foot"><span class="btk-plus">${_BTK_SVG.plus}</span>`
    + `<input class="btk-add btk-ctl" type="text" maxlength="${BRAIN_TODO_MAX_LEN}" placeholder="Add a step, Enter" aria-label="Add a step">`
    + (n.task ? '' : `<button type="button" class="btk-addtimer btk-ctl" title="Give it a timer" aria-label="Add a timer">${_BTK_SVG.timer}</button>`)
    + (td.note ? '' : `<button type="button" class="btk-addnote btk-ctl" title="Add details" aria-label="Add details">${_BTK_SVG.note}</button>`)
    + '</div>';
  return html;
}

function _btkRootClass(n) {
  const st = brainTodoStatus(n);
  const pri = n.todo.pri > 0 ? Math.min(3, n.todo.pri) : 0;
  const over = st !== 'done' && n.todo.due > 0 && n.todo.due < Date.now();
  return `btk is-${st}${pri ? ' pri-' + pri : ''}${over ? ' is-over' : ''}`;
}

/** A Task card, inside its note's body (brainRenderCanvas). */
function brainTodoBodyHTML(node) {
  return `<div class="${_btkRootClass(node)}" data-btk="${node.id}">${_btkInner(node)}</div>`;
}

/** Its card on a rendered note (brainRenderCanvas). */
function brainTodoDecorate(el, node) {
  el.classList.add('is-todo');
  const root = el.querySelector('.btk');
  if (root) _btkBind(root, node.id);
  _btkLiveSchedule();
}

function _btkNode(id) { return brain.nodes.find(n => n.id === id && n.todo); }

function _btkEl(id) {
  return document.querySelector(`#viz-nodes-layer > .viz-node[data-node-id="${id}"]`);
}

/** Redraw one card in place; a card sized by hand grows only to fit. */
function brainTodoRepaint(id, focus) {
  const node = _btkNode(id), el = _btkEl(id);
  const root = el && el.querySelector('.btk');
  if (!node || !root) return;
  el._liveEditAt = performance.now();   // a card that grows is not a resize by hand
  root.className = _btkRootClass(node);
  root.innerHTML = _btkInner(node);
  const inner = el.querySelector('.viz-node-inner');
  if (inner && node.userSized && node.h && typeof vizFitNoteHeight === 'function' && vizFitNoteHeight(inner)) node.h = inner.offsetHeight;
  if (typeof brainUpdateSVGLinks === 'function') brainUpdateSVGLinks();
  if (focus === 'add') { const a = root.querySelector('.btk-add'); if (a) a.focus({ preventScroll: true }); }
  _btkLiveSchedule();
}

/** After any change: reminders, the panel. */
function brainTodoAfter() {
  brainTodoScheduleDue();
  brainTodoPanelRefresh();
}

/** One change on a copy of the card's todo: one undo step, saved, redrawn. False when nothing changed. */
function _btkChange(id, fn, focus) {
  const node = _btkNode(id);
  if (!node) return false;
  const copy = JSON.parse(JSON.stringify(node.todo));
  if (fn(copy, node) === false) return false;
  brainPushUndo();
  node.todo = copy;
  brainTodoRepaint(id, focus);
  brainSaveCurrentVersion();
  brainTodoAfter();
  return true;
}

/* ── Acting on a card ─────────────────────────────────────────── */

/** Done or not. Done by hand finishes its timer and starts what its arrows lead to (brain-tasks.js). */
function brainTodoSetDone(id, on) {
  const n = _btkNode(id);
  if (!n || !!n.checked === !!on) return false;
  brainPushUndo();
  const started = [];
  if (on) {
    n.checked = true;
    n.checkedAt = Date.now();
    delete n.todo.doing;
    if (typeof brainTaskFinishNow === 'function') started.push(...brainTaskFinishNow(n));
  } else {
    delete n.checked;
    delete n.todo.doing;
    if (typeof brainTaskUndone === 'function') brainTaskUndone(n);
  }
  brainRenderCanvas();
  brainSaveCurrentVersion();
  if (on) {
    const el = _btkEl(id), box = el && el.querySelector('.btk-check');
    if (box) { box.classList.add('is-pop'); setTimeout(() => box.classList.remove('is-pop'), 500); }
  }
  if (started.length && typeof brainTaskPulses === 'function') brainTaskPulses(started);
  if (typeof _btSchedule === 'function') _btSchedule();
  brainTodoAfter();
  return true;
}

/** The status chip: To do → Doing (its timer starts) → Done → To do. */
function brainTodoAdvance(id) {
  const n = _btkNode(id);
  if (!n) return;
  const s = brainTodoStatus(n);
  if (s === 'done') { brainTodoSetDone(id, false); return; }
  if (s === 'doing') { brainTodoSetDone(id, true); return; }
  if (n.task && n.task.state !== 'running' && typeof brainTaskPlay === 'function') { brainTaskPlay(id); brainTodoAfter(); return; }
  _btkChange(id, td => { td.doing = true; });
}

function brainTodoCyclePri(id) {
  return _btkChange(id, td => {
    const next = ((td.pri || 0) + 1) % 4;
    if (next) td.pri = next; else delete td.pri;
  });
}

function brainTodoSetDue(id, due) {
  return _btkChange(id, td => {
    const v = due > 0 ? Math.round(due / 60000) * 60000 : 0;
    if ((td.due || 0) === v) return false;
    if (v) td.due = v; else delete td.due;
    delete td.dueSeen;   // a new time is announced again when it comes
  });
}

function brainTodoToggleSub(id, subId) {
  return _btkChange(id, td => {
    const s = (td.subs || []).find(x => x.id === subId);
    if (!s) return false;
    if (s.ok) delete s.ok; else s.ok = true;
  });
}

function brainTodoRemoveSub(id, subId) {
  return _btkChange(id, td => {
    const at = (td.subs || []).findIndex(x => x.id === subId);
    if (at < 0) return false;
    td.subs.splice(at, 1);
    if (!td.subs.length) delete td.subs;
  });
}

function _btkAddSubs(id, text) {
  if (!String(text || '').trim()) return false;
  return _btkChange(id, td => brainTodoAddSubs(td, text) > 0 ? undefined : false, 'add');
}

/** Type over the title, the details or a step in place. Enter (Ctrl+Enter for details) or a click away keeps it; Esc does not. */
function _btkEdit(id, what, subId) {
  const node = _btkNode(id), el = _btkEl(id);
  const root = el && el.querySelector('.btk');
  if (!node || !root || root.querySelector('.btk-edit')) return;
  let target = what === 'title' ? root.querySelector('.btk-title')
    : what === 'note' ? root.querySelector('.btk-note')
    : root.querySelector(`.btk-sub[data-sub="${subId}"] > .btk-st`);
  const sub = what === 'sub' ? (node.todo.subs || []).find(s => s.id === subId) : null;
  if (what === 'sub' && !sub) return;
  const was = what === 'title' ? (node.todo.title || '') : what === 'note' ? (node.todo.note || '') : sub.t;
  const multi = what === 'note';
  const input = document.createElement(multi ? 'textarea' : 'input');
  if (!multi) input.type = 'text';
  input.className = 'btk-edit btk-ctl is-' + what;
  input.maxLength = multi ? BRAIN_TODO_NOTE_MAX : BRAIN_TODO_MAX_LEN;
  input.value = was;
  if (multi) { input.rows = Math.min(8, Math.max(2, was.split('\n').length + 1)); input.placeholder = 'Details: what, where, why'; }
  input.setAttribute('aria-label', what === 'title' ? 'Name this task' : what === 'note' ? 'Details' : 'Rename this step');
  if (!target) {   // details being added: the box goes under the head
    target = document.createElement('span');
    target.className = 'btk-note-slot';
    root.querySelector('.btk-head').after(target);
  }
  target.style.display = 'none';
  target.after(input);
  el._liveEditAt = performance.now();
  let done = false;
  const finish = keep => {
    if (done) return;
    done = true;
    const v = multi ? input.value.replace(/[ \t]+\n/g, '\n').trim().slice(0, BRAIN_TODO_NOTE_MAX) : _btkClean(input.value, BRAIN_TODO_MAX_LEN);
    input.remove();
    if (target.classList.contains('btk-note-slot')) target.remove(); else target.style.display = '';
    if (!keep || v === was || (!v && what !== 'note')) { brainTodoRepaint(id); return; }
    _btkChange(id, td => {
      if (what === 'title') td.title = v;
      else if (what === 'note') { if (v) td.note = v; else delete td.note; }
      else { const s = (td.subs || []).find(x => x.id === subId); if (!s) return false; s.t = v; }
    });
  };
  input.addEventListener('keydown', e => {
    e.stopPropagation();   // the canvas's keys never act while you type
    if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    else if (e.key === 'Enter' && (!multi || e.ctrlKey || e.metaKey)) { e.preventDefault(); finish(true); }
  });
  input.addEventListener('pointerdown', e => e.stopPropagation());
  input.addEventListener('dblclick', e => e.stopPropagation());
  input.addEventListener('blur', () => finish(true));
  input.focus({ preventScroll: true });
  if (multi) input.setSelectionRange(input.value.length, input.value.length); else input.select();
}

/** Rename the task (a click on its title, a double-click on the card, or its menu's Edit). */
function brainTodoRename(id) { _btkEdit(id, 'title'); }

/* ── The popover: due date, timer length ──────────────────────── */

function _btkPop() {
  let m = document.getElementById('btk-pop');
  if (!m) {
    m = document.createElement('div');
    m.id = 'btk-pop';
    m.className = 'viz-context-menu btk-pop hidden';
    m.setAttribute('role', 'dialog');
    m.addEventListener('pointerdown', e => e.stopPropagation());
    m.addEventListener('click', _btkPopClick);
    m.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); _btkClosePop(); }
      else if (e.key === 'Enter') { e.preventDefault(); _btkPopSet(); }
    });
    document.body.appendChild(m);
  }
  return m;
}

function _btkClosePop() {
  const m = document.getElementById('btk-pop');
  if (m) m.classList.add('hidden');
  _btkPopFor = null;
}

function _btkTwo(n) { return String(n).padStart(2, '0'); }

function _btkOpenPop(id, kind, anchor) {
  const n = _btkNode(id);
  if (!n) return;
  if (_btkPopFor && _btkPopFor.id === id && _btkPopFor.kind === kind) { _btkClosePop(); return; }
  const m = _btkPop();
  const now = Date.now();
  if (kind === 'due') {
    const d = new Date(n.todo.due > 0 ? n.todo.due : brainTodoQuick(now)[0].t);
    m.innerHTML = '<div class="btk-pop-title">Due</div><div class="btk-pop-quick">'
      + brainTodoQuick(now).map(q => `<button type="button" data-due="${q.t}">${q.label}</button>`).join('') + '</div>'
      + '<div class="btk-pop-row">'
      + `<input type="date" class="btk-pop-date" aria-label="Due date" value="${d.getFullYear()}-${_btkTwo(d.getMonth() + 1)}-${_btkTwo(d.getDate())}">`
      + `<input type="time" class="btk-pop-time" aria-label="Due time" value="${_btkTwo(d.getHours())}:${_btkTwo(d.getMinutes())}">`
      + '</div><div class="btk-pop-acts">'
      + (n.todo.due ? '<button type="button" data-act="clear">No due date</button>' : '<span></span>')
      + '<button type="button" data-act="set" class="is-primary">Set</button></div>';
  } else {
    const cur = n.task ? n.task.dur : 0;
    const presets = typeof BRAIN_TASK_PRESETS !== 'undefined' ? BRAIN_TASK_PRESETS : [5, 10, 15, 25, 45, 60];
    m.innerHTML = '<div class="btk-pop-title">Timer</div><div class="btk-pop-quick is-chips">'
      + presets.map(p => `<button type="button" data-secs="${p * 60}"${cur === p * 60 ? ' class="is-on"' : ''}>${p}m</button>`).join('') + '</div>'
      + `<div class="btk-pop-row"><input type="text" class="btk-pop-custom" inputmode="numeric" placeholder="mm:ss or minutes" aria-label="Timer length" value="${cur && typeof brainTaskFmt === 'function' ? brainTaskFmt(cur) : ''}"></div>`
      + '<div class="btk-pop-acts">' + (n.task ? '<button type="button" data-act="notimer">No timer</button>' : '<span></span>')
      + '<button type="button" data-act="set" class="is-primary">Set</button></div>';
  }
  _btkPopFor = { id, kind };
  const r = anchor.getBoundingClientRect();
  if (typeof vizPositionMenu === 'function') vizPositionMenu(m, r.left, r.bottom + 4);
  else { m.style.left = r.left + 'px'; m.style.top = (r.bottom + 4) + 'px'; m.classList.remove('hidden'); }
}

function _btkPopSet() {
  const f = _btkPopFor, m = document.getElementById('btk-pop');
  if (!f || !m) return;
  if (f.kind === 'due') {
    const dv = (m.querySelector('.btk-pop-date') || {}).value, tv = (m.querySelector('.btk-pop-time') || {}).value || '09:00';
    const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dv || ''), tm = /^(\d{1,2}):(\d{2})/.exec(tv);
    if (!dm) return;
    const d = new Date(+dm[1], +dm[2] - 1, +dm[3], tm ? +tm[1] : 9, tm ? +tm[2] : 0, 0, 0);
    _btkClosePop();
    brainTodoSetDue(f.id, d.getTime());
  } else {
    const input = m.querySelector('.btk-pop-custom');
    const secs = typeof brainTaskParse === 'function' ? brainTaskParse(input && input.value) : null;
    if (secs == null) { if (input) { input.classList.add('is-bad'); setTimeout(() => input.classList.remove('is-bad'), 600); } return; }
    _btkClosePop();
    brainTaskSet([f.id], secs);
  }
}

function _btkPopClick(e) {
  e.stopPropagation();
  const f = _btkPopFor;
  if (!f) return;
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.due) { _btkClosePop(); brainTodoSetDue(f.id, +b.dataset.due); return; }
  if (b.dataset.secs) { _btkClosePop(); brainTaskSet([f.id], +b.dataset.secs); return; }
  if (b.dataset.act === 'clear') { _btkClosePop(); brainTodoSetDue(f.id, 0); return; }
  if (b.dataset.act === 'notimer') { _btkClosePop(); brainTaskSet([f.id], null); return; }
  if (b.dataset.act === 'set') _btkPopSet();
}

// A press anywhere off the popover closes it; one off a typing box finishes it.
document.addEventListener('pointerdown', e => {
  const m = document.getElementById('btk-pop');
  if (m && !m.classList.contains('hidden') && !m.contains(e.target) && !(e.target.closest && e.target.closest('.btk-due, .btk-dur'))) _btkClosePop();
  const a = document.activeElement;
  if (a && a.classList && (a.classList.contains('btk-add') || a.classList.contains('btk-edit')) && e.target !== a) a.blur();
}, true);

/* ── The card's events ────────────────────────────────────────── */

function _btkBind(root, id) {
  const ctl = e => e.target.closest && e.target.closest('.btk-ctl');
  root.addEventListener('pointerdown', e => { if (ctl(e)) e.stopPropagation(); });   // the note does not drag or select
  root.addEventListener('dblclick', e => {
    if (!ctl(e)) return;
    e.stopPropagation();
    const st = e.target.closest('.btk-st');
    if (st) _btkEdit(id, 'sub', st.closest('.btk-sub').dataset.sub);
  });
  root.addEventListener('click', e => {
    const c = ctl(e);
    if (!c) return;
    e.stopPropagation();
    if (typeof brainHideAllMenus === 'function') brainHideAllMenus();
    const has = k => c.classList.contains(k);
    const sub = c.closest('.btk-sub');
    if (has('btk-check')) brainTodoSetDone(id, c.getAttribute('aria-checked') !== 'true');
    else if (has('btk-title')) brainTodoRename(id);
    else if (has('btk-note') || has('btk-addnote')) _btkEdit(id, 'note');
    else if (has('btk-pri')) brainTodoCyclePri(id);
    else if (has('btk-status')) brainTodoAdvance(id);
    else if (has('btk-due')) _btkOpenPop(id, 'due', c);
    else if (has('btk-dur')) _btkOpenPop(id, 'dur', c);
    else if (has('btk-addtimer')) brainTaskSet([id], typeof _btLastDur === 'function' ? _btLastDur() : 1500);
    else if (has('btk-play')) { if (typeof brainTaskPlay === 'function') brainTaskPlay(id); brainTodoAfter(); }
    else if (has('btk-treset')) { if (typeof brainTaskReset === 'function') brainTaskReset(id); brainTodoAfter(); }
    else if (has('btk-sbox') && sub) brainTodoToggleSub(id, sub.dataset.sub);
    else if (has('btk-sx') && sub) brainTodoRemoveSub(id, sub.dataset.sub);
  });
  root.addEventListener('keydown', e => {
    const add = e.target.closest && e.target.closest('.btk-add');
    if (add) {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); if (_btkAddSubs(id, add.value)) add.value = ''; }
      else if (e.key === 'Escape') { e.preventDefault(); add.blur(); }
      return;
    }
    if (ctl(e) && (e.key === ' ' || e.key === 'Enter')) e.stopPropagation();
  });
  // Pasted lines are steps: one each.
  root.addEventListener('paste', e => {
    const add = e.target.closest && e.target.closest('.btk-add');
    const text = e.clipboardData && e.clipboardData.getData('text');
    if (!add || !text || !/\n/.test(text.trim())) return;
    e.preventDefault();
    e.stopPropagation();
    if (_btkAddSubs(id, (add.value ? add.value + '\n' : '') + text)) add.value = '';
  });
  // A long list of steps scrolls under the pointer instead of zooming the canvas.
  root.addEventListener('wheel', e => {
    const list = e.target.closest && e.target.closest('.btk-subs');
    if (list && !e.ctrlKey && list.scrollHeight > list.clientHeight + 1) e.stopPropagation();
  }, { passive: true });
}

/* ── Live bits: the timer's digits, the due chips ─────────────────
   Once a second while a card's timer runs, else on the minute while a card
   shows a due date; nothing when neither is on screen. Only text and one
   width change, and only when they differ. */

function _btkPaintLive() {
  const now = Date.now();
  let running = false, dated = false;
  document.querySelectorAll('#viz-nodes-layer > .viz-node.is-todo').forEach(el => {
    const n = brain.nodes.find(x => x.id === el.dataset.nodeId && x.todo);
    const root = el.querySelector('.btk');
    if (!n || !root || root.querySelector('.btk-edit')) return;
    if (n.task && n.task.state === 'running') {
      running = true;
      const left = brainTaskLeft(n.task);
      const out = root.querySelector('.btk-time');
      const txt = brainTaskFmt(left);
      if (out && out.textContent !== txt) out.textContent = txt;
      const bar = root.querySelector('.btk-tbar > i');
      if (bar && n.task.dur > 0) {
        const w = (Math.min(1, left / n.task.dur) * 100).toFixed(2) + '%';
        if (bar.style.width !== w) bar.style.width = w;
      }
    }
    if (n.todo.due > 0) {
      dated = true;
      const due = brainTodoDue(n.todo.due, now, !!n.checked);
      const chip = root.querySelector('.btk-due');
      const span = chip && chip.querySelector('span');
      if (chip && due) {
        const cls = 'btk-due btk-ctl is-' + due.state;
        if (chip.className !== cls) chip.className = cls;
        if (span && span.textContent !== due.text) span.textContent = due.text;
      }
      const rc = _btkRootClass(n);
      if (root.className !== rc) root.className = rc;
    }
  });
  return { running, dated };
}

/** Look again now: a timer may have just started while the minute's wait was set. */
function _btkLiveSchedule() {
  clearTimeout(_btkTimer);
  _btkTimer = setTimeout(_btkLiveTick, 0);
}

function _btkLiveTick() {
  _btkTimer = 0;
  if (document.body.dataset.route !== 'visualization') return;
  const s = _btkPaintLive();
  if (s.running) _btkTimer = setTimeout(_btkLiveTick, 1000 - (Date.now() % 1000) + 20);
  else if (s.dated) _btkTimer = setTimeout(_btkLiveTick, 60000 - (Date.now() % 60000) + 50);
}

/* ── Where tasks live, on every canvas ────────────────────────── */

/** Every task card on every canvas: [{ n, v, dirId, live }], the screen's own copy where it is open. */
function brainTodoAll() {
  const out = [];
  const canvases = typeof _btCanvases === 'function' ? _btCanvases() : [];
  canvases.forEach(c => {
    const g = typeof _btGraph === 'function' ? _btGraph(c) : { nodes: c.box.nodes || [], live: false };
    (g.nodes || []).forEach(n => { if (n.todo) out.push({ n, v: c.v, dirId: c.dirId, live: g.live }); });
  });
  return out;
}

/* ── Due reminders, app-wide ──────────────────────────────────── */

/** The tasks to announce now (due, not done, not announced) and whether each is recent enough to say so. */
function brainTodoDueNow(list, now) {
  return list.filter(x => !x.n.checked && x.n.todo.due > 0 && x.n.todo.due <= now && x.n.todo.dueSeen !== x.n.todo.due)
    .map(x => Object.assign({ recent: now - x.n.todo.due < BRAIN_TODO_RECENT_MS }, x));
}

/** Set the one timer for the next due time. */
function brainTodoScheduleDue() {
  clearTimeout(_btkDueTimer);
  _btkDueTimer = 0;
  if (!(brain.versions || []).length) return;
  const now = Date.now();
  let next = Infinity;
  brainTodoAll().forEach(({ n }) => {
    const d = n.todo.due;
    if (!n.checked && d > 0 && n.todo.dueSeen !== d) next = Math.min(next, d);
  });
  if (next === Infinity) return;
  _btkDueTimer = setTimeout(_btkDueFire, Math.min(Math.max(0, next - now) + 250, 2147483647));
}

function _btkDueFire() {
  _btkDueTimer = 0;
  const now = Date.now();
  const due = brainTodoDueNow(brainTodoAll(), now);
  if (due.length) {
    let live = false, stored = false;
    due.forEach(x => { x.n.todo.dueSeen = x.n.todo.due; if (x.live) live = true; else stored = true; });
    if (live) brainSaveCurrentVersion(); else if (stored && typeof brainSave === 'function') brainSave();
    const said = due.filter(x => x.recent);
    if (said.length) {
      if (typeof brainTaskChime === 'function') brainTaskChime();
      const name = x => (x.n.todo.title || 'Task').slice(0, 40);
      if (typeof toast === 'function') {
        toast(said.length === 1 ? '“' + name(said[0]) + '” is due now.' : said.length + ' tasks are due now: “' + name(said[0]) + '” and more.', { type: 'warning' });
      }
    }
    brainTodoPanelRefresh();
    if (document.body.dataset.route === 'visualization') _btkPaintLive();
  }
  brainTodoScheduleDue();
}

/* ── The Tasks panel ─────────────────────────────────────────── */

/** The panel's groups for a view ('open' | 'today' | 'done' | 'all'): [{ key, title, items }]. */
function brainTodoGroups(list, now, view) {
  const today = _btkDay(now), tomorrow = today + 86400000;
  const groups = { over: [], today: [], soon: [], nodate: [], done: [] };
  list.forEach(x => {
    const n = x.n, d = n.todo.due;
    if (n.checked) groups.done.push(x);
    else if (d > 0 && d < now) groups.over.push(x);
    else if (d > 0 && d < tomorrow) groups.today.push(x);
    else if (d > 0) groups.soon.push(x);
    else groups.nodate.push(x);
  });
  const byDue = (a, b) => (a.n.todo.due - b.n.todo.due) || ((b.n.todo.pri || 0) - (a.n.todo.pri || 0));
  const byPri = (a, b) => ((b.n.todo.pri || 0) - (a.n.todo.pri || 0)) || ((a.n.createdAt || 0) - (b.n.createdAt || 0));
  groups.over.sort(byDue); groups.today.sort(byDue); groups.soon.sort(byDue); groups.nodate.sort(byPri);
  groups.done.sort((a, b) => (b.n.checkedAt || 0) - (a.n.checkedAt || 0));
  const all = [['over', 'Overdue'], ['today', 'Today'], ['soon', 'Upcoming'], ['nodate', 'No due date'], ['done', 'Done']];
  const want = { open: ['over', 'today', 'soon', 'nodate'], today: ['over', 'today'], done: ['done'], all: ['over', 'today', 'soon', 'nodate', 'done'] }[view] || ['over', 'today', 'soon', 'nodate'];
  return all.filter(([k]) => want.includes(k) && groups[k].length).map(([key, title]) => ({ key, title, items: groups[key] }));
}

function brainTodoPanelToggle(force) {
  const open = !!document.getElementById('brain-todo-panel');
  const want = typeof force === 'boolean' ? force : !open;
  const btn = document.getElementById('brain-todo-btn');
  if (want === open) { if (want) brainTodoPanelPaint(); return; }
  const body = document.getElementById('viz-content-body');
  if (!want) {
    document.getElementById('brain-todo-panel').remove();
    if (body && !document.getElementById('brain-activity')) body.classList.remove('hidden');
    if (btn) { btn.classList.remove('is-active'); btn.setAttribute('aria-pressed', 'false'); }
    return;
  }
  if (!body) return;
  if (typeof brainActivityToggle === 'function' && document.getElementById('brain-activity')) brainActivityToggle(false);   // one panel at a time
  const panel = document.createElement('section');
  panel.id = 'brain-todo-panel';
  panel.className = 'brain-activity btk-panel';
  panel.setAttribute('aria-label', 'Tasks');
  body.classList.add('hidden');
  body.insertAdjacentElement('afterend', panel);
  if (btn) { btn.classList.add('is-active'); btn.setAttribute('aria-pressed', 'true'); }
  panel.addEventListener('click', _btkPanelClick);
  brainTodoPanelPaint();
}

/** Repaint the panel soon, if it is open (many changes in a row paint once). */
function brainTodoPanelRefresh() {
  if (!document.getElementById('brain-todo-panel') || _btkPanelTimer) return;
  _btkPanelTimer = setTimeout(() => { _btkPanelTimer = 0; brainTodoPanelPaint(); }, 120);
}

function brainTodoPanelPaint() {
  const panel = document.getElementById('brain-todo-panel');
  if (!panel) return;
  const now = Date.now();
  const list = brainTodoAll();
  const open = list.filter(x => !x.n.checked);
  const over = open.filter(x => x.n.todo.due > 0 && x.n.todo.due < now).length;
  const groups = brainTodoGroups(list, now, _btkPanelView);
  const where = x => {
    let s = x.v.name || 'Canvas';
    if (x.dirId && typeof _brainAllNotes === 'function') {
      const owner = _brainAllNotes(x.v).find(o => o.n.dirId === x.dirId);
      if (owner) s += ' › ' + brainNodeName(owner.n, 30);
    }
    return s;
  };
  const rows = [];
  let body = '';
  groups.forEach(g => {
    body += `<div class="ba-day btk-pg is-${g.key}">${g.title}<span>${g.items.length}</span></div>`;
    g.items.forEach(x => {
      const n = x.n, i = rows.length;
      rows.push(x);
      const due = brainTodoDue(n.todo.due, now, !!n.checked);
      const st = brainTodoStatus(n);
      const subs = brainTodoSubStats(n.todo);
      const pri = n.todo.pri > 0 ? Math.min(3, n.todo.pri) : 0;
      body += `<div class="btk-prow is-${st}${pri ? ' pri-' + pri : ''}" data-i="${i}">`
        + `<button type="button" class="btk-pcheck" data-act="done" role="checkbox" aria-checked="${!!n.checked}" aria-label="Done">${_BTK_SVG.check}</button>`
        + `<button type="button" class="btk-pmain" data-act="go" title="Go to it">`
        + `<span class="btk-pname">${pri ? `<i class="btk-pflag">${_BTK_SVG.flag}</i>` : ''}${escapeHTML(n.todo.title || 'Task')}</span>`
        + `<span class="btk-pwhere">${escapeHTML(where(x))}${subs.total ? ` · ${subs.ok}/${subs.total} steps` : ''}${st === 'doing' ? ' · Doing' : ''}</span></button>`
        + (due ? `<span class="btk-pdue is-${due.state}">${escapeHTML(due.text.replace(/^Due /, ''))}</span>` : '')
        + '</div>';
    });
  });
  if (!body) {
    body = `<div class="ba-empty">${_BTK_SVG.list}<p>${list.length ? 'Nothing here.' : 'No tasks yet. Insert > Task, or right-click the canvas > Add Task.'}</p></div>`;
  }
  panel._rows = rows;
  const views = [['open', 'Open'], ['today', 'Today'], ['done', 'Done'], ['all', 'All']];
  panel.innerHTML = `<div class="ba-head">
      <div><b>Tasks</b><span>${open.length} open${over ? ` · <em class="btk-pover">${over} overdue</em>` : ''} · ${list.length - open.length} done</span></div>
      <button type="button" class="ba-close" data-act="close" title="Back to the canvases" aria-label="Close tasks">${_BTK_SVG.close}</button>
    </div>
    <div class="ba-chips" role="tablist">${views.map(([k, l]) => `<button type="button" class="ba-chip${k === _btkPanelView ? ' is-on' : ''}" data-view="${k}" role="tab" aria-selected="${k === _btkPanelView}">${l}</button>`).join('')}</div>
    <div class="ba-list btk-plist">${body}</div>`;
}

/** Done or not, from the panel: the card may be on a canvas that is not open. */
function _btkPanelDone(x, on) {
  if (x.live) { brainTodoSetDone(x.n.id, on); return; }
  const c = (typeof _btCanvases === 'function' ? _btCanvases() : []).find(k => k.v === x.v && k.dirId === x.dirId);
  const n = x.n, now = Date.now();
  if (on) {
    n.checked = true; n.checkedAt = n.updatedAt = now;
    delete n.todo.doing;
    if (n.task && n.task.state !== 'done' && typeof _btTask === 'function') {
      n.task = _btTask(n.task, 'done', { doneAt: now });
      if (c && typeof _btStartNext === 'function') _btStartNext(_btGraph(c), n, now);
    }
  } else {
    delete n.checked;
    delete n.todo.doing;
    n.updatedAt = now;
    if (typeof brainTaskUndone === 'function') brainTaskUndone(n);
  }
  x.v.updatedAt = Math.max(x.v.updatedAt || 0, now);
  if (typeof brainSave === 'function') brainSave();
  if (typeof _btSchedule === 'function') _btSchedule();
  brainTodoAfter();
}

function _btkPanelClick(e) {
  const panel = e.currentTarget;
  if (e.target.closest('[data-act="close"]')) { brainTodoPanelToggle(false); return; }
  const chip = e.target.closest('.ba-chip');
  if (chip) { _btkPanelView = chip.dataset.view; brainTodoPanelPaint(); return; }
  const row = e.target.closest('.btk-prow');
  const x = row && panel._rows && panel._rows[+row.dataset.i];
  if (!x) return;
  const act = e.target.closest('[data-act]');
  if (act && act.dataset.act === 'done') { _btkPanelDone(x, !x.n.checked); return; }
  panel.querySelectorAll('.btk-prow.is-on').forEach(r => r.classList.remove('is-on'));
  row.classList.add('is-on');
  if (typeof brainActivityGo === 'function') brainActivityGo({ kind: 'note', vId: x.v.id, dirId: x.dirId, id: x.n.id });
}
