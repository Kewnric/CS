/* ============================================================
   BRAIN EXPORT — Save as PNG / SVG for a Brain canvas
   ------------------------------------------------------------
   The library graph's export (viz-canvas.js _vizExportSVG) takes a node's
   words from `type === 'comment'` and its size from the library's own
   elements; Brain notes have neither, so a Brain canvas came out as blank
   180x50 boxes. This one draws the canvas as it is on screen:

     - each note at its drawn size, in its own colours (read from the page,
       so borders, backgrounds and text colours match the theme);
     - its words, wrapped to its width (brain-labels.js, so a bag lists its
       things, a Spend / Add step its amount and label, a clock its range);
     - its pictures, embedded (data: URLs, so the file stands on its own);
     - drawings (arrows, lines, shapes, timelines with their labels) copied
       from their own SVG with the colours written in;
     - links with their colour and arrowheads.

   vizExportSVG / vizExportPNG call brainExportSVG() on the Brain canvas; it
   is async because pictures are read from their stored files.
   ============================================================ */

const BRAIN_EXPORT_PAD = 48;
const BRAIN_EXPORT_FONT = 'system-ui, -apple-system, Segoe UI, sans-serif';

/** Split text into lines no wider than maxW (measure(s) gives a width); a word too long for a line is broken. */
function brainExportWrap(text, maxW, measure) {
  const out = [];
  String(text || '').split('\n').forEach(para => {
    let line = '';
    para.split(/\s+/).filter(Boolean).forEach(word => {
      while (measure(word) > maxW && word.length > 1) {
        let k = word.length - 1;
        while (k > 1 && measure((line ? line + ' ' : '') + word.slice(0, k)) > maxW) k--;
        if (line && measure(line + ' ' + word.slice(0, k)) > maxW) { out.push(line); line = ''; continue; }
        out.push((line ? line + ' ' : '') + word.slice(0, k));
        line = '';
        word = word.slice(k);
      }
      const next = line ? line + ' ' + word : word;
      if (line && measure(next) > maxW) { out.push(line); line = word; } else line = next;
    });
    out.push(line);
  });
  while (out.length > 1 && out[out.length - 1] === '') out.pop();
  return out;
}

/** The first and last points of a link's path and the way it points at each: { s, sa, e, ea } (angles in radians). */
function brainExportEnds(d) {
  const nums = String(d).match(/-?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 4) return null;
  const v = nums.map(Number);
  const s = { x: v[0], y: v[1] }, e = { x: v[v.length - 2], y: v[v.length - 1] };
  const c1 = v.length >= 8 ? { x: v[2], y: v[3] } : e;
  const c2 = v.length >= 8 ? { x: v[v.length - 4], y: v[v.length - 3] } : s;
  const ang = (a, b) => (a.x === b.x && a.y === b.y) ? 0 : Math.atan2(b.y - a.y, b.x - a.x);
  return { s, sa: ang(c1, s), e, ea: ang(c2, e) };
}

function _bxHead(p, a, color) {
  const L = 11, W = 5.5, f = n => Math.round(n * 10) / 10;
  const bx = p.x - L * Math.cos(a), by = p.y - L * Math.sin(a);
  return `<path d="M${f(p.x)} ${f(p.y)}L${f(bx + W * Math.sin(a))} ${f(by - W * Math.cos(a))}L${f(bx - W * Math.sin(a))} ${f(by + W * Math.cos(a))}Z" fill="${color}"/>`;
}

function _bxCss(el, prop, fallback) {
  if (!el) return fallback;
  try {
    const v = getComputedStyle(el)[prop];
    return v && v !== 'rgba(0, 0, 0, 0)' && v !== 'transparent' && v !== 'none' ? v : fallback;
  } catch (_) { return fallback; }
}

async function _bxDataUrl(url) {
  if (!url) return null;
  if (/^data:/.test(url)) return url;
  try {
    const blob = await (await fetch(url)).blob();
    return await new Promise(res => {
      const r = new FileReader();
      r.onload = () => res(String(r.result || '') || null);
      r.onerror = () => res(null);
      r.readAsDataURL(blob);
    });
  } catch (_) { return null; }
}

/** A drawing: its own SVG with the colours the page gives it written in, and its label or timeline labels. */
function _bxShape(el, n, x, y, s, measure) {
  let out = '';
  const svg = el && el.querySelector(':scope > .shape-svg');
  if (svg) {
    const copy = svg.cloneNode(true);
    const live = svg.querySelectorAll('*'), dead = copy.querySelectorAll('*');
    for (let k = 0; k < live.length; k++) {
      const cs = getComputedStyle(live[k]);
      ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'opacity'].forEach(p => {
        const v = cs.getPropertyValue(p);
        if (v) dead[k].setAttribute(p, v);
      });
      dead[k].removeAttribute('class');
    }
    out += `<g transform="translate(${x} ${y})">${copy.innerHTML}</g>`;
  }
  const content = el && el.querySelector('.viz-comment-content');
  const ink = _bxCss(content, 'color', '#e2e8f0');
  if (n.shape === 'timeline') {
    (el ? [...el.querySelectorAll('.shape-tl-label')] : []).forEach(lab => {
      const lx = x + lab.offsetLeft, ly = y + lab.offsetTop + lab.offsetHeight * 0.75;
      out += `<text x="${lx}" y="${ly}" font-family="${BRAIN_EXPORT_FONT}" font-size="11.5" font-weight="600" fill="${ink}">${escapeHTML(lab.textContent || '')}</text>`;
    });
    return out;
  }
  const lines = brainNodeLines(n);
  if (!lines.length) return out;
  const font = `600 13px ${BRAIN_EXPORT_FONT}`;
  const wrapped = [].concat(...lines.map(t => brainExportWrap(t, Math.max(40, s.w - 20), w => measure(w, font))));
  const lineH = 17;
  const arrowish = n.shape === 'arrow' || n.shape === 'double' || n.shape === 'line';
  let ty = arrowish ? y + 16 : y + s.h / 2 - (wrapped.length - 1) * lineH / 2 + 4;
  wrapped.slice(0, 6).forEach(t => {
    out += `<text x="${x + s.w / 2}" y="${ty}" text-anchor="middle" font-family="${BRAIN_EXPORT_FONT}" font-size="13" font-weight="600" fill="${ink}">${escapeHTML(t)}</text>`;
    ty += lineH;
  });
  return out;
}

/** The open Brain canvas as an SVG document: { svg, W, H }, or null when there is nothing to draw. */
async function brainExportSVG() {
  const g = vizVisibleGraph();
  if (!g.nodes.length) { if (typeof toast === 'function') toast('Nothing on the canvas to export.', { type: 'info' }); return null; }
  const layer = document.getElementById('viz-nodes-layer');
  const sizes = typeof _vizMeasure === 'function' && layer ? _vizMeasure(g, layer)
    : new Map(g.nodes.map(n => [n.id, { w: n.w || 250, h: n.h || 80 }]));
  const elOf = id => layer && layer.querySelector(`:scope > .viz-node[data-node-id="${id}"]`);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  g.nodes.forEach(n => {
    const s = sizes.get(n.id);
    minX = Math.min(minX, n.x); minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + s.w); maxY = Math.max(maxY, n.y + s.h);
  });
  const pad = BRAIN_EXPORT_PAD;
  const W = Math.ceil(maxX - minX + pad * 2), H = Math.ceil(maxY - minY + pad * 2);
  const ox = pad - minX, oy = pad - minY;
  const cv = document.createElement('canvas').getContext('2d');
  const measure = (t, font) => { cv.font = font; return cv.measureText(t).width; };
  const container = document.getElementById('viz-canvas-container');
  const ground = _bxCss(container, 'backgroundColor', '#0b1220');

  let body = '';
  g.links.forEach(l => {
    const f = g.nodeById.get(l.from), t = g.nodeById.get(l.to);
    const fs = sizes.get(l.from), ts = sizes.get(l.to);
    if (!f || !t || !fs || !ts) return;
    const d = vizBezierPath(f.x + ox, f.y + oy, fs.w, fs.h, t.x + ox, t.y + oy, ts.w, ts.h, l.fromSide, l.toSide);
    const color = l.color && typeof vizColorMap === 'function' ? vizColorMap(l.color) : '#94a3b8';
    body += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" opacity="0.9"/>`;
    const type = l.arrowType || 'arrow';
    const ends = type !== 'none' ? brainExportEnds(d) : null;
    if (ends) {
      body += _bxHead(ends.e, ends.ea, color);
      if (type === 'double-arrow') body += _bxHead(ends.s, ends.sa, color);
    }
  });

  for (const n of g.nodes) {
    const s = sizes.get(n.id);
    const el = elOf(n.id);
    const x = Math.round(n.x + ox), y = Math.round(n.y + oy);
    if (n.shape) { body += _bxShape(el, n, x, y, s, measure); continue; }
    const box = (el && el.querySelector('.viz-node-inner')) || el;
    const content = el && el.querySelector('.viz-comment-content');
    const fill = _bxCss(box, 'backgroundColor', '#111827');
    const stroke = _bxCss(box, 'borderTopColor', '#475569');
    const ink = _bxCss(content, 'color', '#e2e8f0');
    let radius = 10;
    try { radius = parseFloat(getComputedStyle(box).borderTopLeftRadius) || 10; } catch (_) { /* no element */ }
    body += `<rect x="${x}" y="${y}" width="${s.w}" height="${s.h}" rx="${Math.min(radius, s.h / 2)}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
    let top = y + 12;
    const bottom = y + s.h - 10;
    for (const im of (Array.isArray(n.images) ? n.images : [])) {
      const url = await _bxDataUrl(typeof mediaSrc === 'function' ? mediaSrc(im.src) : im.src);
      if (!url || !im.w || !im.h) continue;
      const iw = s.w - 24, ih = Math.min(iw * im.h / im.w, bottom - top);
      if (ih < 12) break;
      body += `<image href="${url}" x="${x + 12}" y="${top}" width="${iw}" height="${ih}" preserveAspectRatio="xMidYMid meet"/>`;
      top += ih + 8;
    }
    const lines = brainNodeLines(n);
    const objectish = !!(n.time || n.wallet || n.cash || n.pack || n.todo);
    const lineH = 17;
    let ty = top + 13, shown = 0, cut = false;
    lines.forEach((t, k) => {
      if (cut) return;
      const font = `${objectish && k === 0 ? 700 : 500} 13px ${BRAIN_EXPORT_FONT}`;
      brainExportWrap(t, Math.max(40, s.w - 28), w => measure(w, font)).forEach(row => {
        if (cut) return;
        if (ty > bottom) { cut = true; return; }
        body += `<text x="${x + 14}" y="${ty}" font-family="${BRAIN_EXPORT_FONT}" font-size="13" font-weight="${objectish && k === 0 ? 700 : 500}" fill="${ink}">${escapeHTML(row)}</text>`;
        ty += lineH; shown++;
      });
    });
    if (cut && shown) body += `<text x="${x + s.w - 18}" y="${bottom + 4}" font-family="${BRAIN_EXPORT_FONT}" font-size="13" fill="${ink}" opacity="0.7">…</text>`;
  }

  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
      + `<rect width="${W}" height="${H}" fill="${ground}"/>${body}</svg>`,
    W, H
  };
}
