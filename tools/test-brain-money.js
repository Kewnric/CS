/* Tests for the Brain money objects (js/visualization/brain-money.js):
   - amounts as people write them: 1,000 / ₱1000 / P1000 / 1000 pesos / 1.5k,
     estimates (100-120, 100 to 120), signs (- 1000 spends, +500 comes in), $;
   - math in an amount (1020+618, 3x150, (100+20)*2, 1020-618) and its preview;
   - Spend / Add steps: the only things that cost anything, drawn as cards;
   - plain notes never count, whatever their text or an old stored cost says;
   - how amounts and ranges are written (₱120 – 500, −₱50 – ₱200);
   - budgets through links: every step joined to the wallet, however the
     arrows point; another wallet is a border; ranges add up as ranges;
   - "left after this" follows the arrows from the wallet (a running balance);
   - money coming in; might-run-short and short;
   - the wallet as drawn;
   - a step's label: drawn, kept through the switch and a new amount, and
     the Spent breakdown in reading order.
   Run: node tools/test-brain-money.js */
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
  console, Map, Set, Math, JSON, String, Number, Object, Array, RegExp, isFinite, parseFloat,
  performance: { now: () => 0 },
  setTimeout: () => 0, clearTimeout: () => {},
  document: { addEventListener() {}, querySelector: () => null, getElementById: () => null, body: { dataset: {} } },
  BRAIN_PORTLESS: new Set(['arrow', 'double', 'line', 'timeline']),
  escapeHTML: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
  brain: { nodes: [], links: [] }
});
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/visualization/brain-money.js'), 'utf8'), ctx, { filename: 'brain-money.js' });
const run = (src) => vm.runInContext(src, ctx);
const parse = t => run(`brainMoneyParse(${JSON.stringify(t)})`);

test('amounts as people write them', () => {
  const cases = [
    ['1000', [1000, 1000, 0, null]], ['1,000', [1000, 1000, 0, null]], ['₱1000', [1000, 1000, 0, '₱']],
    ['P1000', [1000, 1000, 0, '₱']], ['php 1,000', [1000, 1000, 0, '₱']], ['1000 pesos', [1000, 1000, 0, '₱']],
    ['1.5k', [1500, 1500, 0, null]], ['99.50', [99.5, 99.5, 0, null]], ['100-120', [100, 120, 0, null]],
    ['₱100 – ₱120', [100, 120, 0, '₱']], ['100 to 120', [100, 120, 0, null]], ['p100-p120', [100, 120, 0, '₱']],
    ['- 1000', [1000, 1000, -1, null]], ['−₱50', [50, 50, -1, '₱']], ['+500', [500, 500, 1, null]],
    ['- 100-120 pesos', [100, 120, -1, '₱']], ['$300', [300, 300, 0, '$']], ['120-100', [20, 20, 0, null]],
    ['1k-1.2k', [1000, 1200, 0, null]]
  ];
  cases.forEach(([t, want]) => {
    const p = parse(t);
    if (!p) throw new Error(JSON.stringify(t) + ' did not parse');
    eq([p.lo, p.hi, p.sign, p.cur], want, JSON.stringify(t));
  });
  ['', 'abc', '100-', 'Total Money', '12:30', 'ticket 100', '1-2-3'].forEach(t => eq(parse(t), null, JSON.stringify(t)));
});

test('math in an amount', () => {
  const cases = [
    ['1020+618', [1638, 1638, 0, null, true]], ['1,000 + 500', [1500, 1500, 0, null, true]],
    ['3x150', [450, 450, 0, null, true]], ['3 × 150', [450, 450, 0, null, true]], ['(100+20)*2', [240, 240, 0, null, true]],
    ['1500/4', [375, 375, 0, null, true]], ['1020-618', [402, 402, 0, null, true]], ['₱1020+618', [1638, 1638, 0, '₱', true]],
    ['p100+p20', [120, 120, 0, '₱', true]], ['1.5k+200', [1700, 1700, 0, null, true]], ['- 1020+618', [1638, 1638, -1, null, true]],
    ['100+20 to 150', [120, 150, 0, null, true]], ['5-10', [5, 10, 0, null, false]], ['100 – 120', [100, 120, 0, null, false]],
    ['10/3', [3.33, 3.33, 0, null, true]]
  ];
  cases.forEach(([t, want]) => {
    const p = parse(t);
    if (!p) throw new Error(JSON.stringify(t) + ' did not parse');
    eq([p.lo, p.hi, p.sign, p.cur, p.math], want, JSON.stringify(t));
  });
  ['100/0', '10-20+5', '12+', '(5+5', '5+5)', '2**3', 'a+1', '1 to 2 to 3'].forEach(t => eq(parse(t), null, JSON.stringify(t)));
  const pv = t => run(`brainMoneyPreview(${JSON.stringify(t)}, '₱')`);
  eq(pv('1020+618'), '= ₱1,638', 'preview of a sum');
  eq(pv('100-120'), '= ₱100 – 120', 'preview of a range');
  eq(pv('+ 250*2'), '= +₱500', 'preview of money coming in');
  eq([pv('1000'), pv(''), pv('abc')], ['', '', ''], 'nothing to show');
  eq(pv('12+'), '= ?', 'not finished yet');
});

test('how amounts and ranges are written', () => {
  eq(run(`brainMoneyRange(1000, 1000, '₱')`), '₱1,000', 'one amount');
  eq(run(`brainMoneyRange(120, 500, '₱')`), '₱120 – 500', 'a range');
  eq(run(`brainMoneyRange(-50, 200, '₱')`), '−₱50 – ₱200', 'a range through 0');
  eq(run(`brainMoneyRange(99.5, 99.5, '₱')`), '₱99.50', 'centavos');
  eq(run(`brainMoneyRange(1234567, 1234567, '$')`), '$1,234,567', 'dollars');
  eq(run(`brainMoneyRange(0.1 + 0.2, 0.3, '₱')`), '₱0.30', 'no float noise');
  eq([run(`brainMoneyTone({ lo: 5, hi: 9 })`), run(`brainMoneyTone({ lo: -5, hi: 9 })`), run(`brainMoneyTone({ lo: -9, hi: -5 })`)],
    ['ok', 'risk', 'short'], 'tones');
});

// The trip, all Spend / Add steps: Total ₱5,000 -> Ticket (₱1,000) -> Boat (₱100-120) -> Fare (₱50) ->
// Refund (+₱500), a Snack (₱200) whose arrow points INTO the ticket, a Clock (time range) on the way, a step
// with no links, and a second wallet with its own steps, linked to the first. Plain notes on the way --
// one whose text is "- 999", one carrying an old stored cost -- count for nothing.
run(`
  var trip = [
    { id: 'W', wallet: { lo: 5000, hi: 5000, cur: '₱' } },
    { id: 'A', commentContent: '', cash: { lo: 1000, hi: 1000 } },
    { id: 'B', commentContent: '', cash: { lo: 100, hi: 120 } },
    { id: 'C', commentContent: '', cash: { lo: 50, hi: 50 } },
    { id: 'H', commentContent: '', cash: { lo: 500, hi: 500, in: true } },
    { id: 'D', commentContent: '', cash: { lo: 200, hi: 200 } },
    { id: 'T', time: { from: 330, to: 540 } },
    { id: 'X', commentContent: 'Arrow', shape: 'arrow' },
    { id: 'P', commentContent: '- 999' },
    { id: 'Q', commentContent: 'Old cost', money: { lo: 777, hi: 777 } },
    { id: 'E', commentContent: '', cash: { lo: 70, hi: 70 } },
    { id: 'W2', wallet: { lo: 300, hi: 300, cur: '₱' } },
    { id: 'F', commentContent: '', cash: { lo: 100, hi: 100 } }
  ];
  var tripLinks = [
    { id: 'l1', from: 'W', to: 'A' }, { id: 'l2', from: 'A', to: 'B' }, { id: 'l3', from: 'B', to: 'C' },
    { id: 'l4', from: 'C', to: 'H' }, { id: 'l5', from: 'D', to: 'A' }, { id: 'l6', from: 'T', to: 'B' },
    { id: 'l7', from: 'B', to: 'X' }, { id: 'l8', from: 'W2', to: 'F' }, { id: 'l9', from: 'W', to: 'W2' },
    { id: 'l10', from: 'B', to: 'P' }, { id: 'l11', from: 'A', to: 'Q' }
  ];
  var calc = brainMoneyCompute(trip, tripLinks);
`);

test('a budget is every note joined to its wallet, however the arrows point', () => {
  const w = run(`calc.wallets.get('W')`);
  eq(w.spent, { lo: 1350, hi: 1370 }, 'spent: ticket + boat + fare + snack (pointing in); never the plain notes');
  eq(w.income, { lo: 500, hi: 500 }, 'coming in');
  eq(w.left, { lo: 4130, hi: 4150 }, 'left: the low end spends every estimate\'s high end');
  eq([w.count, w.est], [5, 1], 'five costs, one an estimate');
});

test('another wallet is a border: its costs are its own', () => {
  eq(run(`calc.wallets.get('W2').left`), { lo: 200, hi: 200 }, 'second wallet');
  eq(run(`calc.notes.get('F').walletId`), 'W2', 'its note');
});

test('"left after this" is a running balance along the arrows from the wallet', () => {
  eq(run(`calc.notes.get('A').left`), { lo: 4000, hi: 4000 }, 'after the ticket');
  eq(run(`calc.notes.get('B').left`), { lo: 3880, hi: 3900 }, 'after the boat (an estimate)');
  eq(run(`calc.notes.get('C').left`), { lo: 3830, hi: 3850 }, 'after the fare');
  eq(run(`calc.notes.get('H').left`), { lo: 4330, hi: 4350 }, 'after the refund comes in');
  eq(run(`calc.notes.get('D').left`), null, 'the snack points in: in the budget, no place on the way');
  eq(run(`calc.notes.get('D').walletId`), 'W', 'but it is the wallet\'s');
});

test('only Spend / Add steps cost anything', () => {
  eq(run(`calc.notes.has('P')`), false, 'a plain note whose text is "- 999" counts for nothing');
  eq(run(`calc.notes.has('Q')`), false, 'nor one carrying an old stored cost');
  eq(run(`calc.notes.has('X')`), false, 'nor an arrow drawing');
  eq(run(`calc.notes.has('T')`), false, 'nor a time range');
  eq(run(`calc.notes.get('E').walletId`), null, 'a step with no links is in no budget');
  eq(run(`typeof brainMoneyFromText + typeof brainMoneyMenuHTML + typeof brainMoneyChipHTML`), 'undefinedundefinedundefined', 'the note Cost box, chip and text reading are gone');
});

test('a branch reads as "if I go this way"', () => {
  run(`
    var c2 = brainMoneyCompute([
      { id: 'W', wallet: { lo: 1000, hi: 1000 } },
      { id: 'bus', cash: { lo: 300, hi: 300 } }, { id: 'plane', cash: { lo: 800, hi: 800 } }
    ], [{ id: 'a', from: 'W', to: 'bus' }, { id: 'b', from: 'W', to: 'plane' }]);
  `);
  eq(run(`c2.notes.get('bus').left`), { lo: 700, hi: 700 }, 'bus way');
  eq(run(`c2.notes.get('plane').left`), { lo: 200, hi: 200 }, 'plane way');
  eq(run(`c2.wallets.get('W').left`), { lo: -100, hi: -100 }, 'the wallet counts both');
});

test('might run short, and short', () => {
  run(`
    var c3 = brainMoneyCompute([{ id: 'W', wallet: { lo: 1000, hi: 1000 } }, { id: 'n', cash: { lo: 900, hi: 1200 } }],
      [{ id: 'a', from: 'W', to: 'n' }]);
  `);
  eq(run(`c3.wallets.get('W').left`), { lo: -200, hi: 100 }, 'left');
  eq(run(`brainMoneyTone(c3.wallets.get('W').left)`), 'risk', 'might run short');
  run(`brain.nodes = [{ id: 'W', wallet: { lo: 100, hi: 100, cur: '₱' } }, { id: 'n', cash: { lo: 120, hi: 500 } }];
       brain.links = [{ id: 'a', from: 'W', to: 'n' }]; brainMoneyBeginRender();`);
  const html = run(`brainMoneyWalletHTML(brain.nodes[0])`);
  if (!html.includes('>Short by<') || !html.includes('>₱20 – 400<')) throw new Error('short by ₱20 – 400: ' + html);
  if (!html.includes('bmw-left is-short')) throw new Error('red when short');
});

test('the wallet as drawn: start, spent, expected left, the bar', () => {
  run(`brain.nodes = trip; brain.links = tripLinks; brainMoneyBeginRender();`);
  const html = run(`brainMoneyWalletHTML(trip[0])`);
  if (!html.includes('class="bmw-amt"') || !html.includes('>₱5,000</button>')) throw new Error('start amount');
  if (!html.includes('<span>Spent<i class="bmw-more" aria-hidden="true">▾</i></span><b>₱1,350 – 1,370</b>')) throw new Error('spent');
  if (!html.includes('<span>Coming in</span><b>+₱500</b>')) throw new Error('coming in');
  if (!html.includes('>Expected left<') || !html.includes('>₱4,130 – 4,150<')) throw new Error('expected left');
  if (!html.includes('class="bmw-est"')) throw new Error('the estimates\' spread on the bar');
  if (/>\s+</.test(html)) throw new Error('whitespace between tags');
  run(`brain.nodes = [{ id: 'W0', wallet: { lo: 0, hi: 0, cur: '₱' } }]; brain.links = []; brainMoneyBeginRender();`);
  const empty = run(`brainMoneyWalletHTML(brain.nodes[0])`);
  if (!empty.includes('>₱0</button>') || empty.includes('bmw-bar')) throw new Error('a new wallet: ₱0, no bar');
});

test('Spend / Add steps as a running balance', () => {
  run(`
    var steps = [
      { id: 'W', wallet: { lo: 5000, hi: 5000, cur: '₱' } },
      { id: 'S1', commentContent: '', cash: { lo: 1000, hi: 1000 } },
      { id: 'S2', commentContent: '', cash: { lo: 100, hi: 120 } },
      { id: 'S3', commentContent: '', cash: { lo: 300, hi: 300, in: true } },
      { id: 'S0', commentContent: '', cash: { lo: 0, hi: 0 } },
      { id: 'N', commentContent: 'Boat Cebu to Ormoc' }
    ];
    var stepLinks = [{ id: 'a', from: 'W', to: 'S1' }, { id: 'b', from: 'S1', to: 'S2' }, { id: 'c', from: 'S2', to: 'N' },
      { id: 'd', from: 'N', to: 'S3' }, { id: 'e', from: 'S3', to: 'S0' }];
    var sc = brainMoneyCompute(steps, stepLinks);
  `);
  eq(run(`sc.notes.get('S1').left`), { lo: 4000, hi: 4000 }, 'after the first step');
  eq(run(`sc.notes.get('S2').left`), { lo: 3880, hi: 3900 }, 'after an estimate');
  eq(run(`sc.notes.get('S3').left`), { lo: 4180, hi: 4200 }, 'after money comes in, through a plain note');
  eq(run(`sc.notes.has('S0')`), false, 'a step with no amount yet costs nothing');
  eq(run(`sc.wallets.get('W').left`), { lo: 4180, hi: 4200 }, 'the wallet');
  eq(run(`brainMoneyCostOf({ id: 'z', cash: { lo: 50, hi: 50 }, money: { lo: 999, hi: 999 } }).lo`), 50, 'a stray old cost is ignored');
});

test('a Spend / Add step as drawn', () => {
  run(`brain.nodes = steps; brain.links = stepLinks; brainMoneyBeginRender();`);
  const s2 = run(`brainMoneyCashHTML(steps[2])`);
  if (!s2.startsWith('<div class="bmx" data-bmx="S2">')) throw new Error('spend card: ' + s2.slice(0, 60));
  if (!s2.includes('data-mode="out" aria-checked="true"') || !s2.includes('data-mode="in" aria-checked="false"')) throw new Error('switch on Spend');
  if (!s2.includes('>−₱100 – 120</button>')) throw new Error('amount: ' + s2);
  if (!s2.includes('class="bmx-est"')) throw new Error('marked as an estimate');
  if (!s2.includes('<div class="bmx-left is-ok">₱3,880 – 3,900 left</div>')) throw new Error('left after it: ' + s2);
  if (/>\s+</.test(s2)) throw new Error('whitespace between tags');
  const s3 = run(`brainMoneyCashHTML(steps[3])`);
  if (!s3.startsWith('<div class="bmx is-in"') || !s3.includes('>+₱300</button>') || !s3.includes('data-mode="in" aria-checked="true"')) throw new Error('add card: ' + s3);
  if (s3.includes('bmx-est')) throw new Error('one amount is no estimate');
  run(`brain.nodes = [{ id: 'L', cash: { lo: 0, hi: 0 } }, { id: 'M', cash: { lo: 80, hi: 80 } }]; brain.links = []; brainMoneyBeginRender();`);
  if (!run(`brainMoneyCashHTML(brain.nodes[0])`).includes('>Type an amount<')) throw new Error('a new step asks for its amount');
  if (!run(`brainMoneyCashHTML(brain.nodes[1])`).includes('>Not linked to Total money<')) throw new Error('a loose step says so');
});

test('a step\'s label: drawn, kept, and listed under Spent', () => {
  const named = run(`brainMoneyCashHTML({ id: 'Q', cash: { lo: 1000, hi: 1000, name: 'Boat <Cebu>' } })`);
  if (!named.includes('<button type="button" class="bmx-name" title="Click to rename">Boat &lt;Cebu&gt;</button>')) throw new Error('label: ' + named);
  if (!run(`brainMoneyCashHTML({ id: 'R', cash: { lo: 5, hi: 5 } })`).includes('class="bmx-name is-empty"')) throw new Error('no label: a faint + Label');
  eq(run(`_bmCash(10, 20, true, '  Jeep  ')`), { lo: 10, hi: 20, in: true, name: 'Jeep' }, 'kept and trimmed');
  eq(run(`_bmCash(10, 10, false, '')`), { lo: 10, hi: 10 }, 'no empty label stored');
  eq(run(`_bmCash(1, 1, false, 'x'.repeat(200)).name.length`), 80, 'capped');
  run(`var bn = [
    { id: 'W', x: 0, y: 0, wallet: { lo: 5000, hi: 5000 } },
    { id: 'B', x: 600, y: 0, cash: { lo: 200, hi: 200, name: 'Lunch' } },
    { id: 'A', x: 300, y: 10, cash: { lo: 1000, hi: 1000, name: 'Boat' } },
    { id: 'C', x: 300, y: 300, cash: { lo: 50, hi: 80, in: true } },
    { id: 'X', x: 900, y: 0, cash: { lo: 9, hi: 9 } }];
    var bl = [{ id: '1', from: 'W', to: 'A' }, { id: '2', from: 'A', to: 'B' }, { id: '3', from: 'W', to: 'C' }];`);
  eq(run(`brainMoneyBreakdown('W', bn, bl)`), [
    { id: 'A', name: 'Boat', sign: -1, lo: 1000, hi: 1000 },
    { id: 'B', name: 'Lunch', sign: -1, lo: 200, hi: 200 },
    { id: 'C', name: 'Add', sign: 1, lo: 50, hi: 80 }], 'linked steps only, in reading order');
  run(`brain.nodes = bn; brain.links = bl; brainMoneyBeginRender();`);
  if (!run(`brainMoneyWalletHTML(bn[0])`).includes('class="bmw-row bmw-spent-row" data-bm-tip="1"')) throw new Error('Spent offers its list');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
