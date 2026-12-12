/* ============================================================
   VIZ-INIT.JS — Initialization and Document Event Binding
   ============================================================ */

// Module-level handles so we can remove listeners on destroy (otherwise each
// /visualization mount stacks another set of listeners and dblclick / mouseup
// fire N times after N navigations).
const _vizListeners = {
  pointermove: null,
  pointerup: null,
  click: null,
  keydown: null,
  keydownCapture: null,
  blur: null
};
let _vizResizeObserver = null;

/** The map on arriving: where you left it when an attempt started here comes back (`back`, brain-libref.js), else the whole map. */
function _vizArriveFrame(back) {
  if (viz.activeModule !== 'library') return;
  if (!back) { vizCenterCanvas(true); return; }
  viz.pan = { x: back.pan.x, y: back.pan.y };
  viz.zoom = vizClampZoom(back.zoom);
  vizApplyTransform();
  vizUpdateZoomDisplay();
}

/**
 * A key pressed here belongs to something else, not the canvas: a text field,
 * or anything inside the note window or a dialog. Delete with the note
 * window's align button focused used to delete the note behind the window,
 * and F, L, P, V and Ctrl+Z acted on the canvas from inside it.
 */
function vizKeyNotForCanvas(t) {
  if (!t || !t.tagName) return false;
  const tag = t.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable) return true;
  return !!(t.closest && t.closest('#viz-comment-editor-overlay, #dialog-modal, [role="dialog"], [aria-modal="true"]'));
}

function initVisualization() {
  // Ensure any previous bindings are cleaned up before re-binding. Not a
  // leaving, so nothing is saved: the route saved when it was left, and
  // writing the canvas again here (13 ms, compressed, every visit) would
  // also put this tab's copy over one a cloud load had just stored.
  destroyVisualization({ arriving: true });

  // Always open on the library map rather than Brain, so the pane, the
  // toolbar label and the strip agree on every route mount. Which libraries
  // are selected is restored from storage by vizLoad below.
  // Brain's canvas state is preserved in `brain.*`; this loses none of it.
  viz.activeModule = 'library';
  viz.selectedNodeIds = new Set();
  viz.focusNodeId = null;
  viz.marquee = null;
  viz.selectMode = false;
  if (typeof brain !== 'undefined') { brain.selectedNodeIds = new Set(); brain.marquee = null; }
  if (typeof _vizResetRenderCache === 'function') _vizResetRenderCache();

  // Suppress cloud uploads while we hydrate state from local cache + populate
  // the canvas. None of these operations are user-initiated changes that should
  // bump the dirty flag or trigger a cloud save.
  const _withSuppress = (fn) => (typeof withCloudSaveSuppressed === 'function') ? withCloudSaveSuppressed(fn) : fn();

  // Back to Brain if that is where you were: a refresh used to land on Programs
  // every time. Brain is the default: with nothing saved, or once for everyone
  // when it became the default (ssp.vizBrainDefault), Visualize opens on
  // Brain; after that it opens wherever you last were. Decided up here so a
  // Brain opening can skip drawing the library map (see below).
  let surface = 'brain';
  try {
    if (!localStorage.getItem('ssp.vizBrainDefault')) localStorage.setItem('ssp.vizBrainDefault', '1');
    else surface = localStorage.getItem('ssp.vizSurface') || 'brain';
  } catch (_) { /* private mode */ }

  _withSuppress(() => {
    /* Re-read the library only when storage holds something this tab did not
       write or read itself (another tab, a cloud load). Reading it back
       unchanged cost 24 ms of decompressing on every visit -- and with a save
       still waiting out its debounce, it put the older copy on disk over the
       newer one in memory, losing the change. */
    const raw = typeof storeIsCurrent === 'function' ? localStorage.getItem(getAppStorageKey()) : null;
    if (raw === null || !storeIsCurrent(getAppStorageKey(), raw)) loadData();
    vizLoad();
    vizAutoPopulate();
    // Opening on Brain, the library map was drawn here only to be replaced by
    // Brain at the end of this function: with the 159-program pack that was
    // ~160 of the 214 ms the route change sat frozen under its transition
    // (canvas, content pane, minimap, and the forced style pass in
    // vizRestoreUiState over all of it). _vizEnterLibrary draws both panes
    // whenever the library is opened, so nothing is lost by waiting.
    if (surface !== 'brain') {
      vizRenderContentPane();
      vizRenderCanvas();
    }
  });

  // A canvas filled for the first time gets one arrangement pass before you
  // ever see it (see vizAutoPopulate), so the first impression is a map rather
  // than a 13,000px column.
  // Library-only, and both run after a delay: by then a restored Brain may be
  // on screen (see the end of this function), and these would recentre, or
  // even lay out, Brain's notes instead. A skipped layout waits for the first
  // time the library is opened.
  if (viz._needsLayout) {
    viz._needsLayout = false;
    setTimeout(() => {
      if (viz.activeModule === 'library') vizAutoLayout('silent'); else viz._needsLayout = true;
    }, 30);
  } else {
    const back = typeof vizReturnViewTake === 'function' ? vizReturnViewTake() : null;
    setTimeout(() => _vizArriveFrame(back), 50);
  }

  // Sync stateful toolbar buttons with the loaded viz state
  const fogBtn = document.getElementById('viz-fog-toggle-btn');
  if (fogBtn) {
    fogBtn.classList.add('viz-state-fog');
    fogBtn.classList.toggle('is-active', !!viz.fogEnabled);
    fogBtn.setAttribute('aria-pressed', String(!!viz.fogEnabled));
  }
  const flowBtn = document.getElementById('viz-flow-toggle-btn');
  if (flowBtn) {
    flowBtn.classList.add('viz-state-flow');
    flowBtn.classList.toggle('is-active', !!viz.flowyDragEnabled);
    flowBtn.setAttribute('aria-pressed', String(!!viz.flowyDragEnabled));
  }
  // Colour mode and its paint colour are saved now, so this is no longer the
  // dead code it was when vizSave never wrote either of them.
  const colorBtn = document.getElementById('viz-color-toggle-btn');
  if (colorBtn) {
    colorBtn.classList.add('viz-state-color');
    colorBtn.classList.toggle('is-active', !!viz.colorModeEnabled);
  }
  const cContainer = document.getElementById('viz-canvas-container');
  if (cContainer) cContainer.classList.toggle('color-paint-mode', !!viz.colorModeEnabled);
  if (viz.colorModeEnabled && typeof vizSetPaintColor === 'function') vizSetPaintColor(viz.colorPaintColor);
  const linkBtn = document.getElementById('viz-link-toggle-btn');
  if (linkBtn) linkBtn.classList.toggle('is-active', !!viz.linkModeEnabled);
  if (typeof vizSyncSnapBtn === 'function') vizSyncSnapBtn();
  const globeBtn = document.getElementById('viz-globe-toggle-btn');
  if (globeBtn) {
    globeBtn.classList.add('viz-state-globe');
    globeBtn.classList.toggle('is-active', !!viz.globeModeEnabled);
    globeBtn.setAttribute('aria-pressed', String(!!viz.globeModeEnabled));
  }
  const container2 = document.getElementById('viz-canvas-container');
  if (container2) container2.classList.toggle('globe-mode', !!viz.globeModeEnabled);
  if (typeof vizSyncDepthBtn === 'function') vizSyncDepthBtn();
  // The first mount never goes through _vizEnterLibrary, so the toolbar kept
  // the template's bare "Canvas" until a library tab was clicked.
  if (typeof vizPaintCanvasLabel === 'function') vizPaintCanvasLabel();
  if (typeof vizApplyMinimapVisibility === 'function') vizApplyMinimapVisibility();
  if (typeof vizSyncMoreMenu === 'function') vizSyncMoreMenu();
  if (typeof vizSyncTintBtn === 'function') vizSyncTintBtn();
  if (typeof vizSyncFocusBtn === 'function') vizSyncFocusBtn();
  if (typeof vizRenderViewsMenu === 'function') vizRenderViewsMenu();
  // Restore link arrow type label
  if (viz.defaultLinkArrowType && viz.defaultLinkArrowType !== 'arrow') {
    if (typeof vizSetLinkArrowType === 'function') vizSetLinkArrowType(viz.defaultLinkArrowType, true);
  }

  const container = document.getElementById('viz-canvas-container');
  if (container) {
    container.addEventListener('pointerdown', vizCanvasMouseDown);
    container.addEventListener('contextmenu', vizCanvasCtx);
    container.addEventListener('wheel', vizCanvasWheel, { passive: false });
    container.addEventListener('dblclick', vizCanvasDblClick);
    container.addEventListener('dragover', vizCanvasDragOver);
    container.addEventListener('drop', vizCanvasDrop);

    /* Nothing told the canvas the pane had changed size, so dragging the
       divider or rotating a tablet left the fit and the minimap's viewport
       rectangle computed against the old geometry. */
    if (typeof ResizeObserver === 'function') {
      let t = null;
      _vizResizeObserver = new ResizeObserver(() => {
        clearTimeout(t);
        t = setTimeout(() => {
          if (viz.activeModule === 'brain') { if (typeof brainUpdateMinimap === 'function') brainUpdateMinimap(); }
          else vizUpdateMinimap();
        }, 120);
      });
      _vizResizeObserver.observe(container);
    }
  }

  // Minimap: click to jump, drag the rectangle to scrub.
  const minimapEl = document.getElementById('viz-minimap');
  if (minimapEl) {
    minimapEl.addEventListener('click', vizMinimapClick);
    minimapEl.addEventListener('pointerdown', vizMinimapDragStart);
  }

  _vizListeners.pointermove = vizCanvasMouseMove;
  _vizListeners.pointerup = vizCanvasMouseUp;
  document.addEventListener('pointermove', _vizListeners.pointermove);
  document.addEventListener('pointerup', _vizListeners.pointerup);
  document.addEventListener('pointercancel', _vizListeners.pointerup);

  _vizListeners.click = (e) => {
    const inMenu = e.target.closest('.viz-context-menu') || e.target.closest('.viz-link-menu') ||
      e.target.closest('#brain-canvas-ctx') || e.target.closest('#brain-node-ctx') ||
      e.target.closest('#brain-link-ctx') || e.target.closest('#brain-version-ctx');
    if (!inMenu) vizHideAllMenus();
    // A click outside every toolbar dropdown closes them all. This kept its
    // own list of popup ids, and each new dropdown that was not added to it
    // (Brain's arrange menu, then Sheet) stayed open over the canvas. The one
    // list, VIZ_POPUPS, now does it; paint mode's palette still stays while
    // the mode is on (see vizClosePopups).
    if (!e.target.closest('.viz-toolbar-dropdown')) vizClosePopups();
    if (viz.activeModule === 'brain') {
      if (brain.linkingFrom && !e.target.closest('.viz-node') && !inMenu) brainCancelLinking();
    } else {
      if (viz.linkingFrom && !e.target.closest('.viz-node') && !e.target.closest('.viz-context-menu')) vizCancelLinking();
    }
  };
  document.addEventListener('click', _vizListeners.click);

  /* Ctrl+Z needs the CAPTURE phase. undo.js registers its own global handler
     at load time, so a bubble-phase listener here runs AFTER it — both fired,
     and one press undid two things. Taking it in capture lets vizUndo decide
     whether the app-wide undo is the right one to run (it is, for a delete). */
  _vizListeners.keydownCapture = (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const key = (e.key || '').toLowerCase();
    // Brain has redo too: Ctrl+Y, or Ctrl+Shift+Z.
    const isRedo = (key === 'y' && !e.shiftKey) || (key === 'z' && e.shiftKey);
    if (!(key === 'z' && !e.shiftKey) && !isRedo) return;
    if (vizKeyNotForCanvas(e.target)) return;
    if (isRedo && viz.activeModule !== 'brain') return;
    e.preventDefault();
    e.stopPropagation();
    if (viz.activeModule === 'brain') { if (isRedo) brainRedo(); else brainUndo(); } else vizUndo();
  };
  document.addEventListener('keydown', _vizListeners.keydownCapture, true);

  _vizListeners.keydown = (e) => {
    if (vizKeyNotForCanvas(e.target)) return;
    const isBrain = viz.activeModule === 'brain';

    // Select all on the canvas.
    if ((e.ctrlKey || e.metaKey) && (e.key === 'a' || e.key === 'A')) {
      e.preventDefault();
      if (isBrain) brainSelectAll(); else vizSelectAll();
      return;
    }
    // Canvas only — the same chord as zen mode on the coding attempt.
    if ((e.ctrlKey || e.metaKey) && e.key === '\\') {
      e.preventDefault();
      vizToggleZen();
      return;
    }
    // Brain: Ctrl+C copies the selected note (unless text is highlighted, which
    // copies as usual), Ctrl+V pastes a copy of it -- or with nothing copied,
    // of the selected note -- under the pointer, Ctrl+D duplicates beside it.
    if (isBrain && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) {
      const k = (e.key || '').toLowerCase();
      if (k === 'c' && brain.selectedNodeId && !String(window.getSelection ? window.getSelection() : '').trim()) {
        if (brainCopyNode(brain.selectedNodeId)) e.preventDefault();
        return;
      }
      if (k === 'v') { if (brainPasteNode()) e.preventDefault(); return; }
      if (k === 'd' && brain.selectedNodeId) { e.preventDefault(); brainPasteNode(brain.selectedNodeId); return; }
    }
    // Brain: Alt+Left goes up out of a directory note (brain-dir.js). Only
    // inside one; on the top level it stays the browser's Back.
    if (isBrain && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.key === 'ArrowLeft'
      && brain.dirPath && brain.dirPath.length && typeof brainDirUp === 'function') {
      e.preventDefault();
      brainDirUp();
      return;
    }
    // Ctrl+Z is handled in the capture listener above; everything else with a
    // modifier belongs to the browser or the OS.
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    // V: the select tool, on either canvas.
    if (e.key === 'v' || e.key === 'V') { vizToggleSelectMode(); return; }
    if (isBrain) {
      if (e.key === 'Escape') {
        const wasLinking = !!brain.linkingFrom;
        brainCancelLinking(); brainHideAllMenus();
        // A selection clears first; the next Esc turns the select tool off.
        if (!wasLinking && (brain.selectedNodeIds.size || (viz.selectMode && brain.selectedNodeId))) { brainClearSelection(); return; }
        if (!wasLinking && viz.selectMode) { vizToggleSelectMode(false); return; }
        if (!wasLinking && vizIsZen()) vizToggleZen(false);
      }
      if (e.key === 'Delete') brainDeleteSelection();
      if (e.key === 'f' || e.key === 'F') { brainZoomReset(); }
      if (e.key === 'l' || e.key === 'L') { brainToggleLinkMode(); }
      if (e.key === '+' || e.key === '=') { brainZoomIn(); }
      if (e.key === '-') { brainZoomOut(); }
      if (e.key === 'p' || e.key === 'P') { vizToggleForceLayout(); }
      if (e.key === '/') { e.preventDefault(); document.getElementById('viz-search-input')?.focus(); }
      return;
    }
    if (e.key === 'Escape') {
      if (viz.focusNodeId) { vizClearFocus(); return; }
      if (viz.selectedNodeIds.size) { vizClearSelection(); return; }
      if (viz.selectMode) { vizToggleSelectMode(false); return; }
      const wasLinking = !!viz.linkingFrom;
      vizCancelLinking(); vizHideAllMenus(); vizHideNodePopup();
      if (!wasLinking && vizIsZen()) vizToggleZen(false);
    }
    /* Delete only. Backspace used to do this too, and it deletes the LIBRARY
       record, not just the node on the canvas — a key people press reflexively
       when no text field is focused was wired to destroying a program. */
    if (e.key === 'Delete') { vizDeleteSelection(); }
    if (e.key === 'f' || e.key === 'F') { vizZoomReset(); }
    if (e.key === 'l' || e.key === 'L') { vizToggleLinkMode(); }
    if (e.key === '+' || e.key === '=') { vizZoomIn(); }
    if (e.key === '-') { vizZoomOut(); }
    if (e.key === 'p' || e.key === 'P') { vizToggleForceLayout(); }
    if (e.key === 'g' || e.key === 'G') { vizToggleFocusHere(); }
    if (e.key === '/') { e.preventDefault(); document.getElementById('viz-search-input')?.focus(); }
  };
  document.addEventListener('keydown', _vizListeners.keydown);

  /* Releasing the button outside the window, or alt-tabbing mid-drag, meant no
     pointerup ever arrived: the canvas stayed in panning mode, kept the
     grabbing cursor, and then panned on plain pointer movement with no button
     held. */
  _vizListeners.blur = () => {
    if (typeof brain !== 'undefined') { brain.isPanning = false; brainNodeDragEnd(); }
    viz.isPanning = false;
    viz.marquee = null;
    if (typeof _vizPaintMarquee === 'function') _vizPaintMarquee();
    vizNodeDragEnd();
    const c = document.getElementById('viz-canvas-container');
    if (c) c.classList.remove('panning');
  };
  window.addEventListener('blur', _vizListeners.blur);

  setTimeout(() => vizUpdateMinimap(), 200);

  // Restore collapsible/swap UI state
  if (typeof vizRestoreUiState === 'function') vizRestoreUiState();

  // Brain (decided at the top): it starts on the libraries so the toolbar
  // label and the strip are set up together, then switches the ordinary way.
  if (surface === 'brain' && typeof vizSetSurface === 'function') vizSetSurface('brain');
  // The strip was drawn before the saved libraries were loaded.
  if (typeof _vizPaintStripView === 'function') _vizPaintStripView();
}

/** Remove all document-level listeners added by initVisualization so they
 *  don't stack across SPA navigations. */
function destroyVisualization(opts) {
  const arriving = !!(opts && opts.arriving);
  // The Build Mode menu lives on <body>.
  if (typeof vizCloseBuildMenu === 'function') vizCloseBuildMenu();
  // Canvas only hides the app sidebar; no other page should inherit that.
  // (The preference stays, so coming back restores it.)
  document.body.classList.remove('viz-zen', 'viz-zen-nosidebar');
  // An open note editor lives on <body>; leaving Visualize is not Save &
  // Close, so its unsaved text is dropped along with it.
  const noteEditor = document.getElementById('viz-comment-editor-overlay');
  if (noteEditor) {
    if (typeof noteEditor._discard === 'function') noteEditor._discard();
    if (typeof dictDetach === 'function') dictDetach(noteEditor.querySelector('textarea'));   // and its mic
    noteEditor.remove();
  }
  if (typeof brain !== 'undefined') brain._livePreview = null;
  if (typeof vizForceStop === 'function') vizForceStop(true); // halt physics loop
  if (typeof vizHoverClear === 'function') vizHoverClear();
  if (typeof vizStopTween === 'function') vizStopTween();
  if (typeof vizCancelScheduledPaint === 'function') vizCancelScheduledPaint();

  if (_vizListeners.pointermove) {
    document.removeEventListener('pointermove', _vizListeners.pointermove);
    document.removeEventListener('pointerup', _vizListeners.pointerup);
    document.removeEventListener('pointercancel', _vizListeners.pointerup);
  }
  if (_vizListeners.click) document.removeEventListener('click', _vizListeners.click);
  if (_vizListeners.keydown) document.removeEventListener('keydown', _vizListeners.keydown);
  if (_vizListeners.keydownCapture) document.removeEventListener('keydown', _vizListeners.keydownCapture, true);
  if (_vizListeners.blur) window.removeEventListener('blur', _vizListeners.blur);
  _vizListeners.pointermove = _vizListeners.pointerup = _vizListeners.click = null;
  _vizListeners.keydown = _vizListeners.keydownCapture = _vizListeners.blur = null;

  if (_vizResizeObserver) { _vizResizeObserver.disconnect(); _vizResizeObserver = null; }

  /* Brain's "Saved" ticker is a 5-second setInterval and its notes each hold a
     ResizeObserver. Both helpers to stop them already existed; nothing called
     them, so the timer kept polling a chip that had been removed from the DOM
     for the rest of the session. */
  if (typeof brainStopSavedTicker === 'function') brainStopSavedTicker();
  if (typeof brainClearObservers === 'function') brainClearObservers();

  if (typeof viz !== 'undefined') {
    viz._undoStack = [];
    // Any pending debounced write must land before the route goes away.
    if (typeof vizSaveNow === 'function' && (!arriving || (typeof _vizSaveTimer !== 'undefined' && _vizSaveTimer))) vizSaveNow();
  }
  if (typeof brain !== 'undefined') { brain._undoStack = []; brain._redoStack = []; }
  if (typeof _vizResetRenderCache === 'function') _vizResetRenderCache();
  ['viz-undo-btn', 'viz-redo-btn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) { btn.disabled = true; btn.style.opacity = '0.5'; }
  });
}
