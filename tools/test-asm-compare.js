/* Comments in Assembly never count (no browser):
     node tools/test-asm-compare.js
   A .asm's `;` comments and a .bat's REM / :: lines are left out of the
   Finish grade (computeDiffs), the boss bar (_bossNormalize, taken from
   js/practice.js as written) and the target peek (peekRender), and are drawn
   as comments. Labels may be called anything; a register may not. Checked on
   every Assembly program in the pack. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const ctx = {
  console,
  document: { addEventListener() {}, body: { dataset: {} }, getElementById: () => null },
  window: { addEventListener() {} }
};
vm.createContext(ctx);
['js/utils.js', 'js/syntax.js', 'js/diff.js', 'js/fg-lang-syntax.js', 'js/code-peek.js', 'js/coding-starter-asm.js']
  .forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
const practiceSrc = fs.readFileSync(path.join(ROOT, 'js', 'practice.js'), 'utf8');
const bs = practiceSrc.indexOf('function _bossNormalize(');
vm.runInContext(practiceSrc.slice(bs, practiceSrc.indexOf('\n}\n', bs) + 3), ctx, { filename: 'practice.js#_bossNormalize' });
const G = name => vm.runInContext(name, ctx);
const stripComments = G('stripComments'), computeDiffs = G('computeDiffs'), boss = G('_bossNormalize');
const peekRender = G('peekRender'), edHighlightExt = G('edHighlightExt');

let failed = 0, passed = 0;
function ok(cond, name) {
  if (cond) { passed++; return; }
  failed++;
  console.log('FAIL ' + name);
}
function eq(a, b, name) {
  const same = JSON.stringify(a) === JSON.stringify(b);
  if (!same) console.log('  got      ' + JSON.stringify(a) + '\n  expected ' + JSON.stringify(b));
  ok(same, name);
}
const full = r => r.cLinesLen > 0 && r.scoreCount === r.cLinesLen && r.diffs.every(d => d.status === 'perfect');

/* ── What a comment is ───────────────────────────────────── */
eq(stripComments("mov al, ';'   ; the character ;", '.asm'), "mov al, ';'   ", 'asm: a ; inside quotes is not a comment');
eq(stripComments('; col dw 6 ; column var\nmov bx, 5', '.asm'), '\nmov bx, 5', 'asm: a comment line is emptied, the line kept');
eq(stripComments('REM the session\n@rem quiet\n:: note\nREMOVE.COM\nMOUNT C C:\\a86', '.bat'),
   '\n\n\nREMOVE.COM\nMOUNT C C:\\a86', 'bat: REM, @rem and :: lines go; REMOVE.COM stays');
eq(stripComments('int x; // hi'), 'int x; ', 'C is as before');

/* ── Every Assembly target ───────────────────────────────── */
const pack = G('codingStarterAssembly()');
/* The target as someone writing it from memory might: no comments at all. */
const noComments = src => src.split('\n')
  .filter(l => !/^\s*;/.test(l))
  .map(l => { const at = G('asmCommentAt')(l); return (at < 0 ? l : l.slice(0, at)).replace(/\s+$/, ''); })
  .join('\n');
let withComments = 0;
pack.challenges.forEach(c => {
  const f = c.variants[0].files.find(x => x.ext === '.asm');
  const target = f.code, mine = noComments(target);
  const id = c.id.replace('starter-', '');
  ok(mine !== '' && full(computeDiffs(mine, target, { ext: '.asm' })), id + ': no comments, full marks');
  ok(boss(mine, '.asm') === boss(target, '.asm'), id + ': no comments, boss bar at zero');
  const view = peekRender(mine, target, { ext: '.asm', hideComments: false, starter: '' });
  eq(view.counts, { missing: 0, incomplete: 0, different: 0 }, id + ': no comments, the peek says it matches');

  if (/;/.test(target)) {
    withComments++;
    ok(!full(computeDiffs(mine, target)), id + ': (read as C, the comments would have counted)');
    /* A line that matches is drawn as you wrote it (as in C), so the target's
       comments show on its own lines: drawn against itself, every one is. */
    const self = peekRender(target, target, { ext: '.asm', hideComments: false, starter: '' });
    const html = self.codeHTML.join('\n');
    const nComments = target.split('\n').filter(l => G('asmCommentAt')(l) >= 0).length;
    ok((html.match(/syntax-comment/g) || []).length >= nComments, id + ': the peek draws the comments as comments');
    if (/^\s*;/m.test(target)) {
      ok(/syntax-comment/.test(view.codeHTML.join('\n')), id + ': a comment line you left out shows faint, as a comment');
    }
    const hidden = peekRender(mine, target, { ext: '.asm', hideComments: true, starter: '' });
    ok(!hidden.codeHTML.join('\n').includes(target.split('\n').find(l => /;/.test(l)).split(';').pop().trim()),
       id + ': with the target\'s comments off, the peek leaves them out');
  }

  // Labels are yours to name.
  const labels = [];
  mine.split('\n').forEach(l => { const m = /^\s*([A-Za-z_]\w*):/.exec(l); if (m) labels.push(m[1]); });
  let renamed = mine;
  labels.forEach((name, i) => { renamed = renamed.replace(new RegExp('\\b' + name + '\\b', 'g'), 'again' + i); });
  if (labels.length) {
    ok(full(computeDiffs(renamed, target, { ext: '.asm' })), id + ': labels renamed, still full marks');
    ok(boss(renamed, '.asm') === boss(target, '.asm'), id + ': labels renamed, boss bar at zero');
  }

  // A register is not a name.
  const wrongReg = mine.replace(/\bmov cx, /, 'mov dx, ');
  if (wrongReg !== mine) {
    ok(!full(computeDiffs(wrongReg, target, { ext: '.asm' })), id + ': CX written as DX is marked');
    ok(boss(wrongReg, '.asm') !== boss(target, '.asm'), id + ': CX written as DX moves the boss bar');
  }

  // mount.bat with notes of your own.
  const bat = c.variants[0].files.find(x => x.ext === '.bat');
  const myBat = 'REM my DOSBox routine\n' + bat.code.replace('C:\n', ':: drive C\nC:\n');
  ok(full(computeDiffs(myBat, bat.code, { ext: '.bat' })), id + ': REM and :: lines in mount.bat cost nothing');
  ok(boss(myBat, '.bat') === boss(bat.code, '.bat'), id + ': ...nor in the boss bar');
});
ok(withComments >= 1, 'some targets have comments to leave out (' + withComments + ')');

/* ── Painted by the file's own colours ───────────────────── */
ok(/syntax-comment[^>]*>; the column/.test(edHighlightExt('.asm', 'mov bx, 5 ; the column')), 'review screen: a .asm comment is a comment');
ok(/syntax-comment/.test(edHighlightExt('.bat', 'REM the session')), 'review screen: a .bat REM is a comment');

console.log((failed ? failed + ' failed, ' : '') + passed + ' passed');
process.exit(failed ? 1 : 0);
