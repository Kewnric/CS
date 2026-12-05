/* test-check-dup-globals.js -- the duplicate-globals check (tools/check-dup-globals.js)
     node tools/test-check-dup-globals.js
   The old scan counted braces line by line, so one brace in a comment or a
   string hid every later top-level name in that file (fold.js's from about
   line 90 on). These pin the cases that fooled it, plus the real files. */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const tool = require('./check-dup-globals.js');

const ROOT = path.join(__dirname, '..');
let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b, what) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error((what || 'value') + ': expected ' + y + ', got ' + x);
}
const names = (src) => {
  const r = tool.scanSource(src, 'fixture.js');
  if (r.error) throw new Error(r.error);
  return r.names.map((n) => n.name).sort();
};

test('braces in comments, strings, templates and regex hide nothing', () => {
  eq(names([
    '// a stray { in a comment',
    '/* and } { another */',
    'const a = "{{{";',
    "let b = '}';",
    'const c = `${"{"} ${ { x: 1 }.x } {`;',
    'const d = /\\{+[{]/g;',
    'function late() { return 1; }',
    'class Later {}'
  ].join('\n')), ['Later', 'a', 'b', 'c', 'd', 'late']);
});

test('nested names are not top-level; async, generators and destructuring are', () => {
  eq(names([
    'function outer() { const inner = 1; function deeper() {} }',
    'async function af() {}',
    'function* gen() {}',
    'const { p, q: [r], ...rest } = {};',
    'var v1, v2 = 2;'
  ].join('\n')), ['af', 'gen', 'outer', 'p', 'r', 'rest', 'v1', 'v2']);
});

test('one IIFE declares nothing', () => {
  eq(names('(function () { const W = 1; let glow; var THEMES = {}; function f() {} })();'), []);
  eq(names('!function () { var x; }();'), []);
});

test('var in a top-level block or loop is global; let in one is not', () => {
  eq(names('if (1) { var a; let b; } for (var i = 0; i < 1; i++) {} { const c = 1; }'), ['a', 'i']);
});

test('a function in a top-level block is global, unless the file is strict', () => {
  eq(names('{ function blockFn() {} }'), ['blockFn']);
  eq(names("/* header */\n'use strict';\n{ function blockFn() {} }\nfunction top() {}"), ['top']);
});

test('nothing in the file runs', () => {
  eq(names('while (true) {}\nfunction after() {}'), ['after']);
  eq(names('process.exit(3); function f() {}'), ['f']);
});

test('a file that does not compile is reported, not skipped', () => {
  const r = tool.scanSource('function ok() {}\nconst = 1;', 'broken.js');
  if (!r.error || !/SyntaxError/.test(r.error)) throw new Error('expected a SyntaxError, got ' + JSON.stringify(r));
});

test('clashes across files, and which ones are fatal', () => {
  const scan = (label, source) => ({ label, ...tool.scanSource(source, label) });
  const c = tool.findClashes([
    scan('a.js', 'function f() {}\nconst k = 1;\nvar v;'),
    scan('b.js', '// }\nfunction f() {}\nlet k;\nvar v;'),
    scan('c.js', '(function () { function f() {} })();')
  ]);
  eq(c.map((x) => [x.name, x.decls.map((d) => d.label + ':' + d.line + ' ' + d.kind), x.fatal]), [
    ['f', ['a.js:1 function', 'b.js:2 function'], false],
    ['k', ['a.js:2 const', 'b.js:3 let'], true],
    ['v', ['a.js:3 var', 'b.js:4 var'], false]
  ]);
});

/* ---------- The real page ---------- */

const scripts = tool.collectScripts(ROOT);
const scans = tool.scanAll(scripts);

test('every script index.html loads is scanned, plus the ones loaded on demand', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const local = (html.match(/<script\b[^>]*\bsrc="(?!https?:)[^"]+"/g) || []).length;
  const labels = scans.map((s) => s.label);
  for (const f of ['js/editor.js', 'js/fold.js', 'vendor/fflate/fflate.min.js', 'js/ultima-login.js', 'js/xcc-core.js']) {
    if (!labels.includes(f)) throw new Error(f + ' not scanned');
  }
  if (scans.filter((s) => s.when === 'index.html').length !== local) throw new Error('not every <script src> was scanned');
  if (labels.indexOf('js/editor.js') > labels.indexOf('js/fold.js')) throw new Error('load order lost');
});

test('the IIFE files declare no globals (W, glow, THEMES stay inside)', () => {
  for (const f of ['js/ambient-scenes.js', 'js/ultima-login.js', 'js/boss-break-fx.js']) {
    eq(scans.find((s) => s.label === f).names, [], f);
  }
});

test("fold.js's late names are seen (the old scan stopped near line 90)", () => {
  const fold = scans.find((s) => s.label === 'js/fold.js').names.map((n) => n.name);
  for (const n of ['edFoldScan', 'edCommentScan', 'edHideComment', 'edHiddenCommentLines']) {
    if (!fold.includes(n)) throw new Error(n + ' missing');
  }
});

test('the page as it is: every script compiles and no name clashes', () => {
  eq(scans.filter((s) => s.error).map((s) => s.error), [], 'errors');
  eq(tool.findClashes(scans).map((c) => c.name), [], 'clashes');
});

test("b86197d's fold.js clashes with editor.js on edToggleComment", () => {
  let old;
  try { old = execFileSync('git', ['show', 'b86197d:js/fold.js'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch (e) { console.log('     (skipped: no git history here)'); return; }
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'dupglobals-')), 'fold.js');
  fs.writeFileSync(tmp, old);
  const swapped = tool.scanAll(tool.collectScripts(ROOT, new Map([['js/fold.js', tmp]])));
  const c = tool.findClashes(swapped).find((x) => x.name === 'edToggleComment');
  if (!c) throw new Error('edToggleComment not reported');
  eq(c.decls.map((d) => d.label.split(' ')[0]), ['js/editor.js', 'js/fold.js']);
  fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
});

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exitCode = failed ? 1 : 0;
