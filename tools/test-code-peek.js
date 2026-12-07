#!/usr/bin/env node
/* ============================================================
   TEST-CODE-PEEK.JS — the target peek's merge, run under Node
   ------------------------------------------------------------
   js/code-peek.js decides, line by line and token by token, how your code
   and the target are drawn together. That half has no DOM, so it is loaded
   here with js/syntax.js into one context and checked against cases that
   were wrong once.

     node tools/test-code-peek.js .

   A row is written `kind|text`: in a merged line the target's missing pieces
   are ⟦faint⟧ and your different pieces are ⟪underlined⟫.
   ============================================================ */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const root = path.resolve(process.argv[2] || '.');
const ctx = {
  console,
  document: { addEventListener() {}, body: { dataset: {} } },
  window: { addEventListener() {} }
};
vm.createContext(ctx);
for (const f of ['js/syntax.js', 'js/code-peek.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
}
const G = name => vm.runInContext(`typeof ${name} === 'undefined' ? undefined : ${name}`, ctx);

/* ── Reading what is drawn ─────────────────────────────────── */

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };

/** Drawn HTML to text, with the faint and underlined pieces bracketed. */
function marks(html) {
  let out = '';
  const stack = [];
  const re = /<span class="([^"]*)">|<\/span>|<[^>]+>|&(amp|lt|gt|quot|#39);|[^<&]+|[\s\S]/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[1] !== undefined) {
      const close = /\bcp-ghost\b/.test(m[1]) ? '⟧' : /\bcp-wrong\b/.test(m[1]) ? '⟫' : '';
      out += close === '⟧' ? '⟦' : close === '⟫' ? '⟪' : '';
      stack.push(close);
    } else if (m[0] === '</span>') out += stack.pop() || '';
    else if (m[0][0] === '<') continue;
    else if (m[2]) out += ENT[m[2]];
    else out += m[0];
  }
  return out;
}

/** Each character's classes, outermost first: 'a.b|a.b|c|…' (a test's own reading of the HTML). */
function classesPerChar(html) {
  const out = [];
  const stack = [];
  const re = /<span class="([^"]*)">|<\/span>|<[^>]+>|&(amp|lt|gt|quot|#39);|[^<&]|[\s\S]/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[1] !== undefined) stack.push(m[1]);
    else if (m[0] === '</span>') stack.pop();
    else if (m[0][0] === '<') continue;
    else out.push(stack.filter(c => !/^cp-/.test(c)).join('.'));
  }
  return out.join('|');
}

/** The rows and each row's drawn code, the way the overlay draws them. */
function render(user, target, opts) {
  return G('peekRender')(user, target, opts);
}

const rowsOf = (user, target, opts) => {
  const r = render(user, target, opts);
  return r.rows.map((row, i) => row.kind + '|' + marks(r.codeHTML[i]));
};
const countsOf = (user, target, opts) => {
  const c = render(user, target, opts).counts || {};
  return { missing: c.missing, incomplete: c.incomplete, different: c.different };
};
const rowsHTMLOf = (user, target) => render(user, target).codeHTML;
const tokensOf = line => G('peekTokenize')(line)[0].filter(t => t.k === 'x').map(t => t.t);

/* ── Checks ────────────────────────────────────────────────── */

let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; return; }
  fail++;
  console.log('FAIL  ' + name + (detail ? '\n      ' + detail : ''));
}
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  check(name, g === w, 'got  ' + g + '\n      want ' + w);
}
function run(name, fn) {
  try { fn(); } catch (e) { fail++; console.log('FAIL  ' + name + ' threw\n      ' + (e && e.stack || e)); }
}

const answer = fs.readFileSync(path.join(root, 'tools/prefinal/pf-concert-gate/answer.c'), 'utf8').replace(/\r\n/g, '\n');
const T = 'memmove(L->elems+i+1, L->elems+i, sizeof(Fan) * (L->count-i));';

/* Task 1: a half-typed line merges into its target line. */
run('pairing', () => {
  const pairs = l => rowsOf(l + '\n', T + '\n')[0].startsWith('pair|');
  for (const l of ['m', 'mem', 'memmove', 'memmove(', 'memmove(L', 'memmove(L->elems', 'memmove(L->elems)',
                   'memmove(L->elems);', 'memmove(L->elems+', 'memmove(L->elems+i)'])
    check('pairs: ' + l, pairs(l), rowsOf(l + '\n', T + '\n').join('  /  '));
  check('gibberish does not pair', !pairs('xyz'));
  check('lone brace does not pair', !pairs('}'));
  check('lone semicolon does not pair', !pairs(';'));
  eq('prefix takes the next missing line',
     rowsOf('L->\n', 'L->elems[i] = f;\nL->count++;\n').slice(0, 2).map(r => r.split('|')[0]),
     ['pair', 'ghost']);
  check('identical source is all same', rowsOf(answer, answer).every(r => r.startsWith('same|')));
  check('empty editor: no pair, no extra', rowsOf('', answer).every(r => /^(ghost|same)\|/.test(r)));
});

/* A line being written with the bracket the editor closed for you: `for(trav = head; )` is the for line,
   not the shorter `*trav = temp;` that merely shares `trav = ... ;` (it was paired with that one, and drawn
   as `for( *trav = head temp; )`). */
run('a started line with its closing bracket typed ahead', () => {
  const head = 'void insertSorted(LinkedList* head, Record newRecord) {\n  LinkedList temp;\n  LinkedList* trav;\n';
  const target = head
    + '  for(trav = head; *trav != NULL && (*trav)->data.score <= newRecord.score; trav = &(*trav)->next){}\n'
    + '  temp = malloc(sizeof(recordNode));\n  if(temp != NULL){\n    temp->data = newRecord;\n'
    + '    temp->next = *trav;\n    *trav = temp;\n'
    + '    printf("Inserted sorted: %s(%d)\\n", newRecord.name, newRecord.score);\n  }\n}\n';
  for (const typed of ['for(trav = head; )', 'for(trav = he)', 'for(trav = head; *trav)', 'for()']) {
    const rows = rowsOf(head + '  ' + typed + '\n}\n', target);
    const pair = rows.find(r => r.startsWith('pair|')) || '';
    check('pairs with the for line: ' + typed, /^pair\|\s*for\(/.test(pair) && pair.includes('newRecord.score'),
          rows.join('  /  '));
    check('*trav = temp; stays missing: ' + typed, rows.some(r => r.startsWith('ghost|') && r.includes('*trav = temp;')),
          rows.join('  /  '));
  }
  // The bracket typed ahead must be one the target has after that start.
  check('a start with a wrong token after it is not a start',
        G('peekPairScore')(G('peekTokenize')('for(trav = head; x)')[0], G('peekTokenize')(target.split('\n')[3])[0]) < 0.9);
});

/* A line that is only its first word, half typed: `tem` between Step 1 and Step 2 is `temp->next = NULL;` being
   written. It was drawn as a line of its own with the target's drawn missing above it, until `temp` was whole. */
run('a lone half-typed word is its line being written', () => {
  const top = 'void insertLast(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n'
    + '    for(trav = head; *trav != NULL; trav = &(*trav)->next){}\n    temp = malloc(sizeof(node));\n'
    + '    if(temp != NULL){\n        temp->data = data;\n'
    + '        /*Step 1: The new node will be the last: nothing after it.*/\n';
  const step2 = '        /*Step 2: Hang it on the NULL link trav is on.*/\n';
  const target = top + '        temp->next = NULL;\n' + step2 + '        *trav = temp;\n    }\n}\n';
  for (const typed of ['t', 'te', 'tem', 'temp']) {
    const rows = rowsOf(top + '        ' + typed + '\n' + step2 + '    }\n}\n', target);
    const at = rows.findIndex(r => r.startsWith('pair|'));
    check('pairs with temp->next = NULL;: ' + typed,
          at >= 0 && rows[at].replace(/[⟦⟧⟪⟫]/g, '') === '|        temp->next = NULL;'.replace('|', 'pair|'), rows.join('  /  '));
    check('not drawn missing as well: ' + typed, !rows.some(r => r.startsWith('ghost|') && r.includes('temp->next')),
          rows.join('  /  '));
    check('*trav = temp; still missing under Step 2: ' + typed,
          rows.findIndex(r => r.startsWith('ghost|') && r.includes('*trav = temp;')) > at, rows.join('  /  '));
  }
  eq('counts: a half-typed word is incomplete, not different',
     countsOf(top + '        tem\n' + step2 + '        *trav = temp;\n    }\n}\n', target),
     { missing: 0, incomplete: 1, different: 0 });
  check('a word that starts no line stays its own', !rowsOf('x = 1;\nzq\n', 'x = 1;\ny = 2;\n').some(r => r.startsWith('pair|')));
});

/* A line begun below a comment that the target has inside it: you wrote `if(temp !=)` under Step 4, the target
   has Step 4 inside the if. The comment matched first, so the if was drawn missing above it and yours stood
   alone below. A line being written outweighs a comment when lines are first matched (never a line of code). */
run('a begun line below a comment the target has inside it', () => {
  const top = 'void insertLast(LinkedList* head, int data) {\n    /*Step 1: Declare temp and trav.*/\n'
    + '    LinkedList temp;\n    LinkedList *trav;\n    /*Step 2: Walk trav to the NULL link.*/\n'
    + '    for(trav = head; *trav != NULL; trav = &(*trav)->next){}\n    /*Step 3: Make a node and check it.*/\n'
    + '    temp = malloc(sizeof(node));\n';
  const step4 = '/*Step 4: Fill it, hang it on the link, and close the if.*/\n';
  const target = top + '    if(temp != NULL){\n        ' + step4
    + '        temp->data = data;\n        temp->next = NULL;\n        *trav = temp;\n    }\n}\n';
  for (const typed of ['i', 'if(', 'if(te', 'if(temp !=)', 'if(temp != NULL)']) {
    const rows = rowsOf(top + '    ' + step4 + '    ' + typed + '\n}\n', target);
    const plain = rows.map(r => r.replace(/[⟦⟧⟪⟫]/g, ''));
    check('pairs with the if: ' + typed, plain.includes('pair|    if(temp != NULL){'), rows.join('  /  '));
    check('the if is not drawn missing too: ' + typed, !plain.some(r => r.startsWith('ghost|') && r.includes('if(temp')),
          rows.join('  /  '));
    check('Step 4 drawn once: ' + typed, plain.filter(r => r.includes('Step 4')).length === 1, rows.join('  /  '));
    check('nothing of yours stands alone: ' + typed, !rows.some(r => r.startsWith('extra|')), rows.join('  /  '));
  }
  // A comment is still worth more than two of them lost: the begun line does not reach past two comments.
  const far = rowsOf('a = 1;\n// one\n// two\nb\n', 'a = 1;\nbb = 2;\n// one\n// two\n');
  check('a begun line does not pull two comments out of place', !far.some(r => r.startsWith('pair|')), far.join('  /  '));
});

/* Task 2: brackets by depth, only code underlined, an honest badge. */
run('brackets, underline, badge', () => {
  eq('closing bracket lands at its own depth',
     rowsOf('memmove(L->elems)\n', T + '\n')[0],
     'pair|memmove(L->elems⟦+i+1, L->elems+i, sizeof(Fan) * (L->count-i)⟧)⟦;⟧');
  eq('extra row: indentation is not underlined',
     rowsOf('    foo();\n', 'bar = 1;\n').find(r => r.startsWith('extra|')), 'extra|    ⟪foo();⟫');
  eq('counts: half-typed line is incomplete, not different',
     countsOf('memmove(L->elems)\n', T + '\n'), { missing: 0, incomplete: 1, different: 0 });
  eq('counts: a wrong token makes it different',
     countsOf('x = a - b;\n', 'x = a + b;\n'), { missing: 0, incomplete: 0, different: 1 });
  eq('counts: a line not written yet is missing',
     countsOf('a = 1;\n', 'a = 1;\nb = 2;\n'), { missing: 1, incomplete: 0, different: 0 });
  eq('counts: identical is all zero', countsOf(answer, answer), { missing: 0, incomplete: 0, different: 0 });
});

/* Task 3: colours come from the whole file, as in the editor. */
run('colours', () => {
  const src = 'int f(List* L)\n{\n  int i, result = -1;\n  /* one\n     two */\n  result = 0;\n  memmove(L->elems)\n}\n';
  const ref = src.replace('memmove(L->elems)', 'memmove(L->elems+i, x);');
  const html = rowsHTMLOf(src, ref);
  check('variable keeps its colour on another line', html[5].includes('<span class="syntax-var">result</span>'), html[5]);
  check('block comment middle line is a comment', /syntax-comment[^<]*>\s*two \*\//.test(html[4]), html[4]);
  check('function keeps its colour in a merged line', html[6].includes('<span class="syntax-stdlib">memmove</span>'), html[6]);
  // A matching file is drawn exactly as the editor colours it, character by character.
  const lines = classesPerChar(G('syntaxHighlight')(answer)).split('|');
  const byLine = [];
  let cur = [], k = 0;
  for (const ch of answer) { if (ch === '\n') { byLine.push(cur.join('|')); cur = []; k++; continue; } cur.push(lines[k++]); }
  byLine.push(cur.join('|'));
  const drawn = rowsHTMLOf(answer, answer);
  let bad = -1;
  drawn.forEach((h, i) => { if (bad < 0 && byLine[i] && classesPerChar(h) !== byLine[i]) bad = i; });
  check('identical source is coloured as the editor colours it', bad < 0,
        bad < 0 ? '' : 'line ' + (bad + 1) + ': ' + classesPerChar(drawn[bad]) + '\n      want ' + byLine[bad]);
});

/* Task 4: one rule for comments and blank lines; missing lines at your indentation. */
run('comments, blanks, indentation', () => {
  const kinds = rows => rows.map(r => r.split('|')[0]);
  eq('your comment takes the target comment, text ignored',
     kinds(rowsOf('// mine\nx = 1;\n', '// theirs\nx = 1;\n')), ['same', 'same', 'same']);
  // (Since the empty-line rule below, the comment is drawn ON your empty line.)
  eq('a blank line does not stand for a target comment',
     kinds(rowsOf('\nx = 1;\n', '// theirs\nx = 1;\n')), ['ghost', 'same', 'same']);
  eq('blank target lines open no row', rowsOf('a = 1;\nb = 2;\n', 'a = 1;\n\n\nb = 2;\n').length, 3);
  eq('trailing newline adds no row', rowsOf('int a;', 'int a;\n').length, 1);
  eq('ghost row uses your indentation (2 spaces vs 4)',
     rowsOf('if(x){\n  a = 1;\n}\n', 'if(x){\n    a = 1;\n    b = 2;\n}\n')[2], 'ghost|  b = 2;');
  eq('ghost row: target tabs, your spaces',
     rowsOf('if(x){\n  a = 1;\n}\n', 'if(x){\n\ta = 1;\n\tb = 2;\n}\n')[2], 'ghost|  b = 2;');
  eq('ghost row: target spaces, your tabs',
     rowsOf('if(x){\n\ta = 1;\n}\n', 'if(x){\n    a = 1;\n    b = 2;\n}\n')[2], 'ghost|\tb = 2;');
  eq('ghost row: nothing indented yet keeps the target\'s',
     rowsOf('', 'if(x){\n    b = 2;\n}\n')[1], 'ghost|    b = 2;');
  eq('comment-only ghost rows are not counted',
     countsOf('x = 1;\n', '// note\nx = 1;\n'), { missing: 0, incomplete: 0, different: 0 });
});

/* Task 5: exponent literals; a brace on its own line is not a mistake. */
run('tokens and braces', () => {
  eq('exponent is one token', tokensOf('x = 1.5e-3;'), ['x', '=', '1.5e-3', ';']);
  eq('hex minus is three tokens', tokensOf('0x1e-3'), ['0x1e', '-', '3']);
  check('your brace on its own line is not wrong',
     rowsOf('if(x)\n{\n  y = 1;\n}\n', 'if(x){\n  y = 1;\n}\n').every(r => r.startsWith('same|')),
     rowsOf('if(x)\n{\n  y = 1;\n}\n', 'if(x){\n  y = 1;\n}\n').join('  /  '));
  check('their brace on its own line is not missing',
     rowsOf('if(x){\n  y = 1;\n}\n', 'if(x)\n{\n  y = 1;\n}\n').every(r => r.startsWith('same|')),
     rowsOf('if(x){\n  y = 1;\n}\n', 'if(x)\n{\n  y = 1;\n}\n').join('  /  '));
  eq('a block brace after a statement is still compared',
     rowsOf('x = 1;\n{\n', 'x = 1;\n')[1].split('|')[0], 'extra');
  eq('the brace you wrote on its own line is drawn, the moved one is not',
     rowsOf('if(x)\n{\n', 'if(x){\n').slice(0, 2), ['same|if(x)', 'same|{']);
  eq('function body brace on its own line', rowsOf(answer.replace(/\)\n\{/, ') {'), answer).every(r => r.startsWith('same|')), true);
});

/* Final review: a missing head keeps its own-line brace. */
run('final review', () => {
  eq('a missing Allman head is drawn with its brace',
     rowsOf('', 'if(x)\n{\n  y = 1;\n}\n').slice(0, 4),
     ['ghost|if(x)', 'ghost|{', 'ghost|  y = 1;', 'ghost|}']);
  eq('the brace is not counted on its own',
     countsOf('', 'if(x)\n{\n  y = 1;\n}\n'), { missing: 3, incomplete: 0, different: 0 });
  // Reported: an empty function body against returnAllBooks. Your `}` closes the
  // function, so it is the target's LAST `}`, not the one closing the else.
  const lib = fs.readFileSync(path.join(root, 'tools/prefinal/pf-library-returns/answer.c'), 'utf8').replace(/\r\n/g, '\n');
  const head = lib.split('\n')[0];
  const rows = rowsOf(head + '\n{\n\n}\n', lib);
  const mine = rows.findIndex(r => r === 'same|}');
  eq('a brace not written yet: the lines after it still match',
     rowsOf('void f(){\n  if(x){\n    a = 1;\n  b = 2;\n}\n', 'void f(){\n  if(x){\n    a = 1;\n  }\n  b = 2;\n}\n')
       .map(r => r.split('|')[0]),
     ['same', 'same', 'same', 'ghost', 'same', 'same', 'same']);
  check('your closing brace is the function\'s closing brace',
        mine === rows.length - 2 && rows.slice(mine + 1).every(r => r.startsWith('same|')),
        rows.join('  /  '));
});

/* Setting: hide the target's comments that the starter code does not have. */
run('hide target-only comments', () => {
  const starter = 'int f(void)\n{\n  // --- Your Implementation ---\n}\n';
  const target = 'int f(void)\n{\n  // --- Your Implementation ---\n  //Shift elements down.\n  x = 1;   /* why x is 1 */\n  /* a block\n     over two lines */\n  return x;\n}\n';
  const mine = 'int f(void)\n{\n}\n';
  const hide = { hideComments: true, starter };
  eq('comments on by default', rowsOf(mine, target).filter(r => /Shift|why x|a block|two lines/.test(r)).length, 4);
  eq('hidden: only the starter\'s comment and the code are left',
     rowsOf(mine, target, hide),
     ['same|int f(void)', 'same|{', 'ghost|  // --- Your Implementation ---', 'ghost|  x = 1;', 'ghost|  return x;', 'same|}', 'same|']);
  eq('the starter\'s comment matches however it is spaced',
     rowsOf(mine, target, { hideComments: true, starter: '//   --- Your   Implementation ---' }).filter(r => /Implementation|Shift/.test(r)),
     ['ghost|  // --- Your Implementation ---']);
  eq('hidden comments change no count', countsOf(mine, target, hide), countsOf(mine, target));
  eq('your own comments are always drawn',
     rowsOf('int f(void)\n{\n  // my note\n}\n', target, hide).filter(r => /my note/.test(r)).length, 1);
});

/* Reported: the missing line showed one line below the empty line you were on. */
run('missing lines fill your empty lines', () => {
  const uOf = (user, target, i) => render(user, target).rows[i].u;
  eq('a missing line is drawn on your empty line, not below it',
     rowsOf('if(x){\n\n}\n', 'if(x){\n  y = 1;\n}\n'), ['same|if(x){', 'ghost|  y = 1;', 'same|}', 'same|']);
  eq('it carries your line number', uOf('if(x){\n\n}\n', 'if(x){\n  y = 1;\n}\n', 1), 1);
  eq('also where the target has an empty line there too',
     rowsOf('  i = 1;\n\n}\n', '  i = 1;\n\n  if(c){\n    m();\n  }\n}\n'),
     ['same|  i = 1;', 'ghost|  if(c){', 'ghost|    m();', 'ghost|  }', 'same|}', 'same|']);
  eq('more empty lines than missing ones: the rest stay',
     rowsOf('a;\n\n\n\nb;\n', 'a;\nc;\nb;\n'), ['same|a;', 'ghost|c;', 'same|', 'same|', 'same|b;', 'same|']);

  // The reported screen: caret on the empty line 71, a `}` on 72 closing `if(L->count < MAX)`.
  const user = [
    'int queueFan(List* L, Fan f)', '{', '  int i, result = -1;',
    '  for(i = 0; i < L->count && strcmp(L->elems[i].ticket.code, f.ticket.code) != 0; i++){}',
    '  if(i == L->count){', '    result = 0;', '    if(L->count < MAX){', '      if(f.ticket.type == VIP){',
    '        for(i = 0; i < L->count && L->elems[i].ticket.type == VIP; i++){}', '      } else {',
    '        i = L ->count;', '      }', '', '    }', '', '  }', '', '  return result;', '}', ''].join('\n');
  const starter = fs.readFileSync(path.join(root, 'tools/prefinal/pf-concert-gate/starter.c'), 'utf8').replace(/\r\n/g, '\n');
  for (const opts of [undefined, { hideComments: true, starter }]) {
    const tag = opts ? ' (comments hidden)' : '';
    const v = render(user, answer, opts);
    const text = i => marks(v.codeHTML[i]).trim();
    const onEmpty = v.rows.findIndex(r => r.u === 12);
    check('the empty line you are on shows the next missing line' + tag,
          v.rows[onEmpty].kind === 'ghost' && /^(if\(i < L->count\)\{|\/\/Shift elements down\.)$/.test(text(onEmpty)),
          v.rows.map((r, i) => (r.u >= 0 ? r.u + 1 : '+') + ' ' + r.kind + ' ' + text(i)).join('  /  '));
    const brace = v.rows.findIndex(r => r.u === 13);
    const last = v.rows.findIndex((r, i) => r.kind === 'ghost' && text(i) === 'result = 1;');
    check('your } closing if(L->count < MAX) comes after result = 1;' + tag, brace > last && last > 0,
          v.rows.map((r, i) => (r.u >= 0 ? r.u + 1 : '+') + ' ' + r.kind + ' ' + text(i)).join('  /  '));
  }
});

/* Reported: missing lines were indented by the answer's depth, not by the code
   around them, so under an `if` of yours indented a level deeper than the
   answer's they came out level with it instead of inside it. */
run('missing lines indent from your code around them', () => {
  const user = [
    'int queueFan(List* L, Fan f)', '{', '  int i, result = -1;',
    '  for(i = 0; i < L->count && strcmp(L->elems[i].ticket.code, f.ticket.code) != 0; i++){}',
    '  if(i == L->count){', '    result = 0;', '      if(L->count < MAX){', '', '      }', '    }', '  }', '}', ''].join('\n');
  const rows = rowsOf(user, answer);
  const ghost = re => rows.find(r => r.startsWith('ghost|') && re.test(r));
  eq('inside your if: one level in', ghost(/if\(f\.ticket\.type == VIP\)/), 'ghost|        if(f.ticket.type == VIP){');
  eq('two levels in', ghost(/for\(i = 0; i < L->count && L->elems/), 'ghost|          for(i = 0; i < L->count && L->elems[i].ticket.type == VIP; i++){}');
  eq('back out to the if', ghost(/\} else \{/), 'ghost|        } else {');
  eq('return at the function\'s first level', ghost(/return result;/), 'ghost|  return result;');
  eq('lines inside your if stay inside it', ghost(/L->elems\[i\] = f;/), 'ghost|        L->elems[i] = f;');
  const v = render(user, answer);
  const at = u => v.rows.findIndex(r => r.u === u);
  const res = rows.findIndex(r => r.startsWith('ghost|') && /result = 1;/.test(r));
  check('your } after if(L->count < MAX) comes after the lines that go inside it', at(8) > res && res > 0, rows.join('  /  '));
  eq('a } that closes nothing is marked', v.rows[at(11)].kind, 'extra');

  // Reported: your } closing the VIP if is where the answer has `} else {`.
  const user2 = [
    'int queueFan(List* L, Fan f)', '{', '  int i, result = -1;',
    '  for(i = 0; i < L->count && strcmp(L->elems[i].ticket.code, f.ticket.code) != 0; i++){}',
    '  if(i == L->count){', '    result = 0;', '      if(L->count < MAX){', '        if(f.ticket.type == VIP){',
    '          for(i = 0; i < L->count && L->elems[i].ticket.type == VIP; i++){}', '        }', '      }', '    }', '}', ''].join('\n');
  const rows2 = rowsOf(user2, answer);
  const v2 = render(user2, answer);
  const at2 = u => v2.rows.findIndex(r => r.u === u);
  eq('your } carries on into the answer\'s else', rows2[at2(9)], 'pair|        }⟦ else {⟧');
  eq('no separate } else { line', rows2.filter(r => /else/.test(r)).length, 1);
  eq('the else body is inside it', rows2[at2(9) + 1].replace(/\s+\/\*.*$/, ''), 'ghost|          i = L->count;');
  eq('and its } closes it', rows2[at2(9) + 2], 'ghost|        }');
  eq('a do-while: your } carries on into } while', rowsOf('do{\n  x++;\n}\n', 'do{\n  x++;\n} while(x < 3);\n')[2], 'pair|}⟦ while(x < 3);⟧');
  eq('a line with no line of yours above it keeps the answer\'s depth in your unit',
     rowsOf('x;\n  int a;\n', 'int f(void)\n{\n    int a;\n}\n')[0], 'ghost|int f(void)');
});

/* Hidden comments (fold.js edHiddenCommentLines): a comment you hid in the
   editor opens no row here, and neither does the target's copy of it, so the
   rows under it stay level with the editor's. */
run('hidden comments', () => {
  const texts = (u, t, o) => rowsOf(u, t, o).map(r => r.slice(r.indexOf('|') + 1).replace(/[⟦⟧⟪⟫]/g, ''));
  const user = 'int a;\n// Step 1\nint b;\n';
  const target = 'int a;\n// Step 1\nint b;\nint c;\n';
  eq('shown, the comment has a row', texts(user, target), ['int a;', '// Step 1', 'int b;', 'int c;']);
  eq('hidden, it has none', texts(user, target, { hidden: new Set([1]) }), ['int a;', 'int b;', 'int c;']);
  eq('rows keep your real line numbers', render(user, target, { hidden: new Set([1]) }).rows.map(r => r.u), [0, 2, 3]);
  eq('the drawn code follows the rows', render(user, target, { hidden: new Set([1]) }).codeHTML.length, 3);
  eq('a missing line is still counted', countsOf(user, target, { hidden: new Set([1]) }).missing, 1);
  // The target says more in that comment than you kept: those lines go with it.
  eq('the target\'s longer comment goes too', texts(user, 'int a;\n// Step 1\n// more about it\nint b;\n', { hidden: new Set([1]) }),
     ['int a;', 'int b;', '']);
  // Two copies of one comment, the second hidden: the first is still drawn.
  const two = 'int a;\n// note\nint b;\n// note\nint c;\n';
  eq('only the paired copy goes', texts(two, two, { hidden: new Set([3]) }), ['int a;', '// note', 'int b;', 'int c;', '']);
});

/* Reported: `printf("%d is the last", ...)` -- right but for its \n -- was
   underlined whole with the target's whole string drawn after it, and a string
   or a name still being typed pushed the rest of the target's line out to the
   right of it. A string, or a word, that is the target's one being written is
   that token, compared character by character. */
run('a token being written merges with the target\'s', () => {
  const T1 = 'printf("%d is the last\\n", (*trav)->data);\n';
  eq('the missing \\n is drawn inside your string',
     rowsOf('printf("%d is the last", (*trav)->data);\n', T1)[0], 'pair|printf("%d is the last⟦\\n⟧", (*trav)->data);');
  eq('a string short of its \\n is incomplete, not different',
     countsOf('printf("%d is the last", (*trav)->data);\n', T1), { missing: 0, incomplete: 1, different: 0 });
  eq('a string still being typed carries on in place',
     rowsOf('printf("%d is the\n', T1)[0], 'pair|printf("%d is the⟦ last\\n"⟧⟦, (*trav)->data);⟧');
  eq('a wrong letter in a string is underlined in place',
     rowsOf('printf("%d is the lasT\\n", (*trav)->data);\n', T1)[0], 'pair|printf("%d is the las⟪T⟫⟦t⟧\\n", (*trav)->data);');
  eq('...and makes the line different',
     countsOf('printf("%d is the lasT\\n", (*trav)->data);\n', T1), { missing: 0, incomplete: 0, different: 1 });
  eq('a string with nothing in common is still a different string',
     rowsOf('printf("hello", (*trav)->data);\n', T1)[0], 'pair|printf(⟪"hello"⟫⟦"%d is the last\\n"⟧, (*trav)->data);');
  eq('a name half typed carries on in place',
     rowsOf('if((*trav)->nex\n', 'if((*trav)->next != NULL){\n')[0], 'pair|if((*trav)->nex⟦t⟧⟦ != NULL){⟧');
  eq('another name is not merged letter by letter',
     rowsOf('x = cnt;\n', 'x = count;\n')[0], 'pair|x = ⟪cnt⟫⟦ count⟧;');
  eq('a half-typed string picks the line it is the start of',
     rowsOf('printf("%d is\n', 'printf("%d comes before %d\\n", a, b);\nprintf("%d is the last\\n", a);\n').slice(0, 2),
     ['ghost|printf("%d comes before %d\\n", a, b);', 'pair|printf("%d is⟦ the last\\n"⟧⟦, a);⟧']);
  // The reported screen, Progressive level 37.
  const target = '    if((*trav)->next != NULL){\n        printf("%d comes before %d\\n", (*trav)->data, (*trav)->next->data);\n'
    + '    }else{\n        printf("%d is the last\\n", (*trav)->data);\n    }\n';
  const mine = '    if((*trav)->next != NULL){\n        printf("%d comes before %d", (*trav)->data, (*trav)->next->data);\n'
    + '    }else {\n        printf("%d is the last", (*trav)->data);\n    }\n';
  eq('the reported lines: only the \\n is missing',
     rowsOf(mine, target).filter(r => /printf/.test(r)),
     ['pair|        printf("%d comes before %d⟦\\n⟧", (*trav)->data, (*trav)->next->data);',
      'pair|        printf("%d is the last⟦\\n⟧", (*trav)->data);']);
});

/* Reported (Progressive level 46): the starter's Step 4 comment sat below
   your `}`, the target has it inside the if, above `temp->data = s;`. Matched
   in order, the code lines won and the comment was drawn twice: the target's
   as missing, yours as a line of its own. A comment of the target's that you
   have word for word is not missing, wherever you have it. */
run('a comment you have elsewhere is not missing', () => {
  const target = 'void f(){\n    if(t){\n        /*Step 4: Copy it.*/\n        a = 1;\n        b = 2;\n    }\n}\n';
  const mine = 'void f(){\n    if(t){\n      a = 1;\n\n    }\n        /*Step 4: Copy it.*/\n}\n';
  const rows = rowsOf(mine, target);
  eq('drawn once, where you wrote it', rows.filter(r => /Step 4/.test(r)), ['same|        /*Step 4: Copy it.*/']);
  eq('the rows', rows, ['same|void f(){', 'same|    if(t){', 'same|      a = 1;', 'ghost|      b = 2;', 'same|    }',
                        'same|        /*Step 4: Copy it.*/', 'same|}', 'same|']);
  eq('as hidden comments too',
     rowsOf(mine, target, { hideComments: true, starter: '/*Step 4: Copy it.*/' }).filter(r => /Step 4/.test(r)).length, 1);
  // Your comment in another comment's place is not that comment: the one you
  // do not have is the one missing.
  eq('a comment the target has elsewhere does not stand in for another',
     rowsOf('// Step 4\nx = 1;\n', '// Step 3\nx = 1;\n// Step 4\ny = 2;\n'),
     ['ghost|// Step 3', 'same|// Step 4', 'same|x = 1;', 'ghost|y = 2;']);
  eq('other words still do not cancel a missing comment',
     rowsOf('x = 1;\n// my note\n', '// Step 1\nx = 1;\n').filter(r => /Step 1|my note/.test(r)),
     ['ghost|// Step 1', 'same|// my note']);
  eq('two copies of yours, one missing of theirs: one cancels it',
     rowsOf('x = 1;\n// a\n// a\n', '// a\nx = 1;\n').filter(r => /\/\/ a/.test(r)), ['same|// a', 'same|// a']);
});

/* Reported (Finals RSVP, cancel.c, target comments hidden): an empty line
   under the starter's `// TODO` drew the first missing line ABOVE the TODO
   and the rest on the empty line. Your empty line matched the target's after
   `int i = ...;`, which left `int i` alone with your TODO, and missing lines
   were put before your lines. A comment says what comes under it: missing
   code goes below a comment of yours, not above it. */
run('missing code goes under your comment', () => {
  const starter = 'void f(){\n    // TODO\n}\n';
  const target = 'void f(){\n    /*Step 1: Find it.*/\n    int i = 1;\n\n    if(i){\n        g();\n    }\n}\n';
  const mine = 'void f(){\n    // TODO\n\n}\n';
  const want = ['same|void f(){', 'same|    // TODO', 'ghost|    int i = 1;', 'ghost|    if(i){', 'ghost|        g();',
                'ghost|    }', 'same|}', 'same|'];
  eq('target comments hidden', rowsOf(mine, target, { hideComments: true, starter }), want);
  eq('target comments shown', rowsOf(mine, target, { starter }),
     ['same|void f(){', 'same|    // TODO', 'ghost|    int i = 1;', 'ghost|    if(i){', 'ghost|        g();', 'ghost|    }', 'same|}', 'same|']);
  eq('the first missing line is drawn on your empty line',
     render(mine, target, { hideComments: true, starter }).rows[2].u, 2);
  // (A missing COMMENT still comes before yours: see "a comment the target has elsewhere".)
});

/* Reported (Final boss, Bus Passengers, deleteAll): `printf("Got off: ")`, its quote closed by the editor, was
   drawn merged into `free(temp);` as `printf free("Got off: "temp);`, with the printf drawn missing above it.
   `"Got off: "` read as a whole token is not the start of `"Got off: %s(%d)\n"`, and the two lines share
   `( ... )`, which outscored the printf. A closed quote may be the editor's; brackets alone pair nothing. */
run('a printf with its quote closed is its printf line', () => {
  const head = 'void deleteAll(PassengerList* head, int stop) {\n  PassengerList temp;\n  PassengerList *trav;\n'
    + '  for(trav = head; *trav != NULL;){\n    if((*trav)->data.stop == stop){\n      temp = *trav;\n'
    + '      *trav = temp->next;\n';
  const target = head + '      printf("Got off: %s(%d)\\n", temp->data.name, temp->data.stop);\n      free(temp);\n'
    + '    }else{\n      trav = &(*trav)->next;\n    }\n  }\n}\n';
  for (const typed of ['printf("Got off: ")', 'printf("Got off: ");', 'printf("")', 'printf("Got off: %s")',
                       'printf("Got on: ")', 'printf("Got off: %d")']) {
    const rows = rowsOf(head + '      ' + typed + '\n    }\n  }\n}\n', target);
    const at = rows.findIndex(r => r.startsWith('pair|') && r.includes('printf'));
    check('pairs with the printf line: ' + typed, at >= 0 && !rows[at].includes('free'), rows.join('  /  '));
    check('free(temp); missing under it: ' + typed,
          at >= 0 && rows[at + 1] === 'ghost|      free(temp);', rows.join('  /  '));
    check('printf not drawn missing as well: ' + typed,
          !rows.some(r => r.startsWith('ghost|') && r.includes('printf')), rows.join('  /  '));
  }
  eq('the editor\'s quote: incomplete, not different',
     countsOf(head + '      printf("Got off: ")\n    }\n  }\n}\n', target), { missing: 3, incomplete: 2, different: 0 });
  check('a closed string that is not the start is not a start',
        !G('peekBegun')(['printf', '(', '"Got on: "', ')'], tokensOf('printf("Got off: %s(%d)\\n", x);')));
  check('lines sharing only brackets do not pair',
        G('peekPairScore')(G('peekTokenize')('printf("Got on: ")')[0], G('peekTokenize')('free(temp);')[0]) < 0);
});

console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
