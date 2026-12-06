/* Tests for a program played from a Brain note (brain-libref.js, viz-brain.js's initBrain):
   finishing it checks the note, and coming back keeps the canvas where you left it.
   Run: node tools/test-brain-return.js */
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

/** A page with Brain's two files loaded and everything around them stubbed. */
function page(o) {
  o = o || {};
  const store = new Map();
  const calls = { played: [], saves: 0, liveSaves: 0, centered: 0, toasts: [] };
  const hash = [];
  const ctx = {
    console, JSON, Math, Date, Set, Map, Object, Array, String, Number, Boolean, Error,
    setTimeout: (fn) => { fn(); return 0; }, clearTimeout() {},
    sessionStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k)
    },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: { hash: '#/visualization', replace: (h) => hash.push(h) },
    document: {
      body: { dataset: { route: o.route || 'visualization' } },
      getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
      addEventListener() {}
    },
    state: { challenges: [{ id: 'starter-fb-rsvp', title: 'RSVP' }, { id: 'starter-fb-lobby', title: 'Lobby' }] },
    viz: { activeModule: 'brain' },
    toast: (m) => calls.toasts.push(m),
    registerTreeHost() {}
  };
  ctx.window = ctx;
  ctx.addEventListener = () => {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/visualization/viz-brain.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/visualization/brain-libref.js'), 'utf8'), ctx);
  // Stubs over the page's own functions: no DOM, no real storage.
  Object.assign(ctx, {
    promptTimer: (id) => calls.played.push(id),
    brainHideAllMenus() {}, brainSave: () => { calls.saves++; }, brainSaveCurrentVersion: () => { calls.liveSaves++; },
    brainLoad() {}, brainApplyOpts() {}, brainRenderSidebar() {}, brainRenderCanvas() {}, brainPaintSaved() {},
    brainUpdateMinimap() {}, brainCenterCanvas: () => { calls.centered++; }
  });
  const note = { id: 'bn_rsvp', commentContent: 'RSVP', ref: { lib: 'coding', id: 'starter-fb-rsvp', sub: null }, refMode: 'play' };
  const other = { id: 'bn_lobby', commentContent: 'Lobby', ref: { lib: 'coding', id: 'starter-fb-lobby', sub: null }, refMode: 'play' };
  const v = { id: 'bv_plan', name: 'Coding Finals Plan', nodes: [note, other].map((n) => JSON.parse(JSON.stringify(n))),
    links: [], pan: { x: 330, y: 320 }, zoom: 0.55 };
  const v2 = { id: 'bv_other', name: 'Other', nodes: [], links: [], pan: { x: 0, y: 0 }, zoom: 1 };
  vm.runInContext('brain', ctx).versions = [v, v2];
  Object.assign(vm.runInContext('brain', ctx), {
    activeVersionId: 'bv_plan', nodes: JSON.parse(JSON.stringify(v.nodes)), links: [],
    pan: { x: -812, y: -1460 }, zoom: 1.35, dirPath: []
  });
  const run = (code) => vm.runInContext(code, ctx);
  return { ctx, run, calls, store, hash, v };
}

test('playing a note plays its program', () => {
  const p = page();
  p.run("brainRefRun('bn_rsvp')");
  eq(p.calls.played, ['starter-fb-rsvp'], 'played');
});

test('passing every test of the program a note played checks that note', () => {
  const p = page({ route: 'practice' });
  p.run("brainRefRun('bn_rsvp')");
  eq(p.run("brainRefAttemptPassed('coding', 'starter-fb-rsvp')"), true, 'checked');
  eq(p.v.nodes.find((n) => n.id === 'bn_rsvp').refDone, true, 'the stored note');
  eq(p.run("brain.nodes.find(n => n.id === 'bn_rsvp').refDone"), true, 'the working copy');
  eq(p.v.nodes.find((n) => n.id === 'bn_lobby').refDone, undefined, 'the other note');
  eq(p.calls.saves >= 1, true, 'saved');
  eq(p.calls.toasts.length, 1, 'said so');
});

test('passing it again does nothing more', () => {
  const p = page({ route: 'practice' });
  p.run("brainRefRun('bn_rsvp')");
  p.run("brainRefAttemptPassed('coding', 'starter-fb-rsvp')");
  const saves = p.calls.saves;
  eq(p.run("brainRefAttemptPassed('coding', 'starter-fb-rsvp')"), false, 'again');
  eq(p.calls.saves, saves, 'no second save');
  eq(p.calls.toasts.length, 1, 'no second word');
});

test('another program passing, or one not played from a note, checks nothing', () => {
  const p = page({ route: 'practice' });
  p.run("brainRefRun('bn_rsvp')");
  eq(p.run("brainRefAttemptPassed('coding', 'starter-fb-lobby')"), false, 'another program');
  const q = page({ route: 'practice' });
  eq(q.run("brainRefAttemptPassed('coding', 'starter-fb-rsvp')"), false, 'no note played it');
  eq(p.v.nodes.some((n) => n.refDone) || q.v.nodes.some((n) => n.refDone), false, 'nothing checked');
});

test('a note inside a directory is checked too', () => {
  const p = page({ route: 'practice' });
  const inner = { id: 'bn_in', commentContent: 'RSVP', ref: { lib: 'coding', id: 'starter-fb-rsvp', sub: null }, refMode: 'play' };
  p.v.dirs = { bn_dir: { nodes: [JSON.parse(JSON.stringify(inner))], links: [] } };
  p.run('brain.nodes').push(inner);
  p.run("brainRefRun('bn_in')");
  eq(p.run("brainRefAttemptPassed('coding', 'starter-fb-rsvp')"), true, 'checked');
  eq(p.v.dirs.bn_dir.nodes[0].refDone, true, 'the stored note');
});

test('coming back to Brain keeps the zoom and place you left at', () => {
  const p = page();
  p.run("brainRefRun('bn_rsvp')");
  p.run('brain.pan = { x: 0, y: 0 }; brain.zoom = 1;');   // what leaving the page and coming back resets
  p.run('initBrain()');
  eq(p.run('brain.pan'), { x: -812, y: -1460 }, 'pan');
  eq(p.run('brain.zoom'), 1.35, 'zoom');
  eq(p.calls.centered, 0, 'not re-centred');
});

test('the view is used once: Brain opened later frames the canvas as before', () => {
  const p = page();
  p.run("brainRefRun('bn_rsvp')");
  p.run('initBrain()');
  p.run('initBrain()');
  eq(p.calls.centered, 1, 'centred the second time');
});

test('a view saved on another canvas is not put on this one', () => {
  const p = page();
  p.run("brainRefRun('bn_rsvp')");
  p.run("brain.activeVersionId = 'bv_other'; brain.versions[1].nodes = [{ id: 'x' }];");
  p.run('initBrain()');
  eq(p.run('brain.zoom'), 1, 'its own zoom');
  eq(p.calls.centered, 1, 'framed as before');
});

test('opening Brain without a trip frames the canvas as before', () => {
  const p = page();
  p.run('initBrain()');
  eq(p.calls.centered, 1, 'centred');
});

/* ── The attempt's side: practice-panel.js tells Brain when a check passes in full ── */

/** The panel with one program open, its checks stubbed: `pass` says whether the tests pass. */
function panel(o) {
  const told = [];
  const ctx = {
    console, JSON, Math, Date, Set, Map, Object, Array, String, Number, Boolean, Error, Promise,
    setTimeout: () => 0, clearTimeout() {},
    document: { body: { dataset: { route: 'practice' } }, getElementById: () => null, querySelector: () => null,
      querySelectorAll: () => [], addEventListener() {} },
    window: { matchMedia: () => ({ matches: true }) },
    state: { activeChallenge: { id: 'starter-fb-rsvp' } },
    brainRefAttemptPassed: (lib, id) => { told.push([lib, id]); return true; },
    evalMinRequirement: () => o.reqOk !== false,
    runTestCases: async (tests) => tests.map((t) => ({ name: t.name, passed: !!o.pass })),
    toast() {}
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/practice-panel.js'), 'utf8'), ctx);
  Object.assign(ctx, { renderPracticePanel() {}, _ppRenderTabBody() {}, _ppRenderProblems() {},
    ppCelebrateRow() {}, ppCelebrateReq() {}, ppStarfall() {} });
  let check = null;
  vm.runInContext('setPracticePanelCtx', ctx)({
    mode: o.mode || 'practice', code: () => 'int main(void){return 0;}',
    tests: () => [{ name: 'Test case 1' }, { name: 'Test case 2' }], minReqs: () => [{ type: 'loop' }],
    getCheck: () => check, setCheck: (c) => { check = c; }
  });
  return { run: (code) => vm.runInContext(code, ctx), told, check: () => check };
}

(async () => {
  async function atest(name, fn) {
    try { await fn(); passed++; console.log('ok   ' + name); }
    catch (e) { failed++; console.log('FAIL ' + name + ': ' + (e && e.message)); }
  }
  await atest('Check Code passing in full tells Brain which program passed', async () => {
    const p = panel({ pass: true });
    await p.run('ppRunAllChecks()');
    eq(p.told, [['coding', 'starter-fb-rsvp']], 'told');
  });
  await atest('Check Code with a test failing tells Brain nothing', async () => {
    const p = panel({ pass: false });
    await p.run('ppRunAllChecks()');
    eq(p.told, [], 'told');
  });
  await atest('the last row run by hand that makes it all pass tells Brain', async () => {
    const p = panel({ pass: true });
    p.run('ppRunMinReq(0)');
    await p.run('ppRunTest(0)');
    eq(p.told, [], 'one test still not run');
    await p.run('ppRunTest(1)');
    eq(p.told, [['coding', 'starter-fb-rsvp']], 'told');
  });
  await atest('the requirement checked last, by hand, tells Brain too', async () => {
    const p = panel({ pass: true });
    await p.run('ppRunTest(0)');
    await p.run('ppRunTest(1)');
    p.run('ppRunMinReq(0)');
    eq(p.told, [['coding', 'starter-fb-rsvp']], 'told');
  });
  await atest('a practice set passing tells Brain nothing (its notes play the set, not one program)', async () => {
    const p = panel({ pass: true, mode: 'set' });
    await p.run('ppRunAllChecks()');
    eq(p.told, [], 'told');
  });
  console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
  process.exit(failed ? 1 : 0);
})();
