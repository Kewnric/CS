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
  const listeners = {};
  ctx.addEventListener = (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/visualization/viz-brain.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/visualization/brain-libref.js'), 'utf8'), ctx);
  // Visualize's own Play buttons and how the map is framed on arriving, lifted
  // out of their files: those files need the whole page to load.
  ['vizPopupPlay', 'vizPracticeProgram', 'vizOpenSet'].forEach((f) => vm.runInContext(fnSrc('js/visualization/viz-ui.js', f), ctx));
  vm.runInContext(fnSrc('js/visualization/viz-init.js', '_vizArriveFrame'), ctx);
  // Stubs over the page's own functions: no DOM, no real storage.
  Object.assign(ctx, {
    promptTimer: (id) => calls.played.push(id),
    brainHideAllMenus() {}, brainSave: () => { calls.saves++; }, brainSaveCurrentVersion: () => { calls.liveSaves++; },
    brainLoad() {}, brainApplyOpts() {}, brainRenderSidebar() {}, brainRenderCanvas() {}, brainPaintSaved() {},
    brainUpdateMinimap() {}, brainCenterCanvas: () => { calls.centered++; },
    vizHideNodePopup() {}, setSessionParam() {}, clearSessionParam() {},
    startCodingSet: (id) => calls.played.push(id),
    vizClampZoom: (z) => z, vizApplyTransform() {}, vizUpdateZoomDisplay() {},
    vizCenterCanvas: () => { calls.vizCentered = (calls.vizCentered || 0) + 1; }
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
  const p = { ctx, run, calls, store, hash, v, listeners };
  // Navigation goes through the page-change listeners, then the router draws the page.
  ctx.spaNavigate = (route) => go(p, route);
  return p;
}

/** A top-level function's source, by brace matching (strings and comments skipped). '' when it is not there. */
function fnSrc(file, name) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = src.search(new RegExp('^function ' + name + '\\(', 'm'));
  if (at < 0) return '';
  let i = src.indexOf('{', src.indexOf(')', at)), depth = 0;
  for (; i < src.length; i++) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 1; continue; }
    if (c === '"' || c === "'" || c === '`') { for (i++; src[i] !== c; i++) if (src[i] === '\\') i++; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return src.slice(at, i + 1);
  }
  return '';
}

/** Change the page: every hashchange listener first (as the browser does), then the router, unless one took it over. */
function go(p, route) {
  p.ctx.location.hash = '#/' + route;
  const before = p.hash.length;
  let stopped = false;
  const e = { stopImmediatePropagation() { stopped = true; } };
  for (const f of p.listeners.hashchange || []) { f(e); if (stopped) break; }
  if (!stopped) p.ctx.document.body.dataset.route = route;
  // A listener that swapped the page for another: the browser fires again for that one.
  if (p.hash.length > before) go(p, p.hash[p.hash.length - 1].replace(/^#\/?/, ''));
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

test('a program not played from a note checks nothing when it passes', () => {
  const q = page({ route: 'practice' });
  eq(q.run("brainRefAttemptPassed('coding', 'starter-fb-rsvp')"), false, 'no note played it');
  eq(q.v.nodes.some((n) => n.refDone), false, 'nothing checked');
});

test('the next level, reached in the same trip, checks its own note on that canvas', () => {
  const p = page({ route: 'practice' });
  p.run("brainRefRun('bn_rsvp')");
  eq(p.run("brainRefAttemptPassed('coding', 'starter-fb-lobby')"), true, 'checked');
  eq(p.v.nodes.find((n) => n.id === 'bn_lobby').refDone, true, 'the lobby note');
  eq(p.v.nodes.find((n) => n.id === 'bn_rsvp').refDone, undefined, 'not the note that was played');
});

/* ── Done from history: finished at 100% once, wherever it was played from ── */

/** A history entry for a finished attempt. */
function attempt(id, score, at, extra) {
  return Object.assign({ id: 'h' + at, challengeId: id, score, submitTime: at }, extra || {});
}

test('a note whose program was finished at 100% once shows as done', () => {
  const p = page();
  p.ctx.state.history = [attempt('starter-fb-lobby', 100, 1000)];
  eq(p.run("brainRefIsDone(brain.nodes.find(n => n.id === 'bn_lobby'))"), true, 'lobby');
  eq(p.run("brainRefIsDone(brain.nodes.find(n => n.id === 'bn_rsvp'))"), false, 'rsvp, never finished');
});

test('an attempt under 100%, or an archived 100%, does not', () => {
  const p = page();
  p.ctx.state.history = [attempt('starter-fb-lobby', 95, 1000), attempt('starter-fb-rsvp', 100, 900, { isArchived: true })];
  eq(p.run("brainRefIsDone(brain.nodes.find(n => n.id === 'bn_lobby'))"), false, '95%');
  eq(p.run("brainRefIsDone(brain.nodes.find(n => n.id === 'bn_rsvp'))"), false, 'archived');
});

test('a 100% finished after the note was played shows on the note when Brain draws it', () => {
  const p = page();
  p.ctx.state.history = [];
  eq(p.run("brainRefIsDone(brain.nodes.find(n => n.id === 'bn_rsvp'))"), false, 'before');
  p.ctx.state.history.unshift(attempt('starter-fb-rsvp', 100, 2000));
  eq(p.run("brainRefIsDone(brain.nodes.find(n => n.id === 'bn_rsvp'))"), true, 'after');
});

test('the drawn note carries the green check', () => {
  const p = page();
  p.ctx.state.history = [attempt('starter-fb-lobby', 100, 1000)];
  const drawn = (id) => {
    const html = [], cls = new Set();
    const body = { insertAdjacentHTML: (w, h) => html.push(h), querySelector: () => ({ addEventListener() {} }) };
    const el = { classList: { add: (c) => cls.add(c), toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)) },
      style: { setProperty() {} }, insertAdjacentHTML: (w, h) => html.push(h),
      querySelector: (s) => (s === '.viz-comment-body' ? body : null) };
    p.ctx.escapeHTML = (s) => String(s);
    p.run('brainRefDecorate')(el, p.run("brain.nodes.find(n => n.id === '" + id + "')"));
    return { check: html.some((h) => h.includes('brain-ref-done')), faded: cls.has('is-libref-done') };
  };
  eq(drawn('bn_lobby'), { check: true, faded: true }, 'finished at 100%');
  eq(drawn('bn_rsvp'), { check: false, faded: false }, 'not finished');
});

test('marking it not done by hand holds until the next 100%', () => {
  const p = page();
  p.ctx.state.history = [attempt('starter-fb-lobby', 100, 1000)];
  p.run("brainPushUndo = function () {}; brain.contextNodeId = 'bn_lobby'; brainRefToggleDone();");
  eq(p.run("brainRefIsDone(brain.nodes.find(n => n.id === 'bn_lobby'))"), false, 'unmarked');
  p.ctx.state.history.unshift(attempt('starter-fb-lobby', 100, Date.now() + 5000));
  eq(p.run("brainRefIsDone(brain.nodes.find(n => n.id === 'bn_lobby'))"), true, 'the next 100%');
  p.run("brain.contextNodeId = 'bn_rsvp'; brainRefToggleDone();");   // never finished: marked by hand
  eq(p.run("brainRefIsDone(brain.nodes.find(n => n.id === 'bn_rsvp'))"), true, 'marked by hand');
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

/* ── The whole trip: Play, the attempt, then Continue on the result window ── */

/** Where Continue on a finished attempt lands: it asks for the library, as it always has. */
function finishAndContinue(p, attempt, home) {
  go(p, attempt);
  go(p, home);
  return p.ctx.document.body.dataset.route;
}

test('Continue after a program played from a Brain note goes back to Visualize', () => {
  const p = page();
  p.run("brainRefRun('bn_rsvp')");
  eq(finishAndContinue(p, 'practice', 'browse'), 'visualization', 'the page');
  eq(p.hash, ['#/visualization'], 'the library entry was replaced');
});

test('Continue after a program played from its card on the Visualize map goes back to Visualize', () => {
  const p = page();
  p.run("viz.activeModule = 'library'; viz.popupTargetNode = { type: 'challenge', dataId: 'starter-fb-rsvp' };");
  p.run('vizPopupPlay()');
  eq(p.calls.played, ['starter-fb-rsvp'], 'played');
  eq(finishAndContinue(p, 'practice', 'browse'), 'visualization', 'the page');
});

test('Continue after Practice on a Visualize tree row goes back to Visualize', () => {
  const p = page();
  p.run("viz.activeModule = 'library';");
  p.run("vizPracticeProgram('starter-fb-rsvp')");
  eq(p.calls.played, ['starter-fb-rsvp'], 'played');
  eq(finishAndContinue(p, 'practice', 'browse'), 'visualization', 'the page');
});

test('a notebook opened from its card on the map goes back to Visualize when it ends', () => {
  const p = page();
  p.run("viz.activeModule = 'library'; viz.popupTargetNode = { type: 'notebook', dataId: 'nb1' };");
  p.run('vizPopupPlay()');
  eq(p.ctx.document.body.dataset.route, 'notes-practice', 'opened');
  eq(finishAndContinue(p, 'notes-practice', 'study'), 'visualization', 'the page');
});

test('a practice set opened from a Visualize tree row goes back to Visualize when it ends', () => {
  const p = page();
  p.run("viz.activeModule = 'library';");
  p.run("vizOpenSet('set1')");
  eq(p.calls.played, ['set1'], 'opened');
  eq(finishAndContinue(p, 'practice-set', 'browse'), 'visualization', 'the page');
});

test('a program started in the library still goes back to the library', () => {
  const p = page({ route: 'browse' });
  eq(finishAndContinue(p, 'practice', 'browse'), 'browse', 'the page');
});

test('coming back to the Visualize map keeps the zoom and place you left at', () => {
  const p = page();
  p.run("viz.activeModule = 'library'; viz.pan = { x: -300, y: -120 }; viz.zoom = 0.8;");
  p.run("viz.popupTargetNode = { type: 'challenge', dataId: 'starter-fb-rsvp' }; vizPopupPlay();");
  p.run('viz.pan = { x: 0, y: 0 }; viz.zoom = 1;');   // what the trip away resets
  p.run('_vizArriveFrame(vizReturnViewTake())');
  eq(p.run('viz.pan'), { x: -300, y: -120 }, 'pan');
  eq(p.run('viz.zoom'), 0.8, 'zoom');
  eq(p.calls.vizCentered || 0, 0, 'not re-centred');
  eq(p.run('vizReturnViewTake()'), null, 'used once');
});

test('an attempt left for somewhere else forgets the view, so Visualize opened later frames as before', () => {
  const p = page();
  p.run("viz.activeModule = 'library'; viz.pan = { x: -300, y: -120 }; viz.zoom = 0.8;");
  p.run("viz.popupTargetNode = { type: 'challenge', dataId: 'starter-fb-rsvp' }; vizPopupPlay();");
  eq(p.store.has('ssp.vizReturnView'), true, 'the view was kept on Play');
  eq(finishAndContinue(p, 'practice', 'home'), 'home', 'the page');
  eq(p.run('vizReturnViewTake()'), null, 'map view');
  const q = page();
  q.run("brainRefRun('bn_rsvp')");
  finishAndContinue(q, 'practice', 'home');
  q.run('initBrain()');
  eq(q.calls.centered, 1, 'Brain framed');
});

test('arriving on the map with no trip frames the whole map as before', () => {
  const p = page();
  p.run("viz.activeModule = 'library';");
  p.run('_vizArriveFrame(vizReturnViewTake())');
  eq(p.calls.vizCentered, 1, 'centred');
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
