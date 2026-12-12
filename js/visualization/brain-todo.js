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
     chime and a toast say so, once. Picked in a popover: quick picks, a
     month calendar, and the date and time typed one box to a field
     (MM / DD / YYYY, hh : mm, AM | PM; the wheel and arrows turn a field).
   - Steps: a checklist with a count and a bar; double-click to rename.
     Click the Steps line to fold the list away (todo.fold; the count and the
     bar stay; a step added opens it again).
   - Timer: the same engine as a note's (task = { dur, state, … }), drawn
     inside the card instead of floating above it; a linked Time range sets
     its length like any note's. Its ↦ switch (task.carry, also in the timer
     popover): finished early, the time not used is added to the next task
     along its arrows (task.bonus, shown as +3:20 on that card).
   - The Tasks panel (sidebar button) lists every task on every canvas:
     overdue, today, upcoming, no date, done; click one to go to it.
   - A note with a timer can be turned into a Task card (its menu's Timer
     box): first line the title, a list below it the steps, the rest details.

   DATA: todo = { title, note?, pri? (1-3), due? (epoch ms), dueSeen?, doing?,
                  subs?: [{ id, t, ok? }], fold? }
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
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  carry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h12"/><path d="m11 7 5 5-5 5"/><path d="M20 5v14"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>'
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
  out.push({ k: 'week', label: 'Next Mon 9:00 AM', t: at(toMonday, 9) });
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
  const total = typeof brainTaskTotal === 'function' ? brainTaskTotal(t) : t.dur;
  const frac = total > 0 ? Math.min(1, left / total) : 0;
  const running = t.state === 'running';
  const bonus = (running || t.state === 'paused') && t.bonus > 0 ? t.bonus : 0;
  const carry = t.carry ? 'Leftover time goes to the next task (on). Click to keep it here.'
    : 'Leftover time stays here (off). Click to pass it to the next task when you finish early.';
  const label = t.state === 'done' ? 'Done' : (typeof brainTaskFmt === 'function' ? brainTaskFmt(left) : String(Math.round(left)));
  const play = running ? 'Pause' : t.state === 'paused' ? 'Resume' : t.state === 'done' ? 'Run again' : 'Start';
  const mins = Math.round(t.dur / 60);
  const durText = t.dur % 60 ? brainTaskFmt(t.dur) : (mins >= 60 && mins % 60 === 0 ? mins / 60 + 'h' : mins + 'm');
  return `<div class="btk-timer" data-state="${t.state}" role="timer">`
    + `<button type="button" class="btk-play btk-ctl" title="${play}" aria-label="${play}">${running ? _BTK_SVG.pause : t.state === 'done' ? _BTK_SVG.reset : _BTK_SVG.play}</button>`
    + `<span class="btk-time">${label}</span>`
    + (bonus ? `<span class="btk-bonus" title="${brainTaskFmt(bonus)} handed on by the task before this one">+${brainTaskFmt(bonus)}</span>` : '')
    + `<span class="btk-tbar" aria-hidden="true"><i style="width:${(frac * 100).toFixed(2)}%"></i></span>`
    + `<button type="button" class="btk-carry btk-ctl" aria-pressed="${!!t.carry}" title="${carry}" aria-label="Pass leftover time to the next task">${_BTK_SVG.carry}</button>`
    + `<button type="button" class="btk-dur btk-ctl" title="Change the time, or pass leftover time on">${durText}</button>`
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
    + `<button type="button" class="btk-check btk-ctl${subs.total && !done ? ' has-ring' : ''}" role="checkbox" aria-checked="${done}" aria-label="Done" title="${done ? 'Done: click to undo' : 'Mark it done'}"`
    + (subs.total && !done ? ` style="--p:${(subs.ok / subs.total).toFixed(3)}"` : '') + `>${_BTK_SVG.check}</button>`
    + `<button type="button" class="btk-title btk-ctl" title="Click to rename">${escapeHTML(td.title || 'Task')}</button>`
    + `<button type="button" class="btk-pri btk-ctl" data-pri="${pri}" title="Priority: ${pri ? BRAIN_TODO_PRI[pri] : 'none'} (click to change)" aria-label="Priority: ${pri ? BRAIN_TODO_PRI[pri] : 'none'}">${_BTK_SVG.flag}</button></div>`;
  if (td.note) html += `<button type="button" class="btk-note btk-ctl" title="Click to edit">${escapeHTML(td.note)}</button>`;
  html += `<div class="btk-meta"><button type="button" class="btk-status btk-ctl" data-s="${status}" title="${next}">${statusWord}</button>`
    + (due ? `<button type="button" class="btk-due btk-ctl is-${due.state}" title="Change the due date">${_BTK_SVG.cal}<span>${escapeHTML(due.text)}</span></button>`
      : `<button type="button" class="btk-due btk-ctl is-none" title="Set a due date and time">${_BTK_SVG.cal}<span>Due date</span></button>`)
    + '</div>';
  html += _btkTimerHTML(n);
  if (subs.total) {
    const open = !td.fold;
    html += `<button type="button" class="btk-subs-head btk-ctl" aria-expanded="${open}" title="${open ? 'Fold the steps away' : 'Show the steps'}">`
      + `<span class="btk-subs-word"><span class="btk-fold" aria-hidden="true">${_BTK_SVG.right}</span>Steps</span>`
      + `<span class="btk-subs-count">${subs.ok} / ${subs.total}</span></button>`
      + `<div class="btk-bar" aria-hidden="true"><i style="width:${(subs.ok / subs.total * 100).toFixed(1)}%"></i></div>`
      + (open ? `<ul class="btk-subs">${td.subs.map(_btkSubHTML).join('')}</ul>` : '');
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
  // A step added to a folded list opens it, so you see where it went.
  return _btkChange(id, td => { if (brainTodoAddSubs(td, text) <= 0) return false; delete td.fold; }, 'add');
}

/**
 * Fold the steps away (the count and bar stay) or show them again. Where
 * you are looking, not an edit: no undo step, and brainNoteSig skips it. A
 * card sized by hand fits its height to what is shown.
 */
function brainTodoFoldSubs(id, fold) {
  const node = _btkNode(id);
  if (!node || !brainTodoSubStats(node.todo).total) return false;
  const want = fold == null ? !node.todo.fold : !!fold;
  if (!!node.todo.fold === want) return false;
  node.todo = Object.assign({}, node.todo);
  if (want) node.todo.fold = true; else delete node.todo.fold;
  brainTodoRepaint(id);
  const el = _btkEl(id), inner = el && el.querySelector('.viz-node-inner');
  if (inner && node.userSized && node.h) {
    el._liveEditAt = performance.now();   // not a resize by hand
    inner.style.height = '';
    node.h = inner.offsetHeight;
    inner.style.height = node.h + 'px';
    if (typeof brainUpdateSVGLinks === 'function') brainUpdateSVGLinks();
  }
  brainSaveCurrentVersion();
  return true;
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

/* ── The popovers: the due date (a calendar), the timer ───────────
   Due: quick picks that set at once; a month calendar; the date and the
   time typed one box to a field (MM / DD / YYYY and hh : mm, AM | PM), each
   box also turned by the wheel or the arrow keys; the moment picked; Set.
   While it is open the parts live in _btkDue: a field is put in range when
   its box is full or left.
   Timer: its length, and whether leftover time goes on to the next task. */

const BRAIN_TODO_FIELDS = { mo: 2, d: 2, y: 4, h: 2, mi: 2 };
const _BTK_ORDER = ['mo', 'd', 'y', 'h', 'mi'];
const _BTK_FIRST_MAX = { mo: 1, d: 3, h: 1, mi: 5 };   // a bigger first digit is the whole field: 4 → 04
const _BTK_FIELD_NAMES = { mo: ['Month', 'MM'], d: ['Day', 'DD'], y: ['Year', 'YYYY'], h: ['Hour', 'hh'], mi: ['Minute', 'mm'] };
const _BTK_MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
let _btkDue = null;      // { p: parts, vy, vm: the month on show, f: the box typed in, buf: what was typed there, was: its value before }
let _btkWheelAcc = 0;
let _btkPressCal = false;   // a press is down in the calendar: a box losing focus to it must not redraw it under the click

/** Days in a month (mo 1-12). */
function brainTodoDaysIn(y, mo) { return new Date(y, mo, 0).getDate(); }

/** A moment as the picker's parts: { y, mo 1-12, d, h 1-12, mi, pm }. */
function brainTodoParts(ms) {
  const d = new Date(ms), h24 = d.getHours();
  return { y: d.getFullYear(), mo: d.getMonth() + 1, d: d.getDate(), h: h24 % 12 || 12, mi: d.getMinutes(), pm: h24 >= 12 };
}

function brainTodoPartsMs(p) {
  return new Date(p.y, p.mo - 1, p.d, (p.h % 12) + (p.pm ? 12 : 0), p.mi, 0, 0).getTime();
}

/** Every field in range: month 1-12, the day within its month, hour 1-12 (00 is 12), minute 0-59, year 1970-2999. */
function brainTodoFixParts(p) {
  const n = v => Math.round(+v) || 0;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const q = Object.assign({}, p);
  q.y = clamp(n(q.y), 1970, 2999);
  q.mo = clamp(n(q.mo), 1, 12);
  q.d = clamp(n(q.d), 1, brainTodoDaysIn(q.y, q.mo));
  q.h = n(q.h) === 0 ? 12 : clamp(n(q.h), 1, 12);
  q.mi = clamp(n(q.mi), 0, 59);
  q.pm = !!q.pm;
  return q;
}

/** The text in the boxes: { mo: '12', d: '05', y: '2026', h: '09', mi: '30' }. */
function brainTodoDigits(p) {
  const out = {};
  _BTK_ORDER.forEach(f => { out[f] = String(Math.max(0, Math.round(+p[f]) || 0)).padStart(BRAIN_TODO_FIELDS[f], '0').slice(-BRAIN_TODO_FIELDS[f]); });
  return out;
}

/**
 * A digit typed in field f's box, `buf` being what was typed there since the
 * box was entered: { parts, buf, next }. The box is full at 2 digits (the
 * year at 4); a first digit too big to start the field (a 4 for the month)
 * fills it alone ("04"). A full box is put in range and `next` is the field
 * after it (null after the minutes); otherwise `next` is f, to keep typing.
 */
function brainTodoTypeDigit(p, f, buf, dg) {
  const len = BRAIN_TODO_FIELDS[f];
  const b = String(buf || '') + dg;
  const full = b.length >= len || (len === 2 && b.length === 1 && dg > _BTK_FIRST_MAX[f]);
  let q = Object.assign({}, p, { [f]: +b });
  if (full) q = brainTodoFixParts(q);
  const k = _BTK_ORDER.indexOf(f);
  return { parts: q, buf: full ? '' : b, next: full ? (_BTK_ORDER[k + 1] || null) : f };
}

/** A box left half typed: a year of one or two digits is this century's ("27" is 2027); all put in range. */
function brainTodoLeaveField(p, f, buf) {
  const q = Object.assign({}, p);
  if (f === 'y' && buf && buf.length <= 2) q.y = 2000 + +buf;
  return brainTodoFixParts(q);
}

/**
 * The wheel or an arrow key on field f: one up or down, wrapping within its
 * range (the day within its month); `big` moves the minutes to the next 5
 * (the wheel does). 11 ↔ 12 o'clock turns AM and PM over, as a clock does.
 */
function brainTodoStepField(p, f, dir, big) {
  const q = brainTodoFixParts(p);
  const wrap = (v, lo, hi) => { const n = hi - lo + 1; return ((v - lo) % n + n) % n + lo; };
  if (f === 'y') q.y = Math.min(2999, Math.max(1970, q.y + dir));
  else if (f === 'mo') q.mo = wrap(q.mo + dir, 1, 12);
  else if (f === 'd') q.d = wrap(q.d + dir, 1, brainTodoDaysIn(q.y, q.mo));
  else if (f === 'mi') q.mi = big ? wrap((dir > 0 ? Math.floor(q.mi / 5) + 1 : Math.ceil(q.mi / 5) - 1) * 5, 0, 59) : wrap(q.mi + dir, 0, 59);
  else if (f === 'h') {
    const was = q.h;
    q.h = wrap(q.h + dir, 1, 12);
    if ((was === 11 && q.h === 12) || (was === 12 && q.h === 11)) q.pm = !q.pm;
  }
  return brainTodoFixParts(q);   // the 31st into a shorter month
}

/** Six weeks from the Sunday on or before the 1st: [{ y, mo, d, out }], out = another month. */
function brainTodoMonthGrid(y, mo) {
  const first = new Date(y, mo - 1, 1).getDay();
  const out = [];
  for (let k = 0; k < 42; k++) {
    const d = new Date(y, mo - 1, 1 - first + k);
    out.push({ y: d.getFullYear(), mo: d.getMonth() + 1, d: d.getDate(), out: d.getMonth() !== mo - 1 || d.getFullYear() !== y });
  }
  return out;
}

/** How many weeks the month touches (4 to 6): the calendar draws only those. */
function brainTodoMonthRows(y, mo) {
  return Math.ceil((new Date(y, mo - 1, 1).getDay() + brainTodoDaysIn(y, mo)) / 7);
}

/**
 * A pasted date and/or time on top of `base`: "12/25/2026", "2026-12-25",
 * "9:30 PM", "21:30". Null when it has neither.
 */
function brainTodoParseWhen(text, base) {
  const s = String(text || '');
  const q = Object.assign({}, base);
  let hit = false, m;
  if ((m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) { q.y = +m[1]; q.mo = +m[2]; q.d = +m[3]; hit = true; }
  else if ((m = s.match(/(?:^|[^\d])(\d{1,2})[/.](\d{1,2})[/.](\d{2}|\d{4})(?!\d)/))) {
    q.mo = +m[1]; q.d = +m[2]; q.y = m[3].length === 2 ? 2000 + +m[3] : +m[3]; hit = true;
  }
  if ((m = s.match(/(?:^|[^\d])(\d{1,2}):(\d{2})(?!\d)\s*([ap])?/i))) {
    const h = +m[1];
    q.pm = m[3] ? /p/i.test(m[3]) : h >= 12;   // no AM/PM: a 24-hour clock
    q.h = h % 12 || 12;
    q.mi = +m[2];
    hit = true;
  }
  return hit ? brainTodoFixParts(q) : null;
}

/** The line by Set: { when: "Sun, Dec 13 · 12:10 AM", rel: "in 1h" | "2h ago" | "now", past }. */
function brainTodoPickWords(ms, now) {
  const d = new Date(ms);
  const yr = d.getFullYear() !== new Date(now).getFullYear() ? ', ' + d.getFullYear() : '';
  const when = _BTK_DAYS[d.getDay()] + ', ' + _BTK_MONTHS[d.getMonth()] + ' ' + d.getDate() + yr + ' · ' + _btkClock(d);
  const diff = ms - now;
  const rel = Math.abs(diff) < 60000 ? 'now' : diff > 0 ? 'in ' + brainTodoSpan(diff) : brainTodoSpan(-diff) + ' ago';
  return { when, rel, past: diff < -60000 };
}

/* The popover element, made once. */
function _btkPop() {
  let m = document.getElementById('btk-pop');
  if (m) return m;
  m = document.createElement('div');
  m.id = 'btk-pop';
  m.className = 'viz-context-menu btk-pop hidden';
  m.setAttribute('role', 'dialog');
  m.tabIndex = -1;
  m.addEventListener('pointerdown', e => {
    e.stopPropagation();
    _btkPressCal = !!(e.target.closest && e.target.closest('.btk-cal'));
  });
  m.addEventListener('pointerup', () => setTimeout(() => {   // after the click: draw what a box left behind
    _btkPressCal = false;
    if (_btkDue && _btkDue.calLate) { _btkDue.calLate = false; _btkPaintCal(m, brainTodoFixParts(_btkDue.p)); }
  }, 0));
  m.addEventListener('click', _btkPopClick);
  m.addEventListener('keydown', _btkPopKey);
  m.addEventListener('input', _btkPopInput);
  m.addEventListener('paste', _btkPopPaste);
  m.addEventListener('wheel', _btkPopWheel, { passive: false });
  m.addEventListener('change', e => {
    const cb = e.target.closest && e.target.closest('.btk-carry-in');
    if (cb && _btkPopFor && typeof brainTaskSetCarry === 'function') brainTaskSetCarry(_btkPopFor.id, cb.checked);
  });
  m.addEventListener('focusin', e => {
    const box = e.target.closest && e.target.closest('.btk-dg');
    if (!box || !_btkDue) return;
    _btkDue.f = box.dataset.f;   // a fresh start in this box: the next digit begins it
    _btkDue.buf = '';
    _btkDue.was = _btkDue.p[box.dataset.f];
    setTimeout(() => { if (document.activeElement === box) box.select(); }, 0);
  });
  m.addEventListener('focusout', e => {
    const box = e.target.closest && e.target.closest('.btk-dg');
    if (!box || !_btkDue) return;
    const st = _btkDue, f = box.dataset.f;
    const q = brainTodoLeaveField(st.p, f, st.f === f ? st.buf : '');
    if (st.f === f) st.buf = '';
    const changed = JSON.stringify(q) !== JSON.stringify(st.p);
    if (changed) { st.p = q; _btkFollow(); }
    if (_btkPressCal) { if (changed) st.calLate = true; _btkPaintDue(true); }   // its click redraws the calendar
    else _btkPaintDue(!changed);
  });
  document.body.appendChild(m);
  return m;
}

function _btkPopShown() {
  const m = document.getElementById('btk-pop');
  return !!(m && !m.classList.contains('hidden'));
}

function _btkClosePop() {
  const m = document.getElementById('btk-pop');
  if (m) m.classList.add('hidden');
  _btkPopFor = null;
  _btkDue = null;
}

function _btkBox(f) {
  const [name, ph] = _BTK_FIELD_NAMES[f];
  return `<input class="btk-dg is-${f}" data-f="${f}" type="text" inputmode="numeric" maxlength="${BRAIN_TODO_FIELDS[f]}" autocomplete="off" spellcheck="false" placeholder="${ph}" aria-label="${name}">`;
}

function _btkDueHTML(hasDue) {
  const now = Date.now();
  const sep = c => `<i class="btk-sep" aria-hidden="true">${c}</i>`;
  return `<div class="btk-pop-head"><span class="btk-pop-title">${_BTK_SVG.cal}Due date</span>`
    + (hasDue ? '<button type="button" class="btk-pop-clear" data-act="clear" title="Take the due date off">Clear</button>' : '')
    + `<button type="button" class="btk-pop-x" data-act="close" aria-label="Close">${_BTK_SVG.x}</button></div>`
    + '<div class="btk-pop-quick">' + brainTodoQuick(now).map(q => `<button type="button" class="btk-qchip" data-due="${q.t}">${q.label}</button>`).join('') + '</div>'
    + '<div class="btk-cal" data-part="cal"></div>'
    + '<div class="btk-dt">'
    + `<div class="btk-dt-row" role="group" aria-label="Date: month, day, year"><span class="btk-dt-ic" aria-hidden="true">${_BTK_SVG.cal}</span>`
    + _btkBox('mo') + sep('/') + _btkBox('d') + sep('/') + _btkBox('y') + '</div>'
    + `<div class="btk-dt-row" role="group" aria-label="Time: hour, minute"><span class="btk-dt-ic" aria-hidden="true">${_BTK_SVG.timer}</span>`
    + _btkBox('h') + sep(':') + _btkBox('mi')
    + '<span class="btk-ampm" role="radiogroup" aria-label="AM or PM"><button type="button" data-pm="0" role="radio">AM</button><button type="button" data-pm="1" role="radio">PM</button></span></div>'
    + '</div>'
    + '<div class="btk-pop-foot"><div class="btk-pop-sum" data-part="sum" aria-live="polite"></div>'
    + '<button type="button" data-act="set" class="is-primary">Set</button></div>';
}

function _btkDurHTML(n) {
  const cur = n.task ? n.task.dur : 0;
  const presets = typeof BRAIN_TASK_PRESETS !== 'undefined' ? BRAIN_TASK_PRESETS : [5, 10, 15, 25, 45, 60];
  const x = `<button type="button" class="btk-pop-x" data-act="close" aria-label="Close">${_BTK_SVG.x}</button>`;
  return `<div class="btk-pop-head"><span class="btk-pop-title">${_BTK_SVG.timer}Timer</span>${x}</div>`
    + '<div class="btk-pop-quick is-chips">' + presets.map(p => `<button type="button" class="btk-qchip${cur === p * 60 ? ' is-on' : ''}" data-secs="${p * 60}">${p}m</button>`).join('') + '</div>'
    + `<div class="btk-pop-row"><input type="text" class="btk-pop-custom" inputmode="numeric" placeholder="mm:ss or minutes" aria-label="Timer length" value="${cur && typeof brainTaskFmt === 'function' ? brainTaskFmt(cur) : ''}">`
    + '<button type="button" data-act="set" class="is-primary">Set</button></div>'
    + (n.task ? `<label class="btk-switch"><input type="checkbox" class="btk-carry-in"${n.task.carry ? ' checked' : ''}><span class="btk-switch-ui" aria-hidden="true"></span>`
      + '<span class="btk-switch-text"><b>Pass leftover time on</b><small>Finish early and the time you did not use is added to the task its arrow leads to.</small></span></label>'
      + '<div class="btk-pop-acts"><button type="button" data-act="notimer" class="is-quiet is-danger">No timer</button><span></span></div>' : '');
}

function _btkOpenPop(id, kind, anchor) {
  const n = _btkNode(id);
  if (!n) return;
  if (_btkPopShown() && _btkPopFor && _btkPopFor.id === id && _btkPopFor.kind === kind) { _btkClosePop(); return; }
  if (typeof brainHideAllMenus === 'function') brainHideAllMenus();
  const m = _btkPop();
  if (kind === 'due') {
    const p = brainTodoParts(n.todo.due > 0 ? n.todo.due : brainTodoQuick(Date.now())[0].t);
    _btkDue = { p, vy: p.y, vm: p.mo, f: null, buf: '', was: 0 };
    m.className = 'viz-context-menu btk-pop is-due hidden';
    m.setAttribute('aria-label', 'Due date');
    m.innerHTML = _btkDueHTML(!!n.todo.due);
    _btkPaintDue();
  } else {
    _btkDue = null;
    m.className = 'viz-context-menu btk-pop is-dur hidden';
    m.setAttribute('aria-label', 'Timer');
    m.innerHTML = _btkDurHTML(n);
  }
  _btkPopFor = { id, kind };
  const r = anchor.getBoundingClientRect();
  if (typeof vizPositionMenu === 'function') vizPositionMenu(m, r.left, r.bottom + 6);
  else { m.style.left = r.left + 'px'; m.style.top = (r.bottom + 6) + 'px'; m.classList.remove('hidden'); }
  m.focus({ preventScroll: true });   // Esc closes it from the first key
}

/** The month on show follows the date picked. */
function _btkFollow() {
  if (!_btkDue) return;
  const q = brainTodoFixParts(_btkDue.p);
  _btkDue.vy = q.y;
  _btkDue.vm = q.mo;
}

/** Redraw the picker from _btkDue; `noCal` leaves the calendar as it is. */
function _btkPaintDue(noCal) {
  const m = document.getElementById('btk-pop');
  const st = _btkDue;
  if (!m || !st) return;
  const dg = brainTodoDigits(st.p);
  m.querySelectorAll('.btk-dg').forEach(b => {
    const f = b.dataset.f;
    const v = st.f === f && st.buf ? st.buf : dg[f];   // half typed: as typed ("1", "20")
    if (b.value !== v) b.value = v;
  });
  m.querySelectorAll('.btk-ampm button').forEach(b => {
    const on = (b.dataset.pm === '1') === !!st.p.pm;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-checked', String(on));
  });
  const q = brainTodoFixParts(st.p);
  if (!noCal) _btkPaintCal(m, q);
  const sum = m.querySelector('[data-part="sum"]');
  if (sum) {
    const w = brainTodoPickWords(brainTodoPartsMs(q), Date.now());
    sum.classList.toggle('is-past', w.past);
    sum.innerHTML = `<span class="btk-sum-when">${w.when}</span><span class="btk-sum-rel">${w.rel}</span>`;
  }
}

function _btkPaintCal(m, q) {
  const box = m.querySelector('[data-part="cal"]');
  if (!box || !_btkDue) return;
  const t = new Date();
  const today = t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate();
  const sel = q.y * 10000 + q.mo * 100 + q.d;
  const a = document.activeElement;
  const had = a && box.contains(a) ? (a.dataset.cal || 'day') : null;
  const cells = brainTodoMonthGrid(_btkDue.vy, _btkDue.vm).slice(0, brainTodoMonthRows(_btkDue.vy, _btkDue.vm) * 7).map(c => {
    const key = c.y * 10000 + c.mo * 100 + c.d;
    const cls = 'btk-cal-day' + (c.out ? ' is-out' : '') + (key === today ? ' is-today' : '') + (key === sel ? ' is-on' : '') + (key < today ? ' is-past' : '');
    return `<button type="button" class="${cls}" data-ymd="${c.y}-${c.mo}-${c.d}" tabindex="${key === sel ? 0 : -1}" aria-label="${_BTK_MONTHS_FULL[c.mo - 1]} ${c.d}, ${c.y}${key === today ? ', today' : ''}" aria-pressed="${key === sel}">${c.d}</button>`;
  }).join('');
  box.innerHTML = '<div class="btk-cal-head">'
    + `<button type="button" class="btk-cal-nav" data-cal="-1" aria-label="Previous month">${_BTK_SVG.left}</button>`
    + `<b class="btk-cal-title">${_BTK_MONTHS_FULL[_btkDue.vm - 1]} ${_btkDue.vy}</b>`
    + '<button type="button" class="btk-cal-today" data-cal="today" title="Pick today\'s date">Today</button>'
    + `<button type="button" class="btk-cal-nav" data-cal="1" aria-label="Next month">${_BTK_SVG.right}</button></div>`
    + '<div class="btk-cal-week" aria-hidden="true">' + ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(w => `<span>${w}</span>`).join('') + '</div>'
    + `<div class="btk-cal-grid">${cells}</div>`;
  if (had) {
    const back = had === 'day' ? (box.querySelector('.btk-cal-day.is-on') || box.querySelector('.btk-cal-day:not(.is-out)')) : box.querySelector(`[data-cal="${had}"]`);
    if (back) back.focus({ preventScroll: true });
  }
}

function _btkShiftView(dir) {
  if (!_btkDue) return;
  let y = _btkDue.vy, mo = _btkDue.vm + dir;
  while (mo < 1) { mo += 12; y--; }
  while (mo > 12) { mo -= 12; y++; }
  _btkDue.vy = Math.min(2999, Math.max(1970, y));
  _btkDue.vm = mo;
  const m = document.getElementById('btk-pop');
  if (m) _btkPaintCal(m, brainTodoFixParts(_btkDue.p));
}

function _btkFieldFocus(f) {
  const m = document.getElementById('btk-pop');
  const box = m && m.querySelector(`.btk-dg[data-f="${f}"]`);
  if (box) { box.focus({ preventScroll: true }); box.select(); }
}

/** A digit into field f's box; a full box moves on (after the minutes, to AM / PM). */
function _btkTypeInto(f, dg) {
  const st = _btkDue;
  if (st.f !== f) { st.f = f; st.buf = ''; st.was = st.p[f]; }
  const r = brainTodoTypeDigit(st.p, f, st.buf, dg);
  st.p = r.parts;
  st.buf = r.buf;
  if (f === 'mo' || f === 'd' || f === 'y') _btkFollow();
  _btkPaintDue();
  if (r.next === f) return;
  if (r.next) { _btkFieldFocus(r.next); return; }
  const m = document.getElementById('btk-pop');
  const b = m && m.querySelector('.btk-ampm button.is-on');
  if (b) b.focus({ preventScroll: true });
}

/** The wheel or an arrow on field f (a half-typed box is finished first). */
function _btkStep(f, dir, big) {
  const st = _btkDue;
  const p = brainTodoLeaveField(st.p, f, st.f === f ? st.buf : '');
  st.p = brainTodoStepField(p, f, dir, big);
  if (st.f === f) { st.buf = ''; st.was = st.p[f]; }
  _btkFollow();
  _btkPaintDue();
  const m = document.getElementById('btk-pop');
  const box = m && m.querySelector(`.btk-dg[data-f="${f}"]`);
  if (box && document.activeElement === box) box.select();
}

function _btkPopKey(e) {
  e.stopPropagation();   // the canvas's keys never act while the popover has them
  if (e.key === 'Escape') { e.preventDefault(); _btkClosePop(); return; }
  const box = e.target.closest && e.target.closest('.btk-dg');
  if (box && _btkDue) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;   // copy, paste, select all
    const st = _btkDue, f = box.dataset.f, k = e.key;
    const k0 = _BTK_ORDER.indexOf(f);
    if (/^\d$/.test(k)) { e.preventDefault(); _btkTypeInto(f, +k); return; }
    if (k === 'Backspace' || k === 'Delete') {
      e.preventDefault();
      if (st.f === f && st.buf) {   // take back the last digit typed here
        st.buf = st.buf.slice(0, -1);
        st.p = Object.assign({}, st.p, { [f]: st.buf ? +st.buf : st.was });
        _btkPaintDue();
        box.select();
      } else if (k === 'Backspace' && k0 > 0) _btkFieldFocus(_BTK_ORDER[k0 - 1]);
      return;
    }
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      e.preventDefault();
      const nf = _BTK_ORDER[k0 + (k === 'ArrowLeft' ? -1 : 1)];
      if (nf) _btkFieldFocus(nf);
      return;
    }
    if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); _btkStep(f, k === 'ArrowUp' ? 1 : -1, e.shiftKey); return; }
    if (k === '/' || k === ':' || k === '.' || k === '-' || k === ' ') {   // on to the next field
      e.preventDefault();
      if (_BTK_ORDER[k0 + 1]) _btkFieldFocus(_BTK_ORDER[k0 + 1]);
      return;
    }
    if (/^[ap]$/i.test(k)) { e.preventDefault(); st.p = Object.assign({}, st.p, { pm: /p/i.test(k) }); _btkPaintDue(); return; }
    if (k === 'Enter') { e.preventDefault(); _btkPopSet(); return; }
    if (k.length === 1) e.preventDefault();   // nothing else goes in a box
    return;
  }
  const day = e.target.closest && e.target.closest('.btk-cal-day');
  if (day && _btkDue) {
    const mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!mv) return;   // Enter / Space press the day
    e.preventDefault();
    const [y, mo, d] = day.dataset.ymd.split('-').map(Number);
    const t = new Date(y, mo - 1, d + mv);
    _btkDue.p = Object.assign({}, brainTodoFixParts(_btkDue.p), { y: t.getFullYear(), mo: t.getMonth() + 1, d: t.getDate() });
    _btkFollow(); _btkPaintDue();
    return;
  }
  if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button, label'))) { e.preventDefault(); _btkPopSet(); }
}

/* A digit that came in without a key event (a phone's keyboard). */
function _btkPopInput(e) {
  const box = e.target.closest && e.target.closest('.btk-dg');
  if (!box || !_btkDue) return;
  const dg = box.value.replace(/\D/g, '').slice(-1);
  if (!dg) { _btkPaintDue(); box.select(); return; }
  _btkTypeInto(box.dataset.f, +dg);
}

/* "12/25/2026 9:30 PM" pasted in any box; a plain run of digits fills the boxes from this one on. */
function _btkPopPaste(e) {
  const box = e.target.closest && e.target.closest('.btk-dg');
  if (!box || !_btkDue) return;
  e.preventDefault();
  const st = _btkDue;
  const text = e.clipboardData ? e.clipboardData.getData('text') : '';
  const q = brainTodoParseWhen(text, brainTodoFixParts(st.p));
  if (q) { st.p = q; st.buf = ''; _btkFollow(); _btkPaintDue(); return; }
  let f = box.dataset.f;
  st.f = f; st.buf = '';
  for (const ch of String(text).replace(/\D/g, '')) {
    if (!f) break;
    const r = brainTodoTypeDigit(st.p, f, st.buf, +ch);
    st.p = r.parts;
    st.buf = r.buf;
    if (r.next !== f) { f = r.next; st.f = f; st.buf = ''; }
  }
  _btkFollow(); _btkPaintDue();
  if (f) _btkFieldFocus(f);
}

/* The wheel turns a box's field (the minutes by 5), or the calendar's month. */
function _btkPopWheel(e) {
  if (!_btkDue) return;
  const box = e.target.closest && e.target.closest('.btk-dg');
  const cal = !box && e.target.closest && e.target.closest('.btk-cal');
  if (!box && !cal) return;
  e.preventDefault();
  _btkWheelAcc += e.deltaY;
  if (Math.abs(_btkWheelAcc) < 40) return;   // one notch, one step; a touchpad adds up
  const dir = _btkWheelAcc < 0 ? 1 : -1;
  _btkWheelAcc = 0;
  if (cal) { _btkShiftView(-dir); return; }
  _btkStep(box.dataset.f, dir, box.dataset.f === 'mi');
}

function _btkPopSet() {
  const f = _btkPopFor, m = document.getElementById('btk-pop');
  if (!f || !m) return;
  if (f.kind === 'due') {
    if (!_btkDue) return;
    const st = _btkDue;
    const ms = brainTodoPartsMs(brainTodoLeaveField(st.p, st.f, st.buf));
    _btkClosePop();
    brainTodoSetDue(f.id, ms);
    return;
  }
  const input = m.querySelector('.btk-pop-custom');
  const secs = typeof brainTaskParse === 'function' ? brainTaskParse(input && input.value) : null;
  if (secs == null) { if (input) { input.classList.add('is-bad'); setTimeout(() => input.classList.remove('is-bad'), 600); } return; }
  _btkClosePop();
  brainTaskSet([f.id], secs);
}

function _btkPopClick(e) {
  e.stopPropagation();
  const f = _btkPopFor;
  if (!f) return;
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.act === 'close') { _btkClosePop(); return; }
  if (d.due) { _btkClosePop(); brainTodoSetDue(f.id, +d.due); return; }
  if (d.secs) { _btkClosePop(); brainTaskSet([f.id], +d.secs); return; }
  if (d.act === 'clear') { _btkClosePop(); brainTodoSetDue(f.id, 0); return; }
  if (d.act === 'notimer') { _btkClosePop(); brainTaskSet([f.id], null); return; }
  if (d.act === 'set') { _btkPopSet(); return; }
  if (!_btkDue) return;
  const keep = () => brainTodoFixParts(_btkDue.p);
  if (d.ymd) {
    const [y, mo, day] = d.ymd.split('-').map(Number);
    _btkDue.p = Object.assign(keep(), { y, mo, d: day });
    _btkFollow(); _btkPaintDue();
  } else if (d.cal === 'today') {
    const t = brainTodoParts(Date.now());
    _btkDue.p = Object.assign(keep(), { y: t.y, mo: t.mo, d: t.d });
    _btkFollow(); _btkPaintDue();
  } else if (d.cal) _btkShiftView(+d.cal);
  else if (d.pm != null) { _btkDue.p = Object.assign({}, _btkDue.p, { pm: d.pm === '1' }); _btkPaintDue(); }
}

// A press anywhere off the popover closes it; one off a typing box finishes it.
document.addEventListener('pointerdown', e => {
  if (_btkPopShown() && !document.getElementById('btk-pop').contains(e.target) && !(e.target.closest && e.target.closest('.btk-due, .btk-dur'))) _btkClosePop();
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
    const has = k => c.classList.contains(k);
    // The due and timer chips open their popover (or close it, pressed again); anything else closes menus.
    if (!has('btk-due') && !has('btk-dur') && typeof brainHideAllMenus === 'function') brainHideAllMenus();
    const sub = c.closest('.btk-sub');
    if (has('btk-check')) brainTodoSetDone(id, c.getAttribute('aria-checked') !== 'true');
    else if (has('btk-title')) brainTodoRename(id);
    else if (has('btk-note') || has('btk-addnote')) _btkEdit(id, 'note');
    else if (has('btk-pri')) brainTodoCyclePri(id);
    else if (has('btk-status')) brainTodoAdvance(id);
    else if (has('btk-due')) _btkOpenPop(id, 'due', c);
    else if (has('btk-dur')) _btkOpenPop(id, 'dur', c);
    else if (has('btk-addtimer')) brainTaskSet([id], typeof _btLastDur === 'function' ? _btLastDur() : 1500);
    else if (has('btk-carry')) { if (typeof brainTaskSetCarry === 'function') brainTaskSetCarry(id, c.getAttribute('aria-pressed') !== 'true'); }
    else if (has('btk-play')) { if (typeof brainTaskPlay === 'function') brainTaskPlay(id); brainTodoAfter(); }
    else if (has('btk-treset')) { if (typeof brainTaskReset === 'function') brainTaskReset(id); brainTodoAfter(); }
    else if (has('btk-subs-head')) brainTodoFoldSubs(id);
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
      const total = brainTaskTotal(n.task);
      if (bar && total > 0) {
        const w = (Math.min(1, left / total) * 100).toFixed(2) + '%';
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
      const bonus = n.task.carry && typeof brainTaskLeftover === 'function' ? brainTaskLeftover(n.task) : 0;   // finished early: the rest goes on
      n.task = _btTask(n.task, 'done', { doneAt: now });
      const started = c && typeof _btStartNext === 'function' ? _btStartNext(_btGraph(c), n, now, bonus) : [];
      if (bonus >= 1 && typeof _btCarryToast === 'function') _btCarryToast(started, bonus);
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
