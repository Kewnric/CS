/* ============================================================
   TUTOR-LESSON.JS — the tutor shows you, with memory
   ------------------------------------------------------------
   Every line the tutor says about a task has a Teach me choice. It opens a
   small menu:
     Show me what it does -- a lesson card over the code with two memory
       pictures, Before and After the task's line, drawn the way the stack
       window draws them (boxes, heap nodes, arrows; what changed glows), and
       the tutor saying what changed: "temp now points at a new block on the
       heap". It runs the program's reference solution quietly in the page
       with the stack window's C interpreter (js/cvm-*.js), so it works
       before you have typed anything; the input is the first test's.
     Watch me (js/tutor-ghost.js), What if I get it wrong? (below), Back.
   Show me is only offered when the interpreter can follow the program: C,
   and code it can read. A line inside a loop shows its last pass, the same
   as the stack window.
   Tests: node tools/test-tutor-lesson.js
   ============================================================ */

let _tlCache = { key: '', ba: undefined };
let _tlCard = null;

const _tlEsc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(String(s == null ? '' : s)) : String(s == null ? '' : s));
const _tlCode = (s) => '<code>' + _tlEsc(s) + '</code>';

/* ── The program the lesson runs ──────────────────────────── */

/** The reference solution's files, as the interpreter reads them: [{ name, code }]. */
function tlRefFiles() {
  const v = typeof state !== 'undefined' && state.activeVariant;
  return ((v && v.files) || []).map(f => {
    const name = String(f.name || 'main'), ext = String(f.ext || '');
    return { name: ext && !name.endsWith(ext) ? name + ext : name, code: String(f.code || '') };
  });
}

/** The input a run gets: the first sample's, else the first test's. */
function tlStdin() {
  const v = typeof state !== 'undefined' && state.activeVariant;
  if (!v) return '';
  const s = (v.samples || [])[0];
  if (s && typeof _sampleStdin === 'function') { try { return _sampleStdin(s) || ''; } catch (e) { /* fall through */ } }
  const t = (v.tests || [])[0];
  return t && typeof t.stdin === 'string' ? t.stdin : '';
}

function tlForget() { _tlCache = { key: '', ba: undefined }; }

/* ── Where a task's line is ───────────────────────────────── */

/**
 * The task's matched line in these files: { fileIndex, file, start, end,
 * lineStart, line, text, match } (offsets are characters), or null.
 */
function tlLineInfo(task, tasks, files) {
  if (typeof gtCheckAll !== 'function' || !task) return null;
  const list = tasks || [task];
  let i = list.indexOf(task);
  if (i < 0) i = list.findIndex(t => t && t.id === task.id);
  if (i < 0) return null;
  const res = gtCheckAll(list.slice(0, i + 1), files);
  const r = res[i];
  if (!r || !r.pass || !r.match) return null;
  const fi = files.findIndex(f => f.name === r.file);
  if (fi < 0) return null;
  const code = files[fi].code;
  const toks = gtTokenize(code);
  const a = toks[r.match.start], b = toks[r.match.end - 1];
  if (!a || !b) return null;
  const start = a.pos, end = b.pos + String(b.v).length;
  const lineStart = code.lastIndexOf('\n', start - 1) + 1;
  let lineEnd = code.indexOf('\n', end);
  if (lineEnd < 0) lineEnd = code.length;
  const firstEnd = code.indexOf('\n', start);
  return { fileIndex: fi, file: r.file, start, end, lineStart, line: a.line,
    text: code.slice(lineStart, firstEnd < 0 || firstEnd > lineEnd ? lineEnd : firstEnd).trim(),
    match: code.slice(start, end) };
}

/* ── Memory at a point in the program ─────────────────────── */

/**
 * Run the program up to the statement at offset (in files[fi]) and describe
 * memory there: { view, error, stdout, outLen, ran }, or null when the
 * interpreter cannot read or run it.
 */
function tlMemory(files, fi, offset, stdin) {
  if (typeof CVM === 'undefined' || !CVM.parseProgram || !CVM.runProgram || !CVM.describe) return null;
  let prog, r;
  try { prog = CVM.parseProgram(files); } catch (e) { return null; }
  const tg = CVM.targetAt(prog, fi, offset);
  try { r = CVM.runProgram(prog, { stdin: stdin || '', target: tg ? tg.target : null, maxSteps: 1000000, timeMs: 400 }); }
  catch (e) { return null; }
  let snap = r.snaps && r.snaps.length ? r.snaps[r.snaps.length - 1] : null;
  const ran = !!snap;
  if (!snap && r.error && r.errorSnap) snap = r.errorSnap;
  if (!snap) return { view: null, error: r.error ? r.error.message : null, stdout: r.stdout || '', outLen: 0, ran: false };
  let view;
  try { view = CVM.describe(snap, prog, {}); } catch (e) { return null; }
  return { view, error: r.error ? r.error.message : null, stdout: r.stdout || '', outLen: snap.outLen || 0, ran };
}

/**
 * Memory just before the task's line and just after it, and what changed:
 * { info, before, after, changes: [html] }, or null.
 */
function tlBeforeAfter(task, tasks, files, stdin) {
  const info = tlLineInfo(task, tasks, files);
  if (!info || !/\.(c|h)$/i.test(info.file)) return null;
  const before = tlMemory(files, info.fileIndex, info.lineStart, stdin);
  const ctl = tlControlWords(info.match);
  if (ctl) {
    // A line that decides (if, a loop's head, else) changes nothing by itself:
    // the picture is memory as the line reads it, and the words say what it decides.
    const here = tlMemory(files, info.fileIndex, info.end, stdin);
    if (!before || !before.view || !here || !(here.ran || here.view)) return null;
    return { info, before, after: before, control: true, changes: [ctl] };
  }
  const after = tlMemory(files, info.fileIndex, info.end, stdin);
  if (!before || !after || !before.view || !after.view || !after.ran) return null;
  const printed = after.outLen > before.outLen ? after.stdout.slice(before.outLen, after.outLen) : '';
  return { info, before, after, changes: tlChanges(before.view, after.view, { printed, match: info.match }) };
}

/* ── What changed, in words ───────────────────────────────── */

/** What a line that decides does, or '' for any other line. */
function tlControlWords(match) {
  const m = String(match || '').replace(/^\s*\}\s*/, '} ');
  if (/^\}?\s*else\s+if\b/.test(m)) return 'This line is checked only when the test above was false. If its condition is true, the lines inside run. It changes nothing in memory by itself.';
  if (/^\}?\s*else\b/.test(m)) return 'This line runs its lines when the test above was false. It changes nothing in memory by itself.';
  if (/^\}?\s*if\b/.test(m)) return 'This line checks a condition. If it is true, the lines inside run. It changes nothing in memory by itself.';
  if (/^\}?\s*while\b/.test(m)) return 'This line checks a condition before every pass of the loop. It changes nothing in memory by itself.';
  if (/^for\b/.test(m)) return 'This line sets up a loop: the first part runs once, the middle is checked before every pass, the last part runs after every pass.';
  if (/^do\b/.test(m)) return 'This line starts a loop that runs at least once.';
  if (/^switch\b/.test(m)) return 'This line picks the case that matches the value in brackets.';
  return '';
}

/* Every box in a picture with a name a learner would write: frames (top of
   the stack first), globals, then heap blocks named through the pointers
   that reach them (temp->data, head->next->data). */
function _tlNodes(view) {
  const out = [];
  const visit = (n, path, where) => {
    if (!n) return;
    out.push({ path, node: n, where });
    if (n.kind === 'struct') (n.children || []).forEach(c => visit(c, path + '.' + c.name, where));
    else if (n.kind === 'array') (n.cells || []).forEach(c => {
      const p = path + '[' + c.index + ']';
      if (c.node) visit(c.node, p, where);
      else out.push({ path: p, where, node: Object.assign({ name: p }, c.ptr || { kind: 'scalar' }, { value: c.value, changed: c.changed, unset: c.unset, addr: c.addr, size: c.size }) });
    });
  };
  view.frames.forEach(f => f.vars.forEach(v => visit(v, v.name, 'frame:' + f.fn)));
  view.globals.forEach(v => visit(v, v.name, 'global'));
  // Heap blocks get names from whatever points at them, nearest first.
  const named = new Map();
  for (let pass = 0; pass < 6; pass++) {
    let grew = false;
    out.forEach(x => {
      const n = x.node;
      if (n.kind !== 'ptr' || n.target == null) return;
      const b = view.heap.find(h => h.addr === n.target);
      if (b && !named.has(b.addr)) { named.set(b.addr, x.path); grew = true; }
    });
    view.heap.forEach(b => {
      if (!named.has(b.addr) || b._tlDone) return;
      b._tlDone = true;
      const owner = named.get(b.addr), n = b.node;
      if (n && n.kind === 'struct') (n.children || []).forEach(c => visit(c, owner + '->' + c.name, 'heap'));
      else if (n) visit(n, '*' + owner, 'heap');
      grew = true;
    });
    if (!grew) break;
  }
  view.heap.forEach(b => {
    if (!b._tlDone && b.node) visit(b.node, 'the block A' + b.addr, 'heap');
    delete b._tlDone;
  });
  // A box a stack pointer points at exactly reads as *trav, the way it was
  // written, rather than head->next->next->next.
  out.forEach(x => {
    if (x.where !== 'heap') return;
    const y = out.find(z => z.where !== 'heap' && z.node.kind === 'ptr' && z.node.target === x.node.addr && z.node.toSize === x.node.size);
    if (y && ('*' + y.path).length < x.path.length) x.path = '*' + y.path;
  });
  return out;
}

function _tlPtrWords(x, all, newBlocks) {
  const n = x.node, P = _tlCode(x.path);
  if (n.isNull) return P + ' is now NULL';
  if (n.unset) return null;
  if (n.literal) return P + ' now points at the text ' + _tlEsc(n.note || '');
  if (n.dangling === 'freed') return P + ' still holds the address of the freed block (a dangling pointer: never use it again)';
  const t = n.target;
  if (t == null) return P + ' is now ' + _tlEsc(n.value);
  const nb = newBlocks.find(b => t >= b.addr && t < b.addr + Math.max(1, b.size));
  if (nb) return P + ' now points at a new block on the heap (' + nb.size + ' bytes)';
  // The box it points at, when one has that address and that size (&n, &head, &(*trav)->next).
  const owner = all.find(y => y !== x && y.node.addr === t && n.toSize && y.node.size === n.toSize);
  if (owner) return P + ' now points at ' + _tlCode(owner.path);
  const twin = all.find(y => y !== x && y.node.kind === 'ptr' && y.node.target === t && y.where !== 'heap')
    || all.find(y => y !== x && y.node.kind === 'ptr' && y.node.target === t);
  if (twin) return P + ' now points at the same ' + (all.some(y => y.where === 'heap') ? 'node' : 'place') + ' as ' + _tlCode(twin.path);
  const any = all.find(y => y !== x && y.node.addr === t);
  if (any) return P + ' now points at ' + _tlCode(any.path);
  return P + ' now points at ' + _tlEsc(n.value);
}

/**
 * Sentences (HTML) for what one line did to memory. opts: { printed, match }.
 */
function tlChanges(before, after, opts) {
  const o = opts || {};
  const out = [];
  const add = (s) => { if (s && out.indexOf(s) === -1) out.push(s); };
  // free(): the block going back is the point of the line, and the pointer
  // that still holds its address is the trap. Both first.
  if (/\bfree\s*\(/.test(o.match || '')) {
    const kept = new Set((after.heap || []).map(b => b.addr));
    (before.heap || []).forEach(b => { if (!kept.has(b.addr)) add('The block at A' + b.addr + ' goes back (freed)'); });
    _tlNodes(after).forEach(x => {
      if (x.where !== 'heap' && x.node.kind === 'ptr' && x.node.dangling === 'freed') add(_tlCode(x.path) + ' still holds the address of the freed block (a dangling pointer: never use it again)');
    });
  }
  const all = _tlNodes(after);
  const beforeHeap = new Set((before.heap || []).map(b => b.addr));
  const newBlocks = (after.heap || []).filter(b => !beforeHeap.has(b.addr));
  const reached = new Set();

  // A variable that is new in its frame: declared on this line.
  const had = new Set();
  (before.frames || []).forEach(f => f.vars.forEach(v => had.add(f.fn + ':' + v.name)));

  // What a line changed is what differs, address by address: a task of
  // several lines changes more than its last statement wrote.
  const prevAt = new Map();
  _tlNodes(before).forEach(y => { const k = y.node.addr + ':' + y.node.size; if (!prevAt.has(k)) prevAt.set(k, y.node); });
  all.forEach(x => {
    const n = x.node;
    if (n.kind === 'struct' || n.kind === 'array' || n.addr == null) return;
    const p = prevAt.get(n.addr + ':' + n.size);
    const differs = p ? (String(p.value) !== String(n.value) || p.target !== n.target || !!p.unset !== !!n.unset)
      : (x.where === 'heap' && !n.unset);
    if (differs) n.changed = true;          // and it glows in the After picture
  });

  all.forEach(x => {
    const n = x.node;
    const isNew = x.where.indexOf('frame:') === 0 && x.path.indexOf('.') === -1 && x.path.indexOf('[') === -1
      && !had.has(x.where.slice(6) + ':' + x.path);
    if (isNew && n.unset) { add(_tlCode(x.path) + ' is made, with no value yet'); return; }
    if (!n.changed) return;
    // A struct or array that changed: say which of its parts did.
    if ((n.kind === 'struct' && (n.children || []).some(c => c.changed))
      || (n.kind === 'array' && (n.cells || []).some(c => c.changed))) return;
    if (n.kind === 'struct' || n.kind === 'array') { add(_tlCode(x.path) + ' is filled in'); return; }
    if (n.kind === 'ptr') {
      const w = _tlPtrWords(x, all, newBlocks);
      if (w) add(w);
      if (n.target != null) newBlocks.forEach(b => { if (n.target >= b.addr && n.target < b.addr + Math.max(1, b.size)) reached.add(b.addr); });
      return;
    }
    if (n.unset) return;
    add(_tlCode(x.path) + ' is now ' + _tlEsc(n.value));
  });

  newBlocks.forEach(b => {
    if (!reached.has(b.addr)) add('A new block of ' + b.size + ' bytes is made on the heap; nothing on this line points at it');
  });
  const afterHeap = new Set((after.heap || []).map(b => b.addr));
  (before.heap || []).forEach(b => { if (!afterHeap.has(b.addr)) add('The block at A' + b.addr + ' goes back (freed)'); });
  if (o.printed) add('It prints ' + _tlCode(String(o.printed).replace(/\n$/, '').split('\n').join(' / ')));
  if (!out.length) {
    add(/^\s*(if|while|for|else|switch|do)\b/.test(o.match || '')
      ? 'This line checks a condition; memory doesn\'t change'
      : 'Nothing in memory changes; this line only reads');
  }
  return out.slice(0, 5).map(s => (/[.!?]$/.test(s.replace(/<[^>]*>/g, '')) ? s : s + '.'));
}

/* ── The lesson for the task on screen ────────────────────── */

function _tlKey(task) {
  const c = typeof state !== 'undefined' && state.activeChallenge, v = typeof state !== 'undefined' && state.activeVariant;
  return (c ? c.id : '') + '|' + (v ? v.id : '') + '|' + (task ? task.id : '');
}

/** The reference's Before/After for a task, worked out once. */
function tlLessonFor(task) {
  const key = _tlKey(task);
  if (_tlCache.key === key && _tlCache.ba !== undefined) return _tlCache.ba;
  const tasks = (typeof _gtTasks === 'function' ? _gtTasks() : (state.activeVariant && state.activeVariant.tasks)) || [];
  // The first input that reaches the line: an else branch may need Test 2's.
  const v = state.activeVariant || {};
  const inputs = [tlStdin()].concat((v.tests || []).map(t => (t && typeof t.stdin === 'string' ? t.stdin : '')));
  const files = tlRefFiles();
  let ba = null;
  for (const s of inputs.filter((x, i, a) => a.indexOf(x) === i).slice(0, 6)) {
    try { ba = tlBeforeAfter(task, tasks, files, s); } catch (e) { ba = null; }
    if (ba) { ba.stdin = s; ba.firstInput = s === inputs[0]; break; }
  }
  _tlCache = { key, ba };
  return ba;
}

function _tlSay(o) {
  if (typeof _gtSay === 'function') _gtSay(o);
  else if (typeof tdSay === 'function') tdSay(o);
}

function _tlTaskHead(task) {
  const tasks = typeof _gtTasks === 'function' ? _gtTasks() : [];
  const i = tasks.findIndex(t => t.id === task.id);
  return '<b>Task ' + (i + 1) + ' · ' + _tlEsc(task.title) + '.</b> ';
}

function _tlBack(task) {
  return { label: 'Back', run: () => { if (typeof gtSayTask === 'function') gtSayTask(task.id); } };
}

/** The Teach me menu's choices for a task. */
function tlLessonChoices(task) {
  const out = [];
  if (tlLessonFor(task)) out.push({ label: 'Show me what it does', run: () => tlShowMe(task) });
  if (typeof tgWatch === 'function') out.push({ label: 'Watch me', run: () => tgWatch(task) });
  if (typeof tlWhatIfMenu === 'function' && (task.checks || []).some(c => c.kind === 'mistake')) {
    out.push({ label: 'What if I get it wrong?', run: () => tlWhatIfMenu(task) });
  }
  out.push(_tlBack(task));
  return out;
}

/** Teach me: how do you want to learn this one? */
function tlTeach(task) {
  if (!task) return;
  _tlSay({ mood: 'info', html: _tlTaskHead(task) + 'How do you want to learn it?', choices: tlLessonChoices(task) });
}
function tlTeachId(id) {
  const t = (typeof _gtTasks === 'function' ? _gtTasks() : []).find(x => x.id === id);
  if (t) tlTeach(t);
}

/* ── The lesson card ──────────────────────────────────────── */

function _tlPaneHtml(label, view, idp, cls) {
  return '<section class="tl-pane ' + cls + '"><div class="tl-pane-h">' + label + '</div>'
    + '<div class="tl-mem" data-idp="' + idp + '">' + (view && typeof skViewHtml === 'function' ? skViewHtml(view, idp)
      : '<div class="tl-blank">Nothing to draw.</div>') + '</div></section>';
}

/**
 * The card's HTML. o: { kicker, title, lines: [{ label, code, cls }],
 * before, after (views), hideAfter, notes: [html] }.
 */
function tlCardHtml(o) {
  return '<div class="tl-head"><span class="tl-kicker">' + _tlEsc(o.kicker || 'Lesson') + '</span>'
    + '<b class="tl-title">' + _tlEsc(o.title || '') + '</b>'
    + '<button type="button" class="tl-x" aria-label="Close the lesson" title="Close (Esc)">×</button></div>'
    + (o.lines || []).map(l => '<div class="tl-line ' + (l.cls || '') + '">' + (l.label ? '<span class="tl-line-l">' + _tlEsc(l.label) + '</span>' : '')
      + '<code>' + _tlEsc(l.code) + '</code></div>').join('')
    + (o.before && !o.after && !o.hideAfter ? '<div class="tl-panes is-one">' + _tlPaneHtml(o.beforeLabel || 'Memory here', o.before, 'tlb', 'tl-before') + '</div>'
      : o.before || o.after ? '<div class="tl-panes">'
      + _tlPaneHtml(o.beforeLabel || 'Before', o.before, 'tlb', 'tl-before')
      + (o.hideAfter ? '<section class="tl-pane tl-after is-hidden"><div class="tl-pane-h">After</div><div class="tl-mem tl-guess">?</div></section>'
        : _tlPaneHtml(o.afterLabel || 'After', o.after, 'tla', 'tl-after' + (o.afterCls ? ' ' + o.afterCls : '')))
      + '</div>' : '')
    + (o.notes && o.notes.length ? '<ul class="tl-notes">' + o.notes.map(n => '<li>' + n + '</li>').join('') + '</ul>' : '');
}

function tlClose() {
  if (!_tlCard) return;
  if (_tlCard.parentElement) _tlCard.remove();
  _tlCard = null;
}

/** Put the card up (replacing any other) and draw its arrows. */
function tlOpenCard(o) {
  tlClose();
  const ta = typeof document !== 'undefined' && document.getElementById('editor-textarea');
  if (!ta || !ta.parentElement) return null;
  const card = document.createElement('div');
  card.className = 'tl-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', o.kicker || 'Lesson');
  card.innerHTML = tlCardHtml(o);
  ta.parentElement.appendChild(card);
  _tlCard = card;
  card.addEventListener('click', (e) => { if (e.target && e.target.closest && e.target.closest('.tl-x')) tlClose(); });
  tlDrawArrows(card);
  return card;
}

function tlDrawArrows(card) {
  if (!card || typeof skDrawArrowsIn !== 'function' || !card.querySelectorAll) return;
  card.querySelectorAll('.tl-mem[data-idp]').forEach(mem => {
    const idp = mem.getAttribute('data-idp');
    const svg = mem.querySelector('svg.sk-arrows');
    if (svg) { try { skDrawArrowsIn(mem, svg, idp); } catch (e) { /* not laid out */ } }
  });
}

function _tlRect() { return _tlCard && _tlCard.getBoundingClientRect ? _tlCard.getBoundingClientRect() : null; }

/** Show me what it does: Before and After, and what changed. */
function tlShowMe(task) {
  const ba = tlLessonFor(task);
  if (!ba) {
    _tlSay({ mood: 'info', html: _tlTaskHead(task) + 'I can\'t run this one for you: the interpreter can\'t follow this program.', choices: [_tlBack(task)] });
    return;
  }
  if (typeof tlPredict === 'function' && typeof tdSettings === 'function' && tdSettings().predict !== false && tlPredict(task, ba)) return;
  tlReveal(task, ba, null);
}

/** The After picture and the tutor's words. guess: null, or { right: bool }. */
function tlReveal(task, ba, guess) {
  tlOpenCard({ kicker: 'Show me what it does', title: _tlPlainHead(task), lines: [{ code: ba.info.text }],
    before: ba.before.view, after: ba.control ? null : ba.after.view, beforeLabel: ba.control ? 'Memory here' : 'Before',
    notes: ba.changes.concat(ba.firstInput === false ? ['Run with the input ' + _tlCode(String(ba.stdin).trim().split(/\r?\n/).join(' / ')) + ', the one that reaches this line.'] : []) });
  const lead = guess ? (guess.right ? 'Right. ' : 'Not quite. ') : '';
  const more = [];
  if (typeof tgWatch === 'function') more.push({ label: 'Watch me write it', run: () => tgWatch(task) });
  more.push(_tlBack(task));
  _tlSay({ mood: guess && !guess.right ? 'info' : 'pass', html: _tlTaskHead(task) + lead + ba.changes.join(' '), choices: more, avoid: _tlRect() });
}

function _tlPlainHead(task) {
  const tasks = typeof _gtTasks === 'function' ? _gtTasks() : [];
  const i = tasks.findIndex(t => t.id === task.id);
  return 'Task ' + (i + 1) + ' · ' + String(task.title || '');
}

/* ── Predict first ─────────────────────────────────────────── */

const _tlPlainText = (h) => String(h || '').replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

function _tlSeed(s) {
  let h = 7;
  String(s || '').split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
  return h;
}

/* Names in the top frame, by kind ('ptr' or 'scalar'), as a learner writes them. */
function _tlNames(view, kind) {
  const f = view && view.frames && view.frames[0];
  return f ? f.vars.filter(v => (kind === 'ptr' ? v.kind === 'ptr' : v.kind === 'scalar' || v.kind === 'char')).map(v => v.name) : [];
}

function _tlValueOf(view, path) {
  const x = view ? _tlNodes(view).find(y => y.path === path) : null;
  return x ? String(x.node.value) : null;
}

/**
 * The question before the After picture: three answers, one true, the other
 * two made from this program's own names and the classic slips (a pointer
 * thought NULL, a format string thought printed as is, free thought to
 * clear the pointer). { choices: [text], right }, or null when two good
 * wrong answers cannot be made.
 */
function tlPredictChoices(changes, before, after, seed, lineText) {
  if (!changes || !changes.length) return null;
  const truths = changes.map(_tlPlainText);
  const truth = truths[0];
  const memoryChanged = truths.some(t => !/^(It prints|Nothing in memory|This line)/.test(t));
  const pool = [];
  const other = (kind, not) => _tlNames(after, kind).concat(_tlNames(before, kind)).filter(n => n && n !== not && n.indexOf(not + '.') !== 0);
  let m;
  if ((m = truth.match(/^(\S+) is now (.+)\.$/))) {
    const [, subj, val] = m;
    if (val === 'NULL') pool.push(subj + ' now points at a new block on the heap.');
    else {
      const old = _tlValueOf(before, subj);
      if (old && old !== val && old !== '?') pool.push(subj + ' is now ' + old + '.');
      const n = Number(val);
      if (val !== '' && !isNaN(n)) pool.push(subj + ' is now ' + (n + 1) + '.');
    }
    other(val === 'NULL' ? 'ptr' : 'scalar', subj).forEach(y => pool.push(y + ' is now ' + val + '.'));
  } else if ((m = truth.match(/^(\S+) now points at (.+)$/))) {
    pool.push(m[1] + ' is now NULL.');
    other('ptr', m[1]).forEach(y => { if (m[2].indexOf(y) === -1) pool.push(y + ' now points at ' + m[2]); });
  } else if ((m = truth.match(/^It prints (.+?)\.?$/))) {
    const lit = (String(lineText || '').match(/"((?:[^"\\]|\\.)*)"/) || [])[1];
    if (lit && lit.indexOf('%') !== -1) {
      const said = lit.replace(/\\n$/, '').replace(/\\n/g, ' / ');
      pool.push('It prints ' + said + (/[.!?]$/.test(said) ? '' : '.'));
    }
    const bumped = m[1].replace(/-?\d+/, (d) => String(Number(d) + 1));
    if (bumped !== m[1]) pool.push('It prints ' + bumped + '.');
    pool.push('It prints nothing; it only stores a value.');
  } else if ((m = truth.match(/^(\S+) is made, with no value yet\.$/))) {
    pool.push(m[1] + ' is made, and it starts at 0.');
    pool.push(m[1] + ' is made, and it starts as NULL.');
  } else if (/goes back \(freed\)/.test(truth)) {
    other('ptr', '').forEach(y => pool.push(y + ' is now NULL.'));
  }
  if (memoryChanged) pool.push('Nothing in memory changes; this line only reads.');
  other('ptr', '').forEach(y => pool.push(y + ' is now NULL.'));
  const decoys = [];
  pool.forEach(d => { if (truths.indexOf(d) === -1 && decoys.indexOf(d) === -1 && d !== truth) decoys.push(d); });
  if (decoys.length < 2) return null;
  const h = _tlSeed(seed);
  // The classic slip first, every time; the second wrong answer varies by task.
  const two = [decoys[0], decoys.slice(1)[(h >>> 3) % (decoys.length - 1)]];
  const right = h % 3;
  const choices = two.slice();
  choices.splice(right, 0, truth);
  return { choices, right };
}

/** Ask before showing. False when there is no question to ask (go straight to After). */
function tlPredict(task, ba) {
  if (ba.control) return false;
  const p = tlPredictChoices(ba.changes, ba.before.view, ba.after.view, task.id, ba.info.text);
  if (!p) return false;
  tlOpenCard({ kicker: 'Predict first', title: _tlPlainHead(task), lines: [{ code: ba.info.text }],
    before: ba.before.view, hideAfter: true });
  _tlSay({ mood: 'info', html: _tlTaskHead(task) + 'Before I run it: after this line, what changes?',
    choices: p.choices.map((c, i) => ({ label: c, run: () => tlReveal(task, ba, { right: i === p.right }) })), avoid: _tlRect() });
  return true;
}

/* ── What if I get it wrong? ───────────────────────────────── */

const _TL_PAIR = { '(': ')', '[': ']', '{': '}' };
// A slip takes the place of a whole piece of the line: one that starts after
// one of these tokens (or at the line's start)...
const _TL_FROM = new Set(['(', '[', '{', '}', ';', ',', '&&', '||', '=', '?', ':', 'return']);
// ...and ends before one of these (or at the line's end).
const _TL_TO = new Set([')', ']', '{', '}', ';', ',', '&&', '||', '=', '?', ':']);

/** The places of the brackets in toks that have no partner (or the wrong one). */
function _tlUnmatched(toks) {
  const open = [], bad = new Set();
  toks.forEach((t, i) => {
    if (_TL_PAIR[t.v]) open.push(i);
    else if (t.v === ')' || t.v === ']' || t.v === '}') {
      const j = open.length ? open[open.length - 1] : -1;
      if (j >= 0 && _TL_PAIR[toks[j].v] === t.v) open.pop(); else bad.add(i);
    }
  });
  open.forEach(i => bad.add(i));
  return bad;
}

/**
 * A mistake's own tokens, without what only anchors it to the code around:
 * a leading ';' or '&&' ('; head = temp;' is "head = temp;" as a whole
 * statement) and a bracket at either end without its partner ('(trav != NULL').
 * null when a bracket inside still has no partner.
 */
function _tlSlipToks(text) {
  const m = typeof gtTokenize === 'function' ? gtTokenize(String(text || '')) : [];
  const bad = _tlUnmatched(m);
  const lead = (t) => t.v === ';' || t.v === ',' || t.v === '&&' || t.v === '||';
  let a = 0, b = m.length;
  // An opening ( or [ anchors only the front and a closing one only the end
  // (a slip ending in 'printf(' goes on into code we cannot see); a brace is
  // the line's own shape, '} else {', and may go at either end.
  const front = (t) => t.v === '(' || t.v === '[' || t.v === '{' || t.v === '}';
  const back = (t) => t.v === ')' || t.v === ']' || t.v === '{' || t.v === '}';
  while (a < b && ((bad.has(a) && front(m[a])) || (!bad.has(a) && lead(m[a])))) a++;
  while (b > a && bad.has(b - 1) && back(m[b - 1])) b--;
  for (let k = a; k < b; k++) if (bad.has(k)) return null;
  return b > a ? m.slice(a, b) : null;
}

const _tlTokEnd = (t) => t.pos + String(t.v).length;

/** The slip as the learner would write it: the fragment without its anchors. */
function _tlSlipText(text) {
  const M = _tlSlipToks(text);
  return M ? String(text).slice(M[0].pos, _tlTokEnd(M[M.length - 1])) : String(text || '').trim();
}

/**
 * How alike two token lists are, 0..1: the tokens they share, counted once
 * order aside (a swapped condition is the same piece) and once in order (so
 * a slip's `trav = &(*trav)->next` is not taken for the line's `trav = head`).
 */
function _tlAlike(a, b) {
  const left = new Map();
  a.forEach(v => left.set(v, (left.get(v) || 0) + 1));
  let both = 0;
  b.forEach(v => { const n = left.get(v); if (n) { both++; left.set(v, n - 1); } });
  let prev = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const cur = [0];
    for (let j = 1; j <= b.length; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return (both + prev[b.length]) / Math.max(1, a.length + b.length);
}

const _TL_KEYWORDS = new Set(['for', 'if', 'while', 'else', 'do', 'switch', 'return']);
// Tokens that only ever come after a value: a slip starting with one is a tail.
const _TL_TAIL = new Set(['!=', '==', '<=', '>=', '<', '>', '=', '+=', '-=', '*=', '/=', '%=', '/', '%', '.', '->', '?', ':', '&&', '||', '<<', '>>']);

/** Token edit distance. */
function _tlEdits(a, b) {
  let prev = [0].concat(b.map((_, j) => j + 1));
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

/**
 * The right line with the slip written into it, or null when the slip fits
 * nowhere for sure. It takes the place of the whole piece of the line most
 * alike (the same tokens, order aside: a swapped condition is the same piece),
 * fewest token edits breaking a tie. Never a piece that would leave a bracket
 * without its partner; and null when two different pieces fit equally well.
 */
function tlWrongLine(rightText, mistakeText) {
  if (typeof gtTokenize !== 'function') return null;
  const right = String(rightText || ''), slip = String(mistakeText || '');
  const R = gtTokenize(right), M = _tlSlipToks(slip);
  if (!R.length || !M) return null;
  const rv = R.map(t => t.v), mv = M.map(t => t.v), same = rv.join(' ');
  const frag = slip.slice(M[0].pos, _tlTokEnd(M[M.length - 1]));
  // A slip that starts mid-expression ('!= 0 && ...') is a tail: no telling what it follows.
  if (_TL_TAIL.has(mv[0])) return null;
  // A slip with no for/if/while of its own never takes the place of one.
  const slipKw = mv.some(v => _TL_KEYWORDS.has(v));
  const semis = (vs) => vs.filter(v => v === ';').length;
  const slipSemis = semis(mv);
  // How deep in brackets each token of the line is (0: the statement itself).
  const depth = [];
  rv.reduce((d, v) => { depth.push(Math.max(0, d)); return d + (_TL_PAIR[v] ? 1 : (v === ')' || v === ']' || v === '}') ? -1 : 0); }, 0);
  let best = null;
  for (let i = 0; i < R.length; i++) {
    if (i > 0 && !_TL_FROM.has(rv[i - 1])) continue;
    for (let j = i + 1; j <= R.length; j++) {
      // A piece ends before a separator, or with a ';' of its own (a slip
      // ending in ';' takes the line's ';' with it).
      if (j < R.length && !_TL_TO.has(rv[j]) && rv[j - 1] !== ';') continue;
      if (_tlUnmatched(R.slice(i, j)).size) continue;
      const span = rv.slice(i, j);
      if (!slipKw && span.some(v => _TL_KEYWORDS.has(v))) continue;
      // Inside brackets a slip brings no more statements than the piece holds
      // (free(*trav); is never a condition); a whole statement is replaced
      // only by one that ends as a statement does.
      if (depth[i] > 0 ? slipSemis > semis(span) : ((span[span.length - 1] === ';') !== (mv[mv.length - 1] === ';'))) continue;
      // ...and a statement takes the place of whole statements, never of what follows an '='.
      if (depth[i] === 0 && slipSemis && i > 0 && !/^[;{}]$/.test(rv[i - 1])) continue;
      const alike = _tlAlike(span, mv);
      if (alike < 0.5) continue;
      if (rv.slice(0, i).concat(mv, rv.slice(j)).join(' ') === same) continue;   // no slip at all here
      const out = right.slice(0, R[i].pos) + frag + right.slice(_tlTokEnd(R[j - 1]));
      const edits = _tlEdits(span, mv);
      if (!best || alike > best.alike || (alike === best.alike && edits < best.edits)) best = { alike, edits, out, tie: false };
      else if (alike === best.alike && edits === best.edits && out !== best.out) best.tie = true;
    }
  }
  return best && !best.tie ? best.out : null;
}

/** Lines with their shared indent taken off, joined. */
function _tlDedent(ls) {
  const pads = ls.filter(l => l.trim()).map(l => l.match(/^[ \t]*/)[0].length);
  const pad = pads.length ? Math.min.apply(null, pads) : 0;
  return ls.map(l => l.slice(pad).replace(/\s+$/, '')).join('\n');
}

/** The lines where block b differs from block a, each side dedented: { right, wrong }. */
function _tlChangedLines(a, b) {
  const A = String(a).split('\n'), B = String(b).split('\n');
  let s = 0;
  while (s < A.length - 1 && s < B.length - 1 && A[s] === B[s]) s++;
  let ea = A.length - 1, eb = B.length - 1;
  while (ea > s && eb > s && A[ea] === B[eb]) { ea--; eb--; }
  return { right: _tlDedent(A.slice(s, ea + 1)), wrong: _tlDedent(B.slice(s, eb + 1)) };
}

function _tlSlips(task) { return ((task && task.checks) || []).filter(c => c && c.kind === 'mistake'); }

/** Read the files: { prog } or { error } in the reader's own words. */
function _tlBuild(files) {
  try { return { prog: CVM.parseProgram(files) }; } catch (e) { return { error: String((e && e.message) || e) }; }
}

/** Run to the end: { stdout, error }. */
function _tlRunAll(prog, stdin) {
  try {
    const r = CVM.runProgram(prog, { stdin: stdin || '', maxSteps: 1000000, timeMs: 400 });
    return { stdout: r.stdout || '', error: r.error ? r.error.message : null };
  } catch (e) { return { stdout: '', error: String((e && e.message) || e) }; }
}

/**
 * The reference run with the task's mistake i written into its line:
 * { right, wrong (null: it fits nowhere), frag, say, kind, message, stdin,
 *   rightAfter, wrongAfter, wrongStopped, rightChanges, wrongChanges,
 *   rightOut, wrongOut, same, control }. kind: 'build' (it doesn't read),
 * 'stop' (the interpreter stopped it), 'runs', or 'none' (not run).
 */
function tlWhatIfRun(task, i) {
  const m = _tlSlips(task)[i];
  if (!m) return null;
  const ba = tlLessonFor(task);
  const files = tlRefFiles();
  const tasks = (typeof _gtTasks === 'function' && _gtTasks()) || (state.activeVariant && state.activeVariant.tasks) || [task];
  const info = ba ? ba.info : tlLineInfo(task, tasks, files);
  const res = { say: String(m.say || ''), frag: _tlSlipText(m.text), right: info ? info.text : '', wrong: null, kind: 'none' };
  if (!info || typeof CVM === 'undefined' || !CVM.parseProgram) return res;
  const fi = info.fileIndex, code = files[fi].code;
  // The slip goes where it fits in the task's whole block of lines: a task of
  // three lines has slips about its third.
  const from = info.lineStart;
  let to = code.indexOf('\n', info.end);
  if (to < 0) to = code.length;
  const block = code.slice(from, to);
  const wblock = tlWrongLine(block, m.text);
  if (!wblock) return res;
  const shown = _tlChangedLines(block, wblock);
  res.right = shown.right; res.wrong = shown.wrong;
  const shift = wblock.length - block.length;
  // A program the interpreter cannot read even when right says nothing about the slip.
  const rb = _tlBuild(files);
  if (rb.error) { res.unreadable = true; return res; }
  const wfiles = files.map((f, k) => (k === fi ? { name: f.name, code: code.slice(0, from) + wblock + code.slice(to) } : f));
  const wb = _tlBuild(wfiles);
  if (wb.error) { res.kind = 'build'; res.message = wb.error; return res; }
  res.control = !!tlControlWords(info.match);

  // The first input that shows the slip (a stop, or other output); else the lesson's.
  const v = state.activeVariant || {};
  const inputs = [ba ? ba.stdin : tlStdin()].concat((v.tests || []).map(t => (t && typeof t.stdin === 'string' ? t.stdin : '')))
    .filter((x, k, a) => a.indexOf(x) === k).slice(0, 6);
  let pick = null;
  for (const s of inputs) {
    const w = _tlRunAll(wb.prog, s), r = _tlRunAll(rb.prog, s);
    const shows = !!w.error || w.stdout !== r.stdout;
    if (shows || !pick) pick = { s, w, r, same: !shows };
    if (shows) break;
  }
  res.stdin = pick.s;
  res.rightOut = pick.r.stdout; res.wrongOut = pick.w.stdout; res.same = pick.same;
  if (pick.w.error) { res.kind = 'stop'; res.message = pick.w.error; } else res.kind = 'runs';

  // Memory just after the line, the right way and the wrong way.
  if (!res.control) {
    const before = tlMemory(files, fi, info.lineStart, pick.s);
    const ra = tlMemory(files, fi, info.end, pick.s);
    const wa = tlMemory(wfiles, fi, info.end + shift, pick.s);
    const from0 = before ? before.outLen : 0;
    const printed = (x) => (x.outLen > from0 ? x.stdout.slice(from0, x.outLen) : '');
    if (ra && ra.ran && ra.view) {
      res.rightAfter = ra.view;
      if (before && before.view) res.rightChanges = tlChanges(before.view, ra.view, { printed: printed(ra), match: info.match });
    }
    if (wa && wa.view) {
      res.wrongAfter = wa.view;
      res.wrongStopped = !wa.ran;
      if (wa.ran && before && before.view) res.wrongChanges = tlChanges(before.view, wa.view, { printed: printed(wa), match: res.wrong });
    }
  }
  return res;
}

const _tlOut = (s) => {
  const t = String(s || '').replace(/\n$/, '').split('\n').join(' / ');
  return t ? _tlCode(t.length > 80 ? t.slice(0, 79) + '…' : t) : 'nothing';
};

/** What running the wrong version did, in one sentence (HTML). */
function _tlWhatIfResult(r) {
  if (r.kind === 'build') return 'It doesn\'t build: ' + _tlEsc(r.message);
  if (r.kind === 'stop') return 'Where it stopped: ' + _tlEsc(r.message);
  if (r.kind === 'runs' && !r.same) return 'It runs, but prints ' + _tlOut(r.wrongOut) + ' where the right line prints ' + _tlOut(r.rightOut) + '.';
  if (r.kind === 'runs') {
    const mem = r.wrongChanges && (!r.rightChanges || r.wrongChanges.join(' ') !== r.rightChanges.join(' '));
    return 'It runs and prints the same with every test\'s input here' + (mem ? ', but memory is not the same.' : ': the difference doesn\'t show with this input.');
  }
  if (!r.right) return 'I can\'t find this line in the solution to run it.';
  if (r.unreadable) return 'I can\'t run this program here (the interpreter can\'t read it), so here is the slip on its own.';
  return 'I can\'t fit the slip into the line to run it, so here it is on its own.';
}

/** What if I get it wrong: the right line, the wrong one, why, and what the wrong one does. */
function tlWhatIf(task, i) {
  const r = tlWhatIfRun(task, i);
  if (!r) return;
  const lines = (r.right ? [{ label: 'Right', code: r.right }] : []).concat([{ label: 'Wrong', code: r.wrong || r.frag, cls: 'is-wrong' }]);
  const result = _tlWhatIfResult(r);
  const notes = [];
  if (r.rightChanges) notes.push('The right line: ' + r.rightChanges.join(' '));
  if (r.wrongChanges) notes.push('The wrong line: ' + r.wrongChanges.join(' '));
  notes.push(result);
  if (r.stdin && String(r.stdin).trim()) notes.push('Run with the input ' + _tlCode(String(r.stdin).trim().split(/\r?\n/).join(' / ')) + '.');
  tlOpenCard({ kicker: 'What if I get it wrong?', title: _tlPlainHead(task), lines,
    before: r.rightAfter || null, after: r.wrongAfter || null, beforeLabel: 'After the right line',
    afterLabel: r.wrongStopped ? 'Where the wrong line stopped' : 'After the wrong line', afterCls: 'is-wrong', notes });
  const more = [];
  if (_tlSlips(task).length > 1) more.push({ label: 'Another slip', run: () => tlWhatIfMenu(task) });
  if (tlLessonFor(task)) more.push({ label: 'Show me the right one', run: () => tlShowMe(task) });
  more.push(_tlBack(task));
  _tlSay({ mood: 'info', html: _tlTaskHead(task) + (r.say ? _tlEsc(r.say) + ' ' : '') + result, choices: more, avoid: _tlRect() });
}

/** Which slip? One goes straight to it. */
function tlWhatIfMenu(task) {
  const slips = _tlSlips(task);
  if (!slips.length) return;
  if (slips.length === 1) { tlWhatIf(task, 0); return; }
  const label = (m) => { const s = _tlSlipText(m.text); return s.length > 48 ? s.slice(0, 47) + '…' : s; };
  _tlSay({ mood: 'info', html: _tlTaskHead(task) + 'Which slip do you want to see?',
    choices: slips.map((m, k) => ({ label: label(m), run: () => tlWhatIf(task, k) })).concat([_tlBack(task)]) });
}

/* ── Replay ────────────────────────────────────────────────── */

/**
 * Replay, from LEVEL CLEARED: the learner's own finished code, a task at a
 * time (k from 0): its lines, memory before and after them, and its pass line.
 * Code the interpreter cannot follow shows the lines alone.
 */
function tlReplay(k) {
  const tasks = typeof _gtTasks === 'function' ? _gtTasks() : [];
  if (!tasks.length) return;
  const i = Math.max(0, Math.min(tasks.length - 1, Number(k) || 0));
  const task = tasks[i];
  const files = typeof gtFiles === 'function' ? gtFiles() : [];
  const v = state.activeVariant || {};
  const inputs = [tlStdin()].concat((v.tests || []).map(t => (t && typeof t.stdin === 'string' ? t.stdin : '')))
    .filter((x, j, a) => a.indexOf(x) === j).slice(0, 6);
  let ba = null;
  for (const s of inputs) {
    try { ba = tlBeforeAfter(task, tasks, files, s); } catch (e) { ba = null; }
    if (ba) break;
  }
  let info = ba ? ba.info : null;
  if (!info) { try { info = tlLineInfo(task, tasks, files); } catch (e) { info = null; } }
  // All of the task's lines, as the learner wrote them.
  let text = '';
  if (info) {
    const code = files[info.fileIndex].code;
    let to = code.indexOf('\n', info.end);
    if (to < 0) to = code.length;
    text = _tlDedent(code.slice(info.lineStart, to).split('\n'));
  }
  tlOpenCard({ kicker: 'Replay · ' + (i + 1) + ' of ' + tasks.length, title: _tlPlainHead(task),
    lines: text ? [{ code: text }] : [],
    before: ba ? ba.before.view : null, after: ba && !ba.control ? ba.after.view : null,
    beforeLabel: ba && ba.control ? 'Memory here' : 'Before', notes: ba ? ba.changes : [] });
  const pass = (typeof _gtHtml === 'function' ? _gtHtml(task.pass) : _tlEsc(task.pass || '')) || 'Done.';
  const choices = [];
  if (i > 0) choices.push({ label: 'Back', run: () => tlReplay(i - 1) });
  if (i < tasks.length - 1) choices.push({ label: 'Next', run: () => tlReplay(i + 1) });
  choices.push({ label: 'Done', run: () => { tlClose(); if (typeof tdClose === 'function') tdClose(); } });
  _tlSay({ mood: i === tasks.length - 1 ? 'clear' : 'pass', html: _tlTaskHead(task) + pass, choices, avoid: _tlRect() });
}

// Esc puts the card away, like the tutor's box.
if (typeof document !== 'undefined' && document && typeof document.addEventListener === 'function') {
  document.addEventListener('keydown', (e) => { if (e && e.key === 'Escape' && _tlCard) tlClose(); });
}
