/* Route: browse */
function browseTemplate() {
  return `
    <div class="messenger-layout">
      <main class="messenger-pane-1">
        <div class="pane-1-header">
          <div style="display: flex; align-items: center; gap: 0.5rem; width: 100%; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex: 1; min-width: 0;">
              <button onclick="spaNavigate('coding')" class="btn-back-dark" title="Back to the Coding Library" style="margin-right: 0.5rem; padding: 0.25rem 0.5rem; font-size: 0.75rem; flex-shrink: 0;">
                <i data-lucide="chevron-left" style="width:14px;height:14px;"></i> Back
              </button>
              <h2 class="section-header-animated" style="margin: 0; display: flex; align-items: center;">
                <span class="section-header-icon-wrap browse-icon-wrap">
                  <i data-lucide="swords"></i>
                  <span class="section-header-icon-ring"></span>
                </span>
                <span class="section-header-text">
                  <span class="section-header-title">Hackathon</span>
                  <span class="section-header-subtitle" id="browse-header-stats">0 programs</span>
                </span>
              </h2>
            </div>
            <!-- ONE button for the row of tools. Six side by side squeezed the
                 title and its count into a wrapped column beside them; behind one
                 they drop down under it as a block, the way a folder opens in the
                 tree below. Hover opens it where there is a pointer to hover
                 with; on a phone or tablet it is a tap (browseHeadMenuToggle).
                 js-hold-pop gives it the shared close-on-tap-outside. Every
                 button keeps its id, so the code that repaints the eye, the
                 hidden view and the starter switch finds them as before. -->
            <div class="browse-head-menu js-hold-pop" id="browse-head-menu"
                 onmouseleave="browseHeadMenuLeave()" onfocusout="browseHeadMenuFocusOut(event)"
                 onkeydown="browseHeadMenuKey(event)">
              <button class="tutorial-trigger-btn browse-head-trigger" id="browse-head-trigger"
                      onclick="browseHeadMenuToggle(event)" aria-expanded="false"
                      aria-controls="browse-head-drop" title="Library tools" aria-label="Library tools">
                <i data-lucide="ellipsis-vertical"></i>
              </button>
              <div class="browse-head-drop" id="browse-head-drop" role="group" aria-label="Library tools">
                <div class="browse-head-drop-inner">
                  <div class="browse-head-drop-list" onclick="browseHeadMenuPicked(event)">
                    <button class="tutorial-trigger-btn" id="browse-toggle-items-btn" onclick="toggleBrowseTreeItems()" data-label="Show / hide programs"
                            title="Toggle file visibility" aria-label="Toggle file visibility">
                      <i data-lucide="${localStorage.getItem('browseHideItems') === 'true' ? 'eye-off' : 'eye'}" id="browse-toggle-items-icon"></i>
                    </button>
                    <!-- Hidden programs: the same folders, viewed separately. Not the
                         eye above it, which hides every program row to show folders
                         only. See browseToggleHiddenView. -->
                    <button class="tutorial-trigger-btn browse-hidden-btn" id="browse-hidden-btn" onclick="browseToggleHiddenView()" data-label="Hidden programs"
                            aria-pressed="false" title="Show hidden programs" aria-label="Show hidden programs">
                      <i data-lucide="archive"></i>
                    </button>
                    <!-- Lock the tree's order: no row can be dragged to a new
                         place, in this tree or any other (tree-dnd.js). -->
                    ${(() => {
                      const locked = typeof treeOrderLocked === 'function' && treeOrderLocked();
                      const label = locked ? 'Unlock tree order' : 'Lock tree order';
                      return `<button class="tutorial-trigger-btn${locked ? ' is-on' : ''}" data-tree-lock-btn onclick="treeToggleOrderLock()"
                            data-label="${label}" aria-pressed="${locked}" title="${label}" aria-label="${label}">
                      <i data-lucide="${locked ? 'lock' : 'lock-open'}"></i>
                    </button>`;
                    })()}
                    ${typeof codingStarterButtonTemplate === 'function' ? codingStarterButtonTemplate() : ''}
                    <!-- Every walkthrough, browsable outside an attempt. -->
                    <button class="tutorial-trigger-btn" onclick="demoOpenLibrary()" data-label="Walkthroughs"
                            title="Walkthroughs — see an idea demonstrated" aria-label="Walkthroughs">
                      <i data-lucide="presentation"></i>
                    </button>
                    <!-- Reading and repairing, as opposed to writing. -->
                    <button class="tutorial-trigger-btn" onclick="spaNavigate('drills')" data-label="Drills"
                            title="Drills — predict the output, or find the bug" aria-label="Drills">
                      <i data-lucide="brain-circuit"></i>
                    </button>
                    <!-- A blank editor and a terminal, saved in tabs. -->
                    <button class="tutorial-trigger-btn" onclick="fgOpen()" data-label="Freeground"
                            title="Freeground — write and run anything, saved in tabs" aria-label="Freeground">
                      <i data-lucide="terminal"></i>
                    </button>
                    <button class="tutorial-trigger-btn" onclick="GuidedTutorial.start()" data-label="Page tour"
                            title="Show Page Tour" aria-label="Show Page Tour">
                      <i data-lucide="graduation-cap"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="search-container search-animated" style="width: 100%;">
            <i data-lucide="search"></i>
            <input type="text" id="browse-search" oninput="debouncedBrowseSearch()" placeholder="Search programs..." class="search-input">
            <span class="search-shortcut-hint">/</span>
          </div>
          <div class="browse-mini-stats" id="browse-mini-stats"></div>
          <div id="browse-starter-banner">${typeof codingStarterBannerTemplate === 'function' ? codingStarterBannerTemplate() : ''}</div>
          <div id="browse-hidden-banner"></div>
        </div>
        <div class="pane-1-content tree-container" id="browse-category-list"></div>
      </main>
      <div class="resizer-divider" onmousedown="initResizerDrag(event, this)"></div>
      <section class="messenger-pane-2">
        <div id="browse-challenges-container" style="padding: 2rem; min-height: 100%;">
          <div class="empty-state" style="height: 100%; display: flex; align-items: center; justify-content: center; flex-direction: column;">
            <div class="empty-state-icon-animated">
              <i data-lucide="folder-open" style="width: 48px; height: 48px; opacity: 0.5;"></i>
              <div class="empty-state-pulse-ring"></div>
            </div>
            <h2>Select a folder</h2>
            <p style="font-size: 0.875rem; color: var(--text-tertiary); margin-top: 0.5rem;">Choose a folder from the left pane to view its programs.</p>
          </div>
        </div>
      </section>
    </div>

    <div id="tree-context-menu" class="tree-context-menu hidden">
      <button class="tree-context-item" id="ctx-new-folder" onclick="ctxNewFolder()"><i data-lucide="folder-plus"></i> New Subfolder</button>
      <button class="tree-context-item" id="ctx-rename" onclick="ctxRenameFolder()"><i data-lucide="pencil"></i> Rename</button>
      <button class="tree-context-item" id="ctx-move" onclick="ctxMoveFolder()"><i data-lucide="move"></i> Move to...</button>
      <button class="tree-context-item" id="ctx-icon" onclick="ctxChangeIcon()"><i data-lucide="image"></i> Change Icon</button>
      <button class="tree-context-item" id="ctx-tier" onclick="ctxOpenTierPicker()"><i data-lucide="bar-chart-2"></i> Set Tier</button>
      <button class="tree-context-item" id="ctx-lock" onclick="ctxOpenLockPicker()"><i data-lucide="lock"></i> Set Prerequisites</button>
      <div class="tree-context-divider"></div>
      <button class="tree-context-item danger" id="ctx-delete" onclick="ctxDeleteFolder()"><i data-lucide="trash-2"></i> Delete Folder</button>
    </div>

    <div id="share-toast" style="position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);background:var(--color-primary);color:#fff;padding:0.75rem 1.5rem;border-radius:var(--radius-md);font-weight:600;font-size:0.875rem;z-index:9999;opacity:0;transition:opacity 0.3s ease;pointer-events:none;box-shadow:0 4px 12px rgba(0,0,0,0.3);"></div>
  `;
}

function browseInit() {
  /* THE TREE OPENS CLOSED WHEN YOU COME BACK TO IT. Expansion is saved state,
     so leaving the library and returning used to show it exactly as deep as you
     left it, which is rarely where you want to start.

     Coming back FROM AN ATTEMPT is the exception: that is the same piece of
     work continuing, and collapsing the folder you just practised out of would
     lose your place. Re-entering browse from browse is the other exception --
     opening a program from the tree routes to #/browse?id=..., which lands
     here again, and collapsing there would shut the tree under the click.

     cm_prevRoute is the route being left. This used to read cm_currentRawHash,
     which the router assigns at the END of handleRoute -- but startViewTransition
     defers rendering past that assignment, so by the time this ran it always
     already said "browse" and the collapse never once happened.
     null means a fresh page load, which is also a first arrival: collapse.

     Runs before the target selection below, so whatever you are opening still
     expands its own path afterwards. */
  const cameFrom = String(window.cm_prevRoute || '').split('?')[0];
  /* Did somebody ASK for a program, or is one merely still remembered?
     browseActiveProgram is a remembered selection that outlives the visit that
     made it, so collapsing the folders and then honouring it re-opened the path
     to a program chosen on some earlier visit -- the collapse ran every time and
     never once reached the screen. The flag is set only by browseOpenProgram, so
     it means "open this now" rather than "this is where I was". */
  const focusOnce = getSessionParam('browseFocusOnce') === true;
  clearSessionParam('browseFocusOnce');
  if (['practice', 'practice-set', 'solution', 'browse', 'freeground'].indexOf(cameFrom) === -1) {
    if (typeof collapseAllFolders === 'function') collapseAllFolders('challenge');
    if (!focusOnce) {
      // Arrived with nothing asked for: open at the folder view, closed.
      setSessionParam('browseActiveProgram', null);
      setSessionParam('browseActiveSet', null);
      browseActiveProgramId = null;
      browseActiveSetId = null;
      browseActiveNodeId = null;
    }
  }
  /* Put the library's label in step with its contents before anything reads
     it. renderBrowse returns early when its container is not mounted, so the
     refresh at the end of it is not somewhere this can be relied on. */
  if (typeof _csReconcileMode === 'function') _csReconcileMode();
  // The template above was built from the label as it was; repaint it from the
  // label as it now is.
  if (typeof csRefreshBanner === 'function') csRefreshBanner();
  if (typeof _csSyncBtn === 'function') _csSyncBtn();
  // Sync any detail target set by another page (home carousel, search, or
  // returning from a practice/practice-set attempt). A practice set takes
  // priority, then a single program; otherwise show the folder view.
  const targetSet = getSessionParam('browseActiveSet') || null;
  const targetProgram = getSessionParam('browseActiveProgram') || null;
  if (targetSet && (state.codingSets || []).some(s => s.id === targetSet)) {
    browseSelectSet(targetSet);
  } else if (targetProgram && state.challenges.some(c => c.id === targetProgram)) {
    browseActiveSetId = null;
    browseSelectProgram(targetProgram);
  } else {
    browseActiveProgramId = null;
    browseActiveSetId = null;
    renderBrowse();
  }
  /* The folder tree goes back where it was, once, on arriving. This used to
     happen inside renderBrowseContent, which also runs on every click in here,
     so every folder click threw the tree back to this saved spot. It also never
     ran when you came back to an open program or set, which return before it. */
  setTimeout(() => {
    const pane1 = document.querySelector('.messenger-pane-1 .pane-1-content');
    if (pane1) pane1.scrollTop = getSessionParam('studySidebarScroll') || 0;
  }, 50);
  updateBrowseHeaderStats();
  checkSharedChallenge();
  GuidedTutorial.init('browse');
}

function browseDestroy() { }

function updateBrowseHeaderStats() {
  if (typeof _browseSyncHiddenBtn === 'function') _browseSyncHiddenBtn();
  const totalPrograms = state.challenges.length;
  const completedPrograms = countCompletedPrograms();
  const folders = state.nodes.filter(n => n.scope === 'challenge' && n.type === 'folder').length;

  const headerSub = document.getElementById('browse-header-stats');
  if (headerSub) {
    /* The count follows the view: a hidden program is still yours and still in
       its folder, but it is not one of the programs on screen. Done, Due and
       the progress bar below deliberately still count everything -- they are
       about your progress, not about what is listed. */
    const hiddenN = typeof browseIsHidden === 'function' ? state.challenges.filter(browseIsHidden).length : 0;
    const inHidden = typeof browseHiddenView === 'function' && browseHiddenView();
    const shownN = inHidden ? hiddenN : totalPrograms - hiddenN;
    headerSub.textContent = `${shownN} ${inHidden ? 'hidden program' : 'program'}${shownN !== 1 ? 's' : ''} across ${folders} folder${folders !== 1 ? 's' : ''}`
      + (!inHidden && hiddenN ? ` · ${hiddenN} hidden` : '');
  }

  const miniStats = document.getElementById('browse-mini-stats');
  if (miniStats) {
    const pct = totalPrograms > 0 ? Math.round((completedPrograms / totalPrograms) * 100) : 0;
    // review.js has always scheduled challenges too — this library just never
    // showed it, so "what should I redo today?" had no answer here.
    const due = typeof libDueCount === 'function' ? libDueCount('challenge', state.challenges) : 0;

    // Surgical update (by data-stat) to avoid re-triggering the chip pop-in.
    const totalVal = miniStats.querySelector('[data-stat="total"] .mini-stat-value');
    const doneVal = miniStats.querySelector('[data-stat="done"] .mini-stat-value');
    const dueVal = miniStats.querySelector('[data-stat="due"] .mini-stat-value');
    const pctVal = miniStats.querySelector('[data-stat="progress"] .mini-bar-pct');
    const barFill = miniStats.querySelector('[data-stat="progress"] .mini-bar-fill');

    if (totalVal && doneVal && dueVal && pctVal && barFill) {
      totalVal.textContent = totalPrograms;
      doneVal.textContent = completedPrograms;
      dueVal.textContent = due;
      dueVal.parentElement.classList.toggle('due', due > 0);
      pctVal.textContent = `${pct}%`;
      barFill.style.width = `${pct}%`;
    } else {
      miniStats.innerHTML = `
        <div class="mini-stat-chip" data-stat="total" title="Total programs">
          <i data-lucide="file-code" style="width:12px;height:12px;"></i>
          <span class="mini-stat-value">${totalPrograms}</span>
          <span class="mini-stat-label">Total</span>
        </div>
        <div class="mini-stat-chip completed" data-stat="done" title="Completed programs">
          <i data-lucide="check-circle" style="width:12px;height:12px;"></i>
          <span class="mini-stat-value">${completedPrograms}</span>
          <span class="mini-stat-label">Done</span>
        </div>
        <div class="mini-stat-chip${due > 0 ? ' due' : ''}" data-stat="due" title="Programs spaced repetition says are due today" onclick="libToggleFlag('browse','due')" style="cursor:pointer;">
          <i data-lucide="brain" style="width:12px;height:12px;"></i>
          <span class="mini-stat-value">${due}</span>
          <span class="mini-stat-label">Due</span>
        </div>
        <div class="mini-stat-chip mini-progress-chip" data-stat="progress" title="${completedPrograms} of ${totalPrograms} complete">
          <i data-lucide="trending-up" style="width:12px;height:12px;"></i>
          <span class="mini-bar-pct mini-stat-value">${pct}%</span>
          <div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%;"></div></div>
        </div>
      `;
      if (typeof lucide !== 'undefined') lucide.createIcons({ root: miniStats });
    }
  }
}
