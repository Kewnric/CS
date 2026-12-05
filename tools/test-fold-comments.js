/* test-fold-comments.js -- hiding comments from the gutter (js/fold.js)
     node tools/test-fold-comments.js
   A hidden comment is a fold of its own: its lines leave the editor
   completely (no badge, no blank row) while edFullSource() still returns the
   whole file. Runs the real fold.js against a stub textarea. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const ta = {
  id: 'editor-textarea', value: '', selectionStart: 0, selectionEnd: 0, scrollTop: 0,
  setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; }
};
const sb = {
  console,
  state: {},
  document: { getElementById: (id) => (id === 'editor-textarea' ? ta : null), querySelector: () => null, querySelectorAll: () => [] },
  window: {}
};
sb.window = sb;
vm.createContext(sb);
['js/fold.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), sb, { filename: f }));
const run = (s) => vm.runInContext(s, sb);

let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b, what) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error((what || 'value') + ': expected ' + y + ', got ' + x);
}
/* A fresh file in the editor, nothing folded. */
function load(text) {
  run('edFoldReset()');
  ta.value = text;
  ta.selectionStart = ta.selectionEnd = 0;
  run('edFoldReapply(document.getElementById("editor-textarea"))');
}
/* Type: the editor now shows `view`, with the caret at `caret`. */
function typed(view, caret) {
  ta.value = view;
  ta.selectionStart = ta.selectionEnd = caret;
  run('edFoldOnInput(document.getElementById("editor-textarea"))');
}
const full = () => run('edFullSource()');

test('scan finds whole-line comments, a run of them as one', () => {
  eq(run("edCommentScan('// a\\n// b\\nint x;\\n/* c\\n d */\\nx++; // t\\n')"), [{ start: 1, end: 2 }, { start: 4, end: 5 }]);
  // A block that starts or ends on a line of code is not a line of its own.
  eq(run("edCommentScan('int x; /* a\\n b */\\nint y;\\n/* c\\n d */ int z;\\n')"), []);
  // A blank line inside a block comment is part of it; one between // lines is
  // not. A block straight after a // line (any mix) is the same comment.
  eq(run("edCommentScan('/*\\n\\n*/\\n// a\\n\\n// b')"), [{ start: 1, end: 4 }, { start: 6, end: 6 }]);
});

test('hide and show', () => {
  const text = 'int a;\n// one\n// two\nint b;\n';
  load(text);
  run('edHideComment(2)');
  eq(ta.value, 'int a;\nint b;\n', 'view');
  eq(run('edViewToReal(2)'), 4, 'numbers skip');
  eq(run('edRealToView(4)'), 2, 'and back');
  eq(run('edRealToView(3)'), 0, 'hidden line');
  eq(full(), text, 'full source');
  eq(run('edCommentMarkers().seams'), [{ view: 2, below: false, real: 1, lines: 2 }], 'green arrow on the row below');
  eq(run('edHiddenCommentLines()'), [2, 3], 'hidden lines');
  run('edShowComment(1)');
  eq(ta.value, text, 'shown again');
  eq(run('edFoldsFor().length'), 0, 'no fold left');
});

test('a comment on line 1, and one at the end of the file', () => {
  const top = '// notes\n// more\nint main(){\n  return 0;\n}';
  load(top);
  run('edHideComment(1)');
  eq(ta.value, 'int main(){\n  return 0;\n}', 'top hidden');
  eq(run('edViewToReal(1)'), 3, 'row 1 is line 3');
  eq(full(), top, 'full with the top hidden');
  eq(run('edCommentMarkers().seams'), [{ view: 1, below: false, real: 0, lines: 2 }], 'seam above row 1');
  run('edShowComment(0)');
  eq(ta.value, top, 'top shown');

  const end = 'int x;\n// bye';
  load(end);
  run('edHideComment(2)');
  eq(ta.value, 'int x;', 'end hidden');
  eq(full(), end, 'full with the end hidden');
  eq(run('edCommentMarkers().seams'), [{ view: 1, below: true, real: 1, lines: 1 }], 'seam under the last row');
  run('edShowComment(1)');
  eq(ta.value, end, 'end shown');
});

const FN = 'void f()\n{\n    // Step 1\n    int t;\n    t = 1;\n}\n';

test('a hidden comment inside a block survives folding the block', () => {
  load(FN);
  run('edHideComment(3)');
  eq(ta.value, 'void f()\n{\n    int t;\n    t = 1;\n}\n', 'comment hidden');
  run('edToggleFold(2)');
  eq(ta.value, 'void f()\n{\n', 'block folded');
  eq(full(), FN, 'full while folded');
  run('edToggleFold(2)');
  eq(ta.value, 'void f()\n{\n    int t;\n    t = 1;\n}\n', 'expanded, the comment still hidden');
  eq(full(), FN, 'full after');
});

test('code folds ignore comment folds on their line', () => {
  load(FN);
  run('edHideComment(3)');
  eq(run('edFoldMarkers(document.getElementById("editor-textarea").value)[2]'), 'open', 'the { line can still fold');
  eq(run('edCommentMarkers().open'), {}, 'no visible comment left');
});

test('a hidden comment sharing a row with a fold', () => {
  const text = 'void f()\n{\n  x();\n}\n// after\nint y;';
  load(text);
  run('edToggleFold(2)');
  eq(ta.value, 'void f()\n{\n// after\nint y;', 'folded');
  run('edHideComment(3)');
  eq(ta.value, 'void f()\n{\nint y;', 'comment hidden too');
  eq(full(), text, 'full with both');
  run('edToggleFold(2)');
  eq(ta.value, 'void f()\n{\n  x();\n}\nint y;', 'expanded, the comment still hidden');
  eq(full(), text, 'full after');
});

test('editing around a hidden comment keeps it once, in place', () => {
  const text = 'int a;\n// c\nint b;\nint d;\n';
  load(text);
  run('edHideComment(2)');
  typed('int a;\n\nint b;\nint d;\n', 7);                 // Enter at the end of line 1
  eq(full(), 'int a;\n\n// c\nint b;\nint d;\n', 'after Enter');
  load(text);
  run('edHideComment(2)');
  typed('int a;\nint b;\n', 14);                          // the last line deleted
  eq(full(), 'int a;\n// c\nint b;\n', 'after deleting below');
  load(text);
  run('edHideComment(2)');
  typed('int b;\nint d;\n', 0);                           // the line above it deleted
  eq(full(), '// c\nint b;\nint d;\n', 'after deleting above');
});

test('switching files and back', () => {
  const text = 'int a;\n// c\nint b;\n';
  load(text);
  run('edHideComment(2)');
  ta.value = full();                                      // the editor reloads the whole file
  run('edFoldReapply(document.getElementById("editor-textarea"))');
  eq(ta.value, 'int a;\nint b;\n', 'still hidden');
  ta.value = 'int a;\n// changed\nint b;\n';
  run('edFoldReapply(document.getElementById("editor-textarea"))');
  eq(ta.value, 'int a;\n// changed\nint b;\n', 'a changed comment is shown, not misplaced');
  eq(run('edFoldsFor().length'), 0, 'its fold is gone');
});

test('hide all, show all', () => {
  const text = 'int a;\n// x\nint b;\n/* y\n z */\nint c;\n';
  load(text);
  eq(Object.keys(run('edCommentMarkers().open')), ['2', '4'], 'two arrows');
  run('edHideComment(2, true)');
  eq(ta.value, 'int a;\nint b;\nint c;\n', 'all hidden');
  eq(full(), text, 'full');
  run('edShowComment(1, true)');
  eq(ta.value, text, 'all shown');
});

test('code folds work as they did', () => {
  // `} else {` splits: the brace goes with the if's body, the else stays.
  const text = 'int f(int x)\n{\n    if (x) {\n        x++;\n        x++;\n    } else {\n        x--;\n    }\n    return x;\n}\n';
  load(text);
  run('edToggleFold(3)');
  eq(ta.value, 'int f(int x)\n{\n    if (x) {\n    else {\n        x--;\n    }\n    return x;\n}\n', 'if folded');
  eq(full(), text, 'full with the if folded');
  run('edToggleFold(4)');
  eq(ta.value, 'int f(int x)\n{\n    if (x) {\n    else {\n    return x;\n}\n', 'else folded too');
  eq(full(), text, 'full with both');
  eq(run('edViewToReal(5)'), 9, 'numbers');
  run('edToggleFold(2)');
  eq(ta.value, 'int f(int x)\n{\n', 'the function folded over both');
  eq(full(), text, 'full with the outer fold');
  run('edToggleFold(2)');
  eq(ta.value, text, 'expanding the outer opens everything');
});

test('fold.js takes no name editor.js already has', () => {
  // Every script shares one global scope, and fold.js loads after editor.js:
  // a function of the same name silently replaces editor.js's (Ctrl+/ once).
  const names = (file) => {
    const c = { console, document: { addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
      window: {}, localStorage: { getItem: () => null, setItem() {} }, navigator: { userAgent: '' } };
    c.window = c;
    vm.createContext(c);
    const before = new Set(Object.getOwnPropertyNames(c));
    vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), c, { filename: file });
    return Object.getOwnPropertyNames(c).filter(n => !before.has(n));
  };
  const ed = new Set(names('js/editor.js'));
  eq(names('js/fold.js').filter(n => ed.has(n)), [], 'shared names');
});

/* ── The gutter (js/editor.js) ──────────────────────────────
   Its own context: editor.js with fold.js, a stub gutter and a stub textarea. */
const g = { innerHTML: '', scrollTop: 0, classList: { toggle() {}, contains: () => false }, addEventListener() {} };
const ta2 = Object.assign({}, ta, { value: '', setSelectionRange: ta.setSelectionRange });
const store = {};
const gb = {
  console, state: {},
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  document: {
    getElementById: (id) => (id === 'editor-textarea' ? ta2 : id === 'editor-line-numbers' ? g : null),
    querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {} }),
    body: { dataset: {} }
  },
  getComputedStyle: () => ({}), setTimeout, clearTimeout, requestAnimationFrame: () => 0, navigator: { userAgent: '' }
};
gb.window = gb;
vm.createContext(gb);
['js/fold.js', 'js/editor.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), gb, { filename: f }));
const grun = (s) => vm.runInContext(s, gb);
/* A click target: an element with these classes and data, inside nothing else. */
function target(classes, dataset) {
  const el = { dataset: dataset || {} };
  el.closest = (sel) => (sel.split(',').some(one => one.trim().split('.').filter(Boolean).every(c => classes.indexOf(c) !== -1)) ? el : null);
  return el;
}
const click = (el, shift) => g._markClick({ target: el, shiftKey: !!shift, stopPropagation() {} });

test('the gutter draws comment arrows and green seams', () => {
  grun('edFoldReset()');
  ta2.value = 'int a;\n// c\nint b;\n// d\nint e;';
  grun('updateLineNumbers(document.getElementById("editor-textarea"))');
  if (g.innerHTML.indexOf('data-cmt="2"') < 0 || g.innerHTML.indexOf('data-cmt="4"') < 0) throw new Error('no comment arrows: ' + g.innerHTML);
  click(target(['line-fold', 'cmt'], { cmt: '2' }));
  eq(ta2.value, 'int a;\nint b;\n// d\nint e;', 'clicking the arrow hides it');
  const row2 = g.innerHTML.split('<span class="line-num').find(r => r.indexOf('data-view="2"') >= 0) || '';
  if (row2.indexOf('cmt-seam') < 0 || row2.indexOf('data-cmt-show="1"') < 0) throw new Error('no green seam on row 2: ' + row2);
  if (row2.indexOf('data-line="3"') < 0) throw new Error('row 2 is not line 3: ' + row2);
  click(target(['cmt-seam'], { cmtShow: '1' }));
  eq(ta2.value, 'int a;\n// c\nint b;\n// d\nint e;', 'clicking the seam shows it');
  click(target(['line-fold', 'cmt'], { cmt: '2' }), true);
  eq(ta2.value, 'int a;\nint b;\nint e;', 'Shift hides every comment');
  if ((g.innerHTML.match(/cmt-seam/g) || []).length !== 2) throw new Error('two seams expected');
  click(target(['cmt-seam'], { cmtShow: '1' }), true);
  eq(ta2.value, 'int a;\n// c\nint b;\n// d\nint e;', 'Shift on a seam shows every comment');
});

console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
process.exit(failed ? 1 : 0);
