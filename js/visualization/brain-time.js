/* ============================================================
   BRAIN TIME — a time range that times the notes it is linked to
   ------------------------------------------------------------
   Insert > Time range (or right-click the canvas > Add Time Range) puts a
   small clock on the canvas: a start face and an end face in 12-hour time
   (05:30 AM, 10:00 AM) and, between them, how long that is (4h 30m; a moon
   when it runs past midnight). Resize it from its corner and the whole
   clock scales with it (container query units on the card). A new clock
   follows on from the one you last pressed, changed or made: it starts at
   that one's end and is as long (brainTimeNewRange).

   Every digit is its own wheel. Rest the pointer on it and scroll: up goes
   up. Or click it and use the arrow keys, or type ("530a" sets 5:30 AM).
   The hour runs 1-12, the minutes' tens 0-5 and ones 0-9, each on its own
   (59 up is 50, not the next hour); AM/PM flips with a click, a scroll, or
   A / P. The small chevrons above and below a digit step it too. An end
   before its start runs past midnight (10:00 PM -> 2:00 AM is 4h).

   Linked to a note -- an arrow either way -- it makes that note a task
   (brain-tasks.js) of that length; a note linked to several takes their
   total. Change the time and the note's timer follows: a running or paused
   one goes on with the new length (ending with the range when it is on now),
   an idle one takes it, a done one stays done. While linked, the time object
   sets the timer, and changing the timer's length moves the range's end
   (brain-tasks.js brainTaskSet); unlinking leaves the task as it was. When
   the day reaches the start, that timer starts by itself (see "Starting on
   time" below).

   DATA, on the note: time = { from, to, fired? }, minutes after midnight
   (0-1439); fired = { noteId: epoch ms } is the last start of the range
   dealt with for each linked task (not an edit, brainNoteSig skips it).
   It has no text to edit (brainOpenEditor refuses it). A run of changes to
   one clock is one undo step, saved once it settles (brainTimeSync then
   runs inside brainSaveCurrentVersion, so every way of linking is covered).
   ============================================================ */

const BRAIN_TIME_DAY = 1440;
const BRAIN_TIME_STEP_PX = 50;          // this much trackpad scroll is one step; a mouse notch always is
const BRAIN_TIME_BURST_MS = 1500;       // changes closer together than this are one undo step
const BRAIN_TIME_SAVE_MS = 400;         // saved (and linked timers set) this long after the last change

let _btmBurst = null;       // { id, at }
let _btmSaveTimer = 0;
let _btmWheel = { acc: 0, at: 0 };
let _btmTyped = null;       // { key, d, at }: a first hour digit "1", waiting for 0-2
let _btmNowTimer = 0;       // the once-a-minute repaint of every clock's "Now / Starts in" line
let _btmLastId = null;      // the clock last pressed, changed or made: a new one follows on from it (memory only)

const _BTM_SVG = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>'
};

/* ── Time ─────────────────────────────────────────────────────── */

/** Minutes from start to end; an end before its start runs past midnight. */
function brainTimeDur(t) {
  if (!t) return 0;
  return (((t.to - t.from) % BRAIN_TIME_DAY) + BRAIN_TIME_DAY) % BRAIN_TIME_DAY;
}

/** Minutes after midnight -> { h: 1-12, m: 0-59, ap: 'AM' | 'PM' }. */
function brainTime12(mins) {
  const m24 = ((Math.round(mins) % BRAIN_TIME_DAY) + BRAIN_TIME_DAY) % BRAIN_TIME_DAY;
  const h24 = Math.floor(m24 / 60);
  return { h: h24 % 12 || 12, m: m24 % 60, ap: h24 < 12 ? 'AM' : 'PM' };
}

/** 12-hour parts -> minutes after midnight (12 AM is 0, 12 PM is 720). */
function brainTimeFrom12(h, m, ap) {
  return ((h % 12) + (ap === 'PM' ? 12 : 0)) * 60 + m;
}

/** "5:30 AM". */
function brainTimeLabel(mins) {
  const t = brainTime12(mins);
  return t.h + ':' + String(t.m).padStart(2, '0') + ' ' + t.ap;
}

/** "45m", "4h", "4h 30m". */
function brainTimeFmtDur(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  if (!h) return m + 'm';
  return m ? h + 'h ' + m + 'm' : h + 'h';
}

/** One wheel turned one step (dir +1 up, -1 down). Each wheel wraps on its own. */
function brainTimeStep(mins, part, dir) {
  const t = brainTime12(mins);
  const tens = Math.floor(t.m / 10), ones = t.m % 10;
  const wrap = (v, n) => ((v % n) + n) % n;
  if (part === 'h') t.h = wrap(t.h - 1 + dir, 12) + 1;
  else if (part === 'mt') t.m = wrap(tens + dir, 6) * 10 + ones;
  else if (part === 'mo') t.m = tens * 10 + wrap(ones + dir, 10);
  else if (part === 'ap') t.ap = t.ap === 'AM' ? 'PM' : 'AM';
  return brainTimeFrom12(t.h, t.m, t.ap);
}

/**
 * A key typed on a wheel: { mins, next } (next: the wheel to move to, or
 * null to stay), or null when the key means nothing there. `prev` is a
 * first hour digit still waiting (1, for 10-12).
 */
function brainTimeType(mins, part, key, prev) {
  const t = brainTime12(mins);
  const k = String(key || '').toLowerCase();
  if (k === 'a' || k === 'p') {
    t.ap = k === 'a' ? 'AM' : 'PM';
    return { mins: brainTimeFrom12(t.h, t.m, t.ap), next: null };
  }
  if (!/^[0-9]$/.test(k) || part === 'ap') return null;
  const d = +k;
  let next = null;
  if (part === 'h') {
    if (prev === 1 && d <= 2) { t.h = 10 + d; next = 'mt'; }
    else if (d === 0) return null;
    else { t.h = d; next = d === 1 ? null : 'mt'; }
  } else if (part === 'mt') {
    if (d > 5) return null;
    t.m = d * 10 + (t.m % 10); next = 'mo';
  } else if (part === 'mo') {
    t.m = Math.floor(t.m / 10) * 10 + d; next = 'ap';
  }
  return { mins: brainTimeFrom12(t.h, t.m, t.ap), next };
}

/** A first range for a new clock: from the next half hour, one hour long. */
function brainTimeDefault(now) {
  const d = now ? new Date(now) : new Date();
  const from = (Math.ceil((d.getHours() * 60 + d.getMinutes() + 1) / 30) * 30) % BRAIN_TIME_DAY;
  return { from, to: (from + 60) % BRAIN_TIME_DAY };
}

/** The range that comes next after `t`: from its end, as long as it (an hour if it has no length). */
function brainTimeAfter(t) {
  const dur = brainTimeDur(t) || 60;
  return { from: t.to, to: (t.to + dur) % BRAIN_TIME_DAY };
}

/**
 * A new clock's range. It follows on from the clock you last pressed or
 * changed (or made) on this canvas, else the newest clock on it, so a day
 * of blocks goes 3:00-3:20, 3:20-3:40, 3:40-4:00 with nothing to turn.
 * With no clock on the canvas: the next half hour, one hour long.
 */
function brainTimeNewRange(nodes, lastId, now) {
  const clocks = (nodes || []).filter(n => n.time);
  const src = clocks.find(n => n.id === lastId) || clocks[clocks.length - 1];
  return src ? brainTimeAfter(src.time) : brainTimeDefault(now);
}

/* ── Linking: what a time object times ────────────────────────── */

/** Every time object joined to a note it times, either way: [{ clock, note, link }], each pair once. */
function brainTimePairs(nodes, links) {
  const byId = new Map(nodes.map(n => [n.id, n]));
  const out = [];
  const seen = new Set();
  (links || []).forEach(l => {
    const a = byId.get(l.from), b = byId.get(l.to);
    if (!a || !b || a === b) return;
    const clock = a.time ? a : (b.time ? b : null);
    if (!clock) return;
    const note = clock === a ? b : a;
    if (note.time || note.wallet || note.cash || note.pack || (note.shape && typeof BRAIN_PORTLESS !== 'undefined' && BRAIN_PORTLESS.has(note.shape))) return;
    const key = clock.id + '>' + note.id;
    if (seen.has(key)) return;   // two links between the same pair count once
    seen.add(key);
    out.push({ clock, note, link: l });
  });
  return out;
}

/** Note id -> total minutes of every time object linked to it, either way. */
function brainTimeTotals(nodes, links) {
  const out = new Map();
  brainTimePairs(nodes, links).forEach(p => out.set(p.note.id, (out.get(p.note.id) || 0) + brainTimeDur(p.clock.time)));
  return out;
}

/* ── Starting on time ─────────────────────────────────────────────
   When the day reaches a range's start, the task it is linked to starts by
   itself, timed from the range's start, and its end starts what its arrows
   lead to (brain-tasks.js _btCatchUp runs both in time order). The phone app
   (Kewnric/next src/sim.js) works out the same from the feed, so it rings at
   the right times with this page closed; when the page opens again it plays
   back what happened meanwhile and shows the same as the phone:
   - Opened at 3:05 PM for 3:00-3:20 PM: the task runs to 3:20 PM.
   - Closed all afternoon: 3:00 PM started "Clean", its end at 3:20 PM started
     "Bath" along the arrow, and so on, each at its real time (8 days back at most).
   - Once per day's range and task: time.fired = { noteId: start ms } is the
     last start dealt with, so a timer reset or paused inside its range stays.
   - A task with an arrow into it still running or paused: it waits; that
     task's end starts it along the arrow.
   - A range never seen (just linked, or its times just changed): if it is on
     now its task starts, if it is over it is only marked (no playing back).
   - Started by hand while its range is on, a task also ends with the range
     (brainTimeAlignedStart). */

const BRAIN_TIME_REPLAY_MS = 8 * 86400000;   // ranges missed longer ago than this are not played back

/** Epoch ms of minute `from` on the day `days` after the day of `ms` (local time). */
function _btmStartOn(ms, days, from) {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, 0, from).getTime();
}

/** The range's occurrence that `nowMs` is inside: { start, end } in epoch ms, or null. Last night's counts for a range past midnight. */
function brainTimeOccurrence(t, nowMs) {
  const dur = brainTimeDur(t);
  if (!dur) return null;
  for (let back = 0; back <= 1; back++) {
    const start = _btmStartOn(nowMs, -back, t.from);
    const end = start + dur * 60000;
    if (nowMs >= start && nowMs < end) return { start, end };
  }
  return null;
}

/** The latest start at or before `nowMs`; null for a zero-length range. */
function brainTimeLastStart(t, nowMs) {
  if (!brainTimeDur(t)) return null;
  for (let back = 0; back <= 2; back++) {
    const start = _btmStartOn(nowMs, -back, t.from);
    if (start <= nowMs) return start;
  }
  return null;
}

/** The first start after `afterMs` (epoch ms); Infinity for a zero-length range. */
function brainTimeNextStart(t, afterMs) {
  if (!brainTimeDur(t)) return Infinity;
  for (let ahead = 0; ahead <= 2; ahead++) {
    const start = _btmStartOn(afterMs, ahead, t.from);
    if (start > afterMs) return start;
  }
  return Infinity;
}

/**
 * The next start of this range to deal with for one task: { at, arm } or null.
 * `fired` is the last start dealt with (null: never seen). Never seen, it is the
 * latest start, and `arm` (only mark it) when that range is already over.
 */
function brainTimePending(t, fired, nowMs) {
  if (!brainTimeDur(t)) return null;
  if (fired == null) {
    const at = brainTimeLastStart(t, nowMs);
    return at == null ? null : { at, arm: at + brainTimeDur(t) * 60000 <= nowMs };
  }
  return { at: brainTimeNextStart(t, Math.max(fired, nowMs - BRAIN_TIME_REPLAY_MS)), arm: false };
}

/** Is a task with an arrow into `note` still going (running or paused)? */
function _btmBehind(note, byId, links) {
  return (links || []).some(l => {
    if (l.to !== note.id) return false;
    const a = byId.get(l.from);
    return !!(a && a !== note && a.task && (a.task.state === 'running' || a.task.state === 'paused'));
  });
}

/**
 * The range starts on one canvas due by `limit` (no DOM, changes nothing):
 *   list  [{ at, clock, note, link, act }], by time then note id; act 'start'
 *         (its timer is idle: start it from `at`), 'wait' (a task before it is
 *         still going), 'spend' (going or done already: only mark it) or 'arm'
 *         (never seen and already over: only mark it);
 *   next  the first start after `limit` still to come (Infinity when none).
 * `nowMs` is the real time (what "never seen" is judged by); `limit` is how far
 * to look (now, or a phone tick's time when its ticks are played in).
 */
function brainTimeEvents(nodes, links, nowMs, limit) {
  const out = { list: [], next: Infinity };
  if (!(nodes || []).some(n => n.time)) return out;
  const byId = new Map(nodes.map(n => [n.id, n]));
  brainTimePairs(nodes, links).forEach(p => {
    const task = p.note.task;
    if (!task || !(task.dur > 0)) return;
    const t = p.clock.time;
    const fired = t.fired && t.fired[p.note.id] != null ? t.fired[p.note.id] : null;
    const pend = brainTimePending(t, fired, nowMs);
    if (!pend || pend.at === Infinity) return;
    if (pend.at > limit) { if (pend.at < out.next) out.next = pend.at; return; }
    let act = 'arm';
    if (!pend.arm) act = task.state === 'idle' && !p.note.checked ? (_btmBehind(p.note, byId, links) ? 'wait' : 'start') : 'spend';
    out.list.push({ at: pend.at, clock: p.clock, note: p.note, link: p.link, act });
  });
  out.list.sort((a, b) => a.at - b.at || (a.note.id < b.note.id ? -1 : a.note.id > b.note.id ? 1 : 0));
  return out;
}

/** The clock's time with the start `at` marked as dealt with for `noteId`. */
function brainTimeMarkFired(t, noteId, at) {
  return Object.assign({}, t, { fired: Object.assign({}, t.fired || {}, { [noteId]: at }) });
}

/**
 * Started now by hand (or by its status chip) while one of its ranges is on:
 * { start, endsAt } so it ends with the range (3:00-3:30 PM started at 3:16 PM
 * runs 14 minutes), or null when none is on.
 */
function brainTimeAlignedStart(nodes, links, note, nowMs) {
  if (!note || !note.task || !(note.task.dur > 0) || !(nodes || []).some(n => n.time)) return null;
  for (const p of brainTimePairs(nodes, links)) {
    if (p.note !== note) continue;
    const occ = brainTimeOccurrence(p.clock.time, nowMs);
    if (!occ) continue;
    const endsAt = occ.start + note.task.dur * 1000;
    if (endsAt > nowMs) return { start: occ.start, endsAt };
  }
  return null;
}

/**
 * A running or paused timer given a new length goes on instead of starting
 * over: running, it ends with its range when one is on now, else that much
 * later or sooner (not before now); paused, it has that much more or less
 * left (a second at least). Shared by brainTimeSync and brainTaskSet.
 */
function brainTimeKeepGoing(task, secs, nowMs, aligned) {
  const delta = secs - task.dur;
  const base = Object.assign({}, task, { dur: secs });
  const make = typeof _btTask === 'function' ? _btTask : (o, st, x) => Object.assign({}, o, { state: st }, x);
  if (task.state === 'running') {
    const bonus = task.bonus > 0 ? task.bonus : 0;
    const endsAt = aligned ? aligned.start + (secs + bonus) * 1000 : task.endsAt + delta * 1000;
    return make(base, 'running', { endsAt: Math.max(nowMs, endsAt) });
  }
  return make(base, 'paused', { left: Math.max(1, (task.left || 0) + delta) });
}

/**
 * Give every note linked to a time object a task of that length. Called by
 * brainSaveCurrentVersion before it writes, so the saved copy carries the
 * timer and the edit that caused it (a new link, a new time) owns the undo
 * step. A note whose task already has that length is left alone. A running
 * or paused timer goes on with the new length (brainTimeKeepGoing); a done one
 * stays done; an idle one takes the length. Returns the notes it changed.
 */
function brainTimeSync(nowMs) {
  if (!brain.nodes.some(n => n.time)) return [];
  const now = nowMs || Date.now();
  const changed = [];
  brainTimeTotals(brain.nodes, brain.links).forEach((mins, id) => {
    const n = brain.nodes.find(x => x.id === id);
    const secs = mins * 60;
    if (!n || !(secs > 0) || (n.task && n.task.dur === secs)) return;
    const old = n.task;
    if (old && (old.state === 'running' || old.state === 'paused')) {
      n.task = brainTimeKeepGoing(old, secs, now, old.state === 'running' ? _btmAlignedFor(n, now) : null);
      changed.push({ id, unchecked: false, kept: true });
      return;
    }
    if (old && old.state === 'done') {   // done stays done; its next run has the new length
      n.task = Object.assign({}, old, { dur: secs });
      changed.push({ id, unchecked: false, kept: true });
      return;
    }
    const pos = old && old.pos, carry = old && old.carry;
    n.task = { dur: secs, state: 'idle' };
    if (pos) n.task.pos = pos;   // the timer stays where you put it
    if (carry) n.task.carry = true;   // so does its leftover setting (brain-tasks.js)
    const unchecked = !!n.checked && !n.todo;   // a stale check on a note goes; a Task card done stays done (brain-todo.js)
    if (unchecked) delete n.checked;
    changed.push({ id, unchecked });
  });
  // A timer set afresh may start on time again, its range being on now.
  changed.forEach(c => { if (!c.kept) _btmForget(c.id); });
  // A mark for a task no longer linked to that clock goes, so linking it again is a fresh start.
  const pairs = new Set(brainTimePairs(brain.nodes, brain.links).map(p => p.clock.id + '>' + p.note.id));
  brain.nodes.forEach(k => {
    if (!k.time || !k.time.fired) return;
    const keep = Object.keys(k.time.fired).filter(id => pairs.has(k.id + '>' + id));
    if (keep.length === Object.keys(k.time.fired).length) return;
    const fired = {};
    keep.forEach(id => { fired[id] = k.time.fired[id]; });
    k.time = Object.assign({}, k.time, { fired });
  });
  if (changed.length) setTimeout(() => _btmShowSynced(changed), 0);
  return changed;
}

/** A range of this note's that is on now: { start } (its running timer then ends with it), or null. */
function _btmAlignedFor(n, now) {
  for (const p of brainTimePairs(brain.nodes, brain.links)) {
    if (p.note !== n) continue;
    const occ = brainTimeOccurrence(p.clock.time, now);
    if (occ) return { start: occ.start };
  }
  return null;
}

/** Every clock forgets it dealt with this note's ranges. */
function _btmForget(noteId) {
  brain.nodes.forEach(k => {
    if (!k.time || !k.time.fired || k.time.fired[noteId] == null) return;
    const fired = Object.assign({}, k.time.fired);
    delete fired[noteId];
    k.time = Object.assign({}, k.time, { fired });
  });
}

/** On screen: the timers appear or change, and a pulse runs from each clock to its note. */
function _btmShowSynced(changed) {
  if (document.body.dataset.route !== 'visualization') return;
  if (changed.some(c => c.unchecked)) brainRenderCanvas();
  else changed.forEach(c => { if (typeof brainTaskRepaint === 'function') brainTaskRepaint(c.id); });
  if (typeof _btSchedule === 'function') _btSchedule();   // a timer may have a new end, or may start on time now
  if (typeof brainTaskPulse !== 'function') return;
  changed.forEach(c => {
    const link = brain.links.find(l => {
      const other = l.from === c.id ? l.to : (l.to === c.id ? l.from : null);
      const n = other && brain.nodes.find(x => x.id === other);
      return !!(n && n.time);
    });
    if (!link) return;
    brainTaskPulse(link, () => {
      const el = document.querySelector(`#viz-nodes-layer > .viz-node[data-node-id="${c.id}"]`);
      if (!el) return;
      el.classList.remove('bt-arrive');
      void el.offsetWidth;   // restart the ring if it is still playing
      el.classList.add('bt-arrive');
      setTimeout(() => el.classList.remove('bt-arrive'), 900);
    });
  });
}

/* ── Making one ───────────────────────────────────────────────── */

/** A new time object: at (x, y) on the canvas, or in the middle of the view. */
function brainTimeInsert(x, y) {
  if (typeof vizClosePopups === 'function') vizClosePopups();
  brainPushUndo();
  _brainEnsureVersion();
  const placed = x != null && y != null;
  const c = document.getElementById('viz-canvas-container');
  const r = c ? c.getBoundingClientRect() : { width: 800, height: 600 };
  const node = {
    id: 'bn_' + generateId(), commentContent: '', color: null,
    x: Math.round(placed ? x : (r.width / 2 - brain.pan.x) / brain.zoom - 180),
    y: Math.round(placed ? y : (r.height / 2 - brain.pan.y) / brain.zoom - 55),
    time: brainTimeNewRange(brain.nodes, _btmLastId)
  };
  _btmLastId = node.id;   // the next one follows on from this one
  if (typeof brainRememberKind === 'function') brainRememberKind(node);   // the next double-click makes another
  // The colours you last gave a note; not its border, which is drawn for text.
  const look = typeof _brainLastStyle === 'function' ? _brainLastStyle() : {};
  ['color', 'bg', 'textColor'].forEach(k => { if (look[k] != null) node[k] = look[k]; });
  brain.nodes.push(node);
  brain.selectedNodeId = node.id;
  brainRenderCanvas(); brainSaveCurrentVersion();
  // The first wheel has the keyboard, ready for "530a".
  setTimeout(() => {
    const first = document.querySelector(`.btm-clock[data-btm="${node.id}"] .btm-dig`);
    if (first) first.focus({ preventScroll: true });
  }, 0);
}

/** The canvas menu's Add Time Range: where it was opened. */
function brainCtxAddTime() {
  brainHideAllMenus();
  brainTimeInsert(brain.contextPos && brain.contextPos.x, brain.contextPos && brain.contextPos.y);
}

/* ── Drawing it ───────────────────────────────────────────────── */

/** The hour's two digits, each its own glyph so they sit as far apart as the
 *  minutes' two wheels do; a leading 0 is dim. */
function _btmHourHTML(h) {
  const two = String(h).padStart(2, '0');
  return `<i${h < 10 ? ' class="btm-lead"' : ''}>${two[0]}</i><i>${two[1]}</i>`;
}

/** The length chip between the faces: "4h 30m", with a moon past midnight. */
function _btmDurHTML(t) {
  const dur = brainTimeDur(t);
  return (t.to < t.from ? `<span class="btm-night">${_BTM_SVG.moon}</span>` : '') + brainTimeFmtDur(dur);
}

function _btmDurTitle(t) {
  const dur = brainTimeDur(t);
  if (!dur) return 'Start and end are the same';
  return brainTimeLabel(t.from) + ' to ' + brainTimeLabel(t.to) + (t.to < t.from ? ', past midnight' : '');
}

function _btmFaceHTML(end, mins) {
  const t = brainTime12(mins);
  const word = end === 'from' ? 'Start' : 'End';
  const dig = (part, html, now, min, max, what) =>
    `<span class="btm-dig" data-end="${end}" data-part="${part}" tabindex="0" role="spinbutton"`
    + ` aria-label="${word} ${what}" aria-valuenow="${now}" aria-valuemin="${min}" aria-valuemax="${max}"`
    + ` title="Scroll on it, or click and use the arrow keys">`
    + `<button type="button" class="btm-step btm-up" tabindex="-1" aria-hidden="true">${_BTM_SVG.up}</button>`
    + `<span class="btm-win"><span class="btm-roll">${html}</span></span>`
    + `<button type="button" class="btm-step btm-dn" tabindex="-1" aria-hidden="true">${_BTM_SVG.down}</button></span>`;
  return `<div class="btm-face" data-end="${end}"><span class="btm-word">${word}</span><div class="btm-digits">`
    + dig('h', _btmHourHTML(t.h), t.h, 1, 12, 'hour')
    + '<span class="btm-colon" aria-hidden="true">:</span>'
    + dig('mt', String(Math.floor(t.m / 10)), Math.floor(t.m / 10), 0, 5, 'minutes, tens')
    + dig('mo', String(t.m % 10), t.m % 10, 0, 9, 'minutes, ones')
    + `<span class="btm-ap" data-end="${end}" data-part="ap" tabindex="0" role="switch" aria-checked="${t.ap === 'PM'}"`
    + ` aria-label="${word} AM or PM (checked is PM)" title="Click, scroll, or press A / P">`
    + `<i class="${t.ap === 'AM' ? 'on' : ''}">AM</i><i class="${t.ap === 'PM' ? 'on' : ''}">PM</i></span>`
    + '</div></div>';
}

/** The clock, inside the note's body (brainRenderCanvas): start, its length, end. */
function brainTimeBodyHTML(node) {
  const t = node.time;
  const dur = brainTimeDur(t);
  return `<div class="btm-clock" data-btm="${node.id}">`
    + _btmFaceHTML('from', t.from)
    + `<span class="btm-mid"><span class="btm-dur${dur ? '' : ' is-zero'}" role="status" title="${_btmDurTitle(t)}">${_btmDurHTML(t)}</span>`
    + `<span class="btm-arrow">${_BTM_SVG.arrow}</span></span>`
    + _btmFaceHTML('to', t.to)
    + '</div>' + _btmNowHTML(t);
}

/* ── Now, soon, or done ───────────────────────────────────────
   Under the clock, where the day is against it: "Now · 1h 20m left",
   "Starts in 40m" (amber within the hour), "Ended 2h ago". Times are a time
   of day, so it is today's: a range that runs past midnight is "Now" from its
   start until its end the next morning. Repainted on the minute while a clock
   is on screen (_btmNowTick). */

/** { state: 'now' | 'soon' | 'later' | 'done', text } for minutes after midnight `now`, or null for a zero-length range. */
function brainTimeNow(t, now) {
  const D = BRAIN_TIME_DAY;
  if (!t || !brainTimeDur(t)) return null;
  const m = ((Math.floor(now) % D) + D) % D;
  const across = t.to < t.from;
  const inside = across ? (m >= t.from || m < t.to) : (m >= t.from && m < t.to);
  if (inside) return { state: 'now', text: 'Now · ' + brainTimeFmtDur(((t.to - m) % D + D) % D) + ' left' };
  const until = ((t.from - m) % D + D) % D;
  const ago = ((m - t.to) % D + D) % D;
  const starts = { state: until <= 60 ? 'soon' : 'later', text: 'Starts in ' + brainTimeFmtDur(until) };
  if (!across) return m < t.from ? starts : { state: 'done', text: 'Ended ' + brainTimeFmtDur(ago) + ' ago' };
  return ago < until ? { state: 'done', text: 'Ended ' + brainTimeFmtDur(ago) + ' ago' } : starts;
}

function _btmMinutesNow(d) {
  const x = d || new Date();
  return x.getHours() * 60 + x.getMinutes();
}

function _btmNowHTML(t) {
  const n = brainTimeNow(t, _btmMinutesNow());
  return n ? `<div class="btm-now is-${n.state}">${n.text}</div>` : '<div class="btm-now is-none"></div>';
}

/** Every clock on the canvas: its line brought up to date. */
function _btmPaintNow() {
  const els = document.querySelectorAll('#viz-nodes-layer > .viz-node.is-time');
  const now = _btmMinutesNow();
  els.forEach(el => {
    const node = brain.nodes.find(n => n.id === el.dataset.nodeId && n.time);
    const line = el.querySelector('.btm-now');
    if (!node || !line) return;
    const n = brainTimeNow(node.time, now);
    const cls = 'btm-now is-' + (n ? n.state : 'none'), text = n ? n.text : '';
    if (line.className !== cls) line.className = cls;
    if (line.textContent !== text) line.textContent = text;
  });
  return els.length;
}

/** On the minute, while a clock is on screen; it stops by itself when none is. */
function _btmNowTick() {
  _btmNowTimer = 0;
  if (document.body.dataset.route !== 'visualization' || !_btmPaintNow()) return;
  _btmNowSchedule();
}

function _btmNowSchedule() {
  if (_btmNowTimer) return;
  const d = new Date();
  _btmNowTimer = setTimeout(_btmNowTick, (60 - d.getSeconds()) * 1000 - d.getMilliseconds() + 50);
}

/** Mark the rendered note as a clock and wire its wheels (brainRenderCanvas). */
function brainTimeDecorate(el, node) {
  el.classList.add('is-time');
  const root = el.querySelector('.btm-clock');
  if (root) _btmBind(root, node.id);
  _btmNowSchedule();
}

/** Bring every digit and the length up to date, in place. */
function _btmPaint(root, node, moved) {
  const t = node.time;
  ['from', 'to'].forEach(end => {
    const x = brainTime12(t[end]);
    const vals = { h: [x.h, _btmHourHTML(x.h)], mt: [Math.floor(x.m / 10)], mo: [x.m % 10] };
    Object.keys(vals).forEach(part => {
      const d = root.querySelector(`.btm-dig[data-end="${end}"][data-part="${part}"]`);
      if (!d) return;
      const [now, html] = vals[part];
      if (d.getAttribute('aria-valuenow') === String(now)) return;
      d.setAttribute('aria-valuenow', String(now));
      const roll = d.querySelector('.btm-roll');
      if (!roll) return;
      roll.innerHTML = html || String(now);
      if (moved && moved.end === end && moved.part === part) _btmRoll(roll, moved.dir);
    });
    const ap = root.querySelector(`.btm-ap[data-end="${end}"]`);
    if (ap && ap.getAttribute('aria-checked') !== String(x.ap === 'PM')) {
      ap.setAttribute('aria-checked', String(x.ap === 'PM'));
      const [am, pm] = ap.querySelectorAll('i');
      if (am) am.classList.toggle('on', x.ap === 'AM');
      if (pm) pm.classList.toggle('on', x.ap === 'PM');
    }
  });
  const chip = root.querySelector('.btm-dur');
  if (chip) {
    chip.innerHTML = _btmDurHTML(t);
    chip.classList.toggle('is-zero', !brainTimeDur(t));
    chip.title = _btmDurTitle(t);
  }
  _btmPaintNow();   // a new time moves the Now / Starts in line with it
}

/** The new value rolls in: from below when it went up, from above when it went down. */
function _btmRoll(roll, dir) {
  if (typeof roll.animate !== 'function') return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  roll.getAnimations().forEach(a => a.cancel());
  roll.animate([
    { transform: `translateY(${dir < 0 ? -55 : 55}%)`, opacity: 0.1 },
    { transform: 'translateY(0)', opacity: 1 }
  ], { duration: 170, easing: 'cubic-bezier(.2,.8,.2,1)' });
}

function _btmBad(el) {
  if (!el) return;
  el.classList.remove('is-bad');
  void el.offsetWidth;
  el.classList.add('is-bad');
  setTimeout(() => el.classList.remove('is-bad'), 400);
}

/* ── Changing it ──────────────────────────────────────────────── */

/** Put a new time on one end; one undo step per run of changes; saved once it settles. */
function _btmApply(nodeId, end, mins, moved) {
  const node = brain.nodes.find(n => n.id === nodeId);
  if (!node || !node.time || node.time[end] === mins) return;
  _btmLastId = nodeId;
  const now = performance.now();
  if (!_btmBurst || _btmBurst.id !== nodeId || now - _btmBurst.at > BRAIN_TIME_BURST_MS) brainPushUndo();
  _btmBurst = { id: nodeId, at: now };
  node.time = Object.assign({}, node.time, { [end]: mins });
  // New times are a range never seen: on now, its task starts; over already, nothing is played back.
  delete node.time.fired;
  const root = document.querySelector(`.btm-clock[data-btm="${nodeId}"]`);
  if (root) _btmPaint(root, node, moved);
  clearTimeout(_btmSaveTimer);
  _btmSaveTimer = setTimeout(() => {
    _btmSaveTimer = 0;
    brainSaveCurrentVersion();
    if (typeof _btSchedule === 'function') _btSchedule();
  }, BRAIN_TIME_SAVE_MS);
}

/** Turn one wheel one step. */
function _btmStep(nodeId, end, part, dir) {
  const node = brain.nodes.find(n => n.id === nodeId);
  if (!node || !node.time) return;
  _btmApply(nodeId, end, brainTimeStep(node.time[end], part, dir), { end, part, dir });
}

/** One wheel event -> +1 (scrolled up), -1 (down) or 0 (not far enough yet, on a trackpad). */
function _btmWheelSteps(e) {
  let dy = e.deltaY;
  if (e.deltaMode === 1) dy *= 33; else if (e.deltaMode === 2) dy *= 400;
  if (!dy) return 0;
  const now = performance.now();
  if (now - _btmWheel.at > 220 || Math.sign(dy) !== Math.sign(_btmWheel.acc)) _btmWheel.acc = 0;
  _btmWheel.at = now;
  if (Math.abs(dy) >= BRAIN_TIME_STEP_PX) { _btmWheel.acc = 0; return dy < 0 ? 1 : -1; }
  _btmWheel.acc += dy;
  if (Math.abs(_btmWheel.acc) < BRAIN_TIME_STEP_PX) return 0;
  const s = _btmWheel.acc < 0 ? 1 : -1;
  _btmWheel.acc = 0;
  return s;
}

/** The wheels in keyboard order: start h, tens, ones, AM/PM, then the end's. */
function _btmFocusables(root) {
  return [...root.querySelectorAll('.btm-dig, .btm-ap')];
}

function _btmFocusPart(root, end, part) {
  const el = root.querySelector(`[data-end="${end}"][data-part="${part}"]`);
  if (el) el.focus({ preventScroll: true });
}

// A press anywhere off the clock takes the keyboard back from its wheel, so
// the canvas's keys (Delete, F, L) work again. The canvas's own press may
// prevent the default, which would leave the focus where it was.
document.addEventListener('pointerdown', e => {
  // Pressing a clock (anywhere on it) makes it the one a new clock follows on from.
  const pressed = e.target && e.target.closest && e.target.closest('#viz-nodes-layer > .viz-node.is-time');
  if (pressed && pressed.dataset.nodeId) _btmLastId = pressed.dataset.nodeId;
  const a = document.activeElement;
  const clock = a && a.closest && a.closest('.btm-clock');
  if (clock && !(e.target && e.target.closest && e.target.closest('.btm-clock') === clock)) a.blur();
}, true);

function _btmBind(root, nodeId) {
  const wheelOf = e => e.target.closest && e.target.closest('.btm-dig, .btm-ap');

  // Scroll on a wheel turns it; anywhere else on the card the canvas zooms as usual.
  root.addEventListener('wheel', e => {
    const w = wheelOf(e);
    if (!w || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    e.stopPropagation();
    const dir = _btmWheelSteps(e);
    if (dir) _btmStep(nodeId, w.dataset.end, w.dataset.part, dir);
  }, { passive: false });

  // A wheel is not the note: pressing it never drags, selects or opens the editor.
  root.addEventListener('pointerdown', e => { if (wheelOf(e)) e.stopPropagation(); });
  root.addEventListener('mousedown', e => {
    const step = e.target.closest('.btm-step');
    if (!step) return;
    e.preventDefault();   // the chevron keeps the keyboard on its digit
    const d = step.closest('.btm-dig');
    if (d) d.focus({ preventScroll: true });
  });
  root.addEventListener('dblclick', e => { if (wheelOf(e)) e.stopPropagation(); });
  root.addEventListener('click', e => {
    const w = wheelOf(e);
    if (!w) return;
    e.stopPropagation();   // not a click on the note: no select, no redraw that would take the focus
    if (typeof brainHideAllMenus === 'function') brainHideAllMenus();
    if (typeof vizClosePopups === 'function') vizClosePopups();
    const step = e.target.closest('.btm-step');
    if (step) _btmStep(nodeId, w.dataset.end, w.dataset.part, step.classList.contains('btm-up') ? 1 : -1);
    else if (w.dataset.part === 'ap') _btmStep(nodeId, w.dataset.end, 'ap', 1);
  });

  // The keyboard, on a focused wheel. Every key stops here, so the canvas's
  // own keys (Delete, F, L, +, -) never act while you type a time.
  root.addEventListener('keydown', e => {
    const w = wheelOf(e);
    if (!w || e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return;
    e.stopPropagation();
    const end = w.dataset.end, part = w.dataset.part;
    const node = brain.nodes.find(n => n.id === nodeId);
    if (!node || !node.time) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      _btmStep(nodeId, end, part, e.key === 'ArrowUp' ? 1 : -1);
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const all = _btmFocusables(root);
      const i = all.indexOf(w) + (e.key === 'ArrowRight' ? 1 : -1);
      if (all[i]) all[i].focus({ preventScroll: true });
      return;
    }
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); w.blur(); return; }
    if (part === 'ap' && (e.key === ' ' || e.key === 'Spacebar')) {
      e.preventDefault();
      _btmStep(nodeId, end, 'ap', 1);
      return;
    }
    if (e.key.length !== 1) return;
    e.preventDefault();
    const key = nodeId + ':' + end;
    const prev = _btmTyped && _btmTyped.key === key && performance.now() - _btmTyped.at < 1200 ? _btmTyped.d : null;
    const out = brainTimeType(node.time[end], part, e.key, part === 'h' ? prev : null);
    _btmTyped = null;
    if (!out) { _btmBad(w); return; }
    if (part === 'h' && e.key === '1' && out.next === null) _btmTyped = { key, d: 1, at: performance.now() };
    const was = node.time[end];
    _btmApply(nodeId, end, out.mins, { end, part: /^[ap]$/i.test(e.key) ? 'ap' : part, dir: out.mins >= was ? 1 : -1 });
    if (out.next) _btmFocusPart(root, end, out.next);
    else if (/^[ap]$/i.test(e.key) && end === 'from') _btmFocusPart(root, 'to', 'h');   // on to the end time
  });
}
