/* Tests for the Brain money objects (js/visualization/brain-money.js):
   - amounts as people write them: 1,000 / ₱1000 / P1000 / 1000 pesos / 1.5k,
     estimates (100-120, 100 to 120), signs (- 1000 spends, +500 comes in), $;
   - math in an amount (1020+618, 3x150, (100+20)*2, 1020-618) and its preview;
   - Spend / Add steps: their own objects, counted like costs, drawn as cards;
   - which notes count from their text alone, and what the Cost box starts with;
   - how amounts and ranges are written (₱120 – 500, −₱50 – ₱200);
   - budgets through links: every note joined to the wallet, however the
     arrows point; another wallet is a border; ranges add up as ranges;
   - "left after this" follows the arrows from the wallet (a running balance);
   - money coming in; might-run-short and short;
   - the chip and the wallet as drawn.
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

test('a note counts from its text only when the text is an amount with a sign or a currency', () => {
  const ft = t => run(`brainMoneyFromText(${JSON.stringify(t)})`);
  eq(ft('- 1000'), { lo: 1000, hi: 1000 }, '- 1000');
  eq(ft('₱150'), { lo: 150, hi: 150 }, '₱150');
  eq(ft('100-120 pesos'), { lo: 100, hi: 120 }, 'range in pesos');
  eq(ft('+ 500'), { lo: 500, hi: 500, in: true }, '+ 500 comes in');
  eq(ft('  - 1000  \n\n'), { lo: 1000, hi: 1000 }, 'blank lines around it');
  ['1000', 'Buy ticket for boat', 'Buy ticket 1000', '- 1000\nmore', 'Total Money', '-0'].forEach(t => eq(ft(t), null, JSON.stringify(t)));
});

test('the Cost box starts with the amount written in the note', () => {
  const g = t => run(`brainMoneyGuess(${JSON.stringify(t)})`);
  eq(g('Buy ticket ₱1000'), '1000', 'ticket');
  eq(g('Van ride 100 - 120 pesos'), '100-120', 'range');
  eq(g('Buy Van ride Ormoc to Baybay'), '', 'none');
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

// The trip: Total ₱5,000 -> Ticket (₱1,000) -> Boat (₱100-120) -> "- 50" (its text) -> Refund (+₱500),
// a Snack (₱200) whose arrow points INTO the ticket, a Clock (time range) on the way, a note with a cost
// and no links, and a second wallet with its own costs, linked to the first.
run(`
  var trip = [
    { id: 'W', wallet: { lo: 5000, hi: 5000, cur: '₱' } },
    { id: 'A', commentContent: 'Buy ticket for boat', money: { lo: 1000, hi: 1000 } },
    { id: 'B', commentContent: 'Boat Cebu to Ormoc', money: { lo: 100, hi: 120 } },
    { id: 'C', commentContent: '- 50' },
    { id: 'H', commentContent: 'Refund', money: { lo: 500, hi: 500, in: true } },
    { id: 'D', commentContent: 'Snack', money: { lo: 200, hi: 200 } },
    { id: 'T', time: { from: 330, to: 540 } },
    { id: 'X', commentContent: 'Arrow', shape: 'arrow', money: { lo: 999, hi: 999 } },
    { id: 'E', commentContent: 'Loose', money: { lo: 70, hi: 70 } },
    { id: 'W2', wallet: { lo: 300, hi: 300, cur: '₱' } },
    { id: 'F', commentContent: 'Jeep', money: { lo: 100, hi: 100 } }
  ];
  var tripLinks = [
    { id: 'l1', from: 'W', to: 'A' }, { id: 'l2', from: 'A', to: 'B' }, { id: 'l3', from: 'B', to: 'C' },
    { id: 'l4', from: 'C', to: 'H' }, { id: 'l5', from: 'D', to: 'A' }, { id: 'l6', from: 'T', to: 'B' },
    { id: 'l7', from: 'B', to: 'X' }, { id: 'l8', from: 'W2', to: 'F' }, { id: 'l9', from: 'W', to: 'W2' }
  ];
  var calc = brainMoneyCompute(trip, tripLinks);
`);

test('a budget is every note joined to its wallet, however the arrows point', () => {
  const w = run(`calc.wallets.get('W')`);
  eq(w.spent, { lo: 1350, hi: 1370 }, 'spent: ticket + boat + "- 50" + snack (pointing in)');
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
  eq(run(`calc.notes.get('C').left`), { lo: 3830, hi: 3850 }, 'after "- 50", counted from its text');
  eq(run(`calc.notes.get('C').cost.auto`), true, 'from its text');
  eq(run(`calc.notes.get('H').left`), { lo: 4330, hi: 4350 }, 'after the refund comes in');
  eq(run(`calc.notes.get('D').left`), null, 'the snack points in: in the budget, no place on the way');
  eq(run(`calc.notes.get('D').walletId`), 'W', 'but it is the wallet\'s');
});

test('drawings, clocks and loose notes', () => {
  eq(run(`calc.notes.has('X')`), false, 'an arrow drawing never costs');
  eq(run(`calc.notes.has('T')`), false, 'a time range never costs');
  eq(run(`calc.notes.get('E').walletId`), null, 'a note with no links is in no budget');
});

test('a branch reads as "if I go this way"', () => {
  run(`
    var c2 = brainMoneyCompute([
      { id: 'W', wallet: { lo: 1000, hi: 1000 } },
      { id: 'bus', money: { lo: 300, hi: 300 } }, { id: 'plane', money: { lo: 800, hi: 800 } }
    ], [{ id: 'a', from: 'W', to: 'bus' }, { id: 'b', from: 'W', to: 'plane' }]);
  `);
  eq(run(`c2.notes.get('bus').left`), { lo: 700, hi: 700 }, 'bus way');
  eq(run(`c2.notes.get('plane').left`), { lo: 200, hi: 200 }, 'plane way');
  eq(run(`c2.wallets.get('W').left`), { lo: -100, hi: -100 }, 'the wallet counts both');
});

test('might run short, and short', () => {
  run(`
    var c3 = brainMoneyCompute([{ id: 'W', wallet: { lo: 1000, hi: 1000 } }, { id: 'n', money: { lo: 900, hi: 1200 } }],
      [{ id: 'a', from: 'W', to: 'n' }]);
  `);
  eq(run(`c3.wallets.get('W').left`), { lo: -200, hi: 100 }, 'left');
  eq(run(`brainMoneyTone(c3.wallets.get('W').left)`), 'risk', 'might run short');
  run(`brain.nodes = [{ id: 'W', wallet: { lo: 100, hi: 100, cur: '₱' } }, { id: 'n', money: { lo: 120, hi: 500 } }];
       brain.links = [{ id: 'a', from: 'W', to: 'n' }]; brainMoneyBeginRender();`);
  const html = run(`brainMoneyWalletHTML(brain.nodes[0])`);
  if (!html.includes('>Short by<') || !html.includes('>₱20 – 400<')) throw new Error('short by ₱20 – 400: ' + html);
  if (!html.includes('bmw-left is-short')) throw new Error('red when short');
});

test('the wallet as drawn: start, spent, expected left, the bar', () => {
  run(`brain.nodes = trip; brain.links = tripLinks; brainMoneyBeginRender();`);
  const html = run(`brainMoneyWalletHTML(trip[0])`);
  if (!html.includes('class="bmw-amt"') || !html.includes('>₱5,000</button>')) throw new Error('start amount');
  if (!html.includes('<span>Spent</span><b>₱1,350 – 1,370</b>')) throw new Error('spent');
  if (!html.includes('<span>Coming in</span><b>+₱500</b>')) throw new Error('coming in');
  if (!html.includes('>Expected left<') || !html.includes('>₱4,130 – 4,150<')) throw new Error('expected left');
  if (!html.includes('class="bmw-est"')) throw new Error('the estimates\' spread on the bar');
  if (/>\s+</.test(html)) throw new Error('whitespace between tags');
  run(`brain.nodes = [{ id: 'W0', wallet: { lo: 0, hi: 0, cur: '₱' } }]; brain.links = []; brainMoneyBeginRender();`);
  const empty = run(`brainMoneyWalletHTML(brain.nodes[0])`);
  if (!empty.includes('>₱0</button>') || empty.includes('bmw-bar')) throw new Error('a new wallet: ₱0, no bar');
});

test('the chip as drawn', () => {
  const chip = id => run(`brainMoneyChipHTML(calc.notes.get('${id}'))`);
  const b = chip('B');
  if (!b.includes('<span class="bmc-cost">−₱100 – 120</span>') || !b.includes('<span class="bmc-left is-ok">₱3,880 – 3,900 left</span>')) throw new Error('boat chip: ' + b);
  if (!b.includes('(an estimate)')) throw new Error('says it is an estimate');
  const c = chip('C');
  if (c.includes('bmc-cost') || !c.includes('₱3,830 – 3,850 left')) throw new Error('a note that says its amount shows only the balance: ' + c);
  const h = chip('H');
  if (!h.includes('<span class="bmc-cost is-in">+₱500</span>')) throw new Error('money in: ' + h);
  const e = chip('E');
  if (!e.includes('class="bmc is-loose"') || e.includes('bmc-left')) throw new Error('loose: ' + e);
  eq(run(`brainMoneyChipHTML({ walletId: 'W', cost: { lo: 50, hi: 50, auto: true }, left: null, cur: '₱' })`), '', 'nothing to add');
});

test('Spend / Add steps count like costs and are never given one', () => {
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
  eq(run(`sc.notes.get('S2').cost.step`), true, 'marked as a step');
  eq(run(`sc.notes.has('S0')`), false, 'a step with no amount yet costs nothing');
  eq(run(`sc.wallets.get('W').left`), { lo: 4180, hi: 4200 }, 'the wallet');
  eq(run(`_bmCostable(steps[1])`), false, 'a step has no Cost box: its amount is its own');
  eq(run(`_bmCostable(steps[5])`), true, 'a plain note does');
  // A step that also has a stray cost: its own amount wins.
  eq(run(`brainMoneyCostOf({ id: 'z', cash: { lo: 50, hi: 50 }, money: { lo: 999, hi: 999 } }).lo`), 50, 'the step\'s amount wins');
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

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
