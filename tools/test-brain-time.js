/* Tests for the Brain time object (js/visualization/brain-time.js):
   - 12-hour time both ways, lengths (past midnight too) and how they are written;
   - each wheel turns on its own and wraps (hour 1-12, tens 0-5, ones 0-9, AM/PM);
   - typing a time, "530a" and the two-digit hours 10-12;
   - which notes a time object times (a link either way, totals, the same pair once);
   - brainTimeSync: a linked note gets a task of that length, keeps its timer's
     place, loses a stale check mark, a running timer goes on with the new
     length, and a task of the right length is left alone.
   Run: node tools/test-brain-time.js */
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

const timers = [];
const ctx = vm.createContext({
  console, Map, Set, Math, JSON, String, Number, Object, Array, Date,
  performance: { now: () => 0 },
  setTimeout: (fn) => { timers.push(fn); return timers.length; },
  clearTimeout: () => {},
  document: { addEventListener() {}, querySelector: () => null, body: { dataset: { route: 'home' } } },
  window: {},
  BRAIN_PORTLESS: new Set(['arrow', 'double', 'line', 'timeline']),
  brain: { nodes: [], links: [] }
});
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/visualization/brain-time.js'), 'utf8'), ctx, { filename: 'brain-time.js' });
const run = (src) => vm.runInContext(src, ctx);
const T = (h, m, ap) => run(`brainTimeFrom12(${h}, ${m}, '${ap}')`);

test('12-hour time round-trips for every minute of the day', () => {
  for (let m = 0; m < 1440; m++) {
    const t = run(`brainTime12(${m})`);
    if (t.h < 1 || t.h > 12) throw new Error('hour ' + t.h + ' at ' + m);
    const back = T(t.h, t.m, t.ap);
    if (back !== m) throw new Error(m + ' came back as ' + back);
  }
  eq(run('brainTimeLabel(0)'), '12:00 AM', 'midnight');
  eq(run('brainTimeLabel(720)'), '12:00 PM', 'noon');
  eq(run('brainTimeLabel(330)'), '5:30 AM', '5:30 AM');
  eq(run('brainTimeLabel(1425)'), '11:45 PM', '11:45 PM');
});

test('lengths, past midnight included, and how they are written', () => {
  eq(run(`brainTimeDur({ from: ${T(5, 30, 'AM')}, to: ${T(10, 0, 'AM')} })`), 270, '5:30 AM -> 10:00 AM');
  eq(run(`brainTimeFmtDur(270)`), '4h 30m', '270 min');
  eq(run(`brainTimeDur({ from: ${T(10, 0, 'PM')}, to: ${T(2, 0, 'AM')} })`), 240, '10 PM -> 2 AM');
  eq(run(`brainTimeDur({ from: 600, to: 600 })`), 0, 'same time');
  eq(run(`brainTimeFmtDur(45)`), '45m', '45');
  eq(run(`brainTimeFmtDur(240)`), '4h', '240');
  eq(run(`brainTimeFmtDur(0)`), '0m', '0');
});

test('each wheel turns on its own and wraps', () => {
  const step = (mins, part, dir) => run(`brainTimeLabel(brainTimeStep(${mins}, '${part}', ${dir}))`);
  eq(step(T(11, 30, 'AM'), 'h', 1), '12:30 AM', '11 up is 12, AM kept');
  eq(step(T(12, 30, 'AM'), 'h', 1), '1:30 AM', '12 up is 1');
  eq(step(T(1, 30, 'PM'), 'h', -1), '12:30 PM', '1 down is 12');
  eq(step(T(5, 54, 'AM'), 'mt', 1), '5:04 AM', 'tens 5 up is 0, ones kept, hour kept');
  eq(step(T(5, 4, 'AM'), 'mt', -1), '5:54 AM', 'tens 0 down is 5');
  eq(step(T(5, 39, 'AM'), 'mo', 1), '5:30 AM', 'ones 9 up is 0, tens kept');
  eq(step(T(5, 30, 'AM'), 'mo', -1), '5:39 AM', 'ones 0 down is 9');
  eq(step(T(5, 30, 'AM'), 'ap', 1), '5:30 PM', 'AM flips to PM');
  eq(step(T(5, 30, 'PM'), 'ap', -1), '5:30 AM', 'PM flips to AM');
});

test('typing "530a" on the start sets 5:30 AM, one wheel after another', () => {
  let mins = T(9, 15, 'PM');
  let part = 'h';
  for (const key of ['5', '3', '0', 'a']) {
    const out = run(`brainTimeType(${mins}, '${part}', '${key}', null)`);
    if (!out) throw new Error('key ' + key + ' refused on ' + part);
    mins = out.mins;
    if (out.next) part = out.next;
  }
  eq(run(`brainTimeLabel(${mins})`), '5:30 AM', 'typed');
});

test('two-digit hours: 1 then 0-2 is 10-12; 0 and a tens over 5 are refused', () => {
  const one = run(`brainTimeType(${T(4, 0, 'PM')}, 'h', '1', null)`);
  eq([run(`brainTimeLabel(${one.mins})`), one.next], ['1:00 PM', null], 'first 1 waits');
  const twelve = run(`brainTimeType(${one.mins}, 'h', '2', 1)`);
  eq([run(`brainTimeLabel(${twelve.mins})`), twelve.next], ['12:00 PM', 'mt'], '1 then 2');
  const seven = run(`brainTimeType(${one.mins}, 'h', '7', 1)`);
  eq(run(`brainTimeLabel(${seven.mins})`), '7:00 PM', '1 then 7 is 7');
  eq(run(`brainTimeType(600, 'h', '0', null)`), null, '0 hour');
  eq(run(`brainTimeType(600, 'mt', '7', null)`), null, 'tens 7');
  eq(run(`brainTimeType(600, 'ap', '3', null)`), null, 'digit on AM/PM');
  eq(run(`brainTimeLabel(brainTimeType(${T(8, 0, 'AM')}, 'mt', 'p', null).mins)`), '8:00 PM', 'P on any wheel');
});

test('a new clock starts at the next half hour, one hour long', () => {
  const at = (h, m) => run(`(() => { const t = brainTimeDefault(new Date(2026, 11, 12, ${h}, ${m}).getTime()); return brainTimeLabel(t.from) + ' - ' + brainTimeLabel(t.to); })()`);
  eq(at(19, 32), '8:00 PM - 9:00 PM', '7:32 PM');
  eq(at(7, 0), '7:30 AM - 8:30 AM', '7:00 AM');
  eq(at(23, 45), '12:00 AM - 1:00 AM', '11:45 PM');
  eq(at(23, 15), '11:30 PM - 12:30 AM', '11:15 PM');
});

test('which notes a time object times', () => {
  run(`
    var _nodes = [
      { id: 'c1', time: { from: 330, to: 600 } },          // 5:30 AM - 10:00 AM, 270
      { id: 'c2', time: { from: 1320, to: 120 } },         // 10 PM - 2 AM, 240
      { id: 'n1' }, { id: 'n2' }, { id: 'arrow', shape: 'arrow' }, { id: 'n3' }
    ];
    var _links = [
      { id: 'l1', from: 'c1', to: 'n1' },                  // clock -> note
      { id: 'l2', from: 'n2', to: 'c1' },                  // note -> clock counts too
      { id: 'l3', from: 'c2', to: 'n2' },                  // a second clock adds up
      { id: 'l4', from: 'c1', to: 'n2' },                  // the same pair again: once
      { id: 'l5', from: 'c1', to: 'arrow' },               // a drawing is not timed
      { id: 'l6', from: 'c1', to: 'c2' },                  // nor another clock
      { id: 'l7', from: 'n1', to: 'n3' }                   // plain notes are nothing to it
    ];
  `);
  const totals = run('[...brainTimeTotals(_nodes, _links)]');
  eq(totals, [['n1', 270], ['n2', 510]], 'totals');
});

test('brainTimeSync gives linked notes a task of that length', () => {
  run(`
    brain.nodes = [
      { id: 'c1', time: { from: 330, to: 600 } },
      { id: 'n1', checked: true },
      { id: 'n2', task: { dur: 300, state: 'running', endsAt: 99, pos: { x: 5, y: -40 } } },
      { id: 'n3', task: { dur: 16200, state: 'running', endsAt: 77 } },
      { id: 'n4' }
    ];
    brain.links = [
      { id: 'a', from: 'c1', to: 'n1' }, { id: 'b', from: 'n2', to: 'c1' }, { id: 'c', from: 'c1', to: 'n3' }
    ];
  `);
  const NOON = new Date(2026, 11, 13, 12, 0).getTime();   // outside 5:30-10:00 AM
  const changed = run(`brainTimeSync(${NOON})`);
  eq(changed.map(c => c.id), ['n1', 'n2'], 'changed notes');
  eq(run(`brain.nodes.find(n => n.id === 'n1').task`), { dur: 16200, state: 'idle' }, 'n1 task');
  eq(run(`'checked' in brain.nodes.find(n => n.id === 'n1')`), false, 'a stale check goes');
  // A running timer goes on with the new length (its old end long past: it ends now), and keeps its place.
  eq(run(`brain.nodes.find(n => n.id === 'n2').task`), { dur: 16200, state: 'running', endsAt: NOON, pos: { x: 5, y: -40 } }, 'n2 keeps going and keeps its timer place');
  eq(run(`brain.nodes.find(n => n.id === 'n3').task`), { dur: 16200, state: 'running', endsAt: 77 }, 'right length: left running');
  eq(run(`'task' in brain.nodes.find(n => n.id === 'n4')`), false, 'unlinked note untouched');
  eq(run(`brainTimeSync(${NOON}).length`), 0, 'a second pass changes nothing');
  eq(run(`brain.nodes.find(n => n.id === 'c1').task`), undefined, 'the clock is never a task');
});

test('a zero-length range sets nothing', () => {
  run(`
    brain.nodes = [{ id: 'c1', time: { from: 600, to: 600 } }, { id: 'n1' }];
    brain.links = [{ id: 'a', from: 'c1', to: 'n1' }];
  `);
  eq(run('brainTimeSync().length'), 0, 'changes');
  eq(run(`'task' in brain.nodes[1]`), false, 'no task');
});

test('the clock draws only the two faces and the length between them', () => {
  run(`
    brain.nodes = [{ id: 'c1', commentContent: 'old label', time: { from: 330, to: 600 } }, { id: 'n1' }];
    brain.links = [{ id: 'a', from: 'c1', to: 'n1' }];
  `);
  const html = run('brainTimeBodyHTML(brain.nodes[0])');
  const val = (end, part) => {
    const m = html.match(new RegExp(`data-end="${end}" data-part="${part}"[^>]*aria-valuenow="(\\d+)"`));
    return m && +m[1];
  };
  eq([val('from', 'h'), val('from', 'mt'), val('from', 'mo')], [5, 3, 0], 'start digits');
  eq([val('to', 'h'), val('to', 'mt'), val('to', 'mo')], [10, 0, 0], 'end digits');
  if (!html.includes('<i class="btm-lead">0</i><i>5</i>')) throw new Error('hour 5 is drawn 05, two glyphs, a dim 0');
  const ten = run(`brainTimeBodyHTML({ id: 'c4', time: { from: 600, to: 660 } })`);
  if (!ten.includes('<span class="btm-roll"><i>1</i><i>0</i></span>')) throw new Error('hour 10 is two glyphs, neither dim');
  if (!/data-end="from" data-part="ap"[^>]*aria-checked="false"/.test(html)) throw new Error('start is AM');
  const order = ['data-end="from"', 'class="btm-mid"', 'data-end="to"'].map(x => html.indexOf(x));
  if (order.some(i => i < 0) || !(order[0] < order[1] && order[1] < order[2])) throw new Error('start, length, end in that order');
  if (!/class="btm-dur"[^>]*>4h 30m</.test(html)) throw new Error('length 4h 30m');
  if (!html.includes('title="5:30 AM to 10:00 AM"')) throw new Error('the length says what it spans');
  for (const gone of ['old label', 'btm-head', 'btm-track', 'btm-foot', 'Timing']) {
    if (html.includes(gone)) throw new Error('no longer drawn: ' + gone);
  }
  if (html.includes('btm-night')) throw new Error('not past midnight');
  if (/>\s+</.test(html)) throw new Error('whitespace between tags would show in the note (pre-wrap)');
  const night = run(`brainTimeBodyHTML({ id: 'c2', time: { from: 1320, to: 120 } })`);
  if (!/class="btm-dur"[^>]*><span class="btm-night">/.test(night) || !night.includes('</span>4h</span>')) throw new Error('past midnight: a moon, then 4h');
  const zero = run(`brainTimeBodyHTML({ id: 'c3', time: { from: 600, to: 600 } })`);
  if (!zero.includes('btm-dur is-zero') || !zero.includes('>0m<')) throw new Error('same time: 0m, dimmed');
});

test('under the clock: Now, Starts in, Ended, through midnight', () => {
  const at = (from, to, now) => run(`brainTimeNow({ from: ${from}, to: ${to} }, ${now})`);
  eq(at(540, 810, 600), { state: 'now', text: 'Now · 3h 30m left' }, '9 AM-1:30 PM at 10 AM');
  eq(at(540, 810, 500), { state: 'soon', text: 'Starts in 40m' }, 'within the hour');
  eq(at(540, 810, 300), { state: 'later', text: 'Starts in 4h' }, 'later today');
  eq(at(540, 810, 930), { state: 'done', text: 'Ended 2h ago' }, 'after it ends');
  eq(at(540, 810, 810), { state: 'done', text: 'Ended 0m ago' }, 'the minute it ends');
  eq(at(1320, 120, 1380), { state: 'now', text: 'Now · 3h left' }, '10 PM-2 AM at 11 PM');
  eq(at(1320, 120, 60), { state: 'now', text: 'Now · 1h left' }, '10 PM-2 AM at 1 AM');
  eq(at(1320, 120, 180), { state: 'done', text: 'Ended 1h ago' }, 'just after, the next morning');
  eq(at(1320, 120, 1260), { state: 'soon', text: 'Starts in 1h' }, 'just before');
  eq(at(600, 600, 0), null, 'a zero-length range says nothing');
  const html = run(`brainTimeBodyHTML({ id: 'c5', time: { from: 0, to: 1439 } })`);
  if (!/<\/div><div class="btm-now is-(now|done)">/.test(html)) throw new Error('drawn after the clock: ' + html.slice(-80));
  if (/>\s+</.test(html)) throw new Error('whitespace between tags');
});

test('a new clock follows on from the last one pressed or changed', () => {
  const lbl = r => run(`brainTimeLabel(${r.from})`) + '-' + run(`brainTimeLabel(${r.to})`);
  eq(lbl(run(`brainTimeAfter({ from: ${T(3, 40, 'PM')}, to: ${T(4, 0, 'PM')} })`)), '4:00 PM-4:20 PM', 'from its end, as long');
  eq(lbl(run(`brainTimeAfter({ from: ${T(11, 0, 'PM')}, to: ${T(11, 30, 'PM')} })`)), '11:30 PM-12:00 AM', 'up to midnight');
  eq(lbl(run(`brainTimeAfter({ from: ${T(10, 0, 'PM')}, to: ${T(2, 0, 'AM')} })`)), '2:00 AM-6:00 AM', 'after a night range');
  eq(lbl(run(`brainTimeAfter({ from: 600, to: 600 })`)), '10:00 AM-11:00 AM', 'no length: an hour');
  ctx._clocks = [
    { id: 'a', time: { from: T(3, 0, 'PM'), to: T(3, 20, 'PM') } },
    { id: 'n', commentContent: 'note' },
    { id: 'b', time: { from: T(3, 20, 'PM'), to: T(3, 40, 'PM') } }
  ];
  eq(lbl(run(`brainTimeNewRange(_clocks, 'a')`)), '3:20 PM-3:40 PM', 'the one last pressed');
  eq(lbl(run(`brainTimeNewRange(_clocks, null)`)), '3:40 PM-4:00 PM', 'none pressed: the newest');
  eq(lbl(run(`brainTimeNewRange(_clocks, 'gone')`)), '3:40 PM-4:00 PM', 'the pressed one is gone: the newest');
  eq(lbl(run(`brainTimeNewRange(_clocks, 'n')`)), '3:40 PM-4:00 PM', 'a note is not a clock');
  const d = new Date(2026, 11, 13, 3, 13).getTime();
  eq(lbl(run(`brainTimeNewRange([], null, ${d})`)), '3:30 AM-4:30 AM', 'no clock yet: the next half hour');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
