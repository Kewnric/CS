/* ============================================================
   PRACTICE.JS — Practice Session + Timer Logic
   ============================================================ */

window.activeTimerInterval = null;
let _submitInProgress = false;
let _practiceSubmitted = false; // graded already — don't resurrect the autosave on exit
let _autoSaveInterval = null;
// Single-practice third-window state (Check Code results + restore points).
let _practiceCheck = null;
let _practiceExecs = [];

/** The submit/finish button — the top-bar Submit, or the panel's Finish button. */
function _practiceSubmitBtn() {
  return document.getElementById('submit-btn') || document.getElementById('pp-finish-btn');
}

function initPractice() {
  const challengeId = getSessionParam('practiceChallenge');
  const variantId = getSessionParam('practiceVariant');
  const timeLimit = getSessionParam('timeLimit') || 0;

  if (!challengeId || !variantId) { spaNavigate('browse'); return; }

  const challenge = state.challenges.find(c => c.id === challengeId);
  const variant = challenge ? challenge.variants.find(v => v.id === variantId) : null;

  if (!challenge || !variant) { spaNavigate('browse'); return; }

  // Ensure files[] exists
  if (!variant.files || variant.files.length === 0) {
    variant.files = [{ id: generateId(), name: 'main', ext: '.c', starterCode: variant.starterCode || '', code: variant.code || '' }];
  }

  if (typeof mistakeResetAttempt === 'function') mistakeResetAttempt();
  state.activeChallenge = challenge;
  state.activeVariant = variant;
  state.userCode = variant.files[0].starterCode || '';
  // Per-file user code storage — restore auto-saved code ONLY if it belongs to
  // this exact challenge+variant (matching by filename alone restored code from
  // a different challenge's main.c into this one).
  const autoSavedRaw = getSessionParam('autoSavedFiles');
  let autoSaved = (autoSavedRaw && autoSavedRaw.challengeId === challengeId && autoSavedRaw.variantId === variantId)
    ? autoSavedRaw.files
    : null;
  // Which tab was open travels with the files it refers to, and only with them.
  let autoSavedTab = autoSaved ? autoSavedRaw.activeFileIndex : null;
  if (autoSavedRaw && !autoSaved) clearSessionParam('autoSavedFiles'); // stale, different attempt

  // Nothing in this tab's session: the tab was closed, or the browser restarted.
  // The disk copy is the only thing left, so use it and say so.
  let _restoredFromDisk = null;
  if (!autoSaved) {
    const disk = _practiceReadDraft(challengeId, variantId);
    if (disk && (disk.files || []).some(f => (f.userCode || '').trim())) {
      autoSaved = disk.files;
      autoSavedTab = disk.activeFileIndex;
      _restoredFromDisk = disk;
    }
  }

  /* Fresh attempt, fresh music. `autoSaved` is the one thing that knows whether
     this is a resume -- it covers the session copy and the disk draft both, and
     every way into this screen goes through here, so the decision is made once
     rather than at each of the four entry points. A resume leaves the position
     alone: coming back is meant to put you where you were, soundtrack included. */
  if (!autoSaved && typeof ostRewind === 'function') ostRewind();
  /* WHICH files exist is the save's business, not the variant's.

     This used to rebuild the list by walking variant.files and looking up each
     one's saved text, which quietly made the variant authoritative over the
     student's own file list. Everything they could do to that list was undone
     by a reload:

       added   a header you created was not in variant.files, so it vanished --
               and the next autosave then wrote the shorter list back over the
               draft, so it was destroyed rather than merely hidden
       renamed the saved name did not match, so the file came back under its
               original name holding its original starter code
       deleted a file you removed had no saved entry, so it was resurrected

     So the saved list decides which files there are and what order they are
     in, and the variant is consulted only for what it actually owns: the
     starter code behind each file, for the per-file Reset. Matching prefers
     the id, so a renamed file is still recognised as the same file; drafts
     written before ids were saved fall back to the name. */
  const usedSaves = new Set();
  const variantFor = (sv) => {
    let v = sv.id && variant.files.find(f => f.id === sv.id);
    if (!v) v = variant.files.find(f => f.name === sv.name && f.ext === sv.ext && !usedSaves.has(f));
    if (v) usedSaves.add(v);
    return v || null;
  };
  /* A LOCKED FILE HAS NO SAVED VERSION. It is handout material, so it always
     loads as given -- a draft written before it was locked, or by anything
     that once got past the guards, must not come back as the header the rest
     of the program is compiled against. */
  state.userFiles = (autoSaved && autoSaved.length)
    ? autoSaved.map(sv => {
        const v = variantFor(sv);
        return v
          ? { ...v, name: sv.name, ext: sv.ext,
              userCode: v.locked ? (v.starterCode || '') : (sv.userCode || ''),
              ...(sv.slk ? { slk: sv.slk } : {}) }
          : { id: sv.id || generateId(), name: sv.name, ext: sv.ext,
              starterCode: '', code: '', userCode: sv.userCode || '' };
      })
    /* RECALL STARTS FROM NOTHING. Only on a fresh attempt: this branch is the
        no-autosave one, so coming back to a recall attempt still restores what
        was written rather than clearing it. */
    : variant.files.map(f => ({ ...f,
        userCode: (typeof examRecallOn === 'function' && examRecallOn() && !f.locked)
          ? '' : (f.starterCode || '') }));
  /* Back to the file you were actually in. Clamped against the list that was
     just rebuilt rather than the one that was saved, because a file may have
     been deleted since and an index past the end would load nothing at all. */
  state.activeFileIndex = Math.max(0, Math.min(
    parseInt(autoSavedTab, 10) || 0, state.userFiles.length - 1));
  _submitInProgress = false;
  _practiceSubmitted = false;
  /* THE CLOCK COMES BACK AS TIME SPENT, NOT AS A START TIME. A draft used to
     restore its original startTime, so a draft left yesterday came back a day
     into its attempt -- and with a countdown chosen today, the very first tick
     was past the limit and the attempt graded itself before it was on screen.
     Time away is not time spent: the clock is put back at what had been used
     when the draft was written. Drafts from before elapsedMs fall back to what
     they did carry. */
  const savedFrom = _restoredFromDisk || (autoSaved ? autoSavedRaw : null);
  let restoredElapsed = null;
  if (savedFrom) {
    if (typeof savedFrom.elapsedMs === 'number' && savedFrom.elapsedMs >= 0) restoredElapsed = savedFrom.elapsedMs;
    else if (!_restoredFromDisk && parseInt(getSessionParam('practiceStartTime'), 10)) {
      restoredElapsed = Math.max(0, Date.now() - parseInt(getSessionParam('practiceStartTime'), 10));
    } else if (_restoredFromDisk && _restoredFromDisk.startTime) {
      restoredElapsed = Math.max(0, (_restoredFromDisk.savedAt || Date.now()) - _restoredFromDisk.startTime);
    }
  }
  let effectiveLimit = timeLimit;
  if (restoredElapsed != null && timeLimit > 0 && restoredElapsed / 1000 >= timeLimit) {
    // A countdown already over would submit on the first tick. Count up instead.
    effectiveLimit = 0;
    setSessionParam('timeLimit', 0);
    setTimeout(() => {
      if (typeof toast === 'function') {
        toast('You have already spent longer than that time limit, so the clock is counting up.',
          { type: 'info', duration: 7000 });
      }
    }, 900);
  }
  state.timeLimit = effectiveLimit;
  const savedStart = restoredElapsed != null ? Date.now() - restoredElapsed : null;
  if (_restoredFromDisk) {
    const savedAt = _restoredFromDisk.savedAt;
    setTimeout(() => {
      if (typeof toast === 'function') {
        toast('Restored the code you had open ' + elapsedSinceText(savedAt) + ' ago. Retry starts fresh.',
          { type: 'info', duration: 7000 });
      }
    }, 700);
  }
  const restoredPaused = !!(savedFrom && savedFrom.paused);
  state.sessionData = { startTime: savedStart || Date.now(), timeLimit: effectiveLimit, attemptsThisSession: 1,
    paused: restoredPaused, pausedAt: restoredPaused ? Date.now() : null,
    hintsUsed: (savedFrom && parseInt(savedFrom.hintsUsed, 10)) || 0 };
  setSessionParam('practiceStartTime', state.sessionData.startTime);

  // Populate sidebar
  // The full program name lives above the Description; the boss plate carries the
  // short alias, so a long title can't squeeze the HP bar.
  const progTitleEl = document.getElementById('practice-program-title');
  if (progTitleEl) {
    progTitleEl.innerHTML = `${escapeHTML(challenge.title)} ${getDifficultyBadgeHTML(challenge)}`;
  }
  const versionEl = document.getElementById('practice-program-version');
  if (versionEl) versionEl.textContent = variant.name || '';
  bossSetName(typeof getProgramAlias === 'function' ? getProgramAlias(challenge) : challenge.title);
  document.getElementById('practice-desc').innerHTML = formatRichText(variant.description || challenge.description) || 'No description provided.';

  practiceRenderSamples();

  // Hints: a resumed attempt keeps the ones it revealed, and their penalty.
  state.sessionData.hintsUsed = Math.min(state.sessionData.hintsUsed || 0, (variant.hints || []).length);
  renderHintsBlock('practice-hints-container', variant.hints || [], state.sessionData.hintsUsed, 'revealNextHint');

  renderPracticeFileTabs();
  // `restored` tells the first load not to save the (still empty) editor over the
  // code we just pulled out of the autosave — see loadPracticeFile().
  loadPracticeFile(state.activeFileIndex, { restored: !!autoSaved });

  // Boss bar — LV. comes from the program's level, set in Admin or by clicking it.
  bossSetLevel(typeof getProgramLevel === 'function' ? getProgramLevel(challenge) : challenge.level);
  _bossResetCombo();
  _bossSeedLowest(challenge);
  /* The bar measures how close your text is to the reference, so in a recall
     attempt watching it rise IS being told you are on the right track. It is
     forced off rather than merely defaulted off, and the toggle is left alone
     so it comes straight back on the next ordinary attempt. */
  const bossBarEnabled = sessionStorage.getItem('bossBarEnabled') !== 'false'
    && !(typeof examRecallOn === 'function' && examRecallOn());
  bossSetVisible(bossBarEnabled);
  const bossToggleBtn = document.getElementById('boss-bar-toggle-btn');
  if (bossToggleBtn) bossToggleBtn.style.color = bossBarEnabled ? 'var(--color-warning)' : 'var(--text-tertiary)';
  syncCheatsheetBtn(challenge);

  /* Show the idea before the attempt. Only for an idea you have not met, only
     once, and only on a fresh attempt — coming back to a draft means you have
     already been here. */
  if (typeof demoSyncButton === 'function') demoSyncButton();
  if (!autoSaved && typeof demoMaybeAutoOpen === 'function') demoMaybeAutoOpen(challenge, variant);

  // Line numbers visibility
  if (typeof initLineNumbersState === 'function') initLineNumbersState();

  // Timer
  _practiceStartTimerTicker();
  if (state.sessionData.paused) _practicePaintPaused(true);

  // Auto-save: persist user code every 30 s so a tab close doesn't lose work
  if (_autoSaveInterval) clearInterval(_autoSaveInterval);
  _autoSaveInterval = setInterval(_practiceAutoSave, 30000);

  // 30 seconds is a long time to lose. Also write when the page is hidden or
  // closed, which is exactly when the sessionStorage copy is about to vanish.
  if (!window._practiceDraftFlush) {
    window._practiceDraftFlush = function () {
      if (_practiceSubmitted) return;
      try { _practiceAutoSave(); } catch (e) { /* leaving anyway */ }
    };
    window.addEventListener('pagehide', window._practiceDraftFlush);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') window._practiceDraftFlush();
    });
  }

  // Keyboard shortcuts. Ctrl+Enter is CHECK on both this page and the
  // practice-set page — it used to submit here and check there, so the same
  // reflex ended your attempt on one screen and not the other. Finishing is
  // deliberately a two-hand chord.
  window._practiceShortcutHandler = function(e) {
    /* Ctrl+S is answered BEFORE the three guards below, and that placement is
       the whole fix. Those guards hand the keyboard to an open modal, to the
       terminal and to the find bar -- so while you were reading run output,
       the one shortcut you reach for did nothing here and fell through to the
       browser's "Save page" dialog instead.

       Saving is safe from all three: it reads the editor and writes a draft,
       and none of those states change what that means. */
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey &&
        (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      if (practiceSaveNow() && typeof toast === 'function') {
        toast('Saved', { type: 'success', duration: 1400 });
      }
      return;
    }
    if (document.querySelector('.modal-overlay:not(.hidden)')) return;
    if (document.getElementById('run-code-overlay')) return;
    // Typing in the program admin window: Ctrl+Enter, Ctrl+B and the rest are
    // the form's keys there. (Its own handler takes Esc and Ctrl+S.)
    if (typeof practiceAdminOwnsFocus === 'function' && practiceAdminOwnsFocus()) return;
    const findBar = document.getElementById('ed-find-bar');
    if (findBar && findBar.classList.contains('open') && findBar.contains(document.activeElement)) return;

    if (e.ctrlKey && e.shiftKey && e.key === 'Enter') {
      e.preventDefault();
      confirmFinishAttempt();
    } else if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      if (typeof ppRunAllChecks === 'function') ppRunAllChecks();
    } else if (e.ctrlKey && e.shiftKey && (e.key === 'R' || e.key === 'r')) {
      e.preventDefault();
      retryPractice();
    } else if (e.ctrlKey && (e.key === 'b' || e.key === 'B')) {
      e.preventDefault();
      toggleBossHealthBar();
    } else if (e.ctrlKey && e.key === '\\') {
      e.preventDefault();
      toggleZenMode();
    } else if (e.key === 'Escape') {
      // In full screen the browser handles Esc itself — don't also offer to
      // abandon the attempt just because the user wanted their window back.
      if (isFullscreen()) return;
      e.preventDefault();
      if (findBar && findBar.classList.contains('open')) { edCloseFind(); return; }
      if (isZenMode()) { toggleZenMode(); return; }
      practiceConfirmExit();
    }
  };
  document.addEventListener('keydown', window._practiceShortcutHandler);

  // Third-window panel (Problems / Tests / Executions). Single problem here.
  _practiceCheck = null;
  _practiceLoadExecs();
  if (typeof setPracticePanelCtx === 'function') {
    setPracticePanelCtx({
      mode: 'practice',
      finishLabel: 'Finish attempt…',
      problems: () => [{ title: (state.activeChallenge && state.activeChallenge.title) || 'Problem' }],
      current: () => 0,
      status: () => {
        if (_practiceCheck && _practiceCheck.codeKey === _buildSubmissionSource()) return _practiceCheck.allPass ? 'pass' : 'fail';
        return '';
      },
      onSwitch: () => {},
      tests: () => (state.activeVariant && state.activeVariant.tests) || [],
      tasks: () => (state.activeVariant && state.activeVariant.tasks) || [],   // Guided tasks (js/guided-tasks.js)
      minReqs: () => (state.activeVariant && state.activeVariant.minRequirements) || [],
      code: () => (typeof _buildSubmissionSource === 'function') ? _buildSubmissionSource() : (document.getElementById('editor-textarea') || {}).value || '',
      getCheck: () => _practiceCheck,
      setCheck: (obj) => { _practiceCheck = obj; },
      // The best previous graded attempt rides along as a read-only restore
      // point, so "go back to the version that scored well" spans sessions.
      getExecs: () => _practiceExecs,   // this attempt's checks only; past attempts live in History
      pushExec: (e) => {
        _practiceExecs.push(e);
        if (_practiceExecs.length > 20) _practiceExecs.shift();
        _practiceSaveExecs();
      },
      snapshot: () => { savePracticeFileCode(); return { files: JSON.parse(JSON.stringify(state.userFiles || [])), activeFileIndex: state.activeFileIndex || 0 }; },
      onRestore: (snap) => {
        if (!snap || !snap.files) return;
        state.userFiles = JSON.parse(JSON.stringify(snap.files));
        state.activeFileIndex = Math.min(snap.activeFileIndex || 0, state.userFiles.length - 1);
        loadPracticeFile(state.activeFileIndex);
      },
      onFinish: () => confirmFinishAttempt()
    });
    if (typeof renderPracticePanel === 'function') renderPracticePanel();
  }

  applyEditorViewSettings();
  initPracticePanes();
  initZenState();
  _syncFullscreenBtn();   // the template renders fresh; carry over any active full screen
  _renderSavedState();
  _practiceApplyJump();
  // Guided tasks: restore this attempt's progress, open the Tasks tab, greet.
  if (typeof gtOnOpen === 'function') gtOnOpen();

  const practiceRoot = document.getElementById('practice-view') || document.getElementById('main-content');
  if (typeof lucide !== 'undefined') lucide.createIcons(practiceRoot ? { root: practiceRoot } : undefined);
}

/**
 * "Open in editor at line N" from the solution page. The code itself arrives
 * through the normal autosave-restore path; this only has to land the caret on
 * the line, scroll it into view and mark it in the gutter so it's obvious which
 * line you came here to fix.
 */
function _practiceApplyJump() {
  const jump = getSessionParam('practiceJumpLine');
  clearSessionParam('practiceJumpLine');
  if (!jump || !(jump.line > 0)) return;
  practiceJumpToLine(jump.fileIndex || 0, jump.line);
}

/** Select a line in the editor, scroll it into view and mark it in the gutter. */
function practiceJumpToLine(fileIndex, line) {
  const fi = fileIndex || 0;
  if (state.userFiles && fi < state.userFiles.length && fi !== state.activeFileIndex) loadPracticeFile(fi);

  const ta = document.getElementById('editor-textarea');
  if (!ta) return;
  const lines = ta.value.split('\n');
  const n = Math.min(line, lines.length);
  const start = lines.slice(0, n - 1).reduce((acc, l) => acc + l.length + 1, 0);

  ta.focus();
  ta.setSelectionRange(start, start + (lines[n - 1] || '').length);
  const lh = parseFloat(getComputedStyle(ta).lineHeight) || 21;
  ta.scrollTop = Math.max(0, (n - 4) * lh);
  ta.dispatchEvent(new Event('scroll'));

  // Mark it, unless it already carries one — this is a pointer, not a toggle.
  if (typeof edGetMarks === 'function' && typeof edToggleMark === 'function') {
    if (!edGetMarks().includes(n)) edToggleMark(n);
    else if (typeof updateLineNumbers === 'function') updateLineNumbers(ta);
  }
}

/** Persist the in-progress attempt (keyed by challenge+variant so it can never
    be restored into a different program that happens to share filenames). */
/* The draft used to live only in sessionStorage, which the browser throws away
   when the tab closes. A refresh kept your work; a closed tab, a crash or a
   reboot did not — on the screen where you type the most. It is mirrored to
   localStorage now, keyed by challenge+variant, and cleared when the attempt is
   graded.

   ONE PER PROGRAM. It was a single draft for the whole app, so "Keep and
   leave" kept your work only until you opened any other program, whose first
   autosave wrote over it. The newest PRACTICE_DRAFTS_MAX are kept. */
const PRACTICE_DRAFT_KEY = 'ssp.practiceDraft';     // the old single draft; moved into the map on read
const PRACTICE_DRAFTS_KEY = 'ssp.practiceDrafts';
const PRACTICE_DRAFTS_MAX = 8;

function _practiceDraftKey(challengeId, variantId) { return challengeId + '::' + variantId; }

/**
 * Fold drafts into a map, the newer savedAt winning for each program.
 * @param {Object} map  { 'challenge::variant': draft }
 * @param {Object} incoming a single draft (old shape) or a map of them
 * @returns {Object} map
 */
function practiceDraftMerge(map, incoming) {
  if (!incoming || typeof incoming !== 'object') return map;
  const list = incoming.challengeId ? [incoming] : Object.values(incoming);
  list.forEach(d => {
    if (!d || typeof d !== 'object' || !d.challengeId || !d.variantId) return;
    const k = _practiceDraftKey(d.challengeId, d.variantId);
    if (!map[k] || (map[k].savedAt || 0) < (d.savedAt || 0)) map[k] = d;
  });
  return map;
}

/** Write the map back, keeping only the newest PRACTICE_DRAFTS_MAX. Throws on quota. */
function practiceDraftStore(map) {
  Object.keys(map)
    .sort((a, b) => (map[b].savedAt || 0) - (map[a].savedAt || 0))
    .slice(PRACTICE_DRAFTS_MAX)
    .forEach(k => { delete map[k]; });
  localStorage.setItem(PRACTICE_DRAFTS_KEY, JSON.stringify(map));
}

/** Every kept draft, keyed by challenge::variant. Moves an old single draft in. */
function practiceDraftMap() {
  let map = {};
  try {
    const m = JSON.parse(localStorage.getItem(PRACTICE_DRAFTS_KEY) || 'null');
    if (m && typeof m === 'object' && !Array.isArray(m)) map = m;
  } catch (e) { /* unreadable: start a new map */ }
  let old = null;
  try { old = localStorage.getItem(PRACTICE_DRAFT_KEY); } catch (e) { /* no storage */ }
  if (old) {
    try { practiceDraftMerge(map, JSON.parse(old)); } catch (e) { /* unreadable old draft */ }
    try { practiceDraftStore(map); localStorage.removeItem(PRACTICE_DRAFT_KEY); } catch (e) { /* keep the old key */ }
  }
  return map;
}

/** The kept drafts, newest first. */
function practiceDraftList() {
  const m = practiceDraftMap();
  return Object.keys(m).map(k => m[k]).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
}

/** The newest draft of any version of this program, or null. */
function practiceDraftForChallenge(challengeId) {
  return practiceDraftList().find(d => d.challengeId === challengeId) || null;
}

/** Remove the drafts of a program (one version when variantId is given). */
function practiceDraftRemove(challengeId, variantId) {
  const m = practiceDraftMap();
  Object.keys(m).forEach(k => {
    const d = m[k];
    if (d && d.challengeId === challengeId && (variantId == null || d.variantId === variantId)) delete m[k];
  });
  try { practiceDraftStore(m); } catch (e) { /* nothing more to do */ }
}

function _practiceWriteDraft() {
  try {
    if (!state.activeChallenge || !state.activeVariant) return;
    if (state.activeChallenge.isFreeground || state.activeChallenge.notAttempt) return;   // see _practiceAutoSave
    const map = practiceDraftMap();
    const draftKey = _practiceDraftKey(state.activeChallenge.id, state.activeVariant.id);
    // Guided-task progress, or (before js/guided-tasks.js has loaded this
    // attempt's) whatever the draft already had, so an early save cannot drop it.
    const gtTasks = (typeof gtDraftFields === 'function' && gtDraftFields()) || (map[draftKey] && map[draftKey].gtTasks) || null;
    map[draftKey] = {
      challengeId: state.activeChallenge.id,
      variantId: state.activeVariant.id,
      title: state.activeChallenge.title || '',
      savedAt: Date.now(),
      startTime: (state.sessionData || {}).startTime || Date.now(),
      ..._practiceClockFields(),
      // Which tab was open is part of where you were, the same as the text in
      // it: coming back to main.c after a reload means finding your place again
      // every time.
      activeFileIndex: state.activeFileIndex || 0,
      // id as well as name: it is what lets a renamed file still be matched to
      // the variant file it came from, and so keep its starter code. `slk` is
      // which characters are the locked starter's (js/starter-lock.js).
      files: (state.userFiles || []).map(f => ({ id: f.id, name: f.name, ext: f.ext, userCode: f.userCode || '',
        ...(f.slk ? { slk: f.slk } : {}) })),
      // Guided tasks: which are done, the misses, which had the answer shown.
      ...(gtTasks ? { gtTasks } : {})
    };
    practiceDraftStore(map);
  } catch (e) { /* quota — the session copy still covers a reload */ }
}

function _practiceReadDraft(challengeId, variantId) {
  return practiceDraftMap()[_practiceDraftKey(challengeId, variantId)] || null;
}

/** What the draft carries about the clock: active time used, hints, pause. */
function _practiceClockFields() {
  const sd = state.sessionData || {};
  const now = sd.paused && sd.pausedAt ? sd.pausedAt : Date.now();
  return {
    elapsedMs: sd.startTime ? Math.max(0, now - sd.startTime) : 0,
    hintsUsed: sd.hintsUsed || 0,
    paused: !!sd.paused,
    exam: _practiceExamFields()
  };
}

/* How the attempt is being taken (exam-mode.js), so Resume brings it back the
   same. Read from the session params themselves, not examRecallOn(): the save
   on leaving runs once the next screen's route is already set. */
function _practiceExamFields() {
  if (typeof EXAM_RECALL_KEY === 'undefined') return null;
  const on = (k) => getSessionParam(k) === true || getSessionParam(k) === 'true';
  return { recall: on(EXAM_RECALL_KEY), closedBook: on(EXAM_CLOSED_KEY),
    budget: parseInt(getSessionParam(EXAM_BUDGET_KEY), 10) || 0, runs: parseInt(getSessionParam(EXAM_RUNS_KEY), 10) || 0 };
}

/** This attempt's draft only; every other program's stays. */
function _practiceClearDraft() {
  if (!state.activeChallenge || !state.activeVariant) return;
  practiceDraftRemove(state.activeChallenge.id, state.activeVariant.id);
}

function _practiceAutoSave() {
  if (_practiceDiscarding) return;      // this attempt is being thrown away
  // Freeground and the template drill borrow this editor; neither is an attempt.
  if (state.activeChallenge && (state.activeChallenge.isFreeground || state.activeChallenge.notAttempt)) return;
  if (!state.userFiles || !state.activeChallenge || !state.activeVariant) return;
  savePracticeFileCode();
  _practiceWriteDraft();
  setSessionParam('autoSavedFiles', {
    challengeId: state.activeChallenge.id,
    variantId: state.activeVariant.id,
    activeFileIndex: state.activeFileIndex || 0,
    ..._practiceClockFields(),
    files: state.userFiles.map(f => ({ id: f.id, name: f.name, ext: f.ext, userCode: f.userCode || '',
      ...(f.slk ? { slk: f.slk } : {}) }))
  });
  _practiceSaveExecs();
  _bossMarkSaved();
  /* The draft goes straight to localStorage rather than through saveData, so
     nothing ever told the cloud it had changed -- the sync only fired when
     something ELSE happened to save. That is why an attempt written and left
     on one machine was not on the other. */
  if (typeof scheduleCloudSave === 'function') scheduleCloudSave();
}

/* ── Check-Code restore points, kept across leaving the page ───────────── */
/**
 * Save on demand (Ctrl+S).
 *
 * Deliberately the SAME call the autosave makes rather than a second write
 * that does most of it: _practiceAutoSave already pulls the editor into
 * state, writes the draft, records the session copy and stamps the toolbar
 * chip. A separate path would be a second place for those steps to fall out
 * of step, and the chip disagreeing with what is on disk is exactly the bug
 * this shortcut exists to remove.
 */
/* ── Keeping history from filling the store ──────────────────
   A graded attempt stores the source four times over: userCode, expectedCode,
   userFiles and targetFiles. Measured against this app's own starter pack
   that is 3.6 KB for an average program and 14.8 KB for the multi-file list
   ADT ones -- and nothing has ever trimmed state.history.

   localStorage is about 5 MB and holds everything else too, so that is roughly
   1,400 attempts at the average and about 350 if the work is mostly the
   multi-file coursework. Three hundred attempts on the folder you are
   revising for is not a hypothetical number. When it runs out, saveData
   starts throwing and the warning in state.js fires -- loudly, but by then
   the session cannot save.

   So: metadata is kept forever, and the CODE is kept for the most recent
   attempts only. Everything the analytics draw -- scores, dates, durations,
   streaks, per-program counts -- lives in the metadata and is untouched, so
   no chart loses a point. What goes is the ability to re-read the source of
   an attempt from months ago, which is what the review screens show.

   That is safe rather than lucky: both readers already handle entries with no
   code, because legacy entries never had any. analytics-review.js filters its
   list on the presence of a payload, and history.js falls back. Old attempts
   simply stop offering a diff. */
const PRACTICE_CODE_KEEP = 80;

function _practiceTrimHistoryCode() {
  const h = state.history;
  if (!Array.isArray(h) || h.length <= PRACTICE_CODE_KEEP) return 0;
  let freed = 0;
  for (let i = PRACTICE_CODE_KEEP; i < h.length; i++) {
    const e = h[i];
    if (!e || e.codeTrimmed) continue;        // already done on an earlier save
    let had = false;
    for (const k of ['userCode', 'expectedCode', 'userFiles', 'targetFiles']) {
      if (e[k] != null) { freed += JSON.stringify(e[k]).length; delete e[k]; had = true; }
    }
    if (had) e.codeTrimmed = true;            // so the readers can say why
  }
  return freed;
}

/**
 * The save button, which exists only on a phone.
 *
 * Ctrl+S is not a gesture a touchscreen has, so on mobile there was no way to
 * force a save at all -- you waited for the 30-second autosave and hoped. This
 * is the same call the shortcut makes, with the same toast, so there is one
 * save path rather than two that can drift.
 */
function practiceSaveTapped() {
  if (practiceSaveNow() && typeof toast === 'function') {
    toast('Saved.', { type: 'success', duration: 1400 });
  }
}

function practiceSaveNow() {
  if (!state.userFiles || !state.activeChallenge || !state.activeVariant) return false;
  _practiceAutoSave();          // ends in _bossMarkSaved(), which paints #ed-save-state
  return true;
}

function _practiceExecKey() {
  return (state.activeChallenge && state.activeVariant)
    ? state.activeChallenge.id + '::' + state.activeVariant.id : null;
}

function _practiceSaveExecs() {
  const key = _practiceExecKey();
  if (!key) return;
  try { setSessionParam('practiceExecs', { key, execs: _practiceExecs }); }
  catch (e) { /* snapshots too large for sessionStorage — not worth failing over */ }
}

function _practiceLoadExecs() {
  const key = _practiceExecKey();
  const saved = getSessionParam('practiceExecs');
  _practiceExecs = (saved && saved.key === key && Array.isArray(saved.execs)) ? saved.execs : [];
}

/** "Saved · Ns ago" chip in the editor toolbar, so the autosave is visible. */
let _bossSavedAt = 0;
let _savedTickInterval = null;

function _bossMarkSaved() {
  _bossSavedAt = Date.now();
  _renderSavedState();
  if (!_savedTickInterval) _savedTickInterval = setInterval(_renderSavedState, 5000);
}

function _renderSavedState() {
  const el = document.getElementById('ed-save-state');
  if (!el) return;
  if (!_bossSavedAt) { el.textContent = ''; return; }
  const secs = Math.round((Date.now() - _bossSavedAt) / 1000);
  const when = secs < 5 ? 'just now' : secs < 60 ? secs + 's ago' : Math.round(secs / 60) + 'm ago';
  el.innerHTML = `<i data-lucide="check-circle-2" style="width:12px;height:12px;"></i> Saved ${when}`;
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: el });
}

function _stopSavedTicker() {
  if (_savedTickInterval) { clearInterval(_savedTickInterval); _savedTickInterval = null; }
  _bossSavedAt = 0;
}

/* ── Collapse either side panel independently ──────────────── */

/** @param {'left'|'right'} side */
function togglePracticePane(side) {
  const layout = document.querySelector('.practice-layout');
  if (!layout) return;
  const cls = side === 'left' ? 'hide-left' : 'hide-right';
  const on = layout.classList.toggle(cls);
  localStorage.setItem('practicePane_' + side, on ? '1' : '0');
  _syncPaneButtons();
  window.dispatchEvent(new Event('resize'));
}

/**
 * Point each divider's arrow at whatever it will do next: away from the editor
 * to fold a pane out of the way, back toward it to bring the pane in again.
 */
function _syncPaneButtons() {
  const layout = document.querySelector('.practice-layout');
  if (!layout) return;
  [['left', 'description panel'], ['right', 'results panel']].forEach(([side, label]) => {
    const btn = document.getElementById('rz-' + side + '-btn');
    if (!btn) return;
    const hidden = layout.classList.contains(side === 'left' ? 'hide-left' : 'hide-right');
    // Collapsed: the arrow points back into the gap the pane came out of.
    const dir = side === 'left' ? (hidden ? 'right' : 'left') : (hidden ? 'left' : 'right');
    const divider = btn.closest('.resizer-divider');
    if (divider) divider.classList.toggle('collapsed', hidden);
    btn.classList.toggle('active', hidden);
    btn.title = (hidden ? 'Show the ' : 'Collapse the ') + label;
    btn.setAttribute('aria-label', btn.title);
    // Rebuild the icon rather than re-pointing the existing <svg>: lucide keeps
    // the element's old classes when it re-renders, so flipping in place left
    // both lucide-chevron-left and lucide-chevron-right stacked up on it.
    if (btn.dataset.dir !== dir) {
      btn.dataset.dir = dir;
      btn.innerHTML = '<i data-lucide="chevron-' + dir + '"></i>';
      if (typeof lucide !== 'undefined') lucide.createIcons({ root: btn });
    }
  });
}

function initPracticePanes() {
  const layout = document.querySelector('.practice-layout');
  if (!layout) return;
  layout.classList.toggle('hide-left', localStorage.getItem('practicePane_left') === '1');
  layout.classList.toggle('hide-right', localStorage.getItem('practicePane_right') === '1');
  _syncPaneButtons();
  _tbMountSeam(layout);
  layout.classList.toggle('hide-top', localStorage.getItem('practicePane_top') === '1');
  _syncTopbarButton();
}

/* ── The topbar folds away the same way the side panes do ──────
   Two arrows. Expanded, a seam under the topbar holds the same arrow the
   dividers carry, faded in on hover. Folded, the arrow that brings it back
   sits in the middle of the file-tab bar (.tb-dock), always visible and above
   the tabs. Built here rather than in each template, so every screen that
   calls initPracticePanes (coding practice, practice sets) gets both. */
function _tbMountSeam(layout) {
  const bar = layout.querySelector(':scope > .practice-topbar:not(.hidden)');
  if (!bar) return;
  const btn = (id, dir) => '<button class="rz-collapse tb-collapse" id="' + id + '" type="button"'
    + ' onclick="togglePracticeTopbar()" tabindex="-1" aria-hidden="true">'
    + '<i data-lucide="chevron-' + dir + '"></i></button>';
  if (!layout.querySelector(':scope > .tb-seam')) {
    const seam = document.createElement('div');
    seam.className = 'tb-seam';
    seam.innerHTML = btn('rz-top-btn', 'up');
    bar.after(seam);
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: seam });
  }
  const row = layout.querySelector('.editor-toolbar-row');
  if (row && !row.querySelector(':scope > .tb-dock')) {
    const dock = document.createElement('div');
    dock.className = 'tb-dock';
    dock.innerHTML = btn('rz-top-dock-btn', 'down');
    row.appendChild(dock);
    row.classList.add('has-tb-dock');
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: dock });
  }
}

/* The bar has no fixed height (it wraps on narrow screens), and max-height
   cannot animate from `none`. So it is pinned to its real height for the
   length of the fold, in both directions, and let go afterwards. */
function _tbPrepareFold(layout) {
  const bar = layout && layout.querySelector(':scope > .practice-topbar:not(.hidden)');
  if (!bar) return;
  const folded = bar.offsetHeight < 4;
  bar.style.maxHeight = (folded ? bar.scrollHeight + 25 : bar.offsetHeight) + 'px';
  void bar.offsetHeight;
  clearTimeout(bar._tbFoldTimer);
  bar._tbFoldTimer = setTimeout(() => { bar.style.maxHeight = ''; }, 320);
}

function togglePracticeTopbar() {
  const layout = document.querySelector('.practice-layout');
  if (!layout) return;
  _tbPrepareFold(layout);
  const on = layout.classList.toggle('hide-top');
  localStorage.setItem('practicePane_top', on ? '1' : '0');
  _syncTopbarButton();
  window.dispatchEvent(new Event('resize'));
}

function _syncTopbarButton() {
  const layout = document.querySelector('.practice-layout');
  if (!layout) return;
  const hidden = layout.classList.contains('hide-top');
  const seam = document.getElementById('rz-top-btn');
  const dock = document.getElementById('rz-top-dock-btn');
  if (seam) {
    seam.title = 'Collapse the top bar';
    seam.setAttribute('aria-label', seam.title);
  }
  if (dock) {
    dock.title = 'Show the top bar';
    dock.setAttribute('aria-label', dock.title);
  }
  // The clicked arrow is about to vanish; drop its focus so nothing keeps it lit.
  [seam, dock].forEach(b => { if (b && document.activeElement === b) b.blur(); });
  layout.classList.toggle('tb-folded', hidden);
}

/* ── Zen mode: collapse the description and results panels ── */
/* Where zen is remembered. The attempt screens share 'practiceZen'; a screen
   that wants its own (Freeground's bare mode) names it in data-zen-key. */
function _zenKey(layout) {
  return (layout && layout.dataset && layout.dataset.zenKey) || 'practiceZen';
}

function isZenMode() {
  const layout = document.querySelector('.practice-layout');
  return !!layout && layout.classList.contains('zen');
}

function toggleZenMode() {
  const layout = document.querySelector('.practice-layout');
  if (!layout) return;
  // Zen folds the topbar too; pin its height so that fold animates.
  _tbPrepareFold(layout);
  const on = layout.classList.toggle('zen');
  localStorage.setItem(_zenKey(layout), on ? '1' : '0');
  const btn = document.getElementById('ed-zen-btn');
  if (btn) {
    btn.classList.toggle('active', on);
    const ic = btn.querySelector('[data-lucide], svg');
    if (ic) { ic.setAttribute('data-lucide', on ? 'minimize-2' : 'maximize-2'); if (typeof lucide !== 'undefined') lucide.createIcons({ root: btn }); }
  }
  window.dispatchEvent(new Event('resize'));
  // Run, Check and Finish, which zen just folded away (js/zen-dock.js).
  if (typeof zdockSync === 'function') zdockSync();
}

function initZenState() {
  const layout = document.querySelector('.practice-layout');
  if (localStorage.getItem(_zenKey(layout)) === '1' && !isZenMode()) toggleZenMode();
}

/** Leaving mid-attempt — the code is autosaved, but say so rather than just vanishing. */
/* Set while an attempt is being thrown away, and read by the autosave and by
   practiceDestroy. Without it, discarding does nothing: the route's destroyFn
   flushes an autosave on the way out, so the draft that was just deleted would
   be written straight back on the next line. */
let _practiceDiscarding = false;
function practiceIsDiscarding() { return _practiceDiscarding; }

/**
 * Throw this attempt away: the draft, the session copy, the restore points and
 * the timer.
 *
 * What it does NOT touch is history. A graded attempt is a record of something
 * that happened and is not this function's to delete; an ungraded one was never
 * in history to begin with. Discarding is about the work in progress.
 */
function practiceDiscardAttempt() {
  _practiceDiscarding = true;
  try {
    _practiceClearDraft();
    if (typeof clearSessionParam === 'function') {
      clearSessionParam('autoSavedFiles');
      clearSessionParam('practiceExecs');
    }
    _practiceExecs = [];
    /* The in-memory copy too, not just what is on disk. Clearing only the
       stored ones left the live files sitting in state, so leaving and
       re-entering fast enough that the route never tore down brought the
       discarded work straight back. Rare, but the whole promise of this
       button is that the work is gone. */
    state.userFiles = [];
    state.userCode = '';
    state.activeFileIndex = 0;
    if (window.activeTimerInterval) {
      clearInterval(window.activeTimerInterval);
      window.activeTimerInterval = null;
    }
    state.sessionData = null;
  } catch (e) {
    console.error('[Practice] Discard failed:', e);
  }
  if (typeof toast === 'function') {
    toast('Attempt discarded — nothing was saved.', { type: 'info', duration: 3000 });
  }
  spaNavigate('browse');
  // Cleared after the navigation so destroyFn, which runs during it, still
  // sees the flag and skips its own autosave.
  setTimeout(() => { _practiceDiscarding = false; }, 0);
}

function practiceConfirmExit() {
  // The program admin window is the topmost thing: Back closes it first, so an
  // unsaved edit in it is asked about rather than dropped with the attempt.
  if (typeof practiceAdminIsOpen === 'function' && practiceAdminIsOpen()) { practiceAdminClose(); return; }
  if (_practiceSubmitted || !state.sessionData) { spaNavigate('browse'); return; }
  if (typeof showChoice !== 'function') {
    if (typeof showConfirm === 'function') {
      showConfirm('Leave attempt?', 'Your work is kept and you can pick it up where you left off.',
                  () => spaNavigate('browse'));
    } else { spaNavigate('browse'); }
    return;
  }
  /* Two real answers, so two buttons. Keeping was the only option before --
     leaving always left a resumable attempt behind, and starting genuinely
     fresh meant hunting for Retry afterwards. Keep is the primary because it
     is the one you cannot undo the other way round: work thrown away is gone,
     work kept can still be discarded later. */
  showChoice({
    title: 'Leave attempt?',
    message: 'Nothing is graded either way — the attempt is only recorded when you finish it.',
    primary: {
      label: 'Keep and leave',
      detail: 'Your code, the timer and every restore point are waiting when you come back.',
      icon: 'save'
    },
    secondary: {
      label: 'Discard attempt',
      detail: 'Throws this attempt away and starts you from scratch next time. Cannot be undone.',
      icon: 'trash-2'
    },
    danger: true,
    onSecondary: () => practiceDiscardAttempt(),
    onPrimary: () => spaNavigate('browse')
  });
}

/** Finish button / Ctrl+Shift+Enter — confirm, then grade. */
function confirmFinishAttempt() {
  if (_submitInProgress || _practiceSubmitted) return;
  if (typeof showConfirm !== 'function') { submitCode(); return; }
  const chk = _practiceCheck;
  const fresh = chk && chk.codeKey != null && chk.codeKey === _buildSubmissionSource();
  const detail = fresh
    ? `Your last check scored ${chk.passed}/${chk.total} and still matches this code — it'll be used as your result.`
    : 'You haven\'t checked this code yet, so it will be graded on how closely it matches the reference solution.';
  showConfirm('Finish attempt?', detail + ' This records the attempt and stops the timer.', () => submitCode(),
              { tone: 'primary', confirmLabel: 'Finish' });
}

/**
 * Pull the stdin out of a sample's "Input: … Output: …" body.
 *
 * Takes the sample, not its text: formatting is stored beside the characters
 * now, and sampleModel is what knows how to read a sample written either way.
 */
function _sampleStdin(sample) {
  const plain = typeof sampleModel === 'function'
    ? sampleModel(sample).text
    : String((sample && sample.content) || sample || '');
  const m = plain.match(/input\s*:?[ \t]*\r?\n([\s\S]*?)(?:\r?\n[ \t]*output\s*:|$)/i);
  if (!m) return '';
  const body = m[1].replace(/\s+$/, '');
  return body ? body + '\n' : '';
}

/** Open the run terminal already fed with a sample's input. */
function practiceRunSample(si) {
  const s = (state.activeVariant && state.activeVariant.samples || [])[si];
  if (!s) return;
  const expected = _sampleExpected(s);
  _termSampleNext = expected == null ? null : { title: s.title || ('Sample ' + (si + 1)), expected };
  runCodeWithPiston(_sampleStdin(s));
}

/** The text under a sample's "Output:" line, or null when it has none. */
function _sampleExpected(sample) {
  const plain = typeof sampleModel === 'function'
    ? sampleModel(sample).text
    : String((sample && sample.content) || sample || '');
  const m = plain.replace(/\r\n/g, '\n').match(/(?:^|\n)[ \t]*output\s*:[ \t]*\n([\s\S]*)$/i);
  return m ? m[1] : null;
}

/* Set by practiceRunSample for the run it starts, and taken by _termInit, so
   a later plain Run is not compared against a sample. */
let _termSampleNext = null;

function switchPracticeFile(fi) { loadPracticeFile(fi); }

function renderPracticeFileTabs() {
  /* Freeground borrows this editor but has its own file tabs: these ones reset
     the main file to a starter it does not have, and their menu saves drafts. */
  if (state.activeChallenge && state.activeChallenge.isFreeground && typeof fgRenderFileTabs === 'function') {
    fgRenderFileTabs();
    return;
  }
  // The template drill is one file with no tabs to show.
  if (state.activeChallenge && state.activeChallenge.notAttempt) return;
  const tabBar = document.getElementById('practice-file-tabs');
  if (!tabBar || !state.userFiles) return;
  // The main file (index 0) can be reset but never deleted — everything else is
  // a companion file you added, so it gets a remove button instead.
  /* A LOCKED FILE IS GIVEN, NOT WRITTEN. Workshop exercises hand you a header,
     a driver and utilities and ask you to fill in one file; those given files
     are locked, so the tab offers a padlock rather than a reset or a delete
     and the editor will not take edits. It is a signpost as much as a guard --
     it says where the work is. */
  tabBar.innerHTML = state.userFiles.map((f, fi) => `
    <div class="file-tab ${fi === state.activeFileIndex ? 'active' : ''}${f.locked ? ' is-locked' : ''}"
         onclick="switchPracticeFile(${fi})"
         oncontextmenu="practiceFileMenu(${fi}, this, event)"
         title="${f.locked ? 'Given to you — read only. Right-click for options.' : 'Right-click for options'}">
      <span class="file-tab-name">${escapeHTML(f.name + f.ext)}</span>
      ${f.locked
        ? `<span class="file-tab-lock" aria-label="Read only"><i data-lucide="lock" style="width:11px;height:11px;"></i></span>`
        : (fi === 0
          ? `<button class="file-tab-reset" onclick="event.stopPropagation(); resetSingleFile(${fi})" title="Reset this file to starter code">
               <i data-lucide="rotate-ccw" style="width:11px;height:11px;"></i>
             </button>`
          : `<button class="file-tab-reset" onclick="event.stopPropagation(); practiceDeleteFile(${fi})" title="Delete this file">
               <i data-lucide="x" style="width:11px;height:11px;"></i>
             </button>`)}
    </div>
  `).join('') + `<button class="file-tab-add" onclick="practiceAddFile(this)" title="Add a header / companion file"><i data-lucide="plus" style="width:13px;height:13px;"></i></button>`;
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: tabBar });
}

function savePracticeFileCode() {
  // A starter still typing itself in is only part of the file on screen.
  _starterAnimFlush();
  // The starter lock's record of which characters are yours, while the
  // editor still holds this file (js/starter-lock.js).
  if (typeof slkFlush === 'function') slkFlush();
  const textarea = document.getElementById('editor-textarea');
  if (!textarea || !state.userFiles) return;
  /* Belt and braces. The textarea is read-only so it should not have changed,
     but this is the one function that can overwrite a file wholesale, and a
     given file being quietly rewritten is exactly what the lock is for. */
  const active = state.userFiles[state.activeFileIndex];
  if (active && active.locked) return;
  // Never textarea.value — a collapsed block is not in it. This is the funnel
  // Run, Check, Finish and autosave all reach the code through.
  const full = (typeof edFullSource === 'function') ? edFullSource(textarea) : textarea.value;
  state.userFiles[state.activeFileIndex].userCode = full;
  state.userCode = full; // keep legacy field in sync
}

function loadPracticeFile(fi, opts) {
  if (!state.userFiles || fi >= state.userFiles.length) return;
  // Normally this persists the file we're switching AWAY from. On the very first
  // load of a RESTORED attempt there is no such file — the editor still holds the
  // empty template — so saving it wrote '' over the code initPractice just restored,
  // and the next autosave tick then persisted that loss. Skip it in that one case.
  if (!(opts && opts.restored)) {
    savePracticeFileCode();
    // Where you were in the file you are leaving, to come back to (editor.js).
    // Not on a `restored` load: the editor may hold another file's text then.
    if (typeof edViewRemember === 'function') {
      edViewRemember(document.getElementById('editor-textarea'), state.userFiles[state.activeFileIndex]);
    }
  }
  state.activeFileIndex = fi;
  const file = state.userFiles[fi];
  const textarea = document.getElementById('editor-textarea');
  const preCode = document.getElementById('editor-code');
  if (!textarea || !preCode) return;

  if (_starterAnimator) _starterAnimator.abort();

  const code = file.userCode || '';
  /* A recall attempt has a deliberately empty file, and "empty with a starter
     available" is exactly the condition this branch treats as "first load, put
     the starter in". Without the guard it hands the starter straight back and
     recall does nothing at all. */
  const recall = typeof examRecallOn === 'function' && examRecallOn();
  if (!code && !recall && file.starterCode && typeof SyntaxTextAnimator !== 'undefined') {
    // Only animate on first load (no user code yet)
    state.userFiles[fi].userCode = file.starterCode;
    textarea.value = '';
    preCode.innerHTML = '<br/>';
    animateStarterCode(file.starterCode, textarea, preCode);
  } else {
    textarea.value = code;
    preCode.innerHTML = edHighlight(code) + '<br/>';
  }

  if (typeof setupSpecificEditor === 'function') {
    setupSpecificEditor('editor-textarea', 'editor-pre', 'editor-code', true);
  }

  _practiceSyncLock(file);
  // A version that locks its starter: this file's starter text can be added
  // to but not changed (js/starter-lock.js).
  if (typeof slkAttach === 'function') slkAttach();

  // Update boss bar for this file. Both reads go through the reconstructed
  // source: with a block collapsed the textarea is only part of the file, and
  // writing that into userCode would delete the folded lines for good.
  const handler = () => {
    /* The textarea is read-only for a locked file, so this should not fire --
       but it is the other path that writes a file wholesale, and anything that
       dispatches an input event would otherwise overwrite handout material
       that the student is not even able to see change. */
    const on = state.userFiles[state.activeFileIndex];
    if (on && on.locked) return;
    const full = (typeof edFullSource === 'function') ? edFullSource(textarea) : textarea.value;
    on.userCode = full;
    updateBossHealthBar(full);
  };
  textarea.removeEventListener('input', textarea._inputHandler);
  textarea._inputHandler = handler;
  textarea.addEventListener('input', handler);

  // The editor now holds the whole file — put this file's folds back on screen.
  if (typeof edFoldReapply === 'function') edFoldReapply(textarea);

  /* Back where you were in this file. Setting the text put the caret at its
     end, and a plain focus() scrolled there. */
  if (typeof edViewRestore === 'function') edViewRestore(textarea, file);
  else textarea.focus();

  updateBossHealthBar((typeof edFullSource === 'function') ? edFullSource(textarea) : textarea.value);
  if (typeof updateLineNumbers === 'function') updateLineNumbers(textarea);
  renderPracticeFileTabs();
}



/** Read-only, and visibly so, exactly when the file on screen is locked.
    readOnly rather than disabled: the text stays selectable and copyable,
    which is the point of a file you were given to read. */
function _practiceSyncLock(file) {
  const textarea = document.getElementById('editor-textarea');
  const locked = !!(file && file.locked);
  if (textarea) {
    textarea.readOnly = locked;
    textarea.classList.toggle('is-locked', locked);
  }
  const area = document.querySelector('.editor-container');
  if (area) area.classList.toggle('has-locked-file', locked);
}

/* Add / Rename / Delete a companion file. The dialog itself lives in
   file-dialog.js — this is only the practice page's half of the contract. */

function practiceAddFile(anchor) {
  if (!state.userFiles) return;
  savePracticeFileCode();
  openFileDialog({
    mode: 'add',
    files: state.userFiles,
    mainCode: (state.userFiles[0] || {}).userCode || '',
    canPair: true,
    anchor: anchor || document.querySelector('.file-tab-add'),
    onSubmit: (r) => {
      const made = [{ name: r.name, ext: r.ext, body: r.guard ? fdGuardText(r.name) : '' }];
      if (r.pair) made.push({ name: r.name, ext: '.c', body: fdPairText(r.name) });
      made.forEach(f => {
        if (state.userFiles.some(x => x.name === f.name && x.ext === f.ext)) return;
        state.userFiles.push({ id: generateId(), name: f.name, ext: f.ext, starterCode: '', code: '', userCode: f.body });
      });
      // Wire it in, or the new file is never part of the translation unit.
      if (r.include && state.userFiles[0]) {
        state.userFiles[0].userCode = fdInsertInclude(state.userFiles[0].userCode, r.name + r.ext);
        if (state.activeFileIndex === 0) {
          const ta = document.getElementById('editor-textarea');
          if (ta) { ta.value = state.userFiles[0].userCode; ta.dispatchEvent(new Event('input', { bubbles: true })); }
        }
      }
      loadPracticeFile(state.userFiles.length - 1);
      renderPracticeFileTabs();
    }
  });
}


/* ── Right-clicking a file tab ────────────────────────────────
   Rename used to be the only thing right-click did, and it was invisible --
   the tab's title attribute was the only place it was written down. A menu
   says what is on offer, and it is where the lock can be taken off.

   THE LOCK IS A SIGNPOST, NOT A CELL. Handout files are locked so that the
   tab bar tells you where the work is, but it is your library: if you want to
   change the driver, or you are the one writing the exercise, the way to do
   it should be one click away rather than a trip to Admin.
   -------------------------------------------------------------- */
function _pfmClose() {
  const el = document.getElementById('file-menu');
  if (el) el.remove();
  document.removeEventListener('mousedown', _pfmOutside, true);
  document.removeEventListener('keydown', _pfmEsc, true);
}

function _pfmOutside(e) {
  const el = document.getElementById('file-menu');
  if (el && !el.contains(e.target)) _pfmClose();
}

function _pfmEsc(e) {
  if (e.key === 'Escape') { e.stopPropagation(); _pfmClose(); }
}

function practiceFileMenu(fi, anchor, e) {
  if (e) e.preventDefault();
  if (!state.userFiles || fi >= state.userFiles.length) return;
  // Right-clicking again puts it away rather than opening a second one.
  if (document.getElementById('file-menu')) { _pfmClose(); return; }

  const f = state.userFiles[fi];
  const label = escapeHTML(f.name + f.ext);
  const items = [];

  if (f.locked) {
    items.push(['unlock', 'unlock', 'Unlock this file',
                'It was given to you — editing it changes the exercise.']);
    items.push(['reset', 'rotate-ccw', 'Restore the given version', '']);
  } else {
    items.push(['rename', 'pencil', 'Rename…', '']);
    items.push(['lock', 'lock', 'Lock this file', 'Read it, but do not edit it.']);
    if (fi === 0) items.push(['reset', 'rotate-ccw', 'Reset to starter code', '']);
    else items.push(['delete', 'trash-2', 'Delete this file', '']);
  }
  if (typeof fgOpen === 'function') {
    items.push(['freeground', 'terminal', 'Open a copy in Freeground', 'Your code as it is now, to experiment on. The attempt is kept.']);
  }

  const el = document.createElement('div');
  el.id = 'file-menu';
  el.className = 'file-menu';
  el.innerHTML = '<div class="file-menu-title">' + label + '</div>'
    + items.map(([act, icon, text, hint]) =>
        '<button type="button" class="file-menu-item' + (act === 'delete' ? ' is-danger' : '') + '" data-act="' + act + '">'
        + '<i data-lucide="' + icon + '"></i>'
        + '<span><strong>' + text + '</strong>'
        + (hint ? '<em>' + hint + '</em>' : '') + '</span></button>').join('');

  document.body.appendChild(el);

  // Placed under the tab, nudged back on screen if it would fall off the edge.
  const r = (anchor || document.body).getBoundingClientRect();
  el.style.top = (r.bottom + 4) + 'px';
  el.style.left = Math.max(6, Math.min(r.left, window.innerWidth - el.offsetWidth - 6)) + 'px';

  el.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.file-menu-item');
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    _pfmClose();
    if (act === 'rename') practiceRenameFile(fi, anchor);
    else if (act === 'delete') practiceDeleteFile(fi);
    else if (act === 'reset') practiceRestoreFile(fi);
    else if (act === 'lock' || act === 'unlock') practiceToggleFileLock(fi);
    else if (act === 'freeground') practiceOpenInFreeground();
  });

  document.addEventListener('mousedown', _pfmOutside, true);
  document.addEventListener('keydown', _pfmEsc, true);
  if (typeof lucide !== 'undefined') lucide.createIcons({ el: el });
}

/** Every file of the attempt, as typed so far, into a new Freeground tab.
    Leaving saves the attempt's draft, and Back returns to it. */
function practiceOpenInFreeground() {
  if (!state.userFiles || !state.activeChallenge || typeof fgOpen !== 'function') return;
  savePracticeFileCode();
  const files = state.userFiles.map(f => ({ name: f.name, ext: f.ext, code: f.userCode || '' }));
  fgOpen({ newTab: { name: (state.activeChallenge.title || 'Program') + ' (mine)', files, from: 'attempt:' + state.activeChallenge.id }, back: 'practice' });
}

/** Turn the lock on or off for one file, from the attempt. */
function practiceToggleFileLock(fi) {
  if (!state.userFiles || fi >= state.userFiles.length) return;
  const f = state.userFiles[fi];
  // Save what is on screen BEFORE the lock changes, or an edit to the file
  // being locked is lost, and the file being unlocked picks up the other's text.
  savePracticeFileCode();
  f.locked = !f.locked;
  loadPracticeFile(state.activeFileIndex, { restored: true });
  renderPracticeFileTabs();
  if (typeof _practiceAutoSave === 'function') _practiceAutoSave();
  if (typeof toast === 'function') {
    toast(f.name + f.ext + (f.locked ? ' is locked — read only.' : ' can be edited now.'),
          { type: 'info', duration: 2600 });
  }
}

/** Put a file back to the version it was given as. */
function practiceRestoreFile(fi) {
  if (!state.userFiles || fi >= state.userFiles.length) return;
  const f = state.userFiles[fi];
  const name = f.name + f.ext;
  const go = () => {
    // Keep what is on screen if it is another file; this one is replaced.
    if (fi !== state.activeFileIndex) savePracticeFileCode();
    // The text is being replaced, so its folds no longer describe it.
    else if (typeof edFoldReset === 'function') edFoldReset();
    f.userCode = f.starterCode || '';
    loadPracticeFile(state.activeFileIndex, { restored: true });
    renderPracticeFileTabs();
    if (typeof _practiceAutoSave === 'function') _practiceAutoSave();
  };
  if (typeof showConfirm === 'function') {
    showConfirm('Restore file', 'Put "' + name + '" back to the version you were given?', go);
  } else { go(); }
}

function practiceRenameFile(fi, anchor) {
  if (!state.userFiles || fi >= state.userFiles.length) return;
  /* Renaming a given file breaks the #include that reaches it. */
  if (state.userFiles[fi].locked) return;
  savePracticeFileCode();
  openFileDialog({
    mode: 'rename',
    files: state.userFiles,
    index: fi,
    anchor: anchor,
    onSubmit: (r) => {
      state.userFiles[fi].name = r.name;
      state.userFiles[fi].ext = r.ext;
      renderPracticeFileTabs();
      if (typeof _practiceAutoSave === 'function') _practiceAutoSave();
    }
  });
}

/**
 * Remove a companion file. The main file stays — every other file is optional,
 * but without main there is nothing to compile. A stray .c gets appended to the
 * translation unit, so being unable to delete one meant a single typo could
 * break every Run for the rest of the attempt.
 */
function practiceDeleteFile(fi) {
  if (!state.userFiles || fi <= 0 || fi >= state.userFiles.length) return;
  const f = state.userFiles[fi];
  if (f.locked) {
    if (typeof toast === 'function') toast(f.name + f.ext + ' was given to you — it cannot be deleted.', { type: 'info' });
    return;
  }
  const label = f.name + f.ext;
  const go = () => {
    savePracticeFileCode();          // keep edits to whatever is on screen now
    state.userFiles.splice(fi, 1);
    state.activeFileIndex = Math.max(0, Math.min(state.activeFileIndex, state.userFiles.length - 1));
    // `restored` skips loadPracticeFile's own save — the editor still holds the
    // DELETED file's text, and saving it now would write it over its neighbour.
    loadPracticeFile(state.activeFileIndex, { restored: true });
    renderPracticeFileTabs();
    if (typeof _practiceAutoSave === 'function') _practiceAutoSave();
  };
  const written = (f.userCode || '').trim().length > 0;
  if (written && typeof showConfirm === 'function') {
    showConfirm('Delete file?', `Delete ${label}? The code in it is lost, and any #include "${label}" left behind will stop the program compiling.`, go);
  } else {
    go();
  }
}


let _starterAnimAborted = false;
let _starterAnimator = null;

/** Is a starter-code fill actually running right now? */
function _starterAnimRunning() {
  return !!(_starterAnimator && _starterAnimator._aborted === false && !_starterAnimator._forceComplete);
}

/**
 * Skip the fill.
 *
 * The guard on createdAt is against the very click that opened the attempt
 * also finishing the animation before it has drawn a character.
 */
/**
 * Finish a running starter fill NOW, synchronously: the whole starter goes into
 * the editor and the animator is dropped.
 *
 * Skip (complete()) is not enough for anything that reads the editor next: it
 * lets the loop finish on its next frame, so a tab switch or a Run in the same
 * call still read the part typed so far -- and saved it, cutting the file down
 * to its first line or two.
 */
function _starterAnimFlush() {
  const anim = _starterAnimator;
  if (!anim || anim._aborted || typeof anim.targetCode !== 'string') return;
  const textarea = document.getElementById('editor-textarea');
  const preCode = document.getElementById('editor-code');
  anim.abort();
  _starterAnimator = null;
  if (!textarea) return;
  textarea.value = anim.targetCode;
  if (preCode) preCode.innerHTML = edHighlight(anim.targetCode) + '<br/>';
  state.userCode = anim.targetCode;
  // Supersedes the fill's last debounced boss update, which carries the partial text.
  updateBossHealthBar(anim.targetCode);
  if (typeof updateLineNumbers === 'function') updateLineNumbers(textarea);
}

function _starterAnimSkip() {
  if (!_starterAnimRunning()) return;
  if (_starterAnimator.createdAt && (Date.now() - _starterAnimator.createdAt < 50)) return;
  _starterAnimator.complete();
}

document.addEventListener('click', (e) => {
  if (!e.target) return;
  /* THE EDITOR IS NOT AN EXCEPTION. It used to be — 'textarea' sat in this
     list — which meant clicking the one place you would naturally click while
     watching code fill itself in was the one place that did nothing. Other
     textareas still are exceptions, because clicking into the description
     editor is not a request to skip anything. */
  const inEditor = e.target.closest('#editor-textarea');
  if (!inEditor && (e.target.closest('button') || e.target.closest('select') ||
                    e.target.closest('input') || e.target.closest('textarea') ||
                    e.target.closest('.file-tab'))) {
    return;
  }
  _starterAnimSkip();
});

/* Typing skips it too, and this one is not just impatience being served: the
   fill writes the whole of textarea.value on every frame, so a keystroke
   landing mid-animation was overwritten and lost. Finishing first means what
   you typed survives. */
document.addEventListener('keydown', (e) => {
  if (!_starterAnimRunning()) return;
  if (e.key === 'Escape' || e.key === 'Tab') return;   // leaving or moving on, not typing
  _starterAnimSkip();
}, true);

/** MiSide-style animation for starter code appearing in the editor (DOM-safe) */
async function animateStarterCode(code, textarea, preCode) {
  _starterAnimAborted = false;

  // Abort any previous animator
  if (_starterAnimator) _starterAnimator.abort();

  if (typeof SyntaxTextAnimator !== 'undefined') {
    _starterAnimator = new SyntaxTextAnimator({
      speed: 18,
      onProgress: (typed) => {
        updateBossHealthBar(typed);
        /* The gutter only changes when a line is added. Rebuilt for every
           character it was the fill's main script cost: the whole gutter's
           HTML, a fold scan of the whole text and a forced layout, ~40
           times a second. The finish (onComplete) draws it once more. */
        if (typed.length === 1 || typed.charCodeAt(typed.length - 1) === 10) {
          if (typeof updateLineNumbers === 'function') updateLineNumbers(textarea);
        }
      },
      onComplete: () => {
        if (typeof state !== 'undefined') state.userCode = code;
        updateBossHealthBar(code);
        if (typeof updateLineNumbers === 'function') updateLineNumbers(textarea);
      }
    });
    _starterAnimator.createdAt = Date.now();

    // Sync state as animation progresses
    const anim = _starterAnimator;
    await anim.animate(code, preCode, textarea, edHighlight);
    /* Released once it is over. Neither _aborted nor _forceComplete is set by
       a natural finish, so without this the animator sat there looking like a
       live one and every later click called complete() on a corpse. Only if it
       is still this one: a newer fill may have started while this one ran. */
    if (_starterAnimator === anim) _starterAnimator = null;
  } else {
    // Fallback if animation class is missing
    textarea.value = code;
    preCode.innerHTML = edHighlight(code) + '<br/>';
  }

  if (!_starterAnimAborted && typeof state !== 'undefined') {
    state.userCode = code;
  }
}

/**
 * Write the clock. Counting UP is a stopwatch, so it gets a millisecond field;
 * counting DOWN reads better as whole seconds (a countdown's last digits are
 * just noise, and the auto-submit fires on the second anyway).
 *
 * The ms live in their own element rather than the same string so they can be
 * styled down — three digits at full weight dominated the topbar.
 */
function _paintTimer(el, main, ms) {
  const split = el.children.length === 2 && el.firstElementChild.classList.contains('timer-main');
  if (ms == null) {
    if (split) el.textContent = main;
    else if (el.textContent !== main) el.textContent = main;
    return;
  }
  if (!split) el.innerHTML = '<span class="timer-main"></span><span class="timer-ms"></span>';
  const [a, b] = el.children;
  if (a.textContent !== main) a.textContent = main;
  const msText = '.' + String(ms).padStart(3, '0');
  // Under a blurred window each of these writes re-blurred the
  // whole screen; the seconds still move (perf-freeze.js).
  if (typeof perfFreezeActive === 'function' && perfFreezeActive()) return;
  if (b.textContent !== msText) b.textContent = msText;
}

/**
 * Counting up refreshes 10×/s so the millisecond field still runs; a
 * countdown only changes once a second, so it stays on a 1 s tick.
 * It was 30×/s: each write restyles, lays out and repaints the frosted pill,
 * about 2-3% of a core in both the page and the compositor on an idle
 * attempt, and three digits changing faster than the eye reads them gave
 * nothing for it.
 */
function _practiceStartTimerTicker() {
  if (window.activeTimerInterval) clearInterval(window.activeTimerInterval);
  const countingDown = !!(state.sessionData && state.sessionData.timeLimit > 0);
  /* Interval first, paint second. The first paint can find the countdown
     already over, and the clearInterval it makes then must have this interval
     to clear -- painted first, it cleared nothing and the new interval went on
     to grade the attempt again a second later. */
  window.activeTimerInterval = setInterval(updatePracticeTimerDisplay, countingDown ? 1000 : 100);
  updatePracticeTimerDisplay();
}

function updatePracticeTimerDisplay() {
  if (!state.sessionData) {
    if (window.activeTimerInterval) clearInterval(window.activeTimerInterval);
    return;
  }
  if (state.sessionData.paused) return;

  const elapsedMs = Date.now() - state.sessionData.startTime;
  const elapsed = Math.floor(elapsedMs / 1000);
  const displayEl = document.getElementById('practice-timer');
  if (!displayEl) return;

  if (state.sessionData.timeLimit > 0) {
    const remaining = state.sessionData.timeLimit - elapsed;
    if (remaining <= 0) {
      _paintTimer(displayEl, '00:00', null);
      displayEl.classList.add('timer-expired');
      displayEl.classList.remove('timer-warning');
      if (window.activeTimerInterval) clearInterval(window.activeTimerInterval);
      _showTimesUpFlash();
      submitCode();
    } else {
      _paintTimer(displayEl, formatTimeDisplay(remaining), null);
      displayEl.classList.remove('timer-expired');
      // Last-minute warning: pulse the timer so the user notices time slipping
      displayEl.classList.toggle('timer-warning', remaining <= 60);
    }
  } else {
    _paintTimer(displayEl, formatTimeDisplay(elapsed), elapsedMs % 1000);
    displayEl.classList.remove('timer-expired', 'timer-warning');
  }
}

/* ── Right-click the clock to change the timer mid-attempt ──────
   The timer is chosen once in the Session Setup dialog before the attempt
   starts, which left no way to switch to a countdown (or clear one) without
   abandoning the attempt. */

function _timerMenuClose() {
  const el = document.getElementById('timer-menu');
  if (el) el.remove();
  document.removeEventListener('mousedown', _timerMenuOutside, true);
  document.removeEventListener('keydown', _timerMenuKey, true);
}

function _timerMenuOutside(e) {
  const el = document.getElementById('timer-menu');
  if (!el) return;
  // A press on the clock itself is the toggle. Without this exemption the
  // right-click closed the menu here on mousedown and openTimerMenu then
  // reopened it on contextmenu, so it never appeared to close.
  if (e.target.closest && e.target.closest('.timer-display')) return;
  if (!el.contains(e.target)) _timerMenuClose();
}

function _timerMenuKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); _timerMenuClose(); }
}

/** @param {MouseEvent} e right-click on the timer chip */
/* The clock the menu edits. Same seam as the description editor: the menu was
   reading state.sessionData directly, so on the set screen -- which keeps its
   clock on _pset -- it returned at the first line and right-clicking did
   nothing at all. */
let _timerCtx = null;
function setPracticeTimerCtx(ctx) { _timerCtx = ctx; }
function practiceTimerCtx() {
  return _timerCtx || {
    active: () => !!state.sessionData,
    getLimit: () => (state.sessionData && state.sessionData.timeLimit) || 0,
    apply: (secs, restart) => applyPracticeTimer(secs, restart),
    adjust: (delta) => adjustPracticeTimer(delta)
  };
}

/**
 * Move what a clock shows by `delta` seconds without restarting it: minus
 * takes time off the clock, plus gives it back. A stopwatch's elapsed time
 * moves; a countdown's time left moves -- and never to zero, which would end
 * the attempt, and past its full length the length itself grows. Works on any
 * clock kept as { startTime, timeLimit, paused, pausedAt }, which is how both
 * the program screen and a practice set keep theirs.
 */
function shiftTimerClock(clock, delta) {
  if (!clock || !delta) return;
  const now = clock.paused && clock.pausedAt ? clock.pausedAt : Date.now();
  const elapsed = (now - clock.startTime) / 1000;
  if (clock.timeLimit > 0) {
    const left = Math.max(1, clock.timeLimit - elapsed + delta);
    let spent = clock.timeLimit - left;
    if (spent < 0) { clock.timeLimit = Math.round(clock.timeLimit - spent); spent = 0; }
    clock.startTime = now - spent * 1000;
  } else {
    clock.startTime = now - Math.max(0, elapsed + delta) * 1000;
  }
}

/* A paused clock reads PAUSED, so a change made while paused did not show at
   all. Show the new time for a moment, then the word comes back. */
function timerFlashPaused(el, clock, fmt) {
  if (!el || !clock || !clock.paused) return false;
  const elapsed = Math.floor(((clock.pausedAt || Date.now()) - clock.startTime) / 1000);
  el.innerText = fmt(clock.timeLimit > 0 ? Math.max(0, clock.timeLimit - elapsed) : Math.max(0, elapsed));
  clearTimeout(el._pausedFlash);
  el._pausedFlash = setTimeout(() => { if (clock.paused && el.isConnected) el.innerText = 'PAUSED'; }, 1400);
  return true;
}

function adjustPracticeTimer(delta) {
  const sd = state.sessionData;
  if (!sd) return;
  shiftTimerClock(sd, delta);
  state.timeLimit = sd.timeLimit;
  setSessionParam('timeLimit', sd.timeLimit);
  setSessionParam('practiceStartTime', sd.startTime);
  if (!timerFlashPaused(document.getElementById('practice-timer'), sd, formatTimeDisplay)) updatePracticeTimerDisplay();
}

function openTimerMenu(e) {
  if (e) e.preventDefault();
  const ctx = practiceTimerCtx();
  if (!ctx.active()) return;
  // Right-clicking again is "put it away", not "open it a second time".
  if (document.getElementById('timer-menu')) { _timerMenuClose(); return; }

  const limit = ctx.getLimit() || 0;
  const h = Math.floor(limit / 3600), m = Math.floor((limit % 3600) / 60), s = limit % 60;
  const mode = limit > 0 ? 'down' : 'up';

  const el = document.createElement('div');
  el.id = 'timer-menu';
  el.className = 'timer-menu';
  el.innerHTML = `
    <div class="timer-menu-title"><i data-lucide="timer" style="width:13px;height:13px;"></i> Timer</div>
    <div class="timer-menu-modes" role="radiogroup" aria-label="Timer mode">
      <button type="button" class="timer-mode${mode === 'up' ? ' active' : ''}" data-mode="up" role="radio" aria-checked="${mode === 'up'}">
        <i data-lucide="arrow-up-circle" style="width:13px;height:13px;"></i> Count up
      </button>
      <button type="button" class="timer-mode${mode === 'down' ? ' active' : ''}" data-mode="down" role="radio" aria-checked="${mode === 'down'}">
        <i data-lucide="arrow-down-circle" style="width:13px;height:13px;"></i> Countdown
      </button>
    </div>
    <div class="timer-menu-fields" id="timer-menu-fields">
      <label>H <input type="number" id="tm-h" min="0" max="23" value="${h}"></label>
      <label>M <input type="number" id="tm-m" min="0" max="59" value="${m}"></label>
      <label>S <input type="number" id="tm-s" min="0" max="59" value="${s}"></label>
    </div>
    <div class="timer-menu-presets" id="timer-menu-presets">
      ${[5, 15, 30, 60].map(mins => `<button type="button" class="timer-preset" data-mins="${mins}">${mins < 60 ? mins + 'm' : '1h'}</button>`).join('')}
    </div>
    ${typeof practiceTimerCtx().adjust === 'function' ? `
    <div class="timer-menu-adjust" id="tm-adjust">
      <span class="timer-menu-adjust-label">Adjust the clock</span>
      <div class="timer-menu-adjust-row">
        ${[[-3600, '-1h'], [-600, '-10m'], [-60, '-1m'], [60, '+1m'], [600, '+10m'], [3600, '+1h']].map(([d, l]) =>
          `<button type="button" class="timer-adjust${d < 0 ? ' is-minus' : ''}" data-delta="${d}" title="${d < 0 ? 'Take' : 'Give back'} ${l.slice(1)}">${l.replace('-', '\u2212')}</button>`).join('')}
      </div>
    </div>` : ''}
    <label class="timer-menu-restart">
      <input type="checkbox" id="tm-restart"> Restart the clock from zero
    </label>
    <p class="timer-menu-note" id="tm-note"></p>
    <div class="timer-menu-actions">
      <button type="button" class="btn btn-ghost btn-sm" id="tm-cancel">Cancel</button>
      <button type="button" class="btn btn-primary btn-sm" id="tm-apply">Apply</button>
    </div>`;
  document.body.appendChild(el);

  // Anchor under the clock, clamped to the viewport so it can't run off-screen.
  const anchor = (e && e.currentTarget && e.currentTarget.getBoundingClientRect)
    ? e.currentTarget.getBoundingClientRect()
    : { left: window.innerWidth - 280, bottom: 56 };
  const w = el.offsetWidth;
  el.style.left = Math.max(8, Math.min(anchor.left, window.innerWidth - w - 8)) + 'px';
  el.style.top = (anchor.bottom + 8) + 'px';

  let picked = mode;
  const fields = el.querySelector('#timer-menu-fields');
  const presets = el.querySelector('#timer-menu-presets');
  const restart = el.querySelector('#tm-restart');
  const note = el.querySelector('#tm-note');

  const paint = () => {
    const down = picked === 'down';
    fields.classList.toggle('disabled', !down);
    presets.classList.toggle('disabled', !down);
    fields.querySelectorAll('input').forEach(i => { i.disabled = !down; });
    presets.querySelectorAll('button').forEach(b => { b.disabled = !down; });
    el.querySelectorAll('.timer-mode').forEach(b => {
      const on = b.dataset.mode === picked;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', String(on));
    });
    note.textContent = down
      ? (restart.checked
        ? 'The countdown starts now with the full time.'
        : 'The countdown continues from the time already spent — it may end immediately.')
      : (restart.checked
        ? 'The stopwatch starts again from 00:00.'
        : 'The stopwatch keeps the time already spent.');
  };

  el.querySelectorAll('.timer-mode').forEach(b => {
    b.onclick = () => {
      picked = b.dataset.mode;
      // A countdown measured from an attempt already underway would usually be
      // over before it started, so default that switch to a fresh clock.
      if (picked === 'down' && mode !== 'down') restart.checked = true;
      paint();
    };
  });
  presets.querySelectorAll('.timer-preset').forEach(b => {
    b.onclick = () => {
      const mins = parseInt(b.dataset.mins, 10);
      el.querySelector('#tm-h').value = Math.floor(mins / 60);
      el.querySelector('#tm-m').value = mins % 60;
      el.querySelector('#tm-s').value = 0;
    };
  });
  restart.onchange = paint;
  // Takes effect at once and keeps the menu open, so it can be pressed again.
  el.querySelectorAll('.timer-adjust').forEach(b => {
    b.onclick = () => {
      const c = practiceTimerCtx();
      if (typeof c.adjust === 'function') c.adjust(parseInt(b.dataset.delta, 10) || 0);
      b.classList.remove('is-hit'); void b.offsetWidth; b.classList.add('is-hit');
    };
  });
  el.querySelector('#tm-cancel').onclick = _timerMenuClose;
  el.querySelector('#tm-apply').onclick = () => {
    const secs = picked === 'down'
      ? (parseInt(el.querySelector('#tm-h').value, 10) || 0) * 3600 +
        (parseInt(el.querySelector('#tm-m').value, 10) || 0) * 60 +
        (parseInt(el.querySelector('#tm-s').value, 10) || 0)
      : 0;
    practiceTimerCtx().apply(secs, restart.checked);
    _timerMenuClose();
  };

  paint();
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: el });
  document.addEventListener('mousedown', _timerMenuOutside, true);
  document.addEventListener('keydown', _timerMenuKey, true);
  const first = el.querySelector('.timer-mode.active');
  if (first) first.focus();
}

/**
 * @param {number} seconds 0 counts up, anything else counts down from there
 * @param {boolean} restart start the clock again from zero
 */
function applyPracticeTimer(seconds, restart) {
  if (!state.sessionData) return;
  state.sessionData.timeLimit = seconds;
  state.timeLimit = seconds;
  setSessionParam('timeLimit', seconds);

  if (restart) {
    state.sessionData.startTime = Date.now();
    // A paused clock must not bank the time it spent paused before the reset.
    if (state.sessionData.paused) state.sessionData.pausedAt = state.sessionData.startTime;
    setSessionParam('practiceStartTime', state.sessionData.startTime);
  }

  const displayEl = document.getElementById('practice-timer');
  if (displayEl) {
    displayEl.classList.remove('timer-expired', 'timer-warning');
    displayEl.textContent = '';       // drop the old structure so _paintTimer rebuilds
  }
  // Paused stays paused: applying a setting shouldn't secretly resume the clock.
  if (state.sessionData.paused) {
    if (displayEl) displayEl.innerText = 'PAUSED';
    return;
  }
  _practiceStartTimerTicker();
}

/** Brief full-screen "TIME'S UP" flash shown right before the auto-submit result. */
function _showTimesUpFlash() {
  let el = document.getElementById('times-up-flash');
  if (el) el.remove();
  el = document.createElement('div');
  el.id = 'times-up-flash';
  el.className = 'times-up-flash';
  el.innerHTML = '<span>TIME\'S UP</span>';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

async function submitCode() {
  if (!state.activeVariant) return;
  // Graded once. _submitInProgress is over within the call, so on its own it
  // let a second expiry tick record the same attempt again.
  if (_submitInProgress || _practiceSubmitted) return;
  _submitInProgress = true;

  // Disable submit button visually
  const submitBtn = _practiceSubmitBtn();
  if (submitBtn) { submitBtn.disabled = true; submitBtn.style.opacity = '0.6'; }

  _practiceSubmitted = true;
  if (typeof psfxWorkStop === 'function') psfxWorkStop();
  if (typeof psfxPowerUp === 'function') psfxPowerUp();
  if (window.activeTimerInterval) clearInterval(window.activeTimerInterval);
  if (_autoSaveInterval) { clearInterval(_autoSaveInterval); _autoSaveInterval = null; }
  clearSessionParam('autoSavedFiles');
  clearSessionParam('practiceStartTime');
  // The attempt is over; its restore points must not reload into the next one.
  clearSessionParam('practiceExecs');

  // Save the currently active file's code
  savePracticeFileCode();

  const variant = state.activeVariant;
  const files = variant.files && variant.files.length > 0 ? variant.files : null;

  // Build per-file diffs array: [{ fileName, diffs }]
  let allFileDiffs = [];
  let totalScore = 0, totalLines = 0;

  // Each entry carries the RAW sources as well as the diff rows: the solution
  // page re-diffs from them when you change the comparison options, and copies
  // from them — rebuilding source out of diff rows loses comments and blank
  // lines and gives you something that doesn't compile.
  if (files && state.userFiles) {
    files.forEach((targetFile, fi) => {
      const userFile = state.userFiles.find(uf => uf.name === targetFile.name && uf.ext === targetFile.ext) ||
                       state.userFiles[fi] || { userCode: '' };
      const userCode = userFile.userCode || '';
      const expectedCode = targetFile.code || '';
      const { diffs, scoreCount, cLinesLen } = computeDiffs(userCode, expectedCode, { ext: targetFile.ext });
      allFileDiffs.push({
        fileName: targetFile.name + targetFile.ext,
        name: targetFile.name, ext: targetFile.ext,
        diffs, userCode, expectedCode
      });
      totalScore += scoreCount;
      totalLines += cLinesLen;
    });
  } else {
    const textarea = document.getElementById('editor-textarea');
    if (textarea) state.userCode = textarea.value;
    const expectedCode = variant.code || '';
    const { diffs, scoreCount, cLinesLen } = computeDiffs(state.userCode, expectedCode);
    allFileDiffs.push({
      fileName: 'main.c', name: 'main', ext: '.c',
      diffs, userCode: state.userCode || '', expectedCode
    });
    totalScore += scoreCount;
    totalLines += cLinesLen;
  }

  const percentage = totalLines > 0 ? Math.round((totalScore / totalLines) * 100) : 0;

  // ── Grading ──
  // Finishing an attempt NEVER compiles or runs anything: test cases are run on
  // demand with "Check Code", so the results modal opens immediately. If the last
  // manual check still matches the code being submitted we reuse its pass rate
  // (nothing is re-run); otherwise the score is the reference-code match.
  let testResults = null;
  let scoreBasis = 'reference';
  let baseScore = percentage;

  const cachedCheck = _practiceCheck;
  if (cachedCheck && cachedCheck.codeKey != null && cachedCheck.codeKey === _buildSubmissionSource() &&
      Array.isArray(cachedCheck.tests) && cachedCheck.tests.length > 0) {
    // testScore is the tests-only pass rate (check.passed/total also folds in
    // the minimum-requirement checks, which aren't part of the score).
    testResults = cachedCheck.tests.filter(Boolean);
    baseScore = typeof cachedCheck.testScore === 'number' ? cachedCheck.testScore : percentage;
    scoreBasis = 'tests';
  }

  const hintPenalty = (state.sessionData.hintsUsed || 0) * 5;
  const finalPercentage = Math.max(0, Math.min(baseScore, 100) - hintPenalty);
  const isPerfect = finalPercentage === 100;
  const submitTime = Date.now();
  const durationSeconds = Math.round((submitTime - state.sessionData.startTime) / 1000);
  const primaryUserCode = state.userFiles ? (state.userFiles[0]?.userCode || '') : state.userCode;

  const attemptCounter = (state.activeAttempts[state.activeChallenge.id] || 0) + 1;

  // FIX: Capture all files safely instead of just file[0]
  const savedUserFiles = state.userFiles ? JSON.parse(JSON.stringify(state.userFiles)) : null;
  const savedTargetFiles = variant.files ? JSON.parse(JSON.stringify(variant.files)) : null;

  const historyEntry = {
    id: generateId(),
    challengeId: state.activeChallenge.id,
    challengeTitle: `${state.activeChallenge.title} - ${state.activeVariant.name}`,
    // Stored explicitly so analytics never has to parse it back out of the title.
    variantName: state.activeVariant.name || '',
    category: (() => { const folder = state.nodes.find(n => n.id === state.activeChallenge.parentId); return folder ? folder.name : 'Uncategorized'; })(),
    date: new Date().toLocaleDateString(),
    startTime: state.sessionData.startTime,
    submitTime: submitTime,
    duration: durationSeconds,
    score: finalPercentage,
    attemptNumber: attemptCounter,
    
    // FIX: Store the arrays instead of a single string, fallback to strings for legacy
    userCode: primaryUserCode,
    expectedCode: variant.files ? variant.files[0]?.code || '' : variant.code || '',
    userFiles: savedUserFiles,     // NEW: Required to prevent data loss in history
    targetFiles: savedTargetFiles, // NEW: Required to prevent data loss in history
    scoreBasis: scoreBasis,
    testsPassed: testResults ? testResults.filter(r => r.passed).length : null,
    testsTotal: testResults ? testResults.length : null,
    // How the attempt was taken: recall, and runs against any budget.
    ...(typeof examRecord === 'function' ? examRecord() : {}),
    /* WHAT went wrong, not just how much. Classified during the attempt from
       every compile error, warning and crash; see mistakes.js. */
    mistakes: (function () {
      // A test that ran and produced the wrong text is its own kind of mistake,
      // and the only one with no compiler diagnostic behind it.
      if (typeof mistakeNote === 'function' && testResults
          && testResults.some(r => r && !r.passed && !r.error)) {
        mistakeNote('wrong-output');
      }
      return typeof mistakeFlush === 'function'
        ? mistakeFlush(state.activeChallenge.id) : [];
    })()
  };

  // Gamification badges
  const earnedBadges = [];
  const hour = new Date().getHours();
  if (!state.badges) state.badges = [];
  if (isPerfect && attemptCounter === 1 && !state.badges.includes('Flawless')) { state.badges.push('Flawless'); earnedBadges.push({ name: 'Flawless', icon: '🎯', desc: '100% on First Try' }); }
  if (isPerfect && durationSeconds < 60 && !state.badges.includes('Speed Demon')) { state.badges.push('Speed Demon'); earnedBadges.push({ name: 'Speed Demon', icon: '⚡', desc: 'Perfect in Under 60s' }); }
  if ((hour >= 22 || hour < 4) && !state.badges.includes('Night Owl')) { state.badges.push('Night Owl'); earnedBadges.push({ name: 'Night Owl', icon: '🦉', desc: 'Late Night Coder' }); }
  if (attemptCounter >= 5 && !state.badges.includes('Persistent')) { state.badges.push('Persistent'); earnedBadges.push({ name: 'Persistent', icon: '💪', desc: '5+ Attempts on One Challenge' }); }
  if (state.history.length >= 49 && !state.badges.includes('Marathoner')) { state.badges.push('Marathoner'); earnedBadges.push({ name: 'Marathoner', icon: '🏃', desc: '50+ Total Submissions' }); }

  /* A finished program pays into the language run's stamina. Studying is how
     you refill the tank you spend out there; see langRunEarnStamina in
     js/language.js. Paid on completion regardless of score -- the run is a
     reward for doing the work, not a second exam on it. */
  if (typeof langRunEarnStamina === 'function') langRunEarnStamina(1);
  state.history.unshift(historyEntry);
  _practiceTrimHistoryCode();
  state.activeAttempts[state.activeChallenge.id] = isPerfect ? 0 : attemptCounter;
  _practiceClearDraft();   // graded: the draft is not wanted on the next visit
  // Spaced-repetition: schedule the next review based on this attempt's score.
  if (typeof recordReview === 'function') recordReview('challenge', state.activeChallenge.id, finalPercentage);
  // Quest penalties: a verified completion (≥ threshold) auto-clears matching penalties.
  if (window.questPenalty && window.questPenalty.notifyActivity) {
    window.questPenalty.notifyActivity('coding', state.activeChallenge.id, finalPercentage);
  }
  state.lastDiffs = allFileDiffs[0]?.diffs || []; // legacy single-file compat
  state.lastFileDiffs = allFileDiffs;
  saveData();

  setSessionParam('lastDiffs', allFileDiffs[0]?.diffs || []);
  setSessionParam('lastFileDiffs', allFileDiffs);

  const perFileScores = allFileDiffs.map((fd) => {
    const fileDiffLines = fd.diffs || [];
    const totalL = fileDiffLines.length || 1;
    const matchedL = fileDiffLines.filter(d => d.status === 'perfect').length;
    return { name: fd.fileName, score: Math.round((matchedL / totalL) * 100) };
  });
  const prevLogs = state.history.filter(h => h.challengeId === state.activeChallenge.id && h.id !== historyEntry.id);
  const prevScore = prevLogs.length > 0 ? prevLogs[0].score : null;
  const bestScore = prevLogs.length > 0 ? Math.max(...prevLogs.map(l => l.score || 0), finalPercentage) : finalPercentage;

  // Everything the solution page needs to introduce this attempt — it has no
  // other way to know what you scored or how long it took.
  setSessionParam('solutionSummary', {
    challengeId: state.activeChallenge.id,
    variantId: state.activeVariant.id,
    title: state.activeChallenge.title,
    variantName: state.activeVariant.name || '',
    historyId: historyEntry.id,
    score: finalPercentage,
    referenceScore: percentage,
    scoreBasis,
    duration: durationSeconds,
    attemptNumber: attemptCounter,
    prevScore,
    bestScore,
    hintsUsed: state.sessionData.hintsUsed || 0,
    testsPassed: historyEntry.testsPassed,
    testsTotal: historyEntry.testsTotal,
    ts: submitTime
  });
  setSessionParam('solutionChallengeId', state.activeChallenge.id);

  try {
    if (typeof showResultModal === 'function') showResultModal({
      score: finalPercentage,
      isPerfect,
      earnedBadges,
      perFileScores,
      duration: durationSeconds,
      linesMatched: totalScore,
      linesTotal: totalLines,
      attemptNumber: attemptCounter,
      prevScore,
      hintsUsed: state.sessionData.hintsUsed || 0,
      testResults: testResults,
      scoreBasis: scoreBasis,
      referenceScore: percentage
    });
  } finally {
    // Always re-enable submit — a render error here used to leave the button stuck
    const submitBtnPost = _practiceSubmitBtn();
    if (submitBtnPost) { submitBtnPost.disabled = false; submitBtnPost.style.opacity = ''; }
    _submitInProgress = false;
  }
}

function retryPractice() {
  _starterAnimAborted = true;
  if (_starterAnimator) _starterAnimator.abort();
  if (typeof closeResultModal === 'function') closeResultModal();
  /* A retry is a new attempt, so the run budget starts again. Without this the
     count carried over: a budget of 2 with one run spent opened the retry at
     1/2, and the second retry showed over budget for work not yet done. The
     recall and budget SETTINGS stay — they belong to the sitting, not the
     attempt — only the tally resets. */
  if (typeof examResetRuns === 'function') examResetRuns();
  if (typeof mistakeResetAttempt === 'function') mistakeResetAttempt();
  if (typeof gtReset === 'function') gtReset();   // a new attempt starts at task 1

  const variant = state.activeVariant;
  if (!variant) return;

  /* Retry re-arms the attempt, so it honours the same constraint the attempt
     was started under: a recall retry is blank too.

     THE FILES, not just the buffer. This blanked state.userCode and reset
     every file to its starter, which looks right -- the editor opens empty --
     and is not: the starter recall exists to hide was sitting in the file
     record, so switching tabs and back put it on screen. Measured on a
     two-file program, main came back holding its whole starter after a recall
     retry while the editor still read blank.

     Locked files keep their starter either way. They are given to you, and a
     recall attempt is about recalling what you write, not what you were
     handed -- which is the same rule the attempt opens under. */
  const recall = typeof examRecallOn === 'function' && examRecallOn();

  // Reset all files to starter code
  if (state.userFiles) {
    state.userFiles = variant.files
      ? variant.files.map(f => ({ ...f,
          userCode: (recall && !f.locked) ? '' : (f.starterCode || '') }))
      : [{ id: generateId(), name: 'main', ext: '.c', starterCode: variant.starterCode || '', code: variant.code || '', userCode: recall ? '' : (variant.starterCode || '') }];
    state.activeFileIndex = 0;
  }
  state.userCode = recall
    ? ''
    : (variant.files ? (variant.files[0]?.starterCode || '') : (variant.starterCode || ''));

  const textarea = document.getElementById('editor-textarea');

  // A fresh attempt: the old folds describe code that no longer exists.
  if (typeof edFoldReset === 'function') edFoldReset();

  /* Opened the way the attempt opens a file, through loadPracticeFile, rather
     than by writing the textarea here. Writing it directly skipped the lock and
     the per-file input handler, so a retry from a locked tab left file 1 on
     screen in an editor that was still read-only. An empty file with a starter
     is what loadPracticeFile fills in with the animation. */
  const first = state.userFiles && state.userFiles[0];
  if (first && !first.locked && !recall) first.userCode = '';
  if (first) loadPracticeFile(0, { restored: true });
  // A tab closed before the next autosave must not bring the old attempt back.
  _practiceClearDraft();

  renderPracticeFileTabs();
  state.sessionData.startTime = Date.now();
  state.sessionData.attemptsThisSession++;
  /* A fresh attempt runs. Left paused, resuming later added the whole pause
     to a start time that had just been reset, and the clock read negative. */
  if (state.sessionData.paused) {
    state.sessionData.paused = false;
    state.sessionData.pausedAt = null;
    _practicePaintPaused(false);
  }

  // A retry is a FRESH attempt: clear the hint penalty and re-arm the hint UI.
  // Without this the new attempt was still docked 5% per hint revealed during the
  // previous one, and the button stayed stuck on "All hints revealed".
  _resetHintsForNewAttempt();

  // The previous attempt's Check results / restore points don't describe this code.
  _practiceCheck = null;
  _practiceExecs = [];
  if (typeof renderPracticePanel === 'function') renderPracticePanel();

  _practiceStartTimerTicker();

  if (_autoSaveInterval) clearInterval(_autoSaveInterval);
  _autoSaveInterval = setInterval(_practiceAutoSave, 30000);

  // Fresh attempt: reset the persisted timer anchor too
  setSessionParam('practiceStartTime', state.sessionData.startTime);
  clearSessionParam('autoSavedFiles');
  clearSessionParam('practiceExecs');
  /* And the music, for the same reason. A retry does not leave and re-enter the
     route, so the rewind in initPractice never sees it -- but it resets the
     code, the clock and the hints, which is what "a fresh attempt" means. */
  if (typeof ostRewind === 'function') ostRewind();

  _submitInProgress = false;
  _practiceSubmitted = false;
  updateBossHealthBar(textarea.value);
  textarea.focus();
}

// Strip comments + whitespace so the health bar measures real code similarity,
// matching how submissions are actually graded (computeDiffs strips comments too).
// Otherwise comments would move the boss health bar.
function _bossNormalize(code, ext) {
  let stripped = (typeof stripComments === 'function') ? stripComments(code || '', ext) : (code || '');
  /* Another language: its comments are out (above), and only its own names
     are renamed -- a .asm's labels and variables, in the order they are
     defined, so `again:` is `inf_loop:`. C's renaming would treat registers
     and instructions as names. */
  const style = typeof codeCommentStyle === 'function' ? codeCommentStyle(ext) : 'c';
  if (style !== 'c') {
    if (style === 'asm' && typeof asmPairNames === 'function' && typeof diffRenameC === 'function') {
      stripped = diffRenameC(stripped, asmPairNames(stripped, '').user);
    }
    return stripped.replace(/\s+/g, '');
  }
  /* Renamed the same way the diff renames, so the two agree. Without this the
     bar could sit short of full on a submission the review screen calls
     identical -- and the bar is the thing you watch while typing, so it is
     the one that has to be right first. */
  if (typeof alphaNormalizeC === 'function' && typeof _diffCanonC === 'function') {
    stripped = alphaNormalizeC(_diffCanonC(stripped));
  }
  return stripped.replace(/\s+/g, '');
}

let _bossBarDebounce = null;

/** Debounced wrapper: the similarity check is an O(n·m) LCS over the whole
    file — running it on every keystroke made typing janky in larger files. */
function updateBossHealthBar(currentCode) {
  clearTimeout(_bossBarDebounce);
  _bossBarDebounce = setTimeout(() => _updateBossHealthBarNow(currentCode), 120);
}

function _updateBossHealthBarNow(currentCode) {
  const bar = document.getElementById('boss-health-bar');
  if (!bar || !state.activeVariant) return;

  // 1. Ensure the currently typing file is updated in the state BEFORE calculating global health
  if (state.userFiles && state.activeFileIndex !== undefined) {
    state.userFiles[state.activeFileIndex].userCode = currentCode;
  }

  // 2. Every file in the challenge, each with the starter it opens with.
  let parts;
  if (state.activeVariant.files && state.activeVariant.files.length > 0 && state.userFiles) {
    parts = state.activeVariant.files.map((targetFile, index) => {
      const userFile = state.userFiles.find(uf => uf.name === targetFile.name && uf.ext === targetFile.ext) || state.userFiles[index];
      return {
        cur: userFile ? (userFile.userCode || '') : '',
        tgt: targetFile.code || '',
        starter: targetFile.starterCode || '',
        ext: targetFile.ext || ''
      };
    });
  } else {
    // Legacy single-file fallback
    if (!state.activeVariant.code) return;
    parts = [{ cur: currentCode, tgt: state.activeVariant.code, starter: state.activeVariant.starterCode || '' }];
  }

  const fight = _bossFight(parts);
  if (!fight) { _bossBarNoTarget(); return; }
  _bossBarPaint(fight.pct, { maxHp: fight.maxHp });
}

/**
 * Edits between some code and the reference, in significant characters: the
 * reference characters it lacks plus the ones it has that the reference does
 * not (|a| + |b| - 2·LCS). Read back out of calculateSimilarity, which is
 * 2·LCS / (|a| + |b|), so the large-file shortcut in there still applies.
 */
function _bossEditsLeft(normCur, normTgt) {
  const n = normCur.length, m = normTgt.length;
  if (normCur === normTgt) return 0;
  if (!n || !m || typeof calculateSimilarity !== 'function') return n + m;
  return Math.max(0, Math.round((n + m) * (1 - calculateSimilarity(normCur, normTgt))));
}

/* The starter never changes while you type, so its distance to the reference
   is worked out once per pair rather than on every keystroke. */
const _bossStarterEdits = new Map();
function _bossStarterEditsLeft(normStarter, normTgt) {
  const key = normStarter + '\u0001' + normTgt;
  let d = _bossStarterEdits.get(key);
  if (d === undefined) {
    if (_bossStarterEdits.size > 32) _bossStarterEdits.clear();
    d = _bossEditsLeft(normStarter, normTgt);
    _bossStarterEdits.set(key, d);
  }
  return d;
}

/**
 * The boss's HP over a program's files ({ cur, tgt, starter }, raw code).
 *
 * HP is the code still to WRITE. Starter code is given, so it deals no damage:
 * max HP is what the starter leaves missing from the reference, a fresh attempt
 * opens at full HP, and every correct character written takes one. Wrong
 * characters count against you the same way, and undoing the starter cannot
 * push the bar past full. With no starter, max HP is the whole reference.
 *
 * @returns {{pct:number, maxHp:number}|null} null when no file has a reference
 */
function _bossFight(parts) {
  let left = 0, max = 0, whole = 0;
  parts.forEach(p => {
    const tgt = _bossNormalize(p.tgt, p.ext);
    if (!tgt) return;                       // no reference for this file: no HP in it
    left += _bossEditsLeft(_bossNormalize(p.cur, p.ext), tgt);
    max += _bossStarterEditsLeft(_bossNormalize(p.starter, p.ext), tgt);
    whole += tgt.length;
  });
  if (!whole) return null;
  // A starter that already IS the reference leaves nothing to write; measure
  // against the whole reference then, so the bar still means something.
  if (!max) max = whole;
  return { pct: Math.min(100, (left / max) * 100), maxHp: max };
}

/* ============================================================
   SAO BOSS HEALTH BAR
   ------------------------------------------------------------
   Sword Art Online-style boss nameplate that lives in the topbar of both
   attempt pages: a glowing crystal marker, an angular gunmetal plate with the
   boss name, a segmented HP track with a lagging "damage ghost", and a readout
   box showing HP numbers + percent.

   The boss's HP is the INVERSE of how close your code is to the reference —
   you damage it by writing the solution, and it shatters at 0.
   ============================================================ */

/** Hue of a full HP bar — a vivid true green. Ramps to 0 (red) as HP drains. */
const BOSS_FULL_HUE = 118;
/** Program levels run 1–100 (set per-program in the Coding Library admin). */
const BOSS_MAX_LEVEL = 100;
let _bossMaxHp = 0;      // characters in the reference solution — set by the painter
let _bossGhostTimer = null;  // holds the red damage chunk before it recedes
let _bossShatterAt = 0;      // last break, so a flicker at 0 HP can't stack them
let _bossName = '';          // the alias on the plate, reused by the off-bar chip

/**
 * Markup for the boss bar, shared by the practice and practice-set templates so
 * the two can never drift apart. The ids are the contract with the painter:
 *   #boss-crystal        — the marker gem (leftmost, hidden with the bar)
 *   #boss-health-wrapper — the nameplate, shown/hidden by the toggle
 *   #boss-health-bar     — the fill (width + --sao-hue drive the look)
 *   #boss-health-hp      — the "current / max" HP numbers
 *   #boss-health-lv      — the program's level
 */
/**
 * The crystal is built as a bipyramid out of BLADES intersecting planes, each
 * rotated 180/BLADES degrees about the vertical axis. A single plane (or even
 * two at 90°) collapses to a hairline as it turns edge-on, which reads as the
 * gem shrinking; four planes keep the silhouette within ~8% of full width
 * through a whole revolution, so it reads as a solid turning in place.
 */
function bossCrystalTemplate() {
  const BLADES = 4;
  const defs = `
    <defs>
      <linearGradient id="saoGemLight" x1="0" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stop-color="#ffe1ec"/>
        <stop offset="38%" stop-color="#ff5f93"/>
        <stop offset="100%" stop-color="#d40049"/>
      </linearGradient>
      <linearGradient id="saoGemDark" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#e82a66"/>
        <stop offset="55%" stop-color="#9d0033"/>
        <stop offset="100%" stop-color="#4c001a"/>
      </linearGradient>
      <linearGradient id="saoGemBase" x1="0.5" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stop-color="#f04378"/>
        <stop offset="70%" stop-color="#8d002e"/>
        <stop offset="100%" stop-color="#ffc3d8"/>
      </linearGradient>
    </defs>`;

  let blades = '';
  for (let i = 0; i < BLADES; i++) {
    const angle = (180 / BLADES) * i;          // 0°, 45°, 90°, 135°
    // Planes off the primary axis sit narrower and darker, so the intersections
    // read as facets rather than four identical diamonds stacked up.
    const half = i % 2 === 0 ? 12 : 8;
    const dim = i % 2 === 0 ? '' : ' style="opacity:0.9;"';
    blades += `
      <div class="sao-crystal-blade" style="transform: rotateY(${angle}deg);">
        <svg class="sao-crystal-gem"${dim} viewBox="0 0 24 40" preserveAspectRatio="xMidYMid meet">
          ${i === 0 ? defs : ''}
          <polygon points="12,0 ${12 - half},14 12,19" fill="url(#saoGemLight)"/>
          <polygon points="12,0 ${12 + half},14 12,19" fill="url(#saoGemDark)"/>
          <polygon points="${12 - half},14 12,19 12,40" fill="url(#saoGemDark)"/>
          <polygon points="${12 + half},14 12,19 12,40" fill="url(#saoGemBase)"/>
          <path d="M12 0 L${12 - half} 14 L12 40 L${12 + half} 14 Z M${12 - half} 14 L${12 + half} 14"
                fill="none" stroke="rgba(255,225,238,0.5)" stroke-width="0.7" stroke-linejoin="round"/>
          ${i === 0 ? '<polygon class="sao-crystal-shine" points="12,2.5 4,13.4 12,16.5" fill="#fff"/>' : ''}
        </svg>
      </div>`;
  }

  return `
    <div class="sao-crystal" id="boss-crystal" aria-hidden="true" style="display:none;">
      <div class="sao-crystal-spin">${blades}</div>
    </div>`;
}

function bossBarTemplate() {
  return `
    <div class="sao-boss" id="boss-health-wrapper" role="img" aria-label="Boss health" style="display:none;">
      <span class="sao-slab sao-cap-slab" aria-hidden="true"><span class="sao-plate-cap"></span></span>
      <div class="sao-plate">
        <span class="sao-slab sao-face-slab" aria-hidden="true"><span class="sao-plate-face"></span></span>
        <span class="sao-plate-name" id="boss-plate-name"></span>
        <div class="sao-track">
          <div class="sao-well">
            <div class="sao-ghost" id="boss-health-ghost"></div>
            <div class="sao-fill" id="boss-health-bar"></div>
            <div class="sao-best" id="boss-best-mark" title="Lowest HP you've driven this boss to"></div>
            <div class="sao-ticks" aria-hidden="true"></div>
            <div class="sao-gloss" aria-hidden="true"></div>
          </div>
        </div>
      </div>
      <div class="sao-combo" id="boss-combo" aria-hidden="true"></div>
      <div class="sao-readout">
        <span class="sao-hp" id="boss-health-hp">— / —</span>
        <span class="sao-lv" id="boss-health-lv" onclick="bossPromptLevel()" title="Click to set this program's level">LV. 1</span>
      </div>
    </div>
    <!-- Stands in for the bar when the bar is switched off. Emitted here, not
         in the routes, so all three attempt screens keep the same topbar
         without three copies of it. Lettered as a title card: the stars and
         the letters share the outline and drop (#bnk-fx, below); the speed
         lines sit outside it, plain, as in the design it follows. -->
    <span class="boss-nick" id="boss-nick" hidden>
      ${bnkDash('is-bl')}
      <span class="boss-nick-art">
        ${bnkStar('is-tl')}
        <span class="boss-nick-text" id="boss-nick-text"></span>
        ${bnkStar('is-br')}
      </span>
      ${bnkDash('is-tr')}
      <span class="boss-nick-lv" id="boss-nick-lv" hidden></span>
    </span>
    <!-- Out of the chip: a gradient or filter inside a display:none subtree
         is not drawn in Chrome, and the chip is hidden while the bar is on. -->
    <svg class="boss-nick-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bnk-star-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff27a"/>
          <stop offset="0.47" stop-color="#ffc928"/>
          <stop offset="0.53" stop-color="#f2611c"/>
          <stop offset="0.62" stop-color="#ff7a1a"/>
          <stop offset="1" stop-color="#f04b17"/>
        </linearGradient>
        <pattern id="bnk-dots" width="3" height="3" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.7" fill="#ff6a00" fill-opacity="0.5"/>
        </pattern>
        <!-- In CSS px of .boss-nick-art, whose padding leaves the room. -->
        <filter id="bnk-fx" x="-4%" y="-12%" width="110%" height="130%" color-interpolation-filters="sRGB">
          <!-- A peach rim, a pixel and a half. -->
          <feMorphology in="SourceAlpha" operator="dilate" radius="1.4" result="rim"/>
          <!-- The black outline: grown, softened and cut at half, which rounds
               the square corners a plain dilate leaves. -->
          <feMorphology in="SourceAlpha" operator="dilate" radius="3.2" result="lineSq"/>
          <feGaussianBlur in="lineSq" stdDeviation="1.1" result="lineSoft"/>
          <feComponentTransfer in="lineSoft" result="line">
            <feFuncA type="linear" slope="6" intercept="-2.5"/>
          </feComponentTransfer>
          <!-- The drop, down and to the right: purple near, cyan far, and a
               black edge round the whole shape. -->
          <feOffset in="line" dx="1.8" dy="2.2" result="near"/>
          <feOffset in="line" dx="3.6" dy="4.4" result="far"/>
          <feMerge result="body"><feMergeNode in="line"/><feMergeNode in="near"/><feMergeNode in="far"/></feMerge>
          <feMorphology in="body" operator="dilate" radius="1.3" result="edge"/>
          <feFlood flood-color="#0a0712"/><feComposite in2="edge" operator="in" result="edgeC"/>
          <feFlood flood-color="#1fe0f5"/><feComposite in2="far" operator="in" result="farC"/>
          <feFlood flood-color="#9b4dff"/><feComposite in2="near" operator="in" result="nearC"/>
          <feFlood flood-color="#0a0712"/><feComposite in2="line" operator="in" result="lineC"/>
          <feFlood flood-color="#ffb877"/><feComposite in2="rim" operator="in" result="rimC"/>
          <feMerge>
            <feMergeNode in="edgeC"/><feMergeNode in="farC"/><feMergeNode in="nearC"/>
            <feMergeNode in="lineC"/><feMergeNode in="rimC"/><feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
    </svg>`;
}

/* The title card's two stars: chubby, the tips rounded by a stroke of their
   own fill, yellow over orange with the halftone and a glint. */
function bnkStar(where) {
  const pts = '12,2.5 15.17,7.63 21.04,9.06 17.14,13.67 17.58,19.69 12,17.4 6.42,19.69 6.86,13.67 2.96,9.06 8.83,7.63';
  return `<svg class="boss-nick-star ${where}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <polygon points="${pts}" fill="url(#bnk-star-fill)" stroke="url(#bnk-star-fill)" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="${pts}" fill="url(#bnk-dots)"/>
      <ellipse cx="9.6" cy="8.6" rx="2.6" ry="1.2" fill="#fff" opacity="0.6" transform="rotate(-28 9.6 8.6)"/>
    </svg>`;
}

/* Two speed lines, thin at the letters and wide away from them. Drawn for the
   top-right corner; the bottom-left one is the same turned half round. */
function bnkDash(where) {
  return `<svg class="boss-nick-dash ${where}" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <polygon points="2.5,12.5 7.2,1.6 9.7,2.8" fill="currentColor"/>
      <polygon points="4.6,14.6 14,8.4 15.3,10.9" fill="currentColor"/>
    </svg>`;
}

/** Show/hide the crystal + nameplate together (they're siblings in the topbar). */
function bossSetVisible(on) {
  const crystal = document.getElementById('boss-crystal');
  const wrap = document.getElementById('boss-health-wrapper');
  if (crystal) crystal.style.display = on ? '' : 'none';
  if (wrap) wrap.style.display = on ? '' : 'none';
  // The difficulty badge and the boss plate compete for the same strip of
  // topbar, so the badge only appears when the bar is switched off.
  const center = document.querySelector('.practice-topbar-center');
  if (center) center.classList.toggle('boss-on', !!on);
  // Read after the bar has been hidden or shown: the chip is its stand-in.
  _bossSyncNick();
  if (on) _bossSpatialBind();
}

/* ── The plate turns toward the pointer ────────────────────────
   The same spatial behaviour as the library's cards (libSpatialBind): it
   leans toward the mouse and a light follows the pointer across the metal,
   and what is on it sits at different depths -- the crystal nearest, then
   the readout, the name and the bar, the metal at the back (editor.css).

   It turns the topbar's centre, not just the plate, so the crystal turns with
   it. The plate is wide and short, so it tips mostly on its long axis and only
   a little at the ends. Eased per frame so it turns with weight; mouse only,
   and still under reduced motion.
   The light on the face follows the pointer by a transform on the face's own
   ::after (--gx/--gy, set on the face alone). The tilt used to set four custom
   properties on the whole bar every frame -- the light's position and the
   slabs' shadow lean -- which restyled the bar and repainted its filtered
   shadows each frame: hovering it took 20% of the GPU's 3D time, 4% without.
   The shadows no longer lean. */
const BOSS_TILT_X = 9;   // degrees: top and bottom edges
const BOSS_TILT_Y = 3;   // degrees: the two ends
const BOSS_LIFT = 3;     // px forward while hovered

function _bossSpatialBind() {
  const wrap = document.getElementById('boss-health-wrapper');
  const el = wrap && wrap.closest('.practice-topbar-center');
  if (!el || el._bossSpatial) return;
  el._bossSpatial = true;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = { x: 0, y: 0, z: 0 }, at = { x: 0, y: 0, z: 0 };
  const face = el.querySelector('.sao-plate-face');
  let raf = 0, last = 0, over = false;
  const frame = now => {
    raf = 0;
    const dt = Math.min(64, last ? now - last : 16.7);
    last = now;
    const k = 1 - Math.pow(over ? 0.78 : 0.88, dt / 16.7);
    let moving = false;
    ['x', 'y', 'z'].forEach(a => {
      const d = to[a] - at[a];
      if (Math.abs(d) > (a === 'z' ? 0.05 : 0.002)) { at[a] += d * k; moving = true; }
      else at[a] = to[a];
    });
    if (!over && !moving) {
      el.style.transform = '';
      if (face) { face.style.removeProperty('--gx'); face.style.removeProperty('--gy'); }
      last = 0;
      return;
    }
    el.style.transform = 'perspective(700px) rotateX(' + (-at.y * BOSS_TILT_X).toFixed(2) + 'deg) rotateY(' +
      (at.x * BOSS_TILT_Y).toFixed(2) + 'deg) translateZ(' + at.z.toFixed(1) + 'px)';
    // Percent of the light's own box, which is twice the face: 25% of it is
    // half the face, from the middle to an edge.
    if (face) {
      face.style.setProperty('--gx', (at.x * 25).toFixed(2) + '%');
      face.style.setProperty('--gy', (at.y * 25).toFixed(2) + '%');
    }
    if (moving) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const aim = e => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    to.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    to.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
  };
  const track = e => {
    // The centre holds the nameplate chip instead when the bar is off.
    if (e.pointerType !== 'mouse' || !el.classList.contains('boss-on')) return;
    if (!over) { over = true; to.z = BOSS_LIFT; el.classList.add('is-tilting'); }
    aim(e); kick();
  };
  el.addEventListener('pointerenter', track);
  el.addEventListener('pointermove', track);
  el.addEventListener('pointerleave', () => {
    over = false;
    to.x = to.y = to.z = 0;
    el.classList.remove('is-tilting');
    kick();
  });
}

function bossIsVisible() {
  const wrap = document.getElementById('boss-health-wrapper');
  return !!wrap && wrap.style.display !== 'none';
}

/**
 * HP still on the clock, in reference characters — the number the readout shows.
 * This, not a percentage, is what decides whether the boss is alive: rounding
 * means a fraction of a percent can still be a whole character of HP.
 */
function _bossHpLeft(pct) {
  const p = Math.max(0, Math.min(100, pct));
  if (_bossMaxHp > 0) return Math.round((_bossMaxHp * p) / 100);
  return p <= 0.5 ? 0 : 1;      // no character count yet — fall back to percent
}

/** LV. cell in the readout — the program's level (1–100), set per-program in Admin. */
function bossSetLevel(level) {
  const lvEl = document.getElementById('boss-health-lv');
  if (!lvEl) return;
  const n = parseInt(level, 10);
  lvEl.textContent = n > 0 ? 'LV. ' + Math.min(n, BOSS_MAX_LEVEL) : 'LV. —';
  lvEl.classList.toggle('unset', !(n > 0));
}

/** The name plate at the left of the bar — the program's alias, or its title. */
function bossSetName(text) {
  const name = (text || '').trim();
  _bossName = name;
  const el = document.getElementById('boss-plate-name');
  if (el) {
    el.textContent = name;
    el.title = name;
    el.style.display = name ? '' : 'none';
  }
  _bossSyncNick();
}

/* Switching the bar off used to leave the middle of the topbar empty. The
   name was already known — it just had nowhere to go once the plate carrying
   it was hidden — so it moves into a chip of its own instead. Shown only when
   the bar is off AND there is a name to show, so an unnamed program still
   gets a clean bar rather than an empty pill. */
function _bossSyncNick() {
  const chip = document.getElementById('boss-nick');
  if (!chip) return;
  const show = !!_bossName && !bossIsVisible();
  // Into the span, not the chip: the chip also holds the icon and the level,
  // and writing textContent on it would delete both.
  const text = document.getElementById('boss-nick-text');
  if (text) text.textContent = _bossName;
  /* The level travels with the name. It is the one fact the hidden plate was
     also carrying, and a nameplate with nothing but a name on it is what made
     this read as a stray button rather than as part of the strip. */
  const lv = document.getElementById('boss-nick-lv');
  if (lv) {
    const n = state.activeChallenge && typeof getProgramLevel === 'function'
      ? getProgramLevel(state.activeChallenge) : null;
    lv.textContent = n ? 'LV. ' + n : '';
    lv.hidden = !n;
  }
  chip.title = _bossName;
  chip.hidden = !show;
  if (show && typeof lucide !== 'undefined') lucide.createIcons({ root: chip });
}

/** Click the LV. cell to set the level without going to Admin. */
function bossPromptLevel() {
  const ch = state.activeChallenge;
  if (!ch || typeof showInputDialog !== 'function') return;
  const current = (typeof getProgramLevel === 'function' ? getProgramLevel(ch) : null);
  // Suggest a level scaled off the reference size when there isn't one yet.
  const suggested = current || Math.max(1, Math.min(BOSS_MAX_LEVEL, Math.round((_bossMaxHp || 25) / 25)));
  showInputDialog('Boss level',
    `1–${BOSS_MAX_LEVEL}. Shows as the LV. badge and groups this program in the Coding Library.`,
    'e.g. 12', String(suggested), (val) => {
      const n = parseInt(val, 10);
      ch.level = n > 0 ? Math.min(n, BOSS_MAX_LEVEL) : null;
      saveData();
      bossSetLevel(ch.level);
      if (typeof toast === 'function') {
        toast(ch.level ? `Level set to ${ch.level}.` : 'Level cleared.', { type: 'success' });
      }
    });
}

/* ── Combo counter ─────────────────────────────────────────────
   The chip types itself in a letter at a time and comes apart when it goes,
   after the dialogue in MiSide. Every character is its own span so it can be
   animated on its own; the chip used to be one text node that faded.
   ------------------------------------------------------------ */
let _bossCombo = 0;
let _bossComboTimer = null;
let _bossComboClear = null;

const COMBO_STEP_MS = 45;     // gap between letters landing
const COMBO_HOLD_MS = 2200;   // how long the finished line sits there
const COMBO_FLY_MS = 700;     // one letter: jump, then tumble away
/* The gap between letters LEAVING. It was 18ms, which is below the point
   where the eye reads a sequence — eight letters inside 150ms is one event,
   and the line appeared to burst rather than come apart. At 70ms you watch it
   happen letter by letter, which is the whole idea. */
const COMBO_EXIT_STEP_MS = 70;

/**
 * Write the chip one letter at a time.
 *
 * The "leading letter is bigger" part is not a special case and there is no
 * code for it: every letter starts oversized and shrinks over 300ms while the
 * next one starts 45ms later, so whichever arrived last is always the largest
 * thing on screen. It falls out of the stagger.
 */
function _bossComboWrite(el, text) {
  clearTimeout(_bossComboClear);
  el.classList.remove('leaving');
  el.innerHTML = '';
  Array.from(text).forEach((ch, i) => {
    const s = document.createElement('span');
    s.className = 'cl';
    s.textContent = ch;
    s.style.animationDelay = (i * COMBO_STEP_MS) + 'ms';
    el.appendChild(s);
  });
  el.classList.add('show');
}

/**
 * The exit: each letter jumps, then falls apart, one after another.
 *
 * The jump belongs to the LETTER, not the line. Hopping the whole chip and
 * then scattering it is one movement followed by another; giving each letter
 * its own little launch is what makes the word look like it is coming apart
 * rather than being thrown.
 *
 * Each letter gets its own drift, spin and scale rather than a shared one, so
 * the same combo value never comes apart the same way twice. Letters mostly
 * drop, a few go up, and they spread outward from the middle of the word —
 * dir is the letter's position either side of centre.
 */
function _bossComboScatter(el) {
  if (!el || !el.classList.contains('show')) return;
  // Already coming apart. Re-running would re-roll every letter and restart
  // the flight from the top, which reads as the word snapping back together.
  if (el.classList.contains('leaving')) return;
  clearTimeout(_bossComboTimer);
  el.classList.add('leaving');
  const letters = el.querySelectorAll('.cl');
  const last = Math.max(1, letters.length - 1);
  letters.forEach((s, i) => {
    const dir = (i / last) - 0.5;
    s.style.setProperty('--dx', (dir * 2.8 + (Math.random() - 0.5) * 1.4).toFixed(2) + 'em');
    s.style.setProperty('--dy', (Math.random() < 0.28
      ? -(0.6 + Math.random() * 1.1)
      : (1 + Math.random() * 2.2)).toFixed(2) + 'em');
    s.style.setProperty('--rot', ((Math.random() - 0.5) * 280).toFixed(0) + 'deg');
    s.style.setProperty('--sc', (0.7 + Math.random() * 0.5).toFixed(2));
    s.style.animationDelay = (i * COMBO_EXIT_STEP_MS) + 'ms';
    s.classList.add('fly');
  });
  _bossComboClear = setTimeout(() => {
    el.classList.remove('show', 'leaving');
    el.innerHTML = '';
  }, letters.length * COMBO_EXIT_STEP_MS + COMBO_FLY_MS + 60);
}

function _bossBumpCombo() {
  _bossCombo++;
  const el = document.getElementById('boss-combo');
  if (!el) return;
  if (_bossCombo < 2) return;            // "1 combo" isn't a combo
  // Rewritten from scratch each bump, which also cancels a scatter already in
  // flight — landing a hit while the last chip is coming apart should put a
  // fresh one up, not animate the wreckage.
  _bossComboWrite(el, _bossCombo + '× COMBO');
  clearTimeout(_bossComboTimer);
  _bossComboTimer = setTimeout(() => _bossComboScatter(el), COMBO_HOLD_MS);
}

function _bossResetCombo() {
  _bossCombo = 0;
  const el = document.getElementById('boss-combo');
  if (!el) return;
  clearTimeout(_bossComboTimer);
  // A broken combo gets the same send-off as one that timed out.
  _bossComboScatter(el);
}

/* ── Personal-best HP marker ───────────────────────────────── */
let _bossLowest = 100;

/** Seed the marker from the best score ever recorded on this program. */
function _bossSeedLowest(challenge) {
  _bossLowest = 100;
  if (!challenge || !Array.isArray(state.history)) return;
  const logs = state.history.filter(h => h.challengeId === challenge.id);
  if (logs.length) {
    const bestScore = Math.max(...logs.map(l => l.score || 0));
    _bossLowest = Math.max(0, 100 - bestScore);
  }
}

function _bossPaintBestMark() {
  const mark = document.getElementById('boss-best-mark');
  if (!mark) return;
  const show = _bossLowest < 99.5;
  mark.style.display = show ? '' : 'none';
  if (show) {
    mark.style.left = _bossLowest + '%';
    mark.title = `Best: driven to ${_bossHpLeft(_bossLowest)} HP`;
  }
}

/* ── Segment ticks ─────────────────────────────────────────────
   SAO health bars are divided into segments. A single divider says nothing
   about a 122 HP boss, so the track is notched every ROUND number of HP
   instead: the step is picked so any reference size lands on roughly 8–24
   segments, with a brighter line every fifth notch to count by. */
const BOSS_TICK_STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2500, 5000];
const BOSS_TICK_MAX = 24;

/** Smallest round step that keeps the notch count sane for this boss. */
function _bossTickStep(maxHp) {
  for (let i = 0; i < BOSS_TICK_STEPS.length; i++) {
    if (maxHp / BOSS_TICK_STEPS[i] <= BOSS_TICK_MAX) return BOSS_TICK_STEPS[i];
  }
  return Math.ceil(maxHp / BOSS_TICK_MAX);
}

function _bossPaintTicks() {
  const ticks = document.querySelector('#boss-health-wrapper .sao-ticks');
  if (!ticks) return;
  const step = _bossMaxHp > 4 ? _bossTickStep(_bossMaxHp) : 0;
  const seg = step ? (step / _bossMaxHp) * 100 : 0;   // one segment, as % of the track
  if (!(seg > 0) || seg >= 50) { ticks.style.display = 'none'; return; }
  ticks.style.display = 'block';   // the stylesheet keeps it off by default
  ticks.style.setProperty('--sao-seg', seg.toFixed(4) + '%');
  ticks.style.setProperty('--sao-seg-major', (seg * 5).toFixed(4) + '%');
}

/**
 * Shared boss-bar painter (single-practice page + multi-problem session).
 *
 * HP is literal, not cosmetic: max HP is the significant characters (comments
 * and whitespace stripped) the starter code leaves to write -- the whole
 * reference when there is no starter -- and current HP is the edits still
 * between your code and the reference (see _bossFight). Writing correct code is
 * what deals damage; starter code deals none.
 *
 * @param {number} healthPercent 0–100
 * @param {object} [opts] .instant skips the hit reaction; .maxHp sets the character total
 */
function _bossBarPaint(healthPercent, opts) {
  const bar = document.getElementById('boss-health-bar');
  if (!bar) return;
  const instant = !!(opts && opts.instant);
  const wrap = document.getElementById('boss-health-wrapper');
  const clamped = Math.max(0, Math.min(100, healthPercent));
  const prev = parseFloat(bar.dataset.prevHealth || '100');
  if (opts && opts.maxHp != null) _bossMaxHp = Math.max(0, Math.round(opts.maxHp));

  // ── RPG damage read ──
  // The green fill goes straight to the new (lower) value and STAYS there. The
  // chunk that was just lost is left standing in red behind it, then recedes
  // back down to the new value a moment later. Nothing ever animates upward.
  const dropped = prev - clamped;
  bar.style.width = clamped + '%';

  const ghost = document.getElementById('boss-health-ghost');
  if (ghost) {
    clearTimeout(_bossGhostTimer);
    if (instant || clamped >= prev) {
      // No damage (or a reset) — park it flush with the fill, silently. The
      // band that shows while .sao-fill eases up to meet it is HP returning,
      // so it is tinted green for as long as that takes.
      ghost.classList.toggle('is-heal', !instant && clamped > prev);
      ghost.style.transition = 'none';
      ghost.style.width = clamped + '%';
      ghost.dataset.pct = String(clamped);
    } else {
      // Pin the red to where HP was — or to where it still is if an earlier hit
      // hasn't finished receding, so a burst of typing builds one red chunk
      // instead of each hit clipping the last one short.
      const pinTo = Math.max(prev, parseFloat(ghost.dataset.pct || '0'));
      ghost.classList.remove('is-heal');       // this one really is damage
      ghost.style.transition = 'none';
      ghost.style.width = pinTo + '%';
      ghost.dataset.pct = String(pinTo);
      void ghost.offsetWidth;          // commit the pin before scheduling the recede
      _bossGhostTimer = setTimeout(() => {
        const g = document.getElementById('boss-health-ghost');
        if (!g) return;
        g.style.transition = 'width 0.5s cubic-bezier(0.33, 1, 0.68, 1)';
        g.style.width = clamped + '%';
        g.dataset.pct = String(clamped);
      }, 300);
    }
  }

  /* Glass shards burst off the damage boundary, SAO-style -- and green motes
     off the same boundary when it travels the other way.

     Note which direction is which here: the boss's HP is the INVERSE of your
     progress, so HP going UP means the reference is being matched LESS well
     than it was. Green for the rise and red for the fall is what was asked
     for and it is also the honest signal -- the bar is the boss's health, and
     the boss recovering is the thing you just undid. */
  if (instant) {
    _bossHealAccum = _bossDmgAccum = 0;      // a reset is not a hit
  } else {
    const delta = clamped - prev;            // + = the boss recovered
    if (delta > 0) { _bossHealAccum += delta; _bossDmgAccum = 0; }
    else if (delta < 0) { _bossDmgAccum -= delta; _bossHealAccum = 0; }

    /* Scaled to the program, not to the bar. _bossMaxHp IS a count of
       significant characters, so 100/_bossMaxHp is what one character is
       worth in percentage points; firing at nine tenths of that means any
       single character you add or delete shows, on a short program and a long
       one alike. The 220ms cooldown inside the burst still caps the rate, and
       because the accumulator is only cleared when a burst actually EMITS, a
       change refused by that cooldown is kept and spent on the next one. */
    const perChar = _bossMaxHp > 0 ? 100 / _bossMaxHp : 1.2;
    const trigger = Math.max(0.05, perChar * 0.9);
    if (_bossDmgAccum >= trigger) {
      if (_bossDamageShards(clamped, _bossDmgAccum, 'damage')) {
        _bossDmgAccum = 0; _bossPulseReadout('is-hit');
      }
    } else if (_bossHealAccum >= trigger) {
      if (_bossDamageShards(clamped, _bossHealAccum, 'heal')) {
        _bossHealAccum = 0; _bossPulseReadout('is-heal');
      }
    }
  }

  // Combo: consecutive hits with no healing in between.
  if (!instant) {
    if (dropped > 0.8) _bossBumpCombo();
    else if (clamped > prev + 0.8) _bossResetCombo();
  }

  // Lowest HP ever driven to on this program — a line to beat.
  if (clamped < _bossLowest) _bossLowest = clamped;
  _bossPaintBestMark();
  _bossPaintTicks();

  // Colour ramp handed to CSS as a hue so fill, glow and outline stay in step.
  if (wrap) wrap.style.setProperty('--sao-hue', String(Math.round(clamped * (BOSS_FULL_HUE / 100))));

  // The readout is HP numbers + level; the percentage lives only in the fill width.
  const hpEl = document.getElementById('boss-health-hp');
  if (hpEl) {
    hpEl.textContent = _bossMaxHp > 0
      ? _bossHpLeft(clamped).toLocaleString() + ' / ' + _bossMaxHp.toLocaleString()
      : '— / —';
  }

  // The crystal no longer flares on damage — see bossLockOn(). Losing HP happens
  // on every keystroke, so flashing there meant it strobed the whole time you
  // were typing; the flash now marks re-acquiring the target instead.
  const crystal = document.getElementById('boss-crystal');
  bar.dataset.prevHealth = clamped;

  // Life and death are judged on the HP READOUT, never on a percentage — with a
  // 119-character reference, 0.45% still reads "1 / 119", and the boss must not
  // be dead while a character is still showing.
  const dead = _bossHpLeft(clamped) <= 0;
  const wasDead = _bossHpLeft(prev) <= 0;

  if (wrap) wrap.classList.toggle('boss-critical', !dead && clamped <= 25);

  // Boss defeated → SAO-style glass shatter across the whole page.
  if (instant) {
    // A silent repaint (problem switch, restore) still has to settle the slain
    // look, or a revived boss keeps the dead grey crystal.
    if (wrap) wrap.classList.toggle('boss-slain', dead);
    if (crystal) crystal.classList.toggle('boss-slain', dead);
    return;
  }
  if (dead && !wasDead) {
    // Fires on every crossing from alive to dead, so reviving the boss and
    // killing it again replays the break — same as the crystal relighting.
    // The cooldown only stops it stacking on itself if HP flickers at zero.
    const now = Date.now();
    if (now - _bossShatterAt > 1100) {
      _bossShatterAt = now;
      _bossDefeatShatter();
    }
    if (wrap) wrap.classList.add('boss-slain');
    if (crystal) crystal.classList.add('boss-slain');
  } else if (!dead) {
    // Deleting a single character revives the boss — relight immediately.
    if (wrap) wrap.classList.remove('boss-slain');
    if (crystal) crystal.classList.remove('boss-slain');
  }
}

/**
 * Re-acquire the target: the crystal flashes and a reticle snaps in around it.
 *
 * Fired when your attention comes BACK to the editor — closing the Run Code
 * terminal, or switching problems in a set — not while you type. Damage used to
 * drive it, which made the gem strobe continuously as the HP bar drained.
 */
function bossLockOn() {
  const crystal = document.getElementById('boss-crystal');
  if (!crystal || crystal.style.display === 'none') return;
  if (crystal.classList.contains('boss-slain')) return;   // nothing left to lock onto
  crystal.classList.remove('boss-lock');
  void crystal.offsetWidth;                                // restart the animation
  crystal.classList.add('boss-lock');
  clearTimeout(crystal._lockT);
  crystal._lockT = setTimeout(() => crystal.classList.remove('boss-lock'), 700);
}

/**
 * Small SAO-style glass burst at the point on the track where HP was just lost.
 * Shards are appended to the nameplate (not the track — that clips its children)
 * and remove themselves when the animation ends.
 */
/**
 * Restart the readout's tint. Both classes come off first and the layout is
 * read in between: re-adding a class the element already carries does NOT
 * restart a CSS animation, so without that the second hit in a row -- which is
 * every hit while typing -- would not flash at all.
 */
function _bossPulseReadout(cls) {
  const el = document.getElementById('boss-health-hp');
  if (!el) return;
  el.classList.remove('is-hit', 'is-heal');
  void el.offsetWidth;
  el.classList.add(cls);
}

let _bossShardCooldown = 0;
/* Un-emitted HP movement, in percentage points, kept per direction.

   A single keystroke moves the bar by one character's worth of the reference:
   about 0.9 points on a 111-character program and under 0.2 on a long one.
   The old flat 1.2-point gate was above BOTH, so holding a key down changed
   the bar continuously and never once threw a particle. Small changes now add
   up here until they are worth a burst, and the total is what sizes it -- so
   eight taps that each move a fifth of a point produce one burst of the size
   those eight taps earned, rather than nothing at all. */
let _bossHealAccum = 0;
let _bossDmgAccum = 0;
/**
 * The burst off the HP boundary, in one of two moods.
 *
 * 'damage' is the original: hot pink-to-crimson glass flung up and to the
 * right, shed by a hit. 'heal' is the same machinery with green motes that
 * rise nearly straight and slower -- HP coming BACK should look like it is
 * gathering, not like more of the boss breaking off, so the lean is dropped
 * and the drift is softened rather than just recolouring the debris.
 *
 * @param {number} healthPercent where the boundary is now
 * @param {number} amount        size of the change, drives how many fly
 * @param {'damage'|'heal'} [kind='damage']
 */
function _bossDamageShards(healthPercent, damage, kind) {
  const heal = kind === 'heal';
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const now = Date.now();
  if (now - _bossShardCooldown < 220) return false;   // typing fires damage constantly
  _bossShardCooldown = now;

  const wrap = document.getElementById('boss-health-wrapper');
  const track = wrap && wrap.querySelector('.sao-track');
  if (!wrap || !track) return false;

  const tr = track.getBoundingClientRect();
  const wr = wrap.getBoundingClientRect();
  if (!tr.width) return false;
  const x = (tr.left - wr.left) + tr.width * (Math.max(0, Math.min(100, healthPercent)) / 100);
  const yTop = tr.top - wr.top;
  const yBot = yTop + tr.height;

  // They linger for ~2s each, so cap how many can be in the air at once.
  if (wrap.querySelectorAll('.sao-shard').length > 55) return false;

  /* One bloom on the boundary, in the burst's colour. Sized off the track so
     it stays in proportion when the bar is narrow, and centred on the same x
     the shards are shed from, so the flash and the debris agree about where
     the hit landed. */
  const bloom = document.createElement('div');
  bloom.className = 'sao-bloom';
  const bs = Math.max(22, tr.height * 3.2);
  bloom.style.cssText =
    `left:${x}px; top:${yTop + tr.height / 2}px; width:${bs}px; height:${bs}px;` +
    `background:radial-gradient(circle, ${heal ? 'rgba(52,211,153,0.85)' : 'rgba(248,113,113,0.85)'} 0%, ` +
    `${heal ? 'rgba(16,185,129,0.35)' : 'rgba(239,68,68,0.35)'} 45%, transparent 72%);`;
  bloom.addEventListener('animationend', () => bloom.remove(), { once: true });
  wrap.appendChild(bloom);

  // Bigger hits shed more petals.
  const COUNT = Math.max(5, Math.min(13, Math.round(4 + (damage || 2) * 0.8)));
  const frag = document.createDocumentFragment();
  for (let i = 0; i < COUNT; i++) {
    const s = document.createElement('div');
    s.className = 'sao-shard';
    // Alternate between the top and bottom edge of the wound; both sets drift
    // upward, so the ones from the bottom edge rise past the bar.
    const y = (i % 2 === 0 ? yTop + 1 : yBot - 1) + (Math.random() - 0.5) * 3;
    const w = heal ? 3.5 + Math.random() * 4.5 : 5 + Math.random() * 7;
    // Round-ish when healing, jagged when breaking.
    const h = w * (heal ? 0.9 + Math.random() * 0.4 : 1.05 + Math.random() * 0.85);
    s.style.cssText =
      `left:${x + (Math.random() - 0.5) * 14}px; top:${y}px; width:${w.toFixed(1)}px; height:${h.toFixed(1)}px;` +
      // A straight diagonal drift up and to the right — no wobble, no tumbling,
      // just a slight turn of the petal itself as it goes.
      `--pt-y:${(heal ? -26 - Math.random() * 22 : -22 - Math.random() * 26).toFixed(1)}px;` +
      // Barely any sideways travel when healing: motes rising off the bar, not
      // fragments thrown clear of it.
      `--pt-lean:${(heal ? (Math.random() - 0.5) * 16 : 16 + Math.random() * 30).toFixed(1)}px;` +
      `--pt-rot:${((Math.random() - 0.5) * (heal ? 26 : 60)).toFixed(0)}deg;` +
      `--pt-dur:${(heal ? 1.25 + Math.random() * 0.7 : 0.95 + Math.random() * 0.65).toFixed(2)}s;` +
      `--pt-delay:${(Math.random() * (heal ? 0.18 : 0.11)).toFixed(2)}s;` +
      `background:linear-gradient(${Math.round(Math.random() * 360)}deg, ${heal
        ? '#d1fae5 0%, #10b981 46%, #065f46 100%'
        : '#ff9dba 0%, #f5194b 48%, #93002a 100%'});` +
      `clip-path:${_bossShardShape()};`;
    s.addEventListener('animationend', () => s.remove(), { once: true });
    frag.appendChild(s);
  }
  wrap.appendChild(frag);
  return true;
}

/* ── Correctness lands as a critical hit ───────────────────────
   The bar measures how close your text is to the reference, which is a fine
   thing to watch and the wrong thing to be graded on: a different, entirely
   correct solution can sit at 40% while every test passes. So passing all of
   them is its own event — it does not wait for the similarity to arrive.

   A crit, then the break. Two beats rather than one: the hit is the moment the
   answer is judged right, the shatter is the boss going down, and running them
   together loses the first. The bar is emptied on the hit so the shatter has
   something to be the consequence of. */
const BOSS_CRIT_MS = 620;          // the hit, before the glass goes

/** Every test passed: hit it critically, then break it. */
function bossCorrectnessWin() {
  const wrap = document.getElementById('boss-health-wrapper');
  const crystal = document.getElementById('boss-crystal');
  if (!wrap) return;
  /* "Off" in the Feel panel means no effect when the boss goes down, and from
     where the reader sits the crit and the break are one celebration. Gating
     only the glass would leave half of it playing for someone who asked for
     none of it. */
  if (typeof bossBreakOn === 'function' && !bossBreakOn()) return;
  if (wrap.dataset.crit === '1') return;      // one per check, not one per row
  wrap.dataset.crit = '1';

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const crit = document.createElement('div');
  crit.className = 'boss-crit';
  crit.setAttribute('aria-hidden', 'true');
  crit.innerHTML = '<span class="boss-crit-word" data-text="CRITICAL">CRITICAL</span>'
                 + '<span class="boss-crit-ring"></span>'
                 + '<span class="boss-crit-slash"></span>';
  wrap.appendChild(crit);
  wrap.classList.add('is-crit');
  if (crystal) crystal.classList.add('is-crit');
  _termCueSafe('anvil');

  /* Emptied here rather than left to the similarity pass, which may never get
     there — this is the point: correct is correct.

     INSTANT, which is what keeps the two beats apart. A normal paint to zero
     fires the bar's own defeat shatter on the spot; measured, the glass broke
     at 30ms, on top of the crit, and the 1100ms cooldown then swallowed the
     deliberate one 620ms later. The instant path settles the slain look and
     returns, leaving the break to the callback below. */
  if (typeof _bossBarPaint === 'function') _bossBarPaint(0, { instant: true });

  const go = () => {
    crit.remove();
    /* GONE MEANS GONE. The break is a full-screen overlay parked on
       document.body, and it lands up to two seconds after the check that
       earned it -- the requirement rows and the test rows each stagger the
       lead, then the crit holds for another 620ms on top. That is long enough
       to have moved on, and inside a practice set moving on is the normal
       thing to do. Measured: leaving the problem inside that window still
       painted 96 shards and a BREAK banner, fixed and full-screen at z-index
       99998, over the NEXT problem -- because the overlay outlives the bar it
       belongs to. The crit needs no such guard; it is a child of the wrapper
       and leaves with it. Only the body-level overlay can strand. */
    if (!wrap.isConnected) return;
    wrap.classList.remove('is-crit');
    if (crystal) crystal.classList.remove('is-crit');
    wrap.classList.add('boss-slain');
    if (crystal) crystal.classList.add('boss-slain');
    if (typeof _bossDefeatShatter === 'function') _bossDefeatShatter();
    // Released, so re-checking a program you have already beaten plays again.
    setTimeout(() => { delete wrap.dataset.crit; }, 2000);
  };
  if (reduced) go(); else setTimeout(go, BOSS_CRIT_MS);
}

/** Cue a sound only if the practice cue system is present and wants to. */
function _termCueSafe(name) {
  try { if (typeof _termCue === 'function' && _term) _termCue(_term, name); }
  catch (e) { /* sound is never worth an exception */ }
}

/**
 * An irregular petal outline — 5 to 7 points on a jittered radius, so no two
 * are alike and none of them read as a plain triangle.
 */
function _bossShardShape() {
  const n = 5 + Math.floor(Math.random() * 3);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.55;
    const r = 30 + Math.random() * 20;
    pts.push(`${(50 + Math.cos(a) * r).toFixed(0)}% ${(50 + Math.sin(a) * r).toFixed(0)}%`);
  }
  return `polygon(${pts.join(', ')})`;
}

/** Paint the bar to a neutral full state — used when there's no reference to fight. */
function _bossBarNoTarget() {
  const bar = document.getElementById('boss-health-bar');
  const wrap = document.getElementById('boss-health-wrapper');
  if (!bar) return;
  _bossMaxHp = 0;
  bar.style.width = '100%';
  bar.dataset.prevHealth = '100';
  if (wrap) {
    wrap.style.setProperty('--sao-hue', String(BOSS_FULL_HUE));
    wrap.classList.remove('boss-critical', 'boss-slain');
  }
  const crystalEl = document.getElementById('boss-crystal');
  if (crystalEl) crystalEl.classList.remove('boss-slain');
  clearTimeout(_bossGhostTimer);
  const ghost = document.getElementById('boss-health-ghost');
  if (ghost) { ghost.style.transition = 'none'; ghost.style.width = '100%'; ghost.dataset.pct = '100'; }
  const hpEl = document.getElementById('boss-health-hp');
  if (hpEl) hpEl.textContent = 'no target';
  const mark = document.getElementById('boss-best-mark');
  if (mark) mark.style.display = 'none';
  _bossResetCombo();
}

/* ── Whether the break happens at all ──────────────────────────
   It takes the whole screen, shakes the layout and lasts 2.6 seconds, and it
   fires every time the bar reaches zero — which, while you are working towards
   the answer, is every time you get there and then edit one more character.
   Some people want it every time and some want it never, and the screen shake
   is the part that bothers people independently of the rest, so it is its own
   switch rather than being folded into "off".

   Both default ON: this is the reward the boss bar exists for. */
const BOSS_BREAK_KEY = 'ssp.bossBreak';
const BOSS_SHAKE_KEY = 'ssp.bossShake';

/** Does the screen break when the boss dies? @returns {boolean} */
function bossBreakOn() {
  try { return localStorage.getItem(BOSS_BREAK_KEY) !== '0'; } catch (e) { return true; }
}

/** Does the layout shake with it? @returns {boolean} */
function bossShakeOn() {
  try { return localStorage.getItem(BOSS_SHAKE_KEY) !== '0'; } catch (e) { return true; }
}

function setBossBreak(on) {
  try { localStorage.setItem(BOSS_BREAK_KEY, on ? '1' : '0'); } catch (e) { /* private mode */ }
  // Nothing to undo when switching it off mid-burst except a burst in progress.
  if (!on) _bossBreakClear();
  if (typeof feelSync === 'function') feelSync();
}

function setBossShake(on) {
  try { localStorage.setItem(BOSS_SHAKE_KEY, on ? '1' : '0'); } catch (e) { /* private mode */ }
  if (!on) {
    const layout = document.querySelector('.practice-layout');
    if (layout) layout.classList.remove('boss-shake');
  }
  if (typeof feelSync === 'function') feelSync();
}

/** Take down anything the effect left on screen. */
function _bossBreakClear() {
  if (typeof BossBreakFx !== 'undefined') BossBreakFx.stop();
  const ov = document.getElementById('boss-shatter-overlay');
  if (ov) ov.remove();
  clearTimeout(_bossShakeTimer);
  const layout = document.querySelector('.practice-layout');
  if (layout) layout.classList.remove('boss-shake');
}

/* ── Which break plays ─────────────────────────────────────────
   The Shards set's V1 to V3 (js/boss-break-fx.js), chosen on the Feel panel's
   Boss break page. Picking one there turns the break back on and plays it, so
   you see what you chose without beating a boss first. */
const BOSS_FX_KEY = 'ssp.bossBreakFx';

/** 'orig' (the first glass shatter) | 'v1' | 'v2' | 'v3'; V1 unless another was picked. */
function bossBreakFx() {
  let v = 'v1';
  try { v = localStorage.getItem(BOSS_FX_KEY) || 'v1'; } catch (e) { /* private mode */ }
  return /^(v[123]|orig)$/.test(v) ? v : 'v1';
}

/* Whether the page darkens behind the break (the Shards set's dark blue at
   60%). On by default: the effect was drawn on that colour. */
const BOSS_DIM_KEY = 'ssp.bossBreakDim';

function bossBreakDimOn() {
  try { return localStorage.getItem(BOSS_DIM_KEY) !== '0'; } catch (e) { return true; }
}

/** Flip it, and play the break so the difference shows at once. */
function toggleBossBreakDim() {
  const next = !bossBreakDimOn();
  try { localStorage.setItem(BOSS_DIM_KEY, next ? '1' : '0'); } catch (e) { /* private mode */ }
  if (typeof feelSync === 'function') feelSync();
  if (bossBreakOn()) _bossDefeatShatter();
}

function setBossBreakFx(id) {
  if (!/^(v[123]|orig)$/.test(id)) return;
  try { localStorage.setItem(BOSS_FX_KEY, id); } catch (e) { /* private mode */ }
  try { localStorage.setItem(BOSS_BREAK_KEY, '1'); } catch (e) { /* private mode */ }
  if (typeof feelSync === 'function') feelSync();
  _bossDefeatShatter();
}

/**
 * Full-page "boss defeated" break: the chosen Shards effect (V1 Polygon
 * shatter, V2 Glass burst, V3 Data dissolve) from js/boss-break-fx.js, played
 * once on a canvas over the page. Honors prefers-reduced-motion.
 *
 * It used to be ninety-six DOM shards and a BREAK banner; the effects are the
 * user's "Anime Particle FX" Shards set, copied as they are.
 */
function _bossDefeatShatter() {
  if (!bossBreakOn()) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  _bossBreakClear();
  if (bossBreakFx() === 'orig') { _bossOriginalShatter(); return; }
  if (typeof BossBreakFx === 'undefined') return;
  // Stops with the bar it belongs to: leaving the problem must not leave the
  // break playing over the next one (see the crit path above).
  const wrap = document.getElementById('boss-health-wrapper');
  const run = BossBreakFx.play(bossBreakFx(), { shake: bossShakeOn(), dim: bossBreakDimOn(), guard: wrap });
  if (!run) return;

  // Screen shake on the practice layout, at the moment the break lands -- its
  // own switch, because moving the whole page is what people object to.
  const layout = bossShakeOn() ? document.querySelector('.practice-layout') : null;
  if (layout && run.hit != null) {
    clearTimeout(_bossShakeTimer);
    _bossShakeTimer = setTimeout(() => {
      if (!BossBreakFx.playing()) return;
      layout.classList.remove('boss-shake');
      void layout.offsetWidth;
      layout.classList.add('boss-shake');
      _bossShakeTimer = setTimeout(() => layout.classList.remove('boss-shake'), 600);
    }, run.hit * 1000);
  }
}
let _bossShakeTimer = 0;

/**
 * Full-page "boss defeated" shatter: the screen flashes, then dozens of glassy
 * cyan polygon shards burst outward and rain down — Sword Art Online style.
 * Pure DOM/CSS, removes itself when finished. Honors prefers-reduced-motion.
 *
 * The first break, kept as the Boss break page's "Original" choice exactly as
 * it was before the Shards set (js/boss-break-fx.js) arrived. It ignores
 * "Darken screen": it never darkened the page.
 */
function _bossOriginalShatter() {
  if (!bossBreakOn()) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let overlay = document.getElementById('boss-shatter-overlay');
  if (overlay) overlay.remove();

  overlay = document.createElement('div');
  overlay.id = 'boss-shatter-overlay';
  overlay.className = 'boss-shatter-overlay';

  // Flash, shockwave rings, and the crack lines that precede the burst
  overlay.innerHTML =
    '<div class="boss-shatter-flash"></div>' +
    '<div class="boss-shatter-ring"></div>' +
    '<div class="boss-shatter-ring boss-shatter-ring-2"></div>' +
    '<div class="boss-shatter-text" data-text="BREAK">BREAK</div>';

  // Hairline cracks radiating from the impact point just before the glass goes
  let cracksHtml = '';
  const CRACKS = 14;
  for (let i = 0; i < CRACKS; i++) {
    const a = (360 / CRACKS) * i + (Math.random() - 0.5) * 14;
    cracksHtml += `<div class="boss-crack" style="
      --crack-rot:${a.toFixed(1)}deg;
      --crack-len:${(30 + Math.random() * 45).toFixed(0)}vmax;
      --crack-delay:${(Math.random() * 0.1).toFixed(2)}s;"></div>`;
  }
  overlay.insertAdjacentHTML('beforeend', cracksHtml);

  // Shards: glassy polygons bursting from the centre of the viewport. Sizes are
  // weighted so a few large plates carry the silhouette and a spray of small
  // splinters fills between them, instead of one uniform confetti cloud.
  const SHARDS = 96;
  const vw = window.innerWidth, vh = window.innerHeight;
  let shardsHtml = '';
  for (let i = 0; i < SHARDS; i++) {
    const angle = (Math.PI * 2 * i) / SHARDS + (Math.random() - 0.5) * 0.7;
    const big = i % 6 === 0;
    const dist = (big ? 180 : 260) + Math.random() * Math.max(vw, vh) * (big ? 0.4 : 0.7);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist + 140 + Math.random() * 260; // gravity pull
    const size = big ? 46 + Math.random() * 52 : 8 + Math.random() * 26;
    const rot = (Math.random() - 0.5) * 900;
    const delay = Math.random() * 0.07;   // near-simultaneous; long stagger reads as a trickle
    const dur = 1.2 + Math.random() * 0.9;
    const p1 = Math.round(Math.random() * 40), p2 = Math.round(60 + Math.random() * 40);
    const clip = Math.random() < 0.5
      ? `polygon(${p1}% 0%, 100% ${p2}%, 0% 100%)`
      : `polygon(50% 0%, 100% ${p1}%, ${p2}% 100%, 0% ${100 - p1}%)`;
    const hue = 185 + Math.random() * 35; // icy cyan→blue
    // Scatter the origins over a real area — spawning them all on one point is
    // what made the first moments look like a solid clump.
    shardsHtml += `<div class="boss-shard" style="
      left:${(48 + (Math.random() - 0.5) * (big ? 30 : 44)).toFixed(1)}%;
      top:${(44 + (Math.random() - 0.5) * (big ? 26 : 38)).toFixed(1)}%;
      width:${size.toFixed(0)}px; height:${(size * (0.55 + Math.random() * 0.9)).toFixed(0)}px;
      --shard-dx:${dx.toFixed(0)}px; --shard-dy:${dy.toFixed(0)}px; --shard-rot:${rot.toFixed(0)}deg;
      --shard-delay:${delay.toFixed(2)}s; --shard-dur:${dur.toFixed(2)}s;
      clip-path:${clip};
      background:linear-gradient(135deg, hsl(${hue} 100% 92% / 0.98), hsl(${hue} 95% 72% / 0.85) 45%, hsl(${hue + 16} 90% 48% / 0.5));
      box-shadow:0 0 14px hsl(${hue} 95% 70% / 0.85), inset 0 0 8px hsl(${hue} 100% 95% / 0.6);"></div>`;
  }
  overlay.insertAdjacentHTML('beforeend', shardsHtml);
  document.body.appendChild(overlay);

  // Screen shake on the practice layout for impact — its own switch, because
  // moving the whole page is what people object to when they object.
  const layout = bossShakeOn() ? document.querySelector('.practice-layout') : null;
  if (layout) {
    layout.classList.remove('boss-shake');
    void layout.offsetWidth;
    layout.classList.add('boss-shake');
  }

  setTimeout(() => {
    overlay.remove();
    if (layout) layout.classList.remove('boss-shake');
  }, 2600);
}

/* ── Browser full screen ───────────────────────────────────────
   Kept vendor-prefixed: Safari still only ships the webkit- names. */
function isFullscreen() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}

/**
 * Read the problem description out loud, and stop it if it is already going.
 *
 * One button for both, because the thing you want while a voice is talking is
 * almost always to make it stop, and a separate stop control would sit dead on
 * the screen the rest of the time. The icon follows the state so the button
 * says which of the two it will do.
 */
function practiceSpeakDescription() {
  const btn = document.getElementById('practice-desc-speak');
  const paint = (speaking) => {
    if (!btn) return;
    btn.innerHTML = '<i data-lucide="' + (speaking ? 'square' : 'volume-2') + '"></i>';
    btn.title = speaking ? 'Stop reading' : 'Read this description aloud';
    btn.setAttribute('aria-label', btn.title);
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: btn });
  };

  if (typeof speechSupported === 'function' && !speechSupported()) {
    if (typeof toast === 'function') toast('This browser has no speech engine.', { type: 'warning' });
    return;
  }
  if (typeof speechIsSpeaking === 'function' && speechIsSpeaking()) {
    speechStop();
    if (typeof speechReadAlongStop === 'function') speechReadAlongStop();
    paint(false);
    return;
  }
  const el = document.getElementById('practice-desc');
  if (!el) return;
  /* Reads the element rather than a string, so the words on screen light up as
     the voice reaches them -- see speakElementAlong. It marks the description up,
     speaks exactly what that markup spells, and puts the original HTML back when
     it finishes or is stopped. */
  const said = speakElementAlong(el, { onend: () => paint(false) });
  if (said) paint(true);
  else if (typeof toast === 'function') toast('Nothing to read here.', { type: 'info' });
}

function toggleFullscreen() {
  if (isFullscreen()) {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (exit) { try { Promise.resolve(exit.call(document)).catch(() => {}); } catch (e) { /* ignore */ } }
    return;
  }
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req) {
    if (typeof toast === 'function') toast('Full screen isn\'t available in this browser.', { type: 'warning' });
    return;
  }
  try {
    Promise.resolve(req.call(el)).catch(() => {
      // Blocked (permissions policy, or not treated as a user gesture)
      if (typeof toast === 'function') toast('The browser blocked full screen.', { type: 'warning' });
    });
  } catch (e) { /* ignore */ }
}

/* F11 opens PAGE full screen, not the browser's. Browser full screen (F11)
   slides the tab strip and address bar back in whenever the pointer touches
   the top edge, and no page can stop that. Page full screen (the Fullscreen
   API, same as the topbar button) shows nothing but the app; Esc or F11
   again leaves it. Capture phase, so the editor's own key handling never
   swallows it. If a browser refuses the preventDefault, its own F11 still
   runs as before. */
document.addEventListener('keydown', function _appF11FullScreen(e) {
  if (e.key !== 'F11' || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  toggleFullscreen();
}, true);

/** Keep the button's icon and pressed state in step, including F11/Esc exits
    that never go through our click handler. */
/**
 * Point an already-rendered lucide icon at a different glyph.
 *
 * lucide replaces the <i> with an <svg> and adds a lucide-<name> class. Asking
 * it to re-render the same element swaps the paths but leaves the old name
 * class behind, so a minimize icon ends up also classed lucide-maximize. The
 * drawing is right either way; the class is not, and anything selecting on it
 * would pick the wrong element.
 */
function _setLucideIcon(el, name) {
  if (!el) return;
  [...el.classList].forEach(c => { if (c.indexOf('lucide-') === 0) el.classList.remove(c); });
  el.setAttribute('data-lucide', name);
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: el.parentElement || el });
}

function _syncFullscreenBtn() {
  const on = isFullscreen();
  const label = on ? 'Exit full screen' : 'Full screen';

  const btn = document.getElementById('fullscreen-toggle-btn');
  if (btn) {
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', String(on));
    btn.style.color = on ? 'var(--color-primary)' : '';
    _setLucideIcon(btn.querySelector('[data-lucide], svg'), on ? 'minimize' : 'maximize');
  }

  // The same control in Settings, for the routes with no attempt topbar. Both
  // are driven from here because F11 and Esc never reach a click handler, and
  // a row still reading "Full Screen" while already full screen is worse than
  // having no row at all.
  const item = document.getElementById('settings-fullscreen-item');
  if (item) {
    item.setAttribute('aria-label', label);
    item.setAttribute('aria-pressed', String(on));
    const lab = document.getElementById('settings-fullscreen-label');
    const desc = document.getElementById('settings-fullscreen-desc');
    if (lab) lab.textContent = on ? 'Exit Full Screen' : 'Full Screen';
    if (desc) desc.textContent = on ? 'Return to the windowed view' : 'Fill the display';
    _setLucideIcon(document.getElementById('settings-fullscreen-icon'), on ? 'minimize' : 'maximize');
  }
}
window._syncFullscreenBtn = _syncFullscreenBtn;

['fullscreenchange', 'webkitfullscreenchange'].forEach(ev =>
  document.addEventListener(ev, _syncFullscreenBtn));

/* ============================================================
   CHEAT SHEET
   ------------------------------------------------------------
   A per-program reference sheet, switched on for a program in the Coding
   Library admin. The sheet itself is deliberately blank for now — this lays in
   the toolbar button, the admin switch and the presentation (blurred backdrop,
   the page scaling up from small, warm off-white paper rather than a glaring
   white) so the content can be dropped straight into #cheat-body later.
   ============================================================ */

let _cheatKeyHandler = null;

/** The button only exists for programs whose cheat sheet is switched on. */
function syncCheatsheetBtn(challenge) {
  const btn = document.getElementById('cheatsheet-toggle-btn');
  if (!btn) return;
  const on = typeof programHasCheatsheet === 'function'
    ? programHasCheatsheet(challenge)
    : !!(challenge && challenge.cheatsheet);
  btn.style.display = on ? '' : 'none';
  if (!on) closeCheatsheet();
}

/**
 * @param {string} [programId] which program's linked sheet to open. Defaults to
 *   the attempt in progress; passing it explicitly makes the behaviour usable
 *   (and testable) outside an attempt.
 */
function openCheatsheet(programId) {
  if (typeof examClosedBookBlocks === 'function' && examClosedBookBlocks('The cheat sheet')) return;
  if (document.getElementById('cheat-overlay')) return;
  const ov = document.createElement('div');
  ov.id = 'cheat-overlay';
  ov.className = 'cheat-overlay';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'Cheat sheet');
  ov.innerHTML = `
    <div class="cheat-page">
      <button class="cheat-close" onclick="closeCheatsheet()" title="Close (Esc)" aria-label="Close cheat sheet">
        <i data-lucide="x"></i>
      </button>
      <div class="cheat-body" id="cheat-body"></div>
    </div>`;
  // mousedown, not click: a drag that starts on the page and ends on the
  // backdrop shouldn't count as clicking away.
  ov.addEventListener('mousedown', (e) => { if (e.target === ov) closeCheatsheet(); });
  document.body.classList.add('cheat-open');
  document.body.appendChild(ov);
  // The sheet body is no longer a placeholder: it shows your Cheat Sheet
  // Library, read-only, so a reference is one keypress away mid-attempt.
  if (typeof csFillOverlay === 'function') {
    const ch = programId || ((typeof getSessionParam === 'function') ? getSessionParam('practiceChallenge') : null);
    csFillOverlay(ch);
  }
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: ov });

  // Capture phase: Escape has to close the sheet, not reach the attempt's own
  // Escape handler and offer to abandon the attempt.
  _cheatKeyHandler = (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    closeCheatsheet();
  };
  document.addEventListener('keydown', _cheatKeyHandler, true);
  const closeBtn = ov.querySelector('.cheat-close');
  if (closeBtn) closeBtn.focus();
}

function closeCheatsheet() {
  if (_cheatKeyHandler) {
    document.removeEventListener('keydown', _cheatKeyHandler, true);
    _cheatKeyHandler = null;
  }
  document.body.classList.remove('cheat-open');
  const ov = document.getElementById('cheat-overlay');
  if (!ov) return;
  ov.classList.add('closing');
  setTimeout(() => ov.remove(), 170);
  const ta = document.getElementById('editor-textarea');
  if (ta) ta.focus();
}

function toggleBossHealthBar() {
  const wrapper = document.getElementById('boss-health-wrapper');
  const btn = document.getElementById('boss-bar-toggle-btn');
  if (!wrapper) return;
  const isVisible = bossIsVisible();
  /* Recall forces the bar off at the start (initPractice), and this is the
     other way it could come back: it reads how close your text is to the
     reference, which is the one thing a recall attempt keeps from you. */
  if (!isVisible && typeof examRecallOn === 'function' && examRecallOn()) {
    if (typeof toast === 'function') toast('Recall attempt: the boss bar stays off.', { type: 'info' });
    return;
  }
  bossSetVisible(!isVisible);
  sessionStorage.setItem('bossBarEnabled', isVisible ? 'false' : 'true');
  if (btn) btn.style.color = isVisible ? 'var(--text-tertiary)' : 'var(--color-warning)';
}

function goToSolution() {
  setSessionParam('solutionBack', 'practice');
  setSessionParam('lastDiffs', state.lastDiffs);
  spaNavigate('solution');
}

// ── Interactive Terminal ──
let _term = null;

/**
 * @param {boolean} [byUser] the terminal was dismissed on purpose (close button,
 *   backdrop, Esc) rather than torn down by a problem switch or by leaving the
 *   page. Only that case means "attention is back on the editor", so only that
 *   case re-acquires the boss — otherwise the crystal flashed on a page that was
 *   already unmounting, and left a stray timer behind it.
 */
function _termClose(byUser) {
  _term = null;
  if (window._termKeyboardOff) { window._termKeyboardOff(); window._termKeyboardOff = null; }
  if (window._termEscHandler) {
    document.removeEventListener('keydown', window._termEscHandler);
    window._termEscHandler = null;
  }
  const overlay = document.getElementById('run-code-overlay');
  if (overlay) overlay.remove();
  const toast = document.getElementById('run-code-toast');
  if (toast) toast.remove();
  if (byUser && overlay) bossLockOn();
  /* Back to typing where you were. The terminal took the keyboard for the
     program's input, and closing it left nothing focused: the caret was gone
     and the next key went nowhere. */
  if (byUser && overlay) _termReturnToEditor();
}

/* Where the caret was when Run was pressed, to put it back on close. */
let _termCaret = null;

function _termRememberCaret() {
  const ta = document.getElementById('editor-textarea');
  _termCaret = ta ? { s: ta.selectionStart, e: ta.selectionEnd, top: ta.scrollTop, left: ta.scrollLeft,
    file: state.activeFileIndex || 0, len: ta.value.length } : null;
}

function _termReturnToEditor() {
  const ta = document.getElementById('editor-textarea');
  if (!ta || !ta.isConnected || ta.disabled) return;
  const at = _termCaret;
  _termCaret = null;
  ta.focus({ preventScroll: true });
  // Only the same file, as it was: a tab switched or the text changed since
  // makes the old offsets point somewhere else.
  if (at && at.file === (state.activeFileIndex || 0) && at.len === ta.value.length) {
    ta.setSelectionRange(at.s, at.e);
    ta.scrollTop = at.top;
    ta.scrollLeft = at.left;
  }
  if (typeof updateLineNumbers === 'function') updateLineNumbers(ta);
}

/* On a phone the on-screen keyboard covers the bottom of the page, and the
   prompt you are answering with it. While it is up, the terminal is fitted
   into the part of the screen that is still visible (visualViewport). */
function _termFollowKeyboard(overlay) {
  const vv = window.visualViewport;
  if (!vv || !overlay) return;
  const fit = () => {
    const covered = window.innerHeight - vv.height > 120;
    overlay.style.top = covered ? vv.offsetTop + 'px' : '';
    overlay.style.height = covered ? vv.height + 'px' : '';
    overlay.style.bottom = covered ? 'auto' : '';
    // The keyboard hides the results sheet too, so no room is kept for it.
    overlay.style.paddingBottom = covered ? '8px' : '';
  };
  vv.addEventListener('resize', fit);
  vv.addEventListener('scroll', fit);
  window._termKeyboardOff = () => { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); };
}

/* ── The terminal as a floating window ─────────────────────────
   The dash does not hide the terminal: it unblurs the page behind it and lets
   clicks through, so you can read and edit your code while the program waits.
   It becomes a box, which puts everything back -- blur on, window centred.
   The header drags the window in either state. */
function _termWireFloat(overlay) {
  const win = overlay.querySelector('.run-code-window');
  const head = overlay.querySelector('.run-code-header');
  const btn = document.getElementById('run-code-min-btn');
  if (!win || !head || !btn) return;
  btn.onclick = () => _termSetFloating(overlay, !overlay.classList.contains('is-floating'));
  let drag = null;
  head.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('button')) return;
    const [x, y] = (win.style.translate || '0px 0px').split(' ').map(parseFloat);
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: x || 0, y: y || 0, r: win.getBoundingClientRect() };
    head.setPointerCapture(e.pointerId);
    head.classList.add('is-dragging');
    e.preventDefault();
  });
  head.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const r = drag.r;
    // Keep part of the header on screen, so the window can always be grabbed back.
    const dx = Math.max(80 - r.right, Math.min(innerWidth - 80 - r.left, e.clientX - drag.sx));
    const dy = Math.max(-r.top, Math.min(innerHeight - 48 - r.top, e.clientY - drag.sy));
    win.style.translate = (drag.x + dx) + 'px ' + (drag.y + dy) + 'px';
  });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    head.classList.remove('is-dragging');
    if (typeof winMemNote === 'function') winMemNote('runCode', overlay, win);   // the next run opens here
  };
  head.addEventListener('pointerup', end);
  head.addEventListener('pointercancel', end);
}

/* `auto` is a float the app chose (jumping to an error line), not the user:
   it is not remembered for the next run. */
function _termSetFloating(overlay, on, auto) {
  overlay.classList.toggle('is-floating', on);
  const win = overlay.querySelector('.run-code-window');
  if (!on && win) win.style.translate = '';   // back to the centre
  if (!auto && typeof winMemNote === 'function') winMemNote('runCode', overlay, win);
  const btn = document.getElementById('run-code-min-btn');
  if (btn) {
    btn.title = on ? 'Restore: blur the page and centre the terminal' : 'Unblur the page behind the terminal';
    btn.setAttribute('aria-label', btn.title);
    btn.innerHTML = '<i data-lucide="' + (on ? 'square' : 'minus') + '"></i>';
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: btn });
  }
  // Typing should still go to the program, not to the button just clicked.
  const inp = document.getElementById('term-input');
  if (inp) inp.focus({ preventScroll: true });
}

/* ── Programs in another language ─────────────────────────────
   A library program can be written in another language (program.lang, set
   by the admin form's Language; none = C). Assembly runs on the DOS screen
   (js/fg-dos.js), not through the C terminal: Run runs the file that is open,
   a .asm on its own or a .bat as the DOSBox session that ends in it. Check
   Code asks whether it assembles and runs (practiceAsmCheck), and Finish
   grades by matching the target, as it does any program without tests. */

/** The open library program's language: 'c' unless its form says otherwise. Freeground answers through fgLang. */
function practiceLang() {
  const c = state.activeChallenge;
  if (!c || c.isFreeground) return 'c';
  return c.lang && c.lang !== 'c' ? String(c.lang) : 'c';
}

/** The attempt's files as the DOS screen takes them, the open one fresh from the editor. */
function _practiceAsmFiles() {
  savePracticeFileCode();
  return (state.userFiles || []).map((f, fi) => ({ name: f.name, ext: f.ext, code: f.userCode || '', fi }));
}

/** Which file Run means: the open one if it is a .bat or .asm, else the first .bat, else the first .asm. */
function _practiceAsmPick(files) {
  const open = files[state.activeFileIndex || 0];
  const bat = (f) => /^\.(bat|cmd)$/i.test(f.ext), asm = (f) => /^\.(asm|a86)$/i.test(f.ext);
  if (open && (bat(open) || asm(open))) return open;
  return files.find(bat) || files.find(asm) || null;
}

/** Run an Assembly program's open file on the DOS screen. */
function practiceAsmRun() {
  if (typeof fgDosRun !== 'function') return;
  if (typeof examNoteRun === 'function') examNoteRun();
  const files = _practiceAsmFiles();
  const f = _practiceAsmPick(files);
  if (!f) {
    if (typeof toast === 'function') toast('Nothing to run: this program has no .asm or .bat file.', { type: 'warning' });
    return;
  }
  const rerun = () => practiceAsmRun();
  if (/^\.(bat|cmd)$/i.test(f.ext)) fgDosRunSession(f.code, files, { batName: f.name + f.ext, batIndex: f.fi, rerun });
  else fgDosRun(f.code, f.name + f.ext, { fileIndex: f.fi, rerun });
}

/**
 * Check Code for an Assembly program: the DOSBox commands reach the program
 * (when there is a .bat), it assembles, and its first 200,000 instructions run
 * without an error. A program that waits for a key or loops forever passes.
 * @returns {{name:string, ok:boolean, error:string}|null} null for a C program
 */
function practiceAsmCheck() {
  if (practiceLang() !== 'asm' || typeof Asm86 === 'undefined') return null;
  const files = _practiceAsmFiles();
  const bat = files.find(f => /^\.(bat|cmd)$/i.test(f.ext));
  const where = (m) => (m && m.line ? (m.file || '') + ':' + m.line + ' ' : '');
  let res, label;
  if (bat && bat.code.trim() && typeof DosSession !== 'undefined') {
    const s = DosSession.run(bat.code, files, { batName: bat.name + bat.ext, batIndex: bat.fi });
    label = 'The ' + bat.name + bat.ext + ' commands start the program';
    if (!s.run) {
      const bad = s.messages.find(m => m.type === 'error') || s.messages[0];
      return { name: label, ok: false, error: bad ? where(bad) + bad.text : 'No program was run.' };
    }
    res = s.run.result;
    label += ', and it runs';
  } else {
    const f = files.find(x => /^\.(asm|a86)$/i.test(x.ext));
    if (!f) return { name: 'Assembles & runs', ok: false, error: 'This program has no .asm file.' };
    res = Asm86.assemble(f.code, { fileName: f.name + f.ext });
    label = f.name + f.ext + ' assembles and runs';
    if (!res.ok) {
      const e = res.errors[0];
      return { name: label, ok: false, error: f.name + f.ext + ':' + e.line + ' ' + e.msg };
    }
  }
  const m = Asm86.createMachine(res.program, { name: 'CHECK' });
  const st = m.run(200000);
  // Asleep (INT 15h) or waiting for a key is a program doing its job.
  if (st.state === 'error') return { name: label, ok: false, error: 'Line ' + st.line + ': ' + st.message };
  return { name: label, ok: true, error: '' };
}

function runCodeWithPiston(seedStdin) {
  // An Assembly program runs on the DOS screen, not in this terminal.
  if (practiceLang() === 'asm') { _starterAnimFlush(); practiceAsmRun(); return; }
  // Run what the file IS, not the part of the starter typed in so far.
  _starterAnimFlush();
  const textarea = document.getElementById('editor-textarea');
  if (!textarea) return;
  // Closing the terminal puts the caret back here.
  _termRememberCaret();
  /* Counted, never gated -- the budget is there to be noticed, not obeyed.
     See exam-mode.js for why this does not stop you. */
  if (typeof examNoteRun === 'function') examNoteRun();
  /* No anvil here. The strike marks Check Code, which is the graded
     event; Run Code is a scratch run you may do a dozen times in a row
     while poking at output, and a cue on every one of those turns a
     signal into a noise. ppRunAllChecks() is the only caller. */
  // The whole file, not what happens to be on screen — a collapsed block is
  // parked outside the textarea (see fold.js).
  const code = (typeof edFullSource === 'function') ? edFullSource(textarea) : textarea.value;

  let overlay = document.getElementById('run-code-overlay');
  if (overlay) overlay.remove();

  overlay = document.createElement('div');
  overlay.id = 'run-code-overlay';
  // Floating from its first frame when the last terminal was left that way,
  // so the page is never blurred and then unblurred on the way in.
  overlay.className = 'run-code-overlay'
    + ((typeof winMemGet === 'function' && (winMemGet('runCode') || {}).floating) ? ' is-floating' : '');
  document.body.appendChild(overlay);

  overlay.innerHTML = `
    <div class="run-code-window">
      <div class="run-code-header">
        <div class="run-code-header-left">
          <i data-lucide="terminal"></i>
          <span>Terminal</span>
        </div>
        <div class="run-code-header-actions">
          <button class="run-code-close-btn run-code-min-btn" id="run-code-min-btn"
                  title="Unblur the page behind the terminal" aria-label="Unblur the page behind the terminal"><i data-lucide="minus"></i></button>
          <button class="run-code-close-btn" id="run-code-close-btn" title="Close" aria-label="Close"><i data-lucide="x"></i></button>
        </div>
      </div>
      <div class="run-code-body" style="flex-direction:column; padding:0;">
        <!-- One surface. You type INTO the transcript, right after the prompt —
             the field itself is invisible (see .term-hidden-input). -->
        <div class="term-output-area term-surface" id="term-output-area">
          <!-- Only #term-lines is ever re-rendered. The input must NOT be moved
               or re-inserted: re-parenting a node blurs it, which silently ate
               every keystroke. -->
          <div class="term-lines" id="term-lines"></div>
          <div class="term-sr" id="term-sr" role="status" aria-live="polite"></div>
          <input type="text" id="term-input" class="term-hidden-input" autocomplete="off"
                 autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Program input" />
        </div>
      </div>
      <div class="term-stdin-panel" id="term-stdin-panel" style="display:none;">
        <label for="term-seed">Input to feed the program, one entry per line. It is
          replayed one prompt at a time, so the transcript still reads normally.</label>
        <textarea id="term-seed" class="form-textarea" rows="4" spellcheck="false"
                  placeholder="2&#10;Kenric&#10;1"></textarea>
        <div class="term-stdin-actions">
          <button class="btn btn-primary btn-sm" id="term-seed-run"><i data-lucide="play" style="width:13px;height:13px;"></i> Run with this input</button>
          <button class="btn btn-ghost btn-sm" id="term-seed-close">Close</button>
        </div>
      </div>
      ${termOptionsPanelHTML('term')}
      <div class="term-history-panel" id="term-history-panel" style="display:none;"></div>
      <div class="run-code-footer">
        <div class="run-code-footer-left">
          <span class="run-code-status" id="run-code-status">⏳ Compiling...</span>
          <span class="term-elapsed" id="term-elapsed"></span>
          <button type="button" id="run-code-engine" class="term-engine-badge" onclick="termToggleEngine('term')"
                  title="Compiler for Run Code. Click to switch between instant (in browser) and GCC (online)."></button>
          <span class="term-queue-chip" id="term-queue-chip" style="display:none;"></span>
        </div>
        <div class="run-code-footer-right">
          <button class="btn btn-ghost btn-sm term-icon-btn" id="term-stdin-btn" title="Supply input up front"><i data-lucide="file-input" style="width:14px;height:14px;"></i></button>
          <button class="btn btn-ghost btn-sm term-icon-btn" id="term-opts-btn" title="Compiler options"><i data-lucide="settings-2" style="width:14px;height:14px;"></i></button>
          <button class="btn btn-ghost btn-sm term-icon-btn" id="term-history-btn" title="Previous runs"><i data-lucide="history" style="width:14px;height:14px;"></i></button>
          <button class="btn btn-ghost btn-sm term-icon-btn" id="term-copy-btn" title="Copy the output"><i data-lucide="copy" style="width:14px;height:14px;"></i></button>
          <button class="btn btn-ghost btn-sm term-icon-btn" id="term-clear-btn" title="Clear the screen"><i data-lucide="eraser" style="width:14px;height:14px;"></i></button>
          <span class="term-footer-sep" aria-hidden="true"></span>
          <button class="btn btn-danger btn-sm" id="term-stop-btn" title="Stop this run" style="display:none;"><i data-lucide="square" style="width:13px;height:13px;"></i> Stop</button>
          <button class="btn btn-secondary btn-sm" id="run-code-restart-btn" title="Restart program"><i data-lucide="rotate-ccw" style="width:14px;height:14px;"></i> Restart</button>
          <button class="btn btn-primary btn-sm" id="run-code-rerun-btn"><i data-lucide="play" style="width:14px;height:14px;fill:currentColor;"></i> Run</button>
        </div>
      </div>
    </div>
  `;

  if (typeof lucide !== 'undefined') lucide.createIcons({ root: overlay });
  // Another language has no compiler to pick or options to set.
  if (typeof fgTermLang === 'function' && fgTermLang()) {
    const opts = document.getElementById('term-opts-btn');
    if (opts) opts.style.display = 'none';
    const badge = document.getElementById('run-code-engine');
    if (badge) badge.title = 'JavaScript runs in your browser, in a sandbox of its own.';
  }

  document.getElementById('run-code-close-btn').onclick = () => _termClose(true);
  _termWireFloat(overlay);
  termApplyView();
  termRememberSize(overlay.querySelector('.run-code-window'));
  // Open the way the last terminal was left: floating or boxed, and where.
  const was = typeof winMemGet === 'function' ? winMemGet('runCode') : null;
  if (was) {
    if (was.floating) _termSetFloating(overlay, true, true);
    if (was.at) winMemPlace(overlay.querySelector('.run-code-window'), was.at);
  }
  _termFollowKeyboard(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) _termClose(true); });

  const freshSource = () => {
    const ta = document.getElementById('editor-textarea');
    if (!ta) return '';
    return (typeof edFullSource === 'function') ? edFullSource(ta) : ta.value;
  };
  /* Each is a run, the same as the panel's Run Code, so each counts against the
     budget -- only the first run of a terminal used to. */
  const counted = () => { if (typeof examNoteRun === 'function') examNoteRun(); };
  document.getElementById('run-code-rerun-btn').onclick = () => { counted(); _termInit(freshSource()); };
  document.getElementById('run-code-restart-btn').onclick = () => { counted(); _termInit(freshSource()); };

  // Typing goes straight into the transcript (see terminal-io.js).
  termBindInput({
    areaId: 'term-output-area',
    inputId: 'term-input',
    onInput: (v) => { if (_term) { _term.pending = v; _termRender(); } },
    onSubmit: (v) => _termHandleInput(v),
    onEscape: () => _termClose(true),
    onInterrupt: () => _termInterrupt(),
    history: _termInputHistory
  });

  // An error's "main.c:12" takes the editor to that line.
  const linesEl = document.getElementById('term-lines');
  if (linesEl) {
    const go = (e) => {
      const loc = e.target.closest && e.target.closest('.term-loc');
      if (!loc) return;
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      _termJumpTo(loc.dataset.file, parseInt(loc.dataset.line, 10));
    };
    linesEl.addEventListener('click', go);
    linesEl.addEventListener('keydown', go);
  }

  // Pasting several lines queues them instead of jamming them onto one line.
  const inputEl = document.getElementById('term-input');
  if (inputEl) {
    inputEl.addEventListener('paste', (e) => {
      const text = (e.clipboardData || window.clipboardData).getData('text') || '';
      if (!text.includes('\n') || !_term) return;
      e.preventDefault();
      termQueueSet(_term, inputEl.value + text);
      inputEl.value = '';
      _term.pending = '';
      _termDrainQueue();
    });
  }

  const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = fn; };
  on('term-stop-btn', () => _termStop());
  on('term-clear-btn', () => _termClear());
  on('term-copy-btn', () => _termCopyOutput());
  on('term-stdin-btn', () => _termTogglePanel('term-stdin-panel'));
  on('term-opts-btn', () => _termTogglePanel('term-opts'));
  on('term-history-btn', () => { _termRenderHistory(); _termTogglePanel('term-history-panel'); });
  on('term-seed-close', () => _termTogglePanel('term-stdin-panel', false));
  on('term-seed-run', () => {
    const seed = document.getElementById('term-seed');
    _termTogglePanel('term-stdin-panel', false);
    counted();
    _termInit(freshSource(), seed ? seed.value : '');
  });

  // Esc closes the terminal even when the stdin input doesn't have focus
  if (window._termEscHandler) document.removeEventListener('keydown', window._termEscHandler);
  window._termEscHandler = (e) => {
    if (e.key === 'Escape' && document.getElementById('run-code-overlay')) {
      e.preventDefault();
      e.stopPropagation();
      _termClose(true);
    }
  };
  document.addEventListener('keydown', window._termEscHandler);

  _termInit(code, seedStdin);
}

// Sentinel stdin appended to the "probe" run: where the two runs' outputs
// diverge is exactly where the next (not-yet-typed) input starts to matter.
const TERM_SENTINEL_STDIN = '54321\n54321\n54321\n54321\n54321\n54321\n';

/** Static check: does this code read from stdin at all? */
function _termExpectsInput(code) {
  return /\b(scanf|fscanf|gets|fgets|getchar|getline)\s*\(|\bcin\s*>>/.test(code || '');
}

/** Longest common prefix of two strings. */
function _termLCP(a, b) {
  const n = Math.min(a.length, b.length);
  let i = 0;
  while (i < n && a[i] === b[i]) i++;
  return a.slice(0, i);
}

/** Transcripts of earlier runs, newest first (see the History button). */
let _termHistory = [];
let _termViewingHistory = null;

function _termInit(code, seedStdin) {
  // Keep the run you're replacing so you can compare before/after an edit.
  if (_term && _term.lines && _term.lines.length) termHistoryPush(_termHistory, _term);
  _termViewingHistory = null;

  // Seeded stdin is REPLAYED one entry per step rather than dumped in at once,
  // so every value still shows up echoed against the prompt that asked for it.
  const seed = typeof seedStdin === 'string' ? seedStdin : '';
  // Merge the companion files up front. "Does this program read stdin?" has to
  // be asked of the WHOLE translation unit: main.c may contain no scanf at all
  // while the read lives in an inlined header, and answering "no" skipped the
  // interactive stepping entirely — every prompt appeared at once.
  // A Freeground tab in another language (fg-run.js) runs as it is: no C merge.
  const lang = typeof fgTermLang === 'function' ? fgTermLang() : null;
  const merged = lang ? code : (code ? preprocessMultiFile(code) : code);
  _term = {
    code: code,
    merged: merged,
    accStdin: '',
    inputs: [],
    queue: [],          // input waiting to be fed, one entry per step
    lines: [],          // { type:'stdout'|'stdin'|…, text, echo? }
    lineOpen: false,    // the program's last write had no trailing newline
    pending: '',        // keystrokes not yet entered, drawn inline at the caret
    waiting: false,     // blocked on a read
    displayed: '',      // stdout already shown on screen (trusted prefix)
    echoCount: 0,       // how many user inputs have been echoed
    completed: false,
    running: false,
    stopped: false,     // user pressed Stop
    aborter: null,      // in-flight request, so Stop can cancel it
    startedAt: 0,
    warnedLoop: false,  // "this never terminates" notice, shown at most once
    engine: lang ? fgTermEngineLabel(lang) : termEngineLabel(termEnginePref()),
    lang: lang,
    linkLocations: true,   // "main.c:12" in an error jumps the editor there
    sample: _termTakeSample(seed),
    exitCode: null,
    // Another language's runner marks every read itself, so it is always the probe.
    expectsInput: lang ? true : _termExpectsInput(merged),
    instrumented: lang ? merged : undefined,  // probe build, compiled lazily on first step
    noInstrument: false,      // the probe build wouldn't compile — use the fallback
  };
  if (seed.trim()) termQueueSet(_term, seed);
  if (!code || code.trim() === '') {
    _term.lines.push({ type: 'info', text: 'Nothing to run — the editor is empty.' });
    _term.completed = true;
    const statusEl = document.getElementById('run-code-status');
    if (statusEl) statusEl.textContent = 'Idle';
    _termRender();
    return;
  }
  _termRender();
  _termRunStep();
}

/* The sample a run was started from, if this run IS that one. */
function _termTakeSample(seed) {
  const s = _termSampleNext;
  _termSampleNext = null;
  return s && seed ? s : null;
}

/* ── Terminal controls ─────────────────────────────────────── */

function _termTogglePanel(id, force) {
  // The three drawers are mutually exclusive; two open at once just crowds it.
  let anyOpen = false;
  ['term-stdin-panel', 'term-opts', 'term-history-panel'].forEach(p => {
    const el = document.getElementById(p);
    if (!el) return;
    if (p === id) el.style.display = (force != null ? force : el.style.display === 'none') ? '' : 'none';
    else el.style.display = 'none';
    if (el.style.display !== 'none') anyOpen = true;
  });
  // Clicking a footer button moves focus onto the button, so the next thing you
  // type goes nowhere. Hand the caret to whatever you just opened — or back to
  // the program once every drawer is shut.
  if (!anyOpen) termFocusInput('term-input');
  else if (id === 'term-stdin-panel') {
    const seed = document.getElementById('term-seed');
    if (seed) seed.focus();
  }
}

/** Cancel the request in flight. The 25 s abort controller was already there. */
function _termStop() {
  if (!_term || !_term.running) return;
  _term.stopped = true;
  if (_term.aborter) { try { _term.aborter.abort(); } catch (e) { /* already gone */ } }
}

/* What was entered in this terminal, for ↑ / ↓ (see termBindInput). Kept
   across runs and restarts, the way a shell keeps it across commands. */
const _termInputHistory = [];

/* Ctrl+C, as in a real terminal: a run in progress is stopped; a program
   sitting at a prompt is ended there, with ^C where the answer would go. */
function _termInterrupt() {
  if (!_term || _term.completed) return;
  if (_term.running) { _termStop(); return; }
  termEchoInput(_term, (_term.pending || '') + '^C');
  _term.pending = '';
  _term.waiting = false;
  _term.completed = true;
  _term.running = false;
  const input = document.getElementById('term-input');
  if (input) input.value = '';
  const statusEl = document.getElementById('run-code-status');
  if (statusEl) statusEl.textContent = '■ Stopped';
  _termRender();
}

/** Copy what the program printed and what was typed into it. */
function _termCopyOutput() {
  if (!_term) return;
  const text = termTranscriptText(_term);
  if (!text.trim()) { if (typeof toast === 'function') toast('Nothing to copy yet.', { type: 'info', duration: 1500 }); return; }
  termCopyText(text).then(ok => {
    if (typeof toast === 'function') {
      toast(ok ? 'Output copied' : 'Could not copy. Select the text and press Ctrl+C.', { type: ok ? 'success' : 'warning', duration: 1800 });
    }
    if (_term && _term.waiting) termFocusInput('term-input');
  });
}

/* ── Errors that point somewhere ───────────────────────────────
   Both compilers number lines in the MERGED translation unit -- the file you
   ran with its local headers inlined and its companion .c files appended
   (preprocessMultiFile) -- and name it <source> (GCC) or main.c (xcc). So
   "line 40" may really be line 6 of utils.h. These walk the merge markers to
   put each location back on the file and line you actually wrote. */
function termLocateMerged(merged, activeName, n) {
  const lines = String(merged || '').split('\n');
  const stack = [{ name: activeName, line: 0 }];
  const BEGIN = /^\/\* ── (.+?) ── \*\/$/;
  const END = /^\/\* ── end (.+?) ── \*\/$/;
  for (let i = 0; i < Math.min(n, lines.length); i++) {
    const L = lines[i];
    const top = stack[stack.length - 1];
    if (END.test(L)) {
      if (stack.length > 1) stack.pop();
      if (i + 1 === n) return null;
      continue;
    }
    const b = BEGIN.exec(L);
    if (b) {
      // An inlined header's marker stands where its #include line was, so it
      // is a line of the file around it; an appended file's is not.
      const appended = / \(linked: .*\)$/.test(b[1]);
      if (!appended) top.line++;
      if (i + 1 === n) return appended ? null : { name: top.name, line: top.line };
      stack.push({ name: b[1].replace(/ \(linked: .*\)$/, ''), line: 0 });
      continue;
    }
    top.line++;
    if (i + 1 === n) return { name: top.name, line: top.line };
  }
  return null;
}

function _termActiveFileName() {
  const f = state.userFiles && state.userFiles[state.activeFileIndex];
  return f ? f.name + f.ext : 'main.c';
}

/** Rewrite "<source>:40:5" / "main.c:40" to the file and line the user wrote. */
function _termRelocate(text, session) {
  if (!text) return text;
  const merged = session && session.merged !== undefined ? session.merged : (session ? session.code : '');
  const active = _termActiveFileName();
  return String(text).replace(/(<source>|main\.c):(\d+)(?::(\d+))?/g, (m, f, l, c) => {
    const at = termLocateMerged(merged, active, parseInt(l, 10));
    return at ? at.name + ':' + at.line + (c ? ':' + c : '') : m;
  });
}

/* Take the editor to a file and line, and lift the blur off the page so the
   line can be seen with the terminal still open beside it. */
function _termJumpTo(file, line) {
  if (!(line > 0)) return;
  const files = state.userFiles || [];
  let fi = files.findIndex(f => f.name + f.ext === file);
  if (fi < 0) fi = state.activeFileIndex || 0;
  const overlay = document.getElementById('run-code-overlay');
  if (overlay && !overlay.classList.contains('is-floating') && typeof _termSetFloating === 'function') _termSetFloating(overlay, true, true);
  practiceJumpToLine(fi, line);
}

/** Wipe the screen without restarting the program. */
function _termClear() {
  if (!_term) return;
  _term.lines = [];
  _term.lineOpen = false;
  _termRender();
  termFocusInput('term-input');
}

/** Feed the next queued entry, if the program is sitting at a prompt. */
function _termDrainQueue() {
  if (!_term || !_term.waiting || !_term.queue || !_term.queue.length) { _termPaintQueueChip(); return; }
  const next = termQueueTake(_term);
  _termPaintQueueChip();
  _termHandleInput(next);
}

function _termPaintQueueChip() {
  const chip = document.getElementById('term-queue-chip');
  if (!chip) return;
  const n = (_term && _term.queue) ? _term.queue.length : 0;
  chip.style.display = n ? '' : 'none';
  chip.textContent = n ? `${n} queued` : '';
}

/** Recompile when the flags change — the old binary no longer matches. */
function _termOptsChanged() {
  const panel = document.getElementById('term-opts');
  if (panel) {
    const args = panel.querySelector('.term-opt-args code');
    if (args) args.textContent = termCompilerArgs();
  }
  if (_term && !_term.running) {
    const ta = document.getElementById('editor-textarea');
    const code = ta ? ((typeof edFullSource === 'function') ? edFullSource(ta) : ta.value) : _term.code;
    _termInit(code);
  }
}

function _termRenderHistory() {
  const host = document.getElementById('term-history-panel');
  if (!host) return;
  if (!_termHistory.length) {
    host.innerHTML = '<p class="term-history-empty">No earlier runs yet. Each time you press Run, the transcript you are replacing is kept here.</p>';
    return;
  }
  host.innerHTML = `
    <div class="term-history-list">
      ${_termHistory.map((h, i) => `
        <button class="term-history-row${_termViewingHistory === i ? ' active' : ''}" onclick="_termViewHistory(${i})">
          <i data-lucide="${h.exitCode === 0 ? 'check-circle-2' : 'alert-circle'}" style="width:13px;height:13px;"></i>
          <span class="term-history-when">${escapeHTML(h.label)}</span>
          <span class="term-history-exit">${h.exitCode == null ? '—' : 'exit ' + h.exitCode}</span>
          <span class="term-history-size">${h.lines.length} lines</span>
        </button>`).join('')}
      ${_termViewingHistory !== null ? '<button class="term-history-back" onclick="_termViewHistory(null)">← Back to the current run</button>' : ''}
    </div>`;
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: host });
}

/** Show an earlier transcript read-only; null returns to the live one. */
function _termViewHistory(index) {
  _termViewingHistory = index;
  _termRenderHistory();
  _termRender();
}

/**
 * Compile+run one step, served from cache when the exact (flags, source, stdin)
 * triple has been seen before. Restarting and retyping the same answers then
 * replays instantly instead of paying a round trip per prompt.
 */
async function _termCompile(session, source, stdin) {
  // Not C: the language's own runner (fg-run.js), in the same result shape.
  if (session.lang && typeof fgTermRun === 'function') {
    return fgTermRun(session.lang, source, stdin, session.aborter, stdin === session.accStdin ? (text) => _termLive(session, text) : null);
  }
  /* The in-browser compiler is the default (termEnginePref): it answers in
     about 50 ms where GCC takes one to two seconds a step. If it cannot start,
     GCC takes over for the rest of this run. */
  if (session.engine === 'XCC') {
    try {
      // Output streams in while it runs -- from the run on the real input only;
      // the sentinel run alongside it would show an answer nobody typed.
      const live = stdin === session.accStdin ? (text) => _termLive(session, text) : null;
      return await xccCompileRun(source, stdin, session.aborter, live);
    } catch (err) {
      if (session.stopped || typeof xccUnavailable !== 'function' || !xccUnavailable(err)) throw err;
      session.xccFailed = err;
      termUseOnlineCompiler(session, 'run-code-engine');
    }
  }
  const args = termCompilerArgs();
  const key = termCacheKey(source, stdin, args);
  const hit = termCacheGet(key);
  if (hit) { session.cacheHits = (session.cacheHits || 0) + 1; return hit; }
  let res;
  try {
    res = await _godboltCompileRun(source, stdin, session.aborter, args);
  } catch (err) {
    /* Godbolt is out of reach, so compile here instead (js/xcc-runner.js). It
       is a real C compiler, so the rest of this step -- the input probe
       included -- works exactly as it would have online. Stop is not "out of
       reach", and if the compiler cannot start, the caller's fallback to the
       old interpreter still runs. Its answers stay out of the GCC cache. */
    if (session.stopped || typeof xccCompileRun !== 'function') throw err;
    if (session.xccFailed) throw session.xccFailed;   // both are out: say why
    termUseOfflineCompiler(session, 'run-code-engine', 'run-code-status');
    return xccCompileRun(source, stdin, session.aborter, stdin === session.accStdin ? (text) => _termLive(session, text) : null);
  }
  termCacheSet(key, res);
  return res;
}

/* What a long run has printed so far, shown dimmed under the transcript until
   the run ends and the real output takes its place. Each step replays the
   program from the start, so only what is past the already-shown output is
   new; the probe build's read markers are stripped first. */
function _termLive(session, text) {
  if (_term !== session || !session.running) return;
  const clean = termSplitAtBlockingRead(text).safe;
  session.live = clean.startsWith(session.displayed) ? clean.slice(session.displayed.length) : '';
  _termRender();
}

/* Read new output aloud. The transcript is rebuilt on every render, so a
   live region on it would re-announce everything; this one only ever holds
   what just arrived. */
function _termAnnounce(text) {
  const el = document.getElementById('term-sr');
  if (!el || !text || !String(text).trim()) return;
  el.textContent = '';
  setTimeout(() => { el.textContent = String(text).slice(-600); }, 30);
}

/** GCC takes over: the in-browser compiler would not start. */
function termUseOnlineCompiler(session, engineId) {
  session.engine = 'GCC';
  const engineEl = document.getElementById(engineId);
  if (engineEl) engineEl.textContent = 'GCC';
}

/** Label a terminal session as running on the in-browser compiler. */
function termUseOfflineCompiler(session, engineId, statusId) {
  if (session.engine === 'XCC') return;
  session.engine = 'XCC';
  const engineEl = document.getElementById(engineId);
  const statusEl = document.getElementById(statusId);
  if (engineEl) engineEl.textContent = 'XCC';
  if (statusEl) statusEl.textContent = '⚠️ Compiler offline — compiling in your browser';
}

/** Live "…1.8s" next to the status, so a slow step reads as progress. */
function _termStartClock(session) {
  _termStopClock(session);
  session.startedAt = Date.now();
  const el = document.getElementById('term-elapsed');
  const tick = () => {
    if (!el || _term !== session || !session.running) return;
    const secs = (Date.now() - session.startedAt) / 1000;
    el.textContent = secs.toFixed(1) + 's';
    // A long run on the in-browser compiler is the program, not the network.
    if (secs > 2 && session.engine === 'XCC' && !session.saidStill) {
      const line = session.lines[session.spinIdx];
      if (line && line.type === 'info') {
        session.saidStill = true;
        line.text = '⏳ Still running... press Stop or Ctrl+C to end it.';
        _termRender();
      }
    }
  };
  tick();
  session.clock = setInterval(tick, 100);
}

function _termStopClock(session) {
  if (session && session.clock) { clearInterval(session.clock); session.clock = null; }
  if (session && session.stallNote) { clearTimeout(session.stallNote); session.stallNote = null; }
  if (typeof psfxWorkStop === 'function') psfxWorkStop();
  const el = document.getElementById('term-elapsed');
  if (el) el.textContent = '';
}

function _termShowStop(on) {
  const stop = document.getElementById('term-stop-btn');
  if (stop) stop.style.display = on ? '' : 'none';
}

/**
 * Say it once: a program that keeps looping when input runs out gets killed by
 * the sandbox on EVERY step, so each prompt costs the full time limit. Without
 * this the terminal just feels inexplicably slow.
 */
function _termWarnRunaway(session, exitCode) {
  if (session.warnedLoop) return;
  if (![124, 137, 143].includes(exitCode)) return;
  session.warnedLoop = true;
  session.lines.push({
    type: 'warning',
    text: 'Note: with no more input this program keeps running instead of stopping, so each step waits for the sandbox time limit. That is why prompts are slow to appear.'
  });
}

/** Enable/disable the terminal's Run + Restart buttons while a run is in flight. */
function _termSetButtonsRunning(running) {
  ['run-code-rerun-btn', 'run-code-restart-btn'].forEach(id => {
    const b = document.getElementById(id);
    if (b) { b.disabled = running; b.style.opacity = running ? '0.55' : ''; }
  });
}

async function _termRunStep() {
  if (!_term || _term.completed || _term.running) return;
  _term.running = true;
  // Snapshot the session: if the user clicks Run/Restart mid-flight, _term is
  // replaced and this stale step must not write into the new terminal.
  const session = _term;
  _termSetButtonsRunning(true);

  const statusEl = document.getElementById('run-code-status');
  const engineEl = document.getElementById('run-code-engine');

  session.waiting = false;        // no caret while a run is in flight
  session.stopped = false;
  session.live = '';
  session.aborter = new AbortController();
  _termShowStop(true);

  const firstRun = session.displayed === '' && session.inputs.length === 0;

  // Show spinner line while compiling
  const spinIdx = session.lines.length;
  session.spinIdx = spinIdx;
  session.lines.push({ type: 'info', text: firstRun && !session.lang ? '⏳ Compiling & running...' : '⏳ Running...' });
  _termRender();

  if (!session.lang) session.engine = session.xccFailed ? 'GCC' : termEngineLabel(termEnginePref());
  if (statusEl) statusEl.textContent = firstRun ? (session.lang ? '⏳ Running...' : session.engine === 'GCC' ? '⏳ Compiling with GCC...' : '⏳ Compiling...') : '⏳ Re-running with input...';
  if (engineEl) engineEl.textContent = session.engine;
  _termStartClock(session);

  /* A healthy compile takes about a second and a half. Past the stall window
     something is wrong, and a spinner that looks exactly like a normal compile
     is the reason waiting for it felt inexplicable rather than merely slow. */
  session.stallNote = setTimeout(() => {
    if (_term !== session || !session.running || session.engine !== 'GCC') return;
    const line = session.lines[spinIdx];
    if (!line) return;
    line.text = '⏳ The compiler is slow to answer — retrying it, with the in-browser compiler standing by...';
    _termRender();
  }, GODBOLT_STALL_MS);

  // Interactive stepping: a probe build reports each stdin read (see
  // termInstrumentC), so the FIRST read that comes up empty is exactly where a
  // real terminal would block. That is precise where the old two-run
  // common-prefix trick over-reported — `printf("Enter Age: "); scanf(...);
  // printf("Your Age is: %d", age)` prints "Your Age is: " in every run, so the
  // common prefix swallowed it and both printfs appeared at once.
  // The two-run method stays as the fallback for C++ streams and for anything
  // the instrumented build refuses to compile.
  const interactive = session.expectsInput;

  let resA = null, resB = null, probe = null;
  try {
    if (interactive && !session.noInstrument) {
      if (session.instrumented === undefined) {
        // Instrument the MERGED translation unit, not the raw editor buffer:
        // companion files are inlined by preprocessMultiFile, and a read inside
        // an inlined header would otherwise sit above the shim's #defines and
        // never be wrapped.
        if (session.merged === undefined) session.merged = preprocessMultiFile(session.code);
        session.instrumented = termInstrumentC(session.merged);
      }
      if (session.instrumented) {
        probe = await _termCompile(session, session.instrumented, session.accStdin);
        // A build that only fails WITH the shim means the shim is the problem
        // (an odd use of one of the wrapped names) — drop back to the old way.
        if (!probe.didExecute && !session.lang) { session.noInstrument = true; probe = null; }
      } else {
        session.noInstrument = true;
      }
    }
    if (probe) {
      resA = probe;
    } else {
      if (session.merged === undefined) session.merged = preprocessMultiFile(session.code);
      if (interactive) {
        [resA, resB] = await Promise.all([
          _termCompile(session, session.merged, session.accStdin),
          _termCompile(session, session.merged, session.accStdin + TERM_SENTINEL_STDIN)
        ]);
      } else {
        resA = await _termCompile(session, session.merged, session.accStdin);
      }
    }
  } catch (err) {
    if (_term !== session) return; // user restarted mid-flight — discard this run
    if (session.stopped) {         // the user pressed Stop, not a real failure
      session.lines.splice(spinIdx, 1);
      session.lines.push({ type: 'warning', text: 'Stopped.' });
      session.running = false;
      session.completed = true;
      _termStopClock(session);
      _termShowStop(false);
      _termSetButtonsRunning(false);
      if (statusEl) statusEl.textContent = '■ Stopped';
      _termRender();
      return;
    }
    // Neither compiler could run it: GCC out of reach and the in-browser
    // compiler would not start (_termCompile tries each in turn).
    session.lines.splice(spinIdx, 1);
    _termCue(session, 'punch');
    session.lines.push({ type: 'error', text: termNoCompilerText(err) });
    session.completed = true;
    session.running = false;
    _termStopClock(session);
    _termShowStop(false);
    _termSetButtonsRunning(false);
    if (statusEl) statusEl.textContent = '❌ Could not compile';
    _termRender();
    return;
  }
  if (_term !== session) return; // user restarted mid-flight — discard this run

  // Remove spinner
  session.lines.splice(spinIdx, 1);
  _termSetButtonsRunning(false);
  _termStopClock(session);
  _termShowStop(false);

  // Handle compilation failure
  if (!resA.didExecute) {
    _termCue(session, 'punch');
    session.lines.push({ type: 'error', text: (session.lang ? 'Syntax Error:\n' : 'Compilation Error:\n') + (_termRelocate(termCleanDiagnostics(resA.buildStderr || resA.stderr, session.code), session) || 'Unknown error') });
    // Kept, not just shown: see mistakes.js. (C only: its notebook is of C mistakes.)
    if (typeof mistakeNoteText === 'function' && !session.lang) mistakeNoteText(resA.buildStderr || resA.stderr);
    termPushLint(session);
    session.completed = true;
    session.running = false;
    session.exitCode = -1;
    if (statusEl) statusEl.textContent = '❌ Compilation Error';
    _termRender();
    return;
  }

  /* It compiled and it started. That is the moment the potion is for, and it
     is the only moment: an interactive program reaches here again after every
     line you type, which is what used to replay the sound mid-conversation. */
  _termCue(session, 'potion');

  const exitCode = resA.exitCode;
  session.exitCode = exitCode;
  const outA = resA.stdout || '';

  // ── Decide how much of the output is trustworthy & whether we must wait ──
  let waitingForInput = false;
  let safe = outA;
  let exact = false;          // did the probe tell us the read point precisely?

  if (probe) {
    // The instrumented build marks every read, so this boundary is not a guess:
    // everything before the first empty read is exactly what a real terminal
    // would have printed. The markers are stripped back out here.
    const split = termSplitAtBlockingRead(outA);
    safe = split.safe;
    waitingForInput = split.blocked;
    exact = split.instrumented;
  } else if ((session.engine === 'GCC' || session.engine === 'XCC') && interactive && resB) {
    const outB = resB.stdout || '';
    if (outA !== outB || resA.exitCode !== resB.exitCode) {
      // The next (missing) input changes behavior → the program is waiting.
      safe = _termLCP(outA, outB);
      waitingForInput = true;
    }
  }

  // A console shows your keystrokes ON the prompt line, and the newline that
  // appears right after a blocking read is really the echo of your Enter key.
  // Both probe runs emit that newline (they take different branches after the
  // read, but both branches start with one), so it lands inside the common
  // prefix and would otherwise close the prompt line and push the caret down a
  // row. Hold it back while we wait — the next step delivers it, which is when
  // Enter is actually pressed. The cost is that a prompt genuinely ending in a
  // newline also keeps its caret on the prompt line.
  if (!exact && waitingForInput && safe.endsWith('\n')) safe = safe.slice(0, -1);

  // Echo what was just typed. termEchoInput puts it on the prompt line when the
  // program left one open, which is where a real terminal shows it.
  if (session.inputs.length > session.echoCount) {
    termEchoInput(session, session.inputs[session.inputs.length - 1]);
    session.echoCount = session.inputs.length;
  }

  // ── Append only the new, trusted output ──
  let delta;
  if (safe.startsWith(session.displayed)) {
    delta = safe.slice(session.displayed.length);
  } else {
    delta = safe.slice(_termLCP(safe, session.displayed).length);
  }
  session.displayed = safe;
  session.live = '';
  _termAppendStdout(delta);
  _termAnnounce(delta);

  if (waitingForInput) {
    session.running = false;
    // Keeps anything typed while the step was still computing.
    _termWarnRunaway(session, exitCode);
    termResumeInput(session, 'term-input');
    if (statusEl) statusEl.textContent = session.queue.length ? '⏳ Replaying input…' : '⏳ Waiting for input...';
    _termRender();
    _termPaintQueueChip();
    if (session.queue.length) setTimeout(() => { if (_term === session) _termDrainQueue(); }, 30);
    return;
  }

  // ── Program finished (or crashed) — show stderr/warnings + exit state ──
  if (exitCode < 0) {
    const sig = Math.abs(exitCode);
    const signalMap = {
      6: 'Aborted (SIGABRT)', 8: 'Floating Point Exception (SIGFPE)',
      9: 'Killed (SIGKILL)', 11: 'Segmentation Fault (SIGSEGV)',
      14: 'Time Limit Exceeded (SIGALRM)'
    };
    _termCue(session, 'punch');
    session.lines.push({ type: 'error', text: 'Runtime Error: ' + (signalMap[sig] || 'Signal ' + sig) });
    if (typeof mistakeNoteText === 'function' && !session.lang) mistakeNoteText(signalMap[sig] || 'Signal ' + sig);
    const errText = _termRelocate(termCleanDiagnostics(resA.stderr, session.code), session);
    if (errText) session.lines.push({ type: 'error', text: errText });
    session.completed = true;
    session.running = false;
    if (statusEl) statusEl.textContent = '❌ ' + (signalMap[sig] || 'Signal ' + sig);
    _termRender();
    return;
  }

  const errText = _termRelocate(termCleanDiagnostics(resA.stderr, session.code), session);
    if (errText) session.lines.push({ type: 'error', text: errText });
  const warnText = _termRelocate(termCleanDiagnostics(resA.buildStderr, session.code), session);
  if (warnText) session.lines.push({ type: 'warning', text: '⚠️ ' + warnText });
  /* A program that compiled with warnings and ran anyway is where the quiet
     mistakes live -- the stray %, the = that should have been ==. */
  if (typeof mistakeNoteText === 'function' && !session.lang) mistakeNoteText((resA.buildStderr || '') + '\n' + (resA.stderr || ''));
  termPushLint(session);

  session.completed = true;
  session.running = false;
  // 143/137/124 mean the sandbox killed it — say so, rather than printing a
  // bare number that looks like the program chose to return it.
  const note = termExitNote(exitCode);
  // No cue here. The build was announced when it succeeded; a bad exit code
  // is reported in the line below and by the status, not by a second sound.
  session.lines.push({ type: note.ok ? 'info' : 'warning', text: note.line });
  if (statusEl) statusEl.textContent = note.status + termTimingText(resA);
  // Run from a sample: say whether the output is the sample's.
  if (session.sample) _termCheckSample(session);
  _termAnnounce(note.line);
  _termRender();
  // Guided tasks: a finished run checks the current task too (Feel > Tutor can turn it off).
  if (document.body.dataset.route === 'practice' && typeof gtAfterRun === 'function') gtAfterRun(session);
}

/* " · compiled 41 ms · ran 3 ms" for the in-browser compiler (which can tell
   them apart), " · 812 ms" for GCC (which only reports the run). */
function termTimingText(res) {
  if (!res) return '';
  if (res.runMs != null) {
    return (res.compileMs ? ' · compiled ' + res.compileMs + ' ms' : ' · compile cached') + ' · ran ' + res.runMs + ' ms';
  }
  return res.execTime ? ' · ' + res.execTime + ' ms' : '';
}

/* ── Did it print what the sample says? ────────────────────────
   "Run this" on a sample feeds it the sample's input; this compares what came
   out with the sample's Output, using the same normalisation Check Code uses,
   and says either that it matches or where the first difference is. */
function _termCheckSample(session) {
  const smp = session.sample;
  session.sample = null;
  const want = _normalizeOutput(smp.expected).split('\n');
  const got = _normalizeOutput(session.displayed).split('\n');
  if (want.join('\n') === got.join('\n')) {
    session.lines.push({ type: 'success', text: '✓ Matches the output of ' + smp.title + '.' });
    return;
  }
  let i = 0;
  while (i < want.length && i < got.length && want[i] === got[i]) i++;
  const show = (t) => (t === undefined ? '(nothing)' : t === '' ? '(empty line)' : t);
  session.lines.push({
    type: 'warning',
    text: '✗ Differs from ' + smp.title + ' at output line ' + (i + 1) + ':\n'
      + '  expected: ' + show(want[i]) + '\n'
      + '  yours:    ' + show(got[i])
  });
}

/** Append raw text as stdout lines to the terminal */
function _termAppendStdout(text) {
  if (_term) termAppendStdout(_term, text);
}

function _termHandleInput(value) {
  if (!_term || _term.completed || _term.running || !_term.waiting) return;
  _term.pending = '';
  _term.waiting = false;

  // Accumulate stdin (newline-separated)
  _term.inputs.push(value);
  _term.accStdin = _term.inputs.join('\n') + '\n';

  // Re-run with accumulated stdin
  _termRunStep();
}

/**
 * Mirror the terminal's transcript into the strip under the editor, so the last
 * run stays readable after the modal is closed instead of the space sitting empty.
 */
function _mirrorRunOutput() {
  const strip = document.getElementById('editor-output-body');
  const wrap = document.getElementById('editor-output');
  if (!strip || !wrap || !_term) return;
  wrap.classList.add('has-output');
  strip.innerHTML = termMirrorHTML(_term);
  strip.scrollTop = strip.scrollHeight;
  const status = document.getElementById('editor-output-status');
  if (status) {
    status.textContent = _term.completed
      ? (_term.exitCode === 0 ? '✅ exit 0' : _term.exitCode == null ? '' : '⚠️ exit ' + _term.exitCode)
      : '⏳ running…';
  }
}

function clearRunOutput() {
  const strip = document.getElementById('editor-output-body');
  const wrap = document.getElementById('editor-output');
  if (strip) strip.innerHTML = '';
  if (wrap) wrap.classList.remove('has-output');
  const status = document.getElementById('editor-output-status');
  if (status) status.textContent = '';
}

function toggleRunOutput() {
  const wrap = document.getElementById('editor-output');
  if (!wrap) return;
  const collapsed = wrap.classList.toggle('collapsed');
  localStorage.setItem('practiceOutputCollapsed', collapsed ? '1' : '0');
  const ic = document.querySelector('#editor-output-toggle [data-lucide], #editor-output-toggle svg');
  if (ic) { ic.setAttribute('data-lucide', collapsed ? 'chevron-up' : 'chevron-down'); if (typeof lucide !== 'undefined') lucide.createIcons({ root: document.getElementById('editor-output-toggle') }); }
}

function _termRender() {
  const area = document.getElementById('term-output-area');
  _mirrorRunOutput();
  if (!area) return;

  // Follow the tail only if you were already at it. Pinning to the bottom on
  // every render meant scrolling up to read earlier output was undone instantly.
  const following = termAtBottom(area);

  // Replace ONLY the transcript. The hidden input is a sibling and is never
  // touched — moving it would blur it and swallow the next keystroke.
  const host = document.getElementById('term-lines');
  if (host) {
    const past = _termViewingHistory !== null ? _termHistory[_termViewingHistory] : null;
    host.innerHTML = past
      ? `<div class="term-line term-info">— run from ${escapeHTML(past.label)}, read-only —</div>` +
        termTranscriptHTML(past, '', false)
      : termTranscriptHTML(_term, _term.pending, _term.waiting)
        + (_term.running && _term.live ? `<div class="term-line term-live">${escapeHTML(_term.live)}</div>` : '');
  }
  // A render can land while the program is waiting (e.g. the first paint after
  // a step); make sure the caret is live.
  if (_term && _term.waiting && _termViewingHistory === null) termFocusInput('term-input');
  termScrollIfFollowing(area, following);
}


// ── Remote Compiler Engine (Godbolt Compiler Explorer — free, no key) ──

/**
 * Build a single translation unit from all user files so GCC compiles everything.
 *
 * 1. Save the active editor to state so all files have latest code.
 * 2. Recursively inline every #include "localfile" (with include-guard to avoid dupes).
 * 3. Append every .c source file that ISN'T the main file and wasn't already inlined,
 *    so function implementations in companion .c files get compiled too.
 */
function preprocessMultiFile(code) {
  if (!state.userFiles || state.userFiles.length <= 1) return code;

  // Persist current editor content so we get the latest for every file
  savePracticeFileCode();

  const files = state.userFiles.map((f, i) => (i === state.activeFileIndex ? { ...f, userCode: code } : f));
  return mergeTranslationUnit(files, state.activeFileIndex);
}

/** A definition of main, not a mention of one: anchored to a line start, which
    keeps printf("main") and a commented-out one out of it. */
function _definesMain(src) {
  return /^[\t ]*(?:int|void)\s+main\s*\(/m.test(src || '');
}

/**
 * The file a program starts from: the first source file that defines main.
 * Grading builds from here, so a check means the same code from every tab.
 * @param {Array<{name:string, ext:string, userCode?:string}>} files
 * @returns {number}
 */
function entryFileIndex(files) {
  const i = (files || []).findIndex(f => (f.ext === '.c' || f.ext === '.cpp') && _definesMain(f.userCode));
  return i < 0 ? 0 : i;
}

/**
 * One translation unit out of an attempt's files. Pure: reads only `files`.
 *   1. inline every #include "local" reachable from the base file, once each
 *   2. link a companion .c to the header that declares it
 *   3. if nothing defines main yet, bring in the file that does
 *   4. then link every remaining source file that has no main of its own
 * @param {Array<{name:string, ext:string, userCode?:string}>} files
 * @param {number} baseIndex the file the unit is built from
 * @returns {string}
 */
function mergeTranslationUnit(files, baseIndex) {
  files = files || [];
  const base = files[baseIndex] || files[0];
  if (!base) return '';
  const code = base.userCode || '';
  if (files.length <= 1) return code;

  const included = new Set(); // track filenames already inlined

  /** Recursively resolve #include "file" directives against the files */
  function inlineIncludes(src) {
    return src.replace(/#include\s*"([^"]+)"/g, (match, filename) => {
      // Skip if already inlined (include-guard)
      if (included.has(filename)) return '/* already included ' + filename + ' */';
      const file = files.find(f => (f.name + f.ext) === filename);
      if (file && file.userCode != null) {
        included.add(filename);
        // Recursively resolve nested local includes inside this file
        const resolved = inlineIncludes(file.userCode);
        return '/* ── ' + filename + ' ── */\n' + resolved + '\n/* ── end ' + filename + ' ── */';
      }
      return match; // not a local file — leave for the system include path
    });
  }

  // Inline includes in the main file
  let result = inlineIncludes(code);

  // The base file is already here; don't append it again.
  included.add(base.name + base.ext);

  const isSource = (f) => f.ext === '.c' || f.ext === '.cpp';
  const hasBody = (f) => f.userCode != null && f.userCode.trim() !== '';

  const append = (f, why) => {
    included.add(f.name + f.ext);
    result += '\n\n/* ── ' + f.name + f.ext + ' (' + why + ') ── */\n'
            + inlineIncludes(f.userCode)
            + '\n/* ── end ' + f.name + f.ext + ' ── */';
  };

  /* Link a companion .c to the HEADER THAT DECLARES IT, and to nothing else.

     This used to append every .c file in the attempt, related or not, which is
     how running a self-contained header ended up compiling main.c beside it:
     two definitions of main in one translation unit, and a wall of errors
     about a file you were not even looking at.

     The pairing used here is the one C itself uses -- utils.c is the
     implementation of utils.h, so it belongs in the unit exactly when utils.h
     is in the unit. (Step 4 below then adds the files no header names.)

     Repeated until nothing new arrives, since a file linked this way can
     include a header whose own .c then belongs here too. */
  const linkPass = () => {
    let added = false;
    for (const f of files) {
      if (included.has(f.name + f.ext) || !isSource(f) || !hasBody(f)) continue;
      if (!included.has(f.name + '.h') && !included.has(f.name + '.hpp')) continue;
      append(f, 'linked: implements ' + f.name + '.h');
      added = true;
    }
    return added;
  };
  while (linkPass()) { /* until stable */ }

  /* Nothing in here can start. A companion file has no main of its own, and
     running one should still run the program it belongs to rather than fail to
     link -- so the file that does define main is brought in, and its headers
     get their partners linked in turn.

     A file that DOES define its own main never reaches this, which is what
     lets a self-contained header run on its own. */
  if (!_definesMain(result)) {
    const starter = files.find(f =>
      !included.has(f.name + f.ext) && isSource(f) && hasBody(f) && _definesMain(f.userCode));
    if (starter) {
      append(starter, 'linked: defines main');
      while (linkPass()) { /* headers the starter pulled in */ }
    }
  }

  /* THE REST OF THE PROGRAM. A file with no header of its own was only ever in
     the unit when it was the base, so a workshop's cancel.c -- declared in
     listUtils.h, implemented in a file nothing includes -- was missing from
     every unit built from another tab: Run on the driver failed to link, and
     Check Code from a header tab failed every test. Once the unit has its
     main, every other source file without a main is part of it, the way
     `gcc *.c` builds it. A file that defines its own main is another program
     and stays out. */
  if (_definesMain(result)) {
    for (const f of files) {
      if (included.has(f.name + f.ext) || !isSource(f) || !hasBody(f) || _definesMain(f.userCode)) continue;
      append(f, 'linked: rest of the program');
    }
  }

  return result;
}

/* ── Talking to the compiler ───────────────────────────────────
   Measured against the real service: eight consecutive compiles of a
   hello-world took 0.77s, 1.40s, 1.40s, 1.41s, 1.79s, 1.40s, 1.44s and 2.00s.
   That is what a healthy request costs. Every so often one simply never
   answers, and the old code waited out its whole 25 s guard before falling
   back to the interpreter — so the SAME program that normally runs in a second
   and a half occasionally took twenty-five, with nothing on screen to say why.
   A guard set to eighteen times the normal response time is not a guard; it is
   the thing you actually experience.

   Two changes. A request that has gone quiet for STALL_MS is not abandoned —
   it is RACED: a second one goes out and whichever answers first wins. A stall
   therefore costs about STALL_MS plus a normal response rather than the full
   ceiling, while a program that genuinely takes a long time to run still has
   the first attempt running with the full ceiling, which abandoning it would
   have thrown away.

   And when nothing answers at all, that is remembered for a minute. Otherwise
   every following Run pays the ceiling again to rediscover the same thing —
   worst on Check Code, which compiles once per test case. */
const GODBOLT_STALL_MS = 5000;      // hedge a request that has gone quiet
const GODBOLT_DEADLINE_MS = 25000;  // absolute ceiling for one attempt
const GODBOLT_OFFLINE_MS = 60000;   // how long "unreachable" is believed

/** When set, the compiler is presumed down until this timestamp. */
let _godboltDownUntil = 0;

/** True while the compiler is being skipped without asking. @returns {boolean} */
function godboltIsDown() {
  return Date.now() < _godboltDownUntil;
}

/** Forget a previous failure, so the next run tries the network again. */
function godboltClearDown() {
  _godboltDownUntil = 0;
}

/** One attempt. Rejects with TIMEOUT on its own deadline or on Stop. */
function _godboltAttempt(body, externalSignal, deadline) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), deadline);
  // The Stop button owns a controller of its own; forward it so Stop cancels
  // every attempt in flight, not just whichever one happens to be first.
  const relay = () => ac.abort();
  if (externalSignal) {
    if (externalSignal.aborted) ac.abort();
    else externalSignal.addEventListener('abort', relay, { once: true });
  }

  return fetch('https://godbolt.org/api/compiler/cg132/compile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    signal: ac.signal,
    body: body
  }).then(async (response) => {
    if (!response.ok) throw new Error('HTTP_' + response.status);
    const r = await response.json();
    const joinText = (arr) => (arr || []).map(o => o.text || '').join('\n');
    return {
      didExecute: r.didExecute !== false,
      exitCode: r.code != null ? r.code : (r.didExecute === false ? -1 : 0),
      stdout: joinText(r.stdout),
      stderr: joinText(r.stderr),
      buildStderr: joinText(r.buildResult ? r.buildResult.stderr : null),
      execTime: r.execTime
    };
  }).catch((e) => {
    throw (e && e.name === 'AbortError') ? new Error('TIMEOUT') : e;
  }).finally(() => {
    clearTimeout(timer);
    if (externalSignal) externalSignal.removeEventListener('abort', relay);
    ac.abort();     // release the loser of a race
  });
}

/** Raw Godbolt compile+run on an already-merged translation unit (no preprocessing).
 *  Hedges a stalled request, and gives up for a minute once nothing answers. */
async function _godboltCompileRun(processedCode, stdin, externalAborter, userArgs) {
  // Already known to be unreachable: fail instantly rather than making the user
  // sit through the same twenty-five seconds on every run.
  if (godboltIsDown()) throw new Error('OFFLINE');

  const body = JSON.stringify({
    source: processedCode,
    options: {
      userArguments: userArgs || (typeof termCompilerArgs === 'function' ? termCompilerArgs() : '-Wall -lm'),
      executeParameters: { args: [], stdin: stdin || '' },
      compilerOptions: { executorRequest: true },
      filters: { execute: true }
    },
    lang: 'c'
  });
  const signal = externalAborter ? externalAborter.signal : null;
  // Pressing Stop rejects every attempt, and that must not be read as the
  // service being down — it is the user, and the next Run should try again.
  const stopped = () => !!(signal && signal.aborted);

  const first = _godboltAttempt(body, signal, GODBOLT_DEADLINE_MS);
  // Settle-marker form: a rejection here is recorded, not thrown, so the stall
  // window can be raced against it without an unhandled rejection.
  const marked = first.then(v => ({ value: v }), e => ({ error: e }));

  const early = await Promise.race([
    marked,
    new Promise(r => setTimeout(() => r(null), GODBOLT_STALL_MS))
  ]);
  if (early) {
    // It answered inside the window, one way or the other.
    if (!early.error) { godboltClearDown(); return early.value; }
    if (early.error.message === 'TIMEOUT' && !stopped()) _godboltDownUntil = Date.now() + GODBOLT_OFFLINE_MS;
    throw early.error;
  }

  /* It has gone quiet. Send a second one and take whichever answers first,
     leaving the original running in case it is slow rather than lost.

     The hedge gets what is LEFT of the ceiling, not a fresh one of its own —
     measured: with a full one it ended at 5 s + 25 s and a total outage cost
     30 s, which is worse than doing nothing. Both attempts now expire at the
     same moment, so an outage still costs exactly the ceiling. */
  const second = _godboltAttempt(body, signal, GODBOLT_DEADLINE_MS - GODBOLT_STALL_MS);
  try {
    // Promise.any takes the first SUCCESS, so one attempt failing does not
    // discard the other while it is still going to work.
    const res = await Promise.any([first, second]);
    godboltClearDown();
    return res;
  } catch (agg) {
    const errs = (agg && agg.errors) || [];
    // Nothing answered at all. An HTTP error means the service is there and
    // said no, which is no reason to stop asking.
    if (errs.some(e => e && e.message === 'TIMEOUT') && !stopped()) {
      _godboltDownUntil = Date.now() + GODBOLT_OFFLINE_MS;
    }
    throw errs[0] || new Error('TIMEOUT');
  }
}

async function executeWithGodbolt(code, stdin) {
  return _godboltCompileRun(preprocessMultiFile(code), stdin);
}

// ============================================================
// TEST-CASE GRADING (Submit runs authored stdin→stdout tests)
// ============================================================

/** Normalize program output for comparison: CRLF→LF, strip trailing ws per line and overall. */
function _normalizeOutput(s) {
  return String(s == null ? '' : s).replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').replace(/\s+$/, '');
}

/** Merge the user's files into one translation unit for grading (savePracticeFileCode already ran). */
/* Built from the file that defines main, not from whichever tab is open: it is
   also the key a check is remembered under, and building it from the open tab
   made a check on one file read as "not checked" from the next. */
function _buildSubmissionSource() {
  if (!state.userFiles || !state.userFiles.length) return state.userCode || '';
  if (state.userFiles.length === 1) {
    // One file: what is on screen, as Run Code has always used it.
    const only = state.userFiles[0];
    return only.userCode != null ? only.userCode : (state.userCode || '');
  }
  savePracticeFileCode();
  // Another language has no C translation unit: the files themselves are the submission.
  if (practiceLang() !== 'c') return state.userFiles.map(f => f.userCode || '').join('\n');
  return mergeTranslationUnit(state.userFiles, entryFileIndex(state.userFiles));
}


/**
 * Run the submission against each authored test case.
 * Prefers Godbolt (real GCC); if it's unreachable, falls back to the in-browser
 * compiler (xcc) for the remaining tests.
 * @param {Array} tests  [{ name, stdin, expected, hidden }]
 * @returns {Promise<Array<{name,hidden,passed,stdin,expected,actual,error}>>}
 */
/* In-flight compile-and-run requests, so two callers arriving at the same
   work at the same moment share one request instead of racing to make two.
   Settled results do NOT live here -- they go to the terminal's LRU, which is
   the same cache Run Code has always used.

   THE TWO FEATURES SEND THE SAME REQUESTS. Measured: Check Code on a program
   with no tests and Run Code on the same program produce byte-identical
   bodies -- same source, same `-Wall -lm -std=gnu17`, same empty stdin -- and
   each was paying for it separately because each kept its own cache. Sharing
   one means pressing Check and then Run costs one compile between them rather
   than two, in either order, and every test whose input the terminal has
   already run is free.

   termCacheKey is already keyed on exactly the three things that decide the
   answer, and termCacheGet/Set carry an LRU, so there is nothing to add. */
const _rtcInflight = new Map();

function _rtcArgs() {
  return (typeof termCompilerArgs === 'function') ? termCompilerArgs() : '-Wall -lm';
}
function _rtcKey(source, stdin) {
  return (typeof termCacheKey === 'function')
    ? termCacheKey(source, stdin, _rtcArgs())
    : null;
}

/**
 * "Does it build and run at all", through the same cache as the tests.
 *
 * A program with no test cases is graded by reference match, so Check Code
 * compiles it once just to know it works -- and did that again on every press.
 * It is the same source and the same empty input as a test would use, so it is
 * the same cache entry.
 */
async function runCompileProbe(source) {
  const got = await _rtcRun(source, '', { offline: false });
  return got.res;
}

/**
 * One engine call, answered from the cache when the same source has already
 * been run on the same input.
 *
 * The entry stored is the in-flight promise, not the settled value, so two
 * workers arriving at the same input at the same moment share one request
 * rather than racing to make two.
 */
async function _rtcRun(merged, stdin, engine) {
  const key = _rtcKey(merged, stdin);
  if (key && typeof termCacheGet === 'function') {
    const hit = termCacheGet(key);
    if (hit) return { res: hit, error: '' };
  }
  const flightKey = key || stdin;
  let entry = _rtcInflight.get(flightKey);
  if (!entry) {
    entry = (async () => {
      let r = null, err = '', viaGcc = false;
      try {
        if (!engine.offline) {
          try {
            r = await _godboltCompileRun(merged, stdin);
            viaGcc = true;
          } catch (e) {
            engine.offline = true; // Godbolt down — switch for this and the rest
          }
        }
        /* Offline: the in-browser compiler, which grades the same way gcc
           does on correct programs. Online, the verdict stays with real GCC. */
        if (engine.offline && !engine.noXcc && typeof xccCompileRun === 'function') {
          try {
            r = await xccCompileRun(merged, stdin);
          } catch (e) {
            if (typeof xccUnavailable === 'function' && xccUnavailable(e)) engine.noXcc = e;
            else throw e;
          }
        }
        if (engine.offline && !r) {
          throw new Error(termNoCompilerText(engine.noXcc instanceof Error ? engine.noXcc : null));
        }
      } catch (e) {
        r = null;
        err = (e && e.message) ? e.message : String(e);
      }
      /* Only GCC answers are shared. The terminal's cache is read back by Run
         Code, which compiles with gcc, and the in-browser interpreter is not
         the same compiler -- a result from one should not be handed out as if
         it came from the other. A run that produced nothing was a network
         problem rather than an answer, and is not stored either. */
      if (r && viaGcc && key && typeof termCacheSet === 'function') termCacheSet(key, r);
      return { res: r, error: err };
    })();
    _rtcInflight.set(flightKey, entry);
  }
  try {
    return await entry;
  } finally {
    _rtcInflight.delete(flightKey);
  }
}

async function runTestCases(tests, sourceOverride, opts) {
  const merged = sourceOverride != null ? sourceOverride : _buildSubmissionSource();
  const fresh = !!(opts && opts.fresh);
  // The row's own play button is a request to run it again, so it must not be
  // answered from a cache -- that is the one place "again" is the whole point.
  if (fresh && typeof _termCache !== 'undefined') {
    tests.forEach(t => {
      const k = _rtcKey(merged, t.stdin || '');
      if (k) _termCache.delete(k);
    });
  }

  const engine = { offline: false };
  const results = new Array(tests.length);
  let done = 0;

  /* One failed build settles every test. The source is the same for all of
     them, so once it does not compile the remaining inputs cannot tell us
     anything new -- and each was costing its own round trip to be told the
     same thing. Measured before: a program with a syntax error and six tests
     sent six compile requests. */
  let buildFailure = null;

  async function runOne(i) {
    const t = tests[i];
    const stdin = t.stdin || '';
    let res = null, error = '';

    if (buildFailure) {
      res = buildFailure;
    } else {
      const got = await _rtcRun(merged, stdin, engine);
      res = got.res;
      error = got.error;
      if (res && res.didExecute === false) buildFailure = res;
    }

    let passed = false, actual = '';
    if (res && res.didExecute) {
      actual = res.stdout || '';
      if (typeof res.exitCode === 'number' && res.exitCode < 0) {
        const sig = Math.abs(res.exitCode);
        error = sig === 11 ? 'Segmentation fault' : sig === 8 ? 'Arithmetic error' : 'Runtime error (signal ' + sig + ')';
      }
      passed = _normalizeOutput(actual) === _normalizeOutput(t.expected || '');
    } else if (res && !res.didExecute) {
      error = 'Compilation error';
      actual = res.buildStderr || res.stderr || '';
    } else if (!error) {
      error = 'Could not run this test';
    }

    results[i] = {
      name: t.name || ('Case ' + (i + 1)), hidden: !!t.hidden,
      passed, stdin, expected: t.expected || '', actual, error
    };
    done++;
    _setSubmitProgress(done, tests.length);
  }

  // Run up to 3 tests at a time — each is an independent compile+run, so
  // parallelism cuts multi-test grading time roughly 3x without hammering Godbolt.
  const CONCURRENCY = 3;
  let next = 0;
  async function worker() {
    while (next < tests.length) {
      const i = next++;
      await runOne(i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, tests.length) }, worker));
  return results;
}

/** Update the submit button's "Running tests…" label with live progress. */
function _setSubmitProgress(done, total) {
  const btn = _practiceSubmitBtn();
  if (!btn || btn._origHTML == null) return; // not in running state
  const label = btn.querySelector('.submit-progress-label');
  if (label) label.textContent = `Running tests… ${done}/${total}`;
}

/** Toggle the Submit button into a "running tests" spinner state. */
function _setSubmitRunning(running) {
  const btn = _practiceSubmitBtn();
  if (!btn) return;
  if (running) {
    if (btn._origHTML == null) btn._origHTML = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i data-lucide="loader" class="run-code-spinner" style="width:16px;height:16px;"></i> <span class="submit-progress-label">Running tests…</span>';
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: btn });
  } else {
    if (btn._origHTML != null) { btn.innerHTML = btn._origHTML; btn._origHTML = null; }
    btn.disabled = false;
  }
}

/* executeCode and _displayGodboltResult removed — interactive terminal (_termRunStep) handles all display */

// ── Pause/Resume Timer ──
function togglePauseTimer() {
  if (!state.sessionData) return;

  if (state.sessionData.paused) {
    const pauseDuration = Date.now() - state.sessionData.pausedAt;
    state.sessionData.startTime += pauseDuration;
    state.sessionData.paused = false;
    state.sessionData.pausedAt = null;
    _practicePaintPaused(false);
    _practiceStartTimerTicker();
  } else {
    state.sessionData.paused = true;
    state.sessionData.pausedAt = Date.now();
    if (window.activeTimerInterval) clearInterval(window.activeTimerInterval);
    _practicePaintPaused(true);
  }
}

/** The paused look: dimmed editor, play icon, PAUSED in the clock. */
function _practicePaintPaused(on) {
  const icon = document.getElementById('pause-timer-icon');
  const editorArea = document.querySelector('.practice-editor-area');
  const timerEl = document.getElementById('practice-timer');
  if (editorArea) editorArea.classList.toggle('editor-paused', on);
  if (icon) icon.setAttribute('data-lucide', on ? 'play' : 'pause');
  if (timerEl) {
    timerEl.classList.toggle('timer-paused', on);
    // 'PAUSED' leaves a bare text node behind; clearing it lets the ms field rebuild.
    if (on) timerEl.innerText = 'PAUSED'; else timerEl.textContent = '';
  }
  const pauseBtn = document.getElementById('pause-timer-btn');
  if (typeof lucide !== 'undefined') lucide.createIcons(pauseBtn ? { root: pauseBtn } : undefined);
}

// ── Per-File Reset ──
function resetSingleFile(fi) {
  if (!state.userFiles || fi >= state.userFiles.length) return;
  /* The same path as the right-click "Reset to starter code". This one used to
     reset the file and then reload it through loadPracticeFile's own save,
     which wrote the editor's text straight back over the reset -- so the tab's
     reset button did nothing at all on the file you had open. */
  practiceRestoreFile(fi);
}

// ── Hint System ──

/**
 * Render the hints block. Shared by the single-program page and the practice-set
 * page — sets used to have no hints UI at all, so putting a program with hints
 * into a set silently threw them away.
 * @param {string} hostId container id
 * @param {string[]} hints
 * @param {number} used how many are already revealed
 * @param {string} revealFn name of the global click handler
 */
function renderHintsBlock(hostId, hints, used, revealFn) {
  const host = document.getElementById(hostId);
  if (!host) return;
  hints = hints || [];
  if (!hints.length) { host.innerHTML = ''; return; }
  used = Math.max(0, Math.min(used || 0, hints.length));
  const done = used >= hints.length;

  host.innerHTML = `
    <div style="margin-top:0.5rem;">
      <h2 style="font-size:0.875rem; font-weight:700; color:#e6edf3; margin-bottom:0.5rem;">Hints</h2>
      <div id="hints-revealed-list">${
        hints.slice(0, used).map((h, i) =>
          `<div class="hint-item"><span class="hint-number">${i + 1}</span> ${escapeHTML(h)}</div>`).join('')
      }</div>
      <button id="hint-reveal-btn" class="btn btn-secondary btn-sm" onclick="${revealFn}()"
              style="width:100%; margin-top:0.5rem;${done ? 'opacity:0.5;' : ''}" ${done ? 'disabled' : ''}>
        <i data-lucide="lightbulb" style="width:14px;height:14px;"></i>
        ${done ? 'All hints revealed' : `Show Hint (−5%) · <span id="hint-count">${used}</span>/${hints.length} used`}
      </button>
    </div>`;
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: host });
}

/** Wipe the revealed-hint list, counter and score penalty so a retry starts clean. */
function _resetHintsForNewAttempt() {
  if (state.sessionData) state.sessionData.hintsUsed = 0;
  renderHintsBlock('practice-hints-container',
    (state.activeVariant && state.activeVariant.hints) || [], 0, 'revealNextHint');
}

function revealNextHint() {
  if (typeof examClosedBookBlocks === 'function' && examClosedBookBlocks('Hints')) return;
  if (!state.activeVariant || !state.activeVariant.hints) return;
  const hints = state.activeVariant.hints;
  const used = state.sessionData.hintsUsed || 0;
  if (used >= hints.length) return;
  state.sessionData.hintsUsed = used + 1;
  renderHintsBlock('practice-hints-container', hints, state.sessionData.hintsUsed, 'revealNextHint');
}

// ── Difficulty Badge ──
function getDifficulty(challenge) {
  if (challenge.difficulty) return challenge.difficulty;
  const logs = state.history.filter(h => h.challengeId === challenge.id);
  if (logs.length < 2) return null;
  const avg = logs.reduce((s, l) => s + l.score, 0) / logs.length;
  if (avg > 80) return 'easy';
  if (avg >= 50) return 'medium';
  return 'hard';
}

function getDifficultyBadgeHTML(challenge) {
  const diff = getDifficulty(challenge);
  if (!diff) return '';
  const colors = { easy: '#10b981', medium: '#f59e0b', hard: '#ef4444' };
  const labels = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  return `<span class="difficulty-badge" style="--diff-color:${colors[diff]};">${labels[diff]}</span>`;
}


/* ── Editing the description mid-attempt ──────────────────────
   A description that turns out to be wrong, or missing the one constraint that
   matters, used to mean abandoning the attempt, going to the admin form, fixing
   it and starting again. The same editor the admin form uses opens over the
   attempt instead. It writes to the program itself, so the correction is there
   next time too — that is the point of fixing it rather than noting it. */

let _pdQuill = null;
let _pdTarget = null;

/**
 * Where a description is read from and written to.
 *
 * The modal was wired straight to state.activeVariant, which the set screen
 * deliberately nulls so the shared run/boss helpers see raw editor content.
 * That made this editor single-program-only for no reason other than where it
 * happened to look. A target is three functions, and the set supplies its own.
 */
function _pdDefaultTarget() {
  const variant = state.activeVariant;
  if (!variant) return null;
  return {
    read: () => variant.description || (state.activeChallenge && state.activeChallenge.description) || '',
    write: (html) => { variant.description = html; },
    paintInto: 'practice-desc'
  };
}

window.practiceEditDescription = function (target) {
  _pdTarget = target || _pdDefaultTarget();
  if (!_pdTarget) return;

  let ov = document.getElementById('practice-desc-modal');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'practice-desc-modal';
    ov.className = 'modal-overlay';
    document.body.appendChild(ov);
  }
  ov.classList.remove('hidden');
  // af-rich-block carries the editor's chrome and its toolbar tooltips, so the
  // control looks and behaves the same here as in the admin form.
  ov.innerHTML = `
    <div class="modal-content pd-modal af-rich-block" onclick="event.stopPropagation()">
      <div class="pd-head">
        <h2><i data-lucide="pencil"></i> Edit description</h2>
        <button class="btn btn-ghost pd-close" onclick="practiceCloseDescription()" aria-label="Close">
          <i data-lucide="x"></i>
        </button>
      </div>
      ${typeof descToolbarHTML === 'function' ? descToolbarHTML('practice-desc-editor') : ''}
      <div class="af-rich" id="practice-desc-editor"></div>
      <p class="pd-note">
        <i data-lucide="info"></i>
        Saved to the program, so the correction is there on your next attempt too.
      </p>
      <div class="pd-actions">
        <button class="btn btn-secondary" onclick="practiceCloseDescription()">Cancel</button>
        <button class="btn btn-primary" onclick="practiceSaveDescription()">
          <i data-lucide="check"></i> Save description
        </button>
      </div>
    </div>`;

  ov.onclick = () => practiceCloseDescription();

  if (window.Quill) {
    const bar = ov.querySelector('.sample-toolbar');
    const q = new Quill('#practice-desc-editor', {
      theme: 'snow',
      placeholder: 'What should this program do?',
      modules: { toolbar: bar || (typeof AF_DESC_TOOLBAR !== 'undefined' ? AF_DESC_TOOLBAR : true) }
    });
    if (typeof formatToolbarPolish === 'function') formatToolbarPolish(bar);
    _pdQuill = q;
    const current = _pdTarget.read() || '';
    const html0 = typeof afDescToHTML === 'function' ? afDescToHTML(current) : current;
    // Saved pictures are picture-store references (js/media-store.js), shown as blob: URLs.
    q.clipboard.dangerouslyPasteHTML(typeof mediaHtml === 'function' ? mediaHtml(html0) : html0, 'silent');
    if (typeof afLabelToolbar === 'function') afLabelToolbar(q.getModule('toolbar').container);
    q.focus();
  }

  if (typeof lucide !== 'undefined') lucide.createIcons({ el: ov });
};

window.practiceSaveDescription = function () {
  const target = _pdTarget;
  if (!target) { practiceCloseDescription(); return; }
  let html = target.read();
  if (_pdQuill) {
    // Same rule as the admin form: an empty Quill document is "<p><br></p>",
    // which would read as a description that exists and says nothing.
    html = _pdQuill.getText().trim() || _pdQuill.root.querySelector('img') ? _pdQuill.root.innerHTML : '';
    if (typeof mediaHtmlOut === 'function') html = mediaHtmlOut(html);
    target.write(html);
  }
  if (typeof saveData === 'function') saveData();

  const el = document.getElementById(target.paintInto || 'practice-desc');
  if (el) {
    el.innerHTML = (typeof formatRichText === 'function'
      ? formatRichText(html)
      : escapeHTML(html)) || 'No description provided.';
  }
  practiceCloseDescription();
  if (typeof toast === 'function') toast('Description updated.', { type: 'success' });
};

window.practiceCloseDescription = function () {
  const ov = document.getElementById('practice-desc-modal');
  _pdQuill = null;
  _pdTarget = null;
  if (ov) { ov.classList.add('hidden'); ov.innerHTML = ''; ov.onclick = null; }
};

/* Escape closes this before anything else on the practice screen acts on it —
   otherwise it would fall through to zen mode or the terminal. */
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const ov = document.getElementById('practice-desc-modal');
  if (!ov || ov.classList.contains('hidden')) return;
  e.stopPropagation();
  practiceCloseDescription();
}, true);

/* ============================================================
   SAMPLES — editable from inside the attempt
   ------------------------------------------------------------
   The description has been editable here since the point of a correction is
   that you make it while you are looking at the mistake. Samples are worth the
   same: a sample with a typo in its expected output teaches the typo, and
   until now the only way to fix one was to leave the attempt for Admin.

   Same target shape as the description editor, for the same reason — the set
   screen holds problems, not variants, and writes back through its own path.
   ============================================================ */

let _psmpTarget = null;   // { read(), repaint() } — whose samples are being edited
let _psmpIndex = -1;      // which one; -1 while adding

function _psmpDefaultTarget() {
  const variant = state.activeVariant;
  if (!variant) return null;
  return {
    read: () => (variant.samples || (variant.samples = [])),
    repaint: () => practiceRenderSamples()
  };
}

/** Paint the sample list in the single-program attempt. */
function practiceRenderSamples() {
  const host = document.getElementById('practice-samples-container');
  if (!host) return;
  const samples = (state.activeVariant && state.activeVariant.samples) || [];

  host.innerHTML = samples.map((s, si) => {
    // If the sample carries an Input: block, offer to run with it rather than
    // making the student retype it into the terminal every time.
    const stdin = _sampleStdin(s);
    return `
      <div style="margin-bottom:0.5rem;">
        <div class="sample-head">
          <h3 class="sample-title">${escapeHTML(s.title)}</h3>
          ${stdin ? `<button class="sample-run-btn" onclick="practiceRunSample(${si})" title="Run your code with this sample's input">
            <i data-lucide="play" style="width:11px;height:11px;"></i> Run this
          </button>` : ''}
          <button class="sample-edit-btn${stdin ? '' : ' is-first'}" onclick="practiceEditSample(${si})"
                  title="Edit this sample" aria-label="Edit this sample">
            <i data-lucide="pencil" style="width:11px;height:11px;"></i>
          </button>
        </div>
        <div class="sample-content">${formatSampleText(s)}</div>
      </div>`;
  }).join('');

  if (typeof lucide !== 'undefined') lucide.createIcons({ el: host });
}

/** Open the editor on one sample. `target` lets another screen supply its own list. */
window.practiceEditSample = function (si, target) {
  _psmpTarget = target || _psmpDefaultTarget();
  if (!_psmpTarget) return;
  const list = _psmpTarget.read() || [];
  const s = list[si];
  if (!s) return;
  _psmpIndex = si;
  _psmpOpen(s.title || '', s);
};

function _psmpOpen(title, body) {
  let ov = document.getElementById('practice-sample-modal');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'practice-sample-modal';
    ov.className = 'modal-overlay';
    document.body.appendChild(ov);
  }
  ov.classList.remove('hidden');
  ov.innerHTML = `
    <div class="modal-content pd-modal psmp-modal" onclick="event.stopPropagation()">
      <div class="pd-head">
        <h2><i data-lucide="pencil"></i> Edit sample</h2>
        <button class="btn btn-ghost pd-close" onclick="practiceCloseSample()" aria-label="Close">
          <i data-lucide="x"></i>
        </button>
      </div>
      <label class="form-label psmp-label" for="psmp-title">Title</label>
      <input id="psmp-title" class="form-input" maxlength="40" value="${escapeHTML(title)}" placeholder="e.g. Sample 1">
      <label class="form-label psmp-label" for="psmp-body">Body</label>
      <div class="stb-wrap">
      ${typeof sampleFieldHTML === 'function' ? sampleFieldHTML('psmp-body', body) : ''}
      </div>
      <p class="pd-note">
        <i data-lucide="info"></i>
        <span>Put the stdin under a line reading <code>Input:</code> and the expected text under
        <code>Output:</code>. That is what gives a sample its <strong>Run this</strong> button —
        with no Input: block there is nothing to feed the program.</span>
      </p>
      <div class="pd-actions">
        <button class="btn btn-ghost psmp-delete" onclick="practiceDeleteSample()">
          <i data-lucide="trash-2"></i> Delete
        </button>
        <button class="btn btn-secondary" onclick="practiceCloseSample()">Cancel</button>
        <button class="btn btn-primary" onclick="practiceSaveSample()">
          <i data-lucide="check"></i> Save sample
        </button>
      </div>
    </div>`;
  ov.onclick = () => practiceCloseSample();
  if (typeof sampleEditorAttach === 'function') sampleEditorAttach('psmp-body');
  if (typeof lucide !== 'undefined') lucide.createIcons({ el: ov });
  const t = document.getElementById('psmp-title');
  if (t) { t.focus(); t.select(); }
}

window.practiceSaveSample = function () {
  const target = _psmpTarget;
  if (!target) { practiceCloseSample(); return; }
  const title = (document.getElementById('psmp-title') || {}).value || '';
  const body = typeof sampleEditorValue === 'function'
    ? sampleEditorValue('psmp-body')
    : { content: '', fmt: [] };
  const content = body.content;
  const list = target.read() || [];

  /* A sample with neither a name nor a body is not a sample. Emptying one
     is not how you remove it either -- Delete is right there. */
  if (!title.trim() && !content.trim()) { practiceCloseSample(); return; }

  // Adding belongs to Admin; this dialog corrects what is already there. If
  // the entry went away underneath it, there is nothing to write back to.
  if (_psmpIndex < 0 || !list[_psmpIndex]) { practiceCloseSample(); return; }
  list[_psmpIndex] = { title: title.trim() || ('Sample ' + (_psmpIndex + 1)),
                       content: content, fmt: body.fmt };

  if (typeof target.write === 'function') target.write(list);
  if (typeof saveData === 'function') saveData();
  if (typeof target.repaint === 'function') target.repaint();
  practiceCloseSample();
  if (typeof toast === 'function') toast('Sample saved.', { type: 'success' });
};

window.practiceDeleteSample = function () {
  const target = _psmpTarget;
  if (!target || _psmpIndex < 0) { practiceCloseSample(); return; }
  const list = target.read() || [];
  const gone = list[_psmpIndex];
  list.splice(_psmpIndex, 1);
  if (typeof target.write === 'function') target.write(list);
  if (typeof saveData === 'function') saveData();
  if (typeof target.repaint === 'function') target.repaint();
  practiceCloseSample();
  if (typeof toast === 'function') {
    toast('Deleted ' + (gone && gone.title ? '"' + gone.title + '"' : 'the sample') + '.', { type: 'info' });
  }
};

window.practiceCloseSample = function () {
  const ov = document.getElementById('practice-sample-modal');
  _psmpTarget = null;
  _psmpIndex = -1;
  if (ov) { ov.classList.add('hidden'); ov.innerHTML = ''; ov.onclick = null; }
};

/* Escape closes this first, like the description editor — otherwise it falls
   through to zen mode or the terminal. */
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const ov = document.getElementById('practice-sample-modal');
  if (!ov || ov.classList.contains('hidden')) return;
  e.stopPropagation();
  practiceCloseSample();
}, true);


/**
 * The run's verdict, said once.
 *
 * An interactive program is compiled and run repeatedly: once to reach the
 * first prompt, then again after each thing you type, each pass replaying the
 * whole program from the top with more stdin. Every one of those passes ends,
 * so the cue fired on every one of them — a potion after each keystroke of
 * input, which is both wrong and maddening.
 *
 * A run has one outcome, so it gets one sound. The flag lives on the session,
 * which is replaced whenever Run or Restart is pressed, so a genuinely new
 * run does announce itself again.
 */
function _termCue(session, which) {
  if (!session) return;
  if (which === 'potion') {
    if (session.cuedOk) return;
    session.cuedOk = true;
    if (typeof psfxLevelUp === 'function') psfxLevelUp();
    return;
  }
  /* Tracked separately from the potion rather than sharing one flag. A program
     that builds cleanly and then segfaults has done two distinct things, and
     collapsing them would let a crash pass in silence behind the sound that
     said the build was fine. */
  if (session.cuedBad) return;
  session.cuedBad = true;
  if (typeof psfxPunch === 'function') psfxPunch();
}

// The description editor reads and writes picture-store references (js/media-store.js).
(window.MEDIA_READERS = window.MEDIA_READERS || {}).practice = true;
