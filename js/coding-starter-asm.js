/* ============================================================
   CODING-STARTER-ASM.JS — Assembly programs, the way class runs them
   ------------------------------------------------------------
   8086 assembly for the A86 assembler in DOSBox, written straight into the
   text screen at B800h (js/asm86.js is the machine, js/fg-dos.js the screen).

   Each program is two files to write from memory, both graded against their
   target when the attempt is finished:
     mount.bat  the DOSBox commands: MOUNT the folder, go to it, CD into the
                sources, A86 the .ASM, run the .COM. Run with it open plays
                that session (js/dos-session.js) and starts the program on it.
     test.asm   the program. Run with it open runs just the program.
   `lang: 'asm'` is what makes the attempt run them on the DOS screen and
   check them by assembling (practice.js practiceAsmRun / practiceAsmCheck).
   Comments (`;`) are never part of what is graded or measured (diff.js
   stripComments by file type), so the ones in a target are notes, not text
   to type.

   THE SET. Rolling Column is a section's exam as it was written. The rest
   are the same skills turned another way, the way another section's paper
   asks them: the other direction, a row instead of a column, a different
   wait, a different key, the column held in a variable, two at once, then
   the whole screen with a loop inside a loop. Every one is the exam's
   skeleton -- ES at B800h, a cell offset, a LOOP, PUSH/POP to carry a cell
   round, the INT 15h wait, the INT 16h key check, INT 20h -- so writing them
   is practising the exam.

   No tests: the program draws on the screen and runs until a key, so there
   is no output to compare. Check Code asks that the commands reach the
   program and that it assembles and runs; Finish grades by the target.
   The pack's verify tools load a fixed list of files and never see these.
   Tests: node tools/test-dos-session.js (assembles and runs every one, and
   checks each moves the screen the way its description says).
   ============================================================ */

/* The class's DOSBox session, as typed at the prompt. */
const CSA_MOUNT = [
  'MOUNT C C:\\a86',
  'C:',
  'CD FILES',
  '..\\A86.COM TEST.ASM',
  'TEST.COM',
  ''
].join('\n');

/* Rolls the 6th column of the screen down a row every 0.1 s until a key. */
const CSA_ROLL_COLUMN = [
  'mov ax, 0b800h',
  'mov es, ax',
  '',
  '; col dw 6 ; column var 6th character',
  '; shl col, 1',
  'mov bx, 5',
  'shl bx, 1',
  '',
  '',
  'inf_loop:',
  '    mov cx, 24',
  '    mov di, 3840',
  '    add di, bx',
  '    mov ax, [es:di]',
  '    push ax',
  '',
  '    shift_loop:',
  '    mov si, di',
  '    sub si, 160',
  '    mov ax, [es:si]',
  '    mov [es:di], ax',
  '    sub di, 160',
  '    loop shift_loop',
  '',
  '    pop ax',
  '    mov [es:di], ax',
  '',
  '    mov cx, 01h',
  '    mov dx, 86A0h',
  '    mov ah, 86h',
  '    int 15h',
  '',
  '    mov ah, 01h',
  '    int 16h',
  '    jz inf_loop',
  '',
  '',
  'mov ah, 00h',
  'int 16h',
  'int 20h',
  ''
].join('\n');

/* ── The pieces every program shares ─────────────────────────
   Written once so the thirteen read alike: the same opening, the same wait,
   the same key check, the same ending -- the exam's, line for line. */
const CSA_START = ['mov ax, 0b800h', 'mov es, ax', ''];
/* INT 15h AH=86h waits CX:DX microseconds. */
function _csaWait(cx, dx) {
  return ['    mov cx, ' + cx, '    mov dx, ' + dx, '    mov ah, 86h', '    int 15h', ''];
}
const CSA_KEY_LOOP = ['    mov ah, 01h', '    int 16h', '    jz inf_loop', ''];
const CSA_END = ['mov ah, 00h', 'int 16h', 'int 20h'];
/* A list of lines (and lists of lines) as one source, ending in a newline. */
function _csaLines() {
  const out = [];
  for (let i = 0; i < arguments.length; i++) {
    const a = arguments[i];
    if (Array.isArray(a)) a.forEach(x => out.push(x)); else out.push(a);
  }
  return out.join('\n') + '\n';
}

/* Column 5 (the 6th) rolled down: the exam's loop body. */
const CSA_DOWN_BODY = [
  '    mov cx, 24',
  '    mov di, 3840',
  '    add di, bx',
  '    mov ax, [es:di]',
  '    push ax',
  '',
  '    shift_loop:',
  '    mov si, di',
  '    sub si, 160',
  '    mov ax, [es:si]',
  '    mov [es:di], ax',
  '    sub di, 160',
  '    loop shift_loop',
  '',
  '    pop ax',
  '    mov [es:di], ax',
  ''
];

/** One Assembly program: its DOSBox commands and its source, both written from memory. */
function _csaProgram(p, parentId) {
  const files = [
    { id: 'starter-' + p.id + '-f1', name: 'mount', ext: '.bat', starterCode: '', code: p.mount },
    { id: 'starter-' + p.id + '-f2', name: p.file, ext: '.asm', starterCode: '', code: p.source }
  ];
  return {
    id: 'starter-' + p.id,
    title: p.title,
    alias: p.alias,
    lang: 'asm',
    parentId: parentId,
    coverDescription: p.cover,
    description: p.description,
    tags: p.tags,
    difficulty: p.difficulty,
    createdAt: 1700000000000,
    variants: [{
      id: 'starter-' + p.id + '-v1',
      name: 'A86',
      description: '',
      starterCode: '',
      code: files[0].code,
      activeFileIndex: 0,
      lockStarter: false,
      files: files,
      hints: p.hints,
      samples: [],
      tests: [],
      minRequirements: []
    }]
  };
}

/* What every description says about mount.bat after the first. */
const CSA_MOUNT_NOTE = '<strong>mount.bat</strong> is the same DOSBox session as always: '
  + '<code>MOUNT C C:\\a86</code>, <code>C:</code>, <code>CD FILES</code>, '
  + '<code>..\\A86.COM TEST.ASM</code>, <code>TEST.COM</code>.<br><br>';
const CSA_RUN_NOTE = 'Run with <strong>mount.bat</strong> open plays the DOSBox session and starts the program on '
  + 'it; with <strong>test.asm</strong> open it runs just the program. Click the DOS screen and press a key to stop it.';
const CSA_TAGS = ['assembly', 'a86', 'dosbox', 'video memory'];

const CSA_PROGRAMS = [
  {
    id: 'asm-roll-column',
    title: 'Rolling Column',
    alias: 'Rolling column',
    file: 'test',
    mount: CSA_MOUNT,
    source: CSA_ROLL_COLUMN,
    difficulty: 'medium',
    tags: ['assembly', 'a86', 'dosbox', 'video memory', 'int 15h', 'int 16h'],
    cover: 'Mount DOSBox, assemble with A86, and roll the 6th column of the screen down one row '
      + 'every 0.1 s until a key is pressed.',
    description:
      'Two files to write from memory.<br><br>'
      + '<strong>mount.bat</strong> is the DOSBox session, in order: mount the folder <code>C:\\a86</code> as '
      + 'drive C, go to drive C, go into <code>FILES</code>, assemble <code>TEST.ASM</code> with '
      + '<code>..\\A86.COM</code> (A86 sits one folder up), then run <code>TEST.COM</code>.<br><br>'
      + '<strong>test.asm</strong> rolls the 6th column of the text screen down one row every 0.1 s, the '
      + 'bottom character wrapping back to the top, until a key is pressed:'
      + '<ul>'
      + '<li><code>ES</code> = <code>0B800h</code>, the text screen. A cell is 2 bytes (character, colour), '
      + 'so column 5 starts at byte <code>5 × 2</code>: <code>mov bx, 5</code>, <code>shl bx, 1</code>.</li>'
      + '<li>Start on the bottom row: <code>DI = 3840 + BX</code> (row 24 × 160 bytes a row), and push that cell.</li>'
      + '<li>24 times (<code>LOOP</code> counts <code>CX</code> down): copy the cell one row up '
      + '(<code>SI = DI − 160</code>) into <code>DI</code>, then move <code>DI</code> up a row.</li>'
      + '<li>Pop the saved cell into the top row.</li>'
      + '<li>Wait: <code>INT 15h</code> with <code>AH = 86h</code> sleeps <code>CX:DX</code> microseconds, '
      + '<code>0001:86A0h</code> = 100,000 µs = 0.1 s.</li>'
      + '<li><code>INT 16h</code> with <code>AH = 01h</code> looks for a key without waiting. None '
      + '(<code>ZF</code> set): go round again. A key: <code>AH = 00h</code> takes it and '
      + '<code>INT 20h</code> ends the program.</li>'
      + '</ul>'
      + 'Run with <strong>mount.bat</strong> open plays the whole DOSBox session and starts the program on '
      + 'it; with <strong>test.asm</strong> open it runs just the program. Click the DOS screen and press '
      + 'a key to stop it.',
    hints: [
      'MOUNT takes the drive letter first, then the Windows folder: MOUNT C C:\\a86',
      'A86.COM is in C:\\ and you are in C:\\FILES, so it is ..\\A86.COM',
      'A text cell is two bytes, so column 5 starts at byte 10: mov bx, 5 then shl bx, 1',
      'Row 24 starts 24 × 160 = 3840 bytes in',
      'CX:DX is the wait in microseconds: 0001:86A0h is 100,000, a tenth of a second'
    ]
  },

  {
    id: 'asm-roll-column-up',
    title: 'Rolling Column Up',
    alias: 'Column up',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'mov bx, 5',
      'shl bx, 1',
      '',
      'inf_loop:',
      '    mov cx, 24',
      '    mov di, bx          ; start on the top row this time',
      '    mov ax, [es:di]',
      '    push ax',
      '',
      '    shift_loop:',
      '    mov si, di',
      '    add si, 160',
      '    mov ax, [es:si]',
      '    mov [es:di], ax',
      '    add di, 160',
      '    loop shift_loop',
      '',
      '    pop ax',
      '    mov [es:di], ax',
      '',
      _csaWait('01h', '86A0h'), CSA_KEY_LOOP, CSA_END),
    difficulty: 'medium',
    tags: CSA_TAGS.concat(['loop', 'push/pop']),
    cover: 'Rolling Column the other way: the 6th column rolls UP a row every 0.1 s, the top character '
      + 'wrapping to the bottom, until a key.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> rolls the 6th column of the screen <em>up</em> one row every 0.1 s. The '
      + 'top character wraps round to the bottom row. A key ends it.'
      + '<ul>'
      + '<li>Same column as the exam: <code>mov bx, 5</code>, <code>shl bx, 1</code>.</li>'
      + '<li>Start on the <em>top</em> row, <code>DI = BX</code>, and push that cell: it is the one that falls off.</li>'
      + '<li>24 times: copy the cell one row <em>down</em> (<code>SI = DI + 160</code>) into <code>DI</code>, '
      + 'then move <code>DI</code> down a row (<code>add di, 160</code>).</li>'
      + '<li>The loop leaves <code>DI</code> on the bottom row: pop the saved cell there.</li>'
      + '<li>Wait 0.1 s, check for a key, round again.</li>'
      + '</ul>'
      + 'Compared with Rolling Column only the direction changes: start at the other end, and every '
      + '<code>sub … 160</code> becomes <code>add … 160</code>.<br><br>' + CSA_RUN_NOTE,
    hints: [
      'The top cell of column 5 is at offset BX itself (row 0)',
      'Copy from the row below: mov si, di then add si, 160',
      'After 24 steps DI is on row 24, the bottom row, which is where the saved top cell goes',
      'The wait and the key check are the exam\'s, unchanged'
    ]
  },

  {
    id: 'asm-half-second',
    title: 'Half-Second Column',
    alias: 'Slower column',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'mov bx, 9           ; the 10th column',
      'shl bx, 1',
      '',
      'inf_loop:',
      CSA_DOWN_BODY,
      _csaWait('07h', '0A120h'), CSA_KEY_LOOP, CSA_END),
    difficulty: 'easy',
    tags: CSA_TAGS.concat(['int 15h']),
    cover: 'Roll the 10th column down, but once every half second: work out the new CX:DX for INT 15h.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> rolls the <strong>10th</strong> column down one row every '
      + '<strong>0.5 s</strong> until a key. The loop is the exam\'s; the column and the wait change.'
      + '<ul>'
      + '<li>The 10th column is column 9 (they count from 0): <code>mov bx, 9</code>, <code>shl bx, 1</code>.</li>'
      + '<li><code>INT 15h</code>, <code>AH = 86h</code> waits <code>CX:DX</code> microseconds. Half a second is '
      + '500,000 µs = <code>7A120h</code>, so <code>CX = 07h</code> (the high word) and <code>DX = 0A120h</code> '
      + '(the low word).</li>'
      + '<li>A86 reads a number starting with a letter as a name, so <code>A120h</code> needs a 0 in front: '
      + '<code>0A120h</code>.</li>'
      + '</ul>'
      + 'For reference: 0.1 s is <code>01h:86A0h</code>, 1 s is <code>0Fh:4240h</code>.<br><br>' + CSA_RUN_NOTE,
    hints: [
      'Columns count from 0, so the 10th is column 9',
      '500,000 in hex is 7A120h: CX takes 0007h, DX takes A120h',
      'Write it 0A120h: a hex number must start with a digit'
    ]
  },

  {
    id: 'asm-column-variable',
    title: 'Column in a Variable',
    alias: 'col dw',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'mov bx, col         ; the column comes from the variable',
      'shl bx, 1',
      '',
      'inf_loop:',
      CSA_DOWN_BODY,
      _csaWait('01h', '86A0h'), CSA_KEY_LOOP, CSA_END,
      '',
      'col dw 5            ; after int 20h, where it is never run'),
    difficulty: 'medium',
    tags: CSA_TAGS.concat(['variables', 'dw']),
    cover: 'The exam\'s commented-out idea done properly: keep the column in a variable, col dw 5, and roll it.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> is Rolling Column with the column kept in a <strong>variable</strong> '
      + 'instead of typed into <code>mov bx, 5</code> &mdash; the <code>; col dw 6</code> idea left commented '
      + 'out in the exam.'
      + '<ul>'
      + '<li>Declare it as a word: <code>col dw 5</code> (the 6th column is column 5).</li>'
      + '<li>It goes <em>after</em> <code>int 20h</code>. A .COM runs from its first byte, so a variable '
      + 'at the top would be run as if it were instructions.</li>'
      + '<li>In A86 a variable\'s name means its contents: <code>mov bx, col</code> loads 5. Then '
      + '<code>shl bx, 1</code> as before.</li>'
      + '<li>The rest is the exam\'s loop, wait and key check.</li>'
      + '</ul>'
      + 'Change the 5 and the program rolls another column; nothing else moves.<br><br>' + CSA_RUN_NOTE,
    hints: [
      'col dw 5 declares a 16-bit variable holding 5',
      'Put it below int 20h: data in front of the code would be executed',
      'mov bx, col reads the value of col in A86',
      'Double it for the byte offset: shl bx, 1'
    ]
  },

  {
    id: 'asm-quit-on-q',
    title: 'Stop on Q',
    alias: 'Only Q stops it',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'mov bx, 5',
      'shl bx, 1',
      '',
      'inf_loop:',
      CSA_DOWN_BODY,
      _csaWait('01h', '86A0h'),
      '    mov ah, 01h',
      '    int 16h',
      '    jz inf_loop',
      '',
      '    mov ah, 00h         ; take the key',
      '    int 16h',
      "    cmp al, 'q'",
      '    jne inf_loop        ; any other key: keep rolling',
      '',
      'int 20h'),
    difficulty: 'medium',
    tags: CSA_TAGS.concat(['int 16h', 'cmp']),
    cover: 'Rolling Column that ignores every key but q: take the key, compare it, and only then end.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> rolls the 6th column down every 0.1 s, like the exam, but only the '
      + '<strong>q</strong> key stops it. Any other key is taken and the column keeps rolling.'
      + '<ul>'
      + '<li><code>AH = 01h</code>, <code>INT 16h</code>: no key (<code>ZF</code> set) means go round again, as before.</li>'
      + '<li>A key is waiting: <code>AH = 00h</code>, <code>INT 16h</code> takes it, with its character in '
      + '<code>AL</code>.</li>'
      + '<li><code>cmp al, \'q\'</code>, then <code>jne inf_loop</code>: not q, keep going. The key is used up '
      + 'either way, so the next check starts clean.</li>'
      + '<li>Fall through to <code>int 20h</code> only on q.</li>'
      + '</ul>'
      + CSA_RUN_NOTE.replace('press a key', 'press q'),
    hints: [
      'Take the key inside the loop: mov ah, 00h then int 16h puts it in AL',
      "Compare the character: cmp al, 'q'",
      'jne inf_loop sends every other key back to rolling',
      'Only q reaches int 20h'
    ]
  },

  {
    id: 'asm-roll-row-right',
    title: 'Rolling Row Right',
    alias: 'Row right',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'mov ax, 1           ; row 1, the 2nd row',
      'mov bx, 160',
      'mul bx',
      'mov bx, ax          ; BX = where the row starts',
      '',
      'inf_loop:',
      '    mov cx, 79',
      '    mov di, 158         ; the last cell of the row',
      '    add di, bx',
      '    mov ax, [es:di]',
      '    push ax',
      '',
      '    shift_loop:',
      '    mov si, di',
      '    sub si, 2',
      '    mov ax, [es:si]',
      '    mov [es:di], ax',
      '    sub di, 2',
      '    loop shift_loop',
      '',
      '    pop ax',
      '    mov [es:di], ax',
      '',
      _csaWait('01h', '86A0h'), CSA_KEY_LOOP, CSA_END),
    difficulty: 'medium',
    tags: CSA_TAGS.concat(['loop', 'mul']),
    cover: 'Turn the exam sideways: the 2nd row rolls one cell to the right every 0.1 s, the last '
      + 'character wrapping to the front.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> rolls the <strong>2nd row</strong> of the screen one cell to the right every '
      + '0.1 s. The character in the last column wraps round to the first. A key ends it.'
      + '<ul>'
      + '<li>A row is 160 bytes, so row 1 starts at <code>1 × 160</code>: <code>mov ax, 1</code>, '
      + '<code>mov bx, 160</code>, <code>mul bx</code> (AX = AX × BX), <code>mov bx, ax</code>.</li>'
      + '<li>Start on the <em>last</em> cell, <code>DI = BX + 158</code> (column 79 × 2), and push it.</li>'
      + '<li>79 times: copy the cell to the left (<code>SI = DI − 2</code>) into <code>DI</code>, then move '
      + '<code>DI</code> left one cell (<code>sub di, 2</code>).</li>'
      + '<li>Pop the saved cell into the first column.</li>'
      + '</ul>'
      + 'In a column you step 160 bytes a row; along a row you step 2 bytes a cell, and a row has 80 '
      + 'cells, so 79 moves.<br><br>' + CSA_RUN_NOTE,
    hints: [
      'Along a row the next cell is 2 bytes on, not 160',
      'The last cell of a row is 79 × 2 = 158 bytes from its start',
      'mul bx multiplies AX by BX and leaves the answer in AX (and DX)',
      '80 cells means 79 moves, then the saved one goes in front'
    ]
  },

  {
    id: 'asm-roll-row-left',
    title: 'Rolling Row Left',
    alias: 'Row left',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'mov ax, 1           ; row 1, the 2nd row',
      'mov bx, 160',
      'mul bx',
      'mov bx, ax',
      '',
      'inf_loop:',
      '    mov cx, 79',
      '    mov di, bx          ; the first cell of the row',
      '    mov ax, [es:di]',
      '    push ax',
      '',
      '    shift_loop:',
      '    mov si, di',
      '    add si, 2',
      '    mov ax, [es:si]',
      '    mov [es:di], ax',
      '    add di, 2',
      '    loop shift_loop',
      '',
      '    pop ax',
      '    mov [es:di], ax',
      '',
      _csaWait('01h', '86A0h'), CSA_KEY_LOOP, CSA_END),
    difficulty: 'medium',
    tags: CSA_TAGS.concat(['loop', 'mul']),
    cover: 'A ticker: the 2nd row scrolls left one cell every 0.1 s, the first character wrapping to the end.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> scrolls the <strong>2nd row</strong> one cell to the <em>left</em> every '
      + '0.1 s, like a news ticker. The first character wraps round to the last column. A key ends it.'
      + '<ul>'
      + '<li>Row 1 starts at <code>1 × 160</code>: <code>mov ax, 1</code>, <code>mov bx, 160</code>, '
      + '<code>mul bx</code>, <code>mov bx, ax</code>.</li>'
      + '<li>Start on the <em>first</em> cell, <code>DI = BX</code>, and push it.</li>'
      + '<li>79 times: copy the cell to the right (<code>SI = DI + 2</code>) into <code>DI</code>, then '
      + '<code>add di, 2</code>.</li>'
      + '<li>The loop leaves <code>DI</code> on the last cell: pop the saved one there.</li>'
      + '</ul>' + CSA_RUN_NOTE,
    hints: [
      'The first cell of row 1 is at offset 160',
      'Copy from the right: mov si, di then add si, 2',
      'After 79 moves DI is on column 79, where the saved first cell goes'
    ]
  },

  {
    id: 'asm-walking-star',
    title: 'Walking Star',
    alias: 'Moving star',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'mov di, 1920        ; row 12 (12 x 160)',
      '',
      'inf_loop:',
      "    mov b[es:di], '*'",
      '',
      _csaWait('01h', '86A0h'),
      "    mov b[es:di], ' '   ; rub it out",
      '    add di, 2',
      '    cmp di, 2080        ; past the end of row 12?',
      '    jne same_row',
      '    mov di, 1920',
      '    same_row:',
      '',
      CSA_KEY_LOOP, CSA_END),
    difficulty: 'medium',
    tags: CSA_TAGS.concat(['cmp', 'jne', 'b[]']),
    cover: 'A * walks along row 12, one cell every 0.1 s, and starts again from the left when it reaches the end.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> moves a <code>*</code> along <strong>row 12</strong> (the 13th row), one '
      + 'cell every 0.1 s. At the right edge it starts again from the left. A key ends it.'
      + '<ul>'
      + '<li>Row 12 starts at <code>12 × 160 = 1920</code>: <code>mov di, 1920</code>.</li>'
      + '<li>Draw it: <code>mov b[es:di], \'*\'</code>. <code>b[...]</code> writes one byte, the character, '
      + 'and leaves the colour byte alone.</li>'
      + '<li>Wait 0.1 s, then rub it out with <code>\' \'</code> and step <code>DI</code> on by 2.</li>'
      + '<li>Row 13 starts at 2080, so <code>cmp di, 2080</code>: equal means the star walked off the end, '
      + 'so put <code>DI</code> back to 1920. <code>jne same_row</code> skips that otherwise.</li>'
      + '<li>Then the exam\'s key check.</li>'
      + '</ul>' + CSA_RUN_NOTE,
    hints: [
      'Row 12 starts 12 × 160 = 1920 bytes in, and row 13 at 2080',
      "mov b[es:di], '*' writes just the character byte",
      'Rub out the old star before moving: a space in the same cell',
      'cmp di, 2080 then jne skips the reset until the star reaches the end'
    ]
  },

  {
    id: 'asm-colour-row',
    title: 'Colour Cycle Row',
    alias: 'Colour row',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'inf_loop:',
      '    mov cx, 80',
      '    mov di, 161         ; the colour byte of row 1, column 0',
      '',
      '    colour_loop:',
      '    mov al, [es:di]',
      '    inc al',
      '    and al, 0Fh         ; keep the background black',
      '    mov [es:di], al',
      '    add di, 2',
      '    loop colour_loop',
      '',
      _csaWait('01h', '86A0h'), CSA_KEY_LOOP, CSA_END),
    difficulty: 'easy',
    tags: CSA_TAGS.concat(['attribute byte', 'and']),
    cover: 'Leave the characters where they are and change their colour: the 2nd row runs through the 16 colours.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> changes the <strong>colour</strong> of the whole 2nd row every 0.1 s, '
      + 'stepping it through the 16 text colours, until a key. The characters do not move.'
      + '<ul>'
      + '<li>Each cell is a character byte then a <em>colour</em> byte, so the colour of row 1, column 0 '
      + 'is at <code>160 + 1 = 161</code>.</li>'
      + '<li>80 times: read the colour byte, <code>inc al</code>, keep only the low 4 bits with '
      + '<code>and al, 0Fh</code> (the high 4 are the background), write it back, and step 2 bytes on.</li>'
      + '<li>Wait 0.1 s and check for a key.</li>'
      + '</ul>'
      + 'Colour 0 is black on black, so the row disappears for one tick in every 16.<br><br>' + CSA_RUN_NOTE,
    hints: [
      'The colour byte is the odd one: offset 161 for row 1, column 0',
      'Step 2 bytes to the next cell\'s colour',
      'and al, 0Fh keeps the foreground colour and clears the background',
      'Byte-sized: use AL, not AX'
    ]
  },

  {
    id: 'asm-swap-columns',
    title: 'Swap Two Columns',
    alias: 'Swap columns',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'mov bx, 5',
      'shl bx, 1',
      '',
      'inf_loop:',
      '    mov cx, 25',
      '    mov di, bx',
      '',
      '    swap_loop:',
      '    mov si, di',
      '    add si, 2           ; the 7th column, next to it',
      '    mov ax, [es:di]',
      '    push ax',
      '    mov ax, [es:si]',
      '    mov [es:di], ax',
      '    pop ax',
      '    mov [es:si], ax',
      '    add di, 160',
      '    loop swap_loop',
      '',
      _csaWait('0Fh', '4240h'), CSA_KEY_LOOP, CSA_END),
    difficulty: 'medium',
    tags: CSA_TAGS.concat(['push/pop', 'int 15h']),
    cover: 'Once a second, the 6th and 7th columns trade places, top to bottom, until a key.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> swaps the <strong>6th and 7th columns</strong>, all 25 rows, once a '
      + '<strong>second</strong>, until a key. They trade back and forth.'
      + '<ul>'
      + '<li>Column 5 is at <code>BX = 5 × 2</code>; the column beside it is 2 bytes on.</li>'
      + '<li>25 times, from the top row down: <code>SI = DI + 2</code>; push the cell at <code>DI</code>, copy '
      + '<code>SI</code>\'s cell over it, pop the saved one into <code>SI</code>. Then '
      + '<code>add di, 160</code>.</li>'
      + '<li>Every row is visited, so it is 25, not 24: nothing wraps round here.</li>'
      + '<li>One second is 1,000,000 µs = <code>0F4240h</code>: <code>CX = 0Fh</code>, <code>DX = 4240h</code>.</li>'
      + '</ul>' + CSA_RUN_NOTE,
    hints: [
      'PUSH/POP is the third hand: push one cell, copy the other over it, pop into the other',
      'All 25 rows are swapped, so CX starts at 25',
      'One second: 1,000,000 = 0F4240h, so CX = 0Fh and DX = 4240h'
    ]
  },

  {
    id: 'asm-zipper',
    title: 'Zipper',
    alias: 'Two columns, opposite ways',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'mov bx, 5',
      'shl bx, 1',
      '',
      'inf_loop:',
      '    mov cx, 24          ; the 6th column rolls down',
      '    mov di, 3840',
      '    add di, bx',
      '    mov ax, [es:di]',
      '    push ax',
      '',
      '    down_loop:',
      '    mov si, di',
      '    sub si, 160',
      '    mov ax, [es:si]',
      '    mov [es:di], ax',
      '    sub di, 160',
      '    loop down_loop',
      '',
      '    pop ax',
      '    mov [es:di], ax',
      '',
      '    mov cx, 24          ; the 7th column rolls up',
      '    mov di, bx',
      '    add di, 2',
      '    mov ax, [es:di]',
      '    push ax',
      '',
      '    up_loop:',
      '    mov si, di',
      '    add si, 160',
      '    mov ax, [es:si]',
      '    mov [es:di], ax',
      '    add di, 160',
      '    loop up_loop',
      '',
      '    pop ax',
      '    mov [es:di], ax',
      '',
      _csaWait('01h', '86A0h'), CSA_KEY_LOOP, CSA_END),
    difficulty: 'hard',
    tags: CSA_TAGS.concat(['loop', 'push/pop']),
    cover: 'Two columns side by side, rolling opposite ways: the 6th down and the 7th up, every 0.1 s.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> rolls the <strong>6th column down</strong> and the <strong>7th column up</strong>, '
      + 'one row every 0.1 s, until a key. Side by side they look like a zip.'
      + '<ul>'
      + '<li>One <code>inf_loop</code> with two rolls in it, one after the other, then the wait and the key check once.</li>'
      + '<li>Down, the exam\'s: start at <code>3840 + BX</code>, copy from 160 above, <code>sub di, 160</code>.</li>'
      + '<li>Up, for the column beside it: start at <code>BX + 2</code> on the top row, copy from 160 below, '
      + '<code>add di, 160</code>.</li>'
      + '<li>Each loop needs a label of its own (<code>down_loop</code>, <code>up_loop</code>) and its own '
      + '<code>mov cx, 24</code>: the first <code>LOOP</code> leaves <code>CX</code> at 0.</li>'
      + '</ul>' + CSA_RUN_NOTE,
    hints: [
      'Two rolls in one inf_loop: down first, then up',
      'LOOP leaves CX at 0, so load 24 again before the second loop',
      'The 7th column is BX + 2',
      'Two loops, two labels: down_loop and up_loop'
    ]
  },

  {
    id: 'asm-roll-screen-down',
    title: 'Rolling Screen Down',
    alias: 'Every column down',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'inf_loop:',
      '    mov bx, 0           ; column 0',
      '    mov cx, 80          ; 80 columns',
      '',
      '    col_loop:',
      '    push cx             ; keep the column count',
      '    mov cx, 24',
      '    mov di, 3840',
      '    add di, bx',
      '    mov ax, [es:di]',
      '    push ax',
      '',
      '    shift_loop:',
      '    mov si, di',
      '    sub si, 160',
      '    mov ax, [es:si]',
      '    mov [es:di], ax',
      '    sub di, 160',
      '    loop shift_loop',
      '',
      '    pop ax',
      '    mov [es:di], ax',
      '    add bx, 2           ; next column',
      '    pop cx',
      '    loop col_loop',
      '',
      _csaWait('01h', '86A0h'), CSA_KEY_LOOP, CSA_END),
    difficulty: 'hard',
    tags: CSA_TAGS.concat(['nested loop', 'push/pop']),
    cover: 'The exam\'s roll for every column at once: the whole screen scrolls down a row every 0.1 s, the bottom row wrapping to the top.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> rolls <strong>every column</strong> down one row every 0.1 s, so the whole '
      + 'screen scrolls down, the bottom row wrapping round to the top. A key ends it.'
      + '<ul>'
      + '<li>The exam\'s roll is the inside of a second loop that runs it for column 0 to 79: '
      + '<code>BX</code> starts at 0 and goes up by 2 after each column.</li>'
      + '<li>Both loops count with <code>CX</code>. Push the outer count before <code>mov cx, 24</code> and pop '
      + 'it back before <code>loop col_loop</code>.</li>'
      + '<li>The pushes nest: <code>push cx</code>, <code>push ax</code> … <code>pop ax</code>, <code>pop cx</code>. '
      + 'The last one pushed comes off first.</li>'
      + '</ul>' + CSA_RUN_NOTE,
    hints: [
      'Wrap the exam\'s roll in a loop over the 80 columns',
      'BX is the column offset: start at 0, add 2 after each column',
      'Save the outer CX with push cx before the inner mov cx, 24',
      'Pop in reverse order: pop ax for the cell, then pop cx for the count'
    ]
  },

  {
    id: 'asm-roll-screen-left',
    title: 'Rolling Screen Left',
    alias: 'Every row left',
    file: 'test',
    mount: CSA_MOUNT,
    source: _csaLines(CSA_START,
      'inf_loop:',
      '    mov bx, 0           ; row 0',
      '    mov cx, 25          ; 25 rows',
      '',
      '    row_loop:',
      '    push cx',
      '    mov cx, 79',
      '    mov di, bx',
      '    mov ax, [es:di]',
      '    push ax',
      '',
      '    shift_loop:',
      '    mov si, di',
      '    add si, 2',
      '    mov ax, [es:si]',
      '    mov [es:di], ax',
      '    add di, 2',
      '    loop shift_loop',
      '',
      '    pop ax',
      '    mov [es:di], ax',
      '    add bx, 160         ; next row',
      '    pop cx',
      '    loop row_loop',
      '',
      _csaWait('01h', '86A0h'), CSA_KEY_LOOP, CSA_END),
    difficulty: 'hard',
    tags: CSA_TAGS.concat(['nested loop', 'push/pop']),
    cover: 'Every row rolls left one cell every 0.1 s, so the whole screen scrolls sideways, wrapping round.',
    description:
      CSA_MOUNT_NOTE
      + '<strong>test.asm</strong> rolls <strong>every row</strong> one cell to the left every 0.1 s: the whole '
      + 'screen slides sideways, the first column wrapping round to the last. A key ends it.'
      + '<ul>'
      + '<li>Rolling Row Left is the inside; the outside runs it for row 0 to 24, <code>BX</code> going up '
      + 'by 160 a row.</li>'
      + '<li>Outer count 25, inner count 79, both in <code>CX</code>: <code>push cx</code> before the inner '
      + 'loop, <code>pop cx</code> before <code>loop row_loop</code>.</li>'
      + '<li>No <code>mul</code> needed: <code>BX</code> starts at 0 and the next row is always 160 on.</li>'
      + '</ul>' + CSA_RUN_NOTE,
    hints: [
      'Wrap Rolling Row Left in a loop over the 25 rows',
      'BX is the row\'s start: 0, then add 160 after each row',
      'push cx / pop cx keeps the row count safe from the inner LOOP'
    ]
  }
];

function codingStarterAssembly() {
  return {
    nodes: [
      { id: 'starter-folder-asm', type: 'folder', name: 'Assembly · A86 in DOSBox',
        parentId: null, scope: 'challenge', order: 2 }
    ],
    challenges: CSA_PROGRAMS.map(p => _csaProgram(p, 'starter-folder-asm'))
  };
}
