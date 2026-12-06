/* ============================================================
   CODING-STARTER-PROGRESSIVE.JS — Final Boss > Progressive
   ------------------------------------------------------------
   A game of levels from "what is a node" to the Finals exam itself, one
   line or block at a time. Nine worlds, each a subfolder (World 9: the
   real Finals' three items); every level is one
   program of two files, the exam's shape: main.c (main and the provided
   functions locked, the function to write open, LEVEL NOTES at the top) and a
   read-only header. World 9 is laid out as the real exam is instead: its tabs,
   its files, the function written in the exam's own file (writeFile). Every
   level carries guided TASKS (js/guided-tasks.js):
   the attempt's Tasks tab walks through the lines in order, and the tutor
   says what each line is for and what is still missing.

   The levels are written in tools/progressive/w*.js and built by
   tools/build-progressive.js, which compiles and tests every one and checks
   that each task is a real step (CSPG_LEVELS, in
   coding-starter-progressive-files.js). After a change there:
   node tools/build-progressive.js, then node tools/verify-pack.js .
   ============================================================ */

const CSPG_WORLDS = [
  { id: 1, name: 'Read the Map',                from: 1,  to: 10 },
  { id: 2, name: 'temp',                        from: 11, to: 20 },
  { id: 3, name: 'trav, the walker',            from: 21, to: 32 },
  { id: 4, name: 'trav², the pointer to the link', from: 33, to: 46 },
  { id: 5, name: 'Cutting nodes',               from: 47, to: 62 },
  { id: 6, name: 'Decide',                      from: 63, to: 74 },
  { id: 7, name: 'Exam patterns',               from: 75, to: 88 },
  { id: 8, name: 'Boss rush',                   from: 89, to: 100 },
  { id: 9, name: 'The real Finals',             from: 101, to: 108 }
];

const _cspgEsc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* LEVEL NOTES as paragraphs: lines joined, a blank line between paragraphs. */
function _cspgNotesHtml(notes) {
  return String(notes || '').split(/\n\s*\n/).map(p => _cspgEsc(p.replace(/\s*\n\s*/g, ' ').trim()))
    .filter(Boolean).join('<br><br>');
}

function _cspgDescribe(l) {
  const w = CSPG_WORLDS.find(x => x.id === l.world) || { id: l.world, name: '' };
  const fns = (l.write || []).map(f => '<code>' + _cspgEsc(f) + '()</code>');
  const total = typeof CSPG_LEVELS !== 'undefined' ? CSPG_LEVELS.length : 100;
  return '<strong>Level ' + l.n + ' of ' + total + '</strong> · World ' + w.id + ': ' + _cspgEsc(w.name)
    + (l.boss ? ' · <strong>BOSS</strong>' : '') + '<br><br>'
    + _cspgNotesHtml(l.notes) + '<br><br>'
    + (l.writeFile
      // World 9: the exam's own tabs. The helpers it keeps hidden sit at the end of main.c.
      ? '<strong>Write:</strong> ' + fns.join(' and ') + ' in <code>' + _cspgEsc(l.writeFile) + '</code>, the exam\'s own file. '
        + 'The tabs are the exam\'s; everything else is given and locked, and the helpers the exam keeps hidden are at the end of <code>main.c</code>. '
      : '<strong>Write:</strong> ' + fns.join(' and ') + ' in the student area of <code>main.c</code>. '
        + 'Everything else is given and locked; <code>' + _cspgEsc(l.header) + '</code> is read-only. ')
    + 'Single Entry, Single Exit: no <strong>break</strong>, and no <strong>return</strong> before the end.'
    + (l.memcount ? ' A memory counter is on: every node you malloc must be freed by the end.' : '')
    + ((l.tasks || []).length
      ? '<br><br><strong>Tasks</strong> (the Tasks tab checks each one in order):<br>'
        + l.tasks.map((t, i) => (i + 1) + '. ' + _cspgEsc(t.title)).join('<br>')
      : '<br><br><strong>No tasks on this level:</strong> it is the real thing.');
}

function _cspgSamples(tests) {
  return (tests || []).slice(0, 3).map((t, i) => ({
    title: 'Sample ' + (i + 1),
    content: 'Input:\n' + String(t.stdin || '').replace(/\s+$/, '') + '\n'
           + 'Output:\n' + String(t.expected || '').replace(/\s+$/, '')
  }));
}

function _cspgProgram(l) {
  const id = 'starter-' + l.id;
  const first = l.files[0] || { starterCode: '', code: '' };
  const v = {
    // A level laid out again (World 9, the exam's tabs) is a new variant, so a draft of the
    // old layout stays with the old one.
    id: id + '-v' + (l.ver || 1),
    name: 'C',
    description: '',
    starterCode: first.starterCode,
    code: first.code,
    activeFileIndex: l.active || 0,
    lockStarter: true,
    files: l.files.map((f, i) => ({
      id: id + '-f' + (i + 1),
      name: f.name, ext: f.ext,
      starterCode: f.starterCode, code: f.code,
      locked: f.starterCode === f.code
    })),
    samples: _cspgSamples(l.tests),
    tests: l.tests,
    minRequirements: (l.reqs || ['pointer', 'function']).map(t => ({ type: t }))
  };
  if ((l.tasks || []).length) {
    v.tasks = l.tasks;
    v.taskSettings = Object.assign({}, l.taskSettings, {
      intro: (l.taskSettings && l.taskSettings.intro) || ('Level ' + l.n + ': ' + l.name + '. ' + l.tasks.length + ' tasks.')
    });
  }
  return {
    id: id,
    title: l.title,
    parentId: 'starter-folder-pg-w' + l.world,
    description: _cspgDescribe(l),
    createdAt: 1700000000000,
    variants: [v]
  };
}

function codingStarterProgressive() {
  const levels = typeof CSPG_LEVELS !== 'undefined' ? CSPG_LEVELS : [];
  const worlds = CSPG_WORLDS.filter(w => levels.some(l => l.world === w.id));
  const nodes = [{ id: 'starter-folder-pg', type: 'folder', name: 'Progressive', parentId: 'starter-folder-fb',
                   scope: 'challenge', order: -1 }]
    .concat(worlds.map(w => ({ id: 'starter-folder-pg-w' + w.id, type: 'folder', name: w.id + ' · ' + w.name,
                               parentId: 'starter-folder-pg', scope: 'challenge', order: w.id })));
  return { nodes: nodes, challenges: levels.map(_cspgProgram) };
}
