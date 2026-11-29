#!/usr/bin/env node
/* Plays V1 to V3 of js/boss-break-fx.js under Node, on a stub 2D context, and
   checks that:
   - the file adds exactly one global, BossBreakFx, with three variants;
   - each plays through its whole length without throwing, makes particles,
     and takes its canvas off the page at the end;
   - stop() and a guard element leaving the page end it early;
   - "No shake" keeps the effect's own shake at zero.
   getImageData answers "solid" everywhere, so the masks (the avatar, the
   crystal) are full and every shard path runs. It does not judge how anything
   looks: that needs a browser.

   Usage: node tools/test-boss-break-fx.js [repo root] */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = process.argv[2] || path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'js/boss-break-fx.js'), 'utf8');

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log('FAIL ' + msg); } };

let maxShift = 0;
function stubCtx(canvas) {
  const store = { canvas };
  const fn = () => {};
  const gradient = { addColorStop: fn };
  return new Proxy(store, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => gradient;
      if (k === 'measureText') return (s) => ({ width: String(s).length * 7 });
      if (k === 'getImageData') return (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray((w | 0) * (h | 0) * 4).fill(255) });
      return fn;
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

const body = { children: [], appendChild(c) { this.children.push(c); c.isConnected = true; c.parentNode = this; }, removeChild(c) { this.children = this.children.filter((x) => x !== c); c.isConnected = false; c.parentNode = null; } };
let rafQ = [];
const sandbox = {
  console, Math, Array, Object, String, Number, Map, Set, Proxy, Uint8ClampedArray, parseInt, Promise,
  document: {
    body,
    createElement(tag) {
      if (tag !== 'canvas') throw new Error('unexpected element ' + tag);
      const c = { width: 300, height: 150, style: {}, isConnected: false, setAttribute() {} };
      c.getContext = () => (c._ctx || (c._ctx = stubCtx(c)));
      return c;
    },
  },
  innerWidth: 1600, innerHeight: 900, devicePixelRatio: 1.25,
  requestAnimationFrame: (cb) => { rafQ.push(cb); return rafQ.length; },
  cancelAnimationFrame: () => {},
  addEventListener() {}, removeEventListener() {},
};
sandbox.window = sandbox;
vm.createContext(sandbox);
const before = new Set(Object.keys(sandbox));
vm.runInContext(src, sandbox, { filename: 'boss-break-fx.js' });
const added = Object.keys(sandbox).filter((k) => !before.has(k));
ok(added.length === 1 && added[0] === 'BossBreakFx', 'one global, BossBreakFx (got ' + added.join(',') + ')');

const FX = sandbox.BossBreakFx;
ok(FX.variants.length === 3, 'three variants');
ok(FX.variants.map((v) => v.name).join('|') === 'Polygon shatter|Glass burst|Data dissolve', 'V1-V3 are the Shards set\'s first three');

let now = 0;
function frames(n) { for (let i = 0; i < n; i++) { const q = rafQ; rafQ = []; now += 1000 / 60; q.forEach((cb) => cb(now)); } }

for (const v of FX.variants) {
  for (const shake of [true, false]) {
    maxShift = 0;
    let peak = 0, run;
    try {
      run = FX.play(v.id, { shake });
      ok(run && run.len > 0, v.id + ' returns its length');
      ok(body.children.length === 1 && body.children[0].id === 'boss-shatter-overlay', v.id + ' puts one overlay canvas on the page');
      for (let i = 0; i < Math.ceil(run.len * 60) + 30 && FX.playing(); i++) { frames(1); peak = Math.max(peak, FX._count()); maxShift = Math.max(maxShift, FX._shift()); }
    } catch (e) {
      ok(false, v.id + ' threw: ' + (e && e.stack || e));
      FX.stop();
      continue;
    }
    ok(peak > 20, v.id + ' made particles (peak ' + peak + ')');
    ok(!FX.playing() && body.children.length === 0, v.id + ' removes itself when done');
    if (!shake) ok(maxShift === 0, v.id + ' holds still with No shake (moved ' + maxShift.toFixed(2) + 'px)');
    // Glass burst is the one with its own shake in the source: it must still have it.
    if (shake && v.id === 'v2') ok(maxShift > 0, 'v2 still shakes with shake on');
  }
}

// stop() and the guard end it early.
FX.play('v1'); frames(10); FX.stop();
ok(!FX.playing() && body.children.length === 0, 'stop() takes it off the page');
const guard = { isConnected: true };
FX.play('v2', { guard }); frames(5); guard.isConnected = false; frames(2);
ok(!FX.playing() && body.children.length === 0, 'it stops when its boss bar leaves the page');
ok(FX.play('v9') && FX.playing(), 'an unknown id plays V1');
FX.stop();

console.log(fails ? fails + ' failed' : 'V1-V3 played through (shake on and off), stop and guard ok');
process.exit(fails ? 1 : 0);
