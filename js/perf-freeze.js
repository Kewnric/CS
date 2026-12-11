/* ============================================================
   PERF-FREEZE — nothing animates behind a window that covers the page
   ------------------------------------------------------------
   A backdrop blur is redrawn on every frame in which anything under it
   changes. The page has a few endless loops (the sidebar rail's glow, a
   header icon's ring, the attempt's crystal, the music beat...), so with a
   blurred window open the whole screen was re-blurred every frame: the
   Session Setup window took the Coding Library from 60 to ~22 fps, the Run
   Code window the attempt to ~35. Paused behind the window -- where they are
   blurred out of sight anyway -- the blur is drawn once and stays.

   An open window counts when it is fixed over (nearly) the whole screen and
   has a backdrop blur, on itself or on its ::before: in practice Settings >
   Blur > Full. A window whose blur that setting took away (Light, the
   default, or Off) only dims the page, and does NOT count. Freezing behind
   those saved ~5% of the GPU, and in Chrome/Edge (traced on a Radeon RX 580,
   120 Hz) it stopped the window itself from being drawn: with everything
   behind it paused, the compositor skipped almost every frame of the
   window's own animations. The Brain note editor's X spun in 3 drawn frames
   of 58, the New Canvas name box dropped 25 frames opening, and every icon
   and hover in the window looked stuck. Left moving, both drew every frame.
   Behind a blurred window the same happens, so there a dot keeps the frames
   coming while you use the window (_pfKeepDrawing, below).
   A floating window (the terminal's dash, the note editor unblurred) is
   marked .is-floating and does not count either. Each frozen element gets an
   inline animation-play-state that is taken off again (so its own CSS, hover
   pauses included, rules it afterwards); animations on pseudo-elements and
   script animations are paused and played through the API.
   ============================================================ */

const PERF_FREEZE_SEL = '.modal-overlay, .smp-overlay, .run-code-overlay, .cheat-overlay, .viz-comment-editor-overlay, '
  + '.mx-overlay, .mt-overlay, .np-sheet-overlay, .np-zoom-overlay, .np-edit-overlay, .padm-overlay, '
  + '.set-builder-overlay, .prereq-picker-overlay, .nb-tags-overlay, .nb-import-overlay, .acct-recovery, .sw-overlay';

const _pf = { els: new Map(), anims: new Set(), queued: false, watched: new WeakSet(), open: false, thaw: 0 };
/* A closing window fades out over ~0.2-0.3 s, still blurred; letting the page
   move again during that fade re-blurred it every frame. */
const PERF_FREEZE_THAW_MS = 380;

/** Is a blurred window covering the page? Painters that tick fast (the
 *  stopwatch's milliseconds) hold still meanwhile. */
function perfFreezeActive() { return _pf.open; }

function _pfHasBlur(el) {
  const blurred = cs => {
    const v = cs && (cs.backdropFilter || cs.webkitBackdropFilter);
    return !!v && v !== 'none' && !/blur\(0(px)?\)/.test(v);
  };
  return blurred(getComputedStyle(el)) || blurred(getComputedStyle(el, '::before'));
}

/** The blurred windows covering the screen right now. A dimmed one (its
 *  blur taken away by Settings > Blur) is left out: see the top of the file. */
function perfFreezeOpen() {
  const out = [];
  document.querySelectorAll(PERF_FREEZE_SEL).forEach(el => {
    if (el.hasAttribute('data-mx-ghost') || el.classList.contains('hidden') || el.classList.contains('is-floating')) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position !== 'fixed') return;
    const r = el.getBoundingClientRect();
    if (r.width < innerWidth * 0.9 || r.height < innerHeight * 0.9) return;
    if (_pfHasBlur(el)) out.push(el);
  });
  return out;
}

/* SMIL animations (an <animate> inside an <svg>) are not in
   document.getAnimations(), so they never froze. The Electric note border is
   one: four noise fields scrolled every frame, the whole filter recomputed
   each time, re-blurring a frosted window over the canvas every frame. Each
   one's outermost <svg> is a time container, paused and resumed whole.
   Holders: 'window' (a blurred covering window, below); the animations run
   again once no holder is left. Not held for a note drag: traced, holding it
   then changed nothing. */
const _pfSmil = { holders: new Set(), paused: new Set() };

function perfSmilHold(who, on) {
  if (on) _pfSmil.holders.add(who); else _pfSmil.holders.delete(who);
  if (_pfSmil.holders.size) {
    document.querySelectorAll('animate, animateTransform, animateMotion').forEach(a => {
      let svg = a.ownerSVGElement;
      while (svg && svg.ownerSVGElement) svg = svg.ownerSVGElement;
      if (!svg || _pfSmil.paused.has(svg) || typeof svg.pauseAnimations !== 'function') return;
      if (svg.animationsPaused && svg.animationsPaused()) return;   // paused by its own code: not ours to resume
      svg.pauseAnimations();
      _pfSmil.paused.add(svg);
    });
    return;
  }
  _pfSmil.paused.forEach(svg => { try { svg.unpauseAnimations(); } catch (_) { /* gone */ } });
  _pfSmil.paused.clear();
}

function _pfFreeze(open) {
  perfSmilHold('window', true);
  document.getAnimations().forEach(a => {
    const fx = a.effect;
    const t = fx && fx.target;
    if (!t || a.playState !== 'running' || fx.getTiming().iterations !== Infinity) return;
    if (open.some(o => o.contains(t))) return;
    if (typeof CSSAnimation !== 'undefined' && a instanceof CSSAnimation && !fx.pseudoElement) {
      if (_pf.els.has(t)) return;
      _pf.els.set(t, t.style.animationPlayState);
      t.style.animationPlayState = 'paused';
    } else if (!_pf.anims.has(a)) {
      _pf.anims.add(a);
      a.pause();
    }
  });
}

/* With everything behind a window paused, Chrome/Edge skip drawing most of
   the window's own changes too: under Blur Full the New Canvas box's button
   hover drew 19 frames of 50 and the note editor's opening 50 of 102. Any
   running compositor animation keeps every frame drawn, so while the page is
   frozen a 2px dot in the corner, all but invisible, pulses for a second
   after the freeze starts, as the window closes, and after each move, press,
   wheel or key: then both drew every frame. Idle, it stops and the GPU rests
   (traced, note editor open: 10 ms a second still, 130 with the dot pulsing,
   610 with the page moving). Its pulse is finite, so _pfFreeze leaves it be. */
const PERF_KEEP_MS = 1000;
const _pfKeep = { el: null, anim: null, until: 0 };

function _pfKeepDrawing() {
  if (!_pf.open) return;
  const now = performance.now();
  if (_pfKeep.anim && _pfKeep.until - now > PERF_KEEP_MS / 2) return;
  if (!_pfKeep.el || !_pfKeep.el.isConnected) {
    const el = document.createElement('div');
    el.className = 'perf-keep';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;pointer-events:none;'
      + 'z-index:2147483647;background:#000;opacity:.004;will-change:opacity;contain:strict';
    document.body.appendChild(el);
    _pfKeep.el = el;
  }
  if (_pfKeep.anim) _pfKeep.anim.cancel();
  _pfKeep.anim = _pfKeep.el.animate([{ opacity: 0.004 }, { opacity: 0.006 }], { duration: PERF_KEEP_MS });
  _pfKeep.until = now + PERF_KEEP_MS;
}

function _pfKeepStop() {
  if (_pfKeep.anim) { _pfKeep.anim.cancel(); _pfKeep.anim = null; }
  if (_pfKeep.el) { _pfKeep.el.remove(); _pfKeep.el = null; }
}

function _pfThaw() {
  _pfKeepStop();
  perfSmilHold('window', false);
  _pf.els.forEach((prev, el) => { el.style.animationPlayState = prev || ''; });
  _pf.els.clear();
  _pf.anims.forEach(a => { try { a.play(); } catch (_) { /* gone */ } });
  _pf.anims.clear();
}

function perfFreezeCheck() {
  _pf.queued = false;
  const open = perfFreezeOpen();
  open.forEach(_pfWatch);
  if (open.length) {
    clearTimeout(_pf.thaw);
    _pf.thaw = 0;
    // A blurred window has just opened: time whether the blur lags here.
    if (!_pf.open && typeof glassProbe === 'function' && open.some(_pfHasBlur)) glassProbe();
    _pf.open = true;
    _pfFreeze(open);   // also catches loops that started behind it since
    _pfKeepDrawing();  // its opening
    return;
  }
  if (!_pf.els.size && !_pf.anims.size && !_pfSmil.holders.has('window')) { _pf.open = false; _pfKeepStop(); return; }
  if (_pf.thaw) return;
  _pfKeepDrawing();    // its closing fade
  _pf.thaw = setTimeout(() => {
    _pf.thaw = 0;
    if (perfFreezeOpen().length) return;
    _pf.open = false;
    _pfThaw();
  }, PERF_FREEZE_THAW_MS);
}

function _pfQueue() {
  if (_pf.queued) return;
  _pf.queued = true;
  // Before the next frame: the window's first frame is already a still page.
  // Reading its blur and display styles it now, which the frame needs anyway.
  queueMicrotask(perfFreezeCheck);
}

const _pfClassObs = new MutationObserver(_pfQueue);
function _pfWatch(el) {
  if (_pf.watched.has(el)) return;
  _pf.watched.add(el);
  _pfClassObs.observe(el, { attributes: true, attributeFilter: ['class', 'style'] });
}

(function perfFreezeWire() {
  if (typeof document.getAnimations !== 'function') return;
  document.querySelectorAll(PERF_FREEZE_SEL).forEach(_pfWatch);
  // Windows built on demand are put on <body>; one leaving is a close.
  new MutationObserver(records => {
    for (const r of records) {
      for (const n of r.addedNodes) if (n.nodeType === 1 && n.matches(PERF_FREEZE_SEL)) { _pfWatch(n); _pfQueue(); }
      for (const n of r.removedNodes) if (n.nodeType === 1 && n.matches(PERF_FREEZE_SEL)) _pfQueue();
    }
  }).observe(document.body, { childList: true });
  ['pointermove', 'pointerdown', 'wheel', 'keydown'].forEach(type =>
    document.addEventListener(type, () => { if (_pf.open) _pfKeepDrawing(); }, { capture: true, passive: true }));
})();
