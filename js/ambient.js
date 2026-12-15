/* ============================================================
   AMBIENT.JS — the crystals that blow through the practice panes
   ------------------------------------------------------------
   The field and the colour wash are pure CSS (see css/ambient.css): the
   ::before and ::after of .amb-pin, the one element every layer lives in,
   which the stylesheet holds still while the pane scrolls.

   The crystals cannot be done that way — each needs its own path, size and
   timing — so they are nodes, and nodes have to survive the pane that holds
   them re-rendering (ambSetContent), or be put back when it is built anew.
   That is all this file does, plus the switch.
   ============================================================ */

const AMB_KEY = 'ssp.ambient';

/* Which set of colours, shapes and motion the panes carry. The on/off switch
   above is kept separate rather than folded in as a fourth theme: turning the
   motion off is an accessibility choice and it should survive picking a look,
   so a reader who has it off and tries a theme does not get motion back.

   The first one is shown as "Crystals" but keeps the id 'default': the id is
   what is written to localStorage, and renaming it would silently reset the
   choice of anyone who had already picked it. Everything a theme changes lives
   in css/ambient.css under .amb-theme-<id>; nothing here knows what any of
   them look like. */
const AMB_THEME_KEY = 'ssp.ambientTheme';
const AMB_THEMES = [
  { id: 'default', name: 'Crystals',     hint: 'drifting shards, indigo and cyan', icon: 'gem' },
  { id: 'fire',    name: 'Fireflies',    hint: 'campfire warmth, leaves and embers', icon: 'flame' },
  { id: 'night',   name: 'Starry night', hint: 'fairy lights over a quiet room', icon: 'moon' },

  /* The canvas scenes (js/ambient-scenes.js), in its three groups. `scene`
     marks them: they draw on a canvas in the pin instead of the CSS layers.
     The id is the scene's own id there. */
  { id: 'skyward-isles',   scene: true, group: 'realm',   name: 'Skyward Isles',   hint: 'floating islands at dawn',      icon: 'cloud-sun' },
  { id: 'data-dive',       scene: true, group: 'realm',   name: 'Data Dive',       hint: 'a tunnel of light rings',       icon: 'hexagon' },
  { id: 'blade-arts',      scene: true, group: 'realm',   name: 'Blade Arts',      hint: 'sword arcs and sparks',         icon: 'swords' },
  { id: 'shard-fall',      scene: true, group: 'realm',   name: 'Shard Fall',      hint: 'glass shards in blue light',    icon: 'triangle' },
  { id: 'aurora-wings',    scene: true, group: 'realm',   name: 'Aurora Wings',    hint: 'fairy lights under an aurora',  icon: 'bird' },
  { id: 'system-alert',    scene: true, group: 'hunter',  name: 'System Alert',    hint: 'holographic system windows',    icon: 'bell-ring' },
  { id: 'blue-gate',       scene: true, group: 'hunter',  name: 'Blue Gate',       hint: 'a portal over a rainy city',    icon: 'aperture' },
  { id: 'shadow-legion',   scene: true, group: 'hunter',  name: 'Shadow Legion',   hint: 'shadow soldiers rising',        icon: 'ghost' },
  { id: 'crimson-rift',    scene: true, group: 'hunter',  name: 'Crimson Rift',    hint: 'a red rift, drifting ash',      icon: 'heart-pulse' },
  { id: 'abyssal-aura',    scene: true, group: 'hunter',  name: 'Abyssal Aura',    hint: 'violet flames, eyes in the dark', icon: 'eye' },
  { id: 'crystal-sanctum', scene: true, group: 'crystal', name: 'Crystal Sanctum', hint: 'a crystal over a rune circle',  icon: 'gem' },
  { id: 'spirit-stream',   scene: true, group: 'crystal', name: 'Spirit Stream',   hint: 'green spirit rivers',           icon: 'waves' },
  { id: 'summoning-rite',  scene: true, group: 'crystal', name: 'Summoning Rite',  hint: 'a golden circle, a pillar of light', icon: 'sparkles' },
  { id: 'sky-voyage',      scene: true, group: 'crystal', name: 'Sky Voyage',      hint: 'an airship over sunset clouds', icon: 'ship' },
  { id: 'starfall',        scene: true, group: 'crystal', name: 'Starfall',        hint: 'meteors over a ruined castle',  icon: 'star' }
];

/* The scene groups, in the order the picker shows them. */
const AMB_SCENE_GROUPS = [
  { id: 'realm',   name: 'Virtual Realm', accent: '#5cc8ff' },
  { id: 'hunter',  name: 'Shadow Hunter', accent: '#8f7bff' },
  { id: 'crystal', name: 'Crystal Saga',  accent: '#f2c46d' }
];

/* What an attempt shows before anything is picked: Fireflies, on. The person
   asked for it as the first look of every attempt (coding and notebook alike);
   a look or Off picked since is kept, Crystals ('default') included. */
const AMB_THEME_DEFAULT = 'fire';

/** The chosen theme id, always one that exists. */
function ambTheme() {
  let t = AMB_THEME_DEFAULT;
  try { t = localStorage.getItem(AMB_THEME_KEY) || AMB_THEME_DEFAULT; } catch (e) { /* private mode */ }
  return AMB_THEMES.some(x => x.id === t) ? t : AMB_THEME_DEFAULT;
}

/** Is a canvas scene chosen, and can it be drawn? If js/ambient-scenes.js did
    not load, the panes fall back to the CSS layers rather than go blank. */
function _ambSceneOn() {
  return !!_ambThemeDef().scene && typeof AmbScenes !== 'undefined' && AmbScenes.has(ambTheme());
}

/** The chosen theme's record. */
function _ambThemeDef() {
  const t = ambTheme();
  return AMB_THEMES.find(x => x.id === t) || AMB_THEMES[0];
}

/* How strongly a canvas scene shows through the pane, 0.2 to 1. The scenes
   are full pictures, not a quiet field, and the problem text sits on top of
   them; this is the reader's say in how much. The CSS themes ignore it. */
const AMB_STRENGTH_KEY = 'ssp.ambientStrength';
const AMB_STRENGTH_DEFAULT = 0.7;

function ambStrength() {
  let v = NaN;
  try { v = parseFloat(localStorage.getItem(AMB_STRENGTH_KEY)); } catch (e) { /* private mode */ }
  return isFinite(v) ? Math.min(1, Math.max(0.2, v)) : AMB_STRENGTH_DEFAULT;
}

/** Set it, from the slider. Nothing is rebuilt: it is one CSS variable. */
function ambSetStrength(v) {
  const s = Math.min(1, Math.max(0.2, Number(v) || AMB_STRENGTH_DEFAULT));
  try { localStorage.setItem(AMB_STRENGTH_KEY, String(s)); } catch (e) { /* private mode */ }
  document.body.style.setProperty('--amb-strength', String(s));
  const label = document.getElementById('amb-strength-label');
  if (label) label.textContent = Math.round(s * 100) + '%';
}

/* On the body, not on each pane: the tile, the glow and the shards are all
   themed, and two of the three are pseudo-elements that no per-pane class
   could reach without repeating this selector in every rule.

   amb-canvas-on says a canvas scene is chosen, which hides those three. */
function _ambApplyThemeClass() {
  const t = ambTheme();
  AMB_THEMES.forEach(x => document.body.classList.toggle('amb-theme-' + x.id, x.id === t));
  document.body.classList.toggle('amb-canvas-on', _ambSceneOn());
  document.body.style.setProperty('--amb-strength', String(ambStrength()));
}

/* Each shard is only lit for about a tenth of its cycle, so the number here is
   roughly ten times what is on screen at once. Twenty-six gives two or three
   flecks at any moment and a field that is never quite still -- a dozen gave
   one, which read as a pane where something occasionally happened rather than
   as a field with weather in it. */
const AMB_COUNT = 26;

/** Is the ambient layer on? On (Fireflies) until switched off. */
function ambEnabled() {
  /* On until switched off: an attempt opens on Fireflies the first time, as
     the person asked. Turning it off is still kept ('0'), and the motion
     itself stops for prefers-reduced-motion and the Off motion level
     (css/ambient.css, global.css) without this switch. */
  try { return localStorage.getItem(AMB_KEY) !== '0'; } catch (e) { return true; }
}

/** The panes worth filling: the two that are mostly empty for most of an attempt. */
/* Every pane this should sit behind, in one place.

   The attempt screens ONLY -- .practice-sidebar and .practice-panel, the
   two-pane shell shared by coding practice, practice sets, snippet attempts
   and notes practice. These are the panes that genuinely sit empty while you
   work, which is what the effect was for.

   This used to also list .messenger-pane-1 / -2 and .an-sn-page, which put it
   behind the libraries, admin forms, analytics, quests and the language pages.
   That was wrong on a phone: those panes go full-width, so a layer sized for a
   340px sidebar tiled the entire screen and read as page background rather
   than as something inside a pane. Kept to the attempt panes, it stays
   contained on every width.

   Deliberately NOT .home-content: the dashboard is dense with cards, and the
   analytics and admin landing pages are menus you pass through.

   Adding a screen later means adding a selector here and nothing else; the
   stylesheet keys off the .amb-host class this applies. */
const AMB_HOST_SELECTOR = '.practice-sidebar, .practice-panel';

function _ambHosts() {
  const hosts = Array.from(document.querySelectorAll(AMB_HOST_SELECTOR));
  // The stylesheet needs the class; giving it here keeps the list of pages and
  // the thing that marks them from drifting apart.
  hosts.forEach(h => h.classList.add('amb-host'));
  return hosts;
}

/* Five slivers, and neighbours never share one.

   CURVED AND POINTED AT BOTH ENDS. Each is two arcs meeting at a point, so it
   reads as a splinter rather than a tapered rectangle, and each bends a
   different way and by a different amount. The widest part sits about two
   thirds down, which leaves a long fine point at the y=0 end -- and y=0 is the
   end that leads, since the stylesheet turns the shape a quarter clockwise and
   that maps the top of the box onto the direction of travel.

   Filled rather than outlined. At 17px a stroke was most of the shard and the
   fill was a sliver of a sliver, so it read as a hollow shape; solid reads as
   a fleck catching the light.

   Taken in order rather than at random, which is what guarantees no two
   adjacent shards match; random pairs them often enough to notice, and
   noticing is the whole problem being solved. */
const AMB_SHAPES = [
  '<path d="M3 0 C4.6 10 5.4 20 3.3 30 C2.6 20 2.2 10 3 0 Z" fill="currentColor"'
  + ' fill-opacity=".85"/>',
  '<path d="M3 0 C1.5 10 0.7 21 3.1 30 C3.6 21 4.4 10 3 0 Z" fill="currentColor"'
  + ' fill-opacity=".8"/>',
  '<path d="M3 0 C5.2 12 5.0 23 3.4 30 C3.2 23 3.5 12 3 0 Z" fill="currentColor"'
  + ' fill-opacity=".9"/>',
  '<path d="M3 0 C4.2 9 5.6 22 3.2 30 C2.4 22 1.9 9 3 0 Z" fill="currentColor"'
  + ' fill-opacity=".75"/>',
  '<path d="M3 0 C1.9 11 1.2 22 3.2 30 C3.9 22 4.8 11 3 0 Z" fill="currentColor"'
  + ' fill-opacity=".85"/>'
];

function _ambShapeSVG(i) {
  return '<svg viewBox="0 0 6 30" fill="none" aria-hidden="true">'
       + AMB_SHAPES[i % AMB_SHAPES.length] + '</svg>';
}

/* Taken in turn like the shapes are, not at random: the point is that
   NEIGHBOURS differ, and random assignment pairs them often enough to see.
   All of these stay near the diagonal -- a fleck must not visibly slow down
   before it goes out -- so they change the feel of the travel without turning
   any of them into an ease-out. */
const AMB_EASES = [
  'linear',
  'cubic-bezier(0.30, 0.12, 0.72, 0.90)',
  'cubic-bezier(0.14, 0.34, 0.58, 0.78)',
  'cubic-bezier(0.42, 0.06, 0.86, 0.70)',
  'cubic-bezier(0.22, 0.44, 0.66, 0.96)',
  'cubic-bezier(0.36, 0.20, 0.80, 0.84)',
  'cubic-bezier(0.10, 0.26, 0.50, 0.72)'
];

const _ambRand = (lo, hi) => lo + Math.random() * (hi - lo);

/**
 * Fill one pane, if it is not already filled.
 *
 * Idempotent by design: it is called after every panel render, and a pane that
 * still has its shards must be left alone rather than restarted -- restarting
 * would fire every shard at once, which is the one thing that would make them
 * look like a mechanism instead of weather.
 */
/* Can the browser hold the background still by itself? ambient.css pins
   .amb-pin with a scroll-driven animation, which the browser moves in the same
   frame as the scroll. Where that is missing, _ambStage follows the scroll
   event instead -- a frame late, so the layers judder, but they stay over the
   visible part of the pane rather than scrolling away. */
const AMB_SCROLL_LINKED = typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
  && CSS.supports('animation-timeline: scroll()');

/* The one element every layer lives in, pinned to the pane.

   The pane is the scroller, so anything absolute inside it scrolls with the
   description. This used to be undone from a scroll listener writing
   scrollTop into top/bottom, and that is what made the background judder:
   the browser scrolls the pane on its compositor first and fires `scroll`
   after, so for a frame the scene rode up with the text and then snapped
   back. The pin now moves on the scroll timeline itself (see .amb-pin in
   ambient.css), which is never a frame behind.

   The glow and the field are this element's ::after and ::before, not the
   pane's, so they move with it. */
function _ambStage(host) {
  let pin = host.querySelector(':scope > .amb-pin');
  if (!pin) {
    pin = document.createElement('div');
    pin.className = 'amb-pin';
    pin.setAttribute('aria-hidden', 'true');
    // First child, so it sits behind everything the pane already holds.
    host.insertBefore(pin, host.firstChild);
  }
  if (!AMB_SCROLL_LINKED && !host._ambFollow) {
    host._ambFollow = true;
    const follow = () => host.style.setProperty('--amb-scroll', host.scrollTop + 'px');
    host.addEventListener('scroll', follow, { passive: true });
    follow();
  }
  return pin;
}

function _ambFill(host) {
  if (!host) return;
  const pin = _ambStage(host);

  /* A canvas scene replaces the shards and the four-layer scene (the field
     and glow are pseudo-elements, hidden by body.amb-canvas-on). mount keeps a
     canvas already showing this scene, so a re-render does not restart it. */
  if (_ambSceneOn()) {
    pin.querySelectorAll(':scope > .amb-shards, :scope > .amb-scene').forEach(el => el.remove());
    AmbScenes.mount(pin, ambTheme());
    return;
  }
  if (typeof AmbScenes !== 'undefined') AmbScenes.unmount(pin);

  // Before the early return: a pane filled by an older build has shards but no
  // scene, and bailing out above would leave it without one for the session.
  _ambScene(host);
  if (pin.querySelector(':scope > .amb-shards')) return;

  const layer = document.createElement('div');
  layer.className = 'amb-shards';
  layer.setAttribute('aria-hidden', 'true');

  // Runs across every shard in the pane, gusts included, so the no-two-alike
  // rule holds across the whole layer rather than within each group.
  let n = 0;

  const shardAt = (x, y, ang, cycle, delay) => {
    const el = document.createElement('div');
    el.className = 'amb-shard';
    const curve = _ambRand(8, 30) * (Math.random() < 0.5 ? -1 : 1);
    el.style.setProperty('--x', x);
    el.style.setProperty('--y', y);
    el.style.setProperty('--ang', ang.toFixed(1) + 'deg');
    /* A short drift, not a crossing. These are small enough that 280px read as
       a streak fired across the pane; at this size the eye wants a fleck that
       moves a little and is gone. */
    el.style.setProperty('--len', Math.round(_ambRand(40, 130)) + 'px');
    el.style.setProperty('--curve', Math.round(curve) + 'px');
    // Not all equally bright, so the field has some depth to it.
    el.style.setProperty('--o', _ambRand(0.45, 1).toFixed(2));
    // Turned the way it is bending, so its length follows the curve rather
    // than pointing where it set off.
    el.style.setProperty('--spin', (curve > 0 ? 16 : -16).toFixed(0) + 'deg');
    el.style.setProperty('--s', _ambRand(0.5, 1.25).toFixed(2));
    /* The second bend, taken against the first rather than with it, so the
       path crosses its own line instead of bowing once. Not a fixed fraction:
       a constant ratio would give every shard the same S. */
    el.style.setProperty('--curve2', Math.round(curve * _ambRand(-0.55, -0.12)) + 'px');
    // Its own acceleration. All close to linear -- see the note in the CSS.
    el.style.setProperty('--ease', AMB_EASES[n % AMB_EASES.length]);
    el.style.setProperty('--t', cycle.toFixed(1) + 's');
    el.style.setProperty('--d', delay.toFixed(2) + 's');

    const inner = document.createElement('span');
    inner.className = 'amb-shard-i';
    inner.style.color = (n % 3) ? 'var(--amb-lit)' : 'var(--amb-ink)';
    inner.innerHTML = _ambShapeSVG(n);
    n++;
    el.appendChild(inner);
    return el;
  };

  /* Most travel alone, anywhere and in any direction. */
  for (let i = 0; i < AMB_COUNT - 10; i++) {
    const cycle = _ambRand(6, 14);
    layer.appendChild(shardAt(
      _ambRand(8, 88).toFixed(1) + '%',
      _ambRand(8, 88).toFixed(1) + '%',
      _ambRand(0, 360),
      cycle,
      -Math.random() * cycle
    ));
  }

  /* And two gusts: a handful each, thrown from one point at one moment, with
     the ground turning under them. Members share the cycle and very nearly the
     delay -- near, not equal, because a group that strikes in perfect unison
     reads as a chorus line rather than as wind. */
  for (let g = 0; g < 2; g++) {
    const gust = document.createElement('div');
    gust.className = 'amb-gust';
    const cycle = _ambRand(7, 12);
    const delay = -Math.random() * cycle;
    gust.style.setProperty('--gx', _ambRand(20, 80).toFixed(1) + '%');
    gust.style.setProperty('--gy', _ambRand(20, 80).toFixed(1) + '%');
    gust.style.setProperty('--gt', cycle.toFixed(1) + 's');
    gust.style.setProperty('--gd', delay.toFixed(2) + 's');
    gust.style.setProperty('--gspin', (_ambRand(90, 210) * (Math.random() < 0.5 ? -1 : 1)).toFixed(0) + 'deg');

    /* Fanned around one heading, and set off IN ORDER along it.

       They used to leave within 0.3s of each other in whatever order the
       random offsets happened to give, which at this scale is one event: five
       things appearing at once. The gust had no direction you could watch, so
       the swirl was something you noticed afterwards rather than something
       passing through.

       Now member i waits i*step, and is placed i steps further along the
       heading -- so the one that leaves first is also the one furthest back,
       and the disturbance travels from one end of the group to the other.
       That ordering is what makes it read as a wave rather than a burst; the
       small random slop on top only keeps it from looking counted out.

       step is per gust, so one drops through quickly and the next rolls. */
    const heading = _ambRand(0, 360);
    const rad = heading * Math.PI / 180;
    const members = 5;
    const step = _ambRand(0.11, 0.22);      // seconds between neighbours
    const spread = _ambRand(14, 26);        // px between them along the heading
    for (let i = 0; i < members; i++) {
      // Centred on the gust, so it does not drift off its own origin.
      const along = (i - (members - 1) / 2) * spread;
      gust.appendChild(shardAt(
        Math.round(along * Math.cos(rad) + _ambRand(-11, 11)) + 'px',
        Math.round(along * Math.sin(rad) + _ambRand(-11, 11)) + 'px',
        heading + _ambRand(-38, 38),
        cycle,
        delay + i * step + _ambRand(-0.025, 0.025)
      ));
    }
    layer.appendChild(gust);
  }

  // First in the pin, so it sits behind the scene, as it always has.
  pin.insertBefore(layer, pin.firstChild);
  _ambScene(host);
}

/* ── The place the weather happens in ──────────────────────────
   The panes had a tiled field, one glow and some flecks: weather with nothing
   for it to blow through. What was missing was a PLACE — growth at the edges
   of the frame, and light with a direction, so the pane reads as looking into
   somewhere rather than at a texture.

   Four layers, all of them empty elements the stylesheet fills per theme:

     .amb-cast    light with a direction — shafts, or a low warm wash
     .amb-far     the distant treeline, small and pale, standing still
     .amb-canopy  growth hanging in from the top corners
     .amb-under   growth standing up from the bottom edge

   The parallax is the point of having three of them: the far line holds
   still, the growth below sways a little and the canopy most. Both panes
   scroll, and a layer that is wider than its pane or transformed grows their
   scrollbars unless something cuts it off: the scene is inset:0 and
   overflow:hidden inside the pin (overflow:hidden too), so the layers in it
   are a little wider than the pane and sway by transform -- painted once, and
   moved by the compositor (css/ambient.css says what background-position cost).

   Idempotent, like _ambFill: a pane that still has its scene is left alone. */
function _ambScene(host) {
  if (!host) return;
  const pin = _ambStage(host);
  if (pin.querySelector(':scope > .amb-scene')) return;
  const scene = document.createElement('div');
  scene.className = 'amb-scene';
  scene.setAttribute('aria-hidden', 'true');
  ['amb-cast', 'amb-far', 'amb-canopy', 'amb-under'].forEach(cls => {
    const el = document.createElement('div');
    el.className = cls;
    /* A per-pane phase, so the sidebar and the results panel are never in
       step. Two panes breathing together reads as one image cut in half. */
    el.style.setProperty('--sway-d', (-Math.random() * 40).toFixed(1) + 's');
    scene.appendChild(el);
  });
  pin.insertBefore(scene, pin.firstChild);
}

/**
 * Replace a pane's content and keep its scene and shards.
 *
 * `host.innerHTML = ...` takes both with it, and ambMount() then builds new
 * ones on new random phases -- so every Check Code snapped the results panel's
 * growth to a different sway and threw every fleck somewhere else. Detaching
 * them and putting them back would not help: a CSS animation starts over when
 * its element leaves the document. So they never leave. Everything else goes,
 * and the new content goes in after them, where it always was.
 */
function ambSetContent(host, html) {
  if (!host) return;
  // Sticker layers (js/stickers.js) stay too: rebuilt, they blink out for a frame.
  const isLayer = n => n.nodeType === 1 && (n.classList.contains('amb-pin') || n.classList.contains('stk-layer'));
  const nodes = Array.from(host.childNodes);
  if (!nodes.some(isLayer)) { host.innerHTML = html; return; }
  nodes.forEach(n => { if (!isLayer(n)) n.remove(); });
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  host.appendChild(tpl.content);
  // Sticker layers go back to the end, where they always are: the pane's own
  // children keep their :first-child / :nth-child places.
  host.querySelectorAll(':scope > .stk-layer').forEach(L => host.appendChild(L));
}

/** Put the shards back wherever they are missing, or take them all away. */
function ambMount() {
  const on = ambEnabled();
  document.body.classList.toggle('amb-off', !on);
  _ambApplyThemeClass();
  if (!on) {
    document.querySelectorAll('.amb-pin').forEach(el => el.remove());
    document.querySelectorAll('.amb-host').forEach(el => el.classList.remove('amb-host'));
    if (typeof AmbScenes !== 'undefined') AmbScenes.releaseExcept(null);
    return;
  }
  _ambHosts().forEach(_ambFill);
  // The scene just chosen keeps its pictures; any other one's are let go.
  if (typeof AmbScenes !== 'undefined') AmbScenes.releaseExcept(_ambSceneOn() ? ambTheme() : null);
}

/** The topbar switch. Still the on/off; the themes live in the panel. */
function toggleAmbient() {
  const next = !ambEnabled();
  try { localStorage.setItem(AMB_KEY, next ? '1' : '0'); } catch (e) { /* private mode */ }
  ambMount();
  _syncAmbientBtn();
  if (typeof toast === 'function') {
    toast(next ? 'Background motion on' : 'Background motion off', { type: 'info', duration: 1800 });
  }

  if (typeof feelSync === 'function') feelSync();
}

/* Click opens the panel rather than long-press, which is what the two controls
   beside it use. Those hide a secondary setting behind a button whose primary
   job is a toggle; here the panel IS the point, and a look you pick once is
   not worth hiding behind a gesture nothing on screen advertises.

   The control still carries .js-hold-pop, so the shared opener in
   typing-sfx.js closes it when a click lands anywhere else. */
function toggleAmbientMenu(ev) {
  if (ev) ev.stopPropagation();
  const btn = document.getElementById('ambient-btn');
  const control = btn && btn.closest('.js-hold-pop');
  if (!control) return;
  const open = !control.classList.contains('is-open');
  document.querySelectorAll('.js-hold-pop.is-open').forEach(c => c.classList.remove('is-open'));
  control.classList.toggle('is-open', open);
}

/** Pick a look. Turns the motion back on if it was off, because choosing a
    theme from a panel you opened on purpose says you want to see it. */
function setAmbTheme(id) {
  const theme = AMB_THEMES.find(t => t.id === id) || AMB_THEMES[0];
  try { localStorage.setItem(AMB_THEME_KEY, theme.id); } catch (e) { /* private mode */ }
  try { localStorage.setItem(AMB_KEY, '1'); } catch (e) { /* private mode */ }
  /* The shards are built once per pane and left alone, so a theme that only
     recoloured them would keep the old motion until the panel next rendered.
     Clearing them makes the next mount rebuild under the new rules. */
  document.querySelectorAll('.amb-shards').forEach(el => el.remove());
  ambMount();
  _syncAmbientBtn();
  if (typeof toast === 'function') {
    toast(theme.name + ' background', { type: 'info', duration: 1800 });
  }

  if (typeof feelSync === 'function') feelSync();
}

function _syncAmbientBtn() {
  const on = ambEnabled();
  const theme = AMB_THEMES.find(t => t.id === ambTheme()) || AMB_THEMES[0];
  const label = on ? ('Background: ' + theme.name) : 'Background motion off';
  const btn = document.getElementById('ambient-btn');
  if (!btn) return;
  btn.title = label;
  btn.setAttribute('aria-label', label);
  btn.setAttribute('aria-expanded', String(!!btn.closest('.js-hold-pop.is-open')));
  btn.style.color = on ? 'var(--color-accent-hover, #22d3ee)' : '';
  const icon = btn.querySelector('[data-lucide], svg');
  // The button wears the theme's own icon, so the strip says which is on
  // without the panel being open.
  if (typeof _setLucideIcon === 'function') _setLucideIcon(icon, on ? theme.icon : 'square');

  document.querySelectorAll('.amb-opt[data-amb-theme]').forEach(el => {
    const isOn = on && el.getAttribute('data-amb-theme') === theme.id;
    el.classList.toggle('is-on', isOn);
    el.setAttribute('aria-pressed', String(isOn));
  });
  const off = document.getElementById('amb-off-opt');
  if (off) {
    off.classList.toggle('is-on', !on);
    off.setAttribute('aria-pressed', String(!on));
  }
}

function ambientButtonTemplate() {
  const on = ambEnabled();
  const current = ambTheme();
  const theme = AMB_THEMES.find(t => t.id === current) || AMB_THEMES[0];
  const label = on ? ('Background: ' + theme.name) : 'Background motion off';
  const opts = AMB_THEMES.map(t => `
        <button type="button" class="amb-opt${on && t.id === current ? ' is-on' : ''}"
                data-amb-theme="${t.id}" onclick="setAmbTheme('${t.id}')"
                aria-pressed="${on && t.id === current}" title="${t.name}">
          <span class="amb-opt-name">${t.name}</span>
          <span class="amb-opt-hint">${t.hint}</span>
        </button>`).join('');
  return `
    <div class="amb-control js-hold-pop">
      <button class="btn btn-ghost practice-icon-btn" onclick="toggleAmbientMenu(event)"
              title="${label}" id="ambient-btn" aria-label="${label}"
              aria-haspopup="true" aria-expanded="false"
              style="${on ? 'color:var(--color-accent-hover,#22d3ee);' : ''}">
        <i data-lucide="${on ? theme.icon : 'square'}" style="width:16px;height:16px;" aria-hidden="true"></i>
      </button>
      <div class="amb-pop" role="group" aria-label="Background style">${opts}
        <button type="button" class="amb-opt amb-opt-off${on ? '' : ' is-on'}"
                id="amb-off-opt" onclick="toggleAmbient()"
                aria-pressed="${!on}" title="Stop the background motion entirely">
          <span class="amb-opt-name">Off</span>
          <span class="amb-opt-hint">no motion behind the panes</span>
        </button>
      </div>
    </div>`;
}
