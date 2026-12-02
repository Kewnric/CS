/* The peek's eye toggles, Ctrl+Space is held, Ctrl+A / Ctrl+C copy the
   target (no browser):
     node tools/test-peek-toggle.js
   js/code-peek.js is loaded as written into a small fake document that keeps
   the event listeners the file registers and replays key, pointer and input
   events through them. Only the drawing (codePeekShow) is stood in for: the
   toggle, the hold, Esc, the outside click and the copy are the real code. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');

/* ── A fake document: listeners, a few elements ──────────── */
const listeners = { document: {}, window: {} };
const on = (where) => (type, fn, opt) => {
  (listeners[where][type] = listeners[where][type] || []).push({ fn, capture: opt === true || !!(opt && opt.capture) });
};
const off = (where) => (type, fn) => {
  listeners[where][type] = (listeners[where][type] || []).filter(l => l.fn !== fn);
};
function el(id) {
  const cls = new Set(), attrs = {};
  const e = {
    id, isConnected: true, style: {},
    classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c),
                 toggle: (c, v) => { if (v === undefined ? !cls.has(c) : v) cls.add(c); else cls.delete(c); } },
    setAttribute: (k, v) => { attrs[k] = String(v); }, getAttribute: k => attrs[k],
    closest: (sel) => sel.split(',').some(s => s.trim() === '#' + id) ? e : null,
    contains: t => t === e || (t && t.parent === e)
  };
  return e;
}
const elements = { 'editor-textarea': el('editor-textarea'), 'ed-peek-btn': el('ed-peek-btn'), 'file-tab': el('file-tab') };
let copied = null;
const toasts = [];
const ctx = {
  console,
  state: { userFiles: [{ name: 'test', ext: '.asm', code: 'mov ax, 0b800h\nint 20h\n', starterCode: '' }], activeFileIndex: 0 },
  document: {
    addEventListener: on('document'), removeEventListener: off('document'),
    getElementById: id => elements[id] || null,
    body: { dataset: { route: 'practice' } }
  },
  navigator: { clipboard: { writeText: t => { copied = t; return Promise.resolve(); } } },
  toast: (m) => toasts.push(m)
};
ctx.window = { addEventListener: on('window'), removeEventListener: off('window') };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'code-peek.js'), 'utf8'), ctx, { filename: 'code-peek.js' });

/* The drawing, stood in for: a peek element with its badge hint. */
let shows = 0;
vm.runInContext(`codePeekShow = function () {
  if (_peekEl && !_peekEl.isConnected) codePeekHide();
  if (_peekEl) return false;
  _peekEl = __makePeek();
  return true;
};`, Object.assign(ctx, {
  __makePeek: () => {
    shows++;
    const p = el('code-peek');
    const hint = { textContent: 'release to go back' };
    p.querySelector = sel => (sel === '.cp-badge-hint' ? hint : null);
    p.hint = hint;
    p.remove = () => { p.isConnected = false; };
    return p;
  }
}));
const peek = () => vm.runInContext('_peekEl', ctx);
const up = () => !!peek() && peek().isConnected;
const pinned = () => vm.runInContext('_peekPinned', ctx);

function fire(where, type, props) {
  const ev = Object.assign({ type, defaultPrevented: false, stopped: false, repeat: false, ctrlKey: false,
    metaKey: false, altKey: false, shiftKey: false,
    preventDefault() { this.defaultPrevented = true; }, stopPropagation() { this.stopped = true; } }, props);
  // Capture listeners first, as the browser runs them on the way down.
  const ls = (listeners[where][type] || []).slice();
  ls.filter(l => l.capture).concat(ls.filter(l => !l.capture)).forEach(l => { if (!ev.stopped || l.capture) l.fn(ev); });
  return ev;
}
const key = (type, code, keyName, extra) => fire('document', type, Object.assign({ code, key: keyName }, extra || {}));
const clickEye = () => { fire('document', 'pointerdown', { target: elements['ed-peek-btn'], button: 0 }); vm.runInContext('codePeekToggle({ preventDefault() {} })', ctx); };

let failed = 0, passed = 0;
function ok(cond, name) {
  if (cond) { passed++; return; }
  failed++;
  console.log('FAIL ' + name);
}

/* ── The eye toggles ─────────────────────────────────────── */
ok(!/codePeekHold|codePeekKey|onpointerdown="codePeek/.test(fs.readFileSync(path.join(ROOT, 'js', 'editor.js'), 'utf8')),
   'the editor\'s eye is no longer held');
ok(/onclick="codePeekToggle\(event\)"/.test(fs.readFileSync(path.join(ROOT, 'js', 'editor.js'), 'utf8')), 'it is clicked');
ok(/addEventListener\('click', codePeekToggle\)/.test(fs.readFileSync(path.join(ROOT, 'js', 'routes', 'route-template-attempt.js'), 'utf8')),
   'Training\'s eye is clicked too');

clickEye();
ok(up() && pinned(), 'click: the peek comes up and stays');
ok(elements['ed-peek-btn'].classList.contains('active') && elements['ed-peek-btn'].getAttribute('aria-pressed') === 'true', 'the eye shows it is on');
ok(/click the eye/.test(peek().hint.textContent), 'the badge says how to go back');
fire('window', 'blur', {});
ok(up(), 'switching windows leaves it up');
clickEye();
ok(!up() && !pinned(), 'click again: it goes');
ok(!elements['ed-peek-btn'].classList.contains('active') && elements['ed-peek-btn'].getAttribute('aria-pressed') === 'false', 'the eye shows it is off');

clickEye();
let ev = key('keydown', 'Escape', 'Escape');
ok(!up() && ev.defaultPrevented, 'Esc puts it away');

clickEye();
fire('document', 'pointerdown', { target: Object.assign({ parent: peek() }, { closest: () => null }) });
ok(up(), 'a click on the peek itself leaves it up');
fire('document', 'pointerdown', { target: elements['file-tab'] });
ok(!up(), 'a click anywhere else (a file tab) puts it away');

clickEye();
fire('document', 'input', { target: elements['editor-textarea'] });
ok(!up(), 'typing in the editor puts it away');

clickEye();
key('keydown', 'Space', ' ', { ctrlKey: true });
key('keyup', 'Space', ' ', { ctrlKey: true });
key('keyup', 'ControlLeft', 'Control');
ok(up(), 'Ctrl+Space pressed and let go does not put away the eye\'s peek');
clickEye();
ok(!up(), '(off again)');

/* ── Ctrl+Space is still held ────────────────────────────── */
const before = shows;
ev = key('keydown', 'Space', ' ', { ctrlKey: true });
ok(up() && !pinned() && shows === before + 1 && ev.defaultPrevented, 'Ctrl+Space down: the peek comes up');
ok(peek().hint.textContent === 'release to go back', '...held, so the badge says release');
ok(!elements['ed-peek-btn'].classList.contains('active'), '...and the eye is not lit');
key('keyup', 'Space', ' ', { ctrlKey: true });
ok(!up(), 'let go: it goes');
key('keydown', 'Space', ' ', { ctrlKey: true });
fire('window', 'blur', {});
ok(!up(), 'a held peek goes when the window loses focus (the key-up would never come)');
key('keyup', 'Space', ' ');

/* ── Ctrl+A, Ctrl+C while it is up ───────────────────────── */
key('keydown', 'Space', ' ', { ctrlKey: true });
ev = key('keydown', 'KeyC', 'c', { ctrlKey: true });
ok(ev.defaultPrevented && copied === null && /Ctrl\+A/.test(peek().hint.textContent), 'Ctrl+C before Ctrl+A copies nothing and says so');
ev = key('keydown', 'KeyA', 'a', { ctrlKey: true });
ok(ev.defaultPrevented && ev.stopped, 'Ctrl+A is the peek\'s, not the editor\'s');
ok(peek().classList.contains('cp-selected') && /selected/.test(peek().hint.textContent), 'Ctrl+A selects the target');
ev = key('keydown', 'KeyC', 'c', { ctrlKey: true });
ok(ev.defaultPrevented, 'Ctrl+C is the peek\'s');

Promise.resolve().then(() => Promise.resolve()).then(() => {
  ok(copied === 'mov ax, 0b800h\nint 20h\n', 'Ctrl+C copies the target file as written');
  ok(toasts.some(t => /Target code copied: test\.asm/.test(t)), 'and says so');
  ok(up(), 'the peek is still up while Ctrl+Space is held');
  key('keyup', 'Space', ' ', { ctrlKey: true });
  ok(!up(), 'let go: it goes');

  ev = key('keydown', 'KeyA', 'a', { ctrlKey: true });
  ok(!ev.defaultPrevented, 'with no peek up, Ctrl+A is the editor\'s again');

  // The eye's peek: the same keys.
  copied = null;
  clickEye();
  key('keydown', 'KeyA', 'a', { ctrlKey: true });
  key('keydown', 'KeyC', 'c', { ctrlKey: true });
  return Promise.resolve().then(() => Promise.resolve()).then(() => {
    ok(copied === 'mov ax, 0b800h\nint 20h\n' && up(), 'Ctrl+A, Ctrl+C work on the eye\'s peek too, and it stays up');
    clickEye();

    // A peek left on a page that has gone is replaced, not stuck.
    clickEye();
    peek().isConnected = false;
    clickEye();
    ok(up() && pinned(), 'a peek from a page that has gone does not block the next one');

    console.log((failed ? failed + ' failed, ' : '') + passed + ' passed');
    process.exit(failed ? 1 : 0);
  });
});
