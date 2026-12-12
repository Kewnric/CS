/* Tests for the Brain Task card (js/visualization/brain-todo.js):
   - due words: "Due in 40m", "Due today 5:00 PM", "Due tomorrow 9:00 AM",
     "Overdue · 2h", done; spans; 12-hour clock;
   - the due popover's quick picks (only those still ahead; next Monday);
   - status: to do / doing (marked, timer running or paused) / done;
   - steps: added one per line, capped, cleaned; ticked, removed;
   - a note turned into a card: title, steps from a list, details; same id,
     timer and check; objects and pictured notes stay as they are;
   - the Tasks panel's groups and order; the views;
   - due reminders: only due, not done, not announced; recent or not;
   - the card as drawn (no whitespace between tags, words escaped);
   - every change one undo step and one save; no change, neither;
   - done by hand finishes the timer and starts what its arrows lead to;
   - brain-tasks.js: a timer change keeps a card done; no floating pill;
   - its words for search, names and the panel (brain-labels.js);
   - leftover time handed on (carry): idle, running and paused next tasks,
     off, never started, nothing to take it; the setting kept, its undo;
   - the due picker: parts, ranges, one box to a field (typing, leaving one
     half typed), the wheel and arrows, the month calendar, pasting, the
     line by Set.
   Run: node tools/test-brain-todo.js */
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
function ok(v, what) { if (!v) throw new Error(what); }

let seq = 0;
const ctx = vm.createContext({
  console, Map, Set, Math, JSON, String, Number, Object, Array, RegExp, Date, Intl,
  performance: { now: () => 0 },
  setTimeout: () => 0, clearTimeout: () => {},
  localStorage: { getItem: () => null, setItem() {} },
  document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, body: { dataset: {} } },
  window: { addEventListener() {}, removeEventListener() {} },
  generateId: () => 'id' + (++seq),
  escapeHTML: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  brain: { nodes: [], links: [], versions: [] },
  viz: { activeModule: 'brain' },
  undos: 0, saves: 0
});
vm.runInContext(`function brainPushUndo() { undos++; } function brainSaveCurrentVersion() { saves++; }
  var renders = 0, toasts = [], pulses = 0, _brainCheckPop = null;
  function brainRenderCanvas() { renders++; } function toast(m) { toasts.push(m); }
  function brainHideAllMenus() {} function brainTaskPulses(s) { pulses += s.length; }
  const BRAIN_PORTLESS = new Set(['arrow', 'double', 'line', 'timeline']);
  const BRAIN_SHAPES = [['arrow', 'Arrow'], ['rect', 'Rectangle']];`, ctx);
const load = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
load('js/visualization/brain-tasks.js');
load('js/visualization/brain-todo.js');
load('js/visualization/brain-labels.js');
const run = src => vm.runInContext(src, ctx);
run('brainTaskPulses = function (s) { pulses += s.length; };');   // brain-tasks.js's own draws on the page
const reset = () => run('undos = 0; saves = 0; renders = 0; pulses = 0; toasts = [];');

// Saturday, December 12, 2026, 2:00 PM local time.
const NOW = new Date(2026, 11, 12, 14, 0, 0, 0).getTime();
ctx.NOW = NOW;
const at = (d, h, m) => new Date(2026, 11, 12 + d, h, m || 0, 0, 0).getTime();
ctx.at = at;

test('spans and the clock', () => {
  eq(run(`brainTodoSpan(5 * 60000)`), '5m', 'minutes');
  eq(run(`brainTodoSpan(80 * 60000)`), '1h 20m', 'an hour and some');
  eq(run(`brainTodoSpan(5 * 3600000)`), '5h', 'hours');
  eq(run(`brainTodoSpan(3 * 86400000)`), '3d', 'days');
  eq(run(`_btkClock(new Date(2026, 0, 1, 0, 5))`), '12:05 AM', 'midnight');
  eq(run(`_btkClock(new Date(2026, 0, 1, 12, 0))`), '12:00 PM', 'noon');
  eq(run(`_btkClock(new Date(2026, 0, 1, 17, 30))`), '5:30 PM', 'evening, 12-hour');
});

test('when it is due, in words', () => {
  eq(run(`brainTodoWhen(at(0, 17), NOW)`), 'today 5:00 PM', 'today');
  eq(run(`brainTodoWhen(at(1, 9), NOW)`), 'tomorrow 9:00 AM', 'tomorrow');
  eq(run(`brainTodoWhen(at(-1, 9), NOW)`), 'yesterday 9:00 AM', 'yesterday');
  eq(run(`brainTodoWhen(at(4, 9), NOW)`), 'Wed 9:00 AM', 'this week by its day');
  eq(run(`brainTodoWhen(at(8, 9), NOW)`), 'Dec 20, 9:00 AM', 'later by its date');
  eq(run(`brainTodoWhen(new Date(2027, 0, 3, 9, 0).getTime(), NOW)`), 'Jan 3, 2027, 9:00 AM', 'another year names it');
});

test('the due chip', () => {
  eq(run(`brainTodoDue(0, NOW, false)`), null, 'no date, no chip');
  eq(run(`brainTodoDue(NOW + 40 * 60000, NOW, false)`), { state: 'soon', text: 'Due in 40m' }, 'within the hour');
  eq(run(`brainTodoDue(NOW + 20000, NOW, false)`), { state: 'soon', text: 'Due in 1m' }, 'seconds away still reads a minute');
  eq(run(`brainTodoDue(at(0, 17), NOW, false)`), { state: 'today', text: 'Due today 5:00 PM' }, 'later today');
  eq(run(`brainTodoDue(at(1, 9), NOW, false)`), { state: 'later', text: 'Due tomorrow 9:00 AM' }, 'a later day');
  eq(run(`brainTodoDue(NOW - 2 * 3600000, NOW, false)`), { state: 'over', text: 'Overdue · 2h' }, 'past due');
  eq(run(`brainTodoDue(NOW - 2 * 3600000, NOW, true)`), { state: 'done', text: 'Was due today 12:00 PM' }, 'done is never overdue');
});

test('quick picks are only those still ahead', () => {
  const afternoon = run(`brainTodoQuick(NOW)`);
  eq(afternoon.map(q => q.k), ['hour', 'today', 'tonight', 'tomorrow', 'week'], 'at 2:00 PM');
  eq(afternoon[0].t, NOW + 3600000, 'in an hour, on the 5-minute mark');
  eq(afternoon.find(q => q.k === 'tomorrow').t, at(1, 9), 'tomorrow 9:00 AM');
  eq(afternoon.find(q => q.k === 'week').t, at(2, 9), 'next Monday from a Saturday');
  eq(run(`brainTodoQuick(at(0, 22)).map(q => q.k)`), ['hour', 'tomorrow', 'week'], 'at 10:00 PM, today and tonight are gone');
  eq(run(`brainTodoQuick(at(2, 8)).find(q => q.k === 'week').t`), at(9, 9), 'on a Monday, the one after');
  eq(run(`brainTodoQuick(NOW + 7 * 60000)[0].t`), NOW + 70 * 60000, '2:07 PM rounds up to 3:10 PM');
});

test('status', () => {
  eq(run(`brainTodoStatus({ todo: { title: 'a' } })`), 'todo', 'fresh');
  eq(run(`brainTodoStatus({ todo: { title: 'a', doing: true } })`), 'doing', 'marked doing');
  eq(run(`brainTodoStatus({ todo: { title: 'a' }, task: { dur: 60, state: 'running' } })`), 'doing', 'timer running');
  eq(run(`brainTodoStatus({ todo: { title: 'a' }, task: { dur: 60, state: 'paused' } })`), 'doing', 'timer paused');
  eq(run(`brainTodoStatus({ todo: { title: 'a', doing: true }, checked: true })`), 'done', 'done wins');
});

test('steps: one per line, cleaned, capped', () => {
  run(`var td = { title: 'Pack' }; var n1 = brainTodoAddSubs(td, '  Shirt  \\n\\nPants\\n  ');`);
  eq(run(`n1`), 2, 'two went in');
  eq(run(`td.subs.map(s => s.t)`), ['Shirt', 'Pants'], 'trimmed, blank lines dropped');
  eq(run(`new Set(td.subs.map(s => s.id)).size`), 2, 'each its own id');
  eq(run(`brainTodoAddSubs(td, '')`), 0, 'nothing adds nothing');
  eq(run(`brainTodoAddSubs(td, 'x'.repeat(300)) && td.subs[2].t.length`), 200, 'a long one is cut');
  run(`var big = { title: 'b', subs: Array.from({ length: 99 }, (_, k) => ({ id: 's' + k, t: 'x' })) };`);
  eq(run(`brainTodoAddSubs(big, 'a\\nb\\nc')`), 1, 'only up to 100');
  run(`var none = { title: 'c' }; brainTodoAddSubs(none, '   ');`);
  eq(run(`'subs' in none`), false, 'no empty list left behind');
  eq(run(`brainTodoSubStats({ subs: [{ ok: true }, {}, { ok: true }] })`), { total: 3, ok: 2 }, 'the count');
});

test('a note read as a task', () => {
  const t = run(`brainTodoFromText('# Study for finals\\nChapter 4 and 5\\n- Read notes\\n* Do problems\\n[x] Buy pens\\n1. Sleep early\\n\\nRoom 204')`);
  eq(t.title, 'Study for finals', 'the first line, heading marks gone');
  eq(t.subs.map(s => s.t), ['Read notes', 'Do problems', 'Buy pens', 'Sleep early'], 'the list');
  eq(t.subs.map(s => !!s.ok), [false, false, true, false], 'a ticked one stays ticked');
  eq(t.note, 'Chapter 4 and 5\n\nRoom 204', 'the rest is details');
  eq(run(`brainTodoFromText('')`), { title: 'Task' }, 'an empty note');
  eq(run(`brainTodoFromText('Just one line')`), { title: 'Just one line' }, 'one line');
});

test('turning notes into Task cards', () => {
  reset();
  run(`brain.nodes = [
    { id: 'n1', commentContent: 'Essay\\n- outline\\n- draft', task: { dur: 1500, state: 'running', endsAt: 1 }, checked: true, color: '#f00', codeLang: 'c' },
    { id: 'n2', commentContent: 'With picture', images: [{ src: 'media:x' }] },
    { id: 'n3', pack: { name: 'Bag', items: [] }, commentContent: '' },
    { id: 'n4', commentContent: 'Already', todo: { title: 'Already' } }
  ]; var made = brainTodoConvert(brain.nodes);`);
  eq(run(`made`), 1, 'only the plain note');
  eq(run(`[brain.nodes[0].todo.title, brain.nodes[0].todo.subs.map(s => s.t), brain.nodes[0].todo.doing]`), ['Essay', ['outline', 'draft'], true], 'title, steps, doing while its timer runs');
  eq(run(`[brain.nodes[0].id, brain.nodes[0].commentContent, brain.nodes[0].task.dur, brain.nodes[0].checked, brain.nodes[0].color, 'codeLang' in brain.nodes[0]]`), ['n1', '', 1500, true, '#f00', false], 'same id, timer, check and colour; no text');
  eq(run(`'todo' in brain.nodes[1]`), false, 'a pictured note stays a note');
  eq(run(`toasts.length`), 1, 'and says why');
  eq(run(`'todo' in brain.nodes[2]`), false, 'a bag stays a bag');
  eq(run(`[undos, saves]`), [1, 1], 'one undo step, one save');
  reset();
  eq(run(`brainTodoConvert([brain.nodes[2]])`), 0, 'nothing to turn');
  eq(run(`[undos, saves]`), [0, 0], 'no undo, no save');
});

test('changes: one undo step and one save each; none when nothing changes', () => {
  reset();
  run(`brain.nodes = [{ id: 't1', commentContent: '', todo: { title: 'Run', due: 5, dueSeen: 5, subs: [{ id: 'a', t: 'warm up' }, { id: 'b', t: 'run' }] } }];`);
  run(`brainTodoCyclePri('t1')`);
  eq(run(`brain.nodes[0].todo.pri`), 1, 'low');
  run(`brainTodoCyclePri('t1'); brainTodoCyclePri('t1')`);
  eq(run(`brain.nodes[0].todo.pri`), 3, 'high');
  run(`brainTodoCyclePri('t1')`);
  eq(run(`'pri' in brain.nodes[0].todo`), false, 'back to none');
  eq(run(`[undos, saves]`), [4, 4], 'four changes');
  reset();
  run(`brainTodoSetDue('t1', at(1, 9) + 25000)`);
  eq(run(`[brain.nodes[0].todo.due, 'dueSeen' in brain.nodes[0].todo]`), [at(1, 9), false], 'to the minute; a new time is announced again');
  eq(run(`brainTodoSetDue('t1', at(1, 9))`), false, 'the same time');
  run(`brainTodoSetDue('t1', 0)`);
  eq(run(`'due' in brain.nodes[0].todo`), false, 'cleared');
  eq(run(`[undos, saves]`), [2, 2], 'two changes, not three');
  reset();
  run(`brainTodoToggleSub('t1', 'a')`);
  eq(run(`brain.nodes[0].todo.subs[0].ok`), true, 'ticked');
  run(`brainTodoToggleSub('t1', 'a')`);
  eq(run(`'ok' in brain.nodes[0].todo.subs[0]`), false, 'unticked, no false left');
  eq(run(`brainTodoToggleSub('t1', 'zz')`), false, 'no such step');
  run(`brainTodoRemoveSub('t1', 'a'); brainTodoRemoveSub('t1', 'b')`);
  eq(run(`'subs' in brain.nodes[0].todo`), false, 'the last one gone takes the list');
  eq(run(`[undos, saves]`), [4, 4], 'four changes');
  reset();
  run(`_btkAddSubs('t1', 'a\\nb'); _btkAddSubs('t1', '   ');`);
  eq(run(`brain.nodes[0].todo.subs.map(s => s.t)`), ['a', 'b'], 'pasted lines');
  eq(run(`[undos, saves]`), [1, 1], 'one step for the pair, none for blanks');
  eq(run(`brainTodoCyclePri('nope')`), false, 'no such card');
});

test('done by hand: the timer ends and the next task starts', () => {
  reset();
  run(`brain.nodes = [
    { id: 'a', commentContent: '', todo: { title: 'A', doing: true }, task: { dur: 600, state: 'running', endsAt: Date.now() + 1e6 } },
    { id: 'b', commentContent: '', todo: { title: 'B' }, task: { dur: 300, state: 'idle' } },
    { id: 'c', commentContent: '', todo: { title: 'C' } }
  ]; brain.links = [{ id: 'l1', from: 'a', to: 'b' }, { id: 'l2', from: 'a', to: 'c' }];`);
  eq(run(`brainTodoSetDone('a', true)`), true, 'done');
  eq(run(`[brain.nodes[0].checked, brain.nodes[0].checkedAt > 0, brain.nodes[0].task.state, 'doing' in brain.nodes[0].todo]`), [true, true, 'done', false], 'checked, timer done, no longer doing');
  eq(run(`[brain.nodes[1].task.state, brainTodoStatus(brain.nodes[1])]`), ['running', 'doing'], 'the next card started');
  eq(run(`pulses`), 1, 'one pulse, to the one with a timer');
  eq(run(`[undos, saves]`), [1, 1], 'one undo step, one save');
  eq(run(`brainTodoSetDone('a', true)`), false, 'already done');
  run(`brain.nodes[0].todo.doing = true; brainTodoSetDone('a', false)`);
  eq(run(`['checked' in brain.nodes[0], brain.nodes[0].task.state, brainTodoStatus(brain.nodes[0])]`), [false, 'idle', 'todo'], 'unticked: timer ready again, back to to do');
});

test('the status chip moves it along', () => {
  reset();
  run(`brain.nodes = [{ id: 's', commentContent: '', todo: { title: 'S' } }]; brain.links = [];`);
  run(`brainTodoAdvance('s')`);
  eq(run(`brainTodoStatus(brain.nodes[0])`), 'doing', 'to do → doing');
  run(`brainTodoAdvance('s')`);
  eq(run(`brainTodoStatus(brain.nodes[0])`), 'done', 'doing → done');
  run(`brainTodoAdvance('s')`);
  eq(run(`brainTodoStatus(brain.nodes[0])`), 'todo', 'done → to do');
});

test('the Tasks panel: groups, order, views', () => {
  const list = [
    { n: { id: '1', todo: { title: 'late', due: NOW - 3600000 } } },
    { n: { id: '2', todo: { title: 'later today', due: at(0, 20) } } },
    { n: { id: '3', todo: { title: 'soon today', due: at(0, 15), pri: 1 } } },
    { n: { id: '4', todo: { title: 'next week', due: at(7, 9) } } },
    { n: { id: '5', todo: { title: 'someday' }, createdAt: 2 } },
    { n: { id: '6', todo: { title: 'urgent someday', pri: 3 }, createdAt: 3 } },
    { n: { id: '7', todo: { title: 'old done' }, checked: true, checkedAt: 10 } },
    { n: { id: '8', todo: { title: 'new done', due: NOW - 1 }, checked: true, checkedAt: 20 } }
  ];
  ctx.LIST = list;
  const g = run(`brainTodoGroups(LIST, NOW, 'all')`);
  eq(g.map(x => x.key), ['over', 'today', 'soon', 'nodate', 'done'], 'all five');
  eq(g.map(x => x.items.map(i => i.n.id)), [['1'], ['3', '2'], ['4'], ['6', '5'], ['8', '7']], 'by due, by priority, newest done first');
  eq(run(`brainTodoGroups(LIST, NOW, 'open').map(x => x.key)`), ['over', 'today', 'soon', 'nodate'], 'open hides done');
  eq(run(`brainTodoGroups(LIST, NOW, 'today').map(x => x.key)`), ['over', 'today'], 'today is overdue and today');
  eq(run(`brainTodoGroups(LIST, NOW, 'done').map(x => x.key)`), ['done'], 'done only');
  eq(run(`brainTodoGroups([], NOW, 'all')`), [], 'no tasks, no groups');
});

test('due reminders', () => {
  const list = [
    { n: { todo: { title: 'now', due: NOW - 1000 } } },
    { n: { todo: { title: 'long ago', due: NOW - 3 * 3600000 } } },
    { n: { todo: { title: 'said', due: NOW - 1000, dueSeen: NOW - 1000 } } },
    { n: { todo: { title: 'done', due: NOW - 1000 }, checked: true } },
    { n: { todo: { title: 'ahead', due: NOW + 60000 } } },
    { n: { todo: { title: 'moved', due: NOW - 500, dueSeen: NOW - 9000 } } }
  ];
  ctx.LIST = list;
  eq(run(`brainTodoDueNow(LIST, NOW).map(x => [x.n.todo.title, x.recent])`), [['now', true], ['long ago', false], ['moved', true]], 'due, not done, not said yet; a time passed while closed is not announced');
});

test('the card as drawn', () => {
  run(`var card = { id: 'd', commentContent: '', todo: { title: 'Fix <b>bug</b>', note: 'In "main.c"', pri: 3, due: Date.now() - 3600000, subs: [{ id: 'x', t: 'repro', ok: true }, { id: 'y', t: 'patch' }] }, task: { dur: 1500, state: 'idle' } };`);
  const html = run(`brainTodoBodyHTML(card)`);
  ok(!/>\s+</.test(html), 'no whitespace between tags (comment content is pre-wrap)');
  ok(html.includes('Fix &lt;b&gt;bug&lt;/b&gt;'), 'the title is escaped');
  ok(html.includes('In &quot;main.c&quot;'), 'details escaped');
  ok(/class="btk is-todo pri-3 is-over"/.test(html), 'root: to do, high, overdue');
  ok(html.includes('btk-due btk-ctl is-over') && html.includes('Overdue · 1h'), 'the overdue chip');
  ok(html.includes('1 / 2'), 'the step count');
  ok(html.includes('class="btk-timer" data-state="idle"') && html.includes('25:00') && html.includes('>25m<'), 'the timer row');
  ok(!html.includes('btk-addtimer'), 'no Add timer button when it has one');
  run(`delete card.task; card.checked = true;`);
  const done = run(`brainTodoBodyHTML(card)`);
  ok(/class="btk is-done pri-3"/.test(done), 'done is never overdue');
  ok(done.includes('aria-checked="true"') && done.includes('btk-addtimer'), 'ticked; offers a timer');
  ok(run(`brainTodoBodyHTML({ id: 'e', todo: { title: '' } })`).includes('>Due date<'), 'no date: a button to set one');
});

test('brain-tasks.js and Task cards', () => {
  reset();
  run(`brain.nodes = [{ id: 'k', commentContent: '', todo: { title: 'K' }, checked: true }, { id: 'p', commentContent: 'plain', checked: true }];`);
  run(`brainTaskSet(['k', 'p'], 600)`);
  eq(run(`[brain.nodes[0].task.dur, brain.nodes[0].checked]`), [600, true], 'a card stays done when its timer changes');
  eq(run(`'checked' in brain.nodes[1]`), false, 'a note is unticked, as before');
  let toggled = null;
  ctx.EL = { classList: { toggle: (c, on) => { toggled = [c, on]; } }, querySelector: () => null, insertAdjacentHTML() { throw new Error('a pill was added'); } };
  run(`brainTaskDecorate(EL, brain.nodes[0])`);
  eq(toggled, null, 'no floating pill on a card');
  eq(run(`_btName(brain.nodes[0])`), 'K', 'its title names it in the toast');
});

test('its words: search, names, the panel', () => {
  run(`var w = { id: 'w', commentContent: '', todo: { title: 'Laundry', note: 'Whites only', subs: [{ id: 'a', t: 'wash', ok: true }, { id: 'b', t: 'fold' }], due: at(1, 9) } };`);
  const lines = run(`brainNodeLines(w)`);
  eq(lines.slice(0, 4), ['Laundry', 'Whites only', '✓ wash', '☐ fold'], 'title, details, steps');
  ok(/^Due /.test(lines[4]), 'and its due date');
  eq(run(`brainNodeName(w)`), 'Laundry', 'named by its title');
  eq(run(`brainNodeName({ id: 'v', todo: { title: '' } })`), 'Task', 'an untitled one');
  eq(run(`brainNodeKindName(w)`), 'Task', 'its kind');
  eq(run(`brainNodeIcon(w)`), 'list-todo', 'its icon');
  ok(run(`brainSearchMatchIds([w], 'fold')`).has ? run(`brainSearchMatchIds([w], 'fold').has('w')`) : run(`brainSearchMatchIds([w], 'fold').includes('w')`), 'search finds a step');
  run(`w.checked = true`);
  eq(run(`brainNodeLines(w)[0]`), '✓ Laundry', 'done shows a tick');
});

test('leftover time goes on to the next task', () => {
  reset();
  const now = Date.now();
  ctx.NOW2 = now;
  run(`brain.nodes = [
    { id: 'a', commentContent: '', todo: { title: 'A' }, task: { dur: 600, state: 'running', endsAt: NOW2 + 200000, carry: true } },
    { id: 'b', commentContent: '', todo: { title: 'B' }, task: { dur: 300, state: 'idle' } },
    { id: 'c', commentContent: '', todo: { title: 'C' }, task: { dur: 300, state: 'running', endsAt: NOW2 + 60000, bonus: 30 } },
    { id: 'd', commentContent: '', todo: { title: 'D' }, task: { dur: 300, state: 'paused', left: 100, bonus: 50 } },
    { id: 'e', commentContent: '', todo: { title: 'E' } }
  ]; brain.links = [{ from: 'a', to: 'b' }, { from: 'a', to: 'c' }, { from: 'a', to: 'd' }, { from: 'a', to: 'e' }];`);
  run(`brainTodoSetDone('a', true)`);
  const b = run(`brain.nodes[1].task`), c = run(`brain.nodes[2].task`), d = run(`brain.nodes[3].task`);
  ok(Math.abs(b.endsAt - (now + 500000)) < 1500, 'an idle one starts with its own time plus the 200s left');
  eq([b.state, b.bonus], ['running', 200], 'and knows it was handed 200s');
  ok(Math.abs(c.endsAt - (now + 260000)) < 1500, 'a running one runs 200s longer');
  eq(c.bonus, 230, 'on top of what it had');
  ok(Math.abs(d.endsAt - (now + 300000)) < 1500, 'a paused one: what it had left plus 200s');
  eq(d.bonus, 250, 'its own bonus kept');
  eq(run(`'bonus' in brain.nodes[0].task`), false, 'the finished one keeps no bonus');
  eq(run(`brain.nodes[0].task.carry`), true, 'and keeps its setting');
  ok(/^\+3:20 given to “B” and 2 more/.test(run(`toasts[toasts.length - 1]`)), 'says where it went: ' + run(`toasts[toasts.length - 1]`));
  eq(run(`brainTaskTotal(brain.nodes[1].task)`), 500, 'the bar counts the whole run');
  eq(run(`brainTodoBodyHTML(brain.nodes[1]).includes('btk-bonus') && brainTodoBodyHTML(brain.nodes[1]).includes('+3:20')`), true, 'the card shows the time handed on');
});

test('leftover time: off, never started, nothing to take it', () => {
  reset();
  const now = Date.now();
  ctx.NOW2 = now;
  run(`brain.nodes = [
    { id: 'a', commentContent: '', todo: { title: 'A' }, task: { dur: 600, state: 'running', endsAt: NOW2 + 200000 } },
    { id: 'b', commentContent: '', todo: { title: 'B' }, task: { dur: 300, state: 'idle' } }
  ]; brain.links = [{ from: 'a', to: 'b' }];`);
  run(`brainTodoSetDone('a', true)`);
  ok(Math.abs(run(`brain.nodes[1].task.endsAt`) - (now + 300000)) < 1500, 'off: the next runs its own time');
  eq(run(`'bonus' in brain.nodes[1].task`), false, 'no bonus');
  eq(run(`toasts.length`), 0, 'nothing said');
  run(`brain.nodes = [
    { id: 'a', commentContent: '', todo: { title: 'A' }, task: { dur: 600, state: 'idle', carry: true } },
    { id: 'b', commentContent: '', todo: { title: 'B' }, task: { dur: 300, state: 'idle' } }
  ]; brainTodoSetDone('a', true);`);
  eq(run(`'bonus' in brain.nodes[1].task`), false, 'a timer never started hands nothing on');
  run(`brain.nodes = [
    { id: 'a', commentContent: '', todo: { title: 'A' }, task: { dur: 600, state: 'paused', left: 90, carry: true } },
    { id: 'b', commentContent: '', todo: { title: 'B' } }
  ]; toasts = []; brainTodoSetDone('a', true);`);
  ok(/^1:30 left over, but no task after this one has a timer/.test(run(`toasts[0]`)), 'says nothing could take it: ' + run(`toasts[0]`));
});

test('the carry setting is kept; switching it is one undo step', () => {
  eq(run(`_btTask({ dur: 60, carry: true, bonus: 20 }, 'paused', { left: 5 })`), { dur: 60, state: 'paused', carry: true, bonus: 20, left: 5 }, 'paused keeps both');
  eq(run(`_btTask({ dur: 60, carry: true, bonus: 20 }, 'done')`), { dur: 60, state: 'done', carry: true }, 'done drops the bonus');
  eq(run(`brainTaskLeftover({ dur: 60, state: 'idle' })`), 0, 'idle: nothing left over');
  eq(run(`brainTaskLeftover({ dur: 60, state: 'paused', left: 12.7 })`), 12, 'whole seconds');
  run(`brain.nodes = [{ id: 'k', commentContent: '', todo: { title: 'K' }, task: { dur: 60, state: 'done', carry: true }, checked: true }];`);
  run(`brainTaskUndone(brain.nodes[0])`);
  eq(run(`brain.nodes[0].task`), { dur: 60, state: 'idle', carry: true }, 'unticked keeps it');
  run(`brainTaskSet(['k'], 120)`);
  eq(run(`brain.nodes[0].task.carry`), true, 'a new length keeps it');
  ctx.document.body.dataset.route = 'visualization';
  run(`brain.activeVersionId = 'v1';`);
  reset();
  eq(run(`brainTaskSetCarry('k', false)`), true, 'switched off');
  eq(run(`['carry' in brain.nodes[0].task, undos]`), [false, 1], 'one undo step');
  eq(run(`brainTaskSetCarry('k', false)`), false, 'already off');
  run(`brainTaskSetCarry('k', true)`);
  ok(run(`brainTodoBodyHTML(brain.nodes[0])`).includes('btk-carry btk-ctl" aria-pressed="true"'), 'the card shows it on');
  run(`brain.activeVersionId = null;`);
  ctx.document.body.dataset.route = '';
});

test('the steps ring on the done box', () => {
  ok(run(`brainTodoBodyHTML({ id: 'r', todo: { title: 'R', subs: [{ id: 'a', t: 'a', ok: true }, { id: 'b', t: 'b' }, { id: 'c', t: 'c' }, { id: 'd', t: 'd' }] } })`).includes('has-ring" role="checkbox" aria-checked="false" aria-label="Done" title="Mark it done" style="--p:0.250"'), 'a quarter done');
  ok(!run(`brainTodoBodyHTML({ id: 'r', checked: true, todo: { title: 'R', subs: [{ id: 'a', t: 'a' }] } })`).includes('has-ring'), 'none once done');
});

test('picker: parts, ranges, digits', () => {
  eq(run(`[brainTodoDaysIn(2026, 2), brainTodoDaysIn(2028, 2), brainTodoDaysIn(2026, 12)]`), [28, 29, 31], 'days in a month');
  eq(run(`brainTodoParts(new Date(2026, 11, 13, 0, 10).getTime())`), { y: 2026, mo: 12, d: 13, h: 12, mi: 10, pm: false }, '12:10 AM');
  eq(run(`brainTodoParts(new Date(2026, 11, 13, 12, 5).getTime())`), { y: 2026, mo: 12, d: 13, h: 12, mi: 5, pm: true }, '12:05 PM');
  eq(run(`brainTodoPartsMs({ y: 2026, mo: 12, d: 13, h: 12, mi: 10, pm: false })`), new Date(2026, 11, 13, 0, 10).getTime(), '12 AM is midnight');
  eq(run(`brainTodoPartsMs({ y: 2026, mo: 12, d: 13, h: 9, mi: 30, pm: true })`), new Date(2026, 11, 13, 21, 30).getTime(), '9:30 PM');
  eq(run(`brainTodoFixParts({ y: 2026, mo: 13, d: 40, h: 0, mi: 75, pm: 1 })`), { y: 2026, mo: 12, d: 31, h: 12, mi: 59, pm: true }, 'all put in range; 00 o\'clock is 12');
  eq(run(`brainTodoFixParts({ y: 2026, mo: 2, d: 31, h: 9, mi: 0, pm: false }).d`), 28, 'the 31st of February is the 28th');
  eq(run(`brainTodoDigits({ y: 2026, mo: 3, d: 7, h: 9, mi: 5 })`), { mo: '03', d: '07', y: '2026', h: '09', mi: '05' }, 'zero-padded');
});

test('picker: one box to a field', () => {
  ctx.P = { y: 2026, mo: 5, d: 20, h: 9, mi: 30, pm: false };
  let r = run(`brainTodoTypeDigit(P, 'mo', '', 4)`);
  eq([r.parts.mo, r.buf, r.next], [4, '', 'd'], 'a 4 for the month is April, on to the day');
  r = run(`brainTodoTypeDigit(P, 'mo', '', 1)`);
  eq([r.parts.mo, r.buf, r.next], [1, '1', 'mo'], 'a 1 waits for a second digit');
  ctx.Q = r.parts;
  r = run(`brainTodoTypeDigit(Q, 'mo', '1', 3)`);
  eq([r.parts.mo, r.buf, r.next], [12, '', 'd'], '13 is put back to 12, on to the day');
  r = run(`brainTodoTypeDigit(Q, 'mo', '1', 1)`);
  eq([r.parts.mo, r.next], [11, 'd'], 'November');
  r = run(`brainTodoTypeDigit(P, 'd', '', 7)`);
  eq([r.parts.d, r.next], [7, 'y'], 'a 7 for the day is the 7th, on to the year');
  r = run(`brainTodoTypeDigit(P, 'd', '3', 5)`);
  eq([r.parts.d, r.next], [31, 'y'], 'the 35th of May is the 31st');
  r = run(`brainTodoTypeDigit(P, 'y', '20', 2)`);
  eq([r.parts.y, r.buf, r.next], [202, '202', 'y'], 'a year waits for four digits, not put in range yet');
  r = run(`brainTodoTypeDigit(P, 'y', '202', 8)`);
  eq([r.parts.y, r.buf, r.next], [2028, '', 'h'], 'four digits, on to the hour');
  r = run(`brainTodoTypeDigit(P, 'h', '', 3)`);
  eq([r.parts.h, r.next], [3, 'mi'], 'a 3 for the hour is 3 o\'clock');
  r = run(`brainTodoTypeDigit(P, 'h', '0', 0)`);
  eq(r.parts.h, 12, '00 o\'clock is 12');
  r = run(`brainTodoTypeDigit(P, 'mi', '', 7)`);
  eq([r.parts.mi, r.next], [7, null], 'a 7 for the minutes is :07, the last box');
  r = run(`brainTodoTypeDigit(P, 'mi', '4', 5)`);
  eq([r.parts.mi, r.next], [45, null], ':45');
  eq(run(`brainTodoLeaveField(Object.assign({}, P, { y: 27 }), 'y', '27').y`), 2027, 'a year left at two digits is this century');
  eq(run(`brainTodoLeaveField(Object.assign({}, P, { mo: 0 }), 'mo', '0').mo`), 1, 'a month left at 0 is January');
  eq(run(`brainTodoLeaveField(P, null, '')`), { y: 2026, mo: 5, d: 20, h: 9, mi: 30, pm: false }, 'nothing half typed: as it was');
});

test('picker: the wheel and arrow keys', () => {
  ctx.P = { y: 2026, mo: 12, d: 31, h: 11, mi: 32, pm: false };
  eq(run(`brainTodoStepField(P, 'mo', 1)`).mo, 1, 'December turns over to January');
  eq(run(`brainTodoStepField(P, 'd', 1)`).d, 1, 'the 31st turns over to the 1st');
  eq(run(`brainTodoStepField({ y: 2026, mo: 1, d: 31, h: 9, mi: 0, pm: false }, 'mo', 1).d`), 28, 'into February the day fits it');
  eq(run(`brainTodoStepField(P, 'mi', 1)`).mi, 33, 'an arrow: a minute');
  eq(run(`brainTodoStepField(P, 'mi', 1, true)`).mi, 35, 'the wheel: on to the next 5');
  eq(run(`brainTodoStepField(P, 'mi', -1, true)`).mi, 30, 'and back to the one before');
  eq(run(`brainTodoStepField({ y: 2026, mo: 1, d: 1, h: 9, mi: 55, pm: false }, 'mi', 1, true).mi`), 0, ':55 on is :00');
  eq(run(`brainTodoStepField({ y: 2026, mo: 1, d: 1, h: 9, mi: 0, pm: false }, 'mi', -1, true).mi`), 55, ':00 back is :55');
  eq(run(`[brainTodoStepField(P, 'h', 1).h, brainTodoStepField(P, 'h', 1).pm]`), [12, true], '11 AM up is 12 PM');
  eq(run(`[brainTodoStepField({ y: 2026, mo: 1, d: 1, h: 12, mi: 0, pm: true }, 'h', 1).h, brainTodoStepField({ y: 2026, mo: 1, d: 1, h: 12, mi: 0, pm: true }, 'h', 1).pm]`), [1, true], '12 PM up is 1 PM');
  eq(run(`brainTodoStepField(P, 'y', -1).y`), 2025, 'a year back');
});

test('picker: the month calendar', () => {
  const g = run(`brainTodoMonthGrid(2026, 12)`);
  eq(g.length, 42, 'six weeks');
  eq(g[0], { y: 2026, mo: 11, d: 29, out: true }, 'from the Sunday before the 1st');
  eq(g[2], { y: 2026, mo: 12, d: 1, out: false }, 'December 1, 2026 is a Tuesday');
  eq(g[41], { y: 2027, mo: 1, d: 9, out: true }, 'into January');
  eq(run(`brainTodoMonthGrid(2026, 2)[0]`), { y: 2026, mo: 2, d: 1, out: false }, 'February 2026 starts on a Sunday');
  eq(run(`[brainTodoMonthRows(2026, 2), brainTodoMonthRows(2026, 12), brainTodoMonthRows(2026, 8)]`), [4, 5, 6], 'only the weeks a month touches are drawn');
});

test('picker: pasting a date or time', () => {
  ctx.B = { y: 2026, mo: 12, d: 12, h: 9, mi: 0, pm: false };
  eq(run(`brainTodoParseWhen('12/25/2026', B)`), { y: 2026, mo: 12, d: 25, h: 9, mi: 0, pm: false }, 'MM/DD/YYYY');
  eq(run(`brainTodoParseWhen('2027-01-03', B)`), { y: 2027, mo: 1, d: 3, h: 9, mi: 0, pm: false }, 'ISO');
  eq(run(`brainTodoParseWhen('9:30 PM', B)`), { y: 2026, mo: 12, d: 12, h: 9, mi: 30, pm: true }, '12-hour');
  eq(run(`brainTodoParseWhen('21:45', B)`), { y: 2026, mo: 12, d: 12, h: 9, mi: 45, pm: true }, '24-hour');
  eq(run(`brainTodoParseWhen('1/5/27 7:05am', B)`), { y: 2027, mo: 1, d: 5, h: 7, mi: 5, pm: false }, 'both, short year');
  eq(run(`brainTodoParseWhen('hello', B)`), null, 'neither');
});

test('picker: the line under it', () => {
  eq(run(`brainTodoPickWords(new Date(2026, 11, 13, 0, 10).getTime(), NOW)`), { when: 'Sun, Dec 13 · 12:10 AM', rel: 'in 10h', past: false }, 'ahead');
  eq(run(`brainTodoPickWords(NOW - 2 * 3600000, NOW)`), { when: 'Sat, Dec 12 · 12:00 PM', rel: '2h ago', past: true }, 'past');
  eq(run(`brainTodoPickWords(new Date(2027, 2, 1, 9, 0).getTime(), NOW).when`), 'Mon, Mar 1, 2027 · 9:00 AM', 'another year names it');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
