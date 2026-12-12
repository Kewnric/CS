/* Tests for Time ranges starting their tasks on time (brain-time.js "Starting on
   time" + brain-tasks.js _btCatchUp), run on the real engine in a vm with a fake clock:
   - the range's occurrence, its latest and next start, and what is pending;
   - at the start the linked task starts, timed from the range's start, and its
     end starts the next task along the arrow (the chain goes on);
   - a range never seen: on now it starts its task (opened mid-range: what is
     left), over already it is only marked;
   - closed for the afternoon: every start and end is played back in time order,
     as the phone app works it out, and a phone tick is played in at its time;
   - once per day's range: a timer reset inside its range stays reset;
   - it waits while the task before it is still going; that one's end starts it;
   - a done task, or one already going, is not started again;
   - started by hand inside its range it ends with the range;
   - a new length (range or timer) keeps a running or paused timer going, and a
     timer's new length moves its range's end;
   - opening signed in, the engine waits for the phone's ticks (10 s at most);
   - the marks are not edits (brainNoteSig).
   Run: node tools/test-brain-time-start.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + (e && e.stack || e)); }
}
function eq(a, b, what) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error(what + ': expected ' + y + ', got ' + x);
}

const MIN = 60000;
const at = (h, m, day) => new Date(2026, 11, day || 13, h, m).getTime();
let clockNow = at(14, 0);
const toasts = [];
let chimes = 0;
const ctx = vm.createContext({
  console, Map, Set, Math, JSON, String, Number, Object, Array, RegExp, Intl,
  Date: class extends Date { constructor(...a) { if (a.length) super(...a); else super(clockNow); } static now() { return clockNow; } },
  performance: { now: () => 0 }, setTimeout: () => 0, clearTimeout: () => {},
  localStorage: { getItem: () => null, setItem() {} }, sessionStorage: { getItem: () => null },
  document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, body: { dataset: { route: 'home' } } },
  window: { addEventListener() {}, removeEventListener() {} },
  BRAIN_PORTLESS: new Set(['arrow', 'double', 'line', 'timeline']),
  brain: { nodes: [], links: [], versions: [], dirPath: [] }, viz: { activeModule: 'brain' },
  __toast: t => toasts.push(t), __chime: () => { chimes++; }
});
vm.runInContext(`function brainPushUndo() {} function brainSaveCurrentVersion() {} function brainSave() {}
  function brainRenderCanvas() {} function toast(t) { __toast(t); } var _brainCheckPop = null;
  function _brainAllNotes(v) { return (v.nodes || []).map(n => ({ n })); }`, ctx);
for (const f of ['js/visualization/brain-time.js', 'js/visualization/brain-tasks.js', 'js/visualization/brain-dates.js', 'js/visualization/brain-labels.js', 'js/phone-feed.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
}
vm.runInContext('brainTaskChime = function () { __chime(); }; brainTaskPulses = function () {};', ctx);
const run = src => vm.runInContext(src, ctx);

/** One stored canvas: a clock per task, arrows clock -> task and task -> task. */
function load(nodes, links) {
  ctx.__v = JSON.stringify({ id: 'v', name: 'C', nodes, links });
  run('brain.versions = [JSON.parse(__v)]; brain.nodes = []; brain.links = [];');
}
const node = id => run(`brain.versions[0].nodes.find(n => n.id === '${id}')`);
const fire = when => { clockNow = when; run('_btFire()'); };
const mins = (h, m) => h * 60 + m;

/** The user's day: 3:00-3:20 PM clean, 3:20-3:40 PM bath, 3:40-4:00 PM check, arrows between. */
function day(extra) {
  const nodes = [
    { id: 'c1', time: { from: mins(15, 0), to: mins(15, 20) } },
    { id: 'c2', time: { from: mins(15, 20), to: mins(15, 40) } },
    { id: 'c3', time: { from: mins(15, 40), to: mins(16, 0) } },
    { id: 'clean', todo: { title: 'Clean My Room' }, task: { dur: 1200, state: 'idle' } },
    { id: 'bath', todo: { title: 'Take a bath' }, task: { dur: 1200, state: 'idle' } },
    { id: 'check', todo: { title: 'Final Checkup' }, task: { dur: 1200, state: 'idle' } }
  ];
  const links = [
    { id: 'l1', from: 'c1', to: 'clean' }, { id: 'l2', from: 'c2', to: 'bath' }, { id: 'l3', from: 'c3', to: 'check' },
    { id: 'a1', from: 'clean', to: 'bath' }, { id: 'a2', from: 'bath', to: 'check' }
  ];
  if (extra) extra(nodes, links);
  load(nodes, links);
}

/** Mark every range as dealt with yesterday, as if the page had been open then. */
function seenYesterday() {
  run(`brain.versions[0].nodes.forEach(n => { if (!n.time) return;
    const to = brain.versions[0].links.filter(l => l.from === n.id).map(l => l.to);
    n.time.fired = {}; to.forEach(id => { n.time.fired[id] = brainTimeLastStart(n.time, ${at(23, 0, 12)}); }); });`);
}

test('the occurrence now, last night\'s past midnight, the latest and next start', () => {
  const t = '{ from: ' + mins(15, 0) + ', to: ' + mins(15, 20) + ' }';
  eq(run(`brainTimeOccurrence(${t}, ${at(15, 5)})`), { start: at(15, 0), end: at(15, 20) }, 'inside');
  eq(run(`brainTimeOccurrence(${t}, ${at(15, 0)})`), { start: at(15, 0), end: at(15, 20) }, 'at the start');
  eq(run(`brainTimeOccurrence(${t}, ${at(15, 20)})`), null, 'at the end it is over');
  eq(run(`brainTimeOccurrence(${t}, ${at(14, 59)})`), null, 'before');
  const night = '{ from: ' + mins(22, 0) + ', to: ' + mins(2, 0) + ' }';
  eq(run(`brainTimeOccurrence(${night}, ${at(1, 0, 14)})`), { start: at(22, 0, 13), end: at(2, 0, 14) }, 'past midnight, from last night');
  eq(run(`brainTimeOccurrence(${night}, ${at(23, 0)})`), { start: at(22, 0), end: at(2, 0, 14) }, 'past midnight, tonight');
  eq(run(`brainTimeNextStart(${t}, ${at(14, 0)})`), at(15, 0), 'later today');
  eq(run(`brainTimeNextStart(${t}, ${at(15, 0)})`), at(15, 0, 14), 'at the start, the next is tomorrow');
  eq(run(`brainTimeLastStart(${t}, ${at(15, 0)})`), at(15, 0), 'latest: now');
  eq(run(`brainTimeLastStart(${t}, ${at(14, 59)})`), at(15, 0, 12), 'latest: yesterday');
  eq(run(`brainTimeOccurrence({ from: 600, to: 600 }, ${at(10, 0)})`), null, 'zero length never runs');
  eq(run(`brainTimePending(${t}, null, ${at(15, 5)})`), { at: at(15, 0), arm: false }, 'never seen, on now: act');
  eq(run(`brainTimePending(${t}, null, ${at(16, 0)})`), { at: at(15, 0), arm: true }, 'never seen, over: only mark');
  eq(run(`brainTimePending(${t}, ${at(15, 0, 12)}, ${at(16, 0)})`), { at: at(15, 0), arm: false }, 'seen yesterday: today\'s is played back');
  eq(run(`brainTimePending(${t}, ${at(15, 0, 1)}, ${at(16, 0)})`), { at: at(15, 0, 6), arm: false }, 'no further back than 8 days');
});

test('at its start the task starts, and its end starts the next along the arrow', () => {
  day();
  toasts.length = 0; chimes = 0;
  fire(at(14, 59));
  eq(node('clean').task.state, 'idle', 'not yet');
  eq(node('c1').time.fired, { clean: at(15, 0, 12) }, 'yesterday\'s range, never seen, is only marked');
  fire(at(15, 0));
  eq(node('clean').task.state, 'running', 'started at 3:00 PM');
  eq(node('clean').task.endsAt, at(15, 20), 'runs to 3:20 PM');
  eq(node('clean').task.startedAt, at(15, 0), 'started then');
  eq(chimes, 1, 'chimed');
  if (!/Clean My Room.*3:00 PM to 3:20 PM/.test(toasts[0] || '')) throw new Error('toast: ' + toasts[0]);
  eq(node('bath').task.state, 'idle', 'the next waits');
  fire(at(15, 20));
  eq(node('clean').task.state, 'done', 'clean done at 3:20 PM');
  eq(!!node('clean').checked, true, 'checked');
  eq(node('bath').task.state, 'running', 'bath started by the arrow');
  eq(node('bath').task.endsAt, at(15, 40), 'bath to 3:40 PM');
  eq(node('c2').time.fired.bath, at(15, 20), 'its own range is used up, not started twice');
  fire(at(15, 40));
  eq(node('bath').task.state, 'done', 'bath done');
  eq(node('check').task.endsAt, at(16, 0), 'check runs to 4:00 PM');
});

test('a range never seen: on now it starts with what is left; over already, only marked', () => {
  day();
  fire(at(15, 47));
  eq(node('clean').task.state, 'idle', 'clean\'s range, over: not started');
  eq(!!node('clean').checked, false, 'not checked');
  eq(node('bath').task.state, 'idle', 'bath\'s too');
  eq(node('check').task.state, 'running', 'the range on now starts');
  eq(node('check').task.endsAt, at(16, 0), 'with 13 minutes left');
});

test('closed all afternoon: played back in time order when it opens', () => {
  day();
  seenYesterday();
  toasts.length = 0; chimes = 0;
  fire(at(15, 47));
  eq(node('clean').task.state, 'done', 'clean ran 3:00-3:20 PM');
  eq(node('clean').task.doneAt, at(15, 20), 'done at its real end');
  eq(node('bath').task.state, 'done', 'bath ran 3:20-3:40 PM (the arrow started it)');
  eq(node('bath').task.doneAt, at(15, 40), 'bath done at 3:40 PM');
  eq(node('check').task.state, 'running', 'check runs now');
  eq(node('check').task.endsAt, at(16, 0), 'to 4:00 PM');
  eq(node('c2').time.fired.bath, at(15, 20), 'bath\'s range marked');
  eq(chimes, 0, 'played back quietly');
  // Opened the next morning: yesterday's whole chain is done.
  day();
  seenYesterday();
  fire(at(9, 0, 14));
  eq(['clean', 'bath', 'check'].map(id => node(id).task.state), ['done', 'done', 'done'], 'all done');
  eq(node('check').task.doneAt, at(16, 0), 'the last at 4:00 PM');
  // Never past 8 days back.
  day();
  run(`brain.versions[0].nodes.find(n => n.id === 'c1').time.fired = { clean: ${at(15, 0, 1)} }`);
  fire(at(14, 0));
  eq(node('clean').task.doneAt, at(15, 20, 5), 'the first one played back is 8 days ago at most (Dec 5, 3:00 PM)');
});

test('a phone tick is played in at its own time', () => {
  day();
  seenYesterday();
  ctx.__ticks = JSON.stringify([{ id: 'x1', k: 'v||clean', at: at(15, 10), done: true }]);
  clockNow = at(15, 47);
  const r = run('phoneInboxRun(JSON.parse(__ticks), Date.now())');
  eq(r.done, 1, 'applied');
  run('_btFire()');
  eq(node('clean').task.doneAt, at(15, 10), 'clean done on the phone at 3:10 PM');
  eq(node('bath').task.startedAt, at(15, 10), 'bath started then, along the arrow');
  eq(node('bath').task.doneAt, at(15, 30), 'and ended at 3:30 PM');
  eq(node('check').task.endsAt, at(15, 50), 'check from 3:30 PM, to 3:50 PM');
});

test('once per day\'s range: a reset inside it stays reset, tomorrow it starts again', () => {
  day();
  fire(at(15, 0));
  run(`brain.versions[0].nodes.find(n => n.id === 'clean').task = { dur: 1200, state: 'idle' }`);   // reset by hand
  fire(at(15, 5));
  eq(node('clean').task.state, 'idle', 'not restarted');
  fire(at(15, 0, 14));
  eq(node('clean').task.state, 'running', 'tomorrow\'s range starts it');
  eq(node('clean').task.endsAt, at(15, 20, 14), 'tomorrow 3:20 PM');
});

test('it waits while the task before it is still going; that one\'s end starts it', () => {
  day();
  // Clean started late by hand, so it runs past 3:20 PM.
  run(`brain.versions[0].nodes.find(n => n.id === 'clean').task = { dur: 1200, state: 'running', endsAt: ${at(15, 25)}, startedAt: ${at(15, 5)} }`);
  run(`brain.versions[0].nodes.find(n => n.id === 'c1').time.fired = { clean: ${at(15, 0)} }`);
  run(`brain.versions[0].nodes.find(n => n.id === 'c2').time.fired = { bath: ${at(15, 20, 12)} }`);
  fire(at(15, 20));
  eq(node('bath').task.state, 'idle', 'bath waits for clean');
  eq(node('c2').time.fired.bath, at(15, 20, 12), 'its range is not used up while it waits');
  fire(at(15, 25));
  eq(node('bath').task.state, 'running', 'clean\'s end starts it');
  eq(node('bath').task.endsAt, at(15, 45), 'its whole time from then');
  eq(node('c2').time.fired.bath, at(15, 20), 'and then the range is used up');
  // Paused counts as still going too.
  day();
  run(`brain.versions[0].nodes.find(n => n.id === 'clean').task = { dur: 1200, state: 'paused', left: 300 }`);
  fire(at(15, 21));
  eq(node('bath').task.state, 'idle', 'waits for a paused one');
});

test('a done task or one already going is left alone', () => {
  day((nodes) => {
    nodes.find(n => n.id === 'clean').checked = true;
    nodes.find(n => n.id === 'clean').task = { dur: 1200, state: 'done', doneAt: at(14, 0) };
    nodes.find(n => n.id === 'bath').task = { dur: 1200, state: 'paused', left: 600 };
  });
  fire(at(15, 0));
  eq(node('clean').task.state, 'done', 'done stays done');
  fire(at(15, 21));
  eq(node('bath').task.state, 'paused', 'paused stays paused');
  eq(node('bath').task.left, 600, 'with its time');
  day((nodes) => { nodes.find(n => n.id === 'clean').checked = true; });
  fire(at(15, 1));
  eq(node('clean').task.state, 'idle', 'a checked card is not started');
});

test('the schedule wakes at the next start', () => {
  day();
  run(`brain.versions[0].nodes.forEach(n => { if (n.time) n.time.fired = { clean: ${at(15, 0, 12)}, bath: ${at(15, 20, 12)}, check: ${at(15, 40, 12)} }; })`);
  const w = run(`(() => { const g = brain.versions[0]; return brainTimeEvents(g.nodes, g.links, ${at(14, 0)}, ${at(14, 0)}); })()`);
  eq(w.next, at(15, 0), 'next start 3:00 PM');
  eq(w.list.length, 0, 'nothing due yet');
  const w2 = run(`(() => { const g = brain.versions[0]; return brainTimeEvents(g.nodes, g.links, ${at(15, 1)}, ${at(15, 1)}).list.map(x => [x.note.id, x.act]); })()`);
  eq(w2, [['clean', 'start']], 'clean is due at 3:01 PM');
  load([{ id: 'c', time: { from: mins(15, 0), to: mins(15, 20) } }, { id: 'p', commentContent: 'plain' }], [{ id: 'l', from: 'c', to: 'p' }]);
  eq(run(`(() => { const g = brain.versions[0]; return brainTimeEvents(g.nodes, g.links, ${at(15, 1)}, ${at(15, 1)}).list.length; })()`), 0, 'a note without a timer');
});

test('started by hand inside its range, it ends with the range', () => {
  clockNow = at(15, 16);
  run(`brain.nodes = [
    { id: 'c', time: { from: ${mins(15, 0)}, to: ${mins(15, 30)} } },
    { id: 't', todo: { title: 'Clean' }, task: { dur: 1800, state: 'idle' } }
  ]; brain.links = [{ id: 'l', from: 'c', to: 't' }]; brain.versions = []; brain.activeVersionId = 'v';
  document.body.dataset.route = 'visualization';`);
  run('brainTaskPlay("t")');
  eq(run('brain.nodes[1].task.endsAt'), at(15, 30), '3:16 PM to 3:30 PM: 14 minutes, not 30');
  eq(run('brain.nodes[1].task.startedAt'), at(15, 0), 'timed from the range');
  // Outside its range it runs its whole time.
  clockNow = at(16, 0);
  run(`brain.nodes[1].task = { dur: 1800, state: 'idle' }; brainTaskPlay("t")`);
  eq(run('brain.nodes[1].task.endsAt'), at(16, 30), 'whole time');
  run('document.body.dataset.route = "home"; brain.nodes = []; brain.links = [];');
});

test('a new length keeps a running or paused timer going', () => {
  clockNow = at(15, 10);
  // The range's end moves from 3:30 to 3:35 PM while it runs (brainTimeSync).
  run(`brain.nodes = [
    { id: 'c', time: { from: ${mins(15, 0)}, to: ${mins(15, 35)} } },
    { id: 't', commentContent: 'x', task: { dur: 1800, state: 'running', endsAt: ${at(15, 30)}, startedAt: ${at(15, 0)} } },
    { id: 'c2', time: { from: ${mins(18, 0)}, to: ${mins(18, 25)} } },
    { id: 'p', commentContent: 'y', task: { dur: 1200, state: 'paused', left: 300 } },
    { id: 'c3', time: { from: ${mins(19, 0)}, to: ${mins(19, 30)} } },
    { id: 'd', commentContent: 'z', checked: true, task: { dur: 1200, state: 'done', doneAt: 5 } }
  ]; brain.links = [{ id: 'l', from: 'c', to: 't' }, { id: 'l2', from: 'c2', to: 'p' }, { id: 'l3', from: 'c3', to: 'd' }];`);
  run(`brainTimeSync(${at(15, 10)})`);
  eq(run('brain.nodes[1].task.state'), 'running', 'still running');
  eq(run('brain.nodes[1].task.endsAt'), at(15, 35), 'now ends with the range at 3:35 PM');
  eq(run('brain.nodes[1].task.dur'), 2100, '35 minutes long');
  eq(run('brain.nodes[3].task'), { dur: 1500, state: 'paused', left: 600 }, 'paused: 5 more minutes left');
  eq(run('brain.nodes[5].task.state'), 'done', 'done stays done');
  eq(run('brain.nodes[5].checked'), true, 'and checked');
  // Started 3:00 PM, moved to start 3:05 PM: it still ends at 3:30 PM.
  run(`brain.nodes[0].time = { from: ${mins(15, 5)}, to: ${mins(15, 30)} }; brainTimeSync(${at(15, 10)})`);
  eq(run('brain.nodes[1].task.endsAt'), at(15, 30), 'ends with the range');
  // Not in its range: that much longer.
  clockNow = at(16, 0);
  run(`brain.nodes[1].task = { dur: 1500, state: 'running', endsAt: ${at(16, 10)} }; brain.nodes[0].time = { from: ${mins(15, 5)}, to: ${mins(15, 35)} }; brainTimeSync(${at(16, 0)})`);
  eq(run('brain.nodes[1].task.endsAt'), at(16, 15), '5 minutes more');
  run('brain.nodes = []; brain.links = [];');
});

test('a timer\'s new length by hand: it goes on, and its range\'s end follows', () => {
  clockNow = at(15, 10);
  run(`brain.nodes = [
    { id: 'c', time: { from: ${mins(15, 0)}, to: ${mins(15, 30)} } },
    { id: 't', commentContent: 'x', task: { dur: 1800, state: 'running', endsAt: ${at(15, 30)}, startedAt: ${at(15, 0)} } },
    { id: 'u', commentContent: 'y', task: { dur: 600, state: 'running', endsAt: ${at(15, 15)} } }
  ]; brain.links = [{ id: 'l', from: 'c', to: 't' }]; brain.versions = [];`);
  run('brainTaskSet(["t"], 2100)');
  eq(run('brain.nodes[1].task.state'), 'running', 'still running');
  eq(run('brain.nodes[1].task.endsAt'), at(15, 35), '5 minutes more');
  eq(run('brain.nodes[0].time.to'), mins(15, 35), 'the range now ends at 3:35 PM');
  eq(run(`brainTimeSync(${at(15, 10)}).length`), 0, 'and the range agrees, nothing set back');
  run('brainTaskSet(["u"], 300)');
  eq(run('brain.nodes[2].task.endsAt'), at(15, 10), 'shorter than it has run: it ends now');
  run('brain.nodes = []; brain.links = [];');
});

test('changing a range forgets what it dealt with; unlinking drops the mark', () => {
  run(`brain.nodes = [
    { id: 'c', time: { from: ${mins(15, 0)}, to: ${mins(15, 20)}, fired: { t: ${at(15, 0)}, gone: 5 } } },
    { id: 't', commentContent: 'x', task: { dur: 1200, state: 'idle' } }
  ]; brain.links = [{ id: 'l', from: 'c', to: 't' }];`);
  run(`brainTimeSync(${at(15, 10)})`);
  eq(run('brain.nodes[0].time.fired'), { t: at(15, 0) }, 'a mark for a note no longer linked goes');
  run('brain.links = []; brainTimeSync(' + at(15, 10) + ')');
  eq(run('brain.nodes[0].time.fired'), {}, 'unlinked: gone too');
  run('brain.nodes = []; brain.links = [];');
});

test('opening signed in: the engine waits for the phone\'s ticks, 10 s at most', () => {
  eq(run('phoneInboxHolds()'), false, 'not signed in: no wait');
  run(`var storageMode = 'online'; var fbDb = {}; localStorage.getItem = k => (k === 'ssp.onlineOwner' ? 'u1' : null);`);
  day();
  seenYesterday();
  clockNow = at(15, 47);
  eq(run('phoneInboxHolds()'), true, 'this device\'s account: wait (even before the sign-in is back)');
  fire(at(15, 47) + 2000);
  eq(node('clean').task.state, 'idle', 'nothing played back while waiting');
  clockNow = at(15, 47) + 11000;
  eq(run('phoneInboxHolds()'), false, 'after 10 s it goes on regardless');
  run('_pfHoldFrom = 0; _pfInboxSeen = false;');
  clockNow = at(15, 47);
  eq(run('phoneInboxHolds()'), true, 'waiting again');
  run('_btBooted = true; _pfInboxRead(); _btBooted = false;');   // the brain is read by then
  eq(run('phoneInboxHolds()'), false, 'the inbox is read: no wait');
  eq(node('clean').task.state, 'done', 'and the chain is played back at once');
  run(`storageMode = 'local'; localStorage.getItem = () => null; _pfInboxSeen = false; _pfHoldFrom = 0;`);
});

test('the marks are not edits', () => {
  const a = run(`brainNoteSig({ id: 'c', time: { from: 900, to: 920 } })`);
  const b = run(`brainNoteSig({ id: 'c', time: { from: 900, to: 920, fired: { t: 1 } } })`);
  eq(a, b, 'fired is skipped');
  const c = run(`brainNoteSig({ id: 'k', todo: { title: 'x', fold: true } })`);
  const d = run(`brainNoteSig({ id: 'k', todo: { title: 'x' } })`);
  eq(c, d, 'folded steps are skipped');
});

test('the feed carries each task\'s ranges for the phone', () => {
  day();
  run(`brain.versions[0].nodes.find(n => n.id === 'c1').time.fired = { clean: ${at(15, 0)} }`);
  const feed = run(`phoneFeedBuild(${at(15, 5)})`);
  const t = k => feed.tasks.find(x => x.k === 'v||' + k);
  eq(t('clean').rng, [{ f: mins(15, 0), t: mins(15, 20), x: at(15, 0) }], 'clean: its range and its mark');
  eq(t('bath').rng, [{ f: mins(15, 20), t: mins(15, 40) }], 'bath: never seen, no mark');
  eq(feed.tasks.some(x => x.k === 'v||c1'), false, 'a clock is not a task');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
