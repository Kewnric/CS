/* test-tasks.js -- the Guided Tasks check engine (js/guided-tasks-engine.js)
     node tools/test-tasks.js
   The engine reads a student's code as C tokens and decides whether a task's
   lines are there, in order, in the right function. Nothing here touches the
   DOM; the same engine runs in the attempt, in admin and in the pack build. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const sb = { console };
vm.createContext(sb);
const enginePath = path.join(ROOT, 'js', 'guided-tasks-engine.js');
if (fs.existsSync(enginePath)) {
  vm.runInContext(fs.readFileSync(enginePath, 'utf8'), sb, { filename: 'guided-tasks-engine.js' });
}
const E = (name) => {
  const f = vm.runInContext('typeof ' + name + " === 'function' ? " + name + ' : null', sb);
  if (!f) throw new Error(name + ' is not defined');
  return f;
};

let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b, what) {
  const sa = JSON.stringify(a), sbb = JSON.stringify(b);
  if (sa !== sbb) throw new Error((what || 'value') + ': expected ' + sbb + ', got ' + sa);
}
const vals = (toks) => toks.map(t => t.v);
const has = (text, extra) => Object.assign({ kind: 'has', text }, extra || {});
const task = (id, checks, extra) => Object.assign({ id, title: id, checks, file: 'main.c', scope: '' }, extra || {});
const one = (code) => [{ name: 'main.c', code }];

test('tokenize drops comments', () => {
  eq(vals(E('gtTokenize')('/* temp = x; */ int a; // b\n')), ['int', 'a', ';']);
});

test('arrow is one token', () => {
  eq(vals(E('gtTokenize')('(*trav)->next')), ['(', '*', 'trav', ')', '->', 'next']);
});

test('tokens carry their line', () => {
  const t = E('gtTokenize')('int a;\n  temp = x;\n');
  eq(t[3].line, 2, 'line of temp');
});

test('spacing ignored', () => {
  const r = E('gtCheckTask')(task('t1', [has('for(trav = wl;')]), one('for ( trav=wl ;;){}'), null);
  eq(r.pass, true, 'pass');
});

test('scope', () => {
  const t = task('t1', [has('LinkedList temp;')], { scope: 'insertFirst' });
  const outside = 'void insertFirst(LinkedList* head, int data)\n{\n}\nint main(void)\n{\n    LinkedList temp;\n    return 0;\n}\n';
  const inside = 'void insertFirst(LinkedList* head, int data)\n{\n    LinkedList temp;\n}\nint main(void)\n{\n    return 0;\n}\n';
  eq(E('gtCheckTask')(t, one(outside), null).pass, false, 'outside the function');
  eq(E('gtCheckTask')(t, one(inside), null).pass, true, 'inside the function');
});

test('noscope', () => {
  const r = E('gtCheckTask')(task('t1', [has('int a;')], { scope: 'f' }), one('void f( {'), null);
  eq(r.pass, false, 'pass');
  eq(r.reason, 'noscope', 'reason');
});

test('wildcards', () => {
  const r1 = E('gtCheckTask')(task('t1', [has('strcmp({expr}, {expr}) != 0')]),
    one('x = strcmp((*trav)->data.studID, newStud.studID) != 0;'), null);
  eq(r1.pass, true, 'strcmp with two expressions');
  const r2 = E('gtCheckTask')(task('t1', [has('{id} temp;')]), one('Waitlist temp;'), null);
  eq(r2.pass, true, '{id} temp;');
});

test('mistake wins', () => {
  const t = task('t1', [has('Waitlist temp;'), { kind: 'mistake', text: 'Waitlist* temp;', say: 'temp holds ONE node.' }]);
  const r = E('gtCheckTask')(t, one('Waitlist* temp;'), null);
  eq(r.reason, 'mistake', 'reason');
  eq(r.say, 'temp holds ONE node.', 'say');
});

test('not', () => {
  const t = task('t1', [has('temp = malloc(sizeof(node));'), { kind: 'not', text: 'sizeof(LinkedList)', say: 'no' }]);
  const r = E('gtCheckTask')(t, one('temp = malloc(sizeof(node)); y = sizeof(LinkedList);'), null);
  eq(r.reason, 'not', 'reason');
});

test('order', () => {
  const tasks = [task('t1', [has('temp->next = *head;')]), task('t2', [has('*head = temp;')])];
  const res = E('gtCheckAll')(tasks, one('*head = temp;\ntemp->next = *head;\n'));
  eq(res.length, 2, 'both checked');
  eq(res[0].pass, true, 't1');
  eq(res[1].reason, 'order', 't2 reason');
});

test('order any skips the order check', () => {
  const tasks = [task('t1', [has('temp->next = *head;')]), task('t2', [has('*head = temp;')], { order: 'any' })];
  const res = E('gtCheckAll')(tasks, one('*head = temp;\ntemp->next = *head;\n'));
  eq(res[1].pass, true, 't2');
});

test('same grows line', () => {
  const tasks = [task('t1', [has('for(trav = head;')]),
                 task('t2', [has('for(trav = head; *trav != NULL;')], { same: true })];
  const res = E('gtCheckAll')(tasks, one('for(trav = head; *trav != NULL; trav = &(*trav)->next){}'));
  eq(res.map(r => r.pass), [true, true], 'passes');
});

test('two loops take their own', () => {
  const src = fs.readFileSync(path.join(ROOT, 'tools', 'finalboss', 'waitlist', 'answer.c'), 'utf8');
  const tasks = [task('t1', [has('for(trav = wl; *trav != NULL && strcmp(')], { scope: 'enqueueStudent' }),
                 task('t2', [has('for(trav = wl; *trav != NULL && strcmp(')], { scope: 'enqueueStudent' })];
  const res = E('gtCheckAll')(tasks, one(src));
  eq(res.map(r => r.pass), [true, true], 'passes');
  if (res[0].lines[0] === res[1].lines[0]) throw new Error('both matched line ' + res[0].lines[0]);
});

test('near miss', () => {
  const r = E('gtCheckTask')(task('t1', [has('temp->next = *head;')]), one('temp->next = head;\n'), null);
  eq(r.pass, false, 'pass');
  if (!r.near) throw new Error('no near miss');
  eq(r.near.line, 1, 'near line');
  const bad = r.near.toks.filter(t => t.bad);
  eq(bad.length, 1, 'bad marks');
  eq(bad[0].v, '*', 'the bad token');
});

test('shape', () => {
  eq(E('gtShape')('Waitlist temp;'), 'Waitlist ____;');
  eq(E('gtShape')('temp->next = *head;'), '____->____ = *____;');
});

test('lines', () => {
  const src = 'void insertFirst(LinkedList* head, int data)\n{\n    LinkedList temp;\n    x = 1;\n}\n';
  const tasks = [task('t1', [has('LinkedList temp;')], { scope: 'insertFirst' }),
                 task('t2', [has('if(temp != NULL){')], { scope: 'insertFirst' })];
  const res = E('gtCheckAll')(tasks, one(src));
  eq(res[1].reason, 'missing', 'reason');
  eq(res[1].lines, [4, 4], 'lines');
});

test('gtCheckAll stops', () => {
  const tasks = [task('t1', [has('int a;')]), task('t2', [has('int b;')]), task('t3', [has('int c;')])];
  const res = E('gtCheckAll')(tasks, one('int a;\nint c;\n'));
  eq(res.length, 2, 'length');
});

test('a comment never satisfies a check', () => {
  const r = E('gtCheckTask')(task('t1', [has('temp = malloc(sizeof(node));')]),
    one('/*Step 2: temp = malloc(sizeof(node));*/\n// temp = malloc(sizeof(node));\n'), null);
  eq(r.pass, false, 'pass');
});

test('half-typed code does not throw', () => {
  const r = E('gtCheckTask')(task('t1', [has('int a;')], { scope: 'f' }), one('void f(){\n  "unterminated\n  /* open'), null);
  eq(r.pass, false, 'pass');
});

console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
process.exit(failed ? 1 : 0);
