/* ============================================================
   NP-DOODLES.JS — the notebook attempt's doodle card styles
   ============================================================
   Display > Look > Card style: Sunflowers, Hearts, Vines, Dotted vine,
   Seaside and Clouds, after the person's picture of marker borders drawn on
   spiral notebook pages. The card becomes a cream dotted page with spiral
   holes down its left side (css/notes-practice-ui.css, [data-np-paper="on"]),
   and its border is drawn here as SVG:

     - four CORNER pieces, 96 x 96 units, each holding the rounded corner of
       the frame line and that corner's doodles (flowers, hearts, shells...);
     - an EDGE TILE, 32 units deep with the line at y = 14, repeated along the
       top and bottom (the card's ::before) and, turned, the left and right
       (its ::after). Each edge starts after a corner and ends before the
       next (background-clip / -origin: padding-box inside 96-unit borders),
       so the tiles begin on the same phase the corner pieces end on, and
       `round` fits a whole number of them to any card.

   A corner is drawn once, for the top left, and mirrored for the others
   unless the style gives that corner its own. Nothing here is a picture
   file: every shape is a path, so it is sharp at any size, and the CSS is
   only made (one <style>) the first time a doodle style is shown.

   One IIFE: its helpers never reach the shared scope. NpDoodles.has(id),
   NpDoodles.ensure(), NpDoodles.ids.
   ============================================================ */
(function () {
  const C = 96;          // corner piece, units
  const T = 32;          // edge tile depth, units; the line runs at y = L
  const L = 14;

  const r2 = (n) => Math.round(n * 100) / 100;

  /* ── Shapes ─────────────────────────────────────────────────── */
  function leaf(x, y, len, ang, fill, stroke) {
    const w = len * 0.36;
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(ang) + ')">'
      + '<path d="M0 0Q' + r2(len * 0.45) + ' ' + r2(-w) + ' ' + r2(len) + ' 0Q' + r2(len * 0.45) + ' ' + r2(w) + ' 0 0Z"'
      + ' fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M' + r2(len * 0.14) + ' 0L' + r2(len * 0.74) + ' 0" stroke="' + stroke + '" stroke-width=".8" stroke-linecap="round" opacity=".65"/></g>';
  }
  function heart(x, y, s, ang, fill, stroke) {
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(ang || 0) + ') scale(' + r2(s) + ')">'
      + '<path d="M0 .38C-.62 -.02 -.5 -.66 0 -.3C.5 -.66 .62 -.02 0 .38Z" fill="' + fill + '" stroke="' + stroke + '"'
      + ' stroke-width="' + r2(1.2 / s) + '" stroke-linejoin="round"/>'
      + '<path d="M-.27 -.3Q-.37 -.17 -.31 -.05" fill="none" stroke="#fff" stroke-width="' + r2(1 / s) + '" stroke-linecap="round" opacity=".85"/></g>';
  }
  function daisy(x, y, r) {
    let p = '';
    for (let i = 0; i < 8; i++) {
      p += '<ellipse cx="0" cy="' + r2(-r * 0.55) + '" rx="' + r2(r * 0.22) + '" ry="' + r2(r * 0.42) + '" transform="rotate(' + (i * 45) + ')"'
        + ' fill="#fff" stroke="#c9a227" stroke-width=".8"/>';
    }
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ')">' + p
      + '<circle r="' + r2(r * 0.28) + '" fill="#ffd43b" stroke="#e09f00" stroke-width=".8"/></g>';
  }
  /* The yellow swirled roses: a filled round with a spiral drawn in it. */
  function rose(x, y, r) {
    let d = '';
    const turns = 3.1, n = 60;
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = t * turns * Math.PI * 2, rr = r * 0.84 * t;
      d += (i ? 'L' : 'M') + r2(Math.cos(a) * rr) + ' ' + r2(Math.sin(a) * rr);
    }
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ')">'
      + '<circle r="' + r2(r) + '" fill="#ffd43b" stroke="#e8a400" stroke-width="1.3"/>'
      + '<path d="' + d + '" fill="none" stroke="#e39b00" stroke-width="1.3" stroke-linecap="round"/></g>';
  }
  function star(x, y, r, ang, fill, stroke) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? r * 0.48 : r;
      d += (i ? 'L' : 'M') + r2(Math.cos(a) * rr) + ' ' + r2(Math.sin(a) * rr);
    }
    return '<path d="' + d + 'Z" transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(ang || 0) + ')"'
      + ' fill="' + (fill || '#ffd43b') + '" stroke="' + (stroke || '#f59f00') + '" stroke-width="1.1" stroke-linejoin="round"/>';
  }
  function starfish(x, y, r, ang) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? r * 0.42 : r;
      d += (i ? 'L' : 'M') + r2(Math.cos(a) * rr) + ' ' + r2(Math.sin(a) * rr);
    }
    let dots = '';
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 - 90) * Math.PI / 180;
      dots += '<circle cx="' + r2(Math.cos(a) * r * 0.55) + '" cy="' + r2(Math.sin(a) * r * 0.55) + '" r="' + r2(r * 0.07) + '" fill="#ffe8cc"/>';
    }
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(ang || 0) + ')">'
      + '<path d="' + d + 'Z" fill="#ff922b" stroke="#d9480f" stroke-width="' + r2(Math.max(1.2, r * 0.16)) + '" stroke-linejoin="round" paint-order="stroke"/>'
      + dots + '<circle r="' + r2(r * 0.09) + '" fill="#ffe8cc"/></g>';
  }
  /* A scallop shell: a fan with its ridges, on a little hinge. */
  function shell(x, y, s, ang) {
    let ridges = '';
    for (let i = -3; i <= 3; i++) {
      const a = (i * 17) * Math.PI / 180;
      ridges += 'M0 .42L' + r2(Math.sin(a) * 0.5) + ' ' + r2(0.42 - Math.cos(a) * 0.9);
    }
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(ang || 0) + ') scale(' + r2(s) + ')">'
      + '<path d="M0 .42L-.5 -.1Q-.48 -.52 0 -.56Q.48 -.52 .5 -.1Z" fill="#ffa94d" stroke="#e8590c" stroke-width="' + r2(1.3 / s) + '" stroke-linejoin="round"/>'
      + '<path d="' + ridges + '" stroke="#e8590c" stroke-width="' + r2(0.9 / s) + '" stroke-linecap="round" opacity=".8"/>'
      + '<path d="M-.15 .42H.15L.11 .56H-.11Z" fill="#ffa94d" stroke="#e8590c" stroke-width="' + r2(1.1 / s) + '" stroke-linejoin="round"/></g>';
  }
  /* A snail-shaped sea shell: an orange round wound into a spiral. */
  function whorl(x, y, r) {
    let d = '';
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, a = t * 2.3 * Math.PI * 2, rr = r * 0.9 * (1 - t);
      d += (i ? 'L' : 'M') + r2(Math.cos(a) * rr) + ' ' + r2(Math.sin(a) * rr);
    }
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ')">'
      + '<path d="M' + r2(r * 0.6) + ' ' + r2(r * 0.7) + 'L' + r2(r * 1.5) + ' ' + r2(r * 1.25) + 'L' + r2(r * 0.95) + ' ' + r2(r * 0.15) + 'Z" fill="#ffc078" stroke="#e8590c" stroke-width="1.1" stroke-linejoin="round"/>'
      + '<circle r="' + r2(r) + '" fill="#ffc078" stroke="#e8590c" stroke-width="1.2"/>'
      + '<path d="' + d + '" fill="none" stroke="#e8590c" stroke-width="1.1" stroke-linecap="round"/></g>';
  }
  function cloud(x, y, w, fill, stroke) {
    const s = w;
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(' + r2(s) + ')">'
      + '<path d="M.14 .62C0 .62 -.02 .4 .13 .36C.12 .15 .37 .08 .47 .24C.55 .03 .88 .07 .87 .34C1.03 .35 1.04 .62 .88 .62Z"'
      + ' fill="' + (fill || '#74c0fc') + '" stroke="' + (stroke || '#1c7ed6') + '" stroke-width="' + r2(1.4 / s) + '" stroke-linejoin="round"/>'
      + '<path d="M.22 .34Q.24 .24 .33 .22M.53 .2Q.6 .13 .7 .16" fill="none" stroke="#fff" stroke-width="' + r2(1.3 / s) + '" stroke-linecap="round" opacity=".9"/></g>';
  }
  const dot = (x, y, r, fill) => '<circle cx="' + r2(x) + '" cy="' + r2(y) + '" r="' + r2(r) + '" fill="' + fill + '"/>';
  const bead = (x, y, r) => '<circle cx="' + r2(x) + '" cy="' + r2(y) + '" r="' + r2(r) + '" fill="#2f9e44" stroke="#1b5e20" stroke-width="1"/>'
    + '<circle cx="' + r2(x - r * 0.35) + '" cy="' + r2(y - r * 0.35) + '" r="' + r2(r * 0.28) + '" fill="#b2f2bb"/>';

  /* ── The frame line ─────────────────────────────────────────── */
  /* One edge tile's line: `h` is half a wave, `a` its height (0 = straight).
     It starts heading up, so a corner ends on a downward half-wave and the
     two join without a kink. */
  function waveLine(w, h, a) {
    if (!a) return 'M0 ' + L + 'H' + w;
    let d = 'M0 ' + L + 'Q' + r2(h / 2) + ' ' + r2(L - a) + ' ' + r2(h) + ' ' + L;
    for (let x = 2 * h; x <= w + 0.01; x += h) d += 'T' + r2(x) + ' ' + L;
    return d;
  }
  /* A corner's line, drawn as the top left (it is mirrored into place): from
     the side edge's end (L, C) round to the top edge's (C, L), each side on
     the half-wave that meets its tile without a kink. `top` / `left`:
     { h, a } of the two edges; `square`: a sharp corner (the dotted frame).

     A tile is whole waves, so an edge ENDS on the phase it starts on, and a
     corner a tile ends at needs its half-wave the other way up: the top
     right meets the top edge's end, the bottom left the side's, the bottom
     right both (FLIPS). Mirroring the top left alone kinked three corners. */
  function cornerLine(top, left, square, flipTop, flipLeft) {
    const sl = flipLeft ? -1 : 1, st = flipTop ? -1 : 1;
    let d = 'M' + L + ' ' + C;
    if (left.a) d += 'Q' + r2(L + sl * left.a) + ' ' + r2(C - left.h / 2) + ' ' + L + ' ' + r2(C - left.h);
    if (square) d += 'L' + L + ' ' + L;
    else d += 'L' + L + ' 42Q' + L + ' ' + L + ' 42 ' + L;
    const end = top.a ? C - top.h : C;
    d += 'L' + r2(end) + ' ' + L;
    if (top.a) d += 'Q' + r2(C - top.h / 2) + ' ' + r2(L + st * top.a) + ' ' + C + ' ' + L;
    return d;
  }
  const FLIPS = { tl: [false, false], tr: [true, false], bl: [false, true], br: [true, true] };

  /* ── The styles ─────────────────────────────────────────────── */
  const GREEN = '#69b34c', GREEN_D = '#2e7d32';
  const S = {};

  /* Sunflowers: yellow swirled roses and daisies at the corners, a leafy stem between them. */
  S.sunny = (function () {
    const ed = { h: 36, a: 3 }, w = 72, ink = '#4f9d3a';
    const line = (d) => '<path d="' + d + '" fill="none" stroke="' + ink + '" stroke-width="1.6" stroke-linecap="round"/>';
    const tile = line(waveLine(w, ed.h, ed.a))
      + leaf(9, 13, 12, -38, GREEN, GREEN_D) + leaf(27, 15, 12, 36, GREEN, GREEN_D)
      + heart(52, 24, 8, -10, '#ffd43b', '#e8a400') + dot(62, 6, 1.6, '#fab005') + leaf(44, 13, 9, -30, GREEN, GREEN_D);
    const frame = (ft, fl) => line(cornerLine(ed, ed, false, ft, fl));
    const corner = leaf(40, 14, 14, -28, GREEN, GREEN_D) + leaf(46, 16, 13, 30, GREEN, GREEN_D)
      + leaf(14, 42, 14, 118, GREEN, GREEN_D) + leaf(16, 46, 13, 62, GREEN, GREEN_D)
      + leaf(30, 30, 12, 45, GREEN, GREEN_D)
      + rose(20, 20, 16) + daisy(43, 31, 9) + daisy(30, 47, 8)
      + heart(62, 28, 7, 12, '#ffd43b', '#e8a400') + dot(26, 62, 1.8, '#fab005') + dot(64, 8, 1.6, '#fab005');
    return { name: 'Sunflowers', hint: 'Yellow roses, daisies and leaves', tile, tileW: w, frame, corner,
      pal: { accent: '#e0a100', accent2: '#ffd43b', deep: '#b7791f', tint: '#fff7d6', line: '#f6d365', ink: '#8a5a00' } };
  })();

  /* Hearts: a leafy vine with pink hearts. */
  S.hearts = (function () {
    const ed = { h: 28, a: 4 }, w = 56, ink = '#3f8f3a';
    const pink = '#f783ac', pinkD = '#d6336c';
    const line = (d) => '<path d="' + d + '" fill="none" stroke="' + ink + '" stroke-width="1.5" stroke-linecap="round"/>';
    const tile = line(waveLine(w, ed.h, ed.a))
      + leaf(5, 13, 11, -50, GREEN, GREEN_D) + leaf(18, 13, 11, 48, GREEN, GREEN_D)
      + heart(38, 6, 8, -12, pink, pinkD) + leaf(44, 15, 9, -40, GREEN, GREEN_D) + dot(30, 25, 1.5, pink);
    const frame = (ft, fl) => line(cornerLine(ed, ed, false, ft, fl));
    const corner = leaf(36, 13, 13, -22, GREEN, GREEN_D) + leaf(52, 15, 12, 30, GREEN, GREEN_D)
      + leaf(13, 36, 13, 112, GREEN, GREEN_D) + leaf(15, 52, 12, 60, GREEN, GREEN_D)
      + leaf(30, 28, 11, 45, GREEN, GREEN_D)
      + heart(21, 22, 21, -14, pink, pinkD) + heart(64, 8, 8, 14, pink, pinkD) + heart(8, 66, 8, -20, pink, pinkD)
      + dot(44, 32, 1.8, pink) + dot(32, 44, 1.5, pink);
    return { name: 'Hearts', hint: 'Pink hearts on a leafy vine', tile, tileW: w, frame, corner,
      pal: { accent: '#e64980', accent2: '#f783ac', deep: '#c2255c', tint: '#fff0f6', line: '#fcc2d7', ink: '#a61e4d' } };
  })();

  /* Vines: a lime wavy line, with leafy sprigs on two corners. */
  S.vines = (function () {
    const ed = { h: 24, a: 5 }, w = 48, ink = '#82c91e';
    const line = (d) => '<path d="' + d + '" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>';
    const tile = line(waveLine(w, ed.h, ed.a)) + dot(24, 25, 1.6, '#82c91e') + dot(40, 5, 1.2, '#82c91e');
    const G = '#40c057', GD = '#2b8a3e';
    const sprig = '<path d="M6 84C8 52 28 22 78 6" fill="none" stroke="' + GD + '" stroke-width="1.5" stroke-linecap="round"/>'
      + leaf(7, 74, 12, 205, G, GD) + leaf(8, 72, 12, -20, G, GD)
      + leaf(11, 58, 12, 195, G, GD) + leaf(12, 56, 12, -30, G, GD)
      + leaf(19, 42, 12, 185, G, GD) + leaf(21, 40, 12, -45, G, GD)
      + leaf(31, 28, 12, 170, G, GD) + leaf(34, 26, 12, -62, G, GD)
      + leaf(47, 17, 12, 150, G, GD) + leaf(50, 16, 12, -80, G, GD) + leaf(66, 10, 11, -95, G, GD)
      + '<path d="M60 12q8 -8 2 -12" fill="none" stroke="' + GD + '" stroke-width="1.1" stroke-linecap="round"/>';
    const small = '<path d="M30 30q6 -10 14 -4q4 6 -3 8" fill="none" stroke="' + GD + '" stroke-width="1.2" stroke-linecap="round"/>'
      + dot(52, 24, 1.8, '#82c91e') + dot(24, 52, 1.8, '#82c91e') + dot(40, 40, 1.3, '#82c91e');
    return { name: 'Vines', hint: 'A wavy green line and leafy sprigs', tile, tileW: w,
      frame: (ft, fl) => line(cornerLine(ed, ed, false, ft, fl)), corner: sprig, corners: { tr: small, bl: small },
      pal: { accent: '#5c940d', accent2: '#94d82d', deep: '#2b8a3e', tint: '#f4fce3', line: '#c0eb75', ink: '#2b8a3e' } };
  })();

  /* Dotted vine: beads on a line round three sides, a vine down the left. */
  S.dotted = (function () {
    const beadEd = { h: 24, a: 0 }, vineEd = { h: 22, a: 3 };
    const ink = '#2b8a3e', G = '#51cf66', GD = '#2b8a3e';
    const line = (d, wd) => '<path d="' + d + '" fill="none" stroke="' + ink + '" stroke-width="' + (wd || 1.4) + '" stroke-linecap="round"/>';
    const tile = line(waveLine(24, 24, 0)) + bead(12, L, 3.4);
    const vine = line(waveLine(44, vineEd.h, vineEd.a), 1.6)
      + leaf(6, 13, 12, -55, G, GD) + leaf(22, 15, 12, 50, G, GD) + leaf(36, 13, 10, -48, G, GD)
      + '<path d="M28 9q4 -7 -1 -8" fill="none" stroke="' + GD + '" stroke-width="1" stroke-linecap="round"/>';
    // The left edge's tile is the vine; the top's beads meet it at the corner.
    const tl = leaf(10, 30, 13, -100, G, GD) + leaf(18, 24, 12, -150, G, GD) + leaf(22, 34, 12, 30, G, GD)
      + '<path d="M14 40q10 -2 12 -12q1 -6 -5 -5" fill="none" stroke="' + GD + '" stroke-width="1.2" stroke-linecap="round"/>'
      + bead(L, L, 4.2) + bead(36, L, 3.4) + bead(60, L, 3.4) + bead(84, L, 3.4);
    const sq = bead(L, L, 4.6) + bead(36, L, 3.4) + bead(60, L, 3.4) + bead(84, L, 3.4)
      + bead(L, 36, 3.4) + bead(L, 60, 3.4) + bead(L, 84, 3.4);
    // The left side is the vine (top left, bottom left); the right side beads, like the top.
    const frame = (ft, fl, k) => (k === 'tl' || k === 'bl')
      ? line(cornerLine(beadEd, vineEd, true, ft, fl), 1.5)
      : line(cornerLine(beadEd, beadEd, true, ft, fl));
    return { name: 'Dotted vine', hint: 'A beaded line and a leafy vine', tile, tileW: 24,
      edges: { left: vine, leftW: 44 }, frame, corner: tl, corners: { tr: sq, br: sq },
      pal: { accent: '#2b8a3e', accent2: '#51cf66', deep: '#1b5e20', tint: '#ebfbee', line: '#b2f2bb', ink: '#1b5e20' } };
  })();

  /* Seaside: a blue wave with shells and starfish. */
  S.seaside = (function () {
    const ed = { h: 20, a: 5 }, w = 40, ink = '#1c7ed6';
    const line = (d) => '<path d="' + d + '" fill="none" stroke="' + ink + '" stroke-width="2.4" stroke-linecap="round"/>';
    const tile = line(waveLine(w, ed.h, ed.a))
      + '<path d="' + waveLine(w, ed.h, ed.a) + '" transform="translate(0 7)" fill="none" stroke="#74c0fc" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>'
      + dot(30, 28, 1.5, '#74c0fc') + dot(10, 4, 1.2, '#74c0fc');
    const frame = (ft, fl) => line(cornerLine(ed, ed, false, ft, fl));
    const bubbles = dot(46, 30, 1.8, '#74c0fc') + dot(30, 48, 1.5, '#74c0fc') + dot(56, 40, 1.2, '#a5d8ff');
    return { name: 'Seaside', hint: 'Blue waves, shells and starfish', tile, tileW: w, frame,
      corner: shell(22, 22, 34, -28) + bubbles,
      corners: {
        tr: starfish(22, 22, 17, 12) + shell(50, 36, 16, 30) + bubbles,
        bl: starfish(22, 22, 16, -8) + bubbles,
        br: shell(22, 22, 32, -32) + whorl(48, 44, 8) + bubbles
      },
      pal: { accent: '#1c7ed6', accent2: '#4dabf7', deep: '#1864ab', tint: '#e7f5ff', line: '#a5d8ff', ink: '#1864ab' } };
  })();

  /* Clouds: a blue wavy frame with bubbles, clouds at the corners and yellow stars. */
  S.clouds = (function () {
    const ed = { h: 22, a: 5 }, w = 88, ink = '#1971c2';
    const line = (d) => '<path d="' + d + '" fill="none" stroke="' + ink + '" stroke-width="2.4" stroke-linecap="round"/>';
    const tile = line(waveLine(w, ed.h, ed.a))
      + dot(11, 4, 1.6, '#4dabf7') + dot(33, 25, 2, '#4dabf7') + dot(77, 5, 1.4, '#4dabf7') + star(60, 25, 4.6, 12);
    return { name: 'Clouds', hint: 'Blue clouds and yellow stars', tile, tileW: w,
      frame: (ft, fl) => line(cornerLine(ed, ed, false, ft, fl)),
      corner: cloud(1, 1, 52) + star(58, 36, 5.5, -10) + star(34, 56, 4, 14) + dot(64, 18, 1.8, '#4dabf7'),
      corners: {
        tr: cloud(4, 6, 36) + star(48, 40, 5, 8) + dot(30, 48, 1.8, '#4dabf7'),
        bl: cloud(4, 6, 34) + star(44, 36, 4.6, -6),
        br: cloud(1, 1, 50) + star(56, 40, 5.2, 18) + star(28, 58, 3.6, -12)
      },
      pal: { accent: '#1971c2', accent2: '#4dabf7', deep: '#1864ab', tint: '#e7f5ff', line: '#a5d8ff', ink: '#1864ab' } };
  })();

  /* ── SVG → CSS ──────────────────────────────────────────────── */
  function url(w, h, body) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + body + '</svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27') + '")';
  }
  // The top-left drawing, turned into each corner and edge.
  const FLIP = { tl: '', tr: 'translate(' + C + ' 0) scale(-1 1)', bl: 'translate(0 ' + C + ') scale(1 -1)', br: 'translate(' + C + ' ' + C + ') scale(-1 -1)' };
  const at = (t, body) => (t ? '<g transform="' + t + '">' + body + '</g>' : body);

  /* The spiral holes down the page's left side (the card's own background). */
  const RINGS = url(22, 26,
    '<path d="M0 9.5C4 5 12 6 13.5 12" fill="none" stroke="#5f5a68" stroke-width="2.2" stroke-linecap="round"/>'
    + '<circle cx="14" cy="13" r="3" fill="#3d3846"/><circle cx="14" cy="13" r="3" fill="none" stroke="#c9c2b2" stroke-width=".8"/>');

  function css() {
    let out = '#np-layout[data-np-paper="on"] { --npd-rings: ' + RINGS + '; }\n';
    Object.keys(S).forEach(id => {
      const s = S[id], c = s.corners || {}, e = s.edges || {}, p = s.pal;
      const lw = e.leftW || s.tileW;
      const left = e.left || s.tile;
      out += '#np-layout[data-np-skin="' + id + '"] {'
        + ' --npd-accent: ' + p.accent + '; --npd-accent-2: ' + p.accent2 + '; --npd-deep: ' + p.deep + ';'
        + ' --npd-tint: ' + p.tint + '; --npd-line: ' + p.line + '; --npd-ink: ' + p.ink + ';'
        + ' --npd-tw: ' + s.tileW + '; --npd-lw: ' + lw + '; --npd-rw: ' + s.tileW + ';'
        + ['tl', 'tr', 'bl', 'br'].map(k => ' --npd-' + k + ': '
            + url(C, C, at(FLIP[k], s.frame(FLIPS[k][0], FLIPS[k][1], k) + (c[k] || s.corner))) + ';').join('')
        + ' --npd-top: ' + url(s.tileW, T, s.tile) + ';'
        + ' --npd-bottom: ' + url(s.tileW, T, at('translate(0 ' + T + ') scale(1 -1)', s.tile)) + ';'
        // Turned to run down the sides: (x, y) -> (y, x) on the left, (T - y, x) on the right.
        + ' --npd-left: ' + url(T, lw, at('matrix(0 1 1 0 0 0)', left)) + ';'
        + ' --npd-right: ' + url(T, s.tileW, at('matrix(0 1 -1 0 ' + T + ' 0)', s.tile)) + ';'
        + ' }\n';
    });
    return out;
  }

  let made = false;
  function ensure() {
    if (made || typeof document === 'undefined') return;
    made = true;
    const el = document.createElement('style');
    el.id = 'np-doodle-css';
    el.textContent = css();
    document.head.appendChild(el);
  }

  window.NpDoodles = {
    ids: Object.keys(S),
    styles: S,
    has: (id) => Object.prototype.hasOwnProperty.call(S, id),
    ensure,
    css
  };
})();
