/* Tests for a Time range starting its task on time (brain-time.js "Starting on
   time" + brain-tasks.js _btClockStarts), run on the real engine in a vm with a
   fake clock:
   - the range's occurrence (today's, last night's past midnight) and its next start;
   - at the start the linked task starts, timed from the range's start, and its
     end starts the next task along the arrow (the chain goes on);
   - opened mid-range it starts with what is left; a range that is over starts nothing;
   - once per day's range: a timer reset inside its range stays reset;
   - it waits while the task before it is still going, and that one's end starts it;
   - a done task, or one already running, is not started again;
   - changing the range (brainTimeSync) lets it fire again;
   - the mark is not an edit (brainNoteSig).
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
  function brainRenderCanvas() {} function toast(t) { __toast(t); } var _brainCheckPop = null;`, ctx);
for (const f of ['js/visualization/brain-time.js', 'js/visualization/brain-tasks.js', 'js/visualization/brain-dates.js', 'js/visualization/brain-labels.js']) {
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

test('the occurrence now, last night\'s past midnight, and the next start', () => {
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
  eq(run(`brainTimeOccurrence({ from: 600, to: 600 }, ${at(10, 0)})`), null, 'zero length never runs');
});

test('at its start the task starts, and its end starts the next along the arrow', () => {
  day();
  toasts.length = 0; chimes = 0;
  fire(at(14, 59));
  eq(node('clean').task.state, 'idle', 'not yet');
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
  eq(node('c2').time.fired, { bath: at(15, 20) }, 'its own range is used up, not started twice');
  fire(at(15, 40));
  eq(node('bath').task.state, 'done', 'bath done');
  eq(node('check').task.endsAt, at(16, 0), 'check runs to 4:00 PM');
});

test('opened mid-range: what is left; a range already over starts nothing', () => {
  day();
  fire(at(15, 47));
  eq(node('clean').task.state, 'idle', 'clean\'s range came and went: not started, not checked');
  eq(!!node('clean').checked, false, 'not checked unseen');
  eq(node('bath').task.state, 'idle', 'bath\'s too');
  eq(node('check').task.state, 'running', 'the range on now starts');
  eq(node('check').task.endsAt, at(16, 0), 'with 13 minutes left');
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
  fire(at(15, 20));
  eq(node('bath').task.state, 'idle', 'bath waits for clean');
  eq(node('c2').time.fired, undefined, 'its range is not used up while it waits');
  fire(at(15, 25));
  eq(node('bath').task.state, 'running', 'clean\'s end starts it');
  eq(node('bath').task.endsAt, at(15, 45), 'its whole time from then');
  eq(node('c2').time.fired, { bath: at(15, 20) }, 'and then the range is used up');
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
  // A done Task card with its timer back to idle is still done.
  day((nodes) => { nodes.find(n => n.id === 'clean').checked = true; });
  fire(at(15, 1));
  eq(node('clean').task.state, 'idle', 'a checked card is not started');
});

test('the schedule wakes at the next start', () => {
  day();
  const w = run(`(() => { const g = brain.versions[0]; return brainTimeWants(g.nodes, g.links, ${at(14, 0)}); })()`);
  eq(w.next, at(15, 0), 'next start 3:00 PM');
  eq(w.list.length, 0, 'nothing on yet');
  const w2 = run(`(() => { const g = brain.versions[0]; return brainTimeWants(g.nodes, g.links, ${at(15, 1)}).list.map(x => [x.note.id, x.act]); })()`);
  eq(w2, [['clean', 'start']], 'clean wants to start at 3:01 PM');
  // Without a task there is nothing to start.
  load([{ id: 'c', time: { from: mins(15, 0), to: mins(15, 20) } }, { id: 'p', commentContent: 'plain' }], [{ id: 'l', from: 'c', to: 'p' }]);
  eq(run(`(() => { const g = brain.versions[0]; return brainTimeWants(g.nodes, g.links, ${at(15, 1)}).list.length; })()`), 0, 'a note without a timer');
});

test('changing the range lets it fire again (brainTimeSync)', () => {
  run(`brain.nodes = [
    { id: 'c', time: { from: ${mins(15, 0)}, to: ${mins(15, 20)}, fired: { t: ${at(15, 0)} } } },
    { id: 't', commentContent: 'x', task: { dur: 1200, state: 'running', endsAt: ${at(15, 20)} } }
  ]; brain.links = [{ id: 'l', from: 'c', to: 't' }];`);
  run(`brain.nodes[0].time = Object.assign({}, brain.nodes[0].time, { to: ${mins(15, 30)} }); brainTimeSync();`);
  eq(run('brain.nodes[1].task.dur'), 1800, 'the timer follows the new length');
  eq(run('brain.nodes[0].time.fired'), {}, 'and may start on time again');
  run('brain.nodes = []; brain.links = [];');
});

test('the mark is not an edit', () => {
  const a = run(`brainNoteSig({ id: 'c', time: { from: 900, to: 920 } })`);
  const b = run(`brainNoteSig({ id: 'c', time: { from: 900, to: 920, fired: { t: 1 } } })`);
  eq(a, b, 'fired is skipped');
  const c = run(`brainNoteSig({ id: 'k', todo: { title: 'x', fold: true } })`);
  const d = run(`brainNoteSig({ id: 'k', todo: { title: 'x' } })`);
  eq(c, d, 'folded steps are skipped');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
