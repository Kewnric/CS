/* Tests for the Brain canvas lag fixes (viz-brain.js, perf-freeze.js):
   - a dragged note moves on its own layer (translate), left/top written once on the drop;
   - after a render every note is fitted in one pass, reads before writes, so the
     canvas is laid out about twice, not once per note;
   - a new note's editor opens after that pass, not in the render's task;
   - SMIL (the Electric border's animated noise) is paused while a window covers the
     page or a note is dragged, and only what was paused here is resumed.
   Run: node tools/test-brain-lag.js */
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

/* ── A tiny layout model: a read after a write is a forced layout ── */
function layoutModel() {
  const m = { dirty: false, layouts: 0 };
  m.read = () => { if (m.dirty) { m.layouts++; m.dirty = false; } };
  m.write = () => { m.dirty = true; };
  return m;
}

function styleObj(m) {
  const vals = {};
  const s = {
    setProperty(k, v) { m.write(); vals[k] = String(v); },
    getPropertyValue(k) { return vals[k] || ''; },
    removeProperty(k) { m.write(); delete vals[k]; },
    _vals: vals
  };
  return new Proxy(s, {
    set(t, k, v) { if (typeof k === 'string' && !k.startsWith('_')) m.write(); t[k] = v; return true; },
    get(t, k) { return k in t ? t[k] : (typeof k === 'string' && !k.startsWith('_') ? '' : undefined); }
  });
}

/** A note element with an inner box whose content may be taller than the box. */
function note(m, id, o) {
  o = o || {};
  const inner = {
    style: styleObj(m),
    _h: o.h || 80, _content: o.content || 60, _w: o.w || 250,
    get scrollHeight() { m.read(); return Math.max(this._content, this._curH()); },
    get clientHeight() { m.read(); return this._curH(); },
    get offsetWidth() { m.read(); return this._w; },
    get offsetHeight() { m.read(); return this._curH(); },
    _curH() { const v = parseFloat(this.style.height); return isNaN(v) ? this._h : v; }
  };
  const classes = new Set(o.classes || []);
  const el = {
    isConnected: true,
    style: styleObj(m),
    dataset: Object.assign({ nodeId: id }, o.dataset || {}),
    classList: { contains: c => classes.has(c), add: c => classes.add(c), remove: c => classes.delete(c), toggle() {} },
    querySelector: sel => (sel === '.viz-node-inner' ? inner : null),
    _inner: inner
  };
  return el;
}

function brainPage() {
  const m = layoutModel();
  const timers = [];
  const listeners = {};
  const ctx = {
    console, JSON, Math, Date, Set, Map, WeakSet, Object, Array, String, Number, Boolean, Error, Proxy,
    performance: { now: () => 0 },
    setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout() {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: { hash: '#/visualization', replace() {} },
    document: {
      body: { dataset: { route: 'visualization' } },
      getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
      addEventListener: (t, f) => { (listeners[t] = listeners[t] || []).push(f); },
      removeEventListener: (t, f) => { listeners[t] = (listeners[t] || []).filter(x => x !== f); }
    },
    getComputedStyle: (el) => { m.read(); return { height: el._curH ? el._curH() + 'px' : '0px' }; },
    ResizeObserver: function () { this.observe = () => {}; this.disconnect = () => {}; },
    state: { challenges: [] },
    viz: { activeModule: 'brain' },
    registerTreeHost() {}, toast() {}
  };
  ctx.window = ctx;
  ctx.addEventListener = () => {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/visualization/viz-brain.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/visualization/brain-borders.js'), 'utf8'), ctx);
  // `brain` is a top-level const: in the script's scope, not on the context.
  ctx.brain = vm.runInContext('brain', ctx);
  return { ctx, m, timers, listeners, run: () => { while (timers.length) timers.shift()(); } };
}

/* ── The fit pass ─────────────────────────────────────────── */

test('after a render, six notes are laid out at most twice, not once per note', () => {
  const p = brainPage();
  const { ctx, m } = p;
  const painted = { links: 0, bubbles: 0 };
  ctx.brainUpdateSVGLinks = () => { painted.links++; };
  ctx.brainPaintBubbles = () => { painted.bubbles++; };
  const kinds = [
    { id: 'a', o: { content: 200, h: 80 } },                                              // overflows: grows
    { id: 'b', o: { dataset: { border: 'electric' } } },                                   // --el-min
    { id: 'c', o: { classes: ['bfx-card'] } },                                             // --bfx-*
    { id: 'd', o: { dataset: { border: 'manhua', bubble: 'speech' } } },                   // balloon margin
    { id: 'e', o: { content: 150, h: 70, dataset: { border: 'electric' } } },              // both
    { id: 'f', o: {} }                                                                     // plain
  ];
  const fits = kinds.map(k => {
    const el = note(m, k.id, k.o);
    return { el, node: { id: k.id, border: k.o.dataset && k.o.dataset.border }, watch() {} };
  });
  m.dirty = true;   // the render just wrote the whole layer
  m.layouts = 0;
  ctx._brainFitRendered(fits);
  if (m.layouts > 2) throw new Error('laid out ' + m.layouts + ' times');
  eq(fits[0].el._inner.style.height, '200px', 'overflowing note grows to its text');
  eq(fits[4].el._inner.style.height, '150px', 'second overflowing note grows too');
  eq(fits[1].el.style._vals['--el-min'], '80px', 'electric glow sized');
  eq(fits[4].el.style._vals['--el-min'], '150px', 'electric glow sized after the grow');
  eq(fits[2].el.style._vals['--bfx-w'], '250px', 'animated border sized');
  eq(painted.links, 1, 'links repainted once, not once per grown note');
  if (!fits[3].el._inner.style.margin) throw new Error('balloon got no margin');
});

test('the old per-note way laid out once per note (what the pass replaces)', () => {
  const p = brainPage();
  const { ctx, m } = p;
  ctx.brainUpdateSVGLinks = () => {};
  ctx.brainPaintBubbles = () => {};
  const els = [0, 1, 2, 3, 4, 5].map(i => note(m, 'n' + i, { content: 120 + i, h: 80, dataset: { border: 'electric' } }));
  m.dirty = true; m.layouts = 0;
  els.forEach(el => {   // the old callback's calls, one note at a time
    const inner = el._inner;
    const over = inner.scrollHeight - inner.clientHeight;
    if (over > 1) inner.style.height = (parseFloat(ctx.getComputedStyle(inner).height) + over) + 'px';
    ctx.brainSizeElectric(el, inner);
  });
  if (m.layouts < 6) throw new Error('expected one layout per note, got ' + m.layouts);
});

test('a note drawn over by a newer render is skipped', () => {
  const p = brainPage();
  const { ctx, m } = p;
  let watched = 0;
  ctx.brainUpdateSVGLinks = () => {};
  const el = note(m, 'x', { content: 300 });
  el.isConnected = false;
  ctx._brainFitRendered([{ el, node: { id: 'x' }, watch: () => { watched++; } }]);
  eq(el._inner.style.height, '', 'detached note untouched');
  eq(watched, 0, 'no observer on a detached note');
});

/* ── The drag ─────────────────────────────────────────────── */

function dragPage() {
  const p = brainPage();
  const { ctx, m } = p;
  const els = new Map();
  ['n1', 'n2'].forEach((id, i) => {
    const el = note(m, id);
    el.style.left = (100 + i * 300) + 'px'; el.style.top = '50px';
    els.set(id, el);
  });
  const smil = [];
  Object.assign(ctx, {
    brainIsLocked: () => false, brainPushUndo() {}, brainOpts: () => ({ snap: false }),
    brainRenderCanvas() { smil.push('render'); }, brainSaveCurrentVersion() {},
    vizVisibleGraph: () => ({ nodes: [], links: [] }), vizGeomHold() {}, vizGeomRelease() {},
    vizSchedulePaint() {}, vizCancelScheduledPaint() {},
    perfSmilHold: (who, on) => smil.push(who + ':' + on),
    vizGeom: {}
  });
  ctx.viz.selectMode = false;
  ctx.brain.nodes = [{ id: 'n1', x: 100, y: 50 }, { id: 'n2', x: 400, y: 50 }];
  ctx.brain.links = [];
  ctx.brain.pan = { x: 0, y: 0 }; ctx.brain.zoom = 1;
  ctx.document.getElementById = (id) => (id === 'viz-canvas-container' ? { getBoundingClientRect: () => ({ left: 0, top: 0 }) } : null);
  ctx.document.querySelector = (sel) => { const mm = /data-node-id="([^"]+)"/.exec(sel); return mm ? els.get(mm[1]) || null : null; };
  return { ctx, els, smil, listeners: p.listeners };
}

const ev = (x, y, extra) => Object.assign({ clientX: x, clientY: y, button: 0, pointerType: 'mouse', stopPropagation() {}, target: { closest: () => null } }, extra || {});

test('a dragged note moves by translate; left/top stay until the drop', () => {
  const { ctx, els, smil } = dragPage();
  const el = els.get('n1');
  ctx.brainNodeMouseDown(ev(110, 60), 'n1');
  ctx.brainNodeDrag(ev(150, 90));
  ctx.brainNodeDrag(ev(210, 120));
  eq(el.style.left, '100px', 'left untouched while dragging');
  eq(el.style.translate, '100px 60px', 'moved on its layer');
  eq(el.style.willChange, 'translate', 'promoted while dragging');
  ctx.brainNodeDragEnd();
  eq(el.style.left, '200px', 'left written on the drop');
  eq(el.style.top, '110px', 'top written on the drop');
  eq(el.style.translate, '', 'layer offset cleared');
  eq(el.style.willChange, '', 'layer released');
  // Traced: holding the Electric crackle for a drag changed nothing.
  if (smil.some(s => s.indexOf(':') !== -1)) throw new Error('a drag paused SMIL: ' + smil.join(' '));
});

test('a group moves with the held note, all on layers', () => {
  const { ctx, els } = dragPage();
  ctx.brain.selectedNodeIds = new Set(['n1', 'n2']);
  ctx.brainNodeMouseDown(ev(110, 60), 'n1');
  ctx.brainNodeDrag(ev(160, 60));
  eq(els.get('n2').style.translate, '50px 0px', 'group member on a layer');
  eq(els.get('n2').style.left, '400px', 'group member left untouched');
  ctx.brainNodeDragEnd();
  eq(els.get('n2').style.left, '450px', 'group member left on the drop');
  eq(els.get('n2').style.translate, '', 'group member layer cleared');
});

test('with the force layout on, the others it moves keep left/top', () => {
  const { ctx, els } = dragPage();
  ctx.vizForce = { enabled: true };
  ctx.brain.selectedNodeIds = new Set(['n1', 'n2']);
  ctx.brainNodeMouseDown(ev(110, 60), 'n1');
  ctx.brainNodeDrag(ev(160, 60));
  eq(els.get('n2').style.left, '450px', 'simulation-owned note by left');
  eq(els.get('n2').style.translate, '', 'no layer offset under the simulation');
  eq(els.get('n1').style.translate, '50px 0px', 'the held note still on its layer');
  ctx.brainNodeDragEnd();
});

test('a press without a move leaves no layer and no hold behind', () => {
  const { ctx, els, smil } = dragPage();
  ctx.brainNodeMouseDown(ev(110, 60), 'n1');
  ctx.brainNodeDrag(ev(111, 61));     // under the 3px threshold
  ctx.brainNodeDragEnd();
  eq(els.get('n1').style.translate, '', 'no offset');
  eq(smil.filter(s => s.endsWith(':true')).length, 0, 'never held');
});

/* ── A new note's editor ───────────────────────────────────── */

test('a new note opens its editor after the fit pass, not inside the render', () => {
  const p = brainPage();
  const { ctx } = p;
  const order = [];
  Object.assign(ctx, {
    brainPushUndo() {}, _brainEnsureVersion() {}, generateId: () => 'abc123',
    brainRenderCanvas() { order.push('render'); ctx.setTimeout(() => order.push('fit'), 0); },
    brainOpenEditor: (n) => order.push('editor:' + n.id.slice(0, 3))
  });
  ctx.brain.activeVersionId = 'v1';
  ctx.brain.nodes = [];
  ctx.brain.pan = { x: 0, y: 0 }; ctx.brain.zoom = 1;
  ctx.brainAddCommentNode(10, 20);
  eq(order, ['render'], 'nothing opened in the render task');
  p.run();
  eq(order, ['render', 'fit', 'editor:bn_'], 'editor after the fit');
});

/* ── SMIL holds (perf-freeze.js) ───────────────────────────── */

function freezePage() {
  const svgs = [];
  const mk = (pausedByOwner) => {
    const s = { paused: !!pausedByOwner, ownerSVGElement: null,
      pauseAnimations() { this.paused = true; }, unpauseAnimations() { this.paused = false; },
      animationsPaused() { return this.paused; } };
    svgs.push(s);
    return s;
  };
  const electric = mk(false), other = mk(true);
  const anims = [{ ownerSVGElement: electric }, { ownerSVGElement: electric }, { ownerSVGElement: other }];
  const ctx = {
    console, Set, Map, WeakSet, Array, Object,
    document: {
      getAnimations: () => [], querySelectorAll: (sel) => (/animate/.test(sel) ? anims : []),
      body: {}, addEventListener() {}, documentElement: { classList: { contains: () => false } }
    },
    MutationObserver: function () { this.observe = () => {}; },
    queueMicrotask() {}, setTimeout() { return 1; }, clearTimeout() {}, getComputedStyle: () => ({}),
    innerWidth: 1000, innerHeight: 800
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/perf-freeze.js'), 'utf8'), ctx);
  return { ctx, electric, other };
}

test('SMIL pauses with the first holder and resumes with the last', () => {
  const { ctx, electric } = freezePage();
  ctx.perfSmilHold('window', true);
  eq(electric.paused, true, 'paused for a window');
  ctx.perfSmilHold('other', true);
  ctx.perfSmilHold('window', false);
  eq(electric.paused, true, 'still held by the other holder');
  ctx.perfSmilHold('other', false);
  eq(electric.paused, false, 'running again');
});

test('an svg its own code had paused is left paused', () => {
  const { ctx, other } = freezePage();
  ctx.perfSmilHold('window', true);
  ctx.perfSmilHold('window', false);
  eq(other.paused, true, 'not ours to resume');
});

test('a window freeze holds SMIL, and the thaw lets it go even with no CSS loops', () => {
  const { ctx, electric } = freezePage();
  ctx._pfFreeze([]);
  eq(electric.paused, true, 'frozen with the window');
  ctx._pfThaw();
  eq(electric.paused, false, 'thawed');
});

/* ── Which windows freeze the page (perf-freeze.js) ────────── */

// A full-screen window, blurred or only dimmed, under a given Blur setting.
function windowPage(htmlClass, blurred) {
  const win = { hasAttribute: () => false, classList: { contains: () => false },
    getBoundingClientRect: () => ({ width: 1000, height: 800 }) };
  const ctx = {
    console, Set, Map, WeakSet, Array, Object,
    document: {
      getAnimations: () => [], querySelectorAll: (sel) => (/overlay/.test(sel) ? [win] : []),
      body: {}, addEventListener() {}, documentElement: { classList: { contains: (c) => c === htmlClass } }
    },
    MutationObserver: function () { this.observe = () => {}; },
    queueMicrotask() {}, setTimeout() { return 1; }, clearTimeout() {},
    getComputedStyle: (el, pseudo) => ({ display: 'flex', visibility: 'visible', position: 'fixed',
      backdropFilter: blurred && !pseudo ? 'blur(10px)' : 'none' }),
    innerWidth: 1000, innerHeight: 800
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/perf-freeze.js'), 'utf8'), ctx);
  return ctx;
}

test('a dimmed window (Blur Light or Off) does not freeze the page', () => {
  // Traced in Chrome/Edge: with the page behind paused, the window's own
  // frames were skipped (the note editor's X drew 3 frames of 58).
  eq(windowPage('glass-lite', false).perfFreezeOpen().length, 0, 'Light');
  eq(windowPage('no-glass', false).perfFreezeOpen().length, 0, 'Off');
});

test('a blurred window (Blur Full) still freezes the page', () => {
  eq(windowPage('', true).perfFreezeOpen().length, 1, 'Full');
});

test('behind a blurred window a dot keeps frames drawn while it is used, and goes with the thaw', () => {
  // Traced under Blur Full: with the page paused the window's own hovers drew
  // 19 frames of 50; a running compositor animation brought every frame back.
  let clock = 0, windows = 1, timer = null;
  const made = [], anims = [], listeners = {};
  const win = { hasAttribute: () => false, classList: { contains: () => false },
    getBoundingClientRect: () => ({ width: 1000, height: 800 }) };
  const body = { appendChild(el) { el.isConnected = true; made.push(el); } };
  const ctx = {
    console, Set, Map, WeakSet, Array, Object,
    performance: { now: () => clock },
    document: {
      getAnimations: () => [],
      querySelectorAll: (sel) => (/overlay/.test(sel) ? (windows ? [win] : []) : []),
      addEventListener(type, fn) { listeners[type] = fn; },
      createElement() {
        const el = { style: {}, isConnected: false, setAttribute() {},
          remove() { this.isConnected = false; },
          animate(kf, opts) { const a = { opts, cancelled: false, cancel() { this.cancelled = true; } }; anims.push(a); return a; } };
        return el;
      },
      body, documentElement: { classList: { contains: () => false } }
    },
    MutationObserver: function () { this.observe = () => {}; },
    queueMicrotask() {}, setTimeout(fn) { timer = fn; return 1; }, clearTimeout() {},
    getComputedStyle: (el, pseudo) => ({ display: 'flex', visibility: 'visible', position: 'fixed',
      backdropFilter: pseudo ? 'none' : 'blur(10px)' }),
    innerWidth: 1000, innerHeight: 800
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/perf-freeze.js'), 'utf8'), ctx);

  listeners.pointermove();
  eq(made.length, 0, 'no dot while nothing is frozen');
  ctx.perfFreezeCheck();
  eq(made.length, 1, 'a dot as the window opens');
  eq(anims.length, 1, 'pulsing');
  eq(anims[0].opts.iterations === Infinity, false, 'a finite pulse, or the freeze would pause it');
  clock = 200; listeners.pointermove();
  eq(anims.length, 1, 'not restarted on every move');
  clock = 700; listeners.keydown();
  eq(anims.length, 2, 'restarted once half run out');
  eq(anims[0].cancelled, true, 'the old pulse cancelled');
  windows = 0; clock = 1000;
  ctx.perfFreezeCheck();
  eq(anims.length, 2, 'the closing fade is still within the last pulse');
  timer();
  eq(made[0].isConnected, false, 'the dot goes with the thaw');
  eq(anims[1].cancelled, true, 'and its pulse');
  listeners.pointermove();
  eq(made.length, 1, 'none after the thaw');
});

console.log(failed ? `${failed} failed, ${passed} passed` : `all passed (${passed})`);
process.exit(failed ? 1 : 0);
