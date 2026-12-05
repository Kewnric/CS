/* ============================================================
   GUIDED-TASKS-ENGINE.JS — does the student's code have this task's lines?
   ------------------------------------------------------------
   A program can carry an ordered list of tasks (variant.tasks). Each task
   names lines that must be in the student's code, in a given function and
   after the task before it, plus lines that must not be there and the wrong
   answers its author expects. This file decides all of that, and nothing
   else: no DOM, no state, so the attempt screen, the admin form and the pack
   build (tools/build-progressive.js) all ask the same question the same way.

   THE CODE IS READ AS C TOKENS, NOT TEXT. Comments go, spacing goes, and
   `->` is one token, so `for(trav=wl;` and `for ( trav = wl ;` are the same
   line, and a Step comment that happens to show the answer never counts as
   writing it.

   A PATTERN is a run of tokens, with four wildcards:
     {id}   any one identifier        {num}  any one number
     {str}  any one string literal    {expr} any balanced run of tokens, up to
                                             the next , or ; at its own depth
   Tests: node tools/test-tasks.js
   ============================================================ */

const GT_OPS = ['->', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '<<', '>>', '+=', '-=', '*=', '/=', '%='];

/* Kept by gtShape: words that are part of the shape of a line rather than
   the names the student has to choose. */
const GT_KEEP = new Set(['auto', 'break', 'case', 'char', 'const', 'continue', 'default', 'do', 'double', 'else',
  'enum', 'extern', 'float', 'for', 'goto', 'if', 'int', 'long', 'register', 'return', 'short', 'signed',
  'sizeof', 'static', 'struct', 'switch', 'typedef', 'union', 'unsigned', 'void', 'volatile', 'while', 'NULL',
  'malloc', 'calloc', 'realloc', 'free', 'printf', 'scanf', 'strcmp', 'strcpy', 'strlen', 'strcat', 'puts',
  'size_t', 'include', 'define']);

/**
 * C source -> tokens. Comments are dropped; a string or character literal
 * that is never closed ends at its line's end (C cannot span one over a
 * line), so half-typed code still reads the lines after it.
 * @returns {{v:string,k:'id'|'num'|'str'|'chr'|'op',line:number,col:number,pos:number}[]}
 */
function gtTokenize(src) {
  const s = String(src == null ? '' : src);
  const out = [];
  let i = 0, line = 1, lineStart = 0;
  const n = s.length;
  while (i < n) {
    const c = s[i];
    if (c === '\n') { line++; i++; lineStart = i; continue; }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') { i++; continue; }
    if (c === '/' && s[i + 1] === '/') {
      while (i < n && s[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && s[i + 1] === '*') {
      i += 2;
      while (i < n && !(s[i] === '*' && s[i + 1] === '/')) {
        if (s[i] === '\n') { line++; lineStart = i + 1; }
        i++;
      }
      i = Math.min(n, i + 2);
      continue;
    }
    const start = i, col = i - lineStart + 1;
    if (/[A-Za-z_]/.test(c)) {
      while (i < n && /[A-Za-z0-9_]/.test(s[i])) i++;
      out.push({ v: s.slice(start, i), k: 'id', line, col, pos: start });
      continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(s[i + 1] || ''))) {
      while (i < n && /[A-Za-z0-9_.]/.test(s[i])) i++;
      out.push({ v: s.slice(start, i), k: 'num', line, col, pos: start });
      continue;
    }
    if (c === '"' || c === '\'') {
      i++;
      while (i < n && s[i] !== c && s[i] !== '\n') { if (s[i] === '\\' && i + 1 < n && s[i + 1] !== '\n') i++; i++; }
      if (i < n && s[i] === c) i++;
      out.push({ v: s.slice(start, i), k: c === '"' ? 'str' : 'chr', line, col, pos: start });
      continue;
    }
    const two = s.substr(i, 2);
    if (GT_OPS.indexOf(two) !== -1) {
      out.push({ v: two, k: 'op', line, col, pos: start });
      i += 2;
      continue;
    }
    out.push({ v: c, k: 'op', line, col, pos: start });
    i++;
  }
  return out;
}

/** Pattern text -> elements: { v } for a literal token, { w } for a wildcard. */
function gtPattern(text) {
  const parts = String(text == null ? '' : text).split(/\{(id|num|str|expr)\}/);
  const out = [];
  parts.forEach((p, i) => {
    if (i % 2 === 1) out.push({ w: p });
    else gtTokenize(p).forEach(t => out.push({ v: t.v, k: t.k }));
  });
  return out;
}

/* Does pat[p..] match tokens from i (before limit)? The index just past the
   match, or -1. {expr} tries its shortest balanced length first and grows,
   so `strcmp({expr}, {expr})` splits at the comma. */
function _gtMatchFrom(toks, i, pat, p, limit) {
  if (p === pat.length) return i;
  const el = pat[p];
  if (el.w === 'expr') {
    let depth = 0;
    for (let k = i; k < limit; k++) {
      const v = toks[k].v;
      if (depth === 0 && (v === ';' || v === ',')) break;
      if (v === '(' || v === '[' || v === '{') depth++;
      else if (v === ')' || v === ']' || v === '}') { if (depth === 0) break; depth--; }
      if (depth === 0) {
        const r = _gtMatchFrom(toks, k + 1, pat, p + 1, limit);
        if (r !== -1) return r;
      }
    }
    return -1;
  }
  if (i >= limit) return -1;
  const t = toks[i];
  let ok;
  if (el.w === 'id') ok = t.k === 'id';
  else if (el.w === 'num') ok = t.k === 'num';
  else if (el.w === 'str') ok = t.k === 'str';
  else ok = t.v === el.v;
  return ok ? _gtMatchFrom(toks, i + 1, pat, p + 1, limit) : -1;
}

/** First match of pat starting in [from, to). */
function gtFind(toks, pat, from, to) {
  if (!pat || !pat.length) return null;
  const lo = Math.max(0, from | 0), hi = Math.min(toks.length, to == null ? toks.length : to);
  for (let s = lo; s < hi; s++) {
    const e = _gtMatchFrom(toks, s, pat, 0, hi);
    if (e !== -1) return { start: s, end: e };
  }
  return null;
}

/**
 * The body of function fnName: token indices strictly inside its braces.
 *
 * The end is where the function's own `}` is, and that is not always where
 * brace counting says: a student halfway through `if(temp != NULL){` has an
 * unclosed brace, which makes the function's last `}` close the if. So the
 * first `}` in the first column wins when there is one (every function in
 * this course closes there), unless the next declaration begins first; then
 * brace counting; else null.
 */
function gtFindScope(toks, fnName) {
  if (!fnName) return null;
  for (let i = 0; i + 1 < toks.length; i++) {
    if (toks[i].v !== fnName || toks[i].k !== 'id' || toks[i + 1].v !== '(') continue;
    let depth = 0, j = i + 1;
    for (; j < toks.length; j++) {
      if (toks[j].v === '(') depth++;
      else if (toks[j].v === ')') { depth--; if (depth === 0) break; }
    }
    if (j >= toks.length || !toks[j + 1] || toks[j + 1].v !== '{') continue;   // a prototype or a call
    const open = j + 1;
    for (let k = open + 1; k < toks.length; k++) {
      const t = toks[k];
      if (t.col !== 1) continue;
      if (t.v === '}') return { from: open + 1, to: k };
      if (t.k === 'id' || t.v === '#') break;      // the next declaration began first
    }
    let d = 0;
    for (let k = open; k < toks.length; k++) {
      if (toks[k].v === '{') d++;
      else if (toks[k].v === '}') { d--; if (d === 0) return { from: open + 1, to: k }; }
    }
    return null;
  }
  return null;
}

/* Edit-distance alignment of one line's tokens against a pattern. Wildcards
   count as matching any one token. Returns the distance and the alignment:
   [{ v, bad, kind: 'same'|'sub'|'extra'|'missing', want? }]. */
function _gtAlign(line, pat) {
  const a = line, b = pat, n = a.length, m = b.length;
  const eq = (x, y) => y.w ? true : x.v === y.v;
  const D = [];
  for (let i = 0; i <= n; i++) { D.push(new Array(m + 1).fill(0)); D[i][0] = i; }
  for (let j = 0; j <= m; j++) D[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (eq(a[i - 1], b[j - 1]) ? 0 : 1));
    }
  }
  const seq = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (eq(a[i - 1], b[j - 1]) ? 0 : 1)) {
      const same = eq(a[i - 1], b[j - 1]);
      seq.push(same ? { v: a[i - 1].v, bad: false, kind: 'same' }
                    : { v: a[i - 1].v, bad: true, kind: 'sub', want: b[j - 1].v || '{' + b[j - 1].w + '}' });
      i--; j--;
    } else if (i > 0 && D[i][j] === D[i - 1][j] + 1) {
      seq.push({ v: a[i - 1].v, bad: true, kind: 'extra' });
      i--;
    } else {
      seq.push({ v: b[j - 1].v || '{' + b[j - 1].w + '}', bad: true, kind: 'missing' });
      j--;
    }
  }
  return { dist: D[n][m], seq: seq.reverse() };
}

/* The line in [from, to) closest to the pattern, if it is close enough to be
   a near miss rather than a different line altogether. */
function _gtNearMiss(toks, pat, from, to) {
  const byLine = new Map();
  for (let k = from; k < to; k++) {
    const t = toks[k];
    if (!byLine.has(t.line)) byLine.set(t.line, []);
    byLine.get(t.line).push(t);
  }
  const limit = Math.max(2, Math.ceil(pat.length / 3));
  let best = null;
  byLine.forEach((lineToks, line) => {
    const r = _gtAlign(lineToks, pat);
    if (r.dist <= limit && (!best || r.dist < best.dist)) best = { line, dist: r.dist, toks: r.seq };
  });
  return best ? { line: best.line, toks: best.toks } : null;
}

function _gtLines(toks, start, end) {
  const a = toks[start], b = toks[Math.max(start, end - 1)];
  return [a ? a.line : 1, b ? b.line : (a ? a.line : 1)];
}

/**
 * Check one task against the student's files.
 * @param task  { checks:[{kind:'has'|'not'|'mistake', text, alts?, say?}], file, scope, order, same }
 * @param files [{ name, code }]
 * @param prev  the previous task's match { file, scope, start, end } or null
 */
function gtCheckTask(task, files, prev) {
  const t = task || {};
  const list = files || [];
  const file = list.find(f => f.name === t.file) || list[0] || { name: t.file || '', code: '' };
  const toks = gtTokenize(file.code);
  const scopeName = t.scope || '';
  const base = { pass: false, reason: 'missing', say: '', file: file.name, lines: [1, 1], match: null, near: null };

  let scope = { from: 0, to: toks.length };
  if (scopeName) {
    scope = gtFindScope(toks, scopeName);
    if (!scope) {
      const at = toks.find(x => x.v === scopeName);
      return Object.assign(base, { reason: 'noscope', lines: at ? [at.line, at.line] : [1, 1],
        say: 'I can\'t find where ' + scopeName + '() starts and ends. Check its braces.' });
    }
  }

  const checks = t.checks || [];
  // A wrong answer the author saw coming gets its own explanation, first.
  for (const c of checks) {
    if (c.kind !== 'mistake' && c.kind !== 'not') continue;
    const hit = gtFind(toks, gtPattern(c.text), scope.from, scope.to);
    if (hit) {
      return Object.assign(base, { reason: c.kind, say: c.say || ('This shouldn\'t be here: ' + c.text),
        lines: _gtLines(toks, hit.start, hit.end), match: hit });
    }
  }

  const ordered = !!(prev && t.order !== 'any' && prev.file === file.name && (prev.scope || '') === scopeName);
  const fromAt = ordered ? Math.max(scope.from, t.same ? prev.start : prev.end) : scope.from;
  let cursor = fromAt, first = null, last = null;
  for (const c of checks) {
    if (c.kind !== 'has') continue;
    const forms = [c.text].concat(c.alts || []).map(gtPattern);
    let hit = null;
    for (const p of forms) { hit = gtFind(toks, p, cursor, scope.to); if (hit) break; }
    if (!hit) {
      let anywhere = null;
      for (const p of forms) { anywhere = gtFind(toks, p, scope.from, scope.to); if (anywhere) break; }
      if (anywhere) {
        return Object.assign(base, { reason: 'order', lines: _gtLines(toks, anywhere.start, anywhere.end), match: anywhere,
          say: 'That line is there, but too early. It has to come after the step before it.' });
      }
      const near = _gtNearMiss(toks, forms[0], scope.from, scope.to);
      let where;
      if (near) where = [near.line, near.line];
      else if (ordered && toks[prev.end - 1]) { const l = toks[prev.end - 1].line + 1; where = [l, l]; }
      else if (toks[scope.from]) where = [toks[scope.from].line, toks[scope.from].line];
      else where = [1, 1];
      return Object.assign(base, { reason: 'missing', lines: where, near });
    }
    if (!first) first = hit;
    last = hit;
    cursor = hit.end;
  }
  if (!first) {
    // A task with only "must not" checks passes by not having them.
    const l = toks[scope.from] ? toks[scope.from].line : 1;
    return Object.assign(base, { pass: true, reason: 'ok', say: t.pass || '', lines: [l, l],
      match: { start: fromAt, end: fromAt } });
  }
  const match = { start: first.start, end: last.end };
  return Object.assign(base, { pass: true, reason: 'ok', say: t.pass || '', lines: _gtLines(toks, match.start, match.end), match });
}

/** Every task in order, stopping after the first that does not pass. */
function gtCheckAll(tasks, files) {
  const out = [];
  let prev = null;
  for (const t of tasks || []) {
    const r = gtCheckTask(t, files, prev);
    out.push(r);
    if (!r.pass) break;
    prev = { file: r.file, scope: t.scope || '', start: r.match.start, end: r.match.end };
  }
  return out;
}

/**
 * The line's shape with the names left blank: "Waitlist ____;". A word
 * stays when it is C itself (keywords, NULL, the library), a type name
 * (capitalised, or followed by the name it declares), or a wildcard.
 */
function gtShape(text) {
  const s = String(text == null ? '' : text);
  const toks = gtTokenize(s);
  let out = '', at = 0;
  toks.forEach((t, i) => {
    out += s.slice(at, t.pos);
    let v = t.v;
    if (t.k === 'id') {
      const next = toks[i + 1], next2 = toks[i + 2];
      const isType = /^[A-Z]/.test(v) || (next && next.k === 'id')
        || (next && next.v === '*' && next2 && next2.k === 'id' && (!toks[i - 1] || toks[i - 1].v === ';' || toks[i - 1].v === '{' || toks[i - 1].v === '('));
      const wild = s[t.pos - 1] === '{' && s[t.pos + v.length] === '}';
      if (!GT_KEEP.has(v) && !isType && !wild) v = '____';
    }
    out += v;
    at = t.pos + t.v.length;
  });
  return out + s.slice(at);
}
