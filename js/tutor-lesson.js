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
  return out;
}

function _tlPtrWords(x, all, newBlocks) {
  const n = x.node, P = _tlCode(x.path);
  if (n.isNull) return P + ' is now NULL';
  if (n.unset) return null;
  if (n.literal) return P + ' now points at the text ' + _tlEsc(n.note || '');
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
  const all = _tlNodes(after);
  const beforeHeap = new Set((before.heap || []).map(b => b.addr));
  const newBlocks = (after.heap || []).filter(b => !beforeHeap.has(b.addr));
  const reached = new Set();

  // A variable that is new in its frame: declared on this line.
  const had = new Set();
  (before.frames || []).forEach(f => f.vars.forEach(v => had.add(f.fn + ':' + v.name)));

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
        : _tlPaneHtml(o.afterLabel || 'After', o.after, 'tla', 'tl-after'))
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

// Esc puts the card away, like the tutor's box.
if (typeof document !== 'undefined' && document && typeof document.addEventListener === 'function') {
  document.addEventListener('keydown', (e) => { if (e && e.key === 'Escape' && _tlCard) tlClose(); });
}
