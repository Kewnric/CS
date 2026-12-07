/* ============================================================
   CODE-PEEK.JS — hold Ctrl+Space to see your code against the target
   ------------------------------------------------------------
   The only way to see the reference solution used to be finishing the attempt
   and opening the review page. Holding Ctrl+Space (or clicking the eye in the
   editor toolbar, which toggles it) now draws your code over the editor
   merged with the target, and letting go (or clicking the eye again) puts the
   editor back. While it is up, Ctrl+A selects the target and Ctrl+C copies it:

     - a line that matches is drawn exactly as you wrote it, so a correct
       program looks unchanged;
     - a line the target has and you do not opens up space and appears faint,
       where it belongs;
     - inside a line, what is missing appears faint in place, and what is
       different gets a red wavy underline;
     - a line of yours the target has no counterpart for is underlined whole.

   Lines are compared as C tokens, not characters: spacing and comments do
   not count as differences, so `x=5;` matches `x = 5;` and a starter's
   `// TODO` is never marked wrong. A string or a name you are still writing
   (`"%d is the last"` short of its \n, `nex` for `next`) is the target's
   token compared by character, the missing part faint inside it. It is off
   in Recall mode, which exists to hide exactly this.

   Read-only and display-only: nothing here touches the editor, the draft or
   the boss bar.
   ============================================================ */

let _peekEl = null;

/* ── Tokens ────────────────────────────────────────────────── */

/* A number keeps the sign of its exponent (`1.5e-3` is one token); a hex
   literal has no exponent, so `0x1e-3` stays `0x1e`, `-`, `3`. */
const PEEK_TOKEN = /\s+|"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|[A-Za-z_]\w*|0[xX][\da-fA-F]+\w*|\.?\d(?:[eE][+-]|[\w.])*|->|\+\+|--|<<=|>>=|<<|>>|&&|\|\||[-+*\/%&|^!=<>]=|./y;

/**
 * Every line as tokens: k is 'w' (white space), 'c' (comment) or 'x' (code).
 * Block comments are followed across lines, so the inside of one is never
 * compared as code.
 */
function peekTokenize(src, ext) {
  /* A .asm or .bat file says comment its own way (diff.js codeCommentStyle):
     `;` to the end of the line, or a whole `REM` / `::` line. The code before
     it is tokenized as usual and the comment is one 'c' token, so it is drawn
     and never compared, as a C comment is. */
  const style = (ext && typeof codeCommentStyle === 'function') ? codeCommentStyle(ext) : 'c';
  let inBlock = false;
  return String(src).split('\n').map(line => {
    const toks = [];
    let i = 0;
    if (style === 'bat' && batLineIsComment(line)) {
      const lead = /^\s*/.exec(line)[0];
      if (lead) toks.push({ t: lead, k: 'w', c: 0 });
      if (lead.length < line.length) toks.push({ t: line.slice(lead.length), k: 'c', c: lead.length });
      return toks;
    }
    if (style !== 'c') {
      const at = style === 'asm' ? asmCommentAt(line) : -1;
      const code = at < 0 ? line : line.slice(0, at);
      while (i < code.length) {
        PEEK_TOKEN.lastIndex = i;
        const m = PEEK_TOKEN.exec(code);
        const t = m ? m[0] : code[i];
        toks.push({ t, k: /^\s+$/.test(t) ? 'w' : 'x', c: i });
        i += t.length;
      }
      if (at >= 0) toks.push({ t: line.slice(at), k: 'c', c: at });
      return toks;
    }
    while (i < line.length) {
      if (inBlock) {
        const end = line.indexOf('*/', i);
        const stop = end < 0 ? line.length : end + 2;
        toks.push({ t: line.slice(i, stop), k: 'c', c: i });
        if (end >= 0) inBlock = false;
        i = stop;
        continue;
      }
      if (line.startsWith('//', i)) { toks.push({ t: line.slice(i), k: 'c', c: i }); break; }
      if (line.startsWith('/*', i)) {
        const end = line.indexOf('*/', i + 2);
        const stop = end < 0 ? line.length : end + 2;
        toks.push({ t: line.slice(i, stop), k: 'c', c: i });
        if (end < 0) inBlock = true;
        i = stop;
        continue;
      }
      PEEK_TOKEN.lastIndex = i;
      const m = PEEK_TOKEN.exec(line);
      const t = m ? m[0] : line[i];
      toks.push({ t, k: /^\s+$/.test(t) ? 'w' : 'x', c: i });
      i += t.length;
    }
    return toks;
  });
}

/**
 * What a line means, for comparing: its code tokens, nothing else. A line
 * with no code is '' when it is blank and '\u0002' when it holds a comment,
 * so any comment line stands for any other (their words never count) but a
 * blank line of yours never stands in for a comment of the target's.
 */
function peekKey(toks) {
  const code = toks.filter(t => t.k === 'x');
  if (code.length) return code.map(t => t.t).join('\u0001');
  // A brace moved up to the line above (peekFoldBraces): only ever the same
  // as another such brace, never a blank line.
  if (toks.some(t => t.k === 'b')) return '\u0003';
  return toks.some(t => t.k === 'c') ? '\u0002' : '';
}

const peekHasCode = toks => toks.some(t => t.k === 'x');

/** A comment as compared with the starter's: no markers, no spacing, any case. */
const peekCommentText = s => String(s).trim()
  .replace(/^\/\/+|^\/\*+|\*+\/$/g, '').replace(/^;+|^@?\s*rem\b|^::/i, '').replace(/^\s*\*+(?!\/)/, '')
  .replace(/\s+/g, ' ').trim().toLowerCase();

/**
 * Setting "Target's own comments" off: every comment of the target's that the
 * starter code does not have becomes k 'h' (hidden). A line left with only
 * hidden comments is blank to the merge, so it opens no row; a hidden comment
 * after code is not drawn. The starter's own comments -- `// --- Your
 * Implementation ---`, the hints it leaves -- are kept.
 */
function peekHideComments(lines, starter, ext) {
  const keep = new Set();
  peekTokenize(starter || '', ext).forEach(toks => toks.forEach(t => {
    if (t.k === 'c') keep.add(peekCommentText(t.t));
  }));
  lines.forEach(toks => toks.forEach(t => {
    if (t.k === 'c' && !keep.has(peekCommentText(t.t))) t.k = 'h';
  }));
  return lines;
}

/**
 * A `{` on a line of its own belongs to the line above it, when that line is
 * waiting for one (`if (x)`, `else`, a function's head). Both styles are the
 * same program, so for comparing the brace is moved up: the line above gets
 * a virtual `{` (v: true -- compared, never drawn) and the brace itself
 * becomes k 'b' (drawn as written, never compared). Without this, `if(x)` /
 * `{` against `if(x){` showed a faint `{` on one line and underlined the
 * other.
 */
function peekFoldBraces(lines) {
  let prev = -1;   // the last line with code
  lines.forEach((toks, i) => {
    const code = toks.filter(t => t.k === 'x');
    if (!code.length) return;
    if (code.length === 1 && code[0].t === '{' && prev >= 0) {
      const above = lines[prev].filter(t => t.k === 'x');
      const last = above[above.length - 1].t;
      if (last !== '{' && last !== '}' && last !== ';') {
        lines[prev].push({ t: '{', k: 'x', v: true, c: -1 });
        code[0].k = 'b';
        toks.braceOf = prev;   // which line it went to
        return;   // a brace line is not waiting for anything
      }
    }
    prev = i;
  });
  return lines;
}

/**
 * Missing lines drawn at YOUR indentation, as the code around them has it.
 *
 * A missing line is placed from a line above it that you and the target both
 * have, found the way indentation nests: the nearest one at the same depth in
 * the target (drawn at your indentation of it), or failing that the block it
 * sits in (your indentation of that, one step in per level). Taking the
 * target's depth alone was wrong whenever your code sat a level deeper or
 * shallower than the target's -- under an `if` of yours one level in, the
 * missing lines inside it came out level with the `if`. Lines of yours that
 * are only braces are not used: a `}` is often a level off. With nothing to go
 * by, the target's depth is used, in your step (or left as it is while
 * nothing of yours is indented).
 *
 * Returns, per row, the leading white space for a missing line, or null for a
 * row that is not one (or is the inside of a block comment, drawn as it is).
 */
function peekGhostIndents(rows, userSrc, refSrc, ext) {
  const unitOf = (src) => {
    let tabs = false, spaces = 0;
    peekTokenize(src, ext).forEach(toks => {
      if (!peekHasCode(toks) || !toks.length || toks[0].k !== 'w') return;
      const ws = toks[0].t;
      if (ws.includes('\t')) { tabs = true; return; }
      if (!spaces || ws.length < spaces) spaces = ws.length;
    });
    if (tabs) return { str: '\t', spaces: spaces || 4 };
    if (spaces) return { str: ' '.repeat(spaces), spaces };
    return null;
  };
  const mine = unitOf(userSrc), theirs = unitOf(refSrc) || { str: '    ', spaces: 4 };
  const step = (mine || theirs).str;
  const level = (ws, unit) => {
    const tabs = (ws.match(/\t/g) || []).length;
    return tabs + Math.round((ws.length - tabs) / unit.spaces);
  };
  const lead = toks => (toks && toks[0] && toks[0].k === 'w') ? toks[0].t : '';
  const solid = toks => !!toks && toks.some(t => t.k !== 'w' && !t.v);
  const bracesOnly = toks => toks.every(t => t.k === 'w' || t.k === 'c' || t.v
    || ((t.k === 'x' || t.k === 'b') && (t.t === '{' || t.t === '}' || t.t === ';')));
  const anchors = [];   // { lvl: the target's depth, ws: your indentation }
  return rows.map(row => {
    if (row.kind === 'same' || row.kind === 'pair') {
      if (solid(row.uToks) && solid(row.rToks) && !bracesOnly(row.uToks)) {
        anchors.push({ lvl: level(lead(row.rToks), theirs), ws: lead(row.uToks) });
      }
      return null;
    }
    if (row.kind !== 'ghost') return null;
    const t0 = row.rToks[0];
    if (t0 && t0.k === 'c' && /^\s/.test(t0.t)) return null;   // inside a block comment
    const ws = lead(row.rToks), lvl = level(ws, theirs);
    for (let k = anchors.length - 1; k >= 0; k--) {
      const a = anchors[k];
      if (a.lvl === lvl) return a.ws;
      if (a.lvl < lvl) return a.ws + step.repeat(lvl - a.lvl);
    }
    return mine ? mine.str.repeat(lvl) : ws;
  });
}

/** Longest common subsequence of two arrays, as matched index pairs. */
function peekLCS(a, b, same) {
  const n = a.length, m = b.length;
  if (!n || !m) return [];
  if (n * m > 4000000) return [];          // far past any program here; no alignment beats a hang
  const w = m + 1;
  const dp = new Int32Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i * w + j] = same(a[i], b[j]) ? dp[(i + 1) * w + j + 1] + 1
        : Math.max(dp[(i + 1) * w + j], dp[i * w + j + 1]);
    }
  }
  const out = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (same(a[i], b[j])) { out.push([i, j]); i++; j++; }
    else if (dp[(i + 1) * w + j] >= dp[i * w + j + 1]) i++;
    else j++;
  }
  return out;
}

/**
 * The best matching of a's n items with b's m items in order, where
 * weight(i, j) is 0 for "not the same" and otherwise how good a match it is.
 * Returns the matched index pairs.
 */
function peekMatchWeighted(n, m, weight) {
  if (!n || !m) return [];
  if (n * m > 4000000) return [];
  const w = m + 1;
  const dp = new Float64Array((n + 1) * w);
  const wt = new Float64Array(n * m);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const s = weight(i, j);
      wt[i * m + j] = s;
      dp[i * w + j] = Math.max(dp[(i + 1) * w + j], dp[i * w + j + 1], s > 0 ? dp[(i + 1) * w + j + 1] + s : 0);
    }
  }
  const out = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    const s = wt[i * m + j];
    if (s > 0 && dp[i * w + j] === dp[(i + 1) * w + j + 1] + s) { out.push([i, j]); i++; j++; }
    else if (dp[(i + 1) * w + j] >= dp[i * w + j + 1]) i++;
    else j++;
  }
  return out;
}

/** Tokens that close what a line opened; the editor types the brackets ahead of you. */
const PEEK_CLOSERS = new Set([')', ']', '}', ';']);

/** A line's code tokens, as text. */
const peekCodeTexts = toks => toks.filter(t => t.k === 'x').map(t => t.t);

/**
 * Your line a (code token texts) is the target's line b being written: b's start, its last token maybe still
 * being typed (`printf("%d is` starts `printf("%d is the last\n", ...`, `tem` starts `temp->next = NULL;`), then
 * maybe closers -- `)`, `]`, `}`, `;` -- that b has later, in that order: `for(trav = he)`, `memmove(L->elems);`.
 */
function peekBegun(a, b) {
  if (!a.length || !b.length) return false;
  let lead = 0;
  while (lead < a.length && lead < b.length && a[lead] === b[lead]) lead++;
  if (lead === a.length) return b.length > a.length;
  let k = lead;
  if (k < b.length && peekTokStarts(a[k], b[k])) k++;
  if (k < 1) return false;
  const tail = a.slice(k);
  if (!tail.every(t => PEEK_CLOSERS.has(t))) return false;
  let j = k;
  for (const t of tail) { while (j < b.length && b[j] !== t) j++; j++; }
  return j <= b.length;
}

/* What a line being written is worth when lines are first matched: more than a comment, less than two, and far
   less than a line of code. Its line can reach past one comment the target has elsewhere (`if(temp !=)` written
   below Step 4, which the target has inside the if), never past code or two comments. */
const PEEK_BEGUN_WORTH = 150;

/** How deep in braces each line starts (code braces only, moved ones too). */
function peekDepths(lines) {
  let d = 0;
  return lines.map(toks => {
    const at = d;
    toks.forEach(t => {
      if (t.k !== 'x') return;
      if (t.t === '{') d++;
      else if (t.t === '}') d = Math.max(0, d - 1);
    });
    return at;
  });
}

/**
 * How well a line of yours stands for a line of the target, by their code
 * tokens: a score in (0, 1], or -1 for "these are not the same line".
 *
 * Similarity alone was not enough. Against the 30 tokens of
 * `memmove(L->elems+i+1, L->elems+i, sizeof(Fan) * (L->count-i));` the six
 * correct ones of `memmove(L->elems)` score 0.33 and were drawn as a line of
 * their own, while one more character crossed the line and merged them. A
 * line that is the start of the target line, or shares its start and most of
 * its tokens with it, is that line being written.
 *
 * Every pure start scores the same, so between two target lines that both
 * begin like yours the earlier one wins (the merge takes a pair as soon as it
 * is on a best path).
 *
 * A start may end in the brackets the editor closed for you: `for(trav = head; )`
 * is the start of the for line plus its `)`. Scored by similarity it lost (0.34)
 * to the short `*trav = temp;` (0.5), which only shares `trav = ... ;`, and was
 * drawn merged into it.
 *
 * Its last token may still be being typed, and that may be its only one: `tem`
 * is `temp->next = NULL;` begun. Lone fragments were refused once (`mem` "too
 * little to say which line it is"), so `tem` stood as a line of its own with
 * the target's drawn missing above it until `temp` was whole. Lines are only
 * paired inside the stretch between lines that already match, where the next
 * missing line that begins so is the one being written.
 */
function peekPairScore(u, r) {
  const a = peekCodeTexts(u), b = peekCodeTexts(r);
  if (!a.length || !b.length) return -1;          // blank or comment-only: matched whole, never merged
  if (peekBegun(a, b)) return 0.9;
  let lead = 0;
  while (lead < a.length && lead < b.length && a[lead] === b[lead]) lead++;
  const c = peekLCS(a, b, (x, y) => x === y).length;
  /* Lines that share nothing but punctuation are not the same line: `printf("Got on: ")` and `free(temp);` share
     `( ... )` and scored 0.44, over the 0.34 of the printf line it is (its text not yet the target's). */
  if (!peekLCS(a, b, (x, y) => x === y && /\w/.test(x)).length) return -1;
  const dice = (2 * c) / (a.length + b.length);
  if (dice >= 0.34) return dice;
  if (lead >= 2 && c / a.length >= 0.6) return 0.34;
  return -1;
}

/* ── A token being written ─────────────────────────────────────
   Lines are compared as tokens, and a string literal is ONE token, so
   `"%d is the last"` against the target's `"%d is the last\n"` was simply a
   different token: underlined whole, with the target's whole string drawn
   after it. Still typing it (`"%d is the`, unclosed) or a name (`nex` for
   `next`) was the same, and the rest of the target's line came out to the
   right of it. A token of yours that is the target's being written is now that
   token, compared character by character (peekCharOps). */

const PEEK_WORD = /^\w+$/;
const PEEK_LIT_CLOSED = { '"': /^"(?:[^"\\]|\\.)*"$/, "'": /^'(?:[^'\\]|\\.)*'$/ };

/** A word or a string / character literal: what may be half written. */
const peekTokTyped = t => PEEK_WORD.test(t) || t[0] === '"' || t[0] === "'";

/**
 * Your token is the start of the target's, as typed so far. A string or
 * character literal may end in the quote the editor closed for you:
 * `"Got off: "` is `"Got off: %s(%d)\n"` begun. Read as a whole token it was
 * not, so `printf("Got off: ")` lost its printf line to the shorter
 * `free(temp);` (they share `( ... )`) and was drawn merged into it, as
 * `printf free("Got off: "temp);`, with the printf drawn missing above.
 */
const peekTokStarts = (u, r) => {
  if (!peekTokTyped(u) || r.length <= u.length) return false;
  const q = u[0];
  const typed = (q === '"' || q === "'") && PEEK_LIT_CLOSED[q].test(u) ? u.slice(0, -1) : u;
  return r.startsWith(typed);
};

/**
 * How surely your token u is the target's token r being written: a score in
 * (0, 1], or -1 for "another token". A name only when one is the start of the
 * other (`nex` / `next`; `cnt` is not `count`). A string or character literal
 * when its text is the start of the target's, or mostly the same text.
 */
function peekNearTok(u, r) {
  if (u === r) return -1;
  if (PEEK_WORD.test(u) && PEEK_WORD.test(r)) {
    return (r.startsWith(u) || u.startsWith(r)) ? Math.min(u.length, r.length) / Math.max(u.length, r.length) : -1;
  }
  const q = u[0];
  if ((q !== '"' && q !== "'") || r[0] !== q) return -1;
  const inner = s => s.slice(1, PEEK_LIT_CLOSED[q].test(s) ? -1 : undefined);
  const a = inner(u), b = inner(r);
  const dice = (a.length + b.length) ? 2 * peekLCS(a, b, (x, y) => x === y).length / (a.length + b.length) : 1;
  if (b.startsWith(a)) return Math.max(dice, 0.01);
  return dice >= 0.5 ? dice : -1;
}

/**
 * Your token against the target's, character by character, as runs
 * { k, a, b }: 'same' and 'wrong' are columns [a, b) of yours, 'ghost' of the
 * target's. In a gap yours comes first, then the target's, as with tokens.
 */
function peekCharOps(u, r) {
  const ops = [];
  const add = (k, a, b) => {
    if (b <= a) return;
    const last = ops[ops.length - 1];
    if (last && last.k === k && last.b === a) last.b = b;
    else ops.push({ k, a, b });
  };
  let i = 0, j = 0;
  peekLCS(u, r, (x, y) => x === y).concat([[u.length, r.length]]).forEach(([pi, pj]) => {
    add('wrong', i, pi);
    add('ghost', j, pj);
    if (pi < u.length) add('same', pi, pi + 1);
    i = pi + 1; j = pj + 1;
  });
  return ops;
}

/* ── Merging your code with the target ─────────────────────── */

/**
 * The rows to draw, in order. Each is
 *   { kind: 'same' | 'ghost' | 'extra' | 'pair', u: your line index or -1,
 *     r: the target's line index or -1, uToks, rToks }
 */
function peekMerge(userSrc, refSrc, opts) {
  const ext = opts && opts.ext;
  const U = peekFoldBraces(peekTokenize(userSrc, ext)), R = peekFoldBraces(peekTokenize(refSrc, ext));
  if (opts && opts.hideComments) peekHideComments(R, opts.starter, ext);
  const uk = U.map(peekKey), rk = R.map(peekKey);
  /* A line of the target's that holds only hidden comments is not there at
     all: it matches nothing and opens no row. As a blank line it matched your
     empty lines, and those pulled your braces out of place. */
  const hiddenOnly = R.map(toks => toks.some(t => t.k === 'h') && toks.every(t => t.k === 'h' || t.k === 'w'));
  hiddenOnly.forEach((h, j) => { if (h) rk[j] = '\u0004' + j; });
  /* Whole lines first. Code lines count most, comment lines less, empty lines
     least, so an empty line of yours can never trade away a line of code (an
     empty line matched up the target's pulled your `}` to the wrong block).
     Between matchings as good, the one whose lines sit at the same brace depth
     wins -- every `}` line looks alike, and the first one along used to take
     your function's closing brace and draw it inside the body. Depth only
     breaks ties, so one brace you have not written yet does not unmatch every
     line after it. */
  const ud = peekDepths(U), rd = peekDepths(R);
  const worth = k => k === '' ? 10 : k === '\u0002' ? 100 : 1000;
  /* A line of nothing but closing braces says which block it ends only by
     its depth: at the wrong depth it is worth little, so one `}` too many in
     your code (easy mid-edit) no longer shifts every `}` after it a block
     early -- the spare one is marked instead. And your `}` may be the start
     of the target's `} else {` / `} while (...);`: that is the same brace,
     the rest of the line not written yet, so it pairs with it. */
  const closer = k => /^\}(\u0001[};])*$/.test(k);
  /* A comment's words never count, so any comment line stands for any other:
     your `// mine` takes the target's `// theirs`. But a comment the other
     file has word for word is that copy, never another one: your Step 4
     sitting where the target has Step 3 took Step 3's place, and the target's
     Step 4 was drawn as missing under it. */
  const uct = U.map((toks, i) => uk[i] === '\u0002' ? peekLineComment(toks) : null);
  const rct = R.map((toks, j) => rk[j] === '\u0002' ? peekLineComment(toks) : null);
  const uSaid = new Set(uct.filter(t => t != null)), rSaid = new Set(rct.filter(t => t != null));
  /* A line you are writing counts here too (PEEK_BEGUN_WORTH), so a comment it sits below cannot hold it away
     from its line: lines are only paired between the lines matched here. Brace lines keep their own rule. */
  const ux = U.map(peekCodeTexts), rx = R.map(peekCodeTexts);
  const begun = (i, j) => !closer(uk[i]) && rk[j] !== '\u0003' && !hiddenOnly[j] && peekBegun(ux[i], rx[j]);
  const matched = peekMatchWeighted(uk.length, rk.length, (i, j) => {
    const a = uk[i], b = rk[j], level = ud[i] === rd[j];
    if (closer(a) && (a === b || b.startsWith(a + '\u0001'))) return level ? 1001 : 300;
    if (a !== b) return begun(i, j) ? PEEK_BEGUN_WORTH + (level ? 1 : 0) : 0;
    if (a === '\u0002' && uct[i] !== rct[j] && (rSaid.has(uct[i]) || uSaid.has(rct[j]))) return 0;
    return worth(a) + (level ? 1 : 0);
  });
  const rows = [];
  let ui = 0, ri = 0;

  /* Between two matched lines: what you wrote there and what the target has
     there. Lines that are close enough are paired and compared token by
     token; the rest stand alone. The pairing keeps both orders, and is chosen
     to be the most similar overall rather than the first that fits. */
  const hunk = (u0, u1, r0, r1) => {
    const us = [], rs = [];
    for (let i = u0; i < u1; i++) us.push(i);
    for (let j = r0; j < r1; j++) rs.push(j);
    const n = us.length, m = rs.length, w = m + 1;
    const sim = (i, j) => peekPairScore(U[us[i]], R[rs[j]]);
    const best = new Float64Array((n + 1) * w);
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        const s = sim(i, j);
        best[i * w + j] = Math.max(best[(i + 1) * w + j], best[i * w + j + 1], s > 0 ? best[(i + 1) * w + j + 1] + s : -Infinity);
      }
    }
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m) {
        const s = sim(i, j);
        if (s > 0 && best[i * w + j] === best[(i + 1) * w + j + 1] + s) {
          rows.push({ kind: 'pair', u: us[i], r: rs[j], uToks: U[us[i]], rToks: R[rs[j]] });
          i++; j++;
          continue;
        }
        /* Missing lines come before the line of yours that follows them --
           but missing CODE never comes before a comment of yours: a comment
           says what goes under it (`// TODO`, a Step), so the code goes
           below it. With the target's comments hidden, your TODO matched
           nothing and the first missing line was drawn above it. A comment
           line never pairs, so taking it first loses no pairing. */
        const mineSays = uk[us[i]] === '\u0002' && peekHasCode(R[rs[j]]);
        if (!mineSays && best[i * w + j + 1] >= best[(i + 1) * w + j]) { rows.push(ghostRow(rs[j])); j++; }
        else { rows.push(extraRow(us[i])); i++; }
      } else if (j < m) { rows.push(ghostRow(rs[j])); j++; }
      else { rows.push(extraRow(us[i])); i++; }
    }
  };
  /* A target line you do not have. One with nothing on it opens no row: a
     blank line the target has would only push your lines down with nothing
     to show. (rows.push(null) is dropped below.) */
  /* A brace of the target's on its own line goes with its head: when the head
     is missing, so is the brace and it is drawn; when you have the head (with
     its brace at the end, say), it is not missing at all. */
  const rGhost = new Set();
  const ghostRow = (j) => {
    if (rk[j] === '' || hiddenOnly[j]) return null;
    if (rk[j] === '\u0003' && !rGhost.has(R[j].braceOf)) return null;
    rGhost.add(j);
    return { kind: 'ghost', u: -1, r: j, rToks: R[j] };
  };
  /* A line of yours with no counterpart. Blank and comment-only lines are not
     mistakes -- a starter's "// TODO" is meant to be there -- so they are
     drawn as written. */
  const extraRow = (i) => ({ kind: peekHasCode(U[i]) ? 'extra' : 'same', u: i, r: -1, uToks: U[i] });

  for (const [a, b] of matched) {
    hunk(ui, a, ri, b);
    rows.push({ kind: uk[a] === rk[b] ? 'same' : 'pair', u: a, r: b, uToks: U[a], rToks: R[b] });
    ui = a + 1; ri = b + 1;
  }
  hunk(ui, U.length, ri, R.length);

  /* A comment of the target's that you have word for word, where the lines
     could not be matched in order (the starter's Step 4 below your `}`, the
     target's inside the if, above code you wrote), is not missing: yours is
     drawn where you wrote it, and the target's is not drawn again. One of
     yours left over for one of theirs. */
  const spare = new Map();
  rows.forEach(row => {
    if (row && row.r < 0 && row.u >= 0 && uct[row.u] != null) spare.set(uct[row.u], (spare.get(uct[row.u]) || 0) + 1);
  });
  const kept = rows.filter(row => {
    if (!row || row.kind !== 'ghost' || rct[row.r] == null) return !!row;
    const n = spare.get(rct[row.r]);
    if (!n) return true;
    spare.set(rct[row.r], n - 1);
    return false;
  });
  return peekFillBlanks(kept);
}

/** A comment-only line's words, as compared (peekCommentText); a line that is
    only a comment's markers, by its text as written. */
function peekLineComment(toks) {
  const raw = toks.filter(t => t.k === 'c').map(t => t.t.trim()).join(' ');
  return peekCommentText(raw) || raw;
}

/**
 * Missing lines go ON your empty lines. You leave an empty line where the
 * next thing goes and peek from it; the missing line used to be drawn under
 * it, one line below where you were about to type.
 *
 * Wherever missing lines and empty lines of yours sit together with nothing
 * else between them, the missing lines take the empty lines in order (with
 * your line numbers). Extra missing lines follow; extra empty lines stay after.
 */
function peekFillBlanks(rows) {
  const blank = r => r.kind === 'same' && r.u >= 0 && r.uToks.every(t => t.k === 'w');
  const out = [];
  let i = 0;
  while (i < rows.length) {
    if (rows[i].kind !== 'ghost' && !blank(rows[i])) { out.push(rows[i++]); continue; }
    const blanks = [], ghosts = [];
    let j = i;
    for (; j < rows.length && (rows[j].kind === 'ghost' || blank(rows[j])); j++) {
      (rows[j].kind === 'ghost' ? ghosts : blanks).push(rows[j]);
    }
    if (!ghosts.length || !blanks.length) out.push(...rows.slice(i, j));
    else {
      const k = Math.min(blanks.length, ghosts.length);
      for (let n = 0; n < k; n++) out.push(Object.assign({}, ghosts[n], { u: blanks[n].u }));
      out.push(...ghosts.slice(k), ...blanks.slice(k));
    }
    i = j;
  }
  return out;
}

/* ── Drawing ───────────────────────────────────────────────── */

const peekJoin = toks => toks.map(t => t.t).join('');

function peekEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Colours for any stretch of a source, taken from highlighting the WHOLE
 * source once. Highlighting a line, or a token, on its own got colours wrong
 * that the editor gets right: a variable is only coloured once its declaration
 * is in sight, `memmove` is a call only with its `(` after it, and the middle
 * of a block comment does not look like a comment at all.
 *
 * Returns paint(line, from, to): the HTML for columns [from, to) of a line.
 */
function peekPaint(src, ext) {
  const text = String(src);
  const lines = text.split('\n');
  const plain = (line, from, to) => peekEsc((lines[line] || '').slice(from, to));
  if (typeof syntaxHighlight !== 'function') return plain;

  // One class list per character, line by line. A .asm or .bat by its own painter.
  const html = (ext && typeof edHighlightExt === 'function') ? edHighlightExt(ext, text) : syntaxHighlight(text);
  const per = [[]];
  const stack = [];
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
  const re = /<span class="([^"]*)">|<\/span>|<[^>]+>|&(amp|lt|gt|quot|#39);|[\s\S]/g;
  let m, chars = '';
  while ((m = re.exec(html))) {
    if (m[1] !== undefined) { stack.push(m[1]); continue; }
    if (m[0] === '</span>') { stack.pop(); continue; }
    if (m[0].length > 1 && m[0][0] === '<') continue;
    const ch = m[2] ? ENT[m[2]] : m[0];
    chars += ch;
    if (ch === '\n') { per.push([]); continue; }
    per[per.length - 1].push(stack.slice());
  }
  // Something the highlighter changed: no colour beats colour in the wrong place.
  if (chars !== text) return plain;

  return (line, from, to) => {
    const src = lines[line] || '', cls = per[line] || [];
    let out = '', open = [];
    for (let i = from; i < to && i < src.length; i++) {
      const want = cls[i] || [];
      let same = 0;
      while (same < open.length && same < want.length && open[same] === want[same]) same++;
      for (let k = open.length; k > same; k--) out += '</span>';
      for (let k = same; k < want.length; k++) out += '<span class="' + want[k] + '">';
      open = want;
      out += peekEsc(src[i]);
    }
    for (let k = 0; k < open.length; k++) out += '</span>';
    return out;
  };
}

/** A whole token, or a run of tokens, painted where it sits in its line.
    A virtual token (a brace moved up for comparing) is never drawn. */
const peekPaintToks = (paint, line, toks) =>
  toks.map(t => t.v ? '' : paint(line, t.c, t.c + t.t.length)).join('');

/**
 * The code tokens of a line as compared: a bracket carries how deep it sits,
 * so your `)` closing `memmove(` meets the target's `)` closing `memmove(`,
 * not the first `)` along the line (the one after `sizeof(Fan`).
 */
function peekDepthKeys(toks, idx) {
  let depth = 0;
  return idx.map(i => {
    const t = toks[i].t;
    if (t === '(' || t === '[' || t === '{') return t + (++depth);
    if (t === ')' || t === ']' || t === '}') { const k = t + depth; depth = Math.max(0, depth - 1); return k; }
    return t;
  });
}

/**
 * How a line of yours lines up with its target line, token by token.
 *   uToR      your token index -> the target token it is
 *   near      your token index -> { r, ops }: the target token r it is,
 *             still being written (peekNearTok), and how, by character
 *   rMatched  target token indexes you have (near ones too)
 *   wrong     your code tokens the target does not have there (a near one
 *             counts only when it has a character the target's does not)
 *   ghost     target code tokens you do not have yet (near ones too, while
 *             anything of them is missing)
 */
function peekPairAlign(uToks, rToks) {
  const uc = [], rc = [];
  uToks.forEach((t, i) => { if (t.k === 'x') uc.push(i); });
  rToks.forEach((t, j) => { if (t.k === 'x') rc.push(j); });
  const pairs = peekLCS(peekDepthKeys(uToks, uc), peekDepthKeys(rToks, rc), (a, b) => a === b);
  // Between two tokens that match, your other tokens against the target's other tokens.
  const near = new Map();
  let pu = -1, pr = -1;
  pairs.concat([[uc.length, rc.length]]).forEach(([a, b]) => {
    const u0 = pu + 1, r0 = pr + 1;
    peekMatchWeighted(a - u0, b - r0, (i, j) => Math.max(0, peekNearTok(uToks[uc[u0 + i]].t, rToks[rc[r0 + j]].t)))
      .forEach(([i, j]) => {
        const ui = uc[u0 + i], rj = rc[r0 + j];
        near.set(ui, { r: rj, ops: peekCharOps(uToks[ui].t, rToks[rj].t) });
      });
    pu = a; pr = b;
  });
  let nearRight = 0, nearDone = 0;
  near.forEach(n => {
    if (!n.ops.some(o => o.k === 'wrong')) nearRight++;
    if (!n.ops.some(o => o.k === 'ghost')) nearDone++;
  });
  const rMatched = new Set(pairs.map(([, b]) => rc[b]));
  near.forEach(n => rMatched.add(n.r));
  return {
    uToR: new Map(pairs.map(([a, b]) => [uc[a], rc[b]])),
    near,
    rMatched,
    wrong: uc.length - pairs.length - nearRight,
    ghost: rc.length - pairs.length - nearDone
  };
}

/** A token of yours that is the target's being written, drawn by character:
    yours as you wrote it, what is missing faint, what is not the target's
    underlined. Returns its HTML and the last character drawn. */
function peekNearParts(ut, rt, ops, u, r, paintU, paintR) {
  let html = '', last = '';
  ops.forEach(o => {
    if (o.k === 'ghost') {
      html += '<span class="cp-ghost">' + paintR(r, rt.c + o.a, rt.c + o.b) + '</span>';
      last = rt.t[o.b - 1];
      return;
    }
    const piece = paintU(u, ut.c + o.a, ut.c + o.b);
    html += o.k === 'wrong' ? '<span class="cp-wrong">' + piece + '</span>' : piece;
    last = ut.t[o.b - 1];
  });
  return { html, last };
}

/** A paired line: yours, with the target's missing pieces faint in place and
    your different pieces underlined. Your tokens are painted from your file,
    the missing ones from the target's; the spaces put between missing tokens
    are plain. */
function peekPairParts(uToks, rToks, u, r, paintU, paintR) {
  const al = peekPairAlign(uToks, rToks);
  const uToR = al.uToR, rMatched = al.rMatched;

  let html = '', rPos = 0, lastChar = '';
  const ghosts = (upTo) => {
    let piece = '', text = '';
    for (; rPos < upTo; rPos++) {
      const t = rToks[rPos];
      if (t.k !== 'x' || t.v || rMatched.has(rPos)) continue;
      const spaced = rPos > 0 && rToks[rPos - 1].k === 'w';
      if (spaced && (text || (lastChar && !/\s/.test(lastChar)))) { piece += ' '; text += ' '; }
      piece += peekPaintToks(paintR, r, [t]);
      text += t.t;
    }
    if (!text) return;
    // Spaced after, too, where the target is: "i <= n", not "i <=n".
    if (upTo < rToks.length && upTo > 0 && rToks[upTo - 1].k === 'w') { piece += ' '; text += ' '; }
    html += '<span class="cp-ghost">' + piece + '</span>';
    lastChar = text.slice(-1);
  };
  uToks.forEach((t, i) => {
    if (uToR.has(i)) {
      ghosts(uToR.get(i));
      rPos = uToR.get(i) + 1;
      html += peekPaintToks(paintU, u, [t]);
    } else if (al.near.has(i)) {
      const n = al.near.get(i);
      ghosts(n.r);
      rPos = n.r + 1;
      const part = peekNearParts(t, rToks[n.r], n.ops, u, r, paintU, paintR);
      html += part.html;
      lastChar = part.last;
      return;
    } else if (t.v) {
      return;                                  // a moved brace: compared, not drawn
    } else if (t.k === 'x') {
      html += '<span class="cp-wrong">' + peekPaintToks(paintU, u, [t]) + '</span>';
    } else {
      html += peekPaintToks(paintU, u, [t]);
    }
    lastChar = t.t.slice(-1);
  });
  ghosts(rToks.length);
  return { html, wrong: al.wrong, ghost: al.ghost };
}

/** A line of yours the target has no counterpart for: its code underlined,
    not the indentation in front of it or a comment after it. */
function peekExtraHTML(uToks, u, paintU) {
  const first = uToks.findIndex(t => t.k === 'x');
  let last = -1;
  uToks.forEach((t, i) => { if (t.k === 'x') last = i; });
  if (first < 0) return peekPaintToks(paintU, u, uToks);
  return peekPaintToks(paintU, u, uToks.slice(0, first))
    + '<span class="cp-wrong">' + peekPaintToks(paintU, u, uToks.slice(first, last + 1)) + '</span>'
    + peekPaintToks(paintU, u, uToks.slice(last + 1));
}

/** One row's code, as HTML. A missing line is drawn at `indent` (see
    peekGhostIndents), or as the target has it when that is null. */
function peekRowCode(row, paintU, paintR, indent) {
  if (row.kind === 'ghost') {
    // A hidden comment is not drawn, nor the space that led up to it.
    let toks = row.rToks.filter(t => t.k !== 'h');
    if (toks.length < row.rToks.length) while (toks.length && toks[toks.length - 1].k === 'w') toks = toks.slice(0, -1);
    if (indent == null) return peekPaintToks(paintR, row.r, toks);
    const rest = toks[0] && toks[0].k === 'w' ? toks.slice(1) : toks;
    return peekEsc(indent) + peekPaintToks(paintR, row.r, rest);
  }
  if (row.kind === 'pair') return peekPairParts(row.uToks, row.rToks, row.u, row.r, paintU, paintR).html;
  if (row.kind === 'extra') return peekExtraHTML(row.uToks, row.u, paintU);
  return peekPaintToks(paintU, row.u, row.uToks);
}

/**
 * What the badge says, counted by line:
 *   missing     target lines with code you have not started
 *   incomplete  lines of yours that are right so far but not finished
 *   different   lines of yours with something the target does not have
 */
function peekCounts(rows) {
  const c = { missing: 0, incomplete: 0, different: 0 };
  rows.forEach(r => {
    if (r.kind === 'ghost') { if (r.rToks.some(t => t.k === 'x')) c.missing++; }
    else if (r.kind === 'extra') c.different++;
    else if (r.kind === 'pair') {
      if (peekPairAlign(r.uToks, r.rToks).wrong) c.different++;
      else c.incomplete++;
    }
  });
  return c;
}

/** The badge's words for those counts. */
function peekBadgeText(c) {
  const parts = [];
  if (c.missing) parts.push(c.missing + ' missing');
  if (c.incomplete) parts.push(c.incomplete + ' incomplete');
  if (c.different) parts.push(c.different + ' different');
  return parts.length ? parts.join(' · ') : '✓ Matches the target';
}

/** Everything the overlay draws, without the page: the rows, each row's code
    as HTML, and the counts. opts: { hideComments, starter, ext } (see
    peekHideComments; ext is the file's type, C when absent). */
function peekRender(userSrc, refSrc, opts) {
  const all = peekMerge(userSrc, refSrc, opts);
  const ext = opts && opts.ext;
  const paintU = peekPaint(userSrc, ext), paintR = peekPaint(refSrc, ext);
  const indents = peekGhostIndents(all, userSrc, refSrc, ext);
  const html = all.map((r, i) => peekRowCode(r, paintU, paintR, indents[i]));
  // Comments hidden in the editor (opts.hidden: your 0-based lines) open no row.
  const gone = opts && opts.hidden && opts.hidden.size ? peekHiddenRows(all, opts.hidden) : null;
  const rows = gone ? all.filter((r, i) => !gone[i]) : all;
  return { rows, codeHTML: gone ? html.filter((h, i) => !gone[i]) : html, counts: peekCounts(rows) };
}

/**
 * Which rows a hidden comment takes with it: every row of a line of yours that
 * is hidden in the editor (fold.js), its pair of the target's with it, and the
 * target's own comment lines right beside one -- the target saying more in that
 * comment than you kept. The rows under it then stay level with the editor's.
 * @param hidden Set of your 0-based lines
 * @returns {boolean[]} per row
 */
function peekHiddenRows(rows, hidden) {
  const gone = rows.map(r => r.u >= 0 && hidden.has(r.u));
  const ghostComment = r => r.kind === 'ghost' && r.u < 0 && r.rToks && !peekHasCode(r.rToks)
    && r.rToks.some(t => t.k === 'c' || t.k === 'h');
  rows.forEach((r, i) => {
    if (!gone[i] || r.kind === 'ghost') return;
    for (let j = i + 1; j < rows.length && ghostComment(rows[j]); j++) gone[j] = true;
    for (let j = i - 1; j >= 0 && ghostComment(rows[j]); j--) gone[j] = true;
  });
  return gone;
}

/** The rows as HTML. The gutter shows your line number on your lines (the
    real one, as the editor's gutter does under a fold) and + on a line the
    target adds. */
function peekRowsHTML(rows, codeHTML) {
  return rows.map((r, i) => {
    let cls = 'cp-row';
    if (r.kind === 'ghost') cls += ' cp-row-ghost';
    else if (r.kind === 'pair' || r.kind === 'extra') cls += ' cp-row-diff';
    if (r.kind === 'extra') cls += ' cp-row-extra';   // yours only: not part of the target (Ctrl+A)
    const ln = r.u >= 0 ? String(r.u + 1) : '+';
    return `<div class="${cls}"${r.u >= 0 ? ` data-u="${r.u}"` : ''}><span class="cp-ln"><span class="cp-ln-no">${ln}</span></span><span class="cp-code">${codeHTML[i] || ' '}</span></div>`;
  }).join('');
}

/* ── Showing it ────────────────────────────────────────────── */

/** On an attempt screen with an editor? */
function codePeekAvailable() {
  const route = document.body.dataset.route;
  const wants = typeof editorRouteHas === 'function' ? editorRouteHas('peek', route)
    : (route === 'practice' || route === 'practice-set');
  return wants && !!document.getElementById('editor-textarea');
}

/** Why it cannot be shown now, or '' when it can. */
function _peekBlocked() {
  if (typeof examRecallOn === 'function' && examRecallOn()) return 'Peeking at the target is off in Recall mode.';
  if (typeof examClosedBookOn === 'function' && examClosedBookOn()) return 'Peeking at the target is off: this is a closed-book attempt.';
  const f = state.userFiles && state.userFiles[state.activeFileIndex];
  if (!f || !String(f.code || '').trim()) return 'This file has no target code to compare with.';
  return '';
}

/** Puts the overlay up. True when it did; false when it was already up, this
    screen has no peek, or the peek is off here (the toast says why). */
function codePeekShow() {
  // One left behind by a page that has since gone (the eye's peek outlives no route).
  if (_peekEl && !_peekEl.isConnected) codePeekHide();
  if (_peekEl || !codePeekAvailable()) return false;
  const why = _peekBlocked();
  if (why) { if (typeof toast === 'function') toast(why, { type: 'info', duration: 2000 }); return false; }

  const ta = document.getElementById('editor-textarea');
  const gutter = document.getElementById('editor-line-numbers');
  const box = (gutter && gutter.parentElement) || ta.parentElement;
  const file = state.userFiles[state.activeFileIndex];
  const mine = ((typeof edFullSource === 'function') ? edFullSource(ta) : ta.value).replace(/\r\n/g, '\n');
  const target = String(file.code).replace(/\r\n/g, '\n');
  const view = peekRender(mine, target,
    { hideComments: !peekPrefs().targetComments, starter: String(file.starterCode || '').replace(/\r\n/g, '\n'),
      ext: file.ext || '',
      // Comments hidden from the gutter (fold.js) are hidden here too, so the
      // rows under them line up with the editor's.
      hidden: new Set((typeof edHiddenCommentLines === 'function' ? edHiddenCommentLines() : []).map(r => r - 1)) });
  const rows = view.rows;
  const c = view.counts;
  const ok = !c.missing && !c.incomplete && !c.different;

  /* Drawn INSIDE the editor's own box and in the metrics of the text you
     actually see (the highlight layer), so a line that matches lands exactly
     where it already was, at exactly its size -- whatever scaling or font
     setting the editor is under applies to this too. It was a fixed layer on
     the page body before, and outside the editor's box its text could come
     out a different size. */
  /* The font is read from the <code> inside the highlight layer, which is the
     text on screen; its <pre> wrapper keeps the browser's default monospace
     and measured 8% narrower. Padding comes from the <pre>, which owns it. */
  const pre = document.getElementById('editor-pre') || ta;
  const text = document.getElementById('editor-code') || pre;
  const ps = getComputedStyle(pre), ts = getComputedStyle(text);
  const cs = { paddingTop: ps.paddingTop, paddingLeft: ps.paddingLeft, fontFamily: ts.fontFamily,
               fontSize: ts.fontSize, lineHeight: ts.lineHeight, tabSize: ts.tabSize };
  /* Every setting that shapes a glyph, not only the font and its size: a
     weight, spacing or ligature setting the editor has and this layer did not
     would redraw the same text in a different shape. */
  const glyph = ['font-weight', 'font-style', 'font-stretch', 'letter-spacing', 'word-spacing',
    'font-variant-ligatures', 'font-feature-settings', 'font-kerning', 'text-rendering']
    .map(p => p + ':' + ts.getPropertyValue(p) + ';').join('');
  const wrap = typeof edGetWrap === 'function' && edGetWrap();
  const gutterW = gutter && gutter.offsetWidth ? gutter.offsetWidth : 0;
  const el = document.createElement('div');
  el.id = 'code-peek';
  el.className = 'code-peek' + (wrap ? ' cp-wrap' : '') + (gutterW ? '' : ' cp-nogutter')
    + (gutter && gutter.classList.contains('gutter-hidden') ? ' cp-ln-off' : '');
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `--cp-gutter:${gutterW}px;`
    + `--cp-pad-top:${cs.paddingTop};--cp-pad-left:${cs.paddingLeft};`
    + _peekThemeVars(pre, text, gutter)
    + `font-family:${cs.fontFamily};font-size:${cs.fontSize};line-height:${cs.lineHeight};tab-size:${cs.tabSize};`
    + glyph;
  el.innerHTML = `
    <div class="cp-badge${ok ? ' cp-badge-ok' : ''}">
      ${peekBadgeText(c)}
      <span class="cp-badge-hint">release to go back</span>
    </div>
    <div class="cp-scroll"><div class="cp-rows">${peekRowsHTML(rows, view.codeHTML)}</div></div>`;
  box.appendChild(el);
  _peekEl = el;

  /* The same place on screen. The line at the top of your view is drawn at
     exactly the height it is at in the editor; lines the target adds above it
     push only what is above, never what you were looking at. */
  const scroller = el.querySelector('.cp-scroll');
  const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5 || 21;
  const pad = parseFloat(cs.paddingTop) || 0;
  /* Where each line on screen starts. Without word wrap it is one row per
     line; with it a long line takes several, so the tops are measured. */
  const tops = wrap ? _peekWrappedTops(ta, pre, text) : null;
  const topOf = v => tops ? tops[v] : pad + v * lh;
  let atTop = 0;   // the view line at the top of the editor
  if (tops) { while (atTop + 1 < tops.length && tops[atTop + 1] <= ta.scrollTop + 0.5) atTop++; }
  else atTop = Math.max(0, Math.floor((ta.scrollTop - pad) / lh));
  /* The screen shows the file with folds closed; the rows are the whole file.
     A view line is found by its real number, as the gutter prints it. */
  const realOf = v => (typeof edViewToReal === 'function' ? edViewToReal(v + 1) : v + 1) - 1;
  const firstLine = realOf(atTop);
  const row = el.querySelector(`.cp-row[data-u="${firstLine}"]`)
    || [...el.querySelectorAll('.cp-row[data-u]')].find(r => Number(r.dataset.u) >= firstLine);
  if (row) {
    const atInEditor = topOf(atTop) - ta.scrollTop;   // that line's top in the editor
    scroller.scrollTop = row.offsetTop - atInEditor;
  } else {
    scroller.scrollTop = ta.scrollTop;
  }
  scroller.scrollLeft = ta.scrollLeft;

  /* Holding Ctrl turns the mouse wheel into page zoom, anywhere on the page.
     While the peek is up the wheel scrolls it instead, and never zooms. */
  _peekWheel = (e) => {
    if (!e.ctrlKey && !el.contains(e.target)) return;
    e.preventDefault();
    const k = e.deltaMode === 1 ? lh : 1;
    scroller.scrollTop += e.deltaY * k;
    scroller.scrollLeft += e.deltaX * k;
  };
  window.addEventListener('wheel', _peekWheel, { passive: false, capture: true });
  return true;
}

let _peekWheel = null;

/**
 * The editor's own colours and gutter metrics, as custom properties for the
 * overlay: its background and text (it was a fixed dark grey whatever the
 * theme), and where the gutter's digits sit, so the overlay's line numbers
 * land on them.
 */
function _peekThemeVars(pre, text, gutter) {
  let bg = '';
  for (let n = pre; n && n !== document.documentElement; n = n.parentElement) {
    const c = getComputedStyle(n).backgroundColor;
    if (c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c)) { bg = c; break; }
  }
  let out = (bg ? `--cp-bg:${bg};` : '') + `--cp-fg:${getComputedStyle(text).color};`;
  // Not the caret's line, which the gutter brightens (a selector list would
  // take whichever comes first, and the caret starts on line 1).
  const no = gutter && (gutter.querySelector('.line-num:not(.active) .ln-no') || gutter.querySelector('.line-num .ln-no'));
  if (no && gutter.offsetWidth) {
    const g = gutter.getBoundingClientRect(), r = no.getBoundingClientRect();
    const ns = getComputedStyle(no), gs = getComputedStyle(gutter);
    out += `--cp-ln-left:${(r.left - g.left).toFixed(2)}px;--cp-ln-w:${r.width.toFixed(2)}px;`
      + `--cp-ln-color:${ns.color};--cp-ln-size:${ns.fontSize};--cp-ln-font:${gs.fontFamily};`
      + `--cp-ln-bg:${gs.backgroundColor && !/rgba\([^)]*,\s*0\)$/.test(gs.backgroundColor) ? gs.backgroundColor : (bg || 'transparent')};`;
  }
  return out;
}

/** With word wrap on: the top of every line on screen, measured by laying the
    editor's text out again in a hidden copy of the highlight layer. */
function _peekWrappedTops(ta, pre, text) {
  const ps = getComputedStyle(pre), ts = getComputedStyle(text);
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;'
    + `width:${pre.clientWidth}px;box-sizing:border-box;padding:${ps.padding};`
    + `font:${ts.font};letter-spacing:${ts.letterSpacing};tab-size:${ts.tabSize};line-height:${ts.lineHeight};`
    + 'white-space:pre-wrap;overflow-wrap:break-word;';
  ta.value.split('\n').forEach(line => {
    const d = document.createElement('div');
    d.textContent = line || '​';
    probe.appendChild(d);
  });
  (pre.parentElement || document.body).appendChild(probe);
  const tops = [...probe.children].map(d => d.offsetTop);
  probe.remove();
  return tops;
}

function codePeekHide() {
  if (_peekWheel) { window.removeEventListener('wheel', _peekWheel, { capture: true }); _peekWheel = null; }
  if (_peekPinned) _peekUnpin();
  if (!_peekEl) return;
  _peekEl.remove();
  _peekEl = null;
}

/* ── The eye: a toggle ─────────────────────────────────────────
   Click the eye and the peek stays up; click it again and it goes. Ctrl+Space
   is still held, showing only while it is down. The eye used to be held too,
   which meant keeping the mouse pressed to read a long target.

   A peek left up covers the editor, so it also goes on Esc, on typing, and
   on a click anywhere but the peek, the eye and its settings: a file tab
   clicked under it would otherwise leave the old file's target on screen. */
let _peekPinned = false;

function codePeekToggle(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (_peekEl && _peekEl.isConnected) { codePeekHide(); return; }
  if (!codePeekShow()) return;
  _peekPinned = true;
  _peekPinButtons(true);
  _peekHint('click the eye or press Esc to go back');
  document.addEventListener('pointerdown', _peekPinOutside, true);
  document.addEventListener('keydown', _peekPinKey, true);
  document.addEventListener('input', _peekPinInput, true);
  window.addEventListener('hashchange', codePeekHide);
}

function _peekUnpin() {
  _peekPinned = false;
  _peekPinButtons(false);
  document.removeEventListener('pointerdown', _peekPinOutside, true);
  document.removeEventListener('keydown', _peekPinKey, true);
  document.removeEventListener('input', _peekPinInput, true);
  window.removeEventListener('hashchange', codePeekHide);
}

/** The eye shows it is on, as the toolbar's other toggles do. */
function _peekPinButtons(on) {
  ['ed-peek-btn', 'td-peek-btn'].forEach(id => {
    const b = document.getElementById(id);
    if (!b) return;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

function _peekPinOutside(e) {
  const t = e.target;
  if (_peekEl && _peekEl.contains(t)) return;
  // The eye's own click is the toggle; its settings are allowed while it is up.
  if (t && t.closest && t.closest('#ed-peek-btn, #td-peek-btn, #cp-menu')) return;
  codePeekHide();
}

function _peekPinKey(e) {
  if (e.key !== 'Escape' || document.getElementById('cp-menu')) return;
  e.preventDefault();
  e.stopPropagation();
  codePeekHide();
}

function _peekPinInput(e) {
  if (e.target && e.target.id === 'editor-textarea') codePeekHide();
}

/** The badge's small print, e.g. how to get back. */
function _peekHint(text) {
  const h = _peekEl && _peekEl.querySelector('.cp-badge-hint');
  if (h) h.textContent = text;
}

/* ── Ctrl+A, Ctrl+C on the peek ────────────────────────────────
   While the peek is up -- Ctrl+Space held, or the eye on -- Ctrl+A selects
   the target and Ctrl+C copies it. With Ctrl+Space held, Ctrl is already
   down, so it is A then C. What is copied is the target file exactly as
   written, not the drawing: the drawing mixes your lines into it. Both are
   taken before the editor sees them, or Ctrl+A would select your own code
   under the peek. */
function _peekSelectAll() {
  if (!_peekEl) return;
  _peekEl.classList.add('cp-selected');
  _peekHint('target selected · Ctrl+C copies it');
}

function _peekCopy() {
  if (!_peekEl) return;
  if (!_peekEl.classList.contains('cp-selected')) {
    _peekHint('Ctrl+A selects the target first');
    return;
  }
  const f = state.userFiles && state.userFiles[state.activeFileIndex];
  const target = f ? String(f.code || '').replace(/\r\n/g, '\n') : '';
  const done = () => {
    _peekHint('target copied');
    if (typeof toast === 'function') toast('Target code copied' + (f ? ': ' + (f.name || '') + (f.ext || '') : '') + '.', { type: 'success', duration: 2000 });
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(target).then(done).catch(() => {
      if (typeof toast === 'function') toast('Copying was blocked by the browser.', { type: 'error', duration: 3000 });
    });
  }
}

document.addEventListener('keydown', (e) => {
  if (!_peekEl || !_peekEl.isConnected) return;
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
  if (e.code !== 'KeyA' && e.code !== 'KeyC') return;
  e.preventDefault();
  e.stopPropagation();
  if (e.repeat) return;
  if (e.code === 'KeyA') _peekSelectAll(); else _peekCopy();
}, true);

/* ── Settings: right-click the eye ─────────────────────────────
   Per device, in localStorage `ssp.peek`:
     targetComments  show the target's comments the starter does not have */

const PEEK_PREF_DEFAULTS = { targetComments: true };

function peekPrefs() {
  try { return Object.assign({}, PEEK_PREF_DEFAULTS, JSON.parse(localStorage.getItem('ssp.peek') || '{}')); }
  catch (e) { return Object.assign({}, PEEK_PREF_DEFAULTS); }
}

function peekPrefSet(key, value) {
  const p = peekPrefs();
  p[key] = value;
  try { localStorage.setItem('ssp.peek', JSON.stringify(p)); } catch (e) { /* kept for this page only */ }
}

function _peekMenuClose() {
  const m = document.getElementById('cp-menu');
  if (m) m.remove();
  document.removeEventListener('mousedown', _peekMenuOutside, true);
  document.removeEventListener('keydown', _peekMenuKey, true);
  window.removeEventListener('hashchange', _peekMenuClose);
  window.removeEventListener('resize', _peekMenuClose);
}

function _peekMenuOutside(e) {
  const m = document.getElementById('cp-menu');
  if (!m || m.contains(e.target)) return;
  // A press on an eye is the toggle (see the timer menu for why).
  if (e.target.closest && e.target.closest('#ed-peek-btn, #td-peek-btn')) return;
  _peekMenuClose();
}

function _peekMenuKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); _peekMenuClose(); }
}

/** Right-click on a peek eye: its settings, beside it. */
function codePeekMenu(e) {
  e.preventDefault();
  if (document.getElementById('cp-menu')) { _peekMenuClose(); return; }
  const btn = (e.currentTarget && e.currentTarget.getBoundingClientRect) ? e.currentTarget
    : (e.target.closest && e.target.closest('button')) || e.target;
  const p = peekPrefs();
  const m = document.createElement('div');
  m.id = 'cp-menu';
  m.className = 'cp-menu';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-label', 'Peek settings');
  m.innerHTML = `
    <div class="cp-menu-title"><i data-lucide="eye"></i>Peek settings</div>
    <label class="cp-menu-row">
      <input type="checkbox" id="cp-opt-comments"${p.targetComments ? ' checked' : ''}>
      <span class="cp-menu-text">
        <strong>Target's own comments</strong>
        <em>Comments the starter code doesn't have. The starter's comments always show.</em>
      </span>
    </label>`;
  document.body.appendChild(m);
  if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
  m.querySelector('#cp-opt-comments').addEventListener('change', (ev) => peekPrefSet('targetComments', ev.target.checked));

  // Under the eye, its right edges lined up, kept inside the window.
  const r = btn.getBoundingClientRect();
  const w = m.offsetWidth, h = m.offsetHeight;
  const left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8));
  const top = r.bottom + 6 + h > window.innerHeight - 8 ? Math.max(8, r.top - h - 6) : r.bottom + 6;
  m.style.left = left + 'px';
  m.style.top = top + 'px';

  document.addEventListener('mousedown', _peekMenuOutside, true);
  document.addEventListener('keydown', _peekMenuKey, true);
  window.addEventListener('hashchange', _peekMenuClose);
  window.addEventListener('resize', _peekMenuClose);
}

/* Once the chord is taken, Space belongs to it until Space itself is let go.
   Letting go of Ctrl first hides the peek while Space is still down, and its
   auto-repeat used to type spaces into your code. */
let _peekEatSpace = false;
const _peekStopEating = () => { _peekEatSpace = false; };

/* Ctrl+Space down shows it, letting go of either key hides it. Capture phase,
   so the editor never sees the chord and types a space. */
document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space') return;
  if (_peekEatSpace) { e.preventDefault(); e.stopPropagation(); return; }
  if (!e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
  if (!codePeekAvailable()) return;
  e.preventDefault();
  e.stopPropagation();
  _peekEatSpace = true;
  if (!e.repeat) codePeekShow();
}, true);
document.addEventListener('keyup', (e) => {
  if (e.code === 'Space') _peekStopEating();
  // A peek the eye turned on stays: letting go of Ctrl+Space is not the eye.
  if (_peekEl && !_peekPinned && (e.code === 'Space' || e.key === 'Control')) codePeekHide();
}, true);
// A key let go in another window would never reach us. The eye's peek has no key to wait for.
window.addEventListener('blur', () => { _peekStopEating(); if (!_peekPinned) codePeekHide(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { _peekStopEating(); if (!_peekPinned) codePeekHide(); }
});
