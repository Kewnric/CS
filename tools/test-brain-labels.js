/* Tests for the words of every Brain node and what reads them:
   - brain-labels.js: each kind's lines and name (a bag's things, a step's
     label and amount, a clock's range), search matches, the canvas list's
     filter (names, notes, directory canvases), reading order for Enter;
   - brain-export.js: wrapping text to a box, the arrowheads' angles;
   - viz-init.js: which keys belong to the canvas (not the note window);
   - viz-brain.js: undo and redo, and Save putting back a deleted note.
   Run: node tools/test-brain-labels.js */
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

const ctx = vm.createContext({
  console, Map, Set, Math, JSON, String, Number, Object, Array, RegExp, Intl,
  setTimeout: () => 0, clearTimeout: () => {},
  document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null },
  window: { addEventListener() {} },
  escapeHTML: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
  brain: { nodes: [], links: [] }
});
const load = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
load('js/visualization/brain-time.js');
load('js/visualization/brain-money.js');
load('js/visualization/brain-labels.js');
load('js/visualization/brain-export.js');
vm.runInContext("const BRAIN_SHAPES = [['arrow', 'Arrow'], ['rect', 'Rectangle']];", ctx);
const run = src => vm.runInContext(src, ctx);
ctx.T = (o) => JSON.parse(JSON.stringify(o));

const bag = { id: 'b', pack: { name: 'Blue Big bag', items: [{ id: 'i1', t: 'Charger', ok: true }, { id: 'i2', t: 'Socks', n: 3 }] } };
const tray = { id: 't', pack: { name: 'Desk', tray: true, items: [{ id: 'i3', t: 'Umbrella' }] } };
const step = { id: 's', cash: { lo: 1000, hi: 1000, name: 'Boat Cebu to Ormoc' } };
const add = { id: 'a', cash: { lo: 500, hi: 600, in: true } };
const wallet = { id: 'w', wallet: { lo: 5000, hi: 5000 } };
const clock = { id: 'c', time: { from: 9 * 60, to: 13 * 60 + 30 } };
const note = { id: 'n', commentContent: '  Plan the trip  \n\nBuy tickets' };
const empty = { id: 'e', commentContent: '' };
const arrow = { id: 'r', shape: 'arrow', commentContent: '' };
Object.assign(ctx, { bag, tray, step, add, wallet, clock, note, empty, arrow });

test('lines: every kind has its own words', () => {
  eq(run('brainNodeLines(bag)'), ['Blue Big bag', '✓ Charger', '☐ Socks ×3'], 'bag');
  eq(run('brainNodeLines(tray)'), ['Desk', '• Umbrella'], 'tray');
  eq(run('brainNodeLines(step)'), ['Boat Cebu to Ormoc', '−₱1,000'], 'named step');
  eq(run('brainNodeLines(add)'), ['Add +₱500 – 600'], 'unnamed add');
  eq(run('brainNodeLines(wallet)'), ['Total money', '₱5,000'], 'wallet');
  eq(run('brainNodeLines(clock)'), ['9:00 AM – 1:30 PM', '4h 30m'], 'clock');
  eq(run('brainNodeLines(note)'), ['Plan the trip', 'Buy tickets'], 'note');
});

test('names: objects are named, empty notes and drawings as before', () => {
  eq(run('brainNodeName(bag)'), 'Blue Big bag', 'bag');
  eq(run('brainNodeName(step)'), 'Boat Cebu to Ormoc', 'step');
  eq(run('brainNodeName(clock)'), '9:00 AM – 1:30 PM', 'clock');
  eq(run('brainNodeName(empty)'), 'Empty note', 'empty');
  eq(run('brainNodeName(arrow)'), 'Arrow', 'drawing');
  eq(run("brainNodeName({ commentContent: 'x'.repeat(60) }, 10)"), 'xxxxxxxxx…', 'cut');
  eq(run('[bag, tray, step, add, wallet, clock, note, arrow].map(brainNodeKindName)'),
    ['Bag', 'Tray', 'Spend', 'Add', 'Total money', 'Time range', 'Note', 'Drawing'], 'kinds');
  eq(run('[bag, tray, step, wallet, clock, note].map(brainNodeIcon)'),
    ['briefcase', 'inbox', 'banknote', 'wallet', 'clock', 'brain'], 'icons');
});

test('search: finds things in bags, step labels, amounts and times', () => {
  ctx.all = [bag, tray, step, add, wallet, clock, note, empty];
  eq([...run("brainSearchMatchIds(all, 'charger')")], ['b'], 'bag thing');
  eq([...run("brainSearchMatchIds(all, 'boat')")], ['s'], 'step label');
  eq([...run("brainSearchMatchIds(all, '1,000')")], ['s'], 'amount');
  eq([...run("brainSearchMatchIds(all, '9:00 am')")], ['c'], 'time');
  eq([...run("brainSearchMatchIds(all, 'umbrella')")], ['t'], 'tray');
  eq([...run("brainSearchMatchIds(all, '')")], [], 'empty query');
});

test('search: Enter steps through matches in reading order', () => {
  ctx.ns = [{ id: 'low', x: 0, y: 400 }, { id: 'right', x: 500, y: 10 }, { id: 'left', x: 20, y: 0 }];
  eq(run("brainSearchOrder(ns, new Set(['low', 'right', 'left'])).map(n => n.id)"), ['left', 'right', 'low'], 'order');
});

test('canvas list: a canvas matches by name, notes or a directory inside it', () => {
  ctx.v = { name: 'Trip', nodes: [note], dirs: { d1: { nodes: [bag] } } };
  eq(run("brainVersionMatches(v, 'trip')"), true, 'name');
  eq(run("brainVersionMatches(v, 'tickets')"), true, 'note');
  eq(run("brainVersionMatches(v, 'charger')"), true, 'directory');
  eq(run("brainVersionMatches(v, 'nothing here')"), false, 'none');
  eq(run("brainVersionMatches({ name: 'X' }, '')"), true, 'no query');
});

test('export: text wraps to the box and long words break', () => {
  ctx.m = s => s.length * 10;   // 10px a character
  eq(run("brainExportWrap('one two three four', 90, m)"), ['one two', 'three', 'four'], 'words');
  eq(run("brainExportWrap('abcdefghijkl', 50, m)"), ['abcde', 'fghij', 'kl'], 'long word');
  eq(run("brainExportWrap('a\\n\\nb', 90, m)"), ['a', '', 'b'], 'blank line kept');
});

test('export: arrowheads point along the end of the curve', () => {
  const e = run("brainExportEnds('M 0 0 C 50 0, 50 100, 100 100')");
  eq([e.s, e.e], [{ x: 0, y: 0 }, { x: 100, y: 100 }], 'ends');
  eq(Math.round(e.ea * 180 / Math.PI), 0, 'arrives heading right');
  eq(Math.round(e.sa * 180 / Math.PI), 180, 'start points back');
  const v = run("brainExportEnds('M 0 0 C 0 50, 100 50, 100 100')");
  eq(Math.round(v.ea * 180 / Math.PI), 90, 'arrives heading down');
});

// viz-init.js: only the key-owner check, cut out of the file.
const init = fs.readFileSync(path.join(ROOT, 'js/visualization/viz-init.js'), 'utf8');
const ki = init.indexOf('function vizKeyNotForCanvas');
vm.runInContext(init.slice(ki, init.indexOf('\nfunction initVisualization', ki)), ctx);
test('keys: the note window and fields keep their keys; the canvas keeps the rest', () => {
  const el = (tag, inside) => ({ tagName: tag, isContentEditable: false, closest: sel => (inside && sel.includes(inside)) ? {} : null });
  ctx.k = { body: el('BODY'), btn: el('BUTTON', '#viz-comment-editor-overlay'), field: el('TEXTAREA'), dlg: el('BUTTON', '#dialog-modal'), tool: el('BUTTON') };
  eq(run('[k.body, k.btn, k.field, k.dlg, k.tool].map(vizKeyNotForCanvas)'), [false, true, true, true, false], 'owners');
});

// viz-brain.js: undo / redo and the editor's restore, cut out and run on stubs.
const vb = fs.readFileSync(path.join(ROOT, 'js/visualization/viz-brain.js'), 'utf8');
const cut = (from, to) => { const i = vb.indexOf(from); const j = vb.indexOf(to, i); if (i < 0 || j < 0) throw new Error('cut ' + from); return vb.slice(i, j); };
vm.runInContext(`let renders = 0, saves = 0, toasts = []; function brainRenderCanvas() { renders++; } function brainSaveCurrentVersion() { saves++; }
  function toast(m) { toasts.push(m); }`, ctx);
vm.runInContext(cut('const BRAIN_UNDO_MAX', '\n/* ── Brain\'s camera'), ctx);
vm.runInContext(cut('/** Which canvas is on screen', '\n/* Ctrl+S anywhere'), ctx);

test('undo and redo: back and forth, and a new edit ends redo', () => {
  run("brain.nodes = [{ id: 'a' }]; brain.links = []; brain._undoStack = []; brain._redoStack = [];");
  run("brainPushUndo(); brain.nodes.push({ id: 'b' });");
  run("brainPushUndo(); brain.nodes.push({ id: 'c' });");
  run('brainUndo()');
  eq(run('brain.nodes.map(n => n.id)'), ['a', 'b'], 'undo once');
  run('brainUndo()');
  eq(run('brain.nodes.map(n => n.id)'), ['a'], 'undo twice');
  run('brainRedo()');
  eq(run('brain.nodes.map(n => n.id)'), ['a', 'b'], 'redo');
  run("brainPushUndo(); brain.nodes.push({ id: 'z' });");
  eq(run('brain._redoStack.length'), 0, 'redo gone after an edit');
  run('brainRedo()');
  eq(run('brain.nodes.map(n => n.id)'), ['a', 'b', 'z'], 'redo does nothing then');
});

test('editor: Save puts a deleted note back with its links, only with words typed', () => {
  run("brain.activeVersionId = 'v1'; brain.dirPath = []; brain._undoStack = []; brain._redoStack = [];");
  run("brain.nodes = [{ id: 'k' }]; brain.links = [];");
  ctx.copy = { id: 'gone', x: 5, y: 6, commentContent: 'old' };
  ctx.links = [{ id: 'l1', from: 'k', to: 'gone' }, { id: 'l2', from: 'gone', to: 'missing' }];
  eq(run("brainEditorRestore(copy, links, 'v1|', { text: 'old', changed: false })"), null, 'nothing typed: stays gone');
  const back = run("brainEditorRestore(copy, links, brainCanvasKey(), { text: 'new words', changed: true })");
  eq(back && back.id, 'gone', 'put back');
  eq(run('brain.links.map(l => l.id)'), ['l1'], 'links to notes still there');
  eq(run('brain._undoStack.length'), 1, 'one undo step');
  run("brain.nodes = brain.nodes.filter(n => n.id !== 'gone'); brain.activeVersionId = 'v2';");
  eq(run("brainEditorRestore(copy, links, 'v1|', { text: 'x', changed: true })"), null, 'another canvas: not put back');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
