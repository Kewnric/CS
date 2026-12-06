/* ============================================================
   NOTEBOOK-STARTER.JS — ready-made notebooks for the Notes Library
   ------------------------------------------------------------
   The package button in the Notes Library header adds a pack as an ordinary
   notebook in a "Starter pack" folder, then opens it, so it is taken in the
   normal Notebook attempt. It is yours once added: edit, move or delete it.
   Pressing the button again opens it, or adds it back if it was deleted.

   Unlike the Coding Library's starter pack there is no library swap: a
   notebook is self-contained, so it simply sits beside your own.

   A pack's questions are notebook-import text (see notebook-import.js), kept
   in their own data file and parsed when the pack is added, or, for a pack
   whose questions carry code (`questions`), records built in the data file. Raise `ver` when
   the questions change: an older copy is offered the update, never
   overwritten silently, because it may hold your edits.
   Check after any change: node tools/test-notebook-starter.js
   ============================================================ */

const NB_STARTER_PACKS = [
  {
    id: 'prog2-finals',
    ver: 2,
    folder: 'Starter pack',
    title: 'Finals',
    section: 'Finals Written Exam',
    description: 'Programming 2 Finals written exam, in the midterm format: 70 code-tracing questions on linked lists in the class style (List* trav, SESE, unlink-print-free, the malloc check), the five Finals coding items (kickLaggers, addComment/deleteFlagged, enqueueStudent/purgeUnpaid, removeAt/cancel, findBudgetFlights), dynamic arrays (malloc, calloc, realloc), array lists (the class V1 and V2), and midterm review (arrays, pointers, strings, structs, memmove).',
    tags: ['Prog 2', 'Finals', 'Linked List', 'C'],
    icon: 'graduation-cap',
    short: 'Prog 2 Finals (70)',
    // Records, not import text: the questions carry C code (notebook-starter-finals.js).
    questions: () => (typeof NB_STARTER_FINALS !== 'undefined' && Array.isArray(NB_STARTER_FINALS) ? NB_STARTER_FINALS : [])
  },
  {
    id: 'srwe-final',
    ver: 1,
    folder: 'Starter pack',
    title: 'CCNA 2 SRWE: Practice Final (1-56)',
    section: 'Practice Final 1-56',
    description: 'Switching, Routing, and Wireless Essentials (CCNA v7 course 2): 56 practice-final questions on VLANs and inter-VLAN routing, STP, EtherChannel, DHCPv4/v6, FHRP, LAN security, WLANs and static routing.',
    tags: ['CCNA 2', 'SRWE', 'Networking'],
    icon: 'network',
    short: 'Practice Final (56)',
    text: () => (typeof NB_STARTER_SRWE_TEXT === 'string' ? NB_STARTER_SRWE_TEXT : '')
  },
  {
    id: 'srwe-final-exam',
    ver: 1,
    folder: 'Starter pack',
    title: 'CCNA 2 SRWE: Final Exam (1-174)',
    section: 'Final Exam 1-174',
    description: 'Switching, Routing, and Wireless Essentials (CCNA v7 course 2): 174 final exam questions, numbered like the CCNA 2 v7 final exam answers list, on switching, VLANs, STP, EtherChannel, DHCP, FHRP, LAN security, WLANs and static routing.',
    tags: ['CCNA 2', 'SRWE', 'Networking', 'Final Exam'],
    icon: 'network',
    short: 'Final Exam (174)',
    // Four data files, one per quarter of the exam; see notebook-starter-srwe2-d.js.
    text: () => [
      typeof NB_STARTER_SRWE2_A === 'string' ? NB_STARTER_SRWE2_A : '',
      typeof NB_STARTER_SRWE2_B === 'string' ? NB_STARTER_SRWE2_B : '',
      typeof NB_STARTER_SRWE2_C === 'string' ? NB_STARTER_SRWE2_C : '',
      typeof NB_STARTER_SRWE2_D === 'string' ? NB_STARTER_SRWE2_D : ''
    ].join(String.fromCharCode(10))
  }
];

function _nbStarterId(pack) { return 'nbstarter_' + pack.id; }

function _nbStarterFind(id) { return (NB_STARTER_PACKS || []).find(p => p.id === id) || null; }

/** The pack's section, built the way the Import window builds one. */
function nbStarterSection(pack) {
  // A pack is import text, or (when its questions carry code, which the import
  // format cannot hold) ready records in the same shape.
  const parsed = pack.questions ? pack.questions() : nbParseImport(pack.text()).questions;
  const sec = { id: 'sec_' + _nbStarterId(pack), label: pack.section, questions: [], answerKey: '', answerKeysData: [] };
  nbCommitQuestions(sec, parsed.map(p => ({
    qNum: 0, type: p.type, question: p.question || '',
    choices: p.choices || {}, answer: p.answer, explanation: p.explanation || '',
    hint: p.hint || '', image: '', pairs: p.pairs || []
  })));
  let most = 4;
  sec.answerKeysData.forEach(d => { const n = Object.keys(d.choices || {}).length; if (n > most) most = n; });
  sec.choices = Math.max(2, Math.min(8, most));
  return sec;
}

/** The pack's folder at the top of the Notes tree, made the first time. */
function _nbStarterFolderId(pack) {
  const have = (state.nodes || []).find(n => n.scope === 'notebook' && n.type === 'folder' && !n.parentId && n.name === pack.folder);
  if (have) return have.id;
  const made = createNode(pack.folder, 'folder', null, 'notebook');
  return made ? made.id : null;
}

function _nbStarterBuild(pack, parentId) {
  return {
    id: _nbStarterId(pack),
    title: pack.title,
    parentId: parentId || null,
    icon: pack.icon || 'book',
    tags: (pack.tags || []).slice(),
    description: pack.description || '',
    starterPack: pack.id,
    starterVer: pack.ver,
    sections: [nbStarterSection(pack)]
  };
}

function _nbStarterShow(nb) {
  if (nb.parentId) {
    activeNotebookFolderId = nb.parentId;
    if (typeof expandNodePath === 'function') expandNodePath(nb.parentId);
  }
  if (typeof updateStudyHeaderStats === 'function') updateStudyHeaderStats();
  if (typeof notesSelectNotebook === 'function') notesSelectNotebook(nb.id);
}

/** Puts the pack's current questions in place of an older copy's. */
function _nbStarterUpdate(pack, nb) {
  nb.sections = [nbStarterSection(pack)];
  nb.starterVer = pack.ver;
  saveData();
  showShareToast('Updated "' + nb.title + '"');
  _nbStarterShow(nb);
}

/** The package button: with more than one pack, ask which; then add it (or add it back) and open it. */
function nbStarterOpen(packId) {
  if (!packId && NB_STARTER_PACKS.length > 1 && typeof _showThreeButtonDialog === 'function') {
    const have = new Set((state.notebooks || []).map(n => n.id));
    _showThreeButtonDialog('Starter packs',
      'Pick a pack to open. One you have not added yet is added to the "Starter pack" folder first.',
      NB_STARTER_PACKS.map((p, i) => ({ label: p.short + (have.has(_nbStarterId(p)) ? '' : ' (add)'), primary: i === 0, action: p.id }))
        .concat([{ label: 'Cancel', action: '' }]),
      (choice) => { if (choice) nbStarterOpen(choice); });
    return;
  }
  const pack = _nbStarterFind(packId || (NB_STARTER_PACKS[0] && NB_STARTER_PACKS[0].id));
  if (!pack) return;
  if (!state.notebooks) state.notebooks = [];

  const have = state.notebooks.find(n => n.id === _nbStarterId(pack));
  if (have) {
    if ((have.starterVer || 0) < pack.ver && typeof _showThreeButtonDialog === 'function') {
      _showThreeButtonDialog('Starter pack updated',
        'The starter pack has newer questions for "' + have.title + '". Updating replaces its questions, including any edits you made to them. Your past attempts stay.',
        [{ label: 'Update', primary: true, action: 'update' }, { label: 'Keep mine', action: 'keep' }],
        (choice) => { if (choice === 'update') _nbStarterUpdate(pack, have); else _nbStarterShow(have); });
      return;
    }
    _nbStarterShow(have);
    return;
  }

  const nb = _nbStarterBuild(pack, _nbStarterFolderId(pack));
  state.notebooks.unshift(nb);
  saveData();
  const n = nb.sections[0].questions.length;
  showShareToast('Added "' + nb.title + '" with ' + n + ' questions');
  _nbStarterShow(nb);
}

function nbStarterButtonTemplate() {
  if (!NB_STARTER_PACKS.length) return '';
  const label = NB_STARTER_PACKS.length > 1 ? 'Starter packs' : 'Starter pack: ' + NB_STARTER_PACKS[0].title;
  return '<button class="tutorial-trigger-btn" id="study-starter-btn" data-label="Starter pack"'
       + ' onclick="nbStarterOpen()" title="' + escapeHTML(label) + '" aria-label="' + escapeHTML(label) + '">'
       + '<i data-lucide="package"></i></button>';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { NB_STARTER_PACKS, nbStarterSection, _nbStarterBuild };
}
