/* ============================================================
   DOS-SESSION.JS — the DOSBox commands typed before a program runs
   ------------------------------------------------------------
   In class an Assembly program is not just the .ASM file: DOSBox has to be
   told where the files are and the assembler run before the program can be,

       MOUNT C C:\a86          the folder on Windows becomes drive C
       C:                      go to it
       CD FILES                into the folder the sources are in
       ..\A86.COM TEST.ASM     A86 sits one folder up; it makes TEST.COM
       TEST.COM                run it

   and those lines are as much to remember as the program. So a program (or
   a Freeground tab) can carry them as a .bat file, and running that file
   plays the session the way DOSBox would: each command after its prompt,
   DOSBox's answer under it, a blank line, the next prompt. A mistyped line
   gets DOSBox's own complaint ("Illegal command: MOUN.", "Drive C does not
   exist!") and the session goes on, so one slip shows what it breaks later.
   When it reaches a .COM that A86 made, the program starts on that screen.

   WHAT IS KNOWN AND WHAT IS ASSUMED. There is no disk. A mounted drive is
   taken to be the class's layout: A86.COM in its top folder, and the
   program's own files in whatever folder you CD into (any folder name is
   accepted on a mounted drive, since the real one cannot be looked at).
   DOSBox's own drive Z: has nothing of yours on it. So `A86.COM TEST.ASM`
   from C:\FILES is an illegal command, as it is in DOSBox, and so is
   running TEST.COM before A86 has made it.

   No DOM. DosSession.run(text, files, opts) answers
     { lines, run, messages, status }
   lines     the screen's text, top to bottom (with opts.welcome, DOSBox's
             welcome box first: those rows are { text, attr } for its colours)
   run       { result, fileName, fi, comName } to start (result is
             Asm86.assemble's), or null when nothing was run
   messages  [{ type, text, line, file, fi }] for the list under the screen
   status    { kind, text } when nothing was run, else null
   js/fg-dos.js draws it (fgDosRunSession). Tests: node tools/test-dos-session.js
   ============================================================ */
(function (root) {
  'use strict';

  /* Commands DOSBox knows that change nothing here. */
  const QUIET = new Set(['SET', 'PATH', 'KEYB', 'VER', 'INTRO', 'CONFIG', 'PAUSE', 'LOADFIX', 'RESCAN', 'MIXER',
    'PROMPT', 'BREAK', 'VERIFY', 'CHOICE', 'GOTO', 'SHIFT', 'CALL', 'IF', 'FOR', 'TYPE', 'COPY', 'DEL', 'ERASE',
    'REN', 'RENAME', 'MD', 'MKDIR', 'RD', 'RMDIR', 'IMGMOUNT', 'BOOT', 'MEM', 'LH', 'LOADHIGH', 'DATE', 'TIME']);

  /** "C:\a86" -> { drive: 'C', abs: true, parts: ['A86'] }. Names are upper-cased, as DOS keeps them. */
  function splitPath(p) {
    let s = String(p || '').replace(/\//g, '\\').replace(/^"|"$/g, '');
    let drive = null;
    const m = /^([A-Za-z]):(.*)$/.exec(s);
    if (m) { drive = m[1].toUpperCase(); s = m[2]; }
    return { drive, abs: s.charAt(0) === '\\', parts: s.split('\\').filter(Boolean).map(x => x.toUpperCase()) };
  }

  /** The folder a path's directory part names, from `from` (a list of folder names). */
  function walk(from, abs, parts) {
    const at = abs ? [] : from.slice();
    for (const p of parts) {
      if (p === '.') continue;
      if (p === '..') { at.pop(); continue; }
      at.push(p);
    }
    return at;
  }

  function dirText(drive, dirs) { return drive + ':\\' + dirs.join('\\'); }

  /**
   * The screen DOSBox 0.74-3 starts on, before anything is typed: its welcome
   * box, bright white on blue with the words in colour (src/shell/shell.cpp
   * writes it with ANSI codes: 44;1m, then 32m green, 33m yellow, 31m red,
   * 36m cyan), and the SET BLASTER line its own AUTOEXEC.BAT echoes. In class
   * a program that moves what is already on the screen (rolling a column) has
   * these characters to move; without them it would roll blanks.
   * Box rows are { text, attr: [one attribute per character] }; the rest are
   * plain text (grey on black). Asm86.createMachine takes both (opts.screen).
   */
  function welcome() {
    const W = 0x1F, G = 0x1A, Y = 0x1E, R = 0x1C, C = 0x1B;
    const row = (segs) => {
      let text = '';
      const attr = [];
      segs.forEach(([t, a]) => { text += t; for (let i = 0; i < t.length; i++) attr.push(a); });
      return { text, attr };
    };
    // One row inside the box: the border, 68 columns, the border.
    const inner = (segs) => {
      const used = segs.reduce((n, s) => n + s[0].length, 0);
      return row([['\u2551', W]].concat(segs, [[' '.repeat(Math.max(0, 68 - used)), W], ['\u2551', W]]));
    };
    const bar = '\u2550'.repeat(68);
    return [
      row([['\u2554' + bar + '\u2557', W]]),
      inner([[' ', W], ['Welcome to DOSBox v0.74-3', G]]),
      inner([]),
      inner([[' For a short introduction for new users type: ', W], ['INTRO', Y]]),
      inner([[' For supported shell commands type: ', W], ['HELP', Y]]),
      inner([]),
      inner([[' To adjust the emulated CPU speed, use ', W], ['ctrl-F11', R], [' and ', W], ['ctrl-F12', R], ['.', W]]),
      inner([[' To activate the keymapper ', W], ['ctrl-F1', R], ['.', W]]),
      inner([[' For more information read the ', W], ['README', C], [' file in the DOSBox directory.', W]]),
      inner([]),
      inner([[' ', W], ['HAVE FUN!', G]]),
      inner([[' ', W], ['The DOSBox Team ', G], ['http://www.dosbox.com', Y]]),
      row([['\u255A' + bar + '\u255D', W]]),
      'Z:\\>SET BLASTER=A220 I7 D1 H5 T6',
      ''
    ];
  }

  /** Split a command line into words; a "quoted path" stays one word. */
  function words(s) {
    const out = [];
    const re = /"[^"]*"?|[^\s"]+/g;
    let m;
    while ((m = re.exec(s))) out.push(m[0]);
    return out;
  }

  /**
   * Play the commands in `text`.
   * @param {string} text the .bat file
   * @param {Array<{name:string, ext:string, code:string, fi?:number}>} files the program's files
   * @param {{batName?:string, batIndex?:number, welcome?:boolean}} [opts]
   *   welcome: start on DOSBox's welcome screen (welcome()), as the DOS window
   *   does; CLS clears it, as it does in DOSBox.
   */
  function run(text, files, opts) {
    const o = opts || {};
    const batName = o.batName || 'mount.bat';
    const batFi = o.batIndex;
    const A = root.Asm86;
    const list = (files || []).map((f, i) => ({
      name: String(f.name || ''), ext: String(f.ext || ''), code: String(f.code == null ? '' : f.code),
      fi: f.fi != null ? f.fi : i
    }));

    let lines = o.welcome ? welcome() : [];
    const messages = [];
    const mounts = { Z: 'Z:\\' };
    const cwd = { Z: [] };
    const built = Object.create(null);     // "C:\FILES\TEST.COM" -> what A86 made
    let drive = 'Z';
    let started = null;
    let problems = 0;
    let exited = false;

    const say = (t) => { String(t).split('\n').forEach(l => lines.push(l)); };
    const prompt = () => dirText(drive, cwd[drive]) + '>';
    const complain = (lineNo, t) => {
      say(t);
      problems++;
      messages.push({ type: 'error', text: t.split('\n')[0], line: lineNo, file: batName, fi: batFi });
    };
    const isMounted = (d) => !!mounts[d] && d !== 'Z';

    /** A file of the program by its DOS name ("TEST.ASM"), any folder. */
    const findFile = (dosName) => {
      const u = dosName.toUpperCase();
      return list.find(f => (f.name + f.ext).toUpperCase() === u) || null;
    };

    /** A path to a program: which drive, which folder, its name and extension. */
    const target = (word) => {
      const sp = splitPath(word);
      const d = sp.drive || drive;
      const base = sp.parts.length ? sp.parts[sp.parts.length - 1] : '';
      const dirs = walk(cwd[d] || [], sp.abs, sp.parts.slice(0, -1));
      const dot = base.lastIndexOf('.');
      return { drive: d, dirs, name: dot > 0 ? base.slice(0, dot) : base, ext: dot > 0 ? base.slice(dot) : '' };
    };

    function a86(lineNo, args) {
      const sources = [];
      let object = null;
      args.forEach(a => {
        if (/^[+-]/.test(a)) return;                           // A86's switches
        const sp = splitPath(a);
        const base = sp.parts[sp.parts.length - 1] || '';
        if (/\.(COM|BIN|OBJ)$/i.test(base)) object = base;
        else sources.push(/\./.test(base) ? base : base + '.ASM');
      });
      if (!sources.length) { complain(lineNo, 'A86 needs the source file to assemble: A86 TEST.ASM'); return; }
      const found = [];
      for (const s of sources) {
        const f = findFile(s);
        if (!f) { complain(lineNo, 'File not found: ' + s); return; }
        found.push(f);
      }
      say('Source:');
      found.forEach(f => say((f.name + f.ext).toUpperCase()));
      const main = found[0];
      const fileName = main.name + main.ext;
      const source = found.map(f => f.code).join('\n');
      const result = A ? A.assemble(source, { fileName }) : { ok: false, errors: [{ line: 0, msg: 'The assembler did not load.' }], warnings: [] };
      // With one source the lines are its lines; with several they run on.
      const where = (ln) => {
        if (found.length === 1) return { line: ln, file: fileName, fi: main.fi };
        let n = ln;
        for (const f of found) {
          const len = f.code.split('\n').length;
          if (n <= len) return { line: n, file: f.name + f.ext, fi: f.fi };
          n -= len;
        }
        return { line: ln, file: fileName, fi: main.fi };
      };
      (result.warnings || []).forEach(w => messages.push(Object.assign({ type: 'warning', text: w.msg }, where(w.line))));
      if (!result.ok) {
        const n = result.errors.length;
        say('Errors in ' + fileName.toUpperCase() + ': ' + n + ' (listed under the screen). No .COM was made.');
        problems += n;
        result.errors.forEach(e => messages.push(Object.assign({ type: 'error', text: e.msg }, where(e.line))));
        return;
      }
      const comName = (object || (main.name.toUpperCase() + '.COM')).toUpperCase();
      say('Object: ' + comName);
      say('Symbols: ' + comName.replace(/\.[^.]*$/, '') + '.SYM');
      const key = dirText(drive, cwd[drive]) + (cwd[drive].length ? '\\' : '') + comName;
      built[key] = { result, fileName, fi: main.fi, comName };
    }

    const src = String(text == null ? '' : text).split('\n');
    for (let i = 0; i < src.length && !started; i++) {
      const lineNo = i + 1;
      const raw = src[i].replace(/\r$/, '');
      const typed = raw.trim();
      if (!typed) continue;
      const line = typed.replace(/^@/, '');
      const first = line.split(/\s+/)[0].toUpperCase();
      if (first === 'REM' || line.startsWith('::') || /^ECHO\s+(OFF|ON)$/i.test(line)) continue;

      say(prompt() + typed);
      let ws = words(line);
      let cmd = ws[0] || '';
      // DOS reads "cd.." and "cd\" without a space.
      const glued = /^(CD|CHDIR)([.\\].*)$/i.exec(cmd);
      if (glued) { ws = [glued[1], glued[2]].concat(ws.slice(1)); cmd = glued[1]; }
      const U = cmd.toUpperCase();
      const args = ws.slice(1);

      if (/^[A-Z]:$/i.test(cmd) && !args.length) {
        const d = U.charAt(0);
        if (mounts[d]) drive = d;
        else complain(lineNo, 'Drive ' + d + ' does not exist!\nYou must mount it first. Type intro or intro mount for more information.');
      } else if (U === 'MOUNT') {
        const letter = (args[0] || '').replace(/:$/, '').toUpperCase();
        if (!/^[A-Z]$/.test(letter) || args.length < 2) {
          complain(lineNo, 'MOUNT needs a drive letter and a folder: MOUNT C C:\\a86');
        } else if (mounts[letter]) {
          complain(lineNo, 'Drive ' + letter + ' already mounted with local directory ' + mounts[letter]);
        } else {
          let host = args[1].replace(/^"|"$/g, '');
          if (!/[\\/]$/.test(host)) host += '\\';
          mounts[letter] = host;
          cwd[letter] = [];
          say('Drive ' + letter + ' is mounted as local directory ' + host);
        }
      } else if (U === 'CD' || U === 'CHDIR') {
        if (!args.length) say(dirText(drive, cwd[drive]));
        else {
          const sp = splitPath(args[0]);
          const d = sp.drive || drive;
          if (!mounts[d]) complain(lineNo, 'Drive ' + d + ' does not exist!\nYou must mount it first. Type intro or intro mount for more information.');
          else {
            const to = walk(cwd[d], sp.abs, sp.parts);
            const last = to[to.length - 1];
            // Drive Z: holds only DOSBox's own programs; a file is not a folder.
            if ((!isMounted(d) && to.length) || (last && findFile(last))) complain(lineNo, 'Unable to change to: ' + args[0] + '.');
            else cwd[d] = to;
          }
        }
      } else if (U === 'DIR') {
        const at = cwd[drive];
        say(' Directory of ' + dirText(drive, at) + '\\.');
        if (isMounted(drive)) {
          const names = (at.length ? [] : ['A86.COM']).concat(list.map(f => (f.name + f.ext).toUpperCase()));
          const here = dirText(drive, at) + (at.length ? '\\' : '');
          Object.keys(built).forEach(k => { if (k.indexOf(here) === 0 && k.slice(here.length).indexOf('\\') === -1) names.push(k.slice(here.length)); });
          names.forEach(n => say(n));
        }
      } else if (U === 'CLS') {
        lines = [];
        continue;                                              // the next prompt goes at the top
      } else if (U === 'ECHO' || /^ECHO[.]$/i.test(cmd)) {
        say(args.join(' '));
      } else if (U === 'EXIT') {
        messages.push({ type: 'info', text: 'EXIT closes DOSBox, so the session ends here.', line: lineNo, file: batName, fi: batFi });
        exited = true;
        break;
      } else if (QUIET.has(U)) {
        /* nothing to show */
      } else {
        // A program: A86 in the drive's top folder, or a .COM A86 made.
        const t = target(cmd);
        const ext = t.ext.toUpperCase();
        const runnable = !ext || ext === '.COM' || ext === '.EXE';
        if (runnable && t.name === 'A86' && isMounted(t.drive) && !t.dirs.length) {
          a86(lineNo, args);
        } else {
          const key = dirText(t.drive, t.dirs) + (t.dirs.length ? '\\' : '') + t.name + '.COM';
          const prog = (!ext || ext === '.COM') ? built[key] : null;
          if (prog) started = prog;
          else complain(lineNo, 'Illegal command: ' + cmd + '.');
        }
      }
      if (!started) { say(''); }
      if (started) {
        const rest = src.slice(i + 1).some(l => l.trim() && !/^\s*(rem\b|::)/i.test(l));
        if (rest) {
          messages.push({ type: 'info', text: 'The lines after this one run in DOSBox once ' + started.comName
            + ' ends; here the session stops at the program.', line: lineNo, file: batName, fi: batFi });
        }
      }
    }

    if (started) return { lines, run: started, messages, status: null };
    if (!exited) say(prompt());
    const made = Object.keys(built).length;
    if (!problems) {
      messages.push({ type: 'info', text: made
        ? 'A86 made ' + Object.keys(built).map(k => built[k].comName).join(', ') + ', but no line runs it. End with its name, e.g. TEST.COM.'
        : 'No program was run. The session ends with the name of the .COM that A86 makes, e.g. TEST.COM.' });
    }
    return {
      lines, run: null, messages,
      status: problems
        ? { kind: 'error', text: 'Session stopped short · ' + problems + ' problem' + (problems === 1 ? '' : 's') }
        : { kind: 'done', text: 'Session ended · no program was run' }
    };
  }

  root.DosSession = { run, splitPath, welcome };
  if (typeof module === 'object' && module.exports) module.exports = root.DosSession;
})(typeof globalThis !== 'undefined' ? globalThis : this);
