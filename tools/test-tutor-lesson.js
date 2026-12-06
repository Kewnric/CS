/* test-tutor-lesson.js -- the super tutorial's lessons (js/tutor-lesson.js):
   Before/After memory of a task's line, run by the stack window's C
   interpreter (js/cvm-*.js) on the reference solution, and the Teach me menu.
     node tools/test-tutor-lesson.js
   Runs the real interpreter, engine, tutor and Tasks tab; the page is stubbed. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const said = [];
let settings = { theme: 'system', style: 1, avatar: true, speed: 26, intro: true, runChecks: true, scan: false,
  autoCheck: false, voice: false, voiceName: '', voiceRate: 1, predict: false, toured: false };

function fakeEl(tag) {
  const e = {
    tagName: tag || 'div', _h: '', style: {}, dataset: {}, children: [], parentElement: null, removed: false, className: '',
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, contains(c) { return this._s.has(c); }, toggle() {} },
    set innerHTML(v) { this._h = String(v); }, get innerHTML() { return this._h; },
    get textContent() { return this._h.replace(/<[^>]*>/g, ''); }, set textContent(v) { this._h = String(v); },
    querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, setAttribute() {}, getAttribute: () => null,
    hasAttribute: () => false, getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }),
    remove() { this.removed = true; if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(c => c !== this); },
    appendChild(c) { c.parentElement = this; this.children.push(c); return c; }, append() {}
  };
  return e;
}
const editorBox = fakeEl();
const textarea = Object.assign(fakeEl('textarea'), { id: 'editor-textarea', value: '' });
editorBox.appendChild(textarea);
const listeners = {};

const sb = {
  console, setTimeout, clearTimeout, setInterval: () => 1, clearInterval: () => {}, Promise, TextEncoder, TextDecoder,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  document: {
    getElementById: (id) => (sb._dom && id === 'editor-textarea') ? textarea : null,
    querySelector: () => null, querySelectorAll: () => [], createElement: (t) => fakeEl(t), body: fakeEl(),
    addEventListener: (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); }
  },
  escapeHTML: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  state: {},
  tdSay: (o) => { said.push(o); },
  tdClose: () => {},
  tdSettings: () => settings,
  savePracticeFileCode: () => {},
  _dom: false,
  window: {}
};
sb.window = sb;
vm.createContext(sb);
['js/cvm-parse.js', 'js/cvm-run.js', 'js/cvm-view.js', 'js/guided-tasks-engine.js', 'js/guided-tasks.js',
 'js/stack-window.js', 'js/tutor-lesson.js'].forEach(f => {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), sb, { filename: f });
});
const run = (s) => vm.runInContext(s, sb);
sb.tdSay = (o) => { said.push(o); };          // guided-tasks.js may not replace it, but keep ours
const last = () => said[said.length - 1] || {};

let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' | ')); }
}
function eq(a, b, what) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error((what || 'value') + ': expected ' + y + ', got ' + x);
}
const has = (s, w, what) => { if (String(s).indexOf(w) === -1) throw new Error((what || 'text') + ' has no "' + w + '": ' + String(s).slice(0, 300)); };
const plain = (h) => String(h).replace(/<[^>]*>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');

/* A small program a learner could write, and its tasks. */
const PROG = [
  '#include <stdio.h>',
  '#include <stdlib.h>',
  'typedef struct node { int data; struct node *next; } node;',
  'int main(void) {',
  '    node *head = NULL;',
  '    node *temp;',
  '    int count = 0;',
  '    temp = malloc(sizeof(node));',
  '    temp->data = 5;',
  '    temp->next = head;',
  '    head = temp;',
  '    count = count + 1;',
  '    printf("count: %d\\n", count);',
  '    for (int i = 0; i < 3; i++) {',
  '        count = count + i;',
  '    }',
  '    return 0;',
  '}', ''].join('\n');
const TASKS = [
  ['t1', 'Get room', 'temp = malloc(sizeof(node));'],
  ['t2', 'Fill it', 'temp->data = 5;'],
  ['t3', 'Link it', 'temp->next = head;'],
  ['t4', 'Move head', 'head = temp;'],
  ['t5', 'Count it', 'count = count + 1;'],
  ['t6', 'Say it', 'printf("count: %d\\n", count);'],
  ['t7', 'Add them up', 'count = count + i;']
].map(([id, title, text]) => ({ id, title, instruction: 'Write it.', file: 'main.c', scope: 'main', checks: [{ kind: 'has', text }],
  pass: 'Good.', hints: [null, null, null] }));
TASKS[1].checks.push({ kind: 'mistake', text: 'temp.data', say: 'temp is a pointer: use the arrow.' });
const FILES = [{ name: 'main.c', code: PROG }];

function setupLevel(code) {
  sb.state.activeChallenge = { id: 'c1', title: 'Level' };
  sb.state.activeVariant = { id: 'v1', taskSettings: {}, tasks: JSON.parse(JSON.stringify(TASKS)),
    files: [{ name: 'main', ext: '.c', code: code == null ? PROG : code, starterCode: '' }], tests: [{ stdin: '' }] };
  sb.state.userFiles = [{ name: 'main', ext: '.c', userCode: '' }];
  sb.state.activeFileIndex = 0;
  run('gtReset()');
  if (typeof sb.tlForget === 'function') run('tlForget()');
  said.length = 0;
}
const ba = (i) => { sb._i = i; sb._T = TASKS; sb._F = FILES; return run('tlBeforeAfter(_T[_i], _T, _F, "")'); };

test('lineInfo finds the task in the reference', () => {
  sb._T = TASKS; sb._F = FILES;
  const info = run('tlLineInfo(_T[0], _T, _F)');
  eq([info.fileIndex, info.line, info.text], [0, 8, 'temp = malloc(sizeof(node));']);
  eq(PROG.slice(info.start, info.end), 'temp = malloc(sizeof(node));', 'match offsets');
});

test('Before/After: malloc makes a new heap block and temp points at it', () => {
  const r = ba(0);
  if (!r) throw new Error('no lesson');
  eq(r.before.view.heap.length, 0, 'heap before');
  eq(r.after.view.heap.length, 1, 'heap after');
  if (!/temp.*points at a new block on the heap/.test(plain(r.changes[0]))) throw new Error('changes: ' + r.changes.join(' / '));
});

test('a member write is named through its pointer', () => {
  has(plain(ba(1).changes.join(' ')), 'temp->data is now 5');
});

test('a pointer copy says what it points at', () => {
  has(plain(ba(3).changes.join(' ')), 'head now points at the same node as temp');
  has(plain(ba(2).changes.join(' ')), 'temp->next is now NULL');
});

test('a scalar change reads "is now"', () => {
  eq(plain(ba(4).changes[0]), 'count is now 1.');
});

test('a print says what it prints', () => {
  has(plain(ba(5).changes.join(' ')), 'It prints count: 1');
});

test('a loop line uses the last pass', () => {
  const r = ba(6);
  eq(plain(r.changes[0]), 'count is now 4.');
});

test('an unreadable program gives null, and Show me is left out', () => {
  setupLevel('int main(void) { int x = ; }');
  eq(run('tlBeforeAfter(state.activeVariant.tasks[0], state.activeVariant.tasks, tlRefFiles(), "")'), null, 'lesson');
  const labels = run('tlLessonChoices(state.activeVariant.tasks[0])').map(c => c.label);
  if (labels.indexOf('Show me what it does') !== -1) throw new Error('Show me offered: ' + labels);
  eq(labels[labels.length - 1], 'Back', 'last');
});

test('a line only another test reaches gets its lesson from that input', () => {
  const code = ['#include <stdio.h>', 'int main(void) {', '    int n;', '    scanf("%d", &n);', '    if (n > 0) {',
    '        printf("pos\\n");', '    } else {', '        n = 0 - n;', '    }', '    return 0;', '}', ''].join('\n');
  setupLevel(code);
  const t = { id: 'e1', title: 'Flip it', instruction: 'x', file: 'main.c', scope: 'main', checks: [{ kind: 'has', text: 'n = 0 - n;' }], hints: [] };
  sb.state.activeVariant.tasks = [t];
  sb.state.activeVariant.tests = [{ stdin: '5\n' }, { stdin: '-3\n' }];
  run('tlForget()');
  const r = run('tlLessonFor(state.activeVariant.tasks[0])');
  if (!r) throw new Error('no lesson: Test 2 reaches the line');
  eq(r.stdin, '-3\n', 'input used');
  eq(plain(r.changes[0]), 'n is now 3.', 'change');
});

test('a line that decides says so, with one picture', () => {
  sb._T = [{ id: 'c1', title: 'Loop', file: 'main.c', scope: 'main', checks: [{ kind: 'has', text: 'for (int i = 0; i < 3; i++) {' }] }];
  sb._F = FILES;
  const r = run('tlBeforeAfter(_T[0], _T, _F, "")');
  eq(!!(r && r.control), true, 'control');
  has(r.changes[0], 'sets up a loop');
});

test('free: the block goes back first, then the dangling pointer', () => {
  const code = ['#include <stdlib.h>', 'typedef struct node { int data; struct node *next; } node;', 'int main(void) {',
    '    node *p = malloc(sizeof(node));', '    node *q;', '    p->data = 1;', '    q = p;', '    p = NULL;', '    free(q);', '    return 0;', '}', ''].join('\n');
  const F = [{ name: 'main.c', code }];
  const T = [{ id: 'b1', title: 'Hand over', file: 'main.c', scope: 'main', checks: [{ kind: 'has', text: 'q = p;' }, { kind: 'has', text: 'p = NULL;' }] },
             { id: 'f1', title: 'Give it back', file: 'main.c', scope: 'main', checks: [{ kind: 'has', text: 'free(q);' }] }];
  sb._T = T; sb._F = F;
  const blk = run('tlBeforeAfter(_T[0], _T, _F, "")').changes.map(plain).join(' ');
  has(blk, 'q now points at', 'a task of two lines: the first line');
  has(blk, 'p is now NULL', 'and the second');
  const fr = run('tlBeforeAfter(_T[1], _T, _F, "")').changes.map(plain);
  if (!/goes back \(freed\)/.test(fr[0])) throw new Error('first: ' + fr.join(' / '));
  has(fr.join(' '), 'q still holds the address of the freed block');
});

test('skViewHtml with a prefix has no sk-arrows id', () => {
  const v = ba(0).after.view;
  sb._v = v;
  const h = run("skViewHtml(_v, 'tlb')");
  has(h, 'id="tlb-arrows"');
  if (h.indexOf('id="sk-arrows"') !== -1) throw new Error('two drawings would share an id');
  has(run('skViewHtml(_v)'), 'id="sk-arrows"', 'the stack window keeps its own id');
});

test('Teach me appears on a task line and opens the menu', () => {
  setupLevel();
  run("gtSayTask('t1')");
  const teach = (last().choices || []).find(c => c.label === 'Teach me');
  if (!teach) throw new Error('no Teach me: ' + (last().choices || []).map(c => c.label));
  teach.run();
  const labels = (last().choices || []).map(c => c.label);
  if (labels.indexOf('Show me what it does') === -1) throw new Error('menu: ' + labels);
  eq(labels[labels.length - 1], 'Back', 'last');
  // A miss offers it too.
  said.length = 0;
  run("_gtMissChoices(state.activeVariant.tasks[0])").find(c => c.label === 'Teach me') || (() => { throw new Error('no Teach me on a miss'); })();
});

test('the Tasks tab offers Teach me on the current task', () => {
  setupLevel();
  has(run('gtTabHtml()'), "tlTeachId('t1')", 'Tasks tab');
});

test('the card has Before and After panes and the line; Esc closes it', () => {
  setupLevel();
  sb._dom = true;
  try {
    run("tlShowMe(state.activeVariant.tasks[0])");
    const card = editorBox.children.find(c => /tl-card/.test(c.className));
    if (!card) throw new Error('no card in the editor box');
    ['Before', 'After', 'tl-pane', 'temp = malloc(sizeof(node));'].forEach(w => has(card.innerHTML, w, 'card'));
    has(plain(last().html), 'points at a new block on the heap', 'the tutor says it');
    (listeners.keydown || []).forEach(f => f({ key: 'Escape' }));
    if (!card.removed) throw new Error('Esc left the card up');
  } finally { sb._dom = false; }
});

/* ── Predict first ── */

const predict = (i) => { const r = ba(i); sb._r = r; sb._seed = TASKS[i].id; return { r, p: run('tlPredictChoices(_r.changes, _r.before.view, _r.after.view, _seed, _r.info.text)') }; };

test('predict: three choices, one true, a stable order for a seed', () => {
  const { r, p } = predict(0);
  eq(p.choices.length, 3, 'choices');
  eq(p.choices[p.right], plain(r.changes[0]), 'the true one');
  eq(predict(0).p, p, 'same seed, same order');
});

test('predict: no decoy is true, and the three differ', () => {
  [0, 1, 2, 3, 4, 5, 6].forEach(i => {
    const { r, p } = predict(i);
    if (!p) throw new Error('task ' + (i + 1) + ': no question');
    const truths = r.changes.map(plain);
    p.choices.forEach((c, j) => { if (j !== p.right && truths.indexOf(c) !== -1) throw new Error('task ' + (i + 1) + ': a decoy is true: ' + c); });
    if (new Set(p.choices).size !== 3) throw new Error('task ' + (i + 1) + ': repeats: ' + p.choices.join(' | '));
  });
});

test('predict: "Nothing changes" is a decoy only when memory changed', () => {
  const { p } = predict(5);                 // printf: memory really does not change
  if (p.choices.some(c => /Nothing in memory changes/.test(c))) throw new Error('offered a true "nothing" as wrong: ' + p.choices.join(' | '));
  // Where memory does change, "nothing changes" is one of the wrong answers somewhere.
  if (![0, 1, 2, 3, 4].some(i => predict(i).p.choices.some(c => /Nothing in memory changes/.test(c)))) throw new Error('never offered');
});

test('predict: a print offers its format string as the classic wrong answer', () => {
  const { p } = predict(5);
  if (!p.choices.some(c => c.indexOf('count: %d') !== -1)) throw new Error('choices: ' + p.choices.join(' | '));
});

test('predict on: Show me asks first; the right pick reveals After with "Right."', () => {
  setupLevel();
  settings = Object.assign({}, settings, { predict: true });
  sb._dom = true;
  try {
    run("tlShowMe(state.activeVariant.tasks[0])");
    const card = editorBox.children.find(c => /tl-card/.test(c.className));
    has(card.innerHTML, 'tl-guess', 'After is hidden');
    const ch = last().choices || [];
    eq(ch.length, 3, 'three answers');
    const right = ch.find(c => /points at a new block/.test(c.label));
    right.run();
    const card2 = editorBox.children.find(c => /tl-card/.test(c.className));
    if (/tl-guess/.test(card2.innerHTML)) throw new Error('After still hidden');
    has(plain(last().html), 'Right.', 'verdict');
    run("tlShowMe(state.activeVariant.tasks[0])");
    last().choices.find(c => !/points at a new block/.test(c.label)).run();
    has(plain(last().html), 'Not quite.', 'a wrong pick');
    eq(run('gtDraftFields().misses'), {}, 'a wrong guess is never a miss');
  } finally { sb._dom = false; settings = Object.assign({}, settings, { predict: false }); run('tlClose()'); }
});

test('predict off: Show me goes straight to After', () => {
  setupLevel();
  sb._dom = true;
  try {
    run("tlShowMe(state.activeVariant.tasks[0])");
    const card = editorBox.children.find(c => /tl-card/.test(c.className));
    if (/tl-guess/.test(card.innerHTML)) throw new Error('asked anyway');
  } finally { sb._dom = false; run('tlClose()'); }
});

/* ── What if I get it wrong? ── */

const wrong = (r, m) => { sb._a = r; sb._b = m; return run('tlWrongLine(_a, _b)'); };
// What is left open (or closed against the wrong kind) after reading the brackets in order.
const brackets = (s) => {
  sb._a = s;
  const st = [];
  run('gtTokenize(_a)').forEach(t => {
    if (t.v === '(' || t.v === '[' || t.v === '{') st.push(t.v);
    else if (t.v === ')' || t.v === ']' || t.v === '}') {
      const want = { ')': '(', ']': '[', '}': '{' }[t.v];
      if (st[st.length - 1] === want) st.pop(); else st.push('X' + t.v);
    }
  });
  return st.join('');
};

test('the wrong line puts the slip where it fits: (*p).data becomes *p.data', () => {
  eq(wrong('printf("before: %d\\n", (*p).data);', '*p.data'), 'printf("before: %d\\n", *p.data);');
  eq(wrong('temp->data = 5;', 'temp.data'), 'temp.data = 5;', 'a member through a pointer');
  eq(wrong('temp = malloc(sizeof(node));', 'sizeof(temp)'), 'temp = malloc(sizeof(temp));', 'inside a call');
  eq(wrong('*head = temp;', '; head = temp;'), 'head = temp;', 'the anchor ; is dropped');
  eq(wrong('for(trav = head; *trav != NULL && (*trav)->data <= data;', '(trav != NULL'),
    'for(trav = head; trav != NULL && (*trav)->data <= data;', 'the anchor ( is dropped');
});

test('a slip ending in ; takes its piece with the ;, and a swap takes the whole piece', () => {
  eq(wrong('for(trav = &pl->songs; *trav != NULL;){', '(trav = pl->songs;'), 'for(trav = pl->songs; *trav != NULL;){', 'no ;;');
  eq(wrong('for(trav = h; *trav != NULL && x != 0; trav = &(*trav)->next){}', '(trav = *h;'),
    'for(trav = *h; *trav != NULL && x != 0; trav = &(*trav)->next){}', 'the first part only');
  eq(wrong('for(trav = head; trav != NULL && trav->data != data;', 'trav->data != data && trav != NULL'),
    'for(trav = head; trav->data != data && trav != NULL;', 'the two tests swapped');
  eq(wrong('for(trav = head; *trav != NULL;){', '*trav != NULL; trav = &(*trav)->next)'),
    'for(trav = head; *trav != NULL; trav = &(*trav)->next){', 'a step added, the start kept');
});

test('a slip never swallows the for, if or while of its line', () => {
  eq(wrong('for(trav = head; *trav != NULL;){', 'free(temp); *trav = temp->next;'), null);
  eq(wrong('while(trav != NULL){', 'if(trav != NULL){'), 'if(trav != NULL){', 'unless it has its own');
});

test('a statement slip never goes inside brackets, and a cut-off slip is not a line', () => {
  eq(wrong('if((*trav)->data == data){', 'free(*trav);'), null, 'a statement in a condition');
  eq(wrong('for(trav = r; *trav != NULL && x <= 0; trav = &(*trav)->next){}', '*trav = temp; temp->next = *trav;'), null, 'two statements in a for');
  eq(wrong('printf("Purged: %s\\n", temp->data.name);', 'free(temp); printf('), null, 'a statement cut short');
  eq(wrong('for(trav = wl; *trav != NULL && strcmp(a, b) != 0; trav = &(*trav)->next){}', '!= 0 && *trav != NULL'), null, 'a slip that starts mid-expression');
  eq(wrong('*head = temp->next;', 'free(temp); *head = temp->next;'), 'free(temp); *head = temp->next;', 'a statement before a statement is fine');
  eq(wrong('}\n    pl->songCount--;', '} pl->songCount--;'), null, 'a slip about where a line goes, not what it says');
  eq(wrong('free(temp);', 'free(temp); printf('), null, 'a slip cut off in the middle of a call');
});

test('a wrong line that prints the same says whether memory differs', () => {
  sb._r = { kind: 'runs', same: true, wrongChanges: ['<code>n</code> is now 1.'], rightChanges: ['<code>n</code> is now 1.'] };
  const same = plain(run('_tlWhatIfResult(_r)'));
  if (/memory is not the same/.test(same)) throw new Error('same memory called different: ' + same);
  has(same, 'doesn\'t show');
  sb._r.wrongChanges = ['<code>n</code> is now 2.'];
  has(plain(run('_tlWhatIfResult(_r)')), 'memory is not the same');
});

test('a replacement that unbalances brackets is never used', () => {
  eq(wrong('x = (a + b) * c;', 'a + b) * c'), null, 'a slip with a stray bracket');
  const p = path.join(ROOT, 'js/coding-starter-progressive-files.js');
  vm.runInContext(fs.readFileSync(p, 'utf8'), sb, { filename: 'progressive' });
  let all = 0, made = 0;
  Object.values(run('CSPG_LEVELS')).forEach(lv => (lv.variants || [lv]).forEach(v => (v.tasks || []).forEach(t => {
    const right = ((t.checks || []).find(c => c.kind === 'has') || {}).text;
    if (!right) return;
    (t.checks || []).filter(c => c.kind === 'mistake').forEach(m => {
      all++;
      const w = wrong(right, m.text);
      if (w == null) return;
      made++;
      if (brackets(w) !== brackets(right)) throw new Error('brackets changed: ' + right + '  ->  ' + w + '  (slip ' + m.text + ')');
      if (w === right) throw new Error('the "wrong" line is the right one: ' + right);
    });
  })));
  if (all < 100) throw new Error('only ' + all + ' mistakes in the pack');
  if (made < all / 2) throw new Error('a wrong line for only ' + made + ' of ' + all);
});

test('a run of the wrong version gives an error or memory', () => {
  setupLevel();
  sb._dom = true;
  const card = () => editorBox.children.find(c => /tl-card/.test(c.className));
  try {
    run('tlWhatIf(state.activeVariant.tasks[1], 0)');
    has(card().innerHTML, 'temp.data = 5;', 'the wrong line');
    has(card().innerHTML, 'is-wrong', 'marked wrong');
    has(card().innerHTML, 'temp-&gt;data = 5;', 'the right line');
    has(plain(last().html), 'temp is a pointer: use the arrow.', 'the author says why');
    has(plain(last().html), 'Where it stopped:', 'the run');

    const t4 = sb.state.activeVariant.tasks[3];
    t4.checks.push({ kind: 'mistake', text: '; temp = head;', say: 'That copies the wrong way.' });
    run('tlWhatIf(state.activeVariant.tasks[3], 0)');
    has(card().innerHTML, 'After the wrong line', 'a picture of it');
    has(plain(last().html) + ' ' + plain(card().innerHTML), 'temp is now NULL', 'what it did');

    const t5 = sb.state.activeVariant.tasks[4];
    t5.checks.push({ kind: 'mistake', text: 'count = count 1;', say: 'The plus is missing.' });
    run('tlWhatIf(state.activeVariant.tasks[4], 0)');
    has(plain(last().html), "It doesn't build:", 'a line that cannot be read');
  } finally { sb._dom = false; run('tlClose()'); }
});

test('a task of several lines: the slip lands on the line it is about', () => {
  setupLevel();
  const t = { id: 'b2', title: 'Link and move', instruction: 'x', file: 'main.c', scope: 'main', hints: [],
    checks: [{ kind: 'has', text: 'temp->next = head;' }, { kind: 'has', text: 'head = temp;' },
      { kind: 'mistake', text: 'head = &temp;', say: 'head holds a node\'s address.' },
      { kind: 'mistake', text: 'head = temp; temp->next = head;', say: 'Link first, then move head.' }] };
  sb.state.activeVariant.tasks = [sb.state.activeVariant.tasks[0], sb.state.activeVariant.tasks[1], t];
  run('tlForget()');
  const a = run('tlWhatIfRun(state.activeVariant.tasks[2], 0)');
  eq([a.right, a.wrong], ['head = temp;', 'head = &temp;'], 'the second line');
  const b = run('tlWhatIfRun(state.activeVariant.tasks[2], 1)');
  eq([b.right, b.wrong], ['temp->next = head;\nhead = temp;', 'head = temp; temp->next = head;'], 'both lines, swapped');
});

test('What if never blames the slip when the interpreter cannot read the program', () => {
  setupLevel(PROG.replace('    return 0;', '    int y = ;\n    return 0;'));
  const r = run('tlWhatIfRun(state.activeVariant.tasks[1], 0)');
  if (r.kind === 'build') throw new Error('blamed the slip: ' + r.message);
  eq(r.wrong, 'temp.data = 5;', 'the wrong line is still shown');
  sb._r = r;
  has(plain(run('_tlWhatIfResult(_r)')), 'can\'t run');
});

test('the What if menu lists each mistake', () => {
  setupLevel();
  const t = sb.state.activeVariant.tasks[3];
  t.checks.push({ kind: 'mistake', text: '; temp = head;', say: 'That copies the wrong way.' },
    { kind: 'mistake', text: 'head = &temp;', say: 'head holds a node\'s address, not temp\'s own.' });
  const teach = run('tlLessonChoices(state.activeVariant.tasks[3])').map(c => c.label);
  if (teach.indexOf('What if I get it wrong?') === -1) throw new Error('Teach me: ' + teach);
  run('tlWhatIfMenu(state.activeVariant.tasks[3])');
  eq((last().choices || []).map(c => c.label), ['temp = head;', 'head = &temp;', 'Back']);
  sb._dom = true;
  try {
    last().choices[1].run();
    has(plain(last().html), 'head holds a node', 'the picked one');
  } finally { sb._dom = false; run('tlClose()'); }
});

/* ── Replay ── */

function clearedLevel(code) {
  setupLevel();
  sb.state.userFiles[0].userCode = code == null ? PROG : code;
  sb.state.activeVariant.tasks.forEach((t, k) => { t.pass = 'Pass line ' + (k + 1) + '.'; });
  run("gtRestore({ done: state.activeVariant.tasks.map(t => t.id) })");
}
const card = () => editorBox.children.find(c => /tl-card/.test(c.className));
const labels = () => (last().choices || []).map(c => c.label);
const pick = (label) => { const c = (last().choices || []).find(x => x.label === label); if (!c) throw new Error('no ' + label + ': ' + labels()); c.run(); };

test('LEVEL CLEARED has Replay', () => {
  clearedLevel();
  run('gtAfterChecks({ allPass: true })');
  has(plain(last().html), 'LEVEL CLEARED');
  if (labels().indexOf('Replay') === -1) throw new Error('choices: ' + labels());
});

test('a step shows that task\'s pass line, and Next/Back move', () => {
  clearedLevel();
  sb._dom = true;
  try {
    run('gtAfterChecks({ allPass: true })');
    pick('Replay');
    has(plain(last().html), 'Task 1', 'first step');
    has(plain(last().html), 'Pass line 1.', 'its pass line');
    ['Before', 'After', 'temp = malloc(sizeof(node));'].forEach(w => has(card().innerHTML, w, 'card'));
    if (labels().indexOf('Back') !== -1) throw new Error('Back on the first step: ' + labels());
    pick('Next');
    has(plain(last().html), 'Pass line 2.', 'Next');
    has(card().innerHTML, 'temp-&gt;data = 5;', 'the second task\'s line');
    pick('Back');
    has(plain(last().html), 'Pass line 1.', 'Back');
  } finally { sb._dom = false; run('tlClose()'); }
});

test('the last step\'s Next is Done', () => {
  clearedLevel();
  sb._dom = true;
  try {
    run('tlReplay(6)');
    has(plain(last().html), 'Pass line 7.');
    if (labels().indexOf('Next') !== -1) throw new Error('Next on the last step: ' + labels());
    const c = card();
    pick('Done');
    if (!c.removed) throw new Error('Done left the card up');
  } finally { sb._dom = false; run('tlClose()'); }
});

test('Replay runs the learner\'s own code, and a step it cannot follow shows the line alone', () => {
  clearedLevel(PROG.replace('int count = 0;', 'int count = 10;'));   // a line no task checks
  sb._dom = true;
  try {
    run('tlReplay(4)');
    has(plain(card().innerHTML), 'count is now 11', 'their value, not the reference\'s');
    clearedLevel(PROG.replace('    return 0;', '    int y = ;\n    return 0;'));
    run('tlReplay(0)');
    has(card().innerHTML, 'temp = malloc(sizeof(node));', 'the line');
    if (/tl-pane/.test(card().innerHTML)) throw new Error('memory drawn for code the interpreter cannot read');
    has(plain(last().html), 'Pass line 1.', 'still the pass line');
  } finally { sb._dom = false; run('tlClose()'); }
});

console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
process.exit(failed ? 1 : 0);
