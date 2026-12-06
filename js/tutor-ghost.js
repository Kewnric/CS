/* ============================================================
   TUTOR-GHOST.JS — Watch me: the tutor writes the line for you to see
   ------------------------------------------------------------
   Teach me -> Watch me types the task's right line as a ghost over the code,
   on the row where it belongs, one piece at a time. Each piece that means
   something gets a note under it -- "malloc asks for a block of memory on
   the heap", "-> follows the pointer to its struct and picks a member" --
   and with the voice on, the note is read aloud. Then: "Your turn."
   The ghost is a picture over the editor, never text in your file. Typing,
   a click in the code, or Esc puts it away.
   The line comes from the reference solution (js/tutor-lesson.js); without
   one, from the task's own check.
   Tests: node tools/test-tutor-ghost.js
   ============================================================ */

let _tg = null;               // { el, timer, pieces, i, task, typed }

const TG_FAST_MS = 110;       // a bracket or a comma
const TG_NOTE_MS = 700;       // a piece with a note
const TG_VOICE_MS = 1600;     // a piece with a note, read aloud

const TG_TYPES = ['int', 'char', 'float', 'double', 'void', 'long', 'short', 'unsigned', 'signed', 'const', 'struct', 'FILE', 'bool', 'size_t'];
const TG_NOTES = {
  'malloc': 'asks for a block of memory on the heap and gives back its address',
  'calloc': 'asks for a block on the heap, filled with zeros',
  'realloc': 'makes a heap block bigger or smaller (it may move)',
  'free': 'gives a heap block back; the pointer still holds the old address',
  'sizeof': 'how many bytes a type takes',
  'printf': 'prints text; each % code is filled by the next value',
  'scanf': 'reads input and stores it at the addresses it is given',
  'strcpy': 'copies a string into a char array',
  'strcmp': 'compares two strings: 0 means they are the same',
  'strlen': 'counts the characters before the \\0',
  'NULL': 'the address that points nowhere',
  'return': 'leaves the function, handing back the value after it',
  'if': 'runs the block only when the condition is true',
  'else': 'runs when the condition above was false',
  'while': 'repeats the block while the condition stays true',
  'for': 'a loop: start; keep going while; after each pass',
  'do': 'a loop that runs at least once',
  'break': 'leaves the loop right away',
  'continue': 'skips to the next pass of the loop',
  'switch': 'picks a case by the value in brackets',
  'case': 'one choice of the switch',
  'typedef': 'gives a type a new name',
  'struct': 'a record: several named boxes kept together',
  'int': 'a whole number',
  'char': 'one character (a small number)',
  'float': 'a number with a decimal point',
  'double': 'a more precise decimal number',
  'void': 'nothing: no value',
  '->': 'follows the pointer to its struct and picks a member',
  '.': 'picks a member of a struct you hold directly',
  '=': 'stores the right side in the left side',
  '==': 'asks: are they equal?',
  '!=': 'asks: are they different?',
  '<': 'asks: is the left smaller?',
  '>': 'asks: is the left bigger?',
  '<=': 'asks: smaller or equal?',
  '>=': 'asks: bigger or equal?',
  '&&': 'and: both sides must be true',
  '||': 'or: one side is enough',
  '!': 'not: flips true and false',
  '++': 'adds one',
  '--': 'takes one away',
  '+=': 'adds the right side to the left',
  '-=': 'takes the right side away from the left',
  '+': 'adds',
  '-': 'subtracts',
  '/': 'divides (whole numbers drop the fraction)',
  '%': 'the remainder after dividing',
  ';': 'ends the statement',
  '{': 'opens a block of statements',
  '}': 'closes the block',
  '[': 'picks a cell of the array by its index',
  '?': 'picks one of two values by a condition'
};

const _tgEsc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(String(s == null ? '' : s)) : String(s == null ? '' : s));

function _tgNote(t, prev, prev2, next) {
  if (Object.prototype.hasOwnProperty.call(TG_NOTES, t)) return TG_NOTES[t];
  if (t[0] === '"') {
    if (t.indexOf('%') !== -1) return 'text to print: each % code is filled by the next value' + (t.indexOf('\\n') !== -1 ? ', and \\n starts a new line' : '');
    return 'text, exactly as written' + (t.indexOf('\\n') !== -1 ? ' (\\n starts a new line)' : '');
  }
  if (t[0] === '\'') return 'one character';
  if (/^\d/.test(t)) return 'a number';
  if (t === '*') {
    const isType = (x) => x && (TG_TYPES.indexOf(x) !== -1 || /^[A-Za-z_]\w*$/.test(x));
    const declStart = !prev2 || [';', '{', '}', '(', ',', 'struct', 'const'].indexOf(prev2) !== -1;
    if (prev && (TG_TYPES.indexOf(prev) !== -1 || (isType(prev) && declStart && (next === ')' || /^[A-Za-z_*]/.test(next || ''))))) return 'makes the name after it a pointer variable';
    if (!prev || ['(', '=', ',', 'return', '!', '&&', '||', '+', '-', '==', '!=', '{', ';', '*'].indexOf(prev) !== -1) return 'follows the pointer to the box it points at';
    return 'multiplies';
  }
  if (t === '&') {
    if (!prev || ['(', '=', ',', 'return'].indexOf(prev) !== -1) return 'takes the address of the box after it';
    return 'bitwise and';
  }
  if (/^[A-Za-z_]\w*$/.test(t)) return 'a name from your code';
  return '';
}

/** The line as pieces to type: { pre (the spaces before it), t, note }. */
function tgPieces(text) {
  const s = String(text || '');
  const re = /(\s*)("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|[A-Za-z_]\w*|\d+(?:\.\d+)?|->|\+\+|--|==|!=|<=|>=|&&|\|\||[+\-*/%]=|\S)/y;
  const toks = [];
  let m;
  re.lastIndex = 0;
  while (re.lastIndex < s.length && (m = re.exec(s))) toks.push({ pre: m[1], t: m[2] });
  return toks.map((x, i) => ({ pre: x.pre, t: x.t,
    note: _tgNote(x.t, toks[i - 1] && toks[i - 1].t, toks[i - 2] && toks[i - 2].t, toks[i + 1] && toks[i + 1].t) }));
}

function tgStop() {
  if (!_tg) return;
  if (_tg.timer) clearTimeout(_tg.timer);
  if (_tg.el && _tg.el.parentElement) _tg.el.remove();
  _tg = null;
}

/** The rows (1-based) that hold nothing but comment: no code on them, only comment text. */
function _tgCommentRows(code) {
  const s = String(code || '');
  const only = new Set();
  let line = 1, inBlock = false, hasCode = false, hasCmt = false;
  const endRow = () => { if (hasCmt && !hasCode) only.add(line); line++; hasCode = false; hasCmt = false; };
  for (let i = 0; i < s.length; i++) {
    const c = s[i], n = s[i + 1];
    if (c === '\n') { endRow(); continue; }
    if (inBlock) { hasCmt = true; if (c === '*' && n === '/') { inBlock = false; i++; } continue; }
    if (c === '/' && n === '*') { inBlock = true; hasCmt = true; i++; continue; }
    if (c === '/' && n === '/') { hasCmt = true; while (i + 1 < s.length && s[i + 1] !== '\n') i++; continue; }
    if (c === '"' || c === '\'') {
      hasCode = true;
      for (i++; i < s.length && s[i] !== c && s[i] !== '\n'; i++) if (s[i] === '\\') i++;
      continue;
    }
    if (!/\s/.test(c)) hasCode = true;
  }
  endRow();
  return only;
}

/* Where the line belongs in your file: the row the engine points at. A line
   still missing is pointed at the row after the step before it, and that is
   often this step's own comment: the ghost goes below the comment, on the
   first row that is not only comment, where the line is written. */
function _tgRow(task) {
  if (typeof gtCheckTask !== 'function') return null;
  const prev = typeof _gtPrevFor === 'function' ? _gtPrevFor(task.id) : null;
  const files = typeof gtFiles === 'function' ? gtFiles() : [];
  const r = gtCheckTask(task, files, prev);
  if (!r || !r.lines) return null;
  if (typeof _gtFocusFile === 'function') _gtFocusFile(r.file);
  let line = r.lines[0];
  if (r.reason === 'missing' && !r.near) {
    const file = files.find(f => f.name === r.file);
    const code = file ? String(file.code || '') : '';
    const cmt = _tgCommentRows(code), last = code.split('\n').length;
    while (cmt.has(line) && line < last) line++;
  }
  const v = typeof _gtViewLine === 'function' ? _gtViewLine(line) : line;
  return v > 0 ? { view: v, line } : null;
}

/** The editor's own background, from the nearest box around the code that has one. */
function _tgEditorBg(pre) {
  let el = pre;
  for (let k = 0; el && k < 5; k++, el = el.parentElement) {
    const bg = typeof getComputedStyle === 'function' ? getComputedStyle(el).backgroundColor : '';
    if (bg && bg !== 'transparent' && !/^rgba\([^)]*,\s*0\)$/.test(bg)) return bg;
  }
  return '';
}

function _tgText(task) {
  const tasks = typeof _gtTasks === 'function' ? _gtTasks() : [task];
  const info = typeof tlLineInfo === 'function' && typeof tlRefFiles === 'function' ? tlLineInfo(task, tasks, tlRefFiles()) : null;
  if (info && info.match) return info.match.split('\n').map(l => l.trim()).join('\n');
  const c = (task.checks || []).find(x => x.kind === 'has');
  return c ? c.text : '';
}

function _tgPaint() {
  if (!_tg) return;
  const done = _tg.pieces.slice(0, _tg.i), cur = _tg.pieces[_tg.i];
  const typed = done.map(p => p.pre + p.t).join('');
  const curHtml = cur ? _tgEsc(cur.pre) + '<b class="tg-cur">' + _tgEsc(cur.t) + '</b>' : '';
  _tg.el.innerHTML = '<div class="tg-code">' + _tgEsc(typed) + curHtml + '<span class="tg-caret"></span></div>'
    + (cur && cur.note ? '<div class="tg-note"><code>' + _tgEsc(cur.t) + '</code> ' + _tgEsc(cur.note) + '</div>' : '');
}

/** Watch me: type the task's line as a ghost, a piece at a time. */
function tgWatch(task) {
  tgStop();
  if (!task) return;
  const text = _tgText(task);
  if (!text) return;
  const pre = document.getElementById('editor-pre');
  const ta = document.getElementById('editor-textarea');
  const row = _tgRow(task);
  if (typeof tlClose === 'function') tlClose();
  if (typeof tdClose === 'function') tdClose();

  const el = document.createElement('div');
  el.className = 'tg-ghost';
  el.setAttribute('aria-hidden', 'true');
  if (pre && row) {
    const cs = typeof getComputedStyle === 'function' ? getComputedStyle(pre) : { lineHeight: '21px', paddingTop: '0' };
    const lh = parseFloat(cs.lineHeight) || 21, padTop = parseFloat(cs.paddingTop) || 0;
    const top = padTop + (row.view - 1) * lh;
    el.style.top = top + 'px';
    if (cs.paddingLeft) el.style.paddingLeft = cs.paddingLeft;
    // Solid, in the editor's own colour: a ghost over code that is already there must not mix with it.
    const bg = _tgEditorBg(pre);
    if (bg && el.style.setProperty) el.style.setProperty('--tg-bg', bg);
    if (ta && (top < ta.scrollTop || top + lh * 3 > ta.scrollTop + (ta.clientHeight || 300))) {
      ta.scrollTop = Math.max(0, top - (ta.clientHeight || 300) / 3);
      try { ta.dispatchEvent(new Event('scroll')); } catch (e) { /* stub */ }
    }
  } else el.classList.add('is-floating');
  (pre || document.body).appendChild(el);

  const speak = typeof tdSettings === 'function' && tdSettings().voice && typeof tvSpeak === 'function';
  // Indented like the code around the row it belongs on.
  let indent = '';
  if (ta && row) {
    const rows = String(ta.value || '').split('\n');
    for (let k = row.view - 1; k >= 0; k--) {
      const r = rows[k] || '';
      if (r.trim() || k === row.view - 1) { indent = (r.match(/^[ \t]*/) || [''])[0]; if (indent || r.trim()) break; }
    }
  }
  const pieces = tgPieces(text.split('\n').map((l, k) => (k ? indent : '') + l).join('\n'));
  if (pieces[0]) pieces[0].pre = indent;
  _tg = { el, timer: null, pieces, i: 0, task, row };
  const tick = () => {
    if (!_tg || _tg.el !== el) return;
    const cur = _tg.pieces[_tg.i];
    if (!cur) { _tgEnd(); return; }
    _tgPaint();
    if (cur.note && speak) tvSpeak(cur.t + ', ' + cur.note);
    _tg.i++;
    _tg.timer = setTimeout(tick, cur.note ? (speak ? TG_VOICE_MS : TG_NOTE_MS) : TG_FAST_MS);
  };
  tick();
}

function _tgEnd() {
  if (!_tg) return;
  const task = _tg.task, row = _tg.row;
  _tg.timer = null;
  _tgPaint();
  _tg.el.classList.add('is-done');
  const tasks = typeof _gtTasks === 'function' ? _gtTasks() : [];
  const i = tasks.findIndex(t => t.id === task.id);
  const choices = [{ label: 'Watch again', run: () => tgWatch(task) }];
  if (typeof tlLessonFor === 'function' && tlLessonFor(task)) choices.push({ label: 'Show me what it does', run: () => { tgStop(); tlShowMe(task); } });
  choices.push({ label: 'Back', run: () => { tgStop(); if (typeof gtSayTask === 'function') gtSayTask(task.id); } });
  const say = { mood: 'info', html: '<b>Task ' + (i + 1) + ' · ' + _tgEsc(task.title) + '.</b> That\'s the line. Your turn'
    + (row ? ': write it on line ' + row.line + '.' : '.') + ' (Start typing and the ghost goes away.)', choices };
  if (typeof _gtSay === 'function') _gtSay(say); else if (typeof tdSay === 'function') tdSay(say);
}

// Typing, a click in the code, or Esc puts the ghost away.
if (typeof document !== 'undefined' && document && typeof document.addEventListener === 'function') {
  document.addEventListener('input', (e) => { if (_tg && e && e.target && e.target.id === 'editor-textarea') tgStop(); }, true);
  document.addEventListener('keydown', (e) => { if (_tg && e && e.key === 'Escape') tgStop(); });
  document.addEventListener('mousedown', (e) => { if (_tg && e && e.target && e.target.id === 'editor-textarea') tgStop(); });
}
