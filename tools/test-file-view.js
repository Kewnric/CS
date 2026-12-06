/* test-file-view.js -- each file keeps where you were in it (js/editor.js)
     node tools/test-file-view.js
   Reported: on main.c, switch to linkedList.h and back, and main.c opened on
   its last line. Setting the textarea's text moves the caret to its end and
   focusing it scrolled there. edViewRemember / edViewRestore keep each file's
   caret and scroll across a switch. Runs them with the real fold.js against a
   stub textarea that, like the browser's, puts the caret at the end whenever
   its text is set. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');

/* The browser's textarea, as far as this needs it. */
function makeTextarea() {
  let value = '';
  return {
    id: 'editor-textarea', selectionStart: 0, selectionEnd: 0, selectionDirection: 'none',
    scrollTop: 0, scrollLeft: 0, focused: 0, scrolledByFocus: false,
    get value() { return value; },
    set value(v) { value = String(v); this.selectionStart = this.selectionEnd = value.length; },
    setSelectionRange(a, b, dir) {
      this.selectionStart = Math.min(a, value.length);
      this.selectionEnd = Math.min(b, value.length);
      this.selectionDirection = dir || 'none';
      this.scrollTop = 9999;   // the browser scrolls to the caret: a restore must win over it
    },
    focus(opts) { this.focused++; if (!(opts && opts.preventScroll)) this.scrolledByFocus = true; }
  };
}
const ta = makeTextarea();
const pre = { scrollTop: 0, scrollLeft: 0 };
const gutter = { scrollTop: 0 };
const sb = {
  console,
  state: { userFiles: [], activeFileIndex: 0 },
  document: {
    getElementById: (id) => ({ 'editor-textarea': ta, 'editor-pre': pre, 'editor-line-numbers': gutter })[id] || null,
    querySelector: () => null, querySelectorAll: () => []
  },
  getComputedStyle: () => ({ lineHeight: '20px' }),
  window: {}
};
sb.window = sb;
vm.createContext(sb);
// Folds are kept per file, keyed as the editor keys them.
vm.runInContext("function edMarkKey() { return 'file:' + (state.activeFileIndex || 0); }", sb);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/fold.js'), 'utf8'), sb, { filename: 'js/fold.js' });
// Only the block under test: the rest of editor.js wants a whole page.
const editor = fs.readFileSync(path.join(ROOT, 'js/editor.js'), 'utf8');
const from = editor.indexOf('/* ── Where you were in each file');
const to = editor.indexOf('/* The gutter is rebuilt from scratch');
if (from < 0 || to < from) { console.log('FAIL could not find the file-view block in js/editor.js'); process.exit(1); }
vm.runInContext(editor.slice(from, to), sb, { filename: 'js/editor.js (file views)' });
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

const MAIN = ['#include "linkedList.h"', '', 'int sumVia(LinkedList* head);', '', 'int main(void) {', '    LinkedList head;',
  '    readList(&head);', '    return 0;', '}', '', 'int sumVia(LinkedList* head) {', '    LinkedList* trav;', '    int sum;',
  '    sum = 0;', '    return sum;', '}', '', 'void readList(LinkedList* head) {', '    *head = NULL;', '}', ''].join('\n');
const HEADER = '#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\ntypedef struct node* LinkedList;\n#endif\n';

/* The attempt's two files, main.c open and fresh. */
function setup() {
  sb.state.userFiles = [{ name: 'main', ext: '.c', userCode: MAIN }, { name: 'linkedList', ext: '.h', userCode: HEADER }];
  sb.state.activeFileIndex = 0;
  run('edFoldReset("file:0"); edFoldReset("file:1")');
  ta.value = MAIN;
  run('edFoldReapply(document.getElementById("editor-textarea"))');
}
/* What a tab click does (practice.js loadPracticeFile): remember the file
   left, put the other one's text and folds in, restore it. */
function switchTo(fi) {
  const files = sb.state.userFiles;
  files[sb.state.activeFileIndex].userCode = run('edFullSource(document.getElementById("editor-textarea"))');
  run('edViewRemember(document.getElementById("editor-textarea"), state.userFiles[state.activeFileIndex])');
  sb.state.activeFileIndex = fi;
  ta.value = files[fi].userCode;
  run('edFoldReapply(document.getElementById("editor-textarea"))');
  ta.scrolledByFocus = false;
  run('edViewRestore(document.getElementById("editor-textarea"), state.userFiles[state.activeFileIndex])');
}
const lineAtCaret = () => ta.value.slice(0, ta.selectionStart).split('\n').length;

test('the reported case: main.c keeps its caret and scroll across a header', () => {
  setup();
  const at = MAIN.indexOf('    sum = 0;') + 4;
  ta.selectionStart = ta.selectionEnd = at;
  ta.scrollTop = 140;
  ta.scrollLeft = 0;
  switchTo(1);
  switchTo(0);
  eq([ta.selectionStart, ta.selectionEnd], [at, at], 'caret');
  eq(ta.scrollTop, 140, 'scroll');
  eq([pre.scrollTop, gutter.scrollTop], [140, 140], 'code layer and gutter follow');
  eq(ta.scrolledByFocus, false, 'focus did not scroll to the caret');
});

test('a file opened for the first time starts at its top, not its end', () => {
  setup();
  ta.selectionStart = ta.selectionEnd = 50;
  ta.scrollTop = 100;
  switchTo(1);
  eq([ta.selectionStart, ta.scrollTop], [0, 0], 'header at its top');
});

test('each file keeps its own place', () => {
  setup();
  ta.selectionStart = ta.selectionEnd = 120;
  ta.scrollTop = 80;
  switchTo(1);
  ta.selectionStart = ta.selectionEnd = 30;
  ta.scrollTop = 20;
  switchTo(0);
  eq([ta.selectionStart, ta.scrollTop], [120, 80], 'main.c');
  switchTo(1);
  eq([ta.selectionStart, ta.scrollTop], [30, 20], 'linkedList.h');
});

test('a selection comes back with its direction', () => {
  setup();
  ta.setSelectionRange(60, 90, 'backward');
  ta.scrollTop = 40;
  switchTo(1);
  switchTo(0);
  eq([ta.selectionStart, ta.selectionEnd, ta.selectionDirection, ta.scrollTop], [60, 90, 'backward', 40]);
});

test('with a block folded above the caret, the caret stays on its line', () => {
  setup();
  run('edToggleFold(5)');   // main's body, rows 6-8, parked
  const view = ta.value;
  const at = view.indexOf('    int sum;') + 8;
  ta.selectionStart = ta.selectionEnd = at;
  ta.scrollTop = 60;
  switchTo(1);
  switchTo(0);
  eq(ta.value, view, 'the fold is back');
  eq([ta.selectionStart, ta.scrollTop], [at, 60], 'caret and scroll');
  eq(ta.value.slice(ta.selectionStart - 8, ta.selectionStart + 4), '    int sum;', 'on the same text');
});

test('a caret in a block folded since lands on the first line that was on screen', () => {
  setup();
  ta.selectionStart = ta.selectionEnd = MAIN.indexOf('    readList(&head);') + 2;   // line 7
  ta.scrollTop = 80;                                                                    // rows from line 5
  run('edViewRemember(document.getElementById("editor-textarea"), state.userFiles[0])');
  run('edToggleFold(5)');   // line 7 is parked now
  run('edViewRestore(document.getElementById("editor-textarea"), state.userFiles[0])');
  eq(lineAtCaret(), 5, 'the first row on screen');
  eq(ta.scrollTop, 80, 'scroll kept');
});

test('a file shorter than when you left it: the caret stays inside it', () => {
  setup();
  ta.selectionStart = ta.selectionEnd = MAIN.length - 2;
  switchTo(1);
  sb.state.userFiles[0].userCode = 'int main(void) { return 0; }\n';
  switchTo(0);
  eq(ta.selectionStart <= ta.value.length, true, 'within the text');
});

console.log(passed + '/' + (passed + failed) + ' passed');
process.exit(failed ? 1 : 0);
