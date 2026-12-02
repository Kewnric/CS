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
