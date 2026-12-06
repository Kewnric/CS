/* test-tutor-tour.js -- the tour (js/tutor-tour.js): a spotlight walk through
   the attempt's controls. Each step waits for the real click (or Ctrl+Space)
   on what it shows; steps whose element isn't on screen are skipped.
     node tools/test-tutor-tour.js
   The page is a stub: each step's element is there or not; timers are faked. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const said = [];
let settings = { theme: 'system', style: 1, avatar: true, speed: 26, intro: true, runChecks: true, scan: false,
  autoCheck: false, voice: false, voiceName: '', voiceRate: 1, predict: false, toured: false };

function el(name, rect) {
  const e = {
    name, className: '', style: {}, dataset: {}, children: [], parentElement: null, removed: false, _h: '',
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, contains(c) { return this._s.has(c); }, toggle() {} },
    set innerHTML(v) { this._h = String(v); }, get innerHTML() { return this._h; },
    getBoundingClientRect: () => rect || { top: 100, left: 100, right: 200, bottom: 130, width: 100, height: 30 },
    getClientRects: () => [1],
    contains(x) { while (x) { if (x === this) return true; x = x.parentElement; } return false; },
    closest() { return null; }, querySelector: () => null, querySelectorAll: () => [],
    setAttribute() {}, getAttribute: () => null, addEventListener() {}, removeEventListener() {}, scrollIntoView() {}, focus() {},
    remove() { this.removed = true; if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(c => c !== this); },
    appendChild(c) { c.parentElement = this; c.removed = false; this.children.push(c); return c; }, append() {}
  };
  return e;
}
const els = {};
let listeners = [];
let timers = [];
const body = el('body');

const sb = {
  console, Promise,
  setTimeout: (f, ms) => { const t = { f, ms, live: true }; timers.push(t); return t; },
  clearTimeout: (t) => { if (t) t.live = false; },
  setInterval: () => 1, clearInterval: () => {},
  requestAnimationFrame: (f) => { f(); return 1; }, cancelAnimationFrame: () => {},
  innerWidth: 1200, innerHeight: 800,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  document: {
    getElementById: (id) => els['#' + id] || null,
    querySelector: (sel) => els[sel] || null,
    querySelectorAll: () => [],
    createElement: () => el('new'),
    body,
    addEventListener: (type, fn, cap) => { listeners.push({ type, fn, cap }); },
    removeEventListener: (type, fn) => { listeners = listeners.filter(l => !(l.type === type && l.fn === fn)); }
  },
  addEventListener: (type, fn, cap) => { listeners.push({ type, fn, cap, win: true }); },
  removeEventListener: (type, fn) => { listeners = listeners.filter(l => !(l.type === type && l.fn === fn)); },
  escapeHTML: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  state: {},
  tdSay: (o) => { said.push(o); },
  tdClose: () => {},
  tdSettings: () => settings,
  tdSetSetting: (k, v) => { settings = Object.assign({}, settings, { [k]: v }); },
  savePracticeFileCode: () => {},
  window: {}
};
sb.window = sb;
vm.createContext(sb);
['js/guided-tasks-engine.js', 'js/guided-tasks.js', 'js/tutor-tour.js'].forEach(f => {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), sb, { filename: f });
});
const run = (s) => vm.runInContext(s, sb);
const last = () => said[said.length - 1] || {};

let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' | ')); }
}
function eq(a, b, what) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error((what || 'value') + ': expected ' + y + ', got ' + x);
}
const has = (s, w, what) => { if (String(s).indexOf(w) === -1) throw new Error((what || 'text') + ' has no "' + w + '": ' + String(s).slice(0, 300)); };
const fire = (type, e) => listeners.filter(l => l.type === type).slice().forEach(l => l.fn(Object.assign({ preventDefault() {}, stopPropagation() {} }, e)));
const step = (n) => { for (let i = 0; i < (n || 1); i++) { const t = timers.find(x => x.live); if (!t) return false; t.live = false; t.f(); } return true; };
const flush = () => { let n = 0; while (step() && n++ < 50) { /* run every pending timer */ } };
const choose = (label) => { const c = (last().choices || []).find(x => x.label === label); if (!c) throw new Error('no ' + label + ': ' + (last().choices || []).map(x => x.label)); c.run(); };
const plain = (h) => String(h || '').replace(/<[^>]*>/g, '');

let S = [];
function page(which) {
  try { run('ttStop()'); } catch (e) { /* not loaded */ }
  Object.keys(els).forEach(k => delete els[k]);
  S = run('TT_STEPS');
  which.forEach(i => { els[S[i].sel] = el('step' + i); });
  said.length = 0; timers = [];
  settings = Object.assign({}, settings, { toured: false });
}
const sayOf = (i) => S[i].say.replace(/<[^>]*>/g, '').slice(0, 24);

test('nine steps, in the order of the spec, each with a selector, words and a wait', () => {
  const steps = run('TT_STEPS');
  eq(steps.length, 9, 'steps');
  steps.forEach((s, i) => {
    if (!s.sel || !s.say) throw new Error('step ' + (i + 1) + ' is missing its selector or words');
    if (!/^(click|key:ctrl\+space)$/.test(s.wait)) throw new Error('step ' + (i + 1) + ' waits for ' + s.wait);
  });
  eq(steps.map(s => s.sel).slice(1, 3), ['.gt-check-btn', '.gt-auto'], 'Check task, then Auto-check');
  eq(steps[5].wait, 'key:ctrl+space', 'the sixth waits for Ctrl+Space');
  eq([steps[6].sel, steps[7].sel, steps[8].sel], ['#ed-stack-btn', '#pp-runcode-btn', '#pp-check-btn'], 'the last three');
});

test('a step whose element is missing is skipped', () => {
  page([1, 7]);
  run('ttStart()');
  has(plain(last().html), sayOf(1), 'first step shown');
  has(plain(last().html), '1 of 2', 'counts only what is on screen');
});

test('a click on the target moves on; a click elsewhere doesn\'t', () => {
  page([1, 7]);
  run('ttStart()');
  const n = said.length;
  fire('click', { target: el('somewhere else') });
  flush();
  eq(said.length, n, 'nothing said after a click elsewhere');
  const inside = el('icon');
  els[S[1].sel].appendChild(inside);
  fire('click', { target: inside });
  flush();
  has(plain(last().html), sayOf(7), 'moved on to the next step on screen');
});

test('ctrl+space resolves that step', () => {
  page([5, 6]);
  run('ttStart()');
  has(plain(last().html), sayOf(5));
  fire('keydown', { key: ' ', code: 'Space', ctrlKey: false });
  flush();
  has(plain(last().html), sayOf(5), 'a plain space does not');
  fire('keydown', { key: ' ', code: 'Space', ctrlKey: true });
  flush();
  has(plain(last().html), sayOf(6), 'Ctrl+Space does');
});

test('Skip moves on without the click; the end says so and marks the tour taken', () => {
  page([1, 7]);
  run('ttStart()');
  choose('Skip');
  flush();
  has(plain(last().html), sayOf(7));
  choose('Skip');
  flush();
  has(plain(last().html), 'tour', 'a last word');
  eq(body.children.filter(c => /tt-/.test(c.className)).length, 0, 'overlay gone at the end');
  eq(settings.toured, true, 'toured');
});

test('Stop removes the overlay', () => {
  page([1, 7]);
  run('ttStart()');
  const parts = body.children.filter(c => /tt-/.test(c.className));
  eq(parts.filter(c => /tt-dim/.test(c.className)).length, 4, 'four dim panels');
  eq(parts.filter(c => /tt-ring/.test(c.className)).length, 1, 'a ring');
  choose('Stop the tour');
  eq(body.children.filter(c => /tt-/.test(c.className)).length, 0, 'overlay left behind');
  eq(run('ttActive()'), false, 'still touring');
  const n = said.length;
  fire('click', { target: els[S[1].sel] });
  flush();
  eq(said.length, n, 'a click after Stop moved a tour on');
  eq(settings.toured, true, 'toured');
});

test('other words hold the tour and offer to continue it, at the same stop', () => {
  page([1, 7]);
  run('ttStart()');
  const o = run("ttDecorate({ html: 'Not there yet.', choices: [{ label: 'Show me where', run() {} }] })");
  eq(o.choices.map(c => c.label), ['Show me where', 'Continue the tour'], 'choices');
  eq(body.children.filter(c => /tt-/.test(c.className)).length, 0, 'the dimming is lifted while it talks');
  said.push(o);
  fire('click', { target: els[S[1].sel] });
  flush();
  eq(last(), o, 'a click while held moved the tour');
  choose('Continue the tour');
  has(plain(last().html), sayOf(1), 'back at the same stop');
  eq(run("ttDecorate({ tour: true, html: 'x' })").choices, undefined, 'the tour\'s own words are left alone');
  run('ttStop()');
});

test('Esc on a message holding the tour ends the tour', () => {
  page([1, 7]);
  run('ttStart()');
  run("ttDecorate({ html: 'Not there yet.', choices: [] })");
  fire('keydown', { key: 'Escape' });
  eq(run('ttActive()'), false, 'touring');
  eq(run("ttDecorate({ html: 'Later.', choices: [] })").choices, [], 'a later message still offers to continue');
});

test('closing the tutor\'s box with its x ends the tour, held or not', () => {
  const x = el('close');
  x.closest = (sel) => (sel === '.td-x' ? x : null);
  page([1, 7]);
  run('ttStart()');
  fire('click', { target: x });
  eq(run('ttActive()'), false, 'x on a stop');
  run('ttStart()');
  run("ttDecorate({ html: 'Not there yet.', choices: [] })");
  fire('click', { target: x });
  eq(run('ttActive()'), false, 'x on a held message');
});

test('leaving the page ends the tour and takes its box away', () => {
  page([1, 7]);
  let closed = 0;
  const was = sb.tdClose;
  sb.tdClose = () => { closed++; };
  try {
    run('ttStart()');
    fire('hashchange', {});
    eq(run('ttActive()'), false, 'touring');
    if (!closed) throw new Error('the tour\'s box was left on the next page');
  } finally { sb.tdClose = was; }
});

test('the four panels leave the target\'s rect uncovered', () => {
  page([1]);
  els[S[1].sel] = el('check', { top: 100, left: 300, right: 400, bottom: 140, width: 100, height: 40 });
  run('ttStart()');
  const dims = body.children.filter(c => /tt-dim/.test(c.className));
  const px = (v) => parseFloat(v);
  dims.forEach(d => {
    const L = px(d.style.left), T = px(d.style.top), W = px(d.style.width), H = px(d.style.height);
    const overlaps = L < 400 && L + W > 300 && T < 140 && T + H > 100;
    if (overlaps) throw new Error('a panel covers the target: ' + JSON.stringify(d.style));
  });
  run('ttStop()');
});

test('the greeting offers the tour only while toured is false', () => {
  page([]);
  sb.state.activeChallenge = { id: 'c1', title: 'Level' };
  sb.state.activeVariant = { id: 'v1', taskSettings: {}, files: [{ name: 'main', ext: '.c', code: 'int main(void) { return 0; }' }],
    tasks: [{ id: 't1', title: 'One', instruction: 'Do it.', file: 'main.c', scope: 'main', checks: [{ kind: 'has', text: 'return 0;' }], hints: [] }] };
  sb.state.userFiles = [{ name: 'main', ext: '.c', userCode: '' }];
  run('gtReset()');
  run('gtOnOpen()');
  if (!(last().choices || []).some(c => c.label === 'Take the tour')) throw new Error('not offered: ' + (last().choices || []).map(c => c.label));
  eq(settings.toured, true, 'offered once: marked');
  run('gtOnOpen()');
  if ((last().choices || []).some(c => c.label === 'Take the tour')) throw new Error('offered again');
});

test('with nothing of the tour on screen, it says so and does not start', () => {
  page([]);
  run('ttStart()');
  eq(run('ttActive()'), false, 'touring');
  has(plain(last().html), 'level', 'what to do instead');
});

console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
process.exit(failed ? 1 : 0);
