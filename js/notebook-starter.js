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

/* Nursing Finals (MCN): one notebook per module, each split into sections by
   topic ("Topic:" lines), in a "Nursing Finals" folder. Pictures from the
   modules live in images/mcn/. */
const NB_STARTER_PACKS = [
  {
    id: 'mcn-newborn-nutrition',
    ver: 1,
    folder: 'Nursing Finals',
    group: 'nursing',
    title: 'Nutritional Needs of a Newborn [Nutritional-needs-of-a-newborn.pptx]',
    prevTitle: 'Nutritional Needs of a Newborn',
    section: 'Newborn Nutrition',
    description: 'Newborn and Infant Nutrition, slide by slide: calories, protein, fat, carbohydrate, fluid, minerals and vitamins, breast milk production, advantages and contraindications of breastfeeding, positions, latch and suckling, breastfeeding problems, formula feeding, weaning, and introducing solid foods.',
    tags: ['Nursing', 'MCN', 'Nutrition', 'Newborn'],
    icon: 'milk',
    short: 'Newborn Nutrition',
    topics: 14, hints: true,
    text: () => (typeof NB_STARTER_MCN_NBNUTRITION === 'string' ? NB_STARTER_MCN_NBNUTRITION : '')
  },
  {
    id: 'mcn-newborn',
    ver: 1,
    folder: 'Nursing Finals',
    group: 'nursing',
    title: 'The Newborn (Pedia Intro) [PEDIA_INTRO.pdf]',
    prevTitle: 'The Newborn (Pedia Intro)',
    section: 'The Newborn',
    description: 'PEDIA_INTRO: priority needs, APGAR, Silverman-Andersen, gestational age, vital signs, weight classes and weight-loss calculations, heat loss, stools and urine, skin and birthmarks, senses, fontanelles, genitalia, newborn care, newborn screening (RA 9288), vitamin K and hepatitis B notes, and reflexes. With pictures from the module.',
    tags: ['Nursing', 'MCN', 'Newborn', 'Pedia'],
    icon: 'baby',
    short: 'The Newborn',
    topics: 14, hints: true,
    text: () => (typeof NB_STARTER_MCN_NEWBORN === 'string' ? NB_STARTER_MCN_NEWBORN : '')
  },
  {
    id: 'mcn-infant',
    ver: 1,
    folder: 'Nursing Finals',
    group: 'nursing',
    title: 'Growth and Development: Infant [GD-INFANT.pptx]',
    prevTitle: 'Growth and Development: Infant',
    section: 'Infant',
    description: 'GD-INFANT: periods of childhood, principles and factors of growth and development, temperament, physical growth and teeth, play and toys, motor, language, senses and emotional milestones, parental concerns (pacifiers, teething, colic, rashes, bottle caries) and infant safety.',
    tags: ['Nursing', 'MCN', 'Growth and Development', 'Infant'],
    icon: 'sprout',
    short: 'Infant G&D',
    topics: 11, hints: true,
    text: () => (typeof NB_STARTER_MCN_INFANT === 'string' ? NB_STARTER_MCN_INFANT : '')
  },
  {
    id: 'mcn-toddler',
    ver: 1,
    folder: 'Nursing Finals',
    group: 'nursing',
    title: 'Growth and Development: Toddler and Preschooler [growth-and-development-toddler-to-preschooler.pptx]',
    prevTitle: 'Growth and Development: Toddler and Preschooler',
    section: 'Toddler and Preschooler',
    description: 'TODDLER & PRESCHOOLER deck: toddler growth, milestones by month, nutrition and safety, toilet training, negativism, discipline, time-out and tantrums; preschool growth, milestones and vocabulary, egocentrism, fantasy, Oedipus/Electra, sex education, fears, regression, sibling rivalry, and broken fluency.',
    tags: ['Nursing', 'MCN', 'Growth and Development', 'Toddler', 'Preschooler'],
    icon: 'blocks',
    short: 'Toddler and Preschooler',
    topics: 9, hints: true,
    text: () => (typeof NB_STARTER_MCN_TODDLER === 'string' ? NB_STARTER_MCN_TODDLER : '')
  },
  {
    id: 'mcn-lifespan',
    ver: 1,
    folder: 'Nursing Finals',
    group: 'nursing',
    title: 'Nutrition Across the Lifespan [NUTRITION-ACROSS-LIFESPAN.pptx]',
    prevTitle: 'Nutrition Across the Lifespan',
    section: 'Nutrition Across the Lifespan',
    description: 'NUTRITION ACROSS LIFESPAN deck: infant requirements and water by age, formula preparation methods, complementary feeding (the six principles, lugaw consistency), diarrhea, ORESOL, vomiting, constipation and colic, toddler, childhood and adolescent needs, eating disorders, and adult, middle-age and older adult nutrition.',
    tags: ['Nursing', 'MCN', 'Nutrition'],
    icon: 'apple',
    short: 'Lifespan Nutrition',
    topics: 8, hints: true,
    text: () => (typeof NB_STARTER_MCN_LIFESPAN === 'string' ? NB_STARTER_MCN_LIFESPAN : '')
  },
  {
    id: 'mcn-theories',
    ver: 1,
    folder: 'Nursing Finals',
    group: 'nursing',
    title: 'Developmental Theories: Freud, Erikson, Piaget, Kohlberg [Copy_of_mcn-finals-theories.pdf]',
    prevTitle: 'Developmental Theories: Freud, Erikson, Piaget, Kohlberg',
    section: 'Developmental Theories',
    description: 'The MCN finals theories handout: Freud\'s psychosexual stages and fixations, Erikson\'s eight psychosocial stages and virtues, Piaget\'s cognitive stages and the six sensorimotor substages, Kohlberg\'s levels and stages of moral reasoning, and all four side by side by age.',
    tags: ['Nursing', 'MCN', 'Theories'],
    icon: 'brain',
    short: 'Developmental Theories',
    topics: 8, hints: true,
    text: () => (typeof NB_STARTER_MCN_THEORIES === 'string' ? NB_STARTER_MCN_THEORIES : '')
  },
  {
    id: 'mcn-school',
    ver: 1,
    folder: 'Nursing Finals',
    group: 'nursing',
    title: 'School-Age Child and Adolescent [MCN-FINALS.pdf]',
    prevTitle: 'School-Age Child and Adolescent',
    section: 'School-Age and Adolescent',
    description: 'The MCN Finals handout: school-age growth, sexual maturation, milestones by age, concrete operations, safety, health, school phobia, home alone, bullying and substances; adolescent phases, growth, puberty and Tanner stages, nutrients, hypertension, acne, stalking and hazing, abused substances, and suicide warning signs.',
    tags: ['Nursing', 'MCN', 'School-Age', 'Adolescent'],
    icon: 'backpack',
    short: 'School-Age and Adolescent',
    topics: 10, hints: true,
    text: () => (typeof NB_STARTER_MCN_SCHOOL === 'string' ? NB_STARTER_MCN_SCHOOL : '')
  },
  {
    id: 'prog2-finals',
    ver: 2,
    folder: 'Starter pack',
    group: 'coding',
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
    group: 'coding',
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
    group: 'coding',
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

/* Whose packs: the button asks first, then lists only that person's. */
const NB_STARTER_GROUPS = [
  { id: 'nursing', label: 'Nursing (Kim)', detail: 'Nursing Finals: MCN modules', icon: 'heart-pulse' },
  { id: 'coding', label: 'Coding (Kenric)', detail: 'Prog 2 Finals and CCNA 2', icon: 'code' }
];

function _nbStarterFind(id) { return (NB_STARTER_PACKS || []).find(p => p.id === id) || null; }

/** The pack's section, built the way the Import window builds one. */
function nbStarterSection(pack, parsed, id, label) {
  // A pack is import text, or (when its questions carry code, which the import
  // format cannot hold) ready records in the same shape.
  if (!parsed) parsed = pack.questions ? pack.questions() : nbParseImport(pack.text()).questions;
  const sec = { id: id || ('sec_' + _nbStarterId(pack)), label: label || pack.section, questions: [], answerKey: '', answerKeysData: [] };
  nbCommitQuestions(sec, parsed.map(p => ({
    qNum: 0, type: p.type, question: p.question || '',
    choices: p.choices || {}, answer: p.answer, explanation: p.explanation || '',
    hint: p.hint || '', image: p.image || '', pairs: p.pairs || []
  })));
  let most = 4;
  sec.answerKeysData.forEach(d => { const n = Object.keys(d.choices || {}).length; if (n > most) most = n; });
  sec.choices = Math.max(2, Math.min(8, most));
  return sec;
}

/**
 * Every section of a pack. Import text with "Topic:" lines gives one section
 * per topic, named after it, so the attempt shows each topic as a tab;
 * otherwise the one section above.
 */
function nbStarterSections(pack) {
  if (pack.questions) return [nbStarterSection(pack)];
  const parsed = nbParseImport(pack.text()).questions;
  const groups = nbGroupByTopic(parsed);
  if (!groups.some(g => g.topic)) return [nbStarterSection(pack, parsed)];
  return groups.map((g, i) => nbStarterSection(pack, g.questions, 'sec_' + _nbStarterId(pack) + '_t' + (i + 1), g.topic || pack.section));
}

function _nbStarterQuestionTotal(secs) {
  return (secs || []).reduce((n, s) => n + ((s && s.questions) || []).length, 0);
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
    sections: nbStarterSections(pack)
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
  nb.sections = nbStarterSections(pack);
  nb.starterVer = pack.ver;
  saveData();
  showShareToast('Updated "' + nb.title + '"');
  _nbStarterShow(nb);
}

/** How many questions a pack has (parsed once per version: the picker shows it). */
const _nbStarterCounts = {};
function _nbStarterCount(pack) {
  const k = pack.id + '@' + pack.ver;
  if (!(k in _nbStarterCounts)) {
    try { _nbStarterCounts[k] = _nbStarterQuestionTotal(nbStarterSections(pack)); } catch (e) { _nbStarterCounts[k] = 0; }
  }
  return _nbStarterCounts[k];
}

/**
 * A pack renamed since it was added (the Nursing Finals titles gained their
 * module's file name in brackets): the notebook follows, unless you renamed it.
 */
function _nbStarterRetitle() {
  let changed = false;
  (state.notebooks || []).forEach(nb => {
    const pack = nb.starterPack && _nbStarterFind(nb.starterPack);
    if (pack && pack.prevTitle && nb.title === pack.prevTitle) { nb.title = pack.title; changed = true; }
  });
  if (changed && typeof saveData === 'function') saveData();
  return changed;
}

/** The picker's rows: one per pack, its full title, size and whether it is in the library yet. */
function _nbStarterChoices(group) {
  const mine = {};
  (state.notebooks || []).forEach(n => { mine[n.id] = n; });
  const list = NB_STARTER_PACKS.filter(p => !group || (p.group || 'coding') === group);
  return list.map((p, i) => {
    const have = mine[_nbStarterId(p)];
    const n = _nbStarterCount(p);
    const size = n ? n + ' question' + (n === 1 ? '' : 's') : '';
    let detail, tag;
    if (!have) { detail = [size, 'adds it to your "' + (p.folder || 'Starter pack') + '" folder'].filter(Boolean).join(' · '); tag = 'Add'; }
    else if ((have.starterVer || 0) < p.ver) { detail = [size, 'newer questions to update to'].filter(Boolean).join(' · '); tag = 'Update'; }
    else { detail = [size, 'in your library'].filter(Boolean).join(' · '); tag = 'Added'; }
    return { value: p.id, label: p.title, detail, tag, icon: p.icon || 'book', kind: i === 0 ? 'is-primary' : '' };
  });
}

/** The package button: with more than one pack, ask which; then add it (or add it back) and open it. */
function nbStarterOpen(packId, group) {
  if (_nbStarterRetitle() && typeof notesRenderSidebar === 'function') { try { notesRenderSidebar(); } catch (e) { /* the list repaints on its next render */ } }
  // First whose packs (nursing or coding), then that person's list.
  if (!packId && !group && NB_STARTER_GROUPS.length > 1 && typeof showChoiceList === 'function') {
    showChoiceList({
      title: 'Starter packs',
      message: 'Whose packs?',
      icon: 'package',
      options: NB_STARTER_GROUPS.map((g, i) => {
        const n = NB_STARTER_PACKS.filter(p => (p.group || 'coding') === g.id).length;
        return { value: g.id, label: g.label, detail: g.detail + ' · ' + n + ' pack' + (n === 1 ? '' : 's'), icon: g.icon, kind: i === 0 ? 'is-primary' : '' };
      }),
      onPick: (id) => nbStarterOpen(null, id)
    });
    return;
  }
  if (!packId && NB_STARTER_PACKS.length > 1 && typeof showChoiceList === 'function') {
    /* A list, one pack a row. It was a row of buttons, which a phone cut to
       ": Finals (70)" / "ce Final (56" / "Exam (174)". */
    showChoiceList({
      title: (NB_STARTER_GROUPS.find(g => g.id === group) || {}).label || 'Starter packs',
      message: 'Pick a pack to open.',
      icon: 'package',
      options: _nbStarterChoices(group),
      onPick: (id) => nbStarterOpen(id)
    });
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
  const n = _nbStarterQuestionTotal(nb.sections);
  const topics = nb.sections.length > 1 ? ' in ' + nb.sections.length + ' topics' : '';
  showShareToast('Added "' + nb.title + '" with ' + n + ' questions' + topics);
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
  module.exports = { NB_STARTER_PACKS, nbStarterSection, nbStarterSections, _nbStarterBuild };
}
