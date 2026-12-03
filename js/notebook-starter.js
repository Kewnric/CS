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
   in their own data file and parsed when the pack is added. Raise `ver` when
   the questions change: an older copy is offered the update, never
   overwritten silently, because it may hold your edits.
   Check after any change: node tools/test-notebook-starter.js
   ============================================================ */

const NB_STARTER_PACKS = [
  {
    id: 'srwe-final',
    ver: 1,
    folder: 'Starter pack',
    title: 'CCNA 2 SRWE: Practice Final (1-56)',
    section: 'Practice Final 1-56',
    description: 'Switching, Routing, and Wireless Essentials (CCNA v7 course 2): 56 practice-final questions on VLANs and inter-VLAN routing, STP, EtherChannel, DHCPv4/v6, FHRP, LAN security, WLANs and static routing.',
    tags: ['CCNA 2', 'SRWE', 'Networking'],
    icon: 'network',
    text: () => (typeof NB_STARTER_SRWE_TEXT === 'string' ? NB_STARTER_SRWE_TEXT : '')
  }
];

function _nbStarterId(pack) { return 'nbstarter_' + pack.id; }

function _nbStarterFind(id) { return (NB_STARTER_PACKS || []).find(p => p.id === id) || null; }

/** The pack's section, built the way the Import window builds one. */
function nbStarterSection(pack) {
  const parsed = nbParseImport(pack.text()).questions;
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

/** The package button: add the pack (or add it back), then open it. */
function nbStarterOpen(packId) {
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
  const pack = NB_STARTER_PACKS[0];
  if (!pack) return '';
  const label = 'Starter pack: ' + pack.title;
  return '<button class="tutorial-trigger-btn" id="study-starter-btn" data-label="Starter pack"'
       + ' onclick="nbStarterOpen()" title="' + escapeHTML(label) + '" aria-label="' + escapeHTML(label) + '">'
       + '<i data-lucide="package"></i></button>';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { NB_STARTER_PACKS, nbStarterSection, _nbStarterBuild };
}
