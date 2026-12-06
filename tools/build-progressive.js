/* ============================================================
   BUILD-PROGRESSIVE.JS — Final Boss > Progressive, levels 1-100
   ------------------------------------------------------------
   Run from the repo root:   node tools/build-progressive.js [level number]

   Each level is a spec in tools/progressive/w<N>.js (see that folder's
   files): a theme, the functions given to the student (PROVIDED), the
   function(s) to write with their Step comments, main, tests, and the TASKS
   the attempt's Tasks tab walks through. A task's code goes in its slot: the
   line after the Step comment its `at` names, indented to the body (plus the
   code's own indentation). Tasks at the same slot follow each other; one
   marked `grow` replaces the slot's last line instead (the same line built up
   in parts) and is checked from where that line starts (`same`). `at: ''` is the one slot of an
   empty body (World 6 and the exam levels); `at: '$end'` goes after the body's last line, to
   close a block the given code sits in (level 78's else).

   A theme with `exam` builds its levels in the exam's own layout instead of main.c + a header
   (World 9; see examLevelFiles below).

   A level may also give: `theme` as an object (a world file's own theme), `protoOrder` (the
   header's prototype order -- the exam's waitlist.h lists displayWaitlist first), `noTasks`
   (built and checked with its tasks, shipped with none: the real exam), `reqs`, `maxTasks`, and
   `starterError` (the declarations level: the given code uses names only the student declares,
   so the starter must stop compiling, with that message and no other).

   Every level is built and then CHECKED; any failure stops the build:
     - gcc -std=c11 -Wall -Wextra: the reference must not warn (-Werror); the
       starter must compile (an empty function may warn about its unused
       parameters);
     - SESE on the reference: no break, at most one return per function and
       only as its last statement;
     - the tests' expected output is what the reference prints under gcc, and
       the starter must fail at least one test;
     - the interpreter behind the stack window (js/cvm-*.js) prints the same
       as gcc on every test;
     - memory-counter levels end with "Nodes still in memory: 0";
     - THE PARTIALS: for every k, the starter with tasks 1..k written passes
       tasks 1..k (js/guided-tasks-engine.js, as the attempt checks them) and
       fails task k+1 -- the tasks really are steps, in order, and none passes
       before it is written. The last partial is the reference itself.

   Writes js/coding-starter-progressive-files.js (CSPG_LEVELS). The folders
   and programs are made from it by js/coding-starter-progressive.js.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const vm = require('vm');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(__dirname, 'progressive');
const OUT_FILE = path.join(ROOT, 'js', 'coding-starter-progressive-files.js');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'progressive-'));
const THEMES = require(path.join(SRC, 'themes.js'));
const ONLY = process.argv[2] ? +process.argv[2] : 0;

const norm = (x) => String(x == null ? '' : x).replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').replace(/\s+$/, '');
const pad3 = (n) => String(n).padStart(3, '0');

/* The task engine and the interpreter, as the app runs them. */
const eng = { console };
vm.createContext(eng);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'guided-tasks-engine.js'), 'utf8'), eng, { filename: 'guided-tasks-engine.js' });
const CVM = require(path.join(ROOT, 'js', 'cvm-parse.js'));
require(path.join(ROOT, 'js', 'cvm-run.js'));

/* The worlds, from the app's own module. */
const app = { console };
vm.createContext(app);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'coding-starter-progressive.js'), 'utf8'), app, { filename: 'coding-starter-progressive.js' });
const WORLDS = vm.runInContext('CSPG_WORLDS', app);
const worldOf = (n) => (WORLDS.find(w => n >= w.from && n <= w.to) || {}).id;

/* ── Text ──────────────────────────────────────────────────── */
const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Spec prose to HTML: `code` becomes <code>, everything else is escaped. */
function html(s) {
  if (s == null) return null;
  return String(s).split('`').map((part, i) => (i % 2 ? '<code>' + escHtml(part) + '</code>' : escHtml(part))).join('');
}

const fnName = (sig) => { const m = /([A-Za-z_]\w*)\s*\(/.exec(sig); return m ? m[1] : ''; };
const BANNER = (title) => '/* ==========================================\n   --- ' + title + ' ---\n   ========================================== */';

const MEMCOUNT = String.raw`/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one
   away, and main prints what is left at the end. A node you forget to free shows up there. */
static int nodesInMemory = 0;
static void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }
static void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }
#define malloc(n) countedMalloc(n)
#define free(p) countedFree(p)`;

/* ── Slots ─────────────────────────────────────────────────── */
/** The body line a slot's code goes after: the marker line, or the end of the comment it opens. */
function slotLine(lines, at, where) {
  if (at === '$end') return lines.length - 1;          // after the body's last line (closing a block the given code opened)
  let i = lines.findIndex(l => l.indexOf(at) !== -1);
  if (i === -1) throw new Error(where + ': no line in the body contains "' + at + '"');
  const open = lines[i].lastIndexOf('/*');
  if (open !== -1 && lines[i].indexOf('*/', open) === -1) {
    while (i < lines.length && lines[i].indexOf('*/') === -1) i++;
    if (i === lines.length) throw new Error(where + ': the comment at "' + at + '" never closes');
  }
  return i;
}

/** One function's text with tasks 1..k written into their slots. */
function fillFunction(w, tasks, k, where) {
  return w.sig + ' {\n' + fillBody(w, tasks, k, where) + '\n}';
}

/** The lines between that function's braces. */
function fillBody(w, tasks, k, where) {
  const name = fnName(w.sig);
  const lines = w.body.replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
  const slots = new Map();               // marker line -> [code, ...]
  tasks.slice(0, k).forEach((t, i) => {
    if ((t.fn || '') !== name) return;
    const at = slotLine(lines, t.at, where + ' task ' + (i + 1));
    if (!slots.has(at)) slots.set(at, []);
    const list = slots.get(at);
    if (t.grow && list.length) list[list.length - 1] = t.code; else list.push(t.code);
  });
  const out = [];
  lines.forEach((l, i) => {
    out.push(l);
    (slots.get(i) || []).forEach(code => code.split('\n').forEach(c => out.push(c.trim() ? '    ' + c : '')));
  });
  return out.join('\n');
}

/** The task's own "must have" text: its code, the lone closing braces left out. */
const hasText = (code) => code.split('\n').map(l => l.trim()).filter(l => l && l !== '}').join(' ');

/* ── A level's files ──────────────────────────────────────── */
function protoOf(fnText) {
  const first = fnText.split('\n')[0];
  return first.replace(/\s*\{\s*$/, '') + ';';
}

/** A level's theme: a name from themes.js, or a theme object a world file defines for itself. */
const themeOf = (L) => (L.theme && typeof L.theme === 'object') ? L.theme : THEMES[L.theme];

/* ── The exam's own layout (World 9) ──────────────────────────
   A theme with `exam` ({ base, tabs, write, provided }) is built as the exam shows it: its tabs in
   its order, each file verbatim from tools/finalboss/<dir>/, except that
     - in the file you write in (`write`), each function's body is the level's: the ones the
       level writes with tasks 1..k in their slots, the others the exam answer's (theme.lib),
       and LEVEL NOTES go after its #include lines;
     - the helpers the exam keeps in a file you cannot see (`provided`) go, read-only, at the end
       of main.c, as on Final Boss (tools/build-finalboss.js). */
const readText = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/** The lines between a function text's first `{` and its last `}`. */
function bodyOf(fnText) {
  return fnText.slice(fnText.indexOf('{') + 1, fnText.lastIndexOf('}')).replace(/^[ \t]*\n/, '').replace(/\n[ \t]*$/, '');
}

/** `src` with each named function's body replaced (name -> lines between its braces). */
function spliceBodies(src, bodies, where) {
  let out = src;
  Object.keys(bodies).forEach(name => {
    const m = new RegExp('^[A-Za-z_][^;{}]*?\\b' + name + '\\s*\\(', 'm').exec(out);
    if (!m) throw new Error(where + ': the exam file has no ' + name + '()');
    const open = out.indexOf('{', m.index);
    let d = 0, j = open;
    for (; j < out.length; j++) { if (out[j] === '{') d++; else if (out[j] === '}') { d--; if (!d) break; } }
    out = out.slice(0, open + 1) + '\n' + bodies[name] + '\n' + out.slice(j);
  });
  return out;
}

/** The exam's hidden helpers as the end of main.c (the same banner as Final Boss). */
function hiddenHelpers(exam) {
  const src = readText(path.join(exam.base, exam.provided))
    .replace(/^\/\*[\s\S]*?\*\/\s*/, '').replace(/^#include[^\n]*\n/gm, '').trim();
  return '\n\n/* ==========================================\n'
    + '   --- THE EXAM\'S HIDDEN HELPERS (' + exam.provided + ') ---\n'
    + '   In the exam these are in a file you cannot see. Here they\n'
    + '   are read-only, so the program builds and runs as it does there.\n'
    + '   ========================================== */\n\n' + src + '\n';
}

function examLevelFiles(L, k, theme) {
  const exam = theme.exam;
  const where = 'Lv ' + L.n;
  const notes = String(L.notes).replace(/\s+$/, '').split('\n').map(l => (l.trim() ? '   ' + l : '')).join('\n');
  const notesBlock = '/* LEVEL NOTES -- Lv ' + pad3(L.n) + ' -- ' + L.title + '\n' + notes + '\n*/';
  return exam.tabs.map(tab => {
    let code = readText(path.join(exam.base, tab));
    if (tab === exam.write) {
      // Written here, or the exam answer's; anything else (the exam's own main) stays as it is.
      const bodies = {};
      Object.keys(cFunctionNames(code)).forEach(name => {
        const w = L.write.find(x => fnName(x.sig) === name);
        if (w) bodies[name] = fillBody(w, L.tasks, k, where);
        else if (theme.lib[name]) bodies[name] = bodyOf(theme.lib[name]);
      });
      L.write.forEach(w => { if (!(fnName(w.sig) in bodies)) throw new Error(where + ': ' + exam.write + ' has no ' + fnName(w.sig) + '()'); });
      code = spliceBodies(code, bodies, where);
      const lines = code.split('\n');
      let last = -1;
      for (let i = 0; i < lines.length && (last === -1 || /^#include/.test(lines[i])); i++) if (/^#include/.test(lines[i])) last = i;
      lines.splice(last + 1, 0, '', notesBlock);
      code = lines.join('\n');
    }
    if (tab === 'main.c' && exam.provided) code = code.replace(/\s+$/, '') + hiddenHelpers(exam);
    const dot = tab.lastIndexOf('.');
    return { name: tab.slice(0, dot), ext: tab.slice(dot), code: code.replace(/\s+$/, '') + '\n' };
  });
}

/** The top-level functions DEFINED in a .c file, in order (name -> true). */
function cFunctionNames(src) {
  const out = {};
  const clean = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const re = /^[A-Za-z_][^;{}()]*?\b([A-Za-z_]\w*)\s*\([^;{}]*\)\s*\{/gm;
  let m;
  while ((m = re.exec(clean))) out[m[1]] = true;
  return out;
}

function levelFiles(L, k) {
  const theme = themeOf(L);
  if (!theme) throw new Error('Lv ' + L.n + ': no theme "' + L.theme + '"');
  if (theme.exam) return examLevelFiles(L, k, theme);
  const hdr = L.hdr || theme.hdr;
  const provided = (L.provided || []).map(p => (theme.lib[p] || p));
  const written = L.write.map(w => fillFunction(w, L.tasks, k, 'Lv ' + L.n));
  const guard = hdr.toUpperCase() + '_H';
  /* Prototypes: the functions to write, then the provided ones -- or the order L.protoOrder names
     (the exam's own header lists displayWaitlist first). */
  let protos = written.concat(provided);
  if (L.protoOrder) {
    const rank = (f) => { const i = L.protoOrder.indexOf(fnName(f)); return i === -1 ? L.protoOrder.length : i; };
    protos = protos.slice().sort((a, b) => rank(a) - rank(b));
  }
  const header = ['#ifndef ' + guard, '#define ' + guard, '', theme.types, '', '/* --- PROTOTYPES --- */']
    .concat(protos.map(protoOf), ['', '#endif', '']).join('\n');
  const notes = String(L.notes).replace(/\s+$/, '').split('\n').map(l => (l.trim() ? '   ' + l : '')).join('\n');
  const main = [
    '#include <stdio.h>',
    '#include <stdlib.h>',
    '#include <string.h>',
    '#include "' + hdr + '.h"',
    '',
    '/* LEVEL NOTES -- Lv ' + pad3(L.n) + ' -- ' + L.title,
    notes,
    '*/',
    ''
  ].concat(L.memcount ? [MEMCOUNT, ''] : [], [
    L.main.replace(/\s+$/, ''),
    '',
    BANNER('STUDENT IMPLEMENTATION AREA'),
    '',
    written.join('\n\n')
  ], provided.length ? ['', BANNER('PROVIDED FUNCTIONS'), '', provided.join('\n\n')] : [], ['']).join('\n');
  return [{ name: 'main', ext: '.c', code: main }, { name: hdr, ext: '.h', code: header }];
}

/* ── The checks ───────────────────────────────────────────── */
let seq = 0;
function compile(files, werror) {
  const work = path.join(TMP, String(++seq));
  fs.mkdirSync(work);
  files.forEach(f => fs.writeFileSync(path.join(work, f.name + f.ext), f.code));
  const exe = path.join(work, 'a.exe');
  // Every .c tab, as the app links them (the exam's layout has more than main.c).
  const units = files.filter(f => f.ext === '.c').map(f => f.name + f.ext);
  const args = ['-std=c11', '-Wall', '-Wextra'].concat(werror ? ['-Werror'] : [], units, ['-o', exe]);
  const cc = spawnSync('gcc', args, { cwd: work, encoding: 'utf8' });
  return { ok: cc.status === 0, msg: (cc.stderr || '').trim(), exe, work };
}
function run(bin, stdin) {
  const r = spawnSync(bin.exe, [], { cwd: bin.work, input: stdin, encoding: 'utf8', timeout: 3000 });
  return { status: r.status, out: norm(r.stdout) };
}

/** SESE: no break; at most one return in a function, and only as its last statement. */
function seseProblems(code) {
  const src = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/"(?:\\.|[^"\\])*"/g, '""');
  const out = [];
  if (/\bbreak\s*;/.test(src)) out.push('a break');
  const re = /^[A-Za-z_][^;{}]*\)\s*\{/gm;
  let m;
  while ((m = re.exec(src))) {
    const open = m.index + m[0].length - 1;
    let d = 0, j = open;
    for (; j < src.length; j++) {
      if (src[j] === '{') d++;
      else if (src[j] === '}') { d--; if (d === 0) break; }
    }
    const body = src.slice(open + 1, j);
    const rets = body.match(/\breturn\b[^;]*;/g) || [];
    const name = fnName(m[0]);
    if (rets.length > 1) out.push(name + ': ' + rets.length + ' returns');
    else if (rets.length === 1 && !/\breturn\b[^;]*;\s*$/.test(body)) out.push(name + ': a return before the end');
  }
  return out;
}

function engineFiles(files) {
  return files.map(f => ({ name: f.name + f.ext, code: f.code }));
}

/* ── Build ─────────────────────────────────────────────────── */
const specFiles = fs.readdirSync(SRC).filter(f => /^w\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10));
let levels = [];
specFiles.forEach(f => { levels = levels.concat(require(path.join(SRC, f))); });
levels.sort((a, b) => a.n - b.n);
levels.forEach((L, i) => { if (L.n !== i + 1) throw new Error('levels must run 1, 2, 3...: found Lv ' + L.n + ' at place ' + (i + 1)); });

const problems = [];
const fail = (L, msg) => problems.push('Lv ' + pad3(L.n) + ': ' + msg);
const built = [];

levels.forEach(L => {
  if (ONLY && L.n !== ONLY) return;
  const defaultFn = fnName(L.write[0].sig);
  L.tasks.forEach(t => { if (!t.fn) t.fn = defaultFn; });
  if (L.tasks.length < 2 || L.tasks.length > (L.maxTasks || 6)) fail(L, L.tasks.length + ' tasks (2-6)');
  L.tasks.forEach((t, i) => {
    if (!t.why || !t.pass || !t.title || !t.instruction) fail(L, 'task ' + (i + 1) + ' needs a title, an instruction, a why and a pass line');
  });

  let starter, reference;
  try {
    starter = levelFiles(L, 0);
    reference = levelFiles(L, L.tasks.length);
  } catch (e) { fail(L, e.message); return; }

  const exam = (themeOf(L) || {}).exam || null;
  const writeFile = exam ? exam.write : 'main.c';
  const tasks = L.tasks.map((t, i) => {
    const checks = (t.checks || [{ kind: 'has', text: hasText(t.code) }])
      .concat((t.mistakes || []).map(m => ({ kind: 'mistake', text: m.text, say: html(m.say) })))
      .concat((t.not || []).map(m => ({ kind: 'not', text: m.text, say: html(m.say) })));
    const prevSame = i > 0 && t.grow && L.tasks[i - 1].fn === t.fn && L.tasks[i - 1].at === t.at;
    return Object.assign({
      id: 't' + (i + 1), title: t.title, instruction: html(t.instruction), why: html(t.why),
      file: writeFile, scope: t.fn, checks, order: 'after-previous'
    }, prevSame ? { same: true } : {}, {
      run: t.run || null, pass: html(t.pass), hints: [0, 1, 2].map(h => html((t.hints || [])[h] || null))
    });
  });

  /* gcc */
  const ref = compile(reference, true);
  if (!ref.ok) { fail(L, 'the reference does not compile cleanly\n' + ref.msg); return; }
  const st = compile(starter, false);
  if (L.starterError) {
    /* A level about the declarations: the given code uses names only the student declares, so
       the starter stops at them on purpose -- and must stop there, not anywhere else. */
    if (st.ok) fail(L, 'the starter compiles, but it is meant to stop at: ' + L.starterError);
    else if (st.msg.indexOf(L.starterError) === -1) fail(L, 'the starter stops for another reason than "' + L.starterError + '"\n' + st.msg);
  } else if (!st.ok) fail(L, 'the starter does not compile\n' + st.msg);
  /* SESE on the functions the student writes: the given driver may be the exam's own, and the
     Finals' drivers use switch / break and an early return in main (World 9). */
  seseProblems(L.write.map(w => fillFunction(w, L.tasks, L.tasks.length, 'Lv ' + L.n)).join('\n\n'))
    .forEach(p => fail(L, 'SESE: ' + p));

  /* tests */
  const tests = (L.tests || []).map((tc, i) => {
    const r = run(ref, tc.stdin || '');
    if (r.status !== 0) fail(L, 'test ' + (i + 1) + ' exited ' + r.status);
    if (L.memcount && !/Nodes still in memory: 0$/.test(r.out)) fail(L, 'test ' + (i + 1) + ' does not end with "Nodes still in memory: 0"');
    return { name: tc.name || ('Test ' + (i + 1)), stdin: tc.stdin || '', expected: r.out };
  });
  if (tests.length < 2) fail(L, 'needs at least 2 tests');
  if (st.ok && tests.every(tc => run(st, tc.stdin).out === norm(tc.expected))) {
    fail(L, 'the starter passes every test: the tests do not need the code you write');
  }

  /* the interpreter */
  try {
    const prog = CVM.parseProgram(engineFiles(reference));
    tests.forEach((tc, i) => {
      const r = CVM.runProgram(prog, { stdin: tc.stdin, maxSteps: 5000000 });
      if (r.error) fail(L, 'CVM test ' + (i + 1) + ': ' + r.error.message);
      else if (norm(r.stdout) !== norm(tc.expected)) fail(L, 'CVM prints something else on test ' + (i + 1) + ':\n' + norm(r.stdout));
    });
  } catch (e) { fail(L, 'CVM: ' + e.message); }

  /* the partials */
  const json = JSON.stringify(tasks);
  vm.runInContext('_pgTasks = ' + json, eng);
  for (let k = 0; k <= tasks.length; k++) {
    const files = k === tasks.length ? reference : levelFiles(L, k);
    eng._pgFiles = engineFiles(files);
    const res = vm.runInContext('gtCheckAll(_pgTasks, _pgFiles)', eng);
    const passedN = res.filter(r => r.pass).length;
    if (k < tasks.length) {
      if (passedN !== k || res.length !== k + 1) {
        const r = res[res.length - 1];
        fail(L, 'partial ' + k + ' passes ' + passedN + ' task(s), expected exactly ' + k
          + (r && !r.pass ? ' (task ' + res.length + ': ' + r.reason + ')' : ' (task ' + (k + 1) + ' already passes)'));
      }
    } else if (passedN !== tasks.length) {
      const r = res[res.length - 1];
      fail(L, 'the reference fails task ' + res.length + ': ' + r.reason + ' ' + (r.say || ''));
    }
  }

  const theme = themeOf(L);
  built.push({
    id: 'pg-' + pad3(L.n), n: L.n, title: 'Lv ' + pad3(L.n) + ' · ' + L.title, name: L.title, world: worldOf(L.n),
    notes: String(L.notes).replace(/\s+$/, ''), boss: !!L.boss, memcount: !!L.memcount,
    write: L.write.map(w => fnName(w.sig)),
    header: exam ? exam.tabs.filter(t => /\.h$/.test(t)).join(', ') : (L.hdr || theme.hdr) + '.h',
    reqs: L.reqs || null,
    // The exam's layout: the tab you write in, and a new variant (a draft of the old two-file
    // layout must not load into it).
    ...(exam ? { writeFile, active: exam.tabs.indexOf(writeFile), ver: 2 } : {}),
    files: starter.map((f, i) => ({ name: f.name, ext: f.ext, starterCode: f.code, code: reference[i].code })),
    tests,
    tasks: L.noTasks ? [] : tasks,
    taskSettings: L.noTasks ? null : Object.assign({ intro: '', runChecks: true, recheck: true, showAnswerAfter: 3 }, L.taskSettings || {})
  });
  console.log('Lv ' + pad3(L.n) + ': ' + tests.length + ' tests, ' + tasks.length + ' tasks, partials 0-' + tasks.length + ' checked');
});

if (problems.length) {
  console.error('\n' + problems.join('\n\n'));
  console.error('\nNot written: fix the ' + problems.length + ' problem(s) above.');
  process.exit(1);
}
if (ONLY) { console.log('\nLv ' + ONLY + ' ok (nothing written: a single level was built)'); process.exit(0); }

const out =
  '/* ============================================================\n'
+ '   CODING-STARTER-PROGRESSIVE-FILES.JS — GENERATED, do not edit by hand\n'
+ '   ------------------------------------------------------------\n'
+ '   Written by tools/build-progressive.js from tools/progressive/w*.js.\n'
+ '   Every level: its two files (starter and reference), its tests (each\n'
+ '   expected output is what gcc\'s build of the reference printed) and its\n'
+ '   guided tasks, checked step by step. Change the specs and run it again.\n'
+ '   ============================================================ */\n\n'
+ 'const CSPG_LEVELS = ' + JSON.stringify(built, null, 1) + ';\n';
fs.writeFileSync(OUT_FILE, out);
console.log('\n' + built.length + ' levels ok');
console.log('wrote ' + path.relative(process.cwd(), OUT_FILE) + ' (' + Math.round(out.length / 1024) + ' KB)');
