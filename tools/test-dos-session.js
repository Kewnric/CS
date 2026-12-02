/* Unit tests for js/dos-session.js and the pack's Assembly programs (no browser):
     node tools/test-dos-session.js
   The DOSBox session a .bat plays (prompts, answers, DOSBox's complaints),
   the screen the program starts on, every program in coding-starter-asm.js
   assembling and running on js/asm86.js, and the .bat painter giving back
   its text unchanged. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const Asm86 = require(path.join(ROOT, 'js', 'asm86.js'));
globalThis.Asm86 = Asm86;
const DosSession = require(path.join(ROOT, 'js', 'dos-session.js'));

const ctx = vm.createContext({ console });
['js/fg-lang-syntax.js', 'js/coding-starter-asm.js'].forEach(f =>
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));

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

const pack = vm.runInContext('codingStarterAssembly()', ctx);
const prog = pack.challenges.find(c => c.id === 'starter-asm-roll-column');
ok(!!prog, 'the Rolling Column program is in the pack');
eq(prog.lang, 'asm', 'it is an Assembly program');
const files = prog.variants[0].files.map((f, fi) => ({ name: f.name, ext: f.ext, code: f.code, fi }));
eq(files.map(f => f.name + f.ext), ['mount.bat', 'test.asm'], 'two files: the commands, then the program');
eq(prog.variants[0].files.map(f => f.starterCode), ['', ''], 'both are written from memory (no starter)');

/* ── The class's session, as written ─────────────────────── */
const s = DosSession.run(files[0].code, files, { batName: 'mount.bat', batIndex: 0 });
eq(s.lines, [
  'Z:\\>MOUNT C C:\\a86',
  'Drive C is mounted as local directory C:\\a86\\',
  '',
  'Z:\\>C:',
  '',
  'C:\\>CD FILES',
  '',
  'C:\\FILES>..\\A86.COM TEST.ASM',
  'Source:',
  'TEST.ASM',
  'Object: TEST.COM',
  'Symbols: TEST.SYM',
  '',
  'C:\\FILES>TEST.COM'
], 'the session reads as DOSBox shows it');
ok(s.run && s.run.comName === 'TEST.COM' && s.run.fileName === 'test.asm' && s.run.fi === 1, 'it ends by running TEST.COM, made from test.asm');
eq(s.messages, [], 'nothing to report');

/* ── The program rolls column 5 down a row each tick ──────── */
let t = 0;
const m = Asm86.createMachine(s.run.result.program, { name: 'TEST', screen: s.lines, now: () => t });
const col = () => { const out = []; for (let r = 0; r < 25; r++) out.push(m.peek(0xB800, r * 160 + 10)); return out; };
eq(m.screenText().split('\n').slice(0, 2), ['Z:\\>MOUNT C C:\\a86', 'Drive C is mounted as local directory C:\\a86\\'], 'the program starts on the session screen');
const before = col();
let st = m.run(100000);
eq(st.state, 'sleep', 'one pass, then it waits 0.1 s (INT 15h)');
eq(col(), [before[24]].concat(before.slice(0, 24)), 'column 5 moved down a row, the bottom cell wrapped to the top');
t += 50;
st = m.run(100000);
eq(st.state, 'sleep', 'still asleep before 0.1 s is up');
t += 60;
st = m.run(100000);
const once = [before[24]].concat(before.slice(0, 24));
eq(col(), [once[24]].concat(once.slice(0, 24)), 'after 0.1 s it rolls again');
m.pushKey(0x61, 0x1E);
for (let i = 0; i < 4 && st.state !== 'exit'; i++) { t += 200; st = m.run(100000); }
eq([st.state, st.exitCode], ['exit', 0], 'a key ends it (INT 16h, then INT 20h)');

/* ── DOSBox's complaints ─────────────────────────────────── */
function session(text, more) {
  return DosSession.run(text, more || files, { batName: 'mount.bat', batIndex: 0 });
}
let r = session('MOUN C C:\\a86\nC:\nCD FILES\n..\\A86.COM TEST.ASM\nTEST.COM\n');
ok(r.run === null, 'a misspelt MOUNT runs nothing');
eq(r.lines.slice(0, 2), ['Z:\\>MOUN C C:\\a86', 'Illegal command: MOUN.'], 'DOSBox: Illegal command');
ok(r.lines.indexOf('Drive C does not exist!') !== -1, '...and then drive C does not exist');
eq(r.messages.filter(x => x.type === 'error').map(x => x.line), [1, 2, 3, 4, 5], 'every line it broke is listed with its line');
eq(r.status.kind, 'error', 'the window says the session stopped short');

r = session('MOUNT C C:\\a86\nC:\nCD FILES\nA86.COM TEST.ASM\nTEST.COM\n');
ok(r.lines.indexOf('Illegal command: A86.COM.') !== -1, 'A86 is one folder up: A86.COM from C:\\FILES is illegal');
ok(r.lines.indexOf('Illegal command: TEST.COM.') !== -1, '...so TEST.COM was never made');

r = session('MOUNT C C:\\a86\nC:\n\\A86.COM TEST.ASM\nTEST.COM\n');
ok(r.run && r.run.comName === 'TEST.COM', 'from C:\\, \\A86.COM works and TEST.COM runs there');

r = session('MOUNT C C:\\a86\nC:\nCD FILES\nTEST.COM\n');
ok(r.lines.indexOf('Illegal command: TEST.COM.') !== -1, 'running TEST.COM before A86 made it is illegal');

r = session('MOUNT C C:\\a86\nC:\nCD FILES\n..\\A86.COM TEST.ASM\nCD ..\nTEST.COM\n');
ok(r.lines.indexOf('Illegal command: TEST.COM.') !== -1, 'TEST.COM is in C:\\FILES, not C:\\');

r = session('MOUNT C C:\\a86\nC:\nCD FILES\n..\\A86.COM MAIN.ASM\n');
ok(r.lines.indexOf('File not found: MAIN.ASM') !== -1, 'a source the program does not have');

r = session('mount c c:\\a86\nc:\ncd files\n..\\a86.com test.asm\ntest\n');
ok(r.run && r.run.comName === 'TEST.COM', 'lower case, and TEST without .COM, work as in DOS');

r = session('MOUNT C C:\\a86\nMOUNT C C:\\other\n');
ok(r.lines.indexOf('Drive C already mounted with local directory C:\\a86\\') !== -1, 'mounting C twice');

r = session('MOUNT C C:\\a86\nC:\nCD FILES\n..\\A86.COM TEST.ASM\n');
ok(r.run === null && r.status.kind === 'done' && /no line runs it/.test(r.messages[0].text), 'made TEST.COM but never ran it');
eq(r.lines[r.lines.length - 1], 'C:\\FILES>', 'the session ends on its prompt');

r = session('MOUNT C C:\\a86\nC:\nCD FILES\n..\\A86.COM TEST.ASM\nTEST.COM\nEXIT\n');
ok(r.run && r.messages.some(x => x.type === 'info' && x.line === 5), 'lines after the program are noted, not run');

const broken = files.map(f => f.ext === '.asm' ? Object.assign({}, f, { code: f.code.replace('mov es, ax', 'mov es, ax, bx') }) : f);
r = session(files[0].code, broken);
ok(r.run === null, 'an assembly error makes no TEST.COM');
const err = r.messages.find(x => x.type === 'error');
ok(err && err.file === 'test.asm' && err.fi === 1 && err.line === 2, 'the error points at test.asm line 2');

r = session('REM the class session\n@ECHO OFF\n\nMOUNT C C:\\a86\n');
eq(r.lines.slice(0, 2), ['Z:\\>MOUNT C C:\\a86', 'Drive C is mounted as local directory C:\\a86\\'], 'comments and blank lines are skipped');

/* ── The screen the program starts on ────────────────────── */
const many = [];
for (let i = 0; i < 40; i++) many.push('line ' + i);
const tiny = Asm86.assemble('int 20h', { fileName: 'x.asm' });
const m2 = Asm86.createMachine(tiny.program, { screen: many });
eq(m2.screenText().split('\n')[0], 'line 16', 'a long session keeps its last 24 lines');
eq(m2.registers().DI !== undefined, true, 'the machine still starts');
const m3 = Asm86.createMachine(tiny.program, { screen: ['C:\\FILES>'], cursorAtEnd: true });
eq(m3.screen().row + ':' + m3.screen().col, '0:9', 'a waiting prompt keeps the cursor after it');
const m4 = Asm86.createMachine(tiny.program, { name: 'MAIN' });
eq(m4.screenText(), 'C:\\>MAIN', 'without a session, the plain prompt as before');

/* ── Every Assembly program in the pack ──────────────────── */
pack.challenges.forEach(c => {
  const v = c.variants[0];
  const fs2 = v.files.map((f, fi) => ({ name: f.name, ext: f.ext, code: f.code, fi }));
  const bat = fs2.find(f => f.ext === '.bat');
  const res = DosSession.run(bat.code, fs2, { batName: bat.name + bat.ext, batIndex: bat.fi });
  ok(!!res.run, c.id + ': its commands reach the program');
  if (!res.run) return;
  const mm = Asm86.createMachine(res.run.result.program, { screen: res.lines, now: () => 0 });
  const st2 = mm.run(200000);
  ok(st2.state !== 'error', c.id + ': runs without an error (' + (st2.message || st2.state) + ')');
});

/* ── Each program does what its description says ─────────────
   The screen is filled with a pattern (every cell a different character and
   colour), then the program is run one pass at a time on a fake clock. After
   each pass the WHOLE screen is compared with what the description says that
   pass does to it, so a cell moved wrongly anywhere is caught, not only in
   the column or row being watched. */
const AT = (r, c) => r * 80 + c;
function fillScreen(mm) {
  const tx = mm.screen().text;
  for (let i = 0; i < 2000; i++) {
    tx[i * 2] = 33 + (i * 7) % 90;
    tx[i * 2 + 1] = 1 + (Math.floor(i / 80) * 7 + i % 80) % 15;
  }
}
function grid(mm) {
  const tx = mm.screen().text, g = [];
  for (let i = 0; i < 2000; i++) g.push(tx[i * 2] | (tx[i * 2 + 1] << 8));
  return g;
}
const colDown = col => g => { const n = g.slice(); for (let r = 0; r < 25; r++) n[AT(r, col)] = g[AT((r + 24) % 25, col)]; return n; };
const colUp = col => g => { const n = g.slice(); for (let r = 0; r < 25; r++) n[AT(r, col)] = g[AT((r + 1) % 25, col)]; return n; };
const rowRight = row => g => { const n = g.slice(); for (let c = 0; c < 80; c++) n[AT(row, c)] = g[AT(row, (c + 79) % 80)]; return n; };
const rowLeft = row => g => { const n = g.slice(); for (let c = 0; c < 80; c++) n[AT(row, c)] = g[AT(row, (c + 1) % 80)]; return n; };
const both = (f1, f2) => g => f2(f1(g));
const every = (n, f) => g => { for (let k = 0; k < n; k++) g = f(k)(g); return g; };
const swapCols = (a, b) => g => { const n = g.slice(); for (let r = 0; r < 25; r++) { n[AT(r, a)] = g[AT(r, b)]; n[AT(r, b)] = g[AT(r, a)]; } return n; };
const colourRow = row => g => {
  const n = g.slice();
  for (let c = 0; c < 80; c++) { const v = g[AT(row, c)]; n[AT(row, c)] = (v & 0xFF) | ((((v >> 8) + 1) & 0x0F) << 8); }
  return n;
};
const setCh = (g, i, ch) => { g[i] = (g[i] & 0xFF00) | ch.charCodeAt(0); };
/* step(g, k): the screen after pass k (from 0), given the screen before it. */
const BEHAVIOUR = {
  'starter-asm-roll-column':      { wait: 100, step: colDown(5) },
  'starter-asm-roll-column-up':   { wait: 100, step: colUp(5) },
  'starter-asm-half-second':      { wait: 500, step: colDown(9) },
  'starter-asm-column-variable':  { wait: 100, step: colDown(5) },
  'starter-asm-quit-on-q':        { wait: 100, step: colDown(5), onlyKey: 'q' },
  'starter-asm-roll-row-right':   { wait: 100, step: rowRight(1) },
  'starter-asm-roll-row-left':    { wait: 100, step: rowLeft(1) },
  'starter-asm-walking-star':     { wait: 100, passes: 82, step: (g, k) => {
    const n = g.slice();
    if (k > 0) setCh(n, AT(12, (k - 1) % 80), ' ');
    setCh(n, AT(12, k % 80), '*');
    return n;
  } },
  'starter-asm-colour-row':       { wait: 100, passes: 20, step: colourRow(1) },
  'starter-asm-swap-columns':     { wait: 1000, step: swapCols(5, 6) },
  'starter-asm-zipper':           { wait: 100, step: both(colDown(5), colUp(6)) },
  'starter-asm-roll-screen-down': { wait: 100, step: every(80, colDown) },
  'starter-asm-roll-screen-left': { wait: 100, step: every(25, rowLeft) }
};
ok(pack.challenges.length >= 13, 'the folder has the exam and its variations (' + pack.challenges.length + ')');
pack.challenges.forEach(c => {
  const spec = BEHAVIOUR[c.id];
  ok(!!spec, c.id + ': has a behaviour check');
  if (!spec) return;
  ok(/<ul>/.test(c.description) && c.variants[0].hints.length >= 3 && !!c.coverDescription && !!c.title,
     c.id + ': title, cover, description and hints');
  const asmFile = c.variants[0].files.find(f => f.ext === '.asm');
  const res = Asm86.assemble(asmFile.code, { fileName: 'test.asm' });
  ok(!res.errors.length && !(res.warnings || []).length,
     c.id + ': assembles cleanly' + (res.errors.length ? ' (' + res.errors[0].message + ' line ' + res.errors[0].line + ')' : ''));
  if (res.errors.length) return;
  let clock = 0;
  const mm = Asm86.createMachine(res.program, { name: 'TEST', now: () => clock });
  fillScreen(mm);
  let g = grid(mm), good = true, st3;
  const passes = spec.passes || 4;
  for (let k = 0; k < passes && good; k++) {
    st3 = mm.run(400000);
    if (st3.state !== 'sleep') { good = false; ok(false, c.id + ': pass ' + k + ' ends in the wait (' + st3.state + ' ' + (st3.message || '') + ')'); break; }
    const want = spec.step(g, k);
    const got = grid(mm);
    const bad = got.findIndex((v, i) => v !== want[i]);
    if (bad !== -1) {
      good = false;
      ok(false, c.id + ': pass ' + k + ' moves the screen as described (first wrong cell row '
        + Math.floor(bad / 80) + ' col ' + bad % 80 + ')');
      break;
    }
    g = want;
    // Still asleep just before the wait is up, and nothing moves meanwhile.
    clock += spec.wait - 5;
    st3 = mm.run(400000);
    if (st3.state !== 'sleep' || grid(mm).some((v, i) => v !== g[i])) {
      good = false; ok(false, c.id + ': waits ' + spec.wait + ' ms between passes'); break;
    }
    clock += 10;
  }
  if (good) ok(true, c.id + ': moves the screen as described, ' + passes + ' passes');
  if (!good) return;
  if (spec.onlyKey) {
    mm.pushKey(0x61, 0x1E);                     // a: taken, and it keeps going
    st3 = mm.run(400000);
    ok(st3.state === 'sleep' && grid(mm).some((v, i) => v !== g[i]), c.id + ': another key is ignored');
    clock += spec.wait + 10;
    mm.pushKey(spec.onlyKey.charCodeAt(0), 0x10);
  } else {
    mm.pushKey(0x61, 0x1E);
  }
  for (let i = 0; i < 3 && st3.state !== 'exit'; i++) { st3 = mm.run(400000); clock += spec.wait + 10; }
  eq([st3.state, st3.exitCode], ['exit', 0], c.id + ': ' + (spec.onlyKey ? spec.onlyKey : 'a key') + ' ends it');
});

/* ── Every run starts on DOSBox's welcome screen ─────────────
   In class the screen already holds DOSBox's welcome box and the commands
   typed, so a program that rolls a column has characters to move. Started
   on a bare "C:\>TEST" most columns are blank and rolling them shows
   nothing: that is the bug this section keeps fixed. */
const W = DosSession.welcome();
eq(W.length, 15, 'the welcome screen: 13 rows of box, SET BLASTER, a blank line');
ok(W.slice(0, 13).every(l => typeof l === 'object' && l.text.length === 70 && l.attr.length === 70),
   'every box row is 70 columns, one colour per character');
eq(W.slice(0, 13).map(l => l.text.slice(1, -1).replace(/\s+$/, '')), [
  '\u2550'.repeat(68),
  ' Welcome to DOSBox v0.74-3',
  '',
  ' For a short introduction for new users type: INTRO',
  ' For supported shell commands type: HELP',
  '',
  ' To adjust the emulated CPU speed, use ctrl-F11 and ctrl-F12.',
  ' To activate the keymapper ctrl-F1.',
  ' For more information read the README file in the DOSBox directory.',
  '',
  ' HAVE FUN!',
  ' The DOSBox Team http://www.dosbox.com',
  '\u2550'.repeat(68)
], 'the box says what DOSBox 0.74-3 says');
eq([W[0].text[0], W[0].text[69], W[12].text[0], W[12].text[69], W[5].text[0], W[5].text[69]],
   ['\u2554', '\u2557', '\u255A', '\u255D', '\u2551', '\u2551'], 'drawn with the double-line box characters');
eq(W.slice(13), ['Z:\\>SET BLASTER=A220 I7 D1 H5 T6', ''], 'then the line DOSBox\'s own AUTOEXEC.BAT echoes');
const colourOf = (l, word) => l.attr[l.text.indexOf(word)];
eq([W[0].attr[0], colourOf(W[1], 'Welcome'), colourOf(W[3], 'INTRO'), colourOf(W[6], 'ctrl-F11'), colourOf(W[8], 'README'),
    colourOf(W[10], 'HAVE'), colourOf(W[11], 'http'), colourOf(W[3], 'For')],
   [0x1F, 0x1A, 0x1E, 0x1C, 0x1B, 0x1A, 0x1E, 0x1F], 'bright white on blue, the words in green, yellow, red and cyan');
ok(DosSession.welcome() !== W && DosSession.welcome()[0] !== W[0], 'each call gives a fresh copy (a run cannot change the next one)');

const sw = DosSession.run(files[0].code, files, { batName: 'mount.bat', batIndex: 0, welcome: true });
eq(sw.lines.slice(0, 15), W, 'a session starts on the welcome screen');
eq(sw.lines.slice(15), s.lines, '...then the commands, as before');
ok(sw.run && sw.run.comName === 'TEST.COM', '...and still runs the program');
r = DosSession.run('MOUNT C C:\\a86\nCLS\nC:\n', files, { welcome: true });
eq(r.lines, ['Z:\\>C:', '', 'C:\\>'], 'CLS clears the welcome box too, as in DOSBox');

/* The machine draws it, colours and all. */
const mw = Asm86.createMachine(tiny.program, { screen: W.concat(['C:\\>TEST']) });
eq(mw.screenText().split('\n').slice(0, 2), [W[0].text, W[1].text.replace(/\s+$/, '')], 'the machine draws the box');
eq(mw.screenText().split('\n').slice(13), ['Z:\\>SET BLASTER=A220 I7 D1 H5 T6', '', 'C:\\>TEST'], '...the BLASTER line, a blank, the prompt');
const txw = mw.screen().text;
const attrAt = (row, c) => txw[(row * 80 + c) * 2 + 1];
eq([attrAt(0, 0), attrAt(1, 2), attrAt(3, 47), attrAt(0, 70), attrAt(13, 0), attrAt(15, 0)], [0x1F, 0x1A, 0x1E, 0x07, 0x07, 0x07],
   'blue box with coloured words; grey on black beside and under it');
eq(mw.screen().row + ':' + mw.screen().col, '16:0', 'the program\'s own output goes under the prompt');
const m5 = Asm86.createMachine(tiny.program, { screen: [{ text: 'C:\\FILES>', attr: 0x07 }], cursorAtEnd: true });
eq(m5.screen().row + ':' + m5.screen().col, '0:9', 'a coloured last line still keeps the cursor after the prompt');
const mws = Asm86.createMachine(tiny.program, { screen: sw.lines });
const wsRows = mws.screenText().split('\n');
eq([wsRows.length, wsRows[23]], [24, 'C:\\FILES>TEST.COM'], 'a long session scrolls the box up, as DOSBox does');

/* fg-dos.js really starts both kinds of run there. */
const fgSrc = fs.readFileSync(path.join(ROOT, 'js', 'fg-dos.js'), 'utf8');
const fgFn = (name) => {
  const i = fgSrc.indexOf('function ' + name + '(');
  const j = fgSrc.indexOf('\n}\n', i);
  return i === -1 || j === -1 ? '' : fgSrc.slice(i, j + 3);
};
const starts = [];
const fgCtx = vm.createContext({ Asm86, DosSession, _fgDosStart: (res, file, o) => starts.push({ res, file, o }) });
vm.runInContext(fgFn('_fgDosWelcome') + fgFn('fgDosRun') + fgFn('fgDosRunSession'), fgCtx);
const rerunFn = () => 0;
fgCtx.fgDosRun(files[1].code, 'test.asm', { fileIndex: 1, rerun: rerunFn });
const alone = starts.pop();
ok(alone && alone.res.ok && alone.o.fileIndex === 1 && alone.o.rerun === rerunFn, 'test.asm alone: assembled, its options kept');
eq(alone && alone.o.screen, W.concat(['C:\\>TEST']), 'test.asm alone starts on the welcome screen, then C:\\>TEST');
fgCtx.fgDosRunSession(files[0].code, files, { batName: 'mount.bat', batIndex: 0 });
const viaBat = starts.pop();
eq(viaBat && viaBat.o.screen.slice(0, 15), W, 'mount.bat starts on the welcome screen too');
eq(viaBat && viaBat.o.screen.slice(15), s.lines, '...with its commands under it');

/* So every program in the pack visibly does something on its first pass,
   run alone or through mount.bat. */
const COLOUR_ONLY = new Set(['starter-asm-colour-row']);
pack.challenges.forEach(c => {
  const v = c.variants[0];
  const fs3 = v.files.map((f, fi) => ({ name: f.name, ext: f.ext, code: f.code, fi }));
  const asmF = fs3.find(f => f.ext === '.asm'), batF = fs3.find(f => f.ext === '.bat');
  starts.length = 0;
  fgCtx.fgDosRun(asmF.code, asmF.name + asmF.ext, { fileIndex: asmF.fi });
  fgCtx.fgDosRunSession(batF.code, fs3, { batName: batF.name + batF.ext, batIndex: batF.fi });
  eq(starts.length, 2, c.id + ': runs alone and through ' + batF.name + batF.ext);
  starts.forEach((run, k) => {
    const how = k === 0 ? 'alone' : 'via ' + batF.name + batF.ext;
    const mm = Asm86.createMachine(run.res.program, { name: 'TEST', screen: run.o.screen, now: () => 0 });
    const g0 = grid(mm), text0 = mm.screenText();
    const st4 = mm.run(400000);
    const moved = grid(mm).filter((x, i) => x !== g0[i]).length;
    ok(st4.state === 'sleep' && moved > 0, c.id + ' (' + how + '): the first pass changes the screen (' + moved + ' cells)');
    if (!COLOUR_ONLY.has(c.id)) ok(mm.screenText() !== text0, c.id + ' (' + how + '): ...and you can see characters move');
  });
});

/* ── The .bat painter gives the text back unchanged ──────── */
const strip = (h) => h.replace(/<span[^>]*>|<\/span>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
[files[0].code, 'REM a comment\n@echo off\nmount c "C:\\my files" -t dir\r\ncd..\nDIR /w\n', '', 'x'].forEach((txt, i) => {
  const html = vm.runInContext('fgLangHighlight(".bat", ' + JSON.stringify(txt) + ')', ctx);
  eq(strip(html), txt, '.bat painter keeps text ' + i);
});
const painted = vm.runInContext('fgHlBat("MOUNT C C:\\\\a86\\n..\\\\A86.COM TEST.ASM")', ctx);
ok(/syntax-keyword">MOUNT/.test(painted) && /syntax-string">C:\\a86/.test(painted) && /syntax-var">TEST.ASM/.test(painted),
  '.bat painter colours the command, the folder and the file');

console.log((failed ? failed + ' failed, ' : '') + passed + ' passed');
process.exit(failed ? 1 : 0);
