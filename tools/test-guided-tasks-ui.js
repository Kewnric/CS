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
    querySelector: () => null, querySelectorAll: () => [], createElement: () => el(), addEventListener() {}
  },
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

  console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
  process.exit(failed ? 1 : 0);
})();
