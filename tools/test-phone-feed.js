/* Tests for the phone app's task feed (js/phone-feed.js):
   - what goes in: Task cards and timed notes on every canvas (directories
     too), not plain notes; done ones only for 36 hours; arrows only between
     tasks; nothing Firestore refuses (undefined, a list inside a list);
   - who it is published for: never Guest, never another account's slot,
     not when switched off or before the brain is read; written only when
     the tasks changed;
   - what the phone sends back: a step set (not toggled), a task done at the
     phone's time handing its leftover time on from then, undone, unknown
     tasks dropped, the canvas on screen getting one undo step.
   Run: node tools/test-phone-feed.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + (e && e.message)); }
}
function eq(a, b, what) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error(what + ': expected ' + y + ', got ' + x);
}
function ok(v, what) { if (!v) throw new Error(what); }

const store = {};
const writes = [];
const ctx = vm.createContext({
  console, Map, Set, Math, JSON, String, Number, Object, Array, RegExp, Date, Intl,
  performance: { now: () => 0 },
  setTimeout: () => 0, clearTimeout: () => {},
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  sessionStorage: { getItem: () => 'online' },
  document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, body: { dataset: {} } },
  window: { addEventListener() {}, removeEventListener() {} },
  escapeHTML: s => String(s),
  brain: { nodes: [], links: [], versions: [], dirPath: [] },
  viz: { activeModule: 'brain' },
  undos: 0, saves: 0, writes,
});
vm.runInContext(`function brainPushUndo() { undos++; } function brainSaveCurrentVersion() { saves++; }
  function brainSave() { saves++; } function brainRenderCanvas() {} function toast() {}
  function brainTaskPulses() {} var _brainCheckPop = null;
  function _brainAllNotes(v) { return (v.nodes || []).map(n => ({ n })); }
  var storageMode = 'online', currentFirebaseUser = { uid: 'u1' }, _cloudLoadFailedFor = null;
  var fbDb = { collection: () => ({ doc: () => ({ collection: () => ({ doc: (name) => ({
    set: (o) => { writes.push({ name, o }); return { catch() {} }; },
    onSnapshot: () => () => {}, update: () => ({ catch() {} }) }) }) }) }) };`, ctx);
const load = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
load('js/visualization/brain-tasks.js');
load('js/visualization/brain-labels.js');
load('js/phone-feed.js');
const run = src => vm.runInContext(src, ctx);

const NOW = new Date(2026, 11, 12, 14, 0, 0, 0).getTime();
ctx.NOW = NOW;

function world() {
  run(`brain.nodes = []; brain.links = []; brain.dirPath = []; brain.activeVersionId = null;
  brain.versions = [{
    id: 'v1', name: 'Week plan',
    nodes: [
      { id: 'a', todo: { title: 'Read chapter 3', pri: 2, due: NOW + 3600000, subs: [{ id: 's1', t: 'Skim' }, { id: 's2', t: 'Notes', ok: true }] },
        task: { dur: 1500, state: 'running', endsAt: NOW + 600000, startedAt: NOW - 900000, carry: true } },
      { id: 'b', commentContent: 'Practice problems\\nall of 3.2', task: { dur: 1200, state: 'idle' } },
      { id: 'c', commentContent: 'Just a note' },
      { id: 'd', todo: { title: 'Old', subs: [] }, checked: true, checkedAt: NOW - 3 * 86400000 },
      { id: 'e', todo: { title: 'Earlier today' }, checked: true, checkedAt: NOW - 3600000 },
    ],
    links: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'a', to: 'd' }],
    dirs: { dir1: { nodes: [{ id: 'x', todo: { title: 'Inside' } }], links: [] } },
  }];
  brain.versions[0].nodes.push({ id: 'owner', dirId: 'dir1', commentContent: 'Errands' });`);
}

test('what goes in the feed', () => {
  world();
  const f = run(`phoneFeedBuild(NOW)`);
  eq(f.tasks.map(t => t.title), ['Read chapter 3', 'Practice problems', 'Earlier today', 'Inside'], 'cards and timed notes; no plain note, no old done one');
  eq(f.canvases, [{ name: 'Week plan' }, { name: 'Week plan › Errands' }], 'canvas names, a directory under its note');
  eq(f.tasks[0].k, 'v1||a', 'the key names version, directory and node');
  eq(f.tasks[3].k, 'v1|dir1|x', 'a directory canvas key');
  eq(f.links, [{ f: 'v1||a', t: 'v1||b' }], 'only arrows between tasks in the feed');
  eq(f.tasks[0].subs, [{ i: 's1', t: 'Skim' }, { i: 's2', t: 'Notes', ok: true }], 'steps as objects');
  eq(f.tasks[0].task, { dur: 1500, state: 'running', endsAt: NOW + 600000, carry: true, startedAt: NOW - 900000 }, 'the timer as the engine keeps it');
  eq([f.tasks[0].pri, f.tasks[0].due, f.tasks[0].card], [2, NOW + 3600000, true], 'priority, due, a card');
  eq([f.tasks[2].done, f.tasks[2].doneAt], [true, NOW - 3600000], 'done today stays, with when');
});

test('nothing Firestore refuses', () => {
  world();
  const f = run(`phoneFeedBuild(NOW)`);
  const bad = [];
  (function walk(v, p, inList) {
    if (v === undefined) bad.push(p + ' undefined');
    else if (Array.isArray(v)) { if (inList) bad.push(p + ' list in a list'); v.forEach((x, i) => walk(x, p + '[' + i + ']', true)); }
    else if (v && typeof v === 'object') Object.keys(v).forEach(k => walk(v[k], p + '.' + k, false));
  })(f, 'feed', false);
  eq(bad, [], 'no undefined values or nested lists');
});

test('who it is published for', () => {
  world();
  store['ssp.onlineOwner'] = 'u1';
  eq(run(`_pfUid()`), 'u1', 'signed in, this device holds the account');
  run(`storageMode = 'local'`);
  eq(run(`_pfUid()`), null, 'Guest never');
  run(`storageMode = 'online'`);
  store['ssp.onlineOwner'] = 'someone-else';
  eq(run(`_pfUid()`), null, 'not another account\'s slot');
  store['ssp.onlineOwner'] = 'u1';
  run(`_cloudLoadFailedFor = 'u1'`);
  eq(run(`_pfUid()`), null, 'not after a failed cloud load');
  run(`_cloudLoadFailedFor = null`);
  store['ssp.phoneFeed'] = '0';
  eq(run(`_pfUid()`), null, 'switched off');
  delete store['ssp.phoneFeed'];
});

test('written only when the tasks changed, never before the brain is read', () => {
  world();
  store['ssp.onlineOwner'] = 'u1';
  writes.length = 0;
  run(`_btBooted = false; phoneFeedFlush();`);
  eq(writes.length, 0, 'not before the brain is read');
  run(`_btBooted = true; phoneFeedFlush();`);
  eq(writes.length, 1, 'written once');
  eq(writes[0].name, 'feed', 'to users/<uid>/phone/feed');
  ok(writes[0].o.at > 0 && writes[0].o.v === 1, 'stamped and versioned');
  run(`phoneFeedFlush();`);
  eq(writes.length, 1, 'the same tasks: not written again');
  run(`brain.versions[0].nodes[0].todo.title = 'Read chapter 4'; phoneFeedFlush();`);
  eq(writes.length, 2, 'a change: written');
});

test('a step from the phone is set, not toggled', () => {
  world();
  run(`undos = 0;`);
  let r = run(`phoneInboxRun([{ id: 'i1', k: 'v1||a', sub: 's1', ok: true, at: NOW - 1000 }], NOW)`);
  eq([r.steps, r.stored, r.live], [1, true, false], 'ticked on a stored canvas');
  eq(run(`brain.versions[0].nodes[0].todo.subs[0].ok`), true, 'ticked');
  r = run(`phoneInboxRun([{ id: 'i2', k: 'v1||a', sub: 's1', ok: true, at: NOW }], NOW)`);
  eq(r.steps, 0, 'the same again changes nothing');
  r = run(`phoneInboxRun([{ id: 'i3', k: 'v1||a', sub: 's2', ok: false, at: NOW }], NOW)`);
  eq([r.steps, run(`'ok' in brain.versions[0].nodes[0].todo.subs[1]`)], [1, false], 'unticked');
  eq(run(`undos`), 0, 'a stored canvas pushes no undo');
});

test('a task done on the phone hands its leftover time on from then', () => {
  world();
  const at = NOW - 120000;   // done on the phone 2 minutes ago: 12 minutes were left then
  const r = run(`phoneInboxRun([{ id: 'd1', k: 'v1||a', done: true, at: ${at} }], NOW)`);
  eq([r.done, r.names], [1, ['Read chapter 3']], 'done');
  const a = run(`brain.versions[0].nodes[0]`), b = run(`brain.versions[0].nodes[1]`);
  eq([a.checked, a.checkedAt, a.task.state, a.task.doneAt], [true, at, 'done', at], 'done at the phone\'s time');
  eq([b.task.state, b.task.endsAt, b.task.bonus], ['running', at + (1200 + 720) * 1000, 720], 'the next task started then, with the 12 minutes');
  const again = run(`phoneInboxRun([{ id: 'd2', k: 'v1||a', done: true, at: NOW }], NOW)`);
  eq(again.done, 0, 'done twice is done once');
});

test('undone, unknown tasks, a time in the future', () => {
  world();
  let r = run(`phoneInboxRun([{ id: 'u1', k: 'v1||e', done: false, at: NOW }], NOW)`);
  eq([r.undone, run(`!!brain.versions[0].nodes[4].checked`)], [1, false], 'undone');
  r = run(`phoneInboxRun([{ id: 'u2', k: 'v1||gone', done: true, at: NOW }], NOW)`);
  eq([r.applied.length, r.done, r.stored], [1, 0, false], 'a task no longer on the PC is dropped from the list, nothing changes');
  r = run(`phoneInboxRun([{ id: 'u3', k: 'v1|dir1|x', done: true, at: NOW + 99999 }], NOW)`);
  eq(run(`brain.versions[0].dirs.dir1.nodes[0].checkedAt`), NOW, 'a phone clock ahead of this one is held to now');
});

test('the canvas on screen: edited live, one undo step', () => {
  world();
  run(`document.body.dataset.route = 'visualization'; brain.activeVersionId = 'v1';
       brain.nodes = JSON.parse(JSON.stringify(brain.versions[0].nodes)); brain.links = brain.versions[0].links.slice(); undos = 0;`);
  const r = run(`phoneInboxRun([{ id: 'l1', k: 'v1||a', sub: 's1', ok: true, at: NOW }, { id: 'l2', k: 'v1||a', done: true, at: NOW }], NOW)`);
  eq([r.live, r.stored, r.steps, r.done], [true, false, 1, 1], 'both on the live copy');
  eq(run(`undos`), 1, 'one undo step for the lot');
  eq(run(`brain.nodes[0].checked && brain.nodes[0].todo.subs[0].ok`), true, 'the live copy changed');
  run(`document.body.dataset.route = ''; brain.activeVersionId = null;`);
});

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
