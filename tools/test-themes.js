/* Unit tests for js/themes.js and the theme's place in a profile (no browser):
   node tools/test-themes.js

   What it guards: the app starts on Default for every part; a theme saved
   before v2 (or the old `theme` key on its own) reads as Default once and is
   written back that way; a v2 choice is kept, with its `theme` mirror and font
   sheet; Toggle Theme only goes between Light and Default; the Theme Editor's
   chips change the colours alone; a theme picked on the login page goes to the
   profile entered next; the theme keys are each profile's own
   (profile-keys.js); and index.html's head script paints Default for anything
   older than v2. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let failed = 0, passed = 0;
function ok(cond, name) {
  if (cond) { passed++; return; }
  failed++;
  console.log('FAIL ' + name);
}
function eq(a, b, name) {
  const same = JSON.stringify(a) === JSON.stringify(b);
  if (!same) console.log('  got      ' + JSON.stringify(a) + '\n  expected ' + JSON.stringify(b));
  ok(same, name);
}

const ROOT = path.join(__dirname, '..');
const JS = (f) => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');

function storage(init) {
  const m = new Map(Object.entries(init || {}));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    dump: () => Object.fromEntries(m),
  };
}

/** Just enough of a document for themes.js: <html>'s attributes and classes, and <head>'s links. */
function fakeDocument() {
  const attrs = {}, classes = new Set(), byId = {};
  const el = (tag) => {
    const a = {};
    return {
      tag, id: '', rel: '', href: '', style: { setProperty() {}, removeProperty() {} },
      classList: { add() {}, remove() {}, contains: () => false, toggle() {} },
      setAttribute(k, v) { a[k] = String(v); if (k === 'href') this.href = String(v); },
      getAttribute(k) { return k in a ? a[k] : (k === 'href' && this.href ? this.href : null); },
      remove() { if (this.id) delete byId[this.id]; },
      appendChild() {}, addEventListener() {},
    };
  };
  const root = {
    setAttribute: (k, v) => { attrs[k] = String(v); },
    getAttribute: (k) => (k in attrs ? attrs[k] : null),
    style: { setProperty() {}, removeProperty() {} },
    classList: {
      add: (c) => classes.add(c), remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c), toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)),
    },
  };
  return {
    readyState: 'complete',
    documentElement: root,
    head: { appendChild(n) { if (n.id) byId[n.id] = n; }, lastElementChild: null },
    body: { appendChild() {}, classList: { contains: () => false } },
    getElementById: (id) => byId[id] || null,
    createElement: el,
    addEventListener() {},
    _classes: classes,
    _byId: byId,
  };
}

/** themes.js in a vm, on `init` localStorage. `booted`: whether a profile has entered (_appBooted). */
function themes(init, o) {
  o = o || {};
  const ls = storage(init), ss = storage(o.session);
  const document = fakeDocument();
  const ctx = {
    console: { log: console.log, error: console.error, warn() {} },
    localStorage: ls, sessionStorage: ss, document,
    window: { innerWidth: 1200, innerHeight: 800 },
    performance: { now: () => 0 },
    Promise, JSON, setTimeout, clearTimeout,
    MutationObserver: function () { return { observe() {}, disconnect() {} }; },
    _appBooted: !!o.booted,
    icons: [],
  };
  ctx.updateThemeIcon = (t) => ctx.icons.push(t);
  ctx.window.Motion = null;
  vm.createContext(ctx);
  vm.runInContext(JS('themes.js'), ctx);   // its boot runs thmSync at once (readyState complete)
  return { ctx, ls, ss, document, run: (src) => vm.runInContext(src, ctx) };
}

const DEFAULT = { v: 2, theme: 'dark', parts: { colors: 'follow', fonts: 'follow', cursor: 'follow', login: 'follow', welcome: 'follow' } };
const v2 = (theme, parts) => JSON.stringify({ v: 2, theme, parts: Object.assign({}, DEFAULT.parts, parts || {}) });

{
  // A new device: Default, everything off, nothing written that was not there.
  const t = themes({});
  eq(t.run('thmLoad()'), DEFAULT, 'a new device starts on Default');
  eq(t.document.documentElement.getAttribute('data-theme'), 'dark', 'Default\'s colours');
  ['colors', 'fonts', 'cursor', 'login', 'welcome'].forEach(p =>
    eq(t.run(`thmResolve('${p}')`), p === 'colors' ? 'dark' : '', 'and its ' + p + ' is Default\'s'));
  eq(t.ls.getItem('ssp.themes'), null, 'no record is made up for a device that never picked');
  ok(!t.document._classes.has('ssp-type'), 'no type system');
}

{
  // A Solo Leveling record from before v2: Default, written back, its fonts and colours gone.
  const t = themes({
    'ssp.themes': JSON.stringify({ v: 1, theme: 'solo', parts: { colors: 'follow', fonts: 'follow', cursor: 'follow', login: 'follow', welcome: 'follow' } }),
    theme: 'solo', 'ssp.typeSystem': 'solo-06-system-window',
  });
  eq(JSON.parse(t.ls.getItem('ssp.themes')), DEFAULT, 'an old Solo Leveling theme is written back as Default');
  eq(t.ls.getItem('theme'), 'dark', 'its colours too');
  eq(t.ls.getItem('ssp.typeSystem'), null, 'and its font sheet');
  eq(t.document.documentElement.getAttribute('data-theme'), 'dark', 'the page is Default');
  eq(t.run(`thmResolve('login')`), '', 'no Solo Leveling login transition');
  eq(t.run(`thmResolve('welcome')`), '', 'nor welcome window');
}

{
  // The old colour key on its own no longer becomes a whole theme.
  const t = themes({ theme: 'sao' });
  eq(t.run('thmLoad().theme'), 'dark', 'an old `theme` alone is not taken as the theme');
  eq(t.run(`thmResolve('cursor')`), '', 'so no Sword Art Online cursor');
  eq(t.ls.getItem('theme'), 'dark', 'and the mirror is put right');
}

{
  // Unreadable or odd records start on Default; odd parts are dropped.
  eq(themes({ 'ssp.themes': '{not json' }).run('thmLoad()'), DEFAULT, 'an unreadable record is Default');
  const t = themes({ 'ssp.themes': JSON.stringify({ v: 2, theme: 'nope', parts: { colors: 'nope', fonts: 7, cursor: 'gatebreaker' } }) });
  eq(t.run('thmLoad()'), { v: 2, theme: 'dark', parts: Object.assign({}, DEFAULT.parts, { cursor: 'gatebreaker' }) },
    'an unknown theme or colour is Default; a part picked on purpose stays');
}

{
  // A v2 choice is kept: the person picked it.
  const t = themes({ 'ssp.themes': v2('solo'), theme: 'dark' });
  eq(t.run('thmLoad().theme'), 'solo', 'a theme picked since v2 is kept');
  eq(t.ls.getItem('theme'), 'solo', 'its mirror follows it');
  eq(t.ls.getItem('ssp.typeSystem'), 'solo-06-system-window', 'and its font sheet');
  eq(t.document.documentElement.getAttribute('data-theme'), 'solo', 'on the page');
  eq(t.ls.getItem('ssp.themes'), v2('solo'), 'the record itself is left as it was');
}

{
  // Toggle Theme: Light, then back to Default, never into the anime themes.
  const t = themes({});
  const seen = [];
  for (let i = 0; i < 4; i++) { t.run('thmToggleLight()'); seen.push(t.ls.getItem('theme')); }
  eq(seen, ['light', 'dark', 'light', 'dark'], 'Toggle Theme goes between Light and Default only');
  eq(JSON.parse(t.ls.getItem('ssp.themes')).theme, 'dark', 'and writes the theme, not just the colours');
  const s = themes({ 'ssp.themes': v2('solo') });
  s.run('thmToggleLight()');
  eq(s.run('thmLoad().theme'), 'light', 'from Solo Leveling it goes to Light');
  eq(s.ls.getItem('ssp.typeSystem'), null, 'with Light\'s fonts, not Solo Leveling\'s');
}

{
  // The Theme Editor's chips change the colours alone, through the same record.
  const t = themes({});
  t.run(`thmPickColors('purple', true)`);
  eq(JSON.parse(t.ls.getItem('ssp.themes')).parts.colors, 'purple', 'a chip sets the Colors part');
  eq(t.ls.getItem('theme'), 'purple', 'and the mirror');
  t.run(`thmPickColors('dark', true)`);
  eq(JSON.parse(t.ls.getItem('ssp.themes')).parts.colors, 'follow', 'the theme\'s own colours go back to following it');
  t.run(`thmPickColors('nope', true)`);
  eq(t.ls.getItem('theme'), 'dark', 'an unknown chip changes nothing');
}

{
  // Picked on the login page: kept for the profile that enters next, then taken once.
  const t = themes({}, { booted: false });
  t.run(`(function(){ const s = thmLoad(); s.theme = 'genshin'; _thmChanged(s, true, true); })()`);
  eq(JSON.parse(t.ss.getItem('ssp.themes.door')).theme, 'genshin', 'a pick on the login page is held for the profile entering');
  // Entering a profile swaps the theme keys (profile-keys.js): this one has none of its own.
  ['ssp.themes', 'theme', 'ssp.typeSystem'].forEach(k => t.ls.removeItem(k));
  t.run('_appBooted = true; thmSync();');
  eq(t.run('thmLoad().theme'), 'genshin', 'the profile entered gets the theme picked on the login page');
  eq(t.ls.getItem('theme'), 'genshin', 'with its colours');
  eq(t.ss.getItem('ssp.themes.door'), null, 'once');
  const after = themes({ 'ssp.themes': v2('dark') }, { booted: true });
  after.run(`(function(){ const s = thmLoad(); s.theme = 'green'; _thmChanged(s, true, true); })()`);
  eq(after.ss.getItem('ssp.themes.door'), null, 'a pick inside the app is the profile\'s own, not held');
  const early = themes({}, { booted: false, session: { 'ssp.themes.door': v2('ff7') } });
  eq(early.run('thmLoad().theme'), 'dark', 'the boot before anyone enters does not take it');
  ok(early.ss.getItem('ssp.themes.door') !== null, 'it waits for the profile');
  const stale = themes({}, { booted: true, session: { 'ssp.themes.door': JSON.stringify({ v: 1, theme: 'solo' }) } });
  eq(stale.run('thmLoad().theme'), 'dark', 'a held pick older than v2 is not used');
}

/* ── The theme is each profile's own (profile-keys.js) ─────── */
{
  const st = storage({ 'ssp.themes': v2('solo'), theme: 'solo', 'ssp.typeSystem': 'solo-06-system-window', 'ssp.profileOwner': 'u:A' });
  const ctx = { console: { log() {}, error() {}, warn() {} }, localStorage: st };
  vm.createContext(ctx);
  vm.runInContext(JS('profile-keys.js'), ctx);
  ['ssp.themes', 'theme', 'ssp.typeSystem'].forEach(k => ok(vm.runInContext('PROFILE_OWNED_KEYS', ctx).includes(k), k + ' is a profile\'s own'));
  ctx.profileKeysEnter('guest', st);
  eq([st.getItem('ssp.themes'), st.getItem('theme'), st.getItem('ssp.typeSystem')], [null, null, null],
    'Guest does not get the account\'s theme');
  ctx.profileKeysEnter('u:B', st);
  eq(st.getItem('ssp.themes'), null, 'nor does the next account signed in');
  ctx.profileKeysEnter('u:A', st);
  eq(st.getItem('ssp.themes'), v2('solo'), 'the account gets its own back');
  ctx.profileKeysDrop('u:A', st);
  eq(st.getItem('theme'), null, 'signing out takes it off the device: the login page is Default');
}

/* ── index.html's head script ─────────────────────────────── */
{
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const src = html.match(/<head>\s*<script>([\s\S]*?)<\/script>/)[1];
  const paint = (init) => {
    const document = fakeDocument();
    const ctx = { localStorage: storage(init), document, window: { innerWidth: 1200, matchMedia: () => ({ matches: false }) },
      matchMedia: () => ({ matches: false }), JSON };
    vm.createContext(ctx);
    vm.runInContext(src, ctx);
    return { theme: document.documentElement.getAttribute('data-theme'), font: !!document._byId['thm-type-link'] };
  };
  eq(paint({}), { theme: 'dark', font: false }, 'first paint on a new device: Default');
  eq(paint({ theme: 'solo', 'ssp.typeSystem': 'solo-06-system-window' }), { theme: 'dark', font: false },
    'first paint with an old Solo Leveling save: Default, no Solo Leveling fonts');
  eq(paint({ 'ssp.themes': JSON.stringify({ v: 1, theme: 'solo' }), theme: 'solo' }), { theme: 'dark', font: false },
    'first paint with a v1 record: Default');
  eq(paint({ 'ssp.themes': v2('solo'), theme: 'solo', 'ssp.typeSystem': 'solo-06-system-window' }), { theme: 'solo', font: true },
    'first paint with a theme picked since v2: that theme');
}

console.log(failed ? `\n${failed} failed, ${passed} passed` : `All ${passed} passed`);
process.exit(failed ? 1 : 0);
