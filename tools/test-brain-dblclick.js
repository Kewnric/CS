/* What a double-click on empty Brain canvas makes (js/visualization/viz-brain.js,
   brainCanvasDblClick): another of whatever was last pressed or added -- a Spend /
   Add step after a step, a bag after a bag, a tray, Total money, a time range --
   and a plain note after a note, before anything, or after "Add Comment". Pressing
   a drawing changes nothing; a double-click on a note or the minimap makes nothing.
   Runs the real code, cut from viz-brain.js, with the inserts stubbed.
   Run: node tools/test-brain-dblclick.js */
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

const src = fs.readFileSync(path.join(ROOT, 'js/visualization/viz-brain.js'), 'utf8');
const start = src.indexOf('let _brainLastKind');
const end = src.indexOf('\nfunction brainCanvasCtx');
if (start < 0 || end < start) throw new Error('could not find the double-click code in viz-brain.js');

const made = [];
let capture = null;
const ctx = vm.createContext({
  made,
  document: {
    addEventListener(type, fn, opts) { if (type === 'pointerdown' && opts === true) capture = fn; },
    getElementById: id => id === 'viz-canvas-container' ? { getBoundingClientRect: () => ({ left: 100, top: 50 }) } : null
  },
  brain: { activeVersionId: 'v1', pan: { x: 0, y: 0 }, zoom: 1, nodes: [
    { id: 'n', commentContent: 'note' }, { id: 's', cash: { lo: 0, hi: 0 } }, { id: 'w', wallet: { lo: 0, hi: 0 } },
    { id: 't', time: { from: 0, to: 60 } }, { id: 'b', pack: { name: 'Bag', items: [] } },
    { id: 'tr', pack: { name: 'Tray', tray: true, items: [] } }, { id: 'a', shape: 'arrow' }
  ] },
  brainMoneyInsert: (x, y, kind) => made.push(kind === 'cash' ? 'cash' : 'wallet'),
  brainTimeInsert: () => made.push('time'),
  brainPackInsert: (x, y, tray) => made.push(tray ? 'tray' : 'bag'),
  brainAddCommentNode: (x, y) => { made.push('note'); vm.runInContext("_brainLastKind = 'note'", ctx); }
});
vm.runInContext(src.slice(start, end), ctx, { filename: 'viz-brain.js (double-click)' });

const onCanvas = { closest: () => null };
const press = id => capture({ target: { closest: sel => sel === '.viz-node' ? { dataset: { nodeId: id }, parentElement: { id: 'viz-nodes-layer' } } : null } });
const dbl = (target = onCanvas) => { made.length = 0; ctx.brainCanvasDblClick({ target, clientX: 300, clientY: 250 }); return made.slice(); };

test('a plain note before anything was pressed', () => {
  eq(dbl(), ['note'], 'first double-click');
});

test('another of what was last pressed', () => {
  [['s', 'cash'], ['w', 'wallet'], ['t', 'time'], ['b', 'bag'], ['tr', 'tray'], ['n', 'note']].forEach(([id, kind]) => {
    press(id);
    eq(dbl(), [kind], 'after pressing ' + id);
  });
});

test('a run of them, one double-click each', () => {
  press('s');
  eq([dbl(), dbl(), dbl()], [['cash'], ['cash'], ['cash']], 'three steps');
});

test('a drawing changes nothing', () => {
  press('b');
  press('a');
  eq(dbl(), ['bag'], 'still a bag after pressing an arrow');
});

test('a press off the canvas\'s notes changes nothing', () => {
  press('s');
  capture({ target: { closest: sel => sel === '.viz-node' ? { dataset: { nodeId: 'n' }, parentElement: { id: 'elsewhere' } } : null } });
  capture({ target: { closest: () => null } });
  eq(dbl(), ['cash'], 'a note drawn elsewhere, or empty canvas, keeps the kind');
});

test('adding a note by its menu makes notes again', () => {
  press('t');
  ctx.brainAddCommentNode(0, 0);
  eq(dbl(), ['note'], 'after Add Comment');
});

test('a double-click on a note or the minimap makes nothing', () => {
  press('s');
  eq(dbl({ closest: sel => sel === '.viz-node' ? {} : null }), [], 'on a note');
  eq(dbl({ closest: sel => sel === '.viz-minimap' ? {} : null }), [], 'on the minimap');
});

test('each insert remembers what it made', () => {
  ['brain-time.js', 'brain-money.js', 'brain-pack.js'].forEach(f => {
    const s = fs.readFileSync(path.join(ROOT, 'js/visualization', f), 'utf8');
    if (!s.includes("brainRememberKind(node);   // the next double-click makes another")) throw new Error(f + ' does not remember its kind');
  });
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
