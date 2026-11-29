#!/usr/bin/env node
/* Runs every canvas scene in js/ambient-scenes.js under Node, on a stub 2D
   context that accepts any call, and checks that:
   - the file adds exactly one global (AmbScenes) and its 15 scenes;
   - each scene mounts, warms up and draws 20 simulated seconds without
     throwing, on a pane the scene's own shape and on a wide one;
   - the cover fit centres the scene and covers the pane;
   - a canvas that leaves the document is dropped and the loop stops;
   - releaseExcept lets go of an unshown scene's prerendered pictures.
   It does not judge how anything looks: that needs a browser.

   Usage: node tools/test-ambient-scenes.js [repo root] */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = process.argv[2] || path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'js/ambient-scenes.js'), 'utf8');

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log('FAIL ' + msg); } };

/* A 2D context that takes any call. Gradients and patterns answer
   addColorStop; measureText answers a width. */
function stubCtx(canvas) {
  const store = { canvas };
  const fn = () => {};
  const gradient = { addColorStop: fn };
  return new Proxy(store, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createConicGradient' || k === 'createPattern') return () => gradient;
      if (k === 'measureText') return (s) => ({ width: String(s).length * 7, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 });
      if (k === 'getLineDash') return () => [];
      if (k === 'isPointInPath') return () => false;
      if (k === 'getImageData' || k === 'createImageData') return (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(0, (w | 0) * (h | 0) * 4)) });
      if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      return fn;
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

let paneW = 380, paneH = 871;
function makeCanvas() {
  const c = {
    width: 300, height: 150, className: '', dataset: {}, isConnected: false,
    get clientWidth() { return this.isConnected ? paneW : 0; },
    get clientHeight() { return this.isConnected ? paneH : 0; },
    setAttribute() {}, remove() { this.isConnected = false; if (this._pin) this._pin.children = this._pin.children.filter((x) => x !== this); },
  };
  c.getContext = () => (c._ctx || (c._ctx = stubCtx(c)));
  return c;
}
function makePin() {
  return {
    children: [],
    get firstChild() { return this.children[0] || null; },
    querySelector(sel) { return sel.includes('canvas.amb-canvas') ? (this.children.find((c) => c.className === 'amb-canvas') || null) : null; },
    insertBefore(c) { this.children.unshift(c); c.isConnected = true; c._pin = this; },
  };
}

let rafQ = [];
const observers = [];
const sandbox = {
  console, Math, Date, Map, Set, Array, Object, String, Number, Uint8Array, Uint8ClampedArray, Float32Array, Proxy, JSON,
  document: { createElement: (tag) => { if (tag !== 'canvas') throw new Error('unexpected element ' + tag); return makeCanvas(); } },
  requestAnimationFrame: (cb) => { rafQ.push(cb); return rafQ.length; },
  ResizeObserver: class { constructor(cb) { this.cb = cb; observers.push(this); } observe() {} disconnect() { this.off = true; } },
  matchMedia: () => ({ matches: false, addEventListener() {} }),
  devicePixelRatio: 1.25,
};
sandbox.window = sandbox;
vm.createContext(sandbox);
const before = new Set(Object.keys(sandbox));
vm.runInContext(src, sandbox, { filename: 'ambient-scenes.js' });
const added = Object.keys(sandbox).filter((k) => !before.has(k));
ok(added.length === 1 && added[0] === 'AmbScenes', 'one global, AmbScenes (got ' + added.join(',') + ')');

const AS = sandbox.AmbScenes;
const ids = AS.themes.flatMap((th) => th.scenes.map((s) => s.id));
ok(AS.themes.length === 3, 'three themes');
ok(ids.length === 15, '15 scenes (got ' + ids.length + ')');

/* The picker's list in js/ambient.js must name exactly these. */
const ambSrc = fs.readFileSync(path.join(root, 'js/ambient.js'), 'utf8');
const listed = [...ambSrc.matchAll(/\{ id: '([a-z-]+)',\s+scene: true/g)].map((m) => m[1]);
ok(listed.length === 15 && listed.every((id) => ids.includes(id)), 'js/ambient.js lists the same 15 scene ids');

let now = 0;
function frames(n, ms = 1000 / 60) {
  for (let i = 0; i < n; i++) {
    const q = rafQ; rafQ = [];
    now += ms;
    q.forEach((cb) => cb(now));
  }
}

for (const [w, h] of [[380, 871], [760, 700]]) {
  paneW = w; paneH = h;
  for (const id of ids) {
    const pin = makePin();
    let cv;
    try {
      cv = AS.mount(pin, id);
      frames(20 * 60);               // 20 seconds at 60 fps (dt is capped at 0.05)
      frames(40, 200);               // and a few long gaps, as after a hidden tab
    } catch (e) {
      ok(false, id + ' @' + w + 'x' + h + ' threw: ' + (e && e.stack || e));
      continue;
    }
    const st = cv._ambStage;
    ok(st && st.drawn, id + ' @' + w + 'x' + h + ' drew');
    // Cover: the scaled scene spans the canvas both ways, centred.
    const sw = 380 * st.scale, sh = 871 * st.scale;
    ok(sw >= cv.width - 0.5 && sh >= cv.height - 0.5, id + ' covers the pane');
    ok(Math.abs(st.ox * 2 + sw - cv.width) < 0.5 && Math.abs(st.oy * 2 + sh - cv.height) < 0.5, id + ' is centred');
    ok(cv.width * cv.height <= 1100000 + 2000, id + ' stays inside the pixel budget');
    // A second mount of the same scene keeps the canvas (no restart).
    ok(AS.mount(pin, id) === cv, id + ' is not restarted by a second mount');
    cv.remove();
    frames(2);
    ok(st.active === false, id + ' is dropped once its canvas leaves');
  }
}
ok(rafQ.length === 0, 'the loop stops when no scene is left');

// Release: after showing two scenes, keeping one lets the other's pictures go.
paneW = 380; paneH = 871;
const p1 = makePin(), p2 = makePin();
AS.mount(p1, 'skyward-isles'); AS.mount(p2, 'sky-voyage'); frames(3);
AS.unmount(p2); frames(1);
AS.releaseExcept('skyward-isles');
const again = AS.mount(p2, 'sky-voyage'); frames(3);
ok(again && again._ambStage.drawn, 'a released scene draws again when chosen');
AS.unmount(p1); AS.unmount(p2); frames(2);

console.log(fails ? fails + ' failed' : 'all ' + ids.length + ' scenes ran (2 pane shapes), cover fit, budget, drop and release ok');
process.exit(fails ? 1 : 0);
