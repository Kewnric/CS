/* test-guided-tasks-ui.js -- the attempt side of Guided Tasks (js/guided-tasks.js)
     node tools/test-guided-tasks-ui.js
   Runs the real engine and the real module with the page stubbed out: no
   editor, no panel, a tutor that only records what it was asked to say. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const said = [];
let settings = { theme: 'system', style: 1, avatar: true, speed: 26, intro: true, runChecks: true, scan: false };
const el = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, appendChild() {},
  remove() {}, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, dispatchEvent() {},
  getBoundingClientRect: () => ({ top: 0, bottom: 20, left: 0, right: 100, height: 20 }) });
const textarea = Object.assign(el(), { scrollTop: 0, clientHeight: 300, value: '' });
const pre = el();
const sb = {
  console, setTimeout, clearTimeout, Promise,
  state: {},
  document: {
    getElementById: (id) => (sb._dom && id === 'editor-textarea') ? textarea : (sb._dom && id === 'editor-pre') ? pre : null,
    querySelector: () => null, querySelectorAll: () => [], createElement: () => el(),
    addEventListener: (type, fn) => { (sb._listeners[type] = sb._listeners[type] || []).push(fn); }
  },
  _listeners: {},
  getComputedStyle: () => ({ lineHeight: '21px', paddingTop: '8px' }),
  window: {},
  escapeHTML: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  savePracticeFileCode: () => {},
  tdSay: (o) => { said.push(o); },
  tdClose: () => {},
  tdSettings: () => settings,
  runTestCases: async () => [{ passed: true, actual: '' }],
  _dom: false
};
sb.window = sb;
vm.createContext(sb);
['js/guided-tasks-engine.js', 'js/guided-tasks.js'].forEach(f => {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), sb, { filename: f });
});
const run = (s) => vm.runInContext(s, sb);

const FN = (body) => 'void insertFirst(LinkedList* head, int data)\n{\n' + body + '}\n';
const T = [
  { id: 't1', title: 'Declare temp', checks: [{ kind: 'has', text: 'LinkedList temp;' }], file: 'main.c', scope: 'insertFirst',
    pass: 'temp is ready.', why: 'temp holds the new node.', hints: ['Look at Step 1.', null, null] },
  { id: 't2', title: 'Ask for memory', checks: [{ kind: 'has', text: 'temp = malloc(sizeof(node));' }], file: 'main.c', scope: 'insertFirst',
    pass: 'You have a node.', why: 'malloc gives a node.', hints: [null, null, null] },
  { id: 't3', title: 'Fill the node', checks: [{ kind: 'has', text: 'temp->data = data;' }], file: 'main.c', scope: 'insertFirst',
    pass: 'Filled.', why: 'The node holds the value.', hints: ['Use the arrow.', 'temp is a pointer.', null] }
];
function setup(code, extra) {
  sb.state.activeChallenge = { id: 'c1', title: 'Level' };
  sb.state.activeVariant = Object.assign({ id: 'v1', tasks: JSON.parse(JSON.stringify(T)), taskSettings: {} }, extra || {});
  sb.state.userFiles = [{ name: 'main', ext: '.c', userCode: code }];
  sb.state.activeFileIndex = 0;
  run('gtReset()');
  said.length = 0;
}

let failed = 0, passed = 0;
async function test(name, fn) {
  try { await fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b, what) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error((what || 'value') + ': expected ' + y + ', got ' + x);
}
const last = () => said[said.length - 1] || {};

(async () => {
  await test('progress', async () => {
    setup('');
    run("gtRestore({ done: ['t1'], misses: {}, assisted: [] })");
    eq(run('gtProgress()'), { done: 1, total: 3, current: 1 });
  });

  await test('draft round trip', async () => {
    setup('');
    run("gtRestore({ done: ['t1'], misses: { t2: 2 }, assisted: ['t1'] })");
    eq(run('gtDraftFields()'), { done: ['t1'], misses: { t2: 2 }, assisted: ['t1'] });
  });

  await test('reset', async () => {
    setup('');
    run("gtRestore({ done: ['t1'], misses: { t2: 2 }, assisted: ['t1'] }); gtReset()");
    eq(run('gtDraftFields()'), { done: [], misses: {}, assisted: [] });
  });

  await test('verify passes and gates', async () => {
    setup(FN('    LinkedList temp;\n    temp = malloc(sizeof(node));\n'));
    const all = await run("gtVerify({ from: 'button' })");
    eq(all, false, 'all done');
    eq(run('gtDraftFields().done'), ['t1', 't2'], 'done');
    eq(run('gtDraftFields().misses'), {}, 'no miss for a task not tried yet');
    eq(last().mood, 'pass', 'mood');
    if (last().html.indexOf('You have a node.') < 0) throw new Error('no pass text: ' + last().html);
    if (last().html.indexOf('Fill the node') < 0) throw new Error('no next title: ' + last().html);
    // Checking again without writing task 3 is a miss on task 3.
    await run("gtVerify({ from: 'button' })");
    eq(run('gtDraftFields().misses'), { t3: 1 }, 'miss');
    eq(last().mood, 'fail', 'mood after the miss');
  });

  await test('recheck', async () => {
    setup(FN('    temp = malloc(sizeof(node));\n'));
    run("gtRestore({ done: ['t1', 't2'], misses: {}, assisted: [] })");
    await run("gtVerify({ from: 'button' })");
    eq(run('gtDraftFields().done'), [], 'done');
    if (last().html.indexOf('Declare temp') < 0) throw new Error('does not name task 1: ' + last().html);
  });

  await test('recheck off keeps done tasks', async () => {
    setup(FN('    temp = malloc(sizeof(node));\n    temp->data = data;\n'), { taskSettings: { recheck: false } });
    run("gtRestore({ done: ['t1', 't2'], misses: {}, assisted: [] })");
    const all = await run("gtVerify({ from: 'button' })");
    eq(run('gtDraftFields().done'), ['t1', 't2', 't3'], 'done');
    eq(all, true, 'all');
  });

  await test('hint ladder', async () => {
    setup(FN('    LinkedList temp;\n    temp = malloc(sizeof(node));\n    temp.data = data;\n'));
    run("gtRestore({ done: ['t1', 't2'], misses: {}, assisted: [] })");
    await run("gtVerify({ from: 'button' })");
    if (last().html.indexOf('Use the arrow.') < 0) throw new Error('miss 1: ' + last().html);
    await run("gtVerify({ from: 'button' })");
    if (last().html.indexOf('gt-bad') < 0) throw new Error('miss 2 has no marked tokens: ' + last().html);
    await run("gtVerify({ from: 'button' })");
    if (last().html.indexOf('____-&gt;____ = ____;') < 0) throw new Error('miss 3 has no shape: ' + last().html);
    const labels = (last().choices || []).map(c => c.label);
    if (labels.indexOf('Show answer') < 0) throw new Error('no Show answer after 3 misses: ' + labels);
    if (labels.indexOf('Why?') < 0 || labels.indexOf('Show me where') < 0) throw new Error('choices: ' + labels);
  });

  await test('show answer marks the task assisted and never edits the code', async () => {
    setup(FN('    LinkedList temp;\n    temp = malloc(sizeof(node));\n'));
    run("gtRestore({ done: ['t1', 't2'], misses: { t3: 3 }, assisted: [] })");
    const before = sb.state.userFiles[0].userCode;
    run("gtShowAnswer('t3')");
    eq(run('gtDraftFields().assisted'), ['t3'], 'assisted');
    eq(sb.state.userFiles[0].userCode, before, 'code untouched');
    if (last().html.indexOf('temp-&gt;data = data;') < 0) throw new Error('answer not shown: ' + last().html);
  });

  await test('afterRun skip', async () => {
    setup(FN('    LinkedList temp;\n'));
    await run('gtAfterRun({ completed: false })');
    eq(said.length, 0, 'nothing said while the program waits');
    await run('gtAfterRun({ completed: true })');
    eq(said.length, 1, 'a finished run checks the task');
    settings = Object.assign({}, settings, { runChecks: false });
    said.length = 0;
    await run('gtAfterRun({ completed: true })');
    eq(said.length, 0, 'off in the tutor settings');
    settings = Object.assign({}, settings, { runChecks: true });
  });

  await test('folded', async () => {
    setup(FN('    LinkedList temp;\n'));
    sb._dom = true;
    settings = Object.assign({}, settings, { scan: true });
    sb.edFoldsFor = () => [{ real: 1 }];
    sb.edRealToView = () => -1;
    await run("gtVerify({ from: 'button' })");
    sb._dom = false;
    settings = Object.assign({}, settings, { scan: false });
    delete sb.edFoldsFor; delete sb.edRealToView;
    eq(run('gtDraftFields().done'), ['t1'], 'still verified');
  });

  await test('progress belongs to its attempt', async () => {
    setup('');
    run("gtRestore({ done: ['t1'], misses: {}, assisted: [] })");
    sb.state.activeChallenge = { id: 'c2', title: 'Next level' };   // another program, same task ids
    eq(run('gtDraftFields()'), null, 'nothing of c2\'s to save yet');
    eq(run('gtProgress().done'), 0, 'c2 starts at task 1');
  });

  await test('no tasks, no change', async () => {
    setup('');
    sb.state.activeVariant = { id: 'v2' };
    eq(run('gtHasTasks()'), false, 'gtHasTasks');
    eq(await run("gtVerify({ from: 'check' })"), true, 'verify lets Check Code carry on');
  });

  await test('task HTML is cleaned before it is shown', async () => {
    // A shared link brings tasks someone else wrote. Their HTML goes through
    // the app's own sanitizer (js/utils.js), like a shared description does.
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/utils.js'), 'utf8'), sb, { filename: 'js/utils.js' });
    const bad = (n) => ' <img src=x onerror="alert(' + n + ')">';
    const tasks = JSON.parse(JSON.stringify(T));
    tasks[0].instruction = 'Declare temp.' + bad(1);
    tasks[0].why = 'Because.' + bad(2);
    tasks[0].hints = ['Step 1.' + bad(3), null, null];
    tasks[0].pass = 'Good.' + bad(4);
    setup(FN(''), { taskSettings: { intro: 'Hello.' + bad(5) } });
    sb.state.activeVariant.tasks = tasks;
    run('gtReset()');
    const shown = [];
    run('gtOnOpen()'); shown.push(last().html);                           // intro + instruction
    shown.push(run('gtTabHtml()'));                                       // instruction + why
    last().choices.find(c => c.label === 'Why?').run(); shown.push(last().html);
    await run("gtVerify({ from: 'button' })"); shown.push(last().html);   // a miss: hint 1
    sb.state.userFiles[0].userCode = FN('    LinkedList temp;\n');
    await run("gtVerify({ from: 'button' })"); shown.push(last().html);   // a pass
    shown.forEach((h, i) => { if (/onerror|alert\(/i.test(h)) throw new Error('shown #' + i + ' kept the handler: ' + h); });
    ['Hello.', 'Because.', 'Because.', 'Step 1.', 'Good.'].forEach((w, i) => {
      if (String(shown[i]).indexOf(w) === -1) throw new Error('shown #' + i + ' lost its text "' + w + '"');
    });
  });

  /* ── Auto-check: a pause in typing checks, and only a pass speaks ── */

  const fakeTimers = () => {
    const timers = [], real = { set: sb.setTimeout, clear: sb.clearTimeout };
    sb.setTimeout = (f, ms) => { const t = { f, ms, live: true }; timers.push(t); return t; };
    sb.clearTimeout = (t) => { if (t) t.live = false; };
    return { timers, live: () => timers.filter(t => t.live), restore: () => { sb.setTimeout = real.set; sb.clearTimeout = real.clear; } };
  };

  await test('auto passes a finished task and says what is next', async () => {
    setup(FN('    LinkedList temp;\n'));
    await run("gtVerify({ from: 'auto' })");
    eq(run('gtDraftFields().done'), ['t1'], 'done');
    eq(last().mood, 'pass', 'mood');
    if (last().html.indexOf('Ask for memory') < 0) throw new Error('no next title: ' + last().html);
  });

  await test('auto is quiet on a miss', async () => {
    setup(FN('    LinkedList tmp;\n'));
    let saves = 0;
    sb._practiceAutoSave = () => { saves++; };
    try { await run("gtVerify({ from: 'auto' })"); } finally { delete sb._practiceAutoSave; }
    eq(saves, 0, 'draft saves (each one syncs to the cloud)');
    eq(said.length, 0, 'nothing said');
    eq(run('gtDraftFields()'), { done: [], misses: {}, assisted: [] }, 'nothing changed');
  });

  await test('auto never unmarks a broken task', async () => {
    setup(FN('    temp = malloc(sizeof(node));\n'));
    run("gtRestore({ done: ['t1', 't2'], misses: {}, assisted: [] })");
    await run("gtVerify({ from: 'auto' })");
    eq(run('gtDraftFields().done'), ['t1', 't2'], 'done');
    eq(said.length, 0, 'nothing said');
  });

  await test('auto never runs the program; it says once that the line is right', async () => {
    setup(FN('    LinkedList temp;\n'));
    sb.state.activeVariant.tasks[0].run = { stdin: '', output: 'x' };
    let calls = 0;
    const realRun = sb.runTestCases;
    sb.runTestCases = async () => { calls++; return [{ passed: true, actual: 'x' }]; };
    try {
      await run("gtVerify({ from: 'auto' })");
      await run("gtVerify({ from: 'auto' })");
    } finally { sb.runTestCases = realRun; }
    eq(calls, 0, 'program runs');
    eq(said.length, 1, 'said once');
    if (said[0].html.indexOf('Run it') < 0) throw new Error('no run nudge: ' + said[0].html);
    eq(run('gtDraftFields().done'), [], 'not done until it runs');
  });

  await test('a pass that reaches a run task says both, once', async () => {
    setup(FN('    LinkedList temp;\n    temp = malloc(sizeof(node));\n'));
    sb.state.activeVariant.tasks[1].run = { stdin: '', output: 'x' };
    await run("gtVerify({ from: 'auto' })");
    eq(run('gtDraftFields().done'), ['t1'], 'done');
    eq(said.length, 1, 'one line');
    if (said[0].html.indexOf('temp is ready.') < 0 || said[0].html.indexOf('Run it') < 0) throw new Error('pass + nudge: ' + said[0].html);
    await run("gtVerify({ from: 'auto' })");
    eq(said.length, 1, 'not said again');
  });

  await test('typing arms one check after a pause, only when it is on', async () => {
    setup(FN('    LinkedList temp;\n'));
    const ft = fakeTimers();
    try {
      run('gtAutoSoon()');
      eq(ft.timers.length, 0, 'off: nothing armed');
      settings = Object.assign({}, settings, { autoCheck: true });
      run('gtAutoSoon(); gtAutoSoon(); gtAutoSoon()');
      eq(ft.live().length, 1, 'one live timer');
      eq(ft.live()[0].ms, 1000, 'a 1 s pause');
      await ft.live()[0].f();
      eq(run('gtDraftFields().done'), ['t1'], 'the timer checks');
      ft.timers.forEach(t => { t.live = false; });
      (sb._listeners.input || []).forEach(f => f({ target: { id: 'editor-textarea' } }));
      eq(ft.live().length, 1, 'typing in the editor arms it');
      ft.timers.forEach(t => { t.live = false; });
      (sb._listeners.input || []).forEach(f => f({ target: { id: 'find-input' } }));
      eq(ft.live().length, 0, 'another field arms nothing');
      sb.state.activeVariant = { id: 'v2' };
      run('gtAutoSoon()');
      eq(ft.live().length, 0, 'no tasks: nothing armed');
    } finally { ft.restore(); settings = Object.assign({}, settings, { autoCheck: false }); }
  });

  await test('busy re-arms instead of checking', async () => {
    setup(FN('    LinkedList temp;\n'));
    const ft = fakeTimers();
    settings = Object.assign({}, settings, { autoCheck: true });
    try {
      run('_gt.busy = true');
      await run('gtAutoCheck()');
      eq(said.length, 0, 'nothing said');
      eq(ft.live().length, 1, 're-armed');
    } finally { run('_gt.busy = false'); ft.restore(); settings = Object.assign({}, settings, { autoCheck: false }); }
  });

  await test('auto never scrolls a line you can see, nor turns the file', async () => {
    let turned = 0;
    sb.loadPracticeFile = () => { turned++; };
    sb._dom = true;
    try {
      setup(FN('    LinkedList temp;\n'));                 // t1 is line 3: rows 42-63
      textarea.scrollTop = 30; textarea.clientHeight = 300;
      await run("gtVerify({ from: 'auto' })");
      eq(textarea.scrollTop, 30, 'a line on screen is not scrolled to');
      setup(FN('    LinkedList temp;\n'));
      textarea.scrollTop = 600;
      await run("gtVerify({ from: 'auto' })");
      if (textarea.scrollTop === 600) throw new Error('a line off screen was not scrolled to');
      setup('');
      sb.state.userFiles = [{ name: 'list', ext: '.c', userCode: '' }, { name: 'main', ext: '.c', userCode: FN('    LinkedList temp;\n') }];
      await run("gtVerify({ from: 'auto' })");
      eq(turned, 0, 'files turned');
      eq(run('gtDraftFields().done'), ['t1'], 'still passes');
    } finally { sb._dom = false; delete sb.loadPracticeFile; textarea.scrollTop = 0; }
  });

  await test('the Tasks tab has the switch, and turning it on checks now', async () => {
    setup(FN('    LinkedList temp;\n'));
    sb.tdSetSetting = (k, v) => { settings = Object.assign({}, settings, { [k]: v }); };
    try {
      if (!/class="gt-auto[^"]*"[^>]*aria-pressed="false"/.test(run('gtTabHtml()'))) throw new Error('no switch, off');
      await run('gtSetAuto(true)');
      eq(run('gtDraftFields().done'), ['t1'], 'checked on the spot');
      if (!/class="gt-auto[^"]*"[^>]*aria-pressed="true"/.test(run('gtTabHtml()'))) throw new Error('the switch is not on');
      await run('gtSetAuto(false)');
      eq(settings.autoCheck, false, 'off again');
    } finally { delete sb.tdSetSetting; settings = Object.assign({}, settings, { autoCheck: false }); }
  });

  console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
  process.exit(failed ? 1 : 0);
})();
