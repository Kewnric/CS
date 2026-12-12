/* Tests for the Brain packing objects (js/visualization/brain-pack.js):
   - typing several things at once (commas, lines; 1,000 stays one);
   - counting: 3 / 7, All packed, a tray never "packed";
   - moving a thing: a new order in its list, into another bag (unticked),
     into the tray, no room;
   - where the Move menu offers to send a thing (linked first, bags first);
   - each change is one undo step and one save; a change that cannot happen
     leaves neither;
   - the bag and the tray as drawn.
   Run: node tools/test-brain-pack.js */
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

let seq = 0;
const ctx = vm.createContext({
  console, Map, Set, Math, JSON, String, Number, Object, Array, RegExp,
  performance: { now: () => 0 },
  setTimeout: () => 0, clearTimeout: () => {},
  document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null },
  window: { addEventListener() {}, removeEventListener() {} },
  generateId: () => 'id' + (++seq),
  escapeHTML: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  brain: { nodes: [], links: [] },
  undos: 0, saves: 0
});
vm.runInContext('function brainPushUndo() { undos++; } function brainSaveCurrentVersion() { saves++; }', ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/visualization/brain-pack.js'), 'utf8'), ctx, { filename: 'brain-pack.js' });
const run = src => vm.runInContext(src, ctx);

test('typing several things at once', () => {
  eq(run(`brainPackSplit('Charger, cable\\nToothbrush')`), ['Charger', 'cable', 'Toothbrush'], 'commas and lines');
  eq(run(`brainPackSplit('₱1,000 cash, ID')`), ['₱1,000 cash', 'ID'], 'a comma between digits stays');
  eq(run(`brainPackSplit('  extra   socks  ,, ')`), ['extra socks'], 'spaces and empty pieces');
  eq(run(`brainPackSplit('')`), [], 'nothing');
  eq(run(`brainPackSplit('x'.repeat(200))[0].length`), 140, 'a long name is cut');
});

test('adding things', () => {
  run(`var p = { name: 'Bag', items: [] }; var added = brainPackAddItems(p, 'Shirt, Pants\\nSocks');`);
  eq(run(`added`), 3, 'three went in');
  eq(run(`p.items.map(i => i.t)`), ['Shirt', 'Pants', 'Socks'], 'in order');
  eq(run(`new Set(p.items.map(i => i.id)).size`), 3, 'each its own id');
  eq(run(`p.items.some(i => 'ok' in i)`), false, 'none ticked');
  run(`var full = { name: 'Bag', items: Array.from({ length: 299 }, (_, k) => ({ id: 'f' + k, t: 'x' })) };`);
  eq(run(`brainPackAddItems(full, 'a, b, c')`), 1, 'only up to 300');
});

test('counting', () => {
  eq(run(`brainPackStats({ items: [{ ok: true }, {}, { ok: true }] })`), { total: 3, ok: 2, done: false }, 'two of three');
  eq(run(`brainPackStats({ items: [{ ok: true }, { ok: true }] })`), { total: 2, ok: 2, done: true }, 'all packed');
  eq(run(`brainPackStats({ items: [] })`), { total: 0, ok: 0, done: false }, 'an empty bag is not packed');
  eq(run(`brainPackStats({ tray: true, items: [{ ok: true }] })`), { total: 1, ok: 0, done: false }, 'a tray is never packed');
});

test('a new order in the same list', () => {
  const order = (src, id, index) => run(`(() => { var q = { items: ['A','B','C','D'].map(t => ({ id: t, t })) };
    var r = brainPackMoveItem(q, '${id}', q, ${index}); return [r, q.items.map(i => i.id).join('')]; })()`);
  eq(order(null, 'B', 0), [true, 'BACD'], 'up to the top');
  eq(order(null, 'A', 3), [true, 'BCAD'], 'down, before D');
  eq(order(null, 'A', 4), [true, 'BCDA'], 'to the end');
  eq(order(null, 'C', 2), [true, 'ABCD'], 'where it was');
  eq(order(null, 'Z', 0), [false, 'ABCD'], 'no such thing');
});

test('moving into another bag or the tray', () => {
  run(`var bag = { name: 'Blue big bag', items: [{ id: 'a', t: 'Charger', ok: true }, { id: 'b', t: 'Cap' }] };
       var sling = { name: 'Sling bag', items: [{ id: 'c', t: 'Wallet', ok: true }] };
       var tray = { name: 'Tray', tray: true, items: [] };`);
  eq(run(`brainPackMoveItem(bag, 'a', sling, 0)`), true, 'moved');
  eq(run(`sling.items.map(i => i.t)`), ['Charger', 'Wallet'], 'at the top of the sling bag');
  eq(run(`'ok' in sling.items[0]`), false, 'arrives unticked: it is not in until ticked');
  eq(run(`sling.items[1].ok`), true, 'the others keep theirs');
  eq(run(`brainPackMoveItem(sling, 'c', tray)`), true, 'into the tray');
  eq(run(`[tray.items[0].t, 'ok' in tray.items[0]]`), ['Wallet', false], 'a tray has no ticks');
  run(`var crowded = { items: Array.from({ length: 300 }, (_, k) => ({ id: 'k' + k, t: 'x' })) };`);
  eq(run(`brainPackMoveItem(bag, 'b', crowded)`), false, 'no room');
  eq(run(`bag.items.length`), 1, 'and it stayed');
});

test('where the Move menu offers to send a thing', () => {
  const t = run(`brainPackTargets('me', [
    { id: 'me', pack: { name: 'Tray', tray: true, items: [] } },
    { id: 't2', pack: { name: 'Closet', tray: true, items: [{}, {}] } },
    { id: 'b1', pack: { name: 'Sling bag', items: [] } },
    { id: 'n', commentContent: 'a note' },
    { id: 'b2', pack: { name: 'Blue big bag', items: [{}] } },
    { id: 't3', pack: { name: '', tray: true, items: [] } }
  ], [{ id: 'l', from: 't3', to: 'me' }, { id: 'm', from: 'me', to: 'b2' }])`);
  eq(t.map(o => o.id), ['b2', 't3', 'b1', 't2'], 'linked bags, linked trays, then the rest; never itself or a note');
  eq(t.map(o => o.linked), [true, true, false, false], 'linked marked');
  eq([t[0].count, t[1].name], [1, 'Tray'], 'counts, and a name for an unnamed tray');
});

test('each change is one undo step and one save', () => {
  run(`brain.nodes = [
    { id: 'B', pack: { name: 'Bag', items: [{ id: 'i1', t: 'Charger' }, { id: 'i2', t: 'Towel', ok: true }] } },
    { id: 'T', pack: { name: 'Tray', tray: true, items: [{ id: 'i3', t: 'Laptop' }] } },
    { id: 'N', commentContent: 'note' }
  ]; undos = 0; saves = 0;`);
  eq(run(`brainPackToggle('B', 'i1')`), true, 'ticked');
  eq(run(`brain.nodes[0].pack.items[0].ok`), true, 'it is in');
  eq(run(`[undos, saves]`), [1, 1], 'one undo, one save');
  eq(run(`brainPackToggle('B', 'nope')`), false, 'no such thing');
  eq(run(`brainPackToggle('T', 'i3')`), false, 'nothing to tick on a tray');
  eq(run(`brainPackToggle('N', 'i1')`), false, 'a note is no bag');
  eq(run(`[undos, saves]`), [1, 1], 'a change that cannot happen leaves no undo step');
  eq(run(`brainPackMoveTo('T', 'i3', 'B')`), true, 'packed from the tray');
  eq(run(`[brain.nodes[0].pack.items.map(i => i.t), brain.nodes[1].pack.items.length]`), [['Charger', 'Towel', 'Laptop'], 0], 'it moved');
  eq(run(`[undos, saves]`), [2, 2], 'a move between two cards is one step');
  eq(run(`brainPackUnpackAll('B')`), true, 'unpack all');
  eq(run(`brain.nodes[0].pack.items.some(i => i.ok)`), false, 'all unticked');
  eq(run(`brainPackUnpackAll('B')`), false, 'nothing left to untick');
  eq(run(`brainPackRemove('B', 'i2')`), true, 'removed');
  eq(run(`brain.nodes[0].pack.items.map(i => i.t)`), ['Charger', 'Laptop'], 'gone');
  eq(run(`[undos, saves]`), [4, 4], 'four changes, four steps');
});

test('the bag as drawn', () => {
  run(`var bagNode = { id: 'B', pack: { name: 'Blue <big> bag', items: [{ id: 'i1', t: 'Charger', ok: true }, { id: 'i2', t: 'Tooth"brush' }] } };`);
  const h = run(`brainPackBodyHTML(bagNode)`);
  if (!h.startsWith('<div class="bpk" data-bpk="B">')) throw new Error('root: ' + h.slice(0, 60));
  if (!h.includes('>Blue &lt;big&gt; bag</button>')) throw new Error('its name, escaped');
  if (!h.includes('<span class="bpk-count" title="1 of 2 packed">1 / 2</span>')) throw new Error('count');
  if (!h.includes('style="width:50.0%"')) throw new Error('bar');
  if (!h.includes('<li class="bpk-row is-ok" data-item="i1"><button type="button" class="bpk-box bpk-ctl" role="checkbox" aria-checked="true"')) throw new Error('ticked row');
  if (!h.includes('aria-checked="false" aria-label="Packed: Tooth&quot;brush"')) throw new Error('unticked row, escaped');
  if (!h.includes('class="bpk-reset bpk-ctl"')) throw new Error('Unpack all when something is ticked');
  if (!h.includes('class="bpk-add bpk-ctl"')) throw new Error('the add box');
  if (/>\s+</.test(h)) throw new Error('whitespace between tags');
  run(`bagNode.pack.items.forEach(i => { i.ok = true; });`);
  const done = run(`brainPackBodyHTML(bagNode)`);
  if (!done.startsWith('<div class="bpk is-done"') || !done.includes('All packed</span>')) throw new Error('all packed');
  const empty = run(`brainPackBodyHTML({ id: 'E', pack: { name: 'Bag', items: [] } })`);
  if (!empty.includes('bpk-empty') || empty.includes('bpk-bar') || empty.includes('bpk-reset')) throw new Error('an empty bag');
});

test('the tray as drawn', () => {
  const h = run(`brainPackBodyHTML({ id: 'T', pack: { name: 'Tray', tray: true, items: [{ id: 'a', t: 'Laptop' }, { id: 'b', t: 'Umbrella' }, { id: 'c', t: 'Cap' }] } })`);
  if (!h.startsWith('<div class="bpk is-tray" data-bpk="T">')) throw new Error('root');
  if (h.includes('bpk-box') || h.includes('bpk-bar') || h.includes('bpk-reset')) throw new Error('no ticks, bar or Unpack all on a tray');
  if (!h.includes('>3 things</span>')) throw new Error('count');
  if (!h.includes('title="Pack into a bag"')) throw new Error('each thing can be packed');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
