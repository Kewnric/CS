/* test-tutor-dialog.js -- the tutor's dialogue box (js/tutor-dialog.js),
   ported from the user's showcase by tools/port-dialogue.js.
     node tools/test-tutor-dialog.js */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const store = {};
const sb = {
  console,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {} },
  window: {}
};
vm.createContext(sb);
['js/tutor-dialog-styles.js', 'js/tutor-dialog.js'].forEach(f => {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), sb, { filename: f });
});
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

test('three themes, five styles each, all with text and choices', () => {
  const S = run('TD_STYLES');
  eq(Object.keys(S), ['system', 'link', 'reactor'], 'themes');
  Object.keys(S).forEach(t => {
    eq(S[t].length, 5, t + ' styles');
    S[t].forEach((m, i) => {
      if (m.indexOf('class="tx"') < 0) throw new Error(t + ' ' + (i + 1) + ' has no .tx');
      if (m.indexOf('class="ops"') < 0) throw new Error(t + ' ' + (i + 1) + ' has no .ops');
    });
  });
});

test('an avatar per theme', () => {
  const A = run('TD_AVATARS');
  ['system', 'link', 'reactor'].forEach(t => {
    if (!/^data:image\//.test(A[t] || '')) throw new Error(t + ' avatar is not a data URI');
  });
});

test('settings default', () => {
  eq(run('tdSettings()'), { theme: 'system', style: 1, avatar: true, speed: 26, intro: true, runChecks: true, scan: true, autoCheck: false,
    voice: false, voiceName: '', voiceRate: 1, predict: true, toured: false });
});

test('autoCheck is kept, and a bad value falls back', () => {
  run("tdSetSetting('autoCheck', true)");
  eq(run('tdSettings().autoCheck'), true, 'kept');
  store['ssp.tutor'] = JSON.stringify({ autoCheck: 'yes' });
  eq(run('tdSettings().autoCheck'), false, 'bad value');
  delete store['ssp.tutor'];
  sb._feelOpt = (o) => '<row>' + o.name + '</row>';
  const rows = run('tdFeelRows()');
  delete sb._feelOpt;
  if (rows.indexOf('Auto-check tasks') === -1) throw new Error('no Auto-check tasks row on the Tutor page');
  if (rows.indexOf('Predict first') === -1) throw new Error('no Predict first row on the Tutor page');
});

test('a setting is kept, and a bad value falls back', () => {
  run("tdSetSetting('theme', 'reactor'); tdSetSetting('style', 4); tdSetSetting('speed', 14)");
  eq(run('tdSettings().theme'), 'reactor', 'theme');
  eq(run('tdSettings().style'), 4, 'style');
  eq(JSON.parse(store['ssp.tutor']).speed, 14, 'stored speed');
  store['ssp.tutor'] = JSON.stringify({ theme: 'nope', style: 9, speed: 3 });
  eq(run('tdSettings()').theme, 'system', 'bad theme');
  eq(run('tdSettings()').style, 1, 'bad style');
  eq(run('tdSettings()').speed, 26, 'bad speed');
  delete store['ssp.tutor'];
});

test('a miss in Awakened System uses its Red warning style', () => {
  eq(run("_tdStyleIndex('system', 1, 'fail')"), 2, 'system fail');
  eq(run("_tdStyleIndex('system', 4, 'pass')"), 3, 'system pass');
  eq(run("_tdStyleIndex('link', 2, 'fail')"), 1, 'link fail keeps the chosen style');
});

test('markup has its avatar and speaker filled, or no avatar at all', () => {
  const withAv = run("_tdMarkup('system', 0, true, 'SYSTEM')");
  if (/\{AV\}|\{NAME\}/.test(withAv)) throw new Error('a placeholder is left');
  if (withAv.indexOf('SYSTEM') < 0) throw new Error('no speaker name');
  if (withAv.indexOf('class="av"') < 0) throw new Error('no avatar');
  const noAv = run("_tdMarkup('system', 0, false, 'SYSTEM')");
  if (noAv.indexOf('class="av"') >= 0) throw new Error('avatar left in with avatars off');
});

test('the CSS has no showcase page rules and defines every animation it uses', () => {
  const css = fs.readFileSync(path.join(ROOT, 'css', 'tutor-dialog.css'), 'utf8');
  if (/\.(pg|scene|grid|lab|rp)\b[^-]/.test(css)) throw new Error('a showcase page rule is left');
  const defined = new Set((css.match(/@keyframes ([\w-]+)/g) || []).map(s => s.slice(11)));
  const used = new Set((css.match(/\btd-(sys|lnk|rct)-[a-z]+\b/g) || []));
  used.forEach(n => { if (!defined.has(n)) throw new Error('animation ' + n + ' is not defined'); });
});

test('a miss has a red accent in Link Interface and Reactor Glass', () => {
  // Awakened System has its Red warning window; the other two keep the style
  // you chose, so the box itself has to say "miss" (spec A3).
  const css = fs.readFileSync(path.join(ROOT, 'css', 'tutor-dialog.css'), 'utf8');
  ['link', 'reactor'].forEach(t => {
    const re = new RegExp('\\.td-host\\.th-' + t + '\\.td-mood-fail \\.box[^{]*\\{[^}]*#ff5d6c');
    if (!re.test(css)) throw new Error(t + ': a miss looks like a pass');
  });
});

test('the Tutor page has Take the tour when the tour is loaded', () => {
  sb._feelOpt = (o) => '<row onclick="' + o.onclick + '">' + o.name + '</row>';
  try {
    if (run('tdFeelRows()').indexOf('Take the tour') !== -1) throw new Error('offered with no tour loaded');
    sb.ttStart = () => {};
    const rows = run('tdFeelRows()');
    if (rows.indexOf('Take the tour') === -1 || rows.indexOf('ttStart()') === -1) throw new Error('no Take the tour row');
  } finally { delete sb._feelOpt; delete sb.ttStart; }
});

test('while touring the box sits on the page', () => {
  const kids = [];
  const mk = () => ({ classList: { _s: new Set(), add(c) { this._s.add(c); }, contains(c) { return this._s.has(c); } }, parentElement: null });
  const editorBox = { appendChild(c) { c.parentElement = editorBox; kids.push(['editor', c]); return c; } };
  const page = { appendChild(c) { c.parentElement = page; kids.push(['page', c]); return c; } };
  const doc = sb.document;
  sb.document = Object.assign({}, doc, { getElementById: (id) => (id === 'editor-textarea' ? { parentElement: editorBox } : null), createElement: mk, body: page });
  try {
    run('_tdMount()');
    eq(kids[kids.length - 1][0], 'editor', 'normally in the editor');
    sb.ttActive = () => true;
    const host = run('_tdMount()');
    eq(kids[kids.length - 1][0], 'page', 'touring: on the page');
    eq(host.classList.contains('td-fixed'), true, 'fixed');
  } finally { sb.document = doc; delete sb.ttActive; }
});

console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
process.exit(failed ? 1 : 0);
