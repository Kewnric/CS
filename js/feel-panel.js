/* ============================================================
   FEEL-PANEL.JS — one button for how the attempt screen feels
   ------------------------------------------------------------
   Typing sound, letter animation and background motion each had their own 36px
   button in the topbar, and each kept its options behind that button.
   Measured, the right-hand cluster wanted 671px for nine controls and 718px
   for ten once a cheat sheet existed — six of them identical icons with no
   grouping, in a strip that also has to hold the boss bar, a timer and two
   actions.

   They are one decision: what this screen is like to sit in front of. So they
   are one button and one panel.

   ONE SECTION AT A TIME, PAGED. Stacked, they ran to 643px of content and had
   to scroll below roughly an 830px viewport — the last sat under the fold, and
   a panel that hides its scrollbar hides that there is a last one at all.
   Paged, each is short enough to read whole, the header says which section you
   are on, and nothing is out of sight.

   IT ALSO SETTLES THE TOGGLE-VERSUS-PANEL CONFLICT. The old buttons toggled
   their effect on click while their panel opened on :hover, and the panel sits
   directly under the button you must cross to reach it. Clicking to open one
   therefore also switched the effect off. Ambient had already been moved to
   click-to-open with an Off row inside; this does the same for the other two,
   so every option including Off is a row you pick, and the button's only job
   is to open the panel.
   ============================================================ */

function _feelIsOn() {
  const sfx = typeof sfxEnabled === 'function' && sfxEnabled() &&
              (typeof sfxVolume !== 'function' || sfxVolume() > 0);
  const letters = typeof edfxEnabled === 'function' && edfxEnabled();
  const amb = typeof ambEnabled === 'function' && ambEnabled();
  const brk = typeof bossBreakOn !== 'function' || bossBreakOn();
  return { sfx, letters, amb, brk, any: sfx || letters || amb || brk };
}

/** One row. Every option in this panel is one of these, Off included. */
function _feelOpt(o) {
  return '<button type="button" class="feel-opt' + (o.on ? ' is-on' : '') + '"'
       + (o.id ? ' id="' + o.id + '"' : '')
       + ' onclick="' + o.onclick + '" aria-pressed="' + !!o.on + '"'
       + ' title="' + escapeHTML(o.title || o.name) + '">'
       + '<span class="feel-opt-name">' + escapeHTML(o.name) + '</span>'
       + (o.hint ? '<span class="feel-opt-hint">' + escapeHTML(o.hint) + '</span>' : '')
       + '</button>';
}

/* ── The pages ────────────────────────────────────────────── */

/** Typing sound: volume, voice, and Off. */
function _feelSfxRows() {
  if (typeof sfxEnabled !== 'function') return '';
  const on = sfxEnabled();
  const vol = Math.round((typeof sfxVolume === 'function' ? sfxVolume() : 0.5) * 100);
  const voices = (typeof SFX_VOICE_ORDER !== 'undefined' && typeof SFX_VOICES !== 'undefined')
    ? SFX_VOICE_ORDER.map(id => _feelOpt({
        name: SFX_VOICES[id].label,
        hint: SFX_VOICES[id].hint,
        on: on && typeof sfxVoiceId === 'function' && sfxVoiceId() === id,
        onclick: "feelPickVoice('" + id + "')"
      })).join('')
    : '';
  /* The slider is left out of the re-render on input — see feelSync — because
     rebuilding the panel under a held thumb would drop the drag. */
  const slider = '<div class="feel-vol-row">'
    + '<input type="range" id="sfx-vol" class="sfx-vol-range" min="0" max="150" step="5"'
    + ' value="' + vol + '" aria-label="Typing sound volume"'
    + ' oninput="sfxSetVolume(this.value / 100)">'
    + '<span class="sfx-vol-label" id="sfx-vol-label">' + vol + '%</span></div>';
  /* Two columns: thirteen voices and Off as one list ran past the bottom of
     the panel, and they are short names that sit side by side easily. Off is
     the last cell, which also keeps the grid even. */
  return slider + '<div class="feel-voice-grid">' + voices + _feelOpt({
    name: 'Off', hint: 'no sound as you type', on: !on,
    title: 'Silence the typing sound',
    onclick: 'if (sfxEnabled()) toggleTypingSfx();'
  }) + '</div>';
}

/** Letter animation: the style switches, and Off. */
function _feelLettersRows() {
  if (typeof edfxEnabled !== 'function') return '';
  const on = edfxEnabled();
  const overlay = typeof edfxOverlayMode === 'function' && edfxOverlayMode();
  const tilt = typeof edfxTiltOn === 'function' ? edfxTiltOn() : true;
  const blur = typeof edfxBlurOn === 'function' ? edfxBlurOn() : true;
  return _feelOpt({ name: 'Overlay style', hint: 'a copy over the text, both visible',
                    on: on && overlay, onclick: "feelPickLetters('overlay')",
                    title: 'Draw the letter as a copy over the text, the way it was before' })
       + _feelOpt({ name: 'No tilt', hint: 'letters land upright',
                    on: on && !tilt, onclick: "feelPickLetters('tilt')",
                    title: 'Land every letter upright, with no lean' })
       + _feelOpt({ name: 'No blur', hint: 'letters land sharp, not resolving',
                    on: on && !blur, onclick: "feelPickLetters('blur')",
                    title: 'Land every letter sharp, with no soft start' })
       + _feelOpt({ name: 'Off', hint: 'letters just appear', on: !on,
                    title: 'Stop animating letters as you type',
                    onclick: 'if (edfxEnabled()) toggleEditorFx();' });
}

/** Background motion: the CSS themes, the canvas scenes by group, and Off.

    The fifteen scenes go two to a row under their group's name, with the
    hint in the tooltip: with hints, eighteen rows ran well past the panel. */
function _feelAmbRows() {
  if (typeof AMB_THEMES === 'undefined') return '';
  const on = typeof ambEnabled === 'function' && ambEnabled();
  const current = typeof ambTheme === 'function' ? ambTheme() : '';
  const opt = t => _feelOpt({
    name: t.name, hint: t.scene ? '' : t.hint, on: on && t.id === current,
    title: t.scene ? t.name + ' — ' + t.hint : t.name,
    onclick: "setAmbTheme('" + t.id + "')"
  });
  const plain = AMB_THEMES.filter(t => !t.scene).map(opt).join('');
  let scenes = '';
  if (typeof AMB_SCENE_GROUPS !== 'undefined' && typeof AmbScenes !== 'undefined') {
    const pct = Math.round((typeof ambStrength === 'function' ? ambStrength() : 0.7) * 100);
    /* Left out of the re-render on input, like the volume slider: see feelSync. */
    scenes = '<div class="feel-sub">Scenes</div>'
      + '<div class="feel-vol-row" title="How strongly a scene shows behind the text">'
      + '<input type="range" id="amb-strength" class="sfx-vol-range" min="20" max="100" step="5"'
      + ' value="' + pct + '" aria-label="Scene strength"'
      + ' oninput="ambSetStrength(this.value / 100)">'
      + '<span class="sfx-vol-label" id="amb-strength-label">' + pct + '%</span></div>'
      + AMB_SCENE_GROUPS.map(g =>
          '<div class="feel-group" style="--g:' + g.accent + '">' + escapeHTML(g.name) + '</div>'
          + '<div class="feel-voice-grid feel-scene-grid">'
          + AMB_THEMES.filter(t => t.group === g.id).map(opt).join('')
          + '</div>').join('');
  }
  return plain + scenes
    + _feelOpt({ name: 'Off', hint: 'no motion behind the panes', on: !on,
                 title: 'Stop the background motion entirely',
                 onclick: 'if (ambEnabled()) toggleAmbient();' });
}

/** The boss break: which Shards effect plays (V1 to V3, js/boss-break-fx.js),
    then the shake as its own switch, and Off. Picking an effect plays it. */
function _feelBreakRows() {
  if (typeof bossBreakOn !== 'function') return '';
  const on = bossBreakOn();
  const shake = typeof bossShakeOn === 'function' ? bossShakeOn() : true;
  let fx = '';
  if (typeof BossBreakFx !== 'undefined' && typeof setBossBreakFx === 'function') {
    const cur = typeof bossBreakFx === 'function' ? bossBreakFx() : 'v1';
    /* The first break, from before the Shards set: kept for anyone who
       preferred it. */
    fx = _feelOpt({ name: 'Original', hint: 'cracks, the BREAK banner, glass shards',
                    on: on && cur === 'orig', title: 'The first glass shatter (plays it now)',
                    onclick: "setBossBreakFx('orig')" })
       + '<div class="feel-group" style="--g:#5fe3ff">Shards</div>'
       + BossBreakFx.variants.map(v => _feelOpt({
           name: v.v + ' ' + v.name, hint: v.hint, on: on && v.id === cur,
           title: v.desc + ' (plays it now)',
           onclick: "setBossBreakFx('" + v.id + "')"
         })).join('')
       + '<div class="feel-sub">Impact</div>';
  }
  /* Its own switch, not a fourth impact row: it goes with any of them. */
  const dim = typeof bossBreakDimOn === 'function'
    ? '<div class="feel-sub">Screen</div>' + _feelOpt({
        name: 'Darken screen', hint: bossBreakDimOn() ? 'on: the page dims behind V1 to V3' : 'off: the page stays as bright as it is',
        on: bossBreakDimOn(), title: 'Dim the page behind the break (click to switch)',
        onclick: 'toggleBossBreakDim();' })
    : '';
  return fx + _feelOpt({ name: 'Full break', hint: 'critical hit, then the glass shatters',
                    on: on && shake, onclick: 'setBossBreak(true); setBossShake(true);',
                    title: 'Break the screen and shake the layout when the boss reaches 0' })
       + _feelOpt({ name: 'No shake', hint: 'the glass breaks, the page holds still',
                    on: on && !shake, onclick: 'setBossBreak(true); setBossShake(false);',
                    title: 'Keep the shatter but stop the screen shake' })
       + _feelOpt({ name: 'Off', hint: 'no critical hit, no glass', on: !on,
                    title: 'No effect at all when the boss reaches 0',
                    onclick: 'setBossBreak(false);' })
       + dim;
}

/* Order is the order you meet them: the sound you hear as you type, then what
   the text does, then what is behind it, then what happens when you win. */
const FEEL_PAGES = [
  { id: 'sound',   title: 'Typing sound',     rows: _feelSfxRows,
    icon: () => (typeof sfxEnabled === 'function' && sfxEnabled()) ? 'volume-2' : 'volume-x' },
  { id: 'letters', title: 'Letter animation', rows: _feelLettersRows,
    icon: () => (typeof edfxEnabled === 'function' && edfxEnabled()) ? 'sparkles' : 'sparkle' },
  { id: 'back',    title: 'Background',       rows: _feelAmbRows,
    icon: () => {
      if (typeof ambEnabled !== 'function' || !ambEnabled()) return 'square';
      const cur = typeof ambTheme === 'function' ? ambTheme() : '';
      const t = (typeof AMB_THEMES !== 'undefined') && AMB_THEMES.find(x => x.id === cur);
      return (t && t.icon) || 'sparkles';
    } },
  { id: 'break',   title: 'Boss break',       rows: _feelBreakRows,
    icon: () => (typeof bossBreakOn === 'function' && bossBreakOn()) ? 'zap' : 'zap-off' },
  /* The Guided Tasks tutor's look and manners (js/tutor-dialog.js). */
  { id: 'tutor',   title: 'Tutor',            rows: () => (typeof tdFeelRows === 'function' ? tdFeelRows() : ''),
    icon: () => 'message-square' }
];

/* Kept across opens on purpose. Coming back to the page you were last on is
   almost always where you want to be, and it is three pages, so nobody gets
   lost being returned to one of them. */
let _feelPage = 0;

/** Step between pages. Wraps: a dead end at either edge is just a control
    that sometimes does nothing. */
function feelPageGo(delta) {
  const n = FEEL_PAGES.length;
  _feelPage = ((_feelPage + delta) % n + n) % n;
  feelSync();
}

/** Jump straight to one, from the dots. */
function feelPageSet(i) {
  if (i < 0 || i >= FEEL_PAGES.length) return;
  _feelPage = i;
  feelSync();
}

/* ── Options also switch their thing back on ──────────────────
   The same rule setAmbTheme already followed, where choosing a look says you
   want to see it. Without it the Off rows were a trapdoor: turning letters or
   sound off left their remaining rows inert, with nothing in the panel able to
   undo it. */
function feelPickLetters(which) {
  if (typeof edfxEnabled !== 'function') return;
  if (!edfxEnabled()) {
    // First click turns it on and keeps the style you already had; adjusting
    // the style is the second click, so one press never does two things.
    if (typeof toggleEditorFx === 'function') toggleEditorFx();
  } else if (which === 'overlay' && typeof toggleEditorFxOverlay === 'function') {
    toggleEditorFxOverlay();
  } else if (which === 'tilt' && typeof toggleEditorFxTilt === 'function') {
    toggleEditorFxTilt();
  } else if (which === 'blur' && typeof toggleEditorFxBlur === 'function') {
    toggleEditorFxBlur();
  }
  feelSync();
}

/* A voice names itself, so there is no ambiguity in turning the sound on and
   selecting it at once. */
function feelPickVoice(id) {
  if (typeof sfxEnabled === 'function' && !sfxEnabled() && typeof toggleTypingSfx === 'function') {
    toggleTypingSfx();
  }
  if (typeof sfxPickVoice === 'function') sfxPickVoice(id);
  feelSync();
}

/** The header is the pager: which page you are on, and the way to the next. */
function _feelHeaderHTML() {
  const page = FEEL_PAGES[_feelPage];
  const dots = FEEL_PAGES.map((p, i) =>
    '<button type="button" class="feel-dot' + (i === _feelPage ? ' is-on' : '') + '"'
    + ' onclick="feelPageSet(' + i + ')" title="' + escapeHTML(p.title) + '"'
    + ' aria-label="' + escapeHTML(p.title) + '"'
    + ' aria-current="' + (i === _feelPage) + '"></button>').join('');
  return '<div class="feel-head">'
       + '<button type="button" class="feel-nav" onclick="feelPageGo(-1)"'
       + ' title="Previous section" aria-label="Previous section">'
       + '<i data-lucide="chevron-left"></i></button>'
       + '<span class="feel-head-title"><i data-lucide="' + page.icon() + '"></i>'
       + '<span>' + escapeHTML(page.title) + '</span></span>'
       + '<button type="button" class="feel-nav" onclick="feelPageGo(1)"'
       + ' title="Next section" aria-label="Next section">'
       + '<i data-lucide="chevron-right"></i></button>'
       + '</div>'
       + '<div class="feel-dots" role="tablist" aria-label="Section">' + dots + '</div>';
}

function feelPanelBodyHTML() {
  return _feelHeaderHTML()
       + '<div class="feel-page">' + FEEL_PAGES[_feelPage].rows() + '</div>';
}

/**
 * Repaint the panel in place.
 *
 * Every option here is generated, so rather than each module reaching for its
 * own button and its own rows, one rebuild covers all of them. The original
 * _sync*Btn() functions still run and now find no button; they all guard with
 * `if (!btn) return`, so they are harmless no-ops.
 */
function feelSync() {
  const pop = document.getElementById('feel-pop');
  if (!pop) return;
  /* Not while the volume slider is being dragged: replacing the input under a
     held thumb ends the drag and the value stops following the pointer. */
  const held = document.activeElement && document.activeElement.id;
  if (held === 'sfx-vol' || held === 'amb-strength') return;
  const scroller = pop.querySelector('.feel-scroll') || pop;
  scroller.innerHTML = feelPanelBodyHTML();
  _feelFades();
  const btn = document.getElementById('feel-btn');
  if (btn) {
    const s = _feelIsOn();
    const label = 'Feel — typing sound ' + (s.sfx ? 'on' : 'off')
                + ', letters ' + (s.letters ? 'on' : 'off')
                + ', background ' + (s.amb ? 'on' : 'off')
                + ', boss break ' + (s.brk ? 'on' : 'off');
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.style.color = s.any ? 'var(--color-primary)' : '';
  }
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: pop });
}

/* Which edge is faded. A page should fit whole now, but a short window can
   still cut one off, and the panel hides its scrollbar. */
function _feelFades() {
  const pop = document.getElementById('feel-pop');
  const sc = pop && pop.querySelector('.feel-scroll');
  if (!pop || !sc) return;
  const more = sc.scrollHeight - sc.clientHeight;
  pop.classList.toggle('can-up', sc.scrollTop > 2);
  pop.classList.toggle('can-down', more > 2 && sc.scrollTop < more - 2);
}

/** Left and right step through the pages while the panel is open. */
function _feelKey(e) {
  const ctl = document.querySelector('.feel-control.is-open');
  if (!ctl) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); feelPageGo(1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); feelPageGo(-1); }
  else if (e.key === 'Escape') {
    e.preventDefault();
    ctl.classList.remove('is-open');
    const b = document.getElementById('feel-btn');
    if (b) { b.setAttribute('aria-expanded', 'false'); b.focus({ preventScroll: true }); }
  }
}

/** Click opens it, and only opens it. Nothing is switched by the trigger. */
function toggleFeelMenu(ev) {
  if (ev) ev.stopPropagation();
  const btn = document.getElementById('feel-btn');
  const control = btn && btn.closest('.js-hold-pop');
  if (!control) return;
  const open = !control.classList.contains('is-open');
  document.querySelectorAll('.js-hold-pop.is-open').forEach(c => c.classList.remove('is-open'));
  control.classList.toggle('is-open', open);
  btn.setAttribute('aria-expanded', String(open));
  document.removeEventListener('keydown', _feelKey, true);
  if (open) {
    feelSync();
    document.addEventListener('keydown', _feelKey, true);
    const sc = document.querySelector('#feel-pop .feel-scroll');
    if (sc && !sc._feelBound) {
      sc._feelBound = true;
      sc.addEventListener('scroll', _feelFades, { passive: true });
    }
  }
}

function feelButtonTemplate() {
  const s = _feelIsOn();
  const label = 'Feel — typing sound ' + (s.sfx ? 'on' : 'off')
              + ', letters ' + (s.letters ? 'on' : 'off')
              + ', background ' + (s.amb ? 'on' : 'off');
  return '<div class="feel-control js-hold-pop">'
       + '<button class="btn btn-ghost practice-icon-btn" onclick="toggleFeelMenu(event)"'
       + ' title="' + escapeHTML(label) + '" id="feel-btn" aria-label="' + escapeHTML(label) + '"'
       + ' aria-haspopup="true" aria-expanded="false"'
       + (s.any ? ' style="color:var(--color-primary);"' : '') + '>'
       + '<i data-lucide="sliders-horizontal" style="width:16px;height:16px;" aria-hidden="true"></i>'
       + '</button>'
       + '<div class="feel-pop" id="feel-pop" role="group" aria-label="How this screen feels">'
       + '<div class="feel-scroll">' + feelPanelBodyHTML() + '</div></div></div>';
}
