/* test-tutor-ghost.js -- Watch me (js/tutor-ghost.js): the right line typed as
   a ghost over the code, a piece at a time, each piece with a note.
     node tools/test-tutor-ghost.js
   Timers are faked so the typing can be stepped. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const said = [];
const settings = { theme: 'system', style: 1, avatar: true, speed: 26, intro: true, runChecks: true, scan: false,
  autoCheck: false, voice: false, voiceName: '', voiceRate: 1, predict: false, toured: false };

function fakeEl(tag) {
  return {
    tagName: tag || 'div', _h: '', style: { setProperty(k, v) { this[k] = v; } }, dataset: {}, children: [], parentElement: null, removed: false, className: '',
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, contains(c) { return this._s.has(c); }, toggle() {} },
    set innerHTML(v) { this._h = String(v); }, get innerHTML() { return this._h; },
    get textContent() { return this._h.replace(/<[^>]*>/g, ''); }, set textContent(v) { this._h = String(v); },
    querySelector(sel) { return this.children.find(c => sel === '.' + c.className) || null; }, querySelectorAll: () => [],
    addEventListener() {}, setAttribute() {}, getAttribute: () => null, hasAttribute: () => false,
    getBoundingClientRect: () => ({ top: 0, bottom: 20, left: 0, right: 100, width: 100, height: 20 }),
    remove() { this.removed = true; if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(c => c !== this); },
    appendChild(c) { c.parentElement = this; this.children.push(c); return c; }, append() {}
  };
}
const pre = fakeEl('pre');
fakeEl('div').appendChild(pre);   // the code box around it, which has the editor's background
const textarea = Object.assign(fakeEl('textarea'), { id: 'editor-textarea', value: '', scrollTop: 0, clientHeight: 300 });
const listeners = {};
let timers = [];

const sb = {
  console, Promise, TextEncoder, TextDecoder,
  setTimeout: (f, ms) => { const t = { f, ms, live: true }; timers.push(t); return t; },
  clearTimeout: (t) => { if (t) t.live = false; },
  setInterval: () => 1, clearInterval: () => {},
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  document: {
    getElementById: (id) => id === 'editor-textarea' ? textarea : id === 'editor-pre' ? pre : null,
    querySelector: () => null, querySelectorAll: () => [], createElement: (t) => fakeEl(t), body: fakeEl(),
    addEventListener: (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); }
  },
  // The code box is the pre's parent: it has the editor's background; the pre itself is see-through.
  getComputedStyle: (el) => ({ lineHeight: '21px', paddingTop: '8px', paddingLeft: '12px',
    backgroundColor: el && el.tagName === 'pre' ? 'rgba(0, 0, 0, 0)' : 'rgb(13, 17, 23)' }),
  escapeHTML: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  state: {},
  tdSay: (o) => { said.push(o); },
  tdClose: () => {},
  tdSettings: () => settings,
  savePracticeFileCode: () => {},
  window: {}
};
sb.window = sb;
vm.createContext(sb);
['js/cvm-parse.js', 'js/cvm-run.js', 'js/cvm-view.js', 'js/guided-tasks-engine.js', 'js/guided-tasks.js',
 'js/stack-window.js', 'js/tutor-lesson.js', 'js/tutor-ghost.js'].forEach(f => {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), sb, { filename: f });
});
const run = (s) => vm.runInContext(s, sb);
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
const note = (pieces, t) => { const p = pieces.find(x => x.t === t); if (!p) throw new Error('no piece ' + t + ': ' + pieces.map(x => x.t).join(' ')); return p.note; };
const step = (n) => { for (let i = 0; i < n; i++) { const t = timers.find(x => x.live); if (!t) return false; t.live = false; t.f(); } return true; };

const REF = ['#include <stdlib.h>', 'typedef struct node { int data; struct node *next; } node;', 'int main(void) {',
  '    node *temp;', '    temp = malloc(sizeof(node));', '    temp->data = 5;', '    return 0;', '}', ''].join('\n');
const STUDENT = ['#include <stdlib.h>', 'typedef struct node { int data; struct node *next; } node;', 'int main(void) {',
  '    node *temp;', '    ', '    return 0;', '}', ''].join('\n');
function setup() {
  sb.state.activeChallenge = { id: 'c1', title: 'Level' };
  sb.state.activeVariant = { id: 'v1', taskSettings: {}, tests: [{ stdin: '' }],
    files: [{ name: 'main', ext: '.c', code: REF, starterCode: STUDENT }],
    tasks: [{ id: 't1', title: 'Get room', instruction: 'x', file: 'main.c', scope: 'main', checks: [{ kind: 'has', text: 'temp = malloc(sizeof(node));' }], hints: [] }] };
  sb.state.userFiles = [{ name: 'main', ext: '.c', userCode: STUDENT }];
  sb.state.activeFileIndex = 0;
  run('gtReset()');
  if (typeof sb.tlForget === 'function') run('tlForget()');
  said.length = 0; timers = []; pre.children = [];
}

test('pieces of a malloc line have malloc and sizeof notes', () => {
  const p = run("tgPieces('temp = malloc(sizeof(node));')");
  eq(p.map(x => x.t).join(''), 'temp=malloc(sizeof(node));', 'the pieces spell the line');
  has(note(p, 'malloc'), 'heap');
  has(note(p, 'sizeof'), 'bytes');
  has(note(p, '='), 'stores');
  has(note(p, ';'), 'ends');
});

test('an unknown name gets "a name from your code"; a string and the arrow get theirs', () => {
  const p = run("tgPieces('printf(\"%d\\\\n\", temp->data);')");
  eq(note(p, 'temp'), 'a name from your code');
  has(note(p, '->'), 'pointer');
  has(note(p, '"%d\\n"'), '%');
  has(note(p, 'printf'), 'prints');
});

test('a star after a type makes a pointer; before a name it follows one', () => {
  has(note(run("tgPieces('node *p;')"), '*'), 'pointer variable');
  has(note(run("tgPieces('x = *p;')"), '*'), 'follows the pointer');
  has(note(run("tgPieces('x = a * b;')"), '*'), 'multiplies');
});

test('the text keeps its spaces when typed out', () => {
  const p = run("tgPieces('if (temp != NULL) {')");
  eq(p.map(x => x.pre + x.t).join(''), 'if (temp != NULL) {', 'joined with their spaces');
});

test('Watch me types the reference line as a ghost and never changes the code', () => {
  setup();
  run("tgWatch(state.activeVariant.tasks[0])");
  const ghost = pre.children.find(c => /tg-ghost/.test(c.className));
  if (!ghost) throw new Error('no ghost in the editor');
  step(40);
  has(ghost.innerHTML, 'malloc', 'typed');
  eq(sb.state.userFiles[0].userCode, STUDENT, 'the file');
  eq(textarea.value, '', 'the editor');
  has(String(last().html), 'Your turn', 'the tutor at the end');
});

test('typing in the editor stops it', () => {
  setup();
  run("tgWatch(state.activeVariant.tasks[0])");
  const ghost = pre.children.find(c => /tg-ghost/.test(c.className));
  (listeners.input || []).forEach(f => f({ target: { id: 'editor-textarea' } }));
  if (!ghost.removed) throw new Error('the ghost stayed up');
  eq(timers.filter(t => t.live).length, 0, 'typing timers left running');
});

test('Esc stops it', () => {
  setup();
  run("tgWatch(state.activeVariant.tasks[0])");
  const ghost = pre.children.find(c => /tg-ghost/.test(c.className));
  (listeners.keydown || []).forEach(f => f({ key: 'Escape' }));
  if (!ghost.removed) throw new Error('the ghost stayed up');
});

/* The step's own comment sits between the step before and the slot to write in.
   The engine points at the row right after the step before: the comment. */
const STEP2_REF = ['#include <stdlib.h>', 'typedef struct node { int data; struct node *next; } node;', 'int main(void) {',
  '    node *temp;', '    /*Step 2: ask the heap for one node.', '      Its address goes in temp.*/',
  '    temp = malloc(sizeof(node));', '    return 0;', '}', ''].join('\n');
const STEP2_STUDENT = ['#include <stdlib.h>', 'typedef struct node { int data; struct node *next; } node;', 'int main(void) {',
  '    node *temp;', '    /*Step 2: ask the heap for one node.', '      Its address goes in temp.*/',
  '    ', '    return 0;', '}', ''].join('\n');
function setupStep2() {
  setup();
  sb.state.activeVariant.files[0].code = STEP2_REF;
  sb.state.activeVariant.files[0].starterCode = STEP2_STUDENT;
  sb.state.activeVariant.tasks = [
    { id: 't1', title: 'Declare temp', instruction: 'x', file: 'main.c', scope: 'main', checks: [{ kind: 'has', text: 'node *temp;' }], hints: [] },
    { id: 't2', title: 'Get room', instruction: 'x', file: 'main.c', scope: 'main', checks: [{ kind: 'has', text: 'temp = malloc(sizeof(node));' }], hints: [] }];
  sb.state.userFiles = [{ name: 'main', ext: '.c', userCode: STEP2_STUDENT }];
  textarea.value = STEP2_STUDENT;
  run('gtReset()');
}

test('a line whose slot comes after the step\'s comment is typed below the comment, not over it', () => {
  setupStep2();
  run('tgWatch(state.activeVariant.tasks[1])');
  const ghost = pre.children.find(c => /tg-ghost/.test(c.className));
  if (!ghost) throw new Error('no ghost in the editor');
  // Row 7 (the empty slot): 8px of padding + 6 rows of 21px. Row 5 would be 92px, on the comment.
  eq(ghost.style.top, '134px', 'top');
  step(60);
  has(String(last().html), 'line 7', 'where the tutor says to write it');
  textarea.value = '';
});

test('the ghost covers the rows under it with the editor\'s own background, so no text shows through', () => {
  setup();
  run("tgWatch(state.activeVariant.tasks[0])");
  const ghost = pre.children.find(c => /tg-ghost/.test(c.className));
  eq(ghost.style['--tg-bg'], 'rgb(13, 17, 23)', 'the background it carries');
  const css = fs.readFileSync(path.join(ROOT, 'css/tutor-lesson.css'), 'utf8');
  const rule = (css.match(/\.tg-code \{[^}]*\}/) || [''])[0];
  has(rule, 'var(--tg-bg', 'the .tg-code rule');
});

test('Teach me offers Watch me', () => {
  setup();
  const labels = run('tlLessonChoices(state.activeVariant.tasks[0])').map(c => c.label);
  if (labels.indexOf('Watch me') === -1) throw new Error('menu: ' + labels);
});

console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
process.exit(failed ? 1 : 0);
