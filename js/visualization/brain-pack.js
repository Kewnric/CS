/* ============================================================
   BRAIN PACK — bags to pack, and a tray of the things you have
   ------------------------------------------------------------
   Insert > Packing (or right-click the canvas) puts down:

     Bag   a container you name (Blue big bag, Sling bag) with a checklist:
           tick each thing as it goes in; "4 / 7" and a bar say how far you
           are, "All packed" when nothing is left. Unpack all unticks them for
           the next trip.
     Tray  the things you have that are not packed: what is on you now, or
           everything you own that might come along. Each one can be packed
           into a bag (its arrow), or dragged into one.

   Both: type in the box at the foot and press Enter to add a thing (several
   at once: commas or pasted lines); double-click a thing to rename it, the
   name at the top to rename the bag or tray; drag a thing to put it in
   another order, or into another bag or the tray. A thing moved into a bag
   arrives unticked: it is not in until you tick it.

   The arrow's menu lists the bags and trays linked to this one first, then
   the rest on the canvas, and can start a new bag beside this one.

   DATA: pack = { name, items: [{ id, t, ok? }], tray? } on a note with no text
   of its own (brainOpenEditor renames the bag instead). Every change is one
   undo step and is saved at once; the card is redrawn in place, not the canvas.
   ============================================================ */

const BRAIN_PACK_MAX_ITEMS = 300;
const BRAIN_PACK_MAX_LEN = 140;
const BRAIN_PACK_DRAG_PX = 5;

let _bpkDrag = null;      // a thing being dragged: { from, item, x, y, on, ghost, el, target, index }
let _bpkMenuFor = null;   // the thing the Move menu was opened for: { from, item }

const _BPK_SVG = {
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8 6V4.5A2.5 2.5 0 0 1 10.5 2h3A2.5 2.5 0 0 1 16 4.5V6"/><path d="M8 14h8"/><path d="M8 14v3"/><path d="M16 14v3"/></svg>',
  tray: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>'
};

/* ── The lists themselves (no DOM) ────────────────────────────── */

function _bpkId() {
  return 'pi_' + (typeof generateId === 'function' ? generateId() : Math.random().toString(36).slice(2, 10));
}

/** "Charger, cable\nToothbrush" -> ['Charger', 'cable', 'Toothbrush']. A comma between digits (1,000) stays. */
function brainPackSplit(text) {
  return String(text == null ? '' : text)
    .split(/\r?\n|,(?!\d)|(?<!\d),/)
    .map(s => s.replace(/\s+/g, ' ').trim().slice(0, BRAIN_PACK_MAX_LEN))
    .filter(Boolean);
}

/** { total, ok, done }: done when there is something and all of it is ticked. */
function brainPackStats(pack) {
  const items = (pack && pack.items) || [];
  const ok = pack && pack.tray ? 0 : items.filter(i => i.ok).length;
  return { total: items.length, ok, done: !(pack && pack.tray) && items.length > 0 && ok === items.length };
}

/** Add what was typed to the end of the list; how many went in. */
function brainPackAddItems(pack, text) {
  const room = BRAIN_PACK_MAX_ITEMS - pack.items.length;
  const names = brainPackSplit(text).slice(0, Math.max(0, room));
  names.forEach(t => pack.items.push({ id: _bpkId(), t }));
  return names.length;
}

/**
 * Take a thing out of one list and put it at `index` in another (or the same:
 * a new order). Into another list it arrives unticked; into a tray it has no
 * tick at all. False when there is no such thing or no room.
 */
function brainPackMoveItem(from, itemId, to, index) {
  const at = from.items.findIndex(i => i.id === itemId);
  if (at < 0) return false;
  if (to !== from && to.items.length >= BRAIN_PACK_MAX_ITEMS) return false;
  const [item] = from.items.splice(at, 1);
  if (to !== from) delete item.ok;
  let i = index == null ? Infinity : index;
  if (to === from && index != null && at < index) i--;   // its own place was before the drop
  to.items.splice(Math.max(0, Math.min(i, to.items.length)), 0, item);
  return true;
}

/* ── Making one ───────────────────────────────────────────────── */

function brainPackInsert(x, y, tray) {
  if (typeof vizClosePopups === 'function') vizClosePopups();
  brainPushUndo();
  _brainEnsureVersion();
  const placed = x != null && y != null;
  const c = document.getElementById('viz-canvas-container');
  const r = c ? c.getBoundingClientRect() : { width: 800, height: 600 };
  const node = {
    id: 'bn_' + generateId(), commentContent: '', color: null,
    x: Math.round(placed ? x : (r.width / 2 - brain.pan.x) / brain.zoom - 130),
    y: Math.round(placed ? y : (r.height / 2 - brain.pan.y) / brain.zoom - 90),
    pack: tray ? { name: 'Tray', tray: true, items: [] } : { name: 'Bag', items: [] }
  };
  if (typeof brainRememberKind === 'function') brainRememberKind(node);   // the next double-click makes another
  const look = typeof _brainLastStyle === 'function' ? _brainLastStyle() : {};
  ['color', 'bg', 'textColor'].forEach(k => { if (look[k] != null) node[k] = look[k]; });
  brain.nodes.push(node);
  brain.selectedNodeId = node.id;
  brainRenderCanvas(); brainSaveCurrentVersion();
  setTimeout(() => brainPackRename(node.id), 0);   // ready for "Blue big bag"
  return node;
}

function brainPackInsertTray() { brainPackInsert(null, null, true); }

function brainCtxAddBag() {
  brainHideAllMenus();
  brainPackInsert(brain.contextPos && brain.contextPos.x, brain.contextPos && brain.contextPos.y, false);
}

function brainCtxAddTray() {
  brainHideAllMenus();
  brainPackInsert(brain.contextPos && brain.contextPos.x, brain.contextPos && brain.contextPos.y, true);
}

/* ── Drawing ──────────────────────────────────────────────────── */

function _bpkRowHTML(pack, item) {
  const t = escapeHTML(item.t);
  const box = pack.tray ? ''
    : `<button type="button" class="bpk-box bpk-ctl" role="checkbox" aria-checked="${!!item.ok}" aria-label="Packed: ${t}" title="${item.ok ? 'Packed: click to untick' : 'Tick when it is in the bag'}">${_BPK_SVG.check}</button>`;
  return `<li class="bpk-row${item.ok ? ' is-ok' : ''}" data-item="${item.id}">${box}`
    + `<span class="bpk-t bpk-ctl" title="Double-click to rename; drag to move">${t}</span>`
    + `<span class="bpk-acts"><button type="button" class="bpk-mv bpk-ctl" title="${pack.tray ? 'Pack into a bag' : 'Move to another bag or the tray'}" aria-label="${pack.tray ? 'Pack' : 'Move'} ${t}">${_BPK_SVG.move}</button>`
    + `<button type="button" class="bpk-x bpk-ctl" title="Remove it from the list" aria-label="Remove ${t}">${_BPK_SVG.x}</button></span></li>`;
}

function _bpkInner(node) {
  const p = node.pack;
  const s = brainPackStats(p);
  const count = p.tray ? `<span class="bpk-count">${s.total} thing${s.total === 1 ? '' : 's'}</span>`
    : s.done ? `<span class="bpk-count is-done">${_BPK_SVG.check}All packed</span>`
    : `<span class="bpk-count" title="${s.ok} of ${s.total} packed">${s.ok} / ${s.total}</span>`;
  const bar = p.tray || !s.total ? ''
    : `<div class="bpk-bar" aria-hidden="true"><i style="width:${(s.ok / s.total * 100).toFixed(1)}%"></i></div>`;
  const list = s.total ? `<ul class="bpk-list">${p.items.map(i => _bpkRowHTML(p, i)).join('')}</ul>`
    : `<div class="bpk-empty">${p.tray ? 'Things you have but are not packing' : 'Nothing in it yet: add what goes in'}</div>`;
  const reset = !p.tray && s.ok ? '<button type="button" class="bpk-reset bpk-ctl" title="Untick everything, for the next trip">Unpack all</button>' : '';
  return `<div class="bpk-head"><span class="bpk-ic">${p.tray ? _BPK_SVG.tray : _BPK_SVG.bag}</span>`
    + `<button type="button" class="bpk-name bpk-ctl" title="Click to rename">${escapeHTML(p.name || (p.tray ? 'Tray' : 'Bag'))}</button>${count}</div>`
    + bar + list
    + `<div class="bpk-foot"><span class="bpk-plus">${_BPK_SVG.plus}</span>`
    + `<input class="bpk-add bpk-ctl" type="text" maxlength="600" placeholder="Add a thing, Enter" aria-label="Add to ${escapeHTML(p.name || 'the list')} (commas for several)">${reset}</div>`;
}

/** A bag or a tray, inside its note's body (brainRenderCanvas). */
function brainPackBodyHTML(node) {
  return `<div class="bpk${node.pack.tray ? ' is-tray' : ''}${brainPackStats(node.pack).done ? ' is-done' : ''}" data-bpk="${node.id}">${_bpkInner(node)}</div>`;
}

/** Its card on a rendered note (brainRenderCanvas). */
function brainPackDecorate(el, node) {
  el.classList.add('is-pack');
  el.classList.toggle('is-tray', !!node.pack.tray);
  const root = el.querySelector('.bpk');
  if (root) _bpkBind(root, node.id);
}

function _bpkNode(id) { return brain.nodes.find(n => n.id === id && n.pack); }

function _bpkEl(id) {
  return document.querySelector(`#viz-nodes-layer > .viz-node[data-node-id="${id}"]`);
}

/** Redraw one card in place; the note grows with it unless you sized it by hand (then it grows only to fit). */
function _bpkRepaint(id, focus) {
  const node = _bpkNode(id), el = _bpkEl(id);
  const root = el && el.querySelector('.bpk');
  if (!node || !root) return;
  el._liveEditAt = performance.now();   // a list that grows is not a resize by hand
  root.className = `bpk${node.pack.tray ? ' is-tray' : ''}${brainPackStats(node.pack).done ? ' is-done' : ''}`;
  root.innerHTML = _bpkInner(node);
  const inner = el.querySelector('.viz-node-inner');
  if (inner && node.userSized && node.h && typeof vizFitNoteHeight === 'function' && vizFitNoteHeight(inner)) node.h = inner.offsetHeight;
  if (typeof brainUpdateSVGLinks === 'function') brainUpdateSVGLinks();
  if (focus === 'add') { const a = root.querySelector('.bpk-add'); if (a) a.focus({ preventScroll: true }); }
}

/** One change: one undo step, saved now, the cards it touched redrawn. */
function _bpkChange(ids, fn, focus) {
  const nodes = ids.map(_bpkNode);
  if (nodes.some(n => !n)) return false;
  // Made on copies first, so a change that cannot happen leaves no undo step.
  const uniq = [...new Set(nodes)];
  const copies = new Map(uniq.map(n => [n, JSON.parse(JSON.stringify(n.pack))]));
  if (fn(...nodes.map(n => copies.get(n))) === false) return false;
  brainPushUndo();
  uniq.forEach(n => { n.pack = copies.get(n); });
  uniq.forEach((n, k) => _bpkRepaint(n.id, k === 0 ? focus : null));
  brainSaveCurrentVersion();
  return true;
}

/* ── Editing on the card ──────────────────────────────────────── */

/** Type over a name in place: the bag's (no item) or a thing's. Enter or a click away keeps it; Esc does not. */
function _bpkEditText(id, itemId) {
  const node = _bpkNode(id), el = _bpkEl(id);
  const root = el && el.querySelector('.bpk');
  if (!node || !root || root.querySelector('.bpk-edit')) return;
  const target = itemId ? root.querySelector(`.bpk-row[data-item="${itemId}"] > .bpk-t`) : root.querySelector('.bpk-name');
  const item = itemId ? node.pack.items.find(i => i.id === itemId) : null;
  if (!target || (itemId && !item)) return;
  const was = itemId ? item.t : (node.pack.name || '');
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'bpk-edit bpk-ctl' + (itemId ? '' : ' is-name');
  input.maxLength = itemId ? BRAIN_PACK_MAX_LEN : 60;
  input.value = was;
  input.setAttribute('aria-label', itemId ? 'Rename this thing' : 'Name this ' + (node.pack.tray ? 'tray' : 'bag'));
  target.style.display = 'none';
  target.after(input);
  let done = false;
  const finish = keep => {
    if (done) return;
    done = true;
    const v = input.value.replace(/\s+/g, ' ').trim();
    input.remove();
    target.style.display = '';
    if (!keep || !v || v === was) return;
    _bpkChange([id], p => {
      if (!itemId) { p.name = v; return; }
      const it = p.items.find(i => i.id === itemId);
      if (!it) return false;
      it.t = v;
    });
  };
  input.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
  });
  input.addEventListener('blur', () => finish(true));
  input.focus({ preventScroll: true });
  input.select();
}

/** Rename the bag or tray (a click on its name, a double-click on the card, or its menu's Edit). */
function brainPackRename(id) { _bpkEditText(id); }

function _bpkAdd(id, text) {
  if (!brainPackSplit(text).length) return false;
  return _bpkChange([id], p => brainPackAddItems(p, text) > 0 ? undefined : false, 'add');
}

function brainPackToggle(id, itemId) {
  return _bpkChange([id], p => {
    const it = p.items.find(i => i.id === itemId);
    if (!it || p.tray) return false;
    if (it.ok) delete it.ok; else it.ok = true;
  });
}

function brainPackRemove(id, itemId) {
  return _bpkChange([id], p => {
    const at = p.items.findIndex(i => i.id === itemId);
    if (at < 0) return false;
    p.items.splice(at, 1);
  });
}

function brainPackUnpackAll(id) {
  return _bpkChange([id], p => {
    if (!p.items.some(i => i.ok)) return false;
    p.items.forEach(i => { delete i.ok; });
  });
}

/** Move a thing to another bag or tray (or, with the same id, to another place in its list). */
function brainPackMoveTo(fromId, itemId, toId, index) {
  return _bpkChange([fromId, toId], (from, to) => brainPackMoveItem(from, itemId, to || from, index) ? undefined : false);
}

/** A new bag just right of this card, with the thing already in it. */
function brainPackMoveToNewBag(fromId, itemId) {
  const from = _bpkNode(fromId), el = _bpkEl(fromId);
  if (!from || !from.pack.items.some(i => i.id === itemId)) return;
  const w = el ? el.offsetWidth : 260;
  brainPushUndo();
  const node = {
    id: 'bn_' + generateId(), commentContent: '', color: from.color || null,
    x: Math.round(from.x + w + 60), y: Math.round(from.y),
    pack: { name: 'Bag', items: [] }
  };
  ['bg', 'textColor'].forEach(k => { if (from[k] != null) node[k] = from[k]; });
  brainPackMoveItem(from.pack, itemId, node.pack);
  brain.nodes.push(node);
  brain.selectedNodeId = node.id;
  brainRenderCanvas(); brainSaveCurrentVersion();
  setTimeout(() => brainPackRename(node.id), 0);
}

/* ── The Move menu ────────────────────────────────────────────── */

/** Where a thing can go: the bags and trays linked to this one first, then the rest; never this one. */
function brainPackTargets(fromId, nodes, links) {
  const linked = new Set();
  (links || []).forEach(l => {
    if (l.from === fromId) linked.add(l.to);
    if (l.to === fromId) linked.add(l.from);
  });
  const all = nodes.filter(n => n.pack && n.id !== fromId);
  const rank = n => (linked.has(n.id) ? 0 : 2) + (n.pack.tray ? 1 : 0);
  return all.map((n, i) => ({ n, i })).sort((a, b) => rank(a.n) - rank(b.n) || a.i - b.i)
    .map(({ n }) => ({ id: n.id, name: n.pack.name || (n.pack.tray ? 'Tray' : 'Bag'), tray: !!n.pack.tray, linked: linked.has(n.id), count: n.pack.items.length }));
}

function _bpkMenu() {
  let m = document.getElementById('bpk-move-menu');
  if (!m) {
    m = document.createElement('div');
    m.id = 'bpk-move-menu';
    m.className = 'viz-context-menu bpk-menu hidden';
    m.setAttribute('role', 'menu');
    m.addEventListener('pointerdown', e => e.stopPropagation());
    m.addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button[data-to]');
      if (!b || !_bpkMenuFor) return;
      const f = _bpkMenuFor;
      _bpkCloseMenu();
      if (b.dataset.to === '+') brainPackMoveToNewBag(f.from, f.item);
      else brainPackMoveTo(f.from, f.item, b.dataset.to);
    });
    document.body.appendChild(m);
  }
  return m;
}

function _bpkCloseMenu() {
  const m = document.getElementById('bpk-move-menu');
  if (m) m.classList.add('hidden');
  _bpkMenuFor = null;
}

function _bpkOpenMenu(fromId, itemId, anchor) {
  const node = _bpkNode(fromId);
  if (!node) return;
  const m = _bpkMenu();
  const opts = brainPackTargets(fromId, brain.nodes, brain.links);
  const ic = o => o.tray ? _BPK_SVG.tray : _BPK_SVG.bag;
  m.innerHTML = `<div class="bpk-menu-title">${node.pack.tray ? 'Pack into' : 'Move to'}</div>`
    + opts.map(o => `<button type="button" class="viz-ctx-item" role="menuitem" data-to="${o.id}">${ic(o)}<span class="bpk-menu-name">${escapeHTML(o.name)}</span>`
      + `<span class="bpk-menu-meta">${o.linked ? 'linked · ' : ''}${o.count}</span></button>`).join('')
    + (opts.length ? '<div class="viz-ctx-divider"></div>' : '')
    + `<button type="button" class="viz-ctx-item" role="menuitem" data-to="+">${_BPK_SVG.plus}<span class="bpk-menu-name">New bag</span></button>`;
  _bpkMenuFor = { from: fromId, item: itemId };
  const r = anchor.getBoundingClientRect();
  if (typeof vizPositionMenu === 'function') vizPositionMenu(m, r.right, r.top);
  else { m.style.left = r.right + 'px'; m.style.top = r.top + 'px'; m.classList.remove('hidden'); }
}

/* ── Dragging a thing ─────────────────────────────────────────── */

/** The card and the place in its list under the pointer (the ghost lets the pointer through). */
function _bpkDropAt(x, y) {
  const hit = document.elementFromPoint(x, y);
  const card = hit && hit.closest && hit.closest('.bpk');
  if (!card) return null;
  const rows = [...card.querySelectorAll('.bpk-row')].filter(r => !r.classList.contains('is-dragging'));
  let index = rows.length, before = null;
  for (let k = 0; k < rows.length; k++) {
    const b = rows[k].getBoundingClientRect();
    if (y < b.top + b.height / 2) { index = k; before = rows[k]; break; }
  }
  // Positions counted in the list as stored, where the dragged row still is.
  const all = [...card.querySelectorAll('.bpk-row')];
  const storedIndex = before ? all.indexOf(before) : all.length;
  return { card, id: card.dataset.bpk, index: storedIndex, before, shown: index };
}

function _bpkDragMove(e) {
  const d = _bpkDrag;
  if (!d || e.pointerId !== d.pid) return;
  if (!d.on) {
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < BRAIN_PACK_DRAG_PX) return;
    d.on = true;
    d.ghost = document.createElement('div');
    d.ghost.className = 'bpk-ghost';
    d.ghost.textContent = d.text;
    document.body.appendChild(d.ghost);
    if (d.row) d.row.classList.add('is-dragging');
    document.body.classList.add('bpk-dragging');
  }
  d.ghost.style.transform = `translate(${e.clientX + 12}px, ${e.clientY - 14}px)`;
  const at = _bpkDropAt(e.clientX, e.clientY);
  document.querySelectorAll('.bpk.is-drop').forEach(c => { if (!at || c !== at.card) c.classList.remove('is-drop'); });
  document.querySelectorAll('.bpk-row.is-before').forEach(r => { if (!at || r !== at.before) r.classList.remove('is-before'); });
  document.querySelectorAll('.bpk-list.is-after').forEach(l => l.classList.remove('is-after'));
  if (at) {
    at.card.classList.add('is-drop');
    if (at.before) at.before.classList.add('is-before');
    else { const l = at.card.querySelector('.bpk-list'); if (l) l.classList.add('is-after'); }
  }
  d.target = at;
}

function _bpkDragEnd(e) {
  const d = _bpkDrag;
  if (!d || (e && e.pointerId !== d.pid)) return;
  _bpkDrag = null;
  document.removeEventListener('pointermove', _bpkDragMove, true);
  document.removeEventListener('pointerup', _bpkDragEnd, true);
  document.removeEventListener('pointercancel', _bpkDragEnd, true);
  if (!d.on) return;
  if (d.ghost) d.ghost.remove();
  if (d.row) d.row.classList.remove('is-dragging');
  document.body.classList.remove('bpk-dragging');
  document.querySelectorAll('.bpk.is-drop').forEach(c => c.classList.remove('is-drop'));
  document.querySelectorAll('.bpk-row.is-before').forEach(r => r.classList.remove('is-before'));
  document.querySelectorAll('.bpk-list.is-after').forEach(l => l.classList.remove('is-after'));
  // The release after a drag is a click on whatever is under it: not on the canvas or a note.
  // That click comes in this same task, if at all; the swallow never outlives it.
  const swallow = ev => { ev.stopPropagation(); ev.preventDefault(); };
  window.addEventListener('click', swallow, { capture: true, once: true });
  setTimeout(() => window.removeEventListener('click', swallow, true), 0);
  if (!e || e.type === 'pointercancel' || !d.target) return;
  const t = d.target;
  if (t.id === d.from) {
    const at = _bpkNode(d.from) && _bpkNode(d.from).pack.items.findIndex(i => i.id === d.item);
    if (at === t.index || at + 1 === t.index) return;   // dropped where it was
  }
  brainPackMoveTo(d.from, d.item, t.id, t.index);
}

/* ── The card's events ────────────────────────────────────────── */

function _bpkBind(root, nodeId) {
  const ctl = e => e.target.closest && e.target.closest('.bpk-ctl');
  root.addEventListener('pointerdown', e => {
    if (!ctl(e)) return;
    e.stopPropagation();   // the note does not drag or select
    const t = e.target.closest('.bpk-t');
    if (!t || e.button !== 0) return;
    const row = t.closest('.bpk-row');
    _bpkDrag = { from: nodeId, item: row.dataset.item, text: t.textContent, row, pid: e.pointerId, x: e.clientX, y: e.clientY, on: false };
    document.addEventListener('pointermove', _bpkDragMove, true);
    document.addEventListener('pointerup', _bpkDragEnd, true);
    document.addEventListener('pointercancel', _bpkDragEnd, true);
  });
  root.addEventListener('dblclick', e => {
    if (!ctl(e)) return;
    e.stopPropagation();
    const t = e.target.closest('.bpk-t');
    if (t) _bpkEditText(nodeId, t.closest('.bpk-row').dataset.item);
  });
  root.addEventListener('click', e => {
    const c = ctl(e);
    if (!c) return;
    e.stopPropagation();
    if (typeof brainHideAllMenus === 'function') brainHideAllMenus();
    const row = c.closest('.bpk-row');
    const item = row && row.dataset.item;
    if (c.classList.contains('bpk-box')) brainPackToggle(nodeId, item);
    else if (c.classList.contains('bpk-x')) brainPackRemove(nodeId, item);
    else if (c.classList.contains('bpk-mv')) {
      if (_bpkMenuFor && _bpkMenuFor.item === item) _bpkCloseMenu();
      else _bpkOpenMenu(nodeId, item, c);
    }
    else if (c.classList.contains('bpk-name')) brainPackRename(nodeId);
    else if (c.classList.contains('bpk-reset')) brainPackUnpackAll(nodeId);
  });
  root.addEventListener('keydown', e => {
    const add = e.target.closest && e.target.closest('.bpk-add');
    if (add) {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); if (_bpkAdd(nodeId, add.value)) add.value = ''; }
      else if (e.key === 'Escape') { e.preventDefault(); add.blur(); }
      return;
    }
    // Space and Enter press the card's own buttons, not the canvas's keys.
    if (ctl(e) && (e.key === ' ' || e.key === 'Enter')) e.stopPropagation();
  });
  // Pasted lines are a list: each one a thing.
  root.addEventListener('paste', e => {
    const add = e.target.closest && e.target.closest('.bpk-add');
    const text = e.clipboardData && e.clipboardData.getData('text');
    if (!add || !text || !/\n/.test(text.trim())) return;
    e.preventDefault();
    e.stopPropagation();
    if (_bpkAdd(nodeId, add.value + '\n' + text)) add.value = '';
  });
  // A long list scrolls under the pointer instead of zooming the canvas.
  root.addEventListener('wheel', e => {
    const list = e.target.closest && e.target.closest('.bpk-list');
    if (list && !e.ctrlKey && list.scrollHeight > list.clientHeight + 1) e.stopPropagation();
  }, { passive: true });
}

// A press anywhere off a typing box finishes it; one off the Move menu closes it.
document.addEventListener('pointerdown', e => {
  const a = document.activeElement;
  if (a && a.classList && (a.classList.contains('bpk-add') || a.classList.contains('bpk-edit')) && e.target !== a) a.blur();
  const m = document.getElementById('bpk-move-menu');
  if (m && !m.classList.contains('hidden') && !m.contains(e.target) && !(e.target.closest && e.target.closest('.bpk-mv'))) _bpkCloseMenu();
}, true);
