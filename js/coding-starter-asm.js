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

   No tests: the program draws on the screen and runs until a key, so there
   is no output to compare. Check Code asks that the commands reach the
   program and that it assembles and runs; Finish grades by the target.
   The pack's verify tools load a fixed list of files and never see these.
   Tests: node tools/test-dos-session.js (assembles and runs every one).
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
