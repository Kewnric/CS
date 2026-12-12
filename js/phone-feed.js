/* ============================================================
   PHONE-FEED.JS — the task feed the phone app ("Next") reads
   ------------------------------------------------------------
   Signed in, every Brain save publishes one small document,
   users/<uid>/phone/feed: each Task card and timed note on every canvas
   (title, steps, due, timer, done), the arrows between them and the
   canvases' names. The phone app (github.com/Kewnric/next) listens to it,
   counts down from the saved end times and works the chain out itself
   with the same rule as brain-tasks.js, so nothing here runs on a timer:
   a feed is written only when the tasks really changed (compared as
   text), 1.5 s after the last save, and at once when the tab is hidden.

   The phone sends back what was ticked there through
   users/<uid>/phone/inbox: { items: [{ id, k, sub?, ok?, done?, at }] }.
     k     the task: "<version id>|<directory id or ''>|<node id>"
     sub   a step's id; ok = ticked or not
     done  true / false: the task done or not done, at `at`. A timed task
           done on the phone hands its leftover time on from then, not from
           when this tab read it.
   Applying sets a value (never toggles), so two tabs reading the same item
   agree; applied items are taken off the list (arrayRemove). Each is played
   in at its own time: the chain is caught up to it first (_btCatchUp), and
   on opening the timer engine waits for the inbox (phoneInboxHolds, 10 s at
   most), so the PC ends up where the phone already is.

   Time ranges ride along on their tasks (rng), so the phone starts a task
   when its range begins with this page closed (brain-time.js, next/src/sim.js).

   Never for Guest, nor while the cloud load failed or another account holds
   the device's online slot. Off with localStorage ssp.phoneFeed = '0'.
   Tests: node tools/test-phone-feed.js
   ============================================================ */

const PHONE_FEED_VER = 1;
const PHONE_FEED_DONE_KEEP = 36 * 3600000;   // done tasks stay this long (the phone's "Cleared today")
const PHONE_FEED_MAX = 300;                  // tasks in one feed, at most

let _pfTimer = 0;
let _pfSent = '';          // the last feed written, as text, and for whom
let _pfSentUid = null;
let _pfInboxOff = null;
let _pfInboxUid = null;
let _pfInboxSeen = false;  // the inbox has been read once for this account (the engine waits for it, phoneInboxHolds)
let _pfHoldFrom = 0;
const PHONE_INBOX_HOLD_MS = 10000;   // the engine waits this long at most for the phone's ticks
const _pfApplied = new Set();

/** The account to publish for, or null (Guest, signed out, switched off, not this device's slot). */
function _pfUid() {
  try {
    if (localStorage.getItem('ssp.phoneFeed') === '0') return null;
    if (typeof storageMode === 'undefined' || storageMode !== 'online') return null;
    const u = typeof currentFirebaseUser !== 'undefined' ? currentFirebaseUser : null;
    if (!u || !u.uid) return null;
    if (typeof _cloudLoadFailedFor !== 'undefined' && _cloudLoadFailedFor === u.uid) return null;
    if (localStorage.getItem('ssp.onlineOwner') !== u.uid) return null;
    return u.uid;
  } catch (_) { return null; }
}

function _pfClip(s, max) {
  const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1) + '…' : t;
}

function _pfKey(c, n) { return c.v.id + '|' + (c.dirId || '') + '|' + n.id; }

/** A canvas's name as the Tasks panel says it: "Week plan › Errands". */
function _pfWhere(c) {
  let s = c.v.name || 'Canvas';
  if (c.dirId && typeof _brainAllNotes === 'function') {
    const owner = _brainAllNotes(c.v).find(o => o.n.dirId === c.dirId);
    if (owner && typeof brainNodeName === 'function') s += ' › ' + brainNodeName(owner.n, 30);
  }
  return s;
}

/** The timer, as the engine keeps it (brain-tasks.js), with nothing undefined (Firestore refuses it). */
function _pfTask(t) {
  const o = { dur: Math.max(1, Math.round(t.dur || 0)), state: t.state || 'idle' };
  if (t.state === 'running' && t.endsAt > 0) o.endsAt = t.endsAt;
  if (t.state === 'paused' && t.left > 0) o.left = t.left;
  if (t.bonus > 0 && (t.state === 'running' || t.state === 'paused')) o.bonus = t.bonus;
  if (t.carry) o.carry = true;
  if (t.startedAt > 0) o.startedAt = t.startedAt;
  if (t.doneAt > 0) o.doneAt = t.doneAt;
  return o;
}

/**
 * The feed: { v, canvases: [{ name }], tasks: [...], links: [{ f, t }] }. A task is
 * { k, c (canvas index), title, card?, note?, pri?, due?, doing?, subs?: [{ i, t, ok? }],
 * done?, doneAt?, task?, rng?: [{ f, t, x? }] }. Lists of lists are not allowed in
 * Firestore, so steps and links are objects. rng: the time ranges that start the task
 * (brain-time.js), minutes after midnight from f to t, and x the last start already
 * dealt with (time.fired) -- the phone starts it on time with this page closed.
 */
function phoneFeedBuild(now) {
  now = now || Date.now();
  const canvases = [], tasks = [], links = [];
  (typeof _btCanvases === 'function' ? _btCanvases() : []).forEach(c => {
    const g = _btGraph(c);
    const here = new Map();
    let ci = -1;
    const ranges = new Map();   // note id -> its ranges, in the engine's order
    if (typeof brainTimePairs === 'function') brainTimePairs(g.nodes || [], g.links || []).forEach(p => {
      const r = { f: p.clock.time.from, t: p.clock.time.to };
      const x = p.clock.time.fired && p.clock.time.fired[p.note.id];
      if (x > 0) r.x = x;
      if (!ranges.has(p.note.id)) ranges.set(p.note.id, []);
      ranges.get(p.note.id).push(r);
    });
    (g.nodes || []).forEach(n => {
      if (!n || (!n.todo && !n.task) || tasks.length >= PHONE_FEED_MAX) return;
      const doneAt = n.checked ? (n.checkedAt || (n.task && n.task.doneAt) || 0) : 0;
      if (n.checked && doneAt && now - doneAt > PHONE_FEED_DONE_KEEP) return;
      if (ci < 0) { ci = canvases.length; canvases.push({ name: _pfClip(_pfWhere(c), 80) }); }
      const k = _pfKey(c, n);
      const name = n.todo ? (n.todo.title || 'Task')
        : (typeof brainNodeName === 'function' ? brainNodeName(n, 120) : String(n.commentContent || '').split('\n')[0]);
      const t = { k, c: ci, title: _pfClip(name, 120) || 'Task' };
      if (n.todo) {
        t.card = true;
        if (n.todo.note) t.note = _pfClip(n.todo.note, 400);
        if (n.todo.pri > 0) t.pri = Math.min(3, n.todo.pri);
        if (n.todo.due > 0) t.due = n.todo.due;
        if (n.todo.doing) t.doing = true;
        const subs = (n.todo.subs || []).filter(s => s && s.id).slice(0, 40)
          .map(s => (s.ok ? { i: String(s.id), t: _pfClip(s.t, 120), ok: true } : { i: String(s.id), t: _pfClip(s.t, 120) }));
        if (subs.length) t.subs = subs;
      }
      if (n.checked) { t.done = true; if (doneAt) t.doneAt = doneAt; }
      if (n.task) t.task = _pfTask(n.task);
      if (n.task && ranges.has(n.id)) t.rng = ranges.get(n.id).slice(0, 8);
      here.set(n.id, k);
      tasks.push(t);
    });
    (g.links || []).forEach(l => {
      const f = here.get(l.from), to = here.get(l.to);
      if (f && to && f !== to) links.push({ f, t: to });
    });
  });
  return { v: PHONE_FEED_VER, canvases, tasks, links };
}

/** After a Brain save: publish soon (many saves in a row write once). */
function phoneFeedQueue() {
  if (!_pfUid()) return;
  clearTimeout(_pfTimer);
  _pfTimer = setTimeout(phoneFeedFlush, 1500);
}

/** Write the feed now if the tasks changed since the last one. */
function phoneFeedFlush() {
  clearTimeout(_pfTimer);
  _pfTimer = 0;
  const uid = _pfUid();
  if (!uid || typeof fbDb === 'undefined') return;
  // Not before the account's brain is read (brain-tasks.js sets this when it loads),
  // or a half-started page would publish an empty list over the phone's.
  if (typeof _btBooted === 'undefined' || !_btBooted) return;
  _pfInboxWatch();
  const feed = phoneFeedBuild(Date.now());
  const text = JSON.stringify(feed);
  if (text === _pfSent && uid === _pfSentUid) return;
  _pfSent = text;
  _pfSentUid = uid;
  fbDb.collection('users').doc(uid).collection('phone').doc('feed')
    .set(Object.assign({ at: Date.now() }, feed))
    .catch(e => {
      console.warn('[Phone feed] not written', e);
      if (_pfSent === text) _pfSent = '';   // try again on the next save
    });
}

/* ── What the phone sends back ───────────────────────────────── */

/** Listen to the inbox while signed in (one read per change). */
function _pfInboxWatch() {
  const uid = _pfUid();
  if (uid === _pfInboxUid) return;
  if (_pfInboxOff) { try { _pfInboxOff(); } catch (_) { /* gone already */ } }
  _pfInboxOff = null;
  if (_pfInboxUid) _pfHoldFrom = 0;   // another account: its own wait (not the sign-in coming back after a refresh)
  _pfInboxUid = uid;
  _pfInboxSeen = false;
  if (!uid || typeof fbDb === 'undefined') return;
  const ref = fbDb.collection('users').doc(uid).collection('phone').doc('inbox');
  _pfInboxOff = ref.onSnapshot(snap => {
    if (snap.metadata && snap.metadata.hasPendingWrites) return;
    const d = snap.exists ? snap.data() : null;
    const items = d && Array.isArray(d.items) ? d.items : [];
    if (items.length) phoneInboxApply(items, ref);   // marks the inbox read once they are in
    else _pfInboxRead();
  }, e => { console.warn('[Phone inbox]', e); _pfInboxRead(); });
}

/** The phone's ticks are in (or there were none): the engine may play back the rest. */
function _pfInboxRead() {
  if (_pfInboxSeen) return;
  _pfInboxSeen = true;
  if (typeof _btBooted !== 'undefined' && _btBooted && typeof _btFire === 'function') _btFire();   // it was waiting
}

/**
 * Should the timer engine wait before playing back what came due while this
 * page was closed? Yes while the phone's ticks have not been read yet for the
 * account it publishes for (a task done on the phone at 3:10 PM must be in
 * place before 3:20 PM's end is played back), for 10 s at most.
 */
function phoneInboxHolds() {
  if (_pfInboxSeen) return false;
  // This device publishes for an account (its online slot has an owner), even if the
  // sign-in has not come back yet after a refresh: wait for that account's inbox.
  let expected = false;
  try {
    expected = localStorage.getItem('ssp.phoneFeed') !== '0' && typeof storageMode !== 'undefined'
      && storageMode === 'online' && !!localStorage.getItem('ssp.onlineOwner');
  } catch (_) { expected = false; }
  if (!expected) return false;
  if (!_pfHoldFrom) _pfHoldFrom = Date.now();
  if (Date.now() - _pfHoldFrom > PHONE_INBOX_HOLD_MS) return false;
  _pfInboxWatch();
  return true;
}

/** Seconds a timer had left at `at`: what a task done then hands on. */
function _pfLeftAt(task, at) {
  if (!task) return 0;
  if (task.state === 'running') return Math.max(0, Math.floor((task.endsAt - at) / 1000));
  if (task.state === 'paused') return Math.max(0, Math.floor(task.left || 0));
  return 0;
}

function _pfFind(k) {
  const all = typeof _btCanvases === 'function' ? _btCanvases() : [];
  for (const c of all) {
    const g = _btGraph(c);
    const n = (g.nodes || []).find(x => x && _pfKey(c, x) === k);
    if (n) return { c, g, n };
  }
  return null;
}

/**
 * Apply the phone's items to the brain. Pure apart from the brain it edits: returns
 * { live, stored, steps, done, undone, names, applied } and saves nothing.
 */
function phoneInboxRun(items, now) {
  const r = { live: false, stored: false, steps: 0, done: 0, undone: 0, names: [], applied: [], undo: false, started: [] };
  const caught = typeof _btReport === 'function' ? _btReport() : null;
  items.slice().sort((a, b) => (a.at || 0) - (b.at || 0)).forEach(it => {
    if (!it || !it.id) return;
    r.applied.push(it);
    const at = Math.min(it.at > 0 ? it.at : now, now);
    // The chain as it stood then: every end and range start up to the tick, as the phone saw it.
    if (caught && typeof _btCatchUp === 'function') _btCatchUp(at, now, caught);
    const f = _pfFind(it.k);
    if (!f) return;   // gone from the PC: nothing to do
    const { c, g, n } = f;
    let changed = false;
    if (it.sub != null) {
      const s = n.todo && (n.todo.subs || []).find(x => String(x.id) === String(it.sub));
      if (s && !!s.ok !== !!it.ok) {
        if (g.live && !r.undo) { r.undo = true; if (typeof brainPushUndo === 'function') brainPushUndo(); }
        if (it.ok) s.ok = true; else delete s.ok;
        r.steps++;
        changed = true;
      }
    } else if (it.done === true && !n.checked) {
      if (g.live && !r.undo) { r.undo = true; if (typeof brainPushUndo === 'function') brainPushUndo(); }
      n.checked = true;
      n.checkedAt = at;
      if (n.todo) delete n.todo.doing;
      if (n.task && n.task.state !== 'done') {
        const bonus = n.task.carry ? _pfLeftAt(n.task, at) : 0;
        n.task = _btTask(n.task, 'done', { doneAt: at });
        r.started.push(..._btStartNext(g, n, at, bonus));
      }
      r.done++;
      r.names.push(typeof _btName === 'function' ? _btName(n) : 'Task');
      changed = true;
    } else if (it.done === false && n.checked) {
      if (g.live && !r.undo) { r.undo = true; if (typeof brainPushUndo === 'function') brainPushUndo(); }
      delete n.checked;
      if (n.todo) delete n.todo.doing;
      if (typeof brainTaskUndone === 'function') brainTaskUndone(n);
      r.undone++;
      changed = true;
    }
    if (!changed) return;
    n.updatedAt = Math.max(n.updatedAt || 0, at);
    if (g.live) r.live = true;
    else { r.stored = true; c.v.updatedAt = Math.max(c.v.updatedAt || 0, now); }
  });
  if (caught) {
    if (caught.live) r.live = true;
    if (caught.stored) r.stored = true;
  }
  return r;
}

function phoneInboxApply(items, ref) {
  // The account's brain must be read first; the listener calls again on the next change.
  if (typeof _btBooted === 'undefined' || !_btBooted) { setTimeout(() => phoneInboxApply(items, ref), 2000); return; }
  const fresh = items.filter(it => it && it.id && !_pfApplied.has(it.id));
  if (!fresh.length) { _pfInboxRead(); return; }
  const r = phoneInboxRun(fresh, Date.now());
  r.applied.forEach(it => _pfApplied.add(it.id));
  if (r.live) {
    if (typeof brainRenderCanvas === 'function') brainRenderCanvas();
    if (typeof brainSaveCurrentVersion === 'function') brainSaveCurrentVersion();
    if (r.started.length && typeof brainTaskPulses === 'function') brainTaskPulses(r.started);
  } else if (r.stored && typeof brainSave === 'function') brainSave();
  if (r.live || r.stored) {
    if (typeof _btSchedule === 'function') _btSchedule();
    if (typeof brainTodoAfter === 'function') brainTodoAfter();
    if (typeof toast === 'function') {
      const bits = [];
      if (r.done) bits.push(r.done === 1 ? '“' + r.names[0] + '” done' : r.done + ' tasks done');
      if (r.steps) bits.push(r.steps + (r.steps === 1 ? ' step' : ' steps') + ' ticked');
      if (r.undone) bits.push(r.undone + (r.undone === 1 ? ' task' : ' tasks') + ' undone');
      toast('From your phone: ' + bits.join(', ') + '.', { type: 'success' });
    }
  }
  if (ref && typeof firebase !== 'undefined' && r.applied.length) {
    ref.update({ items: firebase.firestore.FieldValue.arrayRemove(...r.applied) })
      .catch(e => console.warn('[Phone inbox] not cleared', e));
  }
  _pfInboxRead();
}

/* ── Wiring ───────────────────────────────────────────────────── */

// Hidden or closing: write what is pending now. Signed in or out: follow it.
document.addEventListener('visibilitychange', () => { if (document.hidden && _pfTimer) phoneFeedFlush(); });
if (typeof fbAuth !== 'undefined' && fbAuth && typeof fbAuth.onAuthStateChanged === 'function') {
  fbAuth.onAuthStateChanged(() => {
    // The storage choice and the device slot are settled a moment after the sign-in itself.
    setTimeout(() => { _pfInboxWatch(); phoneFeedQueue(); }, 4000);
  });
}
