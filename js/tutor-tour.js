/* ============================================================
   TUTOR-TOUR.JS — the tour: a spotlight walk through a level's controls
   Each stop puts four dim panels around one control, so the control itself
   stays clickable, and a ring on it; the tutor says what it does. The tour
   moves on when the control is used for real (a click, or Ctrl+Space for the
   peek), or on Skip. Stops whose control is not on screen are left out.

   While touring, the tutor's box sits on the page above the dimming
   (tutor-dialog.js's _tdMount asks ttActive()), and anything else the tutor
   says (Check task's answer, LEVEL CLEARED) gets a "Continue the tour" choice
   and holds the tour (ttDecorate), so the tour never talks over it.
   Started from the greeting (offered once, `toured` in ssp.tutor) or the
   Feel panel's Tutor page.
   ============================================================ */

const TT_AFTER_MS = 1100;   // after the real click: time to see what it did
const TT_PAD = 6;           // the spotlight's margin around its control

const TT_STEPS = [
  { sel: ".pp-tab[onclick*=\"ppSwitchTab('tasks')\"]", wait: 'click',
    say: 'The <b>Tasks</b> tab: the level, one small step at a time. Click it.' },
  { sel: '.gt-check-btn', wait: 'click',
    say: '<b>Check task</b> looks at your code for the task you are on, and says what is right and what is missing. Click it.' },
  { sel: '.gt-auto', wait: 'click',
    say: '<b>Auto-check</b>: when it is on, a pause in your typing checks the task by itself. Click to switch it.' },
  { sel: '.line-fold:not(.cmt)', wait: 'click',
    say: 'A <b>fold arrow</b> tucks a block of code away so you can see around it. Nothing is lost. Click it (and again to open it).' },
  { sel: '.line-fold.cmt', wait: 'click',
    say: 'The green arrow hides a <b>comment</b>; Shift+click hides every comment. Click it.' },
  { sel: '#editor-textarea', wait: 'key:ctrl+space',
    say: 'Hold <b>Ctrl+Space</b> in the code to peek at the target: the lines still missing show faint. Try it now.' },
  { sel: '#ed-stack-btn', wait: 'click',
    say: 'The <b>stack window</b> draws memory where your cursor is: variables, pointers as arrows, the heap. Click it.' },
  { sel: '#pp-runcode-btn', wait: 'click',
    say: '<b>Run Code</b> compiles your program and runs it in the terminal. Click it.' },
  { sel: '#pp-check-btn', wait: 'click',
    say: '<b>Check Code</b> runs every test. With every task and every test passing, the level is cleared. Click it.' }
];

// The tour in progress, or null: { i, shown, resolved, paused, timer, parts }.
let _tt = null;

function ttActive() { return !!_tt; }

/** The step's control, if it is on screen. */
function _ttFind(step) {
  let el = null;
  try { el = document.querySelector(step.sel); } catch (e) { return null; }
  if (!el || typeof el.getBoundingClientRect !== 'function') return null;
  const r = el.getBoundingClientRect();
  return r && r.width > 0 && r.height > 0 ? el : null;
}

function _ttClearOverlay() {
  if (!_tt) return;
  (_tt.parts || []).forEach(p => { if (p && p.remove) p.remove(); });
  _tt.parts = [];
}

/** Dim everything but the control's rect, and ring it. */
function _ttPlace() {
  if (!_tt || _tt.paused || _tt.resolved) return;
  const el = _ttFind(TT_STEPS[_tt.i]);
  _ttClearOverlay();
  if (!el) return;
  const r = el.getBoundingClientRect();
  const W = typeof innerWidth === 'number' ? innerWidth : 1200, H = typeof innerHeight === 'number' ? innerHeight : 800;
  const top = Math.max(0, r.top - TT_PAD), left = Math.max(0, r.left - TT_PAD);
  const right = Math.min(W, r.right + TT_PAD), bottom = Math.min(H, r.bottom + TT_PAD);
  const box = (cls, x, y, w, h) => {
    const d = document.createElement('div');
    d.className = cls;
    d.setAttribute('aria-hidden', 'true');
    Object.assign(d.style, { left: x + 'px', top: y + 'px', width: Math.max(0, w) + 'px', height: Math.max(0, h) + 'px' });
    document.body.appendChild(d);
    _tt.parts.push(d);
  };
  box('tt-dim', 0, 0, W, top);
  box('tt-dim', 0, bottom, W, H - bottom);
  box('tt-dim', 0, top, left, bottom - top);
  box('tt-dim', right, top, W - right, bottom - top);
  box('tt-ring', left, top, right - left, bottom - top);
}

/** How many stops, counting those already shown and those on screen from here. */
function _ttCount() {
  let n = _tt.shown;
  for (let j = _tt.i + 1; j < TT_STEPS.length; j++) if (_ttFind(TT_STEPS[j])) n++;
  return n;
}

function _ttShow() {
  const step = TT_STEPS[_tt.i];
  const el = _ttFind(step);
  if (!el) { _ttNext(); return; }
  _tt.resolved = false;
  _tt.paused = false;
  try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* not in a scroller */ }
  _ttPlace();
  if (typeof tdSay === 'function') {
    tdSay({ tour: true, mood: 'info', html: '<b>Tour · ' + _tt.shown + ' of ' + _ttCount() + '.</b> ' + step.say,
      choices: [{ label: 'Skip', run: _ttNext }, { label: 'Stop the tour', run: () => ttStop(true) }],
      avoid: el.getBoundingClientRect() });
  }
}

/** The next stop on screen, or the end. */
function _ttNext() {
  if (!_tt) return;
  if (_tt.timer) { clearTimeout(_tt.timer); _tt.timer = null; }
  _ttClearOverlay();
  let j = _tt.i + 1;
  while (j < TT_STEPS.length && !_ttFind(TT_STEPS[j])) j++;
  if (j >= TT_STEPS.length) { _ttEnd(); return; }
  _tt.i = j;
  _tt.shown++;
  _ttShow();
}

/** The control was used: let what it did show, then move on. */
function _ttResolve() {
  _tt.resolved = true;
  _ttClearOverlay();
  _tt.timer = setTimeout(() => { if (!_tt) return; _tt.timer = null; if (!_tt.paused) _ttNext(); }, TT_AFTER_MS);
}

function _ttOnClick(e) {
  if (!_tt) return;
  const t = e && e.target;
  // The tutor's x closes its box, a stop or a message holding the tour: either way the tour ends.
  if (t && typeof t.closest === 'function' && t.closest('.td-x')) { ttStop(true); return; }
  if (_tt.paused || _tt.resolved) return;
  const step = TT_STEPS[_tt.i];
  if (!step || step.wait !== 'click') return;
  let el = null;
  try { el = document.querySelector(step.sel); } catch (x) { return; }
  if (el && t && (t === el || (typeof el.contains === 'function' && el.contains(t)))) _ttResolve();
}

function _ttOnKey(e) {
  if (!_tt || !e) return;
  // Esc closes the tutor's box, held message or stop alike, and ends the tour with it.
  if (e.key === 'Escape') { ttStop(true); return; }
  if (_tt.paused || _tt.resolved) return;
  const step = TT_STEPS[_tt.i];
  if (step && step.wait === 'key:ctrl+space' && e.ctrlKey && (e.code === 'Space' || e.key === ' ')) _ttResolve();
}

function _ttOnMove() { _ttPlace(); }
// Leaving the page ends the tour; its box sits on the page, so it goes too.
function _ttOnLeave() { ttStop(true); }

/**
 * The tutor is about to say something. While touring, anything that is not
 * the tour's own holds the tour and offers to continue it.
 */
function ttDecorate(o) {
  if (!_tt || !o || o.tour) return o;
  _tt.paused = true;
  if (_tt.timer) { clearTimeout(_tt.timer); _tt.timer = null; }
  _ttClearOverlay();
  return Object.assign({}, o, { choices: (o.choices || []).concat([{ label: 'Continue the tour', run: _ttResume }]) });
}

/** Back to the tour: the same stop if it was not used yet, else the next. */
function _ttResume() {
  if (!_tt) return;
  _tt.paused = false;
  if (_tt.resolved) _ttNext(); else _ttShow();
}

/** Start the tour on this screen. */
function ttStart() {
  if (_tt) ttStop(false);
  // Out of the Feel panel (or any popover) first: the tour is about the page under it.
  try { document.querySelectorAll('.js-hold-pop.is-open').forEach(c => c.classList.remove('is-open')); } catch (e) { /* stub */ }
  if (!TT_STEPS.some(s => _ttFind(s))) {
    if (typeof tdSay === 'function') {
      tdSay({ mood: 'info', html: 'The tour walks through a level\'s buttons. Open a level with tasks, then take it from the Tutor page.',
        choices: [{ label: 'OK', run: () => { if (typeof tdClose === 'function') tdClose(); } }] });
    }
    return;
  }
  _tt = { i: -1, shown: 0, resolved: false, paused: false, timer: null, parts: [] };
  document.addEventListener('click', _ttOnClick, true);
  document.addEventListener('keydown', _ttOnKey, true);
  if (typeof addEventListener === 'function') {
    addEventListener('resize', _ttOnMove);
    addEventListener('scroll', _ttOnMove, true);
    addEventListener('hashchange', _ttOnLeave);
  }
  _ttNext();
}

/** End the tour. byUser: the learner stopped it (the tour's box goes too). */
function ttStop(byUser) {
  if (!_tt) return;
  if (_tt.timer) clearTimeout(_tt.timer);
  _ttClearOverlay();
  document.removeEventListener('click', _ttOnClick, true);
  document.removeEventListener('keydown', _ttOnKey, true);
  if (typeof removeEventListener === 'function') {
    removeEventListener('resize', _ttOnMove);
    removeEventListener('scroll', _ttOnMove, true);
    removeEventListener('hashchange', _ttOnLeave);
  }
  _tt = null;
  if (typeof tdSetSetting === 'function') tdSetSetting('toured', true);
  if (byUser && typeof tdClose === 'function') tdClose();
}

function _ttEnd() {
  ttStop(false);
  if (typeof tdSay === 'function') {
    tdSay({ mood: 'clear', html: '<b>That\'s the tour.</b> Every level has these buttons. Take the tour again from the Tutor page (the sliders button above the code).',
      choices: [{ label: 'Thanks', run: () => { if (typeof tdClose === 'function') tdClose(); } }] });
  }
}
