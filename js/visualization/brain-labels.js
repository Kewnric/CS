/* ============================================================
   BRAIN LABELS — the words of any node, whatever kind it is
   ------------------------------------------------------------
   A plain note's words are its text. A time range, Total money, a Spend /
   Add step, a bag or a tray keep theirs in their own data and have no text,
   so everything that reads words -- search, the Activity panel, Globe mode,
   a directory's name, Save as PNG/SVG -- reads them here instead of
   commentContent, and finds "Charger" in a bag or "Boat" on a step.
   No DOM; tools/test-brain-labels.js.
   ============================================================ */

/** A node's words as lines of plain text (empty lines dropped). */
function brainNodeLines(n) {
  if (!n) return [];
  if (n.time && typeof brainTimeLabel === 'function') {
    const dur = typeof brainTimeDur === 'function' ? brainTimeDur(n.time) : 0;
    return [brainTimeLabel(n.time.from) + ' – ' + brainTimeLabel(n.time.to)]
      .concat(dur && typeof brainTimeFmtDur === 'function' ? [brainTimeFmtDur(dur)] : []);
  }
  const money = (lo, hi, cur) => typeof brainMoneyRange === 'function' ? brainMoneyRange(lo, hi, cur) : (lo === hi ? String(lo) : lo + ' – ' + hi);
  if (n.wallet) return ['Total money', money(+n.wallet.lo || 0, +n.wallet.hi || 0, n.wallet.cur)];
  if (n.cash) {
    const amt = (n.cash.in ? '+' : '−') + money(+n.cash.lo || 0, +n.cash.hi || 0);
    const name = String(n.cash.name || '').trim();
    return name ? [name, amt] : [(n.cash.in ? 'Add ' : 'Spend ') + amt];
  }
  if (n.todo) {
    const td = n.todo;
    const due = td.due > 0 && typeof brainTodoDue === 'function' ? brainTodoDue(td.due, Date.now(), !!n.checked) : null;
    return [(n.checked ? '✓ ' : '') + String(td.title || 'Task')]
      .concat(String(td.note || '').split('\n').map(s => s.trim()).filter(Boolean))
      .concat((td.subs || []).map(s => (s.ok ? '✓ ' : '☐ ') + s.t))
      .concat(due ? [due.text] : []);
  }
  if (n.pack) {
    const p = n.pack;
    return [String(p.name || (p.tray ? 'Tray' : 'Bag'))].concat((p.items || []).map(i =>
      (p.tray ? '• ' : i.ok ? '✓ ' : '☐ ') + i.t + (i.n > 1 ? ' ×' + i.n : '')));
  }
  return String(n.commentContent || '').split('\n').map(s => s.trim()).filter(Boolean);
}

/** A node's name: its first line, short ("Empty note" for a note with no words, a drawing's kind for a drawing). */
function brainNodeName(n, max) {
  const cap = max || 48;
  let name = n && n.todo ? String(n.todo.title || 'Task') : (brainNodeLines(n)[0] || '');
  if (!name && n && n.shape && typeof BRAIN_SHAPES !== 'undefined') name = (BRAIN_SHAPES.find(s => s[0] === n.shape) || [0, 'Object'])[1];
  if (!name) name = 'Empty note';
  return name.length > cap ? name.slice(0, cap - 1) + '…' : name;
}

/** Everything a search can match on a node, lower-cased. */
function brainNodeSearchText(n) {
  return brainNodeLines(n).join('\n').toLowerCase();
}

/** The Lucide icon for a node's kind in Globe mode and other compact views. */
function brainNodeIcon(n) {
  if (!n) return 'brain';
  if (n.time) return 'clock';
  if (n.wallet) return 'wallet';
  if (n.cash) return 'banknote';
  if (n.pack) return n.pack.tray ? 'inbox' : 'briefcase';
  if (n.todo) return 'list-todo';
  return 'brain';
}

/* ── Search ───────────────────────────────────────────────────
   The search box finds words in every kind of node (a bag's things, a step's
   label and amount, a clock's range), and the canvas list keeps the canvases
   whose name OR notes match -- directory canvases inside them included. */

/** The ids of the nodes whose words contain q (already lower-cased and trimmed). */
function brainSearchMatchIds(nodes, q) {
  const ids = new Set();
  if (!q) return ids;
  (nodes || []).forEach(n => { if (brainNodeSearchText(n).includes(q)) ids.add(n.id); });
  return ids;
}

/** Notes that match, in reading order (top to bottom, then left to right), for Enter to step through. */
function brainSearchOrder(nodes, ids) {
  return (nodes || []).filter(n => ids.has(n.id))
    .sort((a, b) => (Math.round(a.y / 40) - Math.round(b.y / 40)) || (a.x - b.x));
}

/** Does a stored canvas (a version) have q in its name or in any note on it or in its directories? */
function brainVersionMatches(v, q) {
  if (!q) return true;
  if (!v) return false;
  if (String(v.name || '').toLowerCase().includes(q)) return true;
  const has = list => (list || []).some(n => brainNodeSearchText(n).includes(q));
  if (has(v.nodes)) return true;
  return !!(v.dirs && typeof v.dirs === 'object' && Object.keys(v.dirs).some(k => v.dirs[k] && has(v.dirs[k].nodes)));
}

/** What kind of thing a node is, in words ("Bag", "Spend / Add", "Note"). */
function brainNodeKindName(n) {
  if (!n) return 'Note';
  if (n.time) return 'Time range';
  if (n.wallet) return 'Total money';
  if (n.cash) return n.cash.in ? 'Add' : 'Spend';
  if (n.pack) return n.pack.tray ? 'Tray' : 'Bag';
  if (n.todo) return 'Task';
  if (n.shape) return 'Drawing';
  return 'Note';
}
