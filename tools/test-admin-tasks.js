/* test-admin-tasks.js -- the admin program editor's Tasks step (js/admin-tasks.js)
     node tools/test-admin-tasks.js
   Runs the real engine and the real module against a stubbed admin form: an
   adminState with one version, no DOM. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const sb = {
  console,
  document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} },
  escapeHTML: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  generateId: (() => { let n = 0; return () => 'id' + (++n); })(),
  _adminMarkDirty: () => { sb._dirty = (sb._dirty || 0) + 1; },
  adminState: null
};
sb.window = sb;
vm.createContext(sb);
['js/guided-tasks-engine.js', 'js/admin-tasks.js'].forEach(f => {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), sb, { filename: f });
});
const run = (s) => vm.runInContext(s, sb);

// The University Waitlist's own answer is the target; the exam's empty stub the starter.
const TARGET = fs.readFileSync(path.join(ROOT, 'tools', 'finalboss', 'waitlist', 'answer.c'), 'utf8');
const STARTER = 'void enqueueStudent(Waitlist* wl, Student newStud) {\n}\n\nvoid purgeUnpaid(Waitlist* wl) {\n}\n';
const task = (id, title, text) => ({ id, title, instruction: '', why: '', file: 'main.c', scope: 'enqueueStudent',
  checks: [{ kind: 'has', text }], order: 'after-previous', run: null, pass: '', hints: [null, null, null] });
const T1 = task('t1', 'Declare temp', 'Waitlist temp;');
const T2 = task('t2', 'Search for the ID', 'for(trav = wl; {expr}; trav = &(*trav)->next){}');

function setup(tasks, starter) {
  sb.adminState = { title: 'Waitlist', activeVariantIndex: 0, variants: [{ id: 'v1', name: 'Version 1',
    files: [{ id: 'f1', name: 'main', ext: '.c', code: TARGET, starterCode: starter == null ? STARTER : starter }],
    tests: [], samples: [], tasks: JSON.parse(JSON.stringify(tasks)) }] };
  return sb.adminState.variants[0];
}

let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b, what) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error((what || 'value') + ': expected ' + y + ', got ' + x);
}

test('a task that already passes on the starter', () => {
  const v = setup([T1, T2], 'void enqueueStudent(Waitlist* wl, Student newStud) {\n    Waitlist temp;\n}\n');
  sb._v = v;
  eq(run('afTaskIssues(_v)'), ['Task 1 already passes on the starter']);
});

test('a task the target does not have', () => {
  const v = setup([T1, task('t2', 'Ask for memory', 'temp = calloc(1, sizeof(waitlistNode));')]);
  sb._v = v;
  eq(run('afTaskIssues(_v)'), ['Task 2 fails on the target: missing']);
});

test('the waitlist reference with two correct tasks', () => {
  sb._v = setup([T1, T2]);
  eq(run('afTaskIssues(_v)'), []);
  const all = run('afTaskTestAll(_v)');
  eq(all.target.map(r => r.pass), [true, true], 'target');
  eq(all.starter[0].pass, false, 'starter');
});

test('a task with no checks', () => {
  const t = task('t2', 'Empty', 'x');
  t.checks = [];
  sb._v = setup([T1, t]);
  eq(run('afTaskIssues(_v)'), ['Task 2 has no checks']);
});

test('no tasks, no issues', () => {
  sb._v = setup([]);
  eq(run('afTaskIssues(_v)'), []);
});

test('the step lists each task and the wildcards', () => {
  sb._v = setup([T1, T2]);
  const html = run('afTasksHTML(_v)');
  eq((html.match(/data-task-idx="/g) || []).length, 2, 'task blocks');
  ['{id}', '{num}', '{str}', '{expr}'].forEach(w => {
    if (html.indexOf(w) < 0) throw new Error('legend has no ' + w);
  });
});

test('move swaps two tasks and marks the form changed', () => {
  setup([T1, T2]);
  sb._dirty = 0;
  run('afTaskMove(0, 1)');
  eq(sb.adminState.variants[0].tasks.map(t => t.id), ['t2', 't1']);
  if (!sb._dirty) throw new Error('not marked dirty');
});

test('add, duplicate, delete', () => {
  setup([T1]);
  run('afTaskAdd()');
  const ts = () => sb.adminState.variants[0].tasks;
  eq(ts().length, 2, 'added');
  eq(ts()[1].file, 'main.c', 'a new task defaults to the first file');
  run('afTaskDup(0)');
  eq(ts().length, 3, 'duplicated');
  eq(ts()[1].title, ts()[0].title, 'copy sits under the original');
  if (ts()[1].id === ts()[0].id) throw new Error('the copy kept the id');
  run('afTaskDelete(1)');
  eq(ts().length, 2, 'deleted');
});

test('checks: add, edit, alternatives, delete', () => {
  setup([T1]);
  run("afTaskCheckAdd(0, 'mistake')");
  const cs = () => sb.adminState.variants[0].tasks[0].checks;
  eq(cs().length, 2, 'added');
  eq(cs()[1].kind, 'mistake', 'kind');
  run("afTaskCheckField(0, 1, 'text', 'node temp;')");
  run("afTaskCheckField(0, 1, 'say', 'temp holds an address.')");
  run("afTaskCheckField(0, 0, 'alts', 'Waitlist  temp ;\\nWaitlist temp ;')");
  eq(cs()[0].alts, ['Waitlist  temp ;', 'Waitlist temp ;'], 'alternatives, one per line');
  eq(cs()[1], { kind: 'mistake', text: 'node temp;', say: 'temp holds an address.' }, 'mistake');
  run('afTaskCheckDelete(0, 1)');
  eq(cs().length, 1, 'deleted');
});

test('fields and settings', () => {
  setup([T1]);
  run("afTaskField(0, 'title', 'Declare it')");
  run("afTaskField(0, 'hint2', 'It is a pointer.')");
  run("afTaskField(0, 'runStdin', '3\\n')");
  run("afTaskField(0, 'runOutput', 'Success')");
  const t = sb.adminState.variants[0].tasks[0];
  eq(t.title, 'Declare it', 'title');
  eq(t.hints, [null, 'It is a pointer.', null], 'hints');
  eq(t.run, { stdin: '3\n', expect: 'contains', output: 'Success' }, 'run check');
  run("afTaskField(0, 'runOutput', '')");
  run("afTaskField(0, 'runStdin', '')");
  eq(sb.adminState.variants[0].tasks[0].run, null, 'an empty run check is none');
  run("afTaskSettingField('showAnswerAfter', '0')");
  run("afTaskSettingField('recheck', false)");
  eq(sb.adminState.variants[0].taskSettings, { intro: '', runChecks: true, recheck: false, showAnswerAfter: 0 }, 'settings');
});

test('the function picker finds every function in the file', () => {
  sb._v = setup([T1]);
  eq(run("afTaskFunctions(_v, 'main.c')"), ['enqueueStudent', 'purgeUnpaid']);
});

test('picked lines join into one check', () => {
  setup([T1]);
  run('afTaskPick(0)');
  run('afTaskPickToggle(3); afTaskPickToggle(4)');   // Waitlist temp; / Waitlist* trav;
  run('afTaskPickAdd()');
  const cs = sb.adminState.variants[0].tasks[0].checks;
  eq(cs[cs.length - 1], { kind: 'has', text: 'Waitlist temp; Waitlist* trav;' });
});

console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
process.exit(failed ? 1 : 0);
