/* ============================================================
   VIZ-UI.JS — Context Menus, Popups, Panels & UI Interactions
   ============================================================ */

/* --- Pane Swap --- */
function vizSwapPanes() {
  const workspace = document.querySelector('.viz-workspace');
  if (!workspace) return;

  viz.panesSwapped = !viz.panesSwapped;

  // Brief swapping class triggers the fade-scale-out transition
  workspace.classList.add('swapping');
  setTimeout(() => {
    workspace.classList.toggle('panes-swapped', viz.panesSwapped);
    workspace.classList.remove('swapping');
    _vizSyncFoldButtons();   // the pane changed sides, so its arrow flips
  }, 180);
  vizSave();
}

/* ── Fold arrows, as on the coding attempt ─────────────────────
   The divider's arrow folds the first pane away and brings it back; the seam
   under the topbar folds the topbar. Both remember their state. */
function vizTogglePane() {
  const ws = document.querySelector('.viz-workspace');
  if (!ws) return;
  // The pane's contents hold their open width for the whole slide and its edge
  // clips them. Left to follow the animated width, they re-laid out every
  // frame — the stat chips rewrapping, the row badges' container queries
  // flipping — and each rewrap was a visible snap while the pane opened.
  const pane = ws.querySelector('.viz-content-pane');
  if (pane) {
    // Commit a style change with transitions off, so it lands without playing.
    const instantly = (fn) => {
      document.body.classList.add('viz-no-anim');
      fn();
      void pane.offsetWidth;
      document.body.classList.remove('viz-no-anim');
    };
    let w = pane.offsetWidth;
    // Opening: measure the open width without showing it.
    if (ws.classList.contains('hide-pane')) instantly(() => {
      ws.classList.remove('hide-pane');
      w = pane.offsetWidth;
      ws.classList.add('hide-pane');
    });
    // Hold that width in px BEFORE the slide starts. Added in the same frame as
    // the fold, the slide began from the pane's CSS 40% with its min/max limits
    // already lifted, so folding jumped (usually wider) on its first frame.
    instantly(() => {
      pane.style.setProperty('--viz-pane-w', w + 'px');
      pane.classList.add('viz-pane-sliding');
    });
    clearTimeout(pane._vizSlideTimer);
    // Let go the same way: trading the held px back for 40% must not animate.
    pane._vizSlideTimer = setTimeout(() => instantly(() => pane.classList.remove('viz-pane-sliding')), 360);
  }
  const on = ws.classList.toggle('hide-pane');
  try { localStorage.setItem('ssp.vizPaneHidden', on ? '1' : '0'); } catch (_) { /* private mode */ }
  _vizSyncFoldButtons();
  window.dispatchEvent(new Event('resize'));
}

/** Canvas only: the left rail's arrow folds the app sidebar away and back. */
function vizToggleZenSidebar() {
  if (!vizIsZen()) return;
  const hidden = document.body.classList.toggle('viz-zen-nosidebar');
  try { localStorage.setItem('ssp.vizZenSidebarHidden', hidden ? '1' : '0'); } catch (_) { /* private mode */ }
  _vizSyncFoldButtons();
  window.dispatchEvent(new Event('resize'));
}

function vizToggleTopbar() {
  const page = document.querySelector('.viz-page');
  const bar = page && page.querySelector(':scope > .viz-topbar');
  if (!bar) return;
  // max-height cannot animate from `none`; pin the bar's real height for the
  // length of the fold, both ways (practice.js _tbPrepareFold does the same).
  const folded = bar.offsetHeight < 4;
  bar.style.maxHeight = (folded ? bar.scrollHeight + 25 : bar.offsetHeight) + 'px';
  void bar.offsetHeight;
  clearTimeout(bar._vizFoldTimer);
  bar._vizFoldTimer = setTimeout(() => { bar.style.maxHeight = ''; }, 320);
  const on = page.classList.toggle('hide-top');
  try { localStorage.setItem('ssp.vizTopHidden', on ? '1' : '0'); } catch (_) { /* private mode */ }
  _vizSyncFoldButtons();
  window.dispatchEvent(new Event('resize'));
}

/** Each seam says what a click on it will do next (they are the fold
 *  controls now: there are no arrow buttons on this screen). */
function _vizSyncFoldButtons() {
  const ws = document.querySelector('.viz-workspace');
  const pane = document.getElementById('viz-pane-seam');
  if (ws && pane) {
    const hidden = ws.classList.contains('hide-pane');
    pane.classList.toggle('collapsed', hidden);
    pane.title = hidden ? 'Click to show the side pane' : 'Drag to resize · click to fold';
  }
  const page = document.querySelector('.viz-page');
  const top = document.getElementById('viz-top-seam');
  if (page && top) top.title = page.classList.contains('hide-top') ? 'Click to show the top bar' : 'Click to fold the top bar';
  const side = document.getElementById('viz-side-seam');
  if (side) {
    const hidden = document.body.classList.contains('viz-zen-nosidebar');
    side.classList.toggle('collapsed', hidden);
    side.title = hidden ? 'Click to show the sidebar' : 'Click to fold the sidebar';
  }
}

/* --- Collapsible Module Tabs --- */
function vizToggleModuleTabs() {
  viz.tabsCollapsed = !viz.tabsCollapsed;
  const tabs = document.getElementById('viz-module-tabs');
  const btn = document.getElementById('viz-tabs-toggle-btn');
  if (tabs) tabs.classList.toggle('collapsed', viz.tabsCollapsed);
  if (btn) btn.classList.toggle('collapsed', viz.tabsCollapsed);
  vizSave();
}

/* --- Collapsible Canvas Toolbar ---
   Hidden, the toolbar is gone entirely: its row folds to 0 while it slides up
   out of the pane's top edge (css .vtb-fold). The way back is a separate tab,
   #viz-toolbar-reveal, that drops in from the top edge while the pointer is in
   the canvas's top-right corner. It used to be the toolbar's own chevron,
   which faded out with the toolbar it belonged to, so nothing came back. */
const VIZ_TB_PEEK_W = 220;  // the corner that calls the tab down, px from the right
const VIZ_TB_PEEK_H = 96;   // ... and from the top
let _vizTbResizeTimer = null;

function vizToggleCanvasToolbar(force) {
  const on = typeof force === 'boolean' ? force : !viz.toolbarCollapsed;
  if (on === !!viz.toolbarCollapsed) return;
  // Its menus go with it rather than hanging over the canvas from nothing.
  if (on && typeof vizClosePopups === 'function') vizClosePopups();
  viz.toolbarCollapsed = on;
  _vizApplyCanvasToolbar();
  vizSave();
  // The canvas grows (or gives back) the toolbar's height over the fold; let
  // the minimap and anything else measuring it catch up once it lands.
  clearTimeout(_vizTbResizeTimer);
  _vizTbResizeTimer = setTimeout(() => window.dispatchEvent(new Event('resize')), 360);
}

function _vizApplyCanvasToolbar() {
  const on = !!viz.toolbarCollapsed;
  const wrap = document.getElementById('viz-canvas-toolbar-wrap');
  const toolbar = document.getElementById('viz-canvas-toolbar');
  const hideBtn = document.getElementById('viz-toolbar-collapse-btn');
  const reveal = document.getElementById('viz-toolbar-reveal');
  if (wrap) wrap.classList.toggle('toolbar-collapsed', on);
  // Folded away, nothing in it should take a Tab press or a stray click.
  if (toolbar) toolbar.inert = on;
  if (reveal) reveal.tabIndex = on ? 0 : -1;
  const pane = wrap && wrap.closest('.viz-canvas-pane');
  if (pane) {
    pane.classList.remove('tb-peek');
    _vizBindToolbarPeek(pane);
  }
  // The clicked control just vanished; don't leave focus on it.
  [hideBtn, reveal].forEach(b => { if (b && document.activeElement === b) b.blur(); });
}

/* The hover corner, measured from the pointer rather than an invisible box
   laid over the canvas, which would have eaten pans and clicks there. Bound
   on the pane itself, so it goes when the route unmounts the pane. */
function _vizBindToolbarPeek(pane) {
  if (pane._vizTbPeek) return;
  let rect = null, rectAt = 0, hideTimer = null;
  const show = () => { clearTimeout(hideTimer); pane.classList.add('tb-peek'); };
  const hide = (delay) => {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => pane.classList.remove('tb-peek'), delay);
  };
  const onMove = (e) => {
    if (!viz.toolbarCollapsed || e.pointerType === 'touch') return;
    // Mid-drag (a pan, a node, a marquee) is not a reach for the toolbar.
    if (e.buttons) { if (pane.classList.contains('tb-peek')) hide(0); return; }
    // Re-measured at most twice a second, never on every move: reading the
    // pane's box after the canvas has redrawn forces a layout per event.
    const now = performance.now();
    if (!rect || now - rectAt > 500) { rect = pane.getBoundingClientRect(); rectAt = now; }
    const inCorner = e.clientX >= rect.right - VIZ_TB_PEEK_W && e.clientY <= rect.top + VIZ_TB_PEEK_H;
    if (inCorner) show();
    else if (pane.classList.contains('tb-peek')) hide(420);
  };
  pane.addEventListener('pointermove', onMove, { capture: true, passive: true });
  pane.addEventListener('pointerenter', () => { rect = null; });
  pane.addEventListener('pointerleave', () => hide(420));
  pane._vizTbPeek = true;
}

/* ── The sheet ─────────────────────────────────────────────────
   What the canvas is drawn on: a pattern (dotted, as it always was, or clear,
   grid, graph paper, ruled, isometric, cross-hatch, paper grain) and a colour
   (the dark default, or a white, paper, yellow pad, blueprint, wood,
   chalkboard, kraft or black sheet). Two attributes on the canvas; the CSS
   draws the pattern in an ink that suits the colour, so it shows on light
   sheets and dark. Remembered for every canvas, library and Brain alike. */
const VIZ_SHEETS = [
  ['dotted', 'Dotted'], ['clear', 'Clear'], ['grid', 'Grid'], ['graph', 'Graph paper'],
  ['ruled', 'Ruled lines'], ['iso', 'Isometric'], ['hatch', 'Cross-hatch'], ['grain', 'Paper grain']
];
const VIZ_SHEET_COLORS = [
  ['', 'Default', 'var(--bg-body)'], ['white', 'White', '#ffffff'], ['paper', 'Paper', '#f3ede1'],
  ['yellow', 'Yellow pad', '#fcf5b8'], ['blueprint', 'Blueprint', '#1d4e89'], ['wood', 'Wood', '#8a5a33'],
  ['chalk', 'Chalkboard', '#2f4a3a'], ['kraft', 'Kraft', '#c8a47a'], ['black', 'Black', '#0a0a0a']
];

function _vizSheetPref(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; }
}

/** Put the saved sheet on the canvas and mark both menus. */
function vizApplySheet() {
  const sheet = _vizSheetPref('ssp.vizSheet', 'dotted');
  const color = _vizSheetPref('ssp.vizSheetColor', '');
  const c = document.getElementById('viz-canvas-container');
  if (c) {
    c.dataset.sheet = sheet;
    if (color) c.dataset.sheetColor = color; else delete c.dataset.sheetColor;
  }
  document.querySelectorAll('#viz-sheet-popup [data-sheet]').forEach(o => {
    if (o.classList.contains('viz-link-type-option')) o.classList.toggle('active', o.dataset.sheet === sheet);
  });
  document.querySelectorAll('#viz-sheet-color-list [data-sheet-color]').forEach(o => o.classList.toggle('active', o.dataset.sheetColor === color));
  const patternName = (VIZ_SHEETS.find(x => x[0] === sheet) || [, 'Dotted'])[1];
  const colorName = (VIZ_SHEET_COLORS.find(x => x[0] === color) || [, 'Default'])[1];
  const pCur = document.getElementById('viz-sheet-pattern-current');
  const cCur = document.getElementById('viz-sheet-color-current');
  if (pCur) pCur.textContent = patternName;
  if (cCur) cCur.textContent = colorName;
  const sBtn = document.getElementById('viz-sheet-btn');
  if (sBtn) {
    sBtn.title = 'Sheet: ' + patternName + ', ' + colorName;
    sBtn.classList.toggle('is-active', sheet !== 'dotted' || !!color);
  }
}

/* One Sheet dropdown; Pattern and Colour are its children and open one at a
   time inside it. It opens with both folded, and picking keeps it open, so
   both can be set in one go; a click outside closes it. */
function vizToggleSheetMenu() {
  vizTogglePopup('viz-sheet-popup', () => { _vizShowSheetSub('pattern', false); _vizShowSheetSub('color', false); });
}
function vizToggleSheetSub(which) {
  const list = document.getElementById('viz-sheet-' + which + '-list');
  const open = !!list && list.classList.contains('hidden');
  _vizShowSheetSub(which === 'pattern' ? 'color' : 'pattern', false);
  _vizShowSheetSub(which, open);
}
function _vizShowSheetSub(which, open) {
  const list = document.getElementById('viz-sheet-' + which + '-list');
  const toggle = document.getElementById('viz-sheet-' + which + '-toggle');
  if (list) list.classList.toggle('hidden', !open);
  if (toggle) toggle.setAttribute('aria-expanded', String(open));
}

function vizSetSheet(id) {
  try { localStorage.setItem('ssp.vizSheet', id); } catch (_) { /* private mode */ }
  vizApplySheet();
}

function vizSetSheetColor(id) {
  try { localStorage.setItem('ssp.vizSheetColor', id); } catch (_) { /* private mode */ }
  vizApplySheet();
}

/* ── Canvas only ───────────────────────────────────────────────
   The coding attempt's zen mode, for the canvas: the app sidebar, this page's
   topbar and the library pane all go, and the canvas takes the window. The
   canvas toolbar stays, because it holds the way back out. A body class,
   because the sidebar lives outside this route; destroyVisualization drops it. */
function vizIsZen() { return document.body.classList.contains('viz-zen'); }

function vizToggleZen(force) {
  const on = typeof force === 'boolean' ? force : !vizIsZen();
  document.body.classList.toggle('viz-zen', on);
  try { localStorage.setItem('ssp.vizZen', on ? '1' : '0'); } catch (_) { /* private mode */ }
  // The sidebar stays in canvas only unless its rail arrow folded it, and that
  // choice applies only while canvas only is on.
  let sideHidden = false;
  try { sideHidden = localStorage.getItem('ssp.vizZenSidebarHidden') === '1'; } catch (_) { /* private mode */ }
  document.body.classList.toggle('viz-zen-nosidebar', on && sideHidden);
  _vizSyncFoldButtons();
  const btn = document.getElementById('viz-zen-btn');
  if (btn) {
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.title = on ? 'Leave canvas only (Ctrl+\\ or Esc)' : 'Canvas only (Ctrl+\\)';
    const glyph = btn.querySelector('i, svg');
    if (glyph) {
      const fresh = document.createElement('i');
      fresh.setAttribute('data-lucide', on ? 'shrink' : 'expand');
      glyph.replaceWith(fresh);
      if (typeof lucide !== 'undefined') lucide.createIcons({ root: btn });
    }
  }
  // The canvas just changed size; the minimap and anything measuring it follow.
  window.dispatchEvent(new Event('resize'));
}

/* --- Restore UI state after init --- */
function vizRestoreUiState() {
  // This runs after the page is already styled, so every fold restored here
  // used to animate shut on arrival: the side pane, the topbar and the sidebar
  // replayed their collapse each time you came to Visualize. Applied with
  // transitions off, committed with one forced style pass, then switched back
  // on — the values no longer change, so nothing plays.
  document.body.classList.add('viz-no-anim');
  try { _vizRestoreUiState(); } finally {
    void document.body.offsetHeight;
    document.body.classList.remove('viz-no-anim');
  }
}

function _vizRestoreUiState() {
  if (viz.panesSwapped) {
    const workspace = document.querySelector('.viz-workspace');
    if (workspace) workspace.classList.add('panes-swapped');
  }
  if (viz.tabsCollapsed) {
    const tabs = document.getElementById('viz-module-tabs');
    const btn = document.getElementById('viz-tabs-toggle-btn');
    if (tabs) tabs.classList.add('collapsed');
    if (btn) btn.classList.add('collapsed');
  }
  _vizApplyCanvasToolbar();
  let zen = false, paneHidden = false, topHidden = false;
  try {
    zen = localStorage.getItem('ssp.vizZen') === '1';
    paneHidden = localStorage.getItem('ssp.vizPaneHidden') === '1';
    topHidden = localStorage.getItem('ssp.vizTopHidden') === '1';
  } catch (_) { /* private mode */ }
  const ws = document.querySelector('.viz-workspace');
  if (ws) ws.classList.toggle('hide-pane', paneHidden);
  const page = document.querySelector('.viz-page');
  if (page) page.classList.toggle('hide-top', topHidden);
  _vizSyncFoldButtons();
  vizApplySheet();
  if (zen) vizToggleZen(true);
}

/* ── The strip ─────────────────────────────────────────────────
   Programs / Snippets / Notebooks are a MULTI-SELECT of libraries; Brain is a
   different surface and sits apart. One function used to do both jobs and had
   to special-case "general" sixteen times over to make the union work.

   vizSwitchModule survives as a thin shim because the guided tour and the
   saved deep links still call it by name. */

function vizSwitchModule(id) {
  if (id === 'brain') { vizSetSurface('brain'); return; }
  if (VIZ_LIBRARY_SCOPES.includes(id)) { vizSetScopes([id]); return; }
  if (id === 'general') { vizSetScopes(VIZ_LIBRARY_SCOPES.slice()); return; }
}

/** Move between the library map and Brain. */
function vizSetSurface(surface) {
  if (surface !== 'brain' && surface !== 'library') return;
  if (viz.activeModule === surface) return;
  _vizLeaveSurface();
  viz.activeModule = surface;
  _vizPaintStrip();
  if (surface === 'brain') {
    initBrain();
  } else {
    _vizEnterLibrary();
  }
}

/** Turn one library on or off. The last one on cannot be turned off. */
function vizToggleScope(scope) {
  if (!VIZ_LIBRARY_SCOPES.includes(scope)) return;
  const wasBrain = viz.activeModule === 'brain';
  const on = viz.scopes.includes(scope);
  if (on && viz.scopes.length === 1 && !wasBrain) {
    // Zero libraries is an empty screen with nothing to say. Clicking the only
    // selected one reads as "just this one", so leave it.
    if (typeof toast === 'function') toast('At least one library has to be selected.', { type: 'info', duration: 2000 });
    return;
  }
  _vizLeaveSurface();
  viz.scopes = on ? viz.scopes.filter(s => s !== scope)
    : VIZ_LIBRARY_SCOPES.filter(s => s === scope || viz.scopes.includes(s));
  viz.activeModule = 'library';
  _vizPaintStrip();
  _vizEnterLibrary();
}

/** Select exactly this set — what a plain click on a chip does. */
function vizSetScopes(scopes) {
  const clean = VIZ_LIBRARY_SCOPES.filter(s => scopes.includes(s));
  if (!clean.length) return;
  _vizLeaveSurface();
  viz.scopes = clean;
  viz.activeModule = 'library';
  _vizPaintStrip();
  _vizEnterLibrary();
}

/** Shift-click extends; a plain click replaces. */
function vizScopeClick(e, scope) {
  if (e && (e.shiftKey || e.ctrlKey || e.metaKey)) vizToggleScope(scope);
  else vizSetScopes([scope]);
}

/** The toolbar's Undo: Brain's own history on Brain (it used to run the library map's undo there, and stayed greyed out). */
function vizUndoButton() {
  if (viz.activeModule === 'brain') brainUndo(); else vizUndo();
}

/** The toolbar's Redo: Brain only (the library map keeps no redo). */
function vizRedoButton() {
  if (viz.activeModule === 'brain') brainRedo();
}

function _vizLeaveSurface() {
  viz._undoStack = [];
  brain._undoStack = [];
  brain._redoStack = [];
  ['viz-undo-btn', 'viz-redo-btn'].forEach(id => {
    const b = document.getElementById(id);
    if (b) { b.disabled = true; b.style.opacity = '0.5'; }
  });

  if (viz.activeModule === 'brain') {
    brainSaveCurrentVersion();
    // Out of any directory note, and its path bar off the library map.
    if (typeof brainDirLeave === 'function') brainDirLeave();
    // Fully reset brain link mode: clear state, hint, and container class
    if (brain.linkModeEnabled || brain.linkingFrom) {
      brain.linkingFrom = null;
      brain.linkModeEnabled = false;
      const hint = document.getElementById('viz-linking-hint');
      if (hint) hint.classList.add('hidden');
    }
  }
  const container = document.getElementById('viz-canvas-container');
  if (container) container.classList.remove('linking-mode', 'color-paint-mode');

  // A selection and a local-graph focus belong to the canvas you made them on.
  viz.selectedNodeId = null;
  viz.selectedNodeIds.clear();
  viz.focusNodeId = null;
  viz.marquee = null;
  if (typeof _vizResetRenderCache === 'function') _vizResetRenderCache();
  if (typeof vizUpdateSelectionChip === 'function') vizUpdateSelectionChip();

  if (viz.linkModeEnabled) vizToggleLinkMode();
  if (viz.colorModeEnabled) {
    viz.colorModeEnabled = false;
    const colorBtn = document.getElementById('viz-color-toggle-btn');
    if (colorBtn) { colorBtn.classList.remove('is-active'); colorBtn.style.color = ''; colorBtn.style.borderColor = ''; }
    const colorPopup = document.getElementById('viz-color-mode-popup');
    if (colorPopup) colorPopup.classList.add('hidden');
  }

  const linkBtn = document.getElementById('viz-link-toggle-btn');
  if (linkBtn) { linkBtn.classList.remove('is-active'); linkBtn.style.color = ''; linkBtn.style.borderColor = ''; }

  // The search box is per-pane; carrying a query across surfaces left a list
  // filtered by a word that was no longer written anywhere.
  viz.paneQuery = '';
  viz.searchQuery = '';
  viz.highlightedNodeIds = new Set();
  if (typeof brain !== 'undefined') { brain.searchQuery = ''; brain._highlightedIds = new Set(); brain._searchAt = -1; }
  const searchInput = document.getElementById('viz-search-input');
  if (searchInput) searchInput.value = '';
  const clearBtn = document.getElementById('viz-search-clear');
  if (clearBtn) clearBtn.classList.add('hidden');
  const count = document.getElementById('viz-search-count');
  if (count) { count.textContent = ''; count.classList.add('hidden'); }
}

/** The canvas toolbar's title for whichever libraries are on screen. */
function vizPaintCanvasLabel() {
  vizSetCanvasTitle('Canvas', vizSurfaceLabel(), 'git-branch');
}

/** The toolbar's heading: an icon tile, a small eyebrow, then the name. */
function vizSetCanvasTitle(eyebrow, name, icon) {
  const el = document.getElementById('viz-canvas-toolbar-label');
  if (el) {
    el.innerHTML = '<span class="vct-eyebrow">' + escapeHTML(eyebrow) + '</span><span class="vct-name">' + escapeHTML(name) + '</span>';
    el.title = eyebrow + ': ' + name;
  }
  const tile = document.getElementById('viz-canvas-toolbar-icon');
  if (tile && icon && tile.dataset.icon !== icon) {
    tile.dataset.icon = icon;
    tile.innerHTML = '<i data-lucide="' + icon + '"></i>';
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: tile });
  }
}

function _vizEnterLibrary() {
  vizPaintCanvasLabel();
  // Fill each selected library's own canvas on first sight. Selecting a second
  // library shows whatever that one has already placed; it never drags a whole
  // library on by itself — that was 80 nodes at 32% zoom.
  vizGetVisibleScopes().forEach(sc => vizAutoPopulate([sc]));
  const fresh = viz._needsLayout;
  viz._needsLayout = false;
  vizSyncDepthBtn();
  if (typeof vizSyncTintBtn === 'function') vizSyncTintBtn();
  if (typeof vizSyncFocusBtn === 'function') vizSyncFocusBtn();
  vizRenderContentPane();
  vizRenderCanvas();
  if (fresh) setTimeout(() => vizAutoLayout('silent'), 30);
  else setTimeout(() => vizCenterCanvas(true), 50);
}

/** Push viz.scopes and the surface onto the strip. */
function _vizPaintStrip() {
  const isBrain = viz.activeModule === 'brain';
  // Every switch of surface comes through here (never page load), so this is
  // where the choice is remembered for the next visit (see initVisualization).
  try { localStorage.setItem('ssp.vizSurface', isBrain ? 'brain' : 'library'); } catch (_) { /* private mode */ }
  _vizPaintStripView();
}

/** Paint the two switches and the Build Mode menu; stores nothing. */
function _vizPaintStripView() {
  const isBrain = viz.activeModule === 'brain';
  const brainBtn = document.querySelector('.viz-module-tab[data-surface="brain"]');
  if (brainBtn) {
    brainBtn.classList.toggle('active', isBrain);
    brainBtn.setAttribute('aria-pressed', String(isBrain));
  }
  const buildBtn = document.getElementById('viz-build-btn');
  if (buildBtn) {
    buildBtn.classList.toggle('active', !isBrain);
    buildBtn.setAttribute('aria-pressed', String(!isBrain));
  }
  // The button names the libraries Build Mode shows: one by name, else a count.
  const sub = document.getElementById('viz-build-sub');
  if (sub) {
    const n = viz.scopes.length;
    sub.textContent = n === 1 ? vizModuleMeta(viz.scopes[0]).label
      : n === VIZ_LIBRARY_SCOPES.length ? 'All' : n + ' libraries';
  }
  document.querySelectorAll('#viz-build-menu [data-scope]').forEach(t => {
    const on = !isBrain && viz.scopes.includes(t.dataset.scope);
    t.classList.toggle('active', on);
    t.setAttribute('aria-checked', String(on));
  });
}

/* ── The Build Mode dropdown ──────────────────────────────────────
   Built on <body> when opened and removed when closed: the strip clips what
   overflows it (it folds away by width), so a menu inside it would be cut
   off. Placed under the button; closes on a click outside, Escape, a resize,
   leaving Visualize, or after a plain click picks a library. */
function vizToggleBuildMenu(e) {
  if (e) e.stopPropagation();
  if (document.getElementById('viz-build-menu')) { vizCloseBuildMenu(); return; }
  const btn = document.getElementById('viz-build-btn');
  if (!btn) return;
  const menu = document.createElement('div');
  menu.id = 'viz-build-menu';
  menu.className = 'viz-build-menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', 'Build Mode libraries');
  menu.innerHTML = '<div class="viz-build-menu-head">Build Mode</div>'
    + VIZ_LIBRARY_SCOPES.map(sc => {
      const m = VIZ_SCOPE_META[sc];
      return `<button type="button" class="viz-build-item" role="menuitemcheckbox" data-scope="${sc}" aria-checked="false">
        <i data-lucide="${m.icon}"></i><span>${m.label}</span><i data-lucide="check" class="viz-build-tick"></i></button>`;
    }).join('')
    + '<div class="viz-build-menu-hint">Shift-click to show several</div>';
  document.body.appendChild(menu);
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: menu });
  menu.querySelectorAll('.viz-build-item').forEach(item => {
    item.onclick = ev => {
      const several = ev.shiftKey || ev.ctrlKey || ev.metaKey;
      // From Brain, any pick (shift or not) opens Build Mode on that library.
      if (several && viz.activeModule !== 'brain') vizToggleScope(item.dataset.scope);
      else vizSetScopes([item.dataset.scope]);
      if (!several) vizCloseBuildMenu();
      else _vizPaintStripView();
    };
  });
  const r = btn.getBoundingClientRect();
  menu.style.left = Math.max(8, Math.min(r.left, innerWidth - menu.offsetWidth - 8)) + 'px';
  menu.style.top = (r.bottom + 6) + 'px';
  btn.setAttribute('aria-expanded', 'true');
  btn.classList.add('is-open');
  _vizPaintStripView();
  document.addEventListener('pointerdown', _vizBuildOutside, true);
  document.addEventListener('keydown', _vizBuildKey, true);
  window.addEventListener('resize', vizCloseBuildMenu);
  const first = menu.querySelector('.viz-build-item.active') || menu.querySelector('.viz-build-item');
  if (first && e && e.detail === 0) first.focus();   // opened from the keyboard
}

function vizCloseBuildMenu() {
  const menu = document.getElementById('viz-build-menu');
  if (menu) menu.remove();
  const btn = document.getElementById('viz-build-btn');
  if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.classList.remove('is-open'); }
  document.removeEventListener('pointerdown', _vizBuildOutside, true);
  document.removeEventListener('keydown', _vizBuildKey, true);
  window.removeEventListener('resize', vizCloseBuildMenu);
}

function _vizBuildOutside(e) {
  if (e.target.closest && (e.target.closest('#viz-build-menu') || e.target.closest('#viz-build-btn'))) return;
  vizCloseBuildMenu();
}

/** Escape closes; Up/Down move between the libraries. */
function _vizBuildKey(e) {
  if (e.key === 'Escape') {
    e.preventDefault();
    vizCloseBuildMenu();
    const btn = document.getElementById('viz-build-btn');
    if (btn) btn.focus();
    return;
  }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  const items = [...document.querySelectorAll('#viz-build-menu .viz-build-item')];
  if (!items.length) return;
  e.preventDefault();
  const i = items.indexOf(document.activeElement);
  const next = i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
  items[next].focus();
}

/* ── Local graph ───────────────────────────────────────────────
   181 nodes is not a map, it is a wall. Showing only what is within N links of
   one node is how Obsidian makes a large graph legible, and Brain already had
   a subtree version of the idea (_focusedParentId) that the library canvases
   could not reach.

   The first version of this menu did nothing at all unless a node happened to
   be selected first: picking "2 steps" set a hop count against no node, and
   the canvas carried on showing all 181. The range and the target are one
   feature, so the menu now ARMS the mode and the next node you click becomes
   the target — and while the mode is on, the focus simply follows whatever you
   select, rather than pinning to the node you happened to start from. */

function vizToggleFocusMenu() { vizTogglePopup('viz-focus-popup'); }

function vizSetFocusHops(n) {
  const hops = Number(n) || 0;
  viz.focusHops = hops;
  const popup = document.getElementById('viz-focus-popup');
  if (popup) popup.classList.add('hidden');

  if (!hops) {
    viz.focusNodeId = null;
    viz.focusArmed = false;
  } else if (!viz.focusNodeId) {
    // Fall back to the selection, then to the node nearest the middle of the
    // view — something has to be the centre of a local graph, and refusing to
    // pick one is what made this menu look broken.
    viz.focusNodeId = viz.selectedNodeId || _vizNodeNearestCentre();
    viz.focusArmed = !viz.focusNodeId;
    if (viz.focusArmed && typeof toast === 'function') {
      toast('Click a node to centre the local graph on it.', { type: 'info', duration: 3000 });
    }
  }
  vizSave();
  vizSyncFocusBtn();
  vizRenderCanvas();
  if (viz.focusNodeId) setTimeout(() => vizCenterCanvas(), 30);
}

/** The visible node closest to the middle of the viewport. */
function _vizNodeNearestCentre() {
  const c = document.getElementById('viz-canvas-container');
  const g = vizVisibleGraph();
  if (!c || !g.nodes.length) return null;
  const cx = (c.offsetWidth / 2 - viz.pan.x) / viz.zoom;
  const cy = (c.offsetHeight / 2 - viz.pan.y) / viz.zoom;
  let best = null, bestD = Infinity;
  g.nodes.forEach(n => {
    if (n.type === 'comment' || n.type === 'frame') return;
    const d = Math.hypot(n.x + (n.w || 180) / 2 - cx, n.y + (n.h || 50) / 2 - cy);
    if (d < bestD) { bestD = d; best = n; }
  });
  return best ? best.id : null;
}

/** G, or the node menu: focus on what is selected. */
function vizToggleFocusHere() {
  if (viz.focusNodeId || viz.focusArmed) { vizClearFocus(); return; }
  if (!viz.focusHops) viz.focusHops = 2;
  vizSetFocusHops(viz.focusHops);
}

function vizClearFocus() {
  viz.focusNodeId = null;
  viz.focusArmed = false;
  vizSave();
  vizSyncFocusBtn();
  vizRenderCanvas();
  setTimeout(() => vizCenterCanvas(), 30);
}

/** Step the range up or down from the bar, without reopening the menu. */
function vizNudgeFocus(delta) {
  const next = Math.max(1, Math.min(5, (viz.focusHops || 2) + delta));
  if (next === viz.focusHops) return;
  viz.focusHops = next;
  vizSave();
  vizSyncFocusBtn();
  vizRenderCanvas();
  setTimeout(() => vizCenterCanvas(), 30);
}

function vizSyncFocusBtn() {
  const on = !!(viz.focusNodeId && viz.focusHops > 0);
  const armed = !!viz.focusArmed && viz.focusHops > 0;
  const btn = document.getElementById('viz-focus-btn');
  if (btn) {
    btn.classList.toggle('is-active', on || armed);
    const label = on
      ? 'Showing ' + viz.focusHops + ' step' + (viz.focusHops !== 1 ? 's' : '') + ' around one node'
      : armed ? 'Click a node to centre the local graph' : 'Local graph (G)';
    btn.title = label;
    btn.setAttribute('aria-label', label);
  }
  document.querySelectorAll('#viz-focus-popup .viz-link-type-option').forEach(o => {
    o.classList.toggle('active', Number(o.dataset.hops) === (viz.focusHops || 0));
  });

  const bar = document.getElementById('viz-focus-bar');
  if (!bar) return;
  bar.classList.toggle('hidden', !(on || armed));
  if (armed) {
    bar.innerHTML = '<i data-lucide="crosshair" style="width:12px;height:12px;"></i>'
      + '<span>Click a node to focus on it</span>'
      + '<button type="button" class="viz-chip-x" onclick="vizClearFocus()" aria-label="Cancel">&times;</button>';
  } else if (on) {
    const node = viz.nodes.find(n => n.id === viz.focusNodeId);
    const shown = vizVisibleGraph().nodes.length;
    bar.innerHTML = '<i data-lucide="crosshair" style="width:12px;height:12px;"></i>'
      + '<span>' + escapeHTML(node ? node.label : 'Focused') + '</span>'
      + '<button type="button" class="viz-step-btn" onclick="vizNudgeFocus(-1)" aria-label="Fewer steps"'
      + (viz.focusHops <= 1 ? ' disabled' : '') + '>&minus;</button>'
      + '<b class="viz-step-n">' + viz.focusHops + '</b>'
      + '<button type="button" class="viz-step-btn" onclick="vizNudgeFocus(1)" aria-label="More steps"'
      + (viz.focusHops >= 5 ? ' disabled' : '') + '>+</button>'
      + '<span class="viz-focus-count">' + shown + ' of ' + viz.nodes.filter(n => vizGetVisibleScopes().includes(n.scope)).length + '</span>'
      + '<button type="button" class="viz-chip-x" onclick="vizClearFocus()" aria-label="Show the whole graph">&times;</button>';
  }
  if ((on || armed) && typeof lucide !== 'undefined') lucide.createIcons({ el: bar });
}

/* ── Saved views ───────────────────────────────────────────────
   Brain has versions; the library canvases had exactly one state each, so any
   arrangement you made for one purpose destroyed the last one. A view is a
   bookmark of the camera and the filters, not a copy of the graph.

   It records WHICH LIBRARIES were selected, and applying it selects them
   again. Keying the list by that combination instead — which is what the first
   version did — meant a view saved on Programs vanished from the menu the
   moment you also ticked Notebooks, which looks exactly like losing it. */

function vizToggleViewsMenu() { vizTogglePopup('viz-views-popup', vizRenderViewsMenu); }

function vizViewSurface() { return viz.activeModule === 'brain' ? 'brain' : 'library'; }

/** Views for the surface you are on, oldest first. */
function vizViewsHere() {
  const here = vizViewSurface();
  return (viz.savedViews || []).filter(v => (v.surface || (v.module === 'brain' ? 'brain' : 'library')) === here);
}

function vizRenderViewsMenu() {
  const el = document.getElementById('viz-views-popup');
  if (!el) return;
  const mine = vizViewsHere();
  el.innerHTML = '<div class="viz-popup-title">Saved views</div>'
    + mine.map(v => {
      const libs = (v.scopes || []).map(s => vizModuleMeta(s).label).join(' + ');
      return '<div class="viz-link-type-option viz-view-row" onclick="vizApplyView(\'' + v.id + '\')" role="menuitem" tabindex="0">'
        + '<i data-lucide="bookmark" style="width:14px;height:14px;"></i>'
        + '<span class="viz-view-name">' + escapeHTML(v.name)
        + (libs ? '<em class="viz-view-sub">' + escapeHTML(libs) + '</em>' : '') + '</span>'
        + '<button type="button" class="viz-chip-x" onclick="event.stopPropagation();vizDeleteView(\'' + v.id + '\')" aria-label="Delete the view named ' + escapeHTML(v.name) + '">&times;</button>'
        + '</div>';
    }).join('')
    + (mine.length ? '' : '<div class="viz-views-empty">Nothing saved yet. A view remembers where you were looking, which libraries were on, and how the nodes were coloured.</div>')
    + '<div class="viz-ctx-divider"></div>'
    + '<div class="viz-link-type-option" onclick="vizSaveView()" role="menuitem" tabindex="0"><i data-lucide="plus" style="width:14px;height:14px;"></i> Save this view</div>';
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: el });
}

function vizSaveView() {
  const popup = document.getElementById('viz-views-popup');
  if (popup) popup.classList.add('hidden');
  const suggestion = vizSurfaceLabel() + (viz.canvasDepth !== 'all' ? ' · ' + VIZ_DEPTH_META[viz.canvasDepth].label : '');
  showInputDialog('Save this view',
    'Where you are looking, which libraries are on, the depth filter and the colour rule — not a copy of the graph.',
    'View name', suggestion, (name) => {
      const clean = (name || '').trim();
      if (!clean) return;
      viz.savedViews = viz.savedViews || [];
      viz.savedViews.push({
        id: 'vv_' + generateId(), name: clean,
        surface: vizViewSurface(),
        scopes: vizGetVisibleScopes().slice(),
        pan: { x: viz.pan.x, y: viz.pan.y }, zoom: viz.zoom,
        depth: viz.canvasDepth, tint: viz.tintRule,
        focusNodeId: viz.focusNodeId, focusHops: viz.focusHops
      });
      vizSaveNow();
      vizRenderViewsMenu();
      if (typeof toast === 'function') toast('Saved "' + clean + '".', { type: 'success' });
    });
}

function vizApplyView(id) {
  const v = (viz.savedViews || []).find(x => x.id === id);
  if (!v) return;
  const popup = document.getElementById('viz-views-popup');
  if (popup) popup.classList.add('hidden');

  // A view that was taken with two libraries up brings them back with it.
  const want = (v.scopes || []).filter(s => VIZ_LIBRARY_SCOPES.includes(s));
  const changed = want.length && want.join('+') !== vizGetVisibleScopes().join('+');
  if (changed) {
    viz.scopes = want;
    viz.activeModule = 'library';
    if (typeof _vizResetRenderCache === 'function') _vizResetRenderCache();
    _vizPaintStrip();
    vizGetVisibleScopes().forEach(sc => vizAutoPopulate([sc]));
    viz._needsLayout = false;
    vizRenderContentPane();
  }

  if (VIZ_DEPTHS.indexOf(v.depth) !== -1) viz.canvasDepth = v.depth;
  if (VIZ_TINT_RULES[v.tint]) viz.tintRule = v.tint;
  viz.focusNodeId = v.focusNodeId && viz.nodes.some(n => n.id === v.focusNodeId) ? v.focusNodeId : null;
  viz.focusHops = v.focusHops || 0;
  viz.focusArmed = false;
  vizSyncDepthBtn();
  vizSyncTintBtn();
  vizSyncFocusBtn();
  vizRenderCanvas();
  vizTweenView(v.pan, v.zoom);
  vizSave();
  if (typeof toast === 'function') toast('Showing "' + v.name + '".', { type: 'info', duration: 2000 });
}

function vizDeleteView(id) {
  const v = (viz.savedViews || []).find(x => x.id === id);
  viz.savedViews = (viz.savedViews || []).filter(x => x.id !== id);
  vizSaveNow();
  vizRenderViewsMenu();
  if (v && typeof toast === 'function') {
    toast('Deleted "' + v.name + '".', {
      type: 'info', duration: 6000,
      action: { label: 'Undo', onClick: () => { viz.savedViews.push(v); vizSaveNow(); vizRenderViewsMenu(); } }
    });
  }
}

/**
 * Scroll the sidebar to the row a canvas node stands for, and flash it.
 * Clicking a node and clicking a row were two selections that never met.
 */
function vizRevealInTree(dataId) {
  if (!dataId || dataId === 'root') return;
  let cur = (state.nodes || []).find(n => n.id === dataId);
  if (!cur) {
    const item = ['challenge', 'snippet', 'notebook']
      .map(sc => ((typeof getItemsForScope === 'function' ? getItemsForScope(sc) : []) || []).find(x => x.id === dataId))
      .find(Boolean);
    if (item && !item.parentId) viz.expandedFolderIds.add('__root__');
    cur = item && item.parentId ? (state.nodes || []).find(n => n.id === item.parentId) : null;
  }
  let guard = 0;
  while (cur && guard++ < 60) {
    viz.expandedFolderIds.add(cur.id);
    cur = cur.parentId ? (state.nodes || []).find(n => n.id === cur.parentId) : null;
  }
  if (vizMultiScope()) VIZ_SCOPES.forEach(s => viz.expandedFolderIds.add(s.id));
  vizRenderContentPane();
  const body = document.getElementById('viz-content-body');
  const holder = body && body.querySelector('.tree-node[data-node-id="' + dataId + '"]');
  const row = holder && holder.querySelector('.tree-node-row');
  if (row) {
    row.scrollIntoView({ block: 'center', behavior: vizPrefersReducedMotion() ? 'auto' : 'smooth' });
    row.classList.add('viz-reveal-flash');
    setTimeout(() => row.classList.remove('viz-reveal-flash'), 1200);
  }
}

/* ══ The library pane ══════════════════════════════════════════
   There used to be TWO of these. One tree for a single library, and a second,
   completely separate one for "General" — its own tree host, its own id index,
   its own Proxy wrapper to fake a parent for top-level rows, and about two
   hundred lines that existed only to make three libraries look like one tree.
   Sixteen `activeModule === 'general'` exceptions hung off it, each marking
   something General could not do that its neighbours could.

   The two were never really two things. "General" is what you get when more
   than one library is selected. So the pane takes a SET of scopes, and the
   only difference between the two cases is whether the top level shows library
   headings or goes straight to that library's own folders.
   ============================================================== */

const VIZ_SCOPES = [
  { id: '__sc_challenge__', scope: 'challenge', label: 'Programs', icon: 'file-code', noun: 'program' },
  { id: '__sc_snippet__', scope: 'snippet', label: 'Snippets', icon: 'code', noun: 'snippet' },
  { id: '__sc_notebook__', scope: 'notebook', label: 'Notebooks', icon: 'book-open', noun: 'notebook' }
];
const VIZ_SCOPE_BY_ID = {};
const VIZ_SCOPE_BY_NAME = {};
VIZ_SCOPES.forEach((s, i) => { s.order = i; VIZ_SCOPE_BY_ID[s.id] = s; VIZ_SCOPE_BY_NAME[s.scope] = s; });

function vizScopeItems(scope) {
  return (typeof getItemsForScope === 'function' ? getItemsForScope(scope) : []) || [];
}

/** True when the pane is showing more than one library at once. */
function vizMultiScope() { return vizGetVisibleScopes().length > 1; }

/** The library a new node belongs to when the pane shows several. */
function vizPrimaryScope() { return vizGetVisibleScopes()[0] || 'challenge'; }

/* id → node and id → scope, rebuilt per render. Every engine helper below
   takes only an id and has to answer "which library is this in?", so a linear
   scan each time would be O(n) inside treeIsAncestor's loop. */
let _vizIndex = null;
function _vizIdx() {
  if (_vizIndex) return _vizIndex;
  const idx = { folder: new Map(), item: new Map(), scopeOf: new Map() };
  const live = vizGetVisibleScopes();
  (state.nodes || []).forEach(n => {
    if (n.type === 'folder' && live.includes(n.scope)) { idx.folder.set(n.id, n); idx.scopeOf.set(n.id, n.scope); }
  });
  live.forEach(sc => vizScopeItems(sc).forEach(it => { idx.item.set(it.id, it); idx.scopeOf.set(it.id, sc); }));
  // Practice sets are rows in the Programs tree too, so the engine has to be
  // able to find one by id when a menu is opened on it.
  if (live.includes('challenge')) {
    (state.codingSets || []).forEach(st => { idx.item.set(st.id, st); idx.scopeOf.set(st.id, 'challenge'); });
  }
  _vizIndex = idx;
  return idx;
}
function vizIndexInvalidate() { _vizIndex = null; }
function vizIdxNode(id) { const i = _vizIdx(); return i.folder.get(id) || i.item.get(id) || null; }
function vizScopeOf(id) {
  if (VIZ_SCOPE_BY_ID[id]) return VIZ_SCOPE_BY_ID[id].scope;
  return _vizIdx().scopeOf.get(id) || null;
}

/* One tree host, for one library or for several. Drag and drop, ARIA, menus,
   spring-load and undo all come from tree-dnd.js unchanged. */
registerTreeHost('viz', {
  get scope() { return vizPrimaryScope(); },
  container: '#viz-content-body',
  selectNs: 'viz',
  rerender: () => vizRenderContentPane(),
  data: {
    folders: (parentId) => {
      const live = vizGetVisibleScopes();
      if (!parentId) {
        // Several libraries: the top level is the headings. One library: its
        // own root folders, exactly as a single-library tree always looked.
        if (live.length > 1) {
          return VIZ_SCOPES.filter(s => live.includes(s.scope))
            .map(s => ({ id: s.id, name: s.label, parentId: null, order: s.order }));
        }
        return (state.nodes || []).filter(n => n.type === 'folder' && n.scope === live[0] && !n.parentId);
      }
      const head = VIZ_SCOPE_BY_ID[parentId];
      const scope = head ? head.scope : vizScopeOf(parentId);
      if (!scope) return [];
      const under = head ? null : parentId;
      return (state.nodes || []).filter(n => n.type === 'folder' && n.scope === scope && (n.parentId || null) === under);
    },
    items: (parentId) => {
      const live = vizGetVisibleScopes();
      // Loose items live under the Uncategorized / Starred pseudo-folder, the
      // same as every library tree — listing them at the top level as well
      // showed each of them twice.
      if (!parentId) return [];
      const head = VIZ_SCOPE_BY_ID[parentId];
      const scope = head ? head.scope : vizScopeOf(parentId);
      if (!scope || !live.includes(scope)) return [];
      const under = head ? null : parentId;
      return vizScopeItems(scope).filter(it => (it.parentId || null) === under);
    },
    find: (id) => {
      const head = VIZ_SCOPE_BY_ID[id];
      if (head) return { kind: 'folder', node: { id, name: head.label, parentId: null, order: head.order }, pseudo: true };
      const idx = _vizIdx();
      const folder = idx.folder.get(id);
      const real = folder || idx.item.get(id);
      if (!real) return null;
      if (!vizMultiScope()) return { kind: folder ? 'folder' : 'item', node: real };
      const owner = VIZ_SCOPE_BY_NAME[idx.scopeOf.get(id)];
      /* A top-level program hangs off the Programs heading, not off nothing.
         The engine walks parentId to find a row's siblings, and a null there
         made every loose item a sibling of the three headings themselves. */
      return {
        kind: folder ? 'folder' : 'item',
        node: new Proxy(real, {
          get: (t, k) => (k === 'parentId' ? (t.parentId || (owner ? owner.id : null)) : t[k]),
          set: (t, k, v) => {
            if (k === 'parentId') t.parentId = VIZ_SCOPE_BY_ID[v] ? null : (v || null);
            else t[k] = v;
            return true;
          }
        })
      };
    },
    setOrder: (parentId, ids) => {
      const under = VIZ_SCOPE_BY_ID[parentId] ? null : (parentId || null);
      ids.forEach((id, i) => {
        const n = vizIdxNode(id);
        if (n) { n.order = i; n.parentId = under; }
      });
      if (typeof saveData === 'function') saveData();
    }
  },
  canMove: (id) => !VIZ_SCOPE_BY_ID[id],       // the headings themselves never move
  canMoveInto: (id, newParentId) => {
    const n = vizIdxNode(id);
    if (!n) return false;
    if (!newParentId) return !!n.parentId;     // already at its library's top level
    const from = vizScopeOf(id);
    const to = vizScopeOf(newParentId);
    return !!from && from === to;              // nothing moves between libraries
  },
  isExpanded: (id) => viz.expandedFolderIds.has(id),
  expand: (id) => { if (!viz.expandedFolderIds.has(id)) vizContentToggleFolder(id); },
  toggle: (id) => vizContentToggleFolder(id),
  // Moving between folders asks first; reordering inside one does not.
  confirmMove: true,
  acceptsDrop: (targetId) => (vizMultiScope()
    ? targetId === '__root__'
    : libRootAcceptsDrop('viz', targetId)),
  onDropInto: (targetId, ids) => {
    if (!vizMultiScope()) {
      return libRootDropInto('viz', targetId, ids,
        (id) => vizScopeItems(vizPrimaryScope()).find(x => x.id === id));
    }
    // Across several libraries the pseudo-folder is Starred, and starring is a
    // view rather than a location.
    if (targetId !== '__root__') return false;
    let added = 0;
    ids.forEach(id => { const it = _vizIdx().item.get(id); if (it && !it.favorite) { it.favorite = true; added++; } });
    if (added && typeof saveData === 'function') saveData();
    vizRenderContentPane();
    if (typeof toast === 'function') {
      toast(added ? `Starred ${added} item${added !== 1 ? 's' : ''}.` : 'Already starred.', { type: added ? 'success' : 'info' });
    }
    return true;
  },

  /* ── The row menu ────────────────────────────────────────────
     This pane offered three actions — add to canvas, link to, star — while the
     Coding library's rows carried rename, new subfolder, delete, icon, colour,
     tier, prerequisites, level, practice and compare. They are the same rows
     in the same engine, so they get the same menu; the canvas actions are
     added to it rather than replacing it. */
  onRename: (id, kind) => {
    if (kind === 'folder') {
      const f = (state.nodes || []).find(n => n.id === id);
      if (!f) return;
      showInputDialog('Rename folder', null, 'Name', f.name || '', (v) => {
        const t = (v || '').trim();
        if (!t) return;
        f.name = t;
        // The canvas node stands for the same folder, so it is renamed too.
        const cn = viz.nodes.find(n => n.dataId === id);
        if (cn) { cn.label = t; vizRenderCanvas(); vizSave(); }
        saveData();
        vizRenderContentPane();
      });
      return;
    }
    const it = vizIdxNode(id)
      || (state.codingSets || []).find(x => x.id === id)
      || (typeof browseFindItem === 'function' ? browseFindItem(id) : null);
    if (!it) return;
    showInputDialog('Rename', null, 'Title', it.title || it.name || '', (v) => {
      const t = (v || '').trim();
      if (!t) return;
      if ('title' in it || !('name' in it)) it.title = t; else it.name = t;
      const cn = viz.nodes.find(n => n.dataId === id);
      if (cn) { cn.label = t; vizRenderCanvas(); vizSave(); }
      saveData();
      vizRenderContentPane();
    });
  },
  onNewSubfolder: (id) => {
    const scope = vizScopeOf(id) || vizPrimaryScope();
    const under = VIZ_SCOPE_BY_ID[id] ? null : id;
    showInputDialog('New folder', null, 'Folder name', '', (v) => {
      const t = (v || '').trim();
      if (!t) return;
      if (typeof createNode === 'function') createNode(t, 'folder', under, scope);
      if (under) viz.expandedFolderIds.add(under);
      vizRenderContentPane();
    });
  },
  onDelete: (id, kind) => {
    const scope = vizScopeOf(id);
    const after = () => { vizPruneGhostNodes(); vizRenderCanvas(); vizRenderContentPane(); };
    if (kind === 'folder') {
      if (typeof softDeleteFolder === 'function') softDeleteFolder(id, after);
      else if (typeof deleteNode === 'function') { deleteNode(id); after(); }
      return;
    }
    if ((state.codingSets || []).some(x => x.id === id)) {
      const set = state.codingSets.find(x => x.id === id);
      const at = state.codingSets.indexOf(set);
      state.codingSets = state.codingSets.filter(x => x.id !== id);
      saveData(); after();
      if (typeof pushUndo === 'function') {
        pushUndo('Deleted set "' + (set.title || 'Untitled') + '"', () => {
          state.codingSets.splice(Math.min(at, state.codingSets.length), 0, set);
          saveData(); after();
        });
      }
      return;
    }
    if (scope === 'snippet' && typeof softDeleteSnippet === 'function') softDeleteSnippet(id, after);
    else if (scope === 'notebook' && typeof softDeleteNotebook === 'function') softDeleteNotebook(id, after);
    else if (typeof softDeleteChallenge === 'function') softDeleteChallenge(id, after);
  },
  extraActions: (id, kind) => {
    const onCanvas = viz.nodes.some(n => n.dataId === id);
    const acts = [{
      icon: onCanvas ? 'crosshair' : 'git-branch',
      label: onCanvas ? 'Find on canvas' : 'Add to canvas',
      fn: () => vizRevealOnCanvas(id)
    }];

    if (kind === 'folder') {
      acts.push({ sep: true });
      acts.push({ icon: 'image', label: 'Change icon…', fn: () => browseSetIcon(id) });
      acts.push({ icon: 'palette', label: 'Highlight colour…', fn: () => browseSetColor(id) });
      // Tier and prerequisites are Programs-only ideas; they are what the
      // canvas's fog of war reads, so they belong on this pane most of all.
      if (vizScopeOf(id) === 'challenge') {
        acts.push({ icon: 'award', label: 'Set tier…', fn: () => { ctxTargetNodeId = id; ctxOpenTierPicker(); } });
        acts.push({ icon: 'lock', label: 'Set prerequisites…', fn: () => { ctxTargetNodeId = id; ctxOpenLockPicker(); } });
      }
      return acts;
    }

    const it = _vizIdx().item.get(id);
    const scope = vizScopeOf(id);

    /* A practice set is a row in this tree but not a program: practising it,
       comparing it with a solution or giving it a level are all meaningless. */
    const isSet = (state.codingSets || []).some(x => x.id === id);
    if (isSet) {
      acts.push({ icon: 'play', label: 'Open this set', fn: () => vizOpenSet(id) });
      acts.push({ sep: true });
      acts.push({ icon: 'image', label: 'Change icon…', fn: () => browseSetIcon(id) });
      return acts;
    }

    // Joining a notebook to the program it explains: the one thing that needs
    // more than one library selected, and there was no way to start it here.
    acts.push({ icon: 'link', label: 'Link to…', fn: () => vizStartLinkFromRow(id) });
    acts.push({ sep: true });
    if (scope === 'challenge') {
      acts.push({ icon: 'play', label: 'Practice', fn: () => vizPracticeProgram(id) });
      acts.push({ icon: 'git-compare', label: 'Compare with solution', fn: () => { if (typeof anOpenReview === 'function') anOpenReview(id); } });
    }
    acts.push({
      icon: it && it.favorite ? 'star-off' : 'star',
      label: it && it.favorite ? 'Remove from favourites' : 'Add to favourites',
      fn: () => vizToggleStar(id)
    });
    acts.push({ icon: 'palette', label: 'Highlight colour…', fn: () => browseSetColor(id) });
    acts.push({ icon: 'image', label: 'Change icon…', fn: () => browseSetIcon(id) });
    acts.push({ icon: 'hash', label: 'Set level…', fn: () => browseSetLevel(id) });
    return acts;
  },
  pseudoActions: (id) => (VIZ_SCOPE_BY_ID[id]
    ? [{ sep: true }, { icon: 'git-branch', label: 'Add this library to the canvas', fn: () => vizAddScopeToCanvas(VIZ_SCOPE_BY_ID[id].scope) }]
    : []),
  paneActions: () => ([
    { icon: 'folder-plus', label: 'New root folder', fn: () => vizNewRootFolder() },
    { sep: true },
    { icon: browseShow('level') ? 'check-square' : 'square', label: 'Show level badge', fn: () => browseToggleShow('level') },
    { icon: browseShow('tags') ? 'check-square' : 'square', label: 'Show topic badge', fn: () => browseToggleShow('tags') },
    { sep: true },
    { icon: 'chevrons-up-down', label: 'Expand all', fn: () => vizExpandAll(true) },
    { icon: 'chevrons-down-up', label: 'Collapse all', fn: () => vizExpandAll(false) },
    { sep: true },
    { icon: 'refresh-cw', label: 'Add everything to the canvas', fn: () => vizAutoPopulateForce() }
  ])
});

/** A new top-level folder in whichever library is primary. */
function vizNewRootFolder() {
  const scope = vizPrimaryScope();
  showInputDialog('New root folder', 'It goes at the top level of ' + vizModuleMeta(scope).label + '.',
    'Folder name', '', (v) => {
      const t = (v || '').trim();
      if (!t) return;
      if (typeof createNode === 'function') createNode(t, 'folder', null, scope);
      vizRenderContentPane();
    });
}

/** A practice set row: select it, and offer it to the canvas. */
function vizContentClickSet(setId) {
  const canvasNode = viz.nodes.find(n => n.dataId === setId);
  viz.selectedNodeId = canvasNode ? canvasNode.id : null;
  viz.selectedFolderId = null;
  vizRenderContentPane();
  vizRenderCanvas();
}

/**
 * The path to whichever folder is selected.
 *
 * This row used to be the single word "Root", permanently, with nothing in it
 * to click — a label that never changed and never told you anything. It is the
 * real ancestry now, each step selects that folder, and the row is not drawn
 * at all when there is no path to show.
 */
function vizPaintBreadcrumb(scopes, multi) {
  const el = document.getElementById('viz-content-breadcrumb');
  if (!el) return;
  const fid = viz.selectedFolderId;
  const folder = fid && fid !== '__root__' ? (state.nodes || []).find(n => n.id === fid) : null;

  if (!folder) { el.classList.add('hidden'); el.innerHTML = ''; return; }

  const chain = [];
  let cur = folder, guard = 0;
  while (cur && guard++ < 60) {
    chain.unshift(cur);
    cur = cur.parentId ? (state.nodes || []).find(n => n.id === cur.parentId) : null;
  }

  const rootLabel = multi ? vizModuleMeta(folder.scope).label : vizSurfaceLabel();
  const sep = '<span class="viz-crumb-sep" aria-hidden="true">/</span>';
  let html = `<button type="button" class="viz-breadcrumb-item" onclick="vizBreadcrumbTo(null)" title="${escapeHTML(rootLabel)}">${escapeHTML(rootLabel)}</button>`;
  chain.forEach((n, i) => {
    const last = i === chain.length - 1;
    html += sep + `<button type="button" class="viz-breadcrumb-item"${last ? ' aria-current="true"' : ''}
      onclick="vizBreadcrumbTo('${n.id}')" title="${escapeHTML(n.name)}">${escapeHTML(n.name)}</button>`;
  });
  el.classList.remove('hidden');
  el.setAttribute('aria-label', 'Folder path');
  el.innerHTML = html;
}

/** Select an ancestor from the breadcrumb, or clear back to the top. */
function vizBreadcrumbTo(folderId) {
  viz.selectedFolderId = folderId;
  if (folderId) viz.expandedFolderIds.add(folderId);
  vizRenderContentPane();
  if (folderId) {
    const node = viz.nodes.find(n => n.dataId === folderId);
    if (node) { viz.selectedNodeId = node.id; vizRenderCanvas(); vizRevealInTree(folderId); }
  }
}

/** One row for a library heading, a real folder, or the pseudo-folder. */
function _vizFolderRow(o) {
  return `
    <div class="tree-node${o.head ? ' viz-gen-head' : ''}${(o.acc || { cls: '', style: '' }).cls}" data-level="${o.level}" data-node-id="${o.id}"${(o.acc || { cls: '', style: '' }).style}>
      <div class="tree-node-row${o.active ? ' active' : ''}"
           ${treeRowAttrs({
    ns: 'viz', id: o.id, kind: 'folder', level: o.level, expanded: o.open, selected: !!o.active,
    draggable: !o.head && o.id !== '__root__',
    dragStart: o.head || o.id === '__root__' ? undefined : `vizTreeDragStart(event,'${o.id}','folder')`
  })}
           style="padding-left: calc(0.75rem + 0rem)"
           oncontextmenu="treeContextMenu(event, '${o.id}', 'viz')"
           onclick="${o.head || o.id === '__root__' ? `vizContentToggleFolder('${o.id}')` : `vizContentClickFolder('${o.id}')`}">${o.banner || ''}
        <i data-lucide="chevron-right" class="tree-node-chevron ${o.kids ? (o.open ? 'expanded' : '') : 'invisible'}"
           onclick="event.stopPropagation();vizContentToggleFolder('${o.id}')"></i>
        <i data-lucide="${o.icon}" class="tree-node-icon ${o.head ? 'viz-gen-head-icon' : 'folder-icon-color'}"${o.head ? '' : ' style="width:14px;height:14px;"'}></i>
        <span class="tree-node-label"${o.hint ? ` title="${escapeHTML(o.hint)}"` : ''}>${escapeHTML(o.label)}</span>
        ${o.lock || ''}${o.tier || ''}
        <span class="tree-node-badge">${o.count}</span>
      </div>
      <div class="tree-children ${o.open ? '' : 'collapsed'}" role="group">
        <div class="tree-children-inner">${o.children}</div>
      </div>
    </div>`;
}

/** The padlock a folder shows while its prerequisites are unmet. */
function _vizFolderLock(folderId) {
  const req = state.categoryRequirements ? state.categoryRequirements[folderId] : null;
  if (!req) return '';
  let locked = false;
  if (req.requiredChallengeIds && req.requiredChallengeIds.length > 0) {
    locked = req.requiredChallengeIds.some(cId => !state.history.some(h => h.challengeId === cId && h.score === 100 && !h.isArchived));
  } else if (req.reqNodeId) {
    locked = (typeof getCompletedCount === 'function' ? getCompletedCount(req.reqNodeId) : 0) < (req.count || 1);
  }
  return locked ? '<i data-lucide="lock" class="tree-node-lock"></i>' : '';
}

function vizRenderContentPane() {
  vizSyncModuleTools();
  if (viz.activeModule === 'brain') { brainRenderSidebar(); return; }
  const body = document.getElementById('viz-content-body');
  if (!body) return;

  vizIndexInvalidate();
  vizUpdateHeaderStats();

  const scopes = vizGetVisibleScopes();
  const multi = scopes.length > 1;
  vizPaintBreadcrumb(scopes, multi);

  const query = (viz.paneQuery || '').trim().toLowerCase();
  const narrowed = !!query || !!viz.paneFilter;
  /* The same predicate the Coding library uses: title AND tags fuzzy-match,
     while descriptions, version names and filenames are substring-matched, so
     the box reaches past the title. This pane used to compare the title only. */
  const matches = (o, scope) => vizPaneFilterAllows(o)
    && (!query || (typeof libMatches === 'function'
      ? libMatches(o, query, scope) : String(o.title || o.name || '').toLowerCase().includes(query)));

  const iconOf = (scope, it) => it.icon || { challenge: 'file-code', snippet: 'code', notebook: 'book-open' }[scope] || 'file';

  const itemRow = (it, scope, level) => {
    const isActive = viz.selectedNodeId && (viz.nodes.find(n => n.id === viz.selectedNodeId) || {}).dataId === it.id;
    const onCanvas = viz.nodes.some(n => n.dataId === it.id);
    // The badges, the star and the highlight colour the library rows carry.
    const acc = typeof treeAccentAttrs === 'function' ? treeAccentAttrs(it) : { cls: '', style: '' };
    const showLevel = typeof browseShow === 'function' && browseShow('level');
    const showTags = typeof browseShow === 'function' && browseShow('tags');
    return `
      <div class="tree-node tree-item-node${acc.cls}" data-level="${level}" data-node-id="${it.id}" data-scope="${scope}"${acc.style}>
        <div class="tree-node-row ${isActive ? 'active' : ''}"
             ${treeRowAttrs({ ns: 'viz', id: it.id, kind: 'item', level, selected: isActive, dragStart: `vizTreeDragStart(event,'${it.id}','item')` })}
             style="padding-left: calc(0.75rem + ${TREE_ITEM_INSET}rem)"
             oncontextmenu="treeContextMenu(event, '${it.id}', 'viz')"
             onclick="vizContentClickItem('${it.id}','${scope}')">
          <i class="tree-node-chevron invisible"></i>
          <i data-lucide="${iconOf(scope, it)}" class="tree-node-icon viz-gen-item-icon" style="width:14px;height:14px;"></i>
          <span class="tree-node-label">${escapeHTML(it.title || it.name || 'Untitled')}</span>
          ${showLevel && it.level != null ? `<span class="tree-badge-level">L${it.level}</span>` : ''}
          ${showTags && (it.tags || []).length ? `<span class="tree-badge-tag">${escapeHTML(it.tags[0])}</span>` : ''}
          ${it.favorite ? '<i data-lucide="star" class="tree-node-star"></i>' : ''}
          ${onCanvas ? '<span class="viz-gen-dot" title="On the canvas"></span>' : ''}
        </div>
      </div>`;
  };

  /* Practice sets live in the Programs tree too, and this pane simply did not
     draw them — a whole row type the library shows and this one hid. */
  const setRow = (set, level) => {
    const n = (set.problems || []).length;
    const onCanvas = viz.nodes.some(x => x.dataId === set.id);
    return `
      <div class="tree-node tree-item-node tree-set-node" data-level="${level}" data-node-id="${set.id}" data-scope="challenge">
        <div class="tree-node-row"
             ${treeRowAttrs({ ns: 'viz', id: set.id, kind: 'set', level })}
             style="padding-left: calc(0.75rem + ${TREE_ITEM_INSET}rem)"
             oncontextmenu="treeContextMenu(event, '${set.id}', 'viz')"
             onclick="vizContentClickSet('${set.id}')">
          <i class="tree-node-chevron invisible"></i>
          <i data-lucide="${escapeHTML(set.icon || 'layout-grid')}" class="tree-node-icon" style="color:var(--color-accent);"></i>
          <span class="tree-node-label">${escapeHTML(set.title)}</span>
          <span class="tree-node-badge" title="${n} problem${n !== 1 ? 's' : ''}">${n}</span>
          ${onCanvas ? '<span class="viz-gen-dot" title="On the canvas"></span>' : ''}
        </div>
      </div>`;
  };

  const setsIn = (fid) => (typeof getSetsInFolder === 'function' && scopes.includes('challenge'))
    ? (getSetsInFolder(fid) || []) : [];

  const folderMatches = (fid, scope) => {
    if (!narrowed) return true;
    if (vizScopeItems(scope).some(it => (it.parentId || null) === fid && matches(it, scope))) return true;
    if (setsIn(fid).some(s => !query || fuzzyMatch(s.title, query))) return true;
    return (state.nodes || []).some(n => n.type === 'folder' && n.scope === scope && n.parentId === fid && folderMatches(n.id, scope));
  };

  function renderUnder(parentId, scope, level) {
    let html = '';
    treeChildren(parentId, scope, 'viz').forEach(entry => {
      const n = entry.node;
      if (entry.kind === 'folder') {
        if (narrowed && !folderMatches(n.id, scope)) return;
        const count = typeof countItemsRecursive === 'function' ? countItemsRecursive(n.id, scope) : 0;
        const kids = count > 0 || setsIn(n.id).length > 0
          || (state.nodes || []).some(f => f.type === 'folder' && f.scope === scope && f.parentId === n.id);
        html += _vizFolderRow({
          id: n.id, level, label: n.name, icon: n.icon || 'folder', count, kids,
          active: viz.selectedFolderId === n.id,
          lock: _vizFolderLock(n.id),
          tier: typeof getTierBadgeHTML === 'function' ? getTierBadgeHTML(n.tier) : '',
          acc: typeof treeAccentAttrs === 'function' ? treeAccentAttrs(n) : null,
          banner: typeof folderBannerHTML === 'function' ? folderBannerHTML(n) : '',
          open: viz.expandedFolderIds.has(n.id) || narrowed,
          children: renderUnder(n.id, scope, level + 1)
        });
        return;
      }
      if (!matches(n, scope)) return;
      html += itemRow(n, scope, level + 1);
    });
    // Sets sit alongside the items of the folder they belong to.
    setsIn(parentId).forEach(set => {
      if (query && !fuzzyMatch(set.title, query)) return;
      if (viz.paneFilter === 'starred' && !set.favorite) return;
      if (viz.paneFilter === 'placed' && !viz.nodes.some(x => x.dataId === set.id)) return;
      html += setRow(set, level + 1);
    });
    return html;
  }

  let html = '';
  if (multi) {
    VIZ_SCOPES.filter(s => scopes.includes(s.scope)).forEach(head => {
      const all = vizScopeItems(head.scope);
      const shown = narrowed ? all.filter(it => matches(it, head.scope)).length : all.length;
      if (narrowed && !shown) return;
      html += _vizFolderRow({
        id: head.id, level: 0, label: head.label, icon: head.icon, head: true,
        count: shown, kids: all.length > 0 || (state.nodes || []).some(n => n.type === 'folder' && n.scope === head.scope),
        hint: `Everything in your ${head.label} library`,
        // Collapsed on a first visit: all three expanded is 2700px of list in a
        // 600px pane. The set is remembered from then on (see vizSave).
        open: viz.expandedFolderIds.has(head.id) || narrowed,
        children: renderUnder(head.id, head.scope, 1)
      });
    });
  } else {
    html += renderUnder(null, scopes[0], 0);
  }

  html += _vizRootPseudoFolder(scopes, multi, matches, narrowed, itemRow);

  // If Brain last wrote this container, the cached markup describes ITS list,
  // not ours: force the write rather than trusting a stale match.
  const wasOther = body.dataset.treeNs && body.dataset.treeNs !== 'viz';
  if (wasOther && typeof treeSyncMarkup === 'function') treeSyncMarkup(body, '');
  body.dataset.treeNs = 'viz';
  body.setAttribute('role', 'tree');
  body.setAttribute('aria-label', multi ? 'Selected libraries' : vizModuleMeta(scopes[0]).label);
  body.classList.toggle('hide-tree-items', localStorage.getItem('vizHideItems') === 'true');
  body.setAttribute('oncontextmenu', "treePaneContextMenu(event, 'viz')");

  /* treeCommit rather than a bare innerHTML write: it skips the write entirely
     when nothing structural changed — selecting a row is a class, not a
     rebuild — and staggers the rows in when it does. Every other library tree
     goes through it; this one did not, so it re-created the whole list on each
     render and never animated. */
  const finalHtml = html ? html + treeRootDropHTML('viz') : _vizPaneEmptyHTML(query);
  const rebuilt = typeof treeCommit === 'function'
    ? treeCommit(body, finalHtml, viz.selectedFolderId || _vizSelectedDataId())
    : (body.innerHTML = finalHtml, true);
  if (rebuilt && typeof lucide !== 'undefined') lucide.createIcons({ root: body });
}

/** Which data row the canvas selection stands for, for the tree's highlight. */
function _vizSelectedDataId() {
  const n = viz.nodes.find(x => x.id === viz.selectedNodeId);
  return n ? n.dataId : null;
}

/**
 * The bottom row. With one library it is the Uncategorized / Favourites row
 * every library tree has; with several it is Starred across all of them,
 * because every item already sits under its own library heading.
 */
function _vizRootPseudoFolder(scopes, multi, matches, narrowed, itemRow) {
  if (multi) {
    const starred = [];
    scopes.forEach(sc => vizScopeItems(sc).forEach(it => { if (it.favorite && matches(it, sc)) starred.push({ it, scope: sc }); }));
    if (!starred.length && narrowed) return '';
    return _vizFolderRow({
      id: '__root__', level: 0, label: 'Starred', icon: 'star', count: starred.length,
      kids: starred.length > 0, hint: 'Everything you have starred, in any library. Drop a row here to star it.',
      open: viz.expandedFolderIds.has('__root__') || narrowed,
      active: viz.selectedFolderId === '__root__',
      children: starred.map(s => itemRow(s.it, s.scope, 1)).join('')
    });
  }
  const scope = scopes[0];
  const all = vizScopeItems(scope);
  const rootList = ((typeof libRootItems === 'function') ? libRootItems('viz', all) : all.filter(i => !i.parentId))
    .filter(it => matches(it, scope));
  if (!rootList.length) return '';
  const meta = (typeof libRootMeta === 'function') ? libRootMeta('viz') : { label: 'Uncategorized', icon: 'inbox', hint: '' };
  return _vizFolderRow({
    id: '__root__', level: 0, label: meta.label, icon: meta.icon, count: rootList.length,
    kids: rootList.length > 0, hint: meta.hint,
    open: viz.expandedFolderIds.has('__root__') || narrowed,
    active: viz.selectedFolderId === '__root__',
    children: rootList.map(it => itemRow(it, scope, 1)).join('')
  });
}

function _vizPaneEmptyHTML(query) {
  if (query) return `<div class="viz-content-empty"><i data-lucide="search-x"></i><p>Nothing matches “${escapeHTML(viz.paneQuery || '')}”.</p></div>`;
  if (viz.paneFilter) {
    return `<div class="viz-content-empty"><i data-lucide="filter-x"></i><p>Nothing is ${viz.paneFilter === 'placed' ? 'on the canvas' : 'starred'} yet.</p>
      <button type="button" class="btn btn-ghost btn-sm" onclick="vizTogglePaneFilter(null)">Show everything</button></div>`;
  }
  if (!vizGetVisibleScopes().length) {
    return `<div class="viz-content-empty"><i data-lucide="layers"></i><p>No library selected. Pick one above.</p></div>`;
  }
  return `<div class="viz-content-empty"><i data-lucide="inbox"></i><p>No items yet. Right-click the canvas to add nodes.</p></div>`;
}

/**
 * A pane row is draggable two ways at once: onto the canvas to place a node
 * (the application/json payload), and within the tree to reorganise it
 * (tree-dnd.js). Both payloads ride along, and whichever surface receives the
 * drop reads the one it understands.
 */
function vizTreeDragStart(e, id, kind) {
  if (typeof vizSidebarDragStart === 'function') vizSidebarDragStart(e, id, kind);
  if (typeof treeDragStart === 'function') treeDragStart(e, id, 'viz');
}

function vizExpandAll(open) {
  const ids = [...VIZ_SCOPES.map(s => s.id), '__root__'];
  if (!vizMultiScope()) {
    (state.nodes || []).forEach(n => {
      if (n.type === 'folder' && vizGetVisibleScopes().includes(n.scope)) ids.push(n.id);
    });
  }
  ids.forEach(id => { if (open) viz.expandedFolderIds.add(id); else viz.expandedFolderIds.delete(id); });
  vizSave();
  vizRenderContentPane();
}

function vizToggleStar(id) {
  const it = _vizIdx().item.get(id);
  if (!it) return;
  it.favorite = !it.favorite;
  if (typeof saveData === 'function') saveData();
  vizRenderContentPane();
}

/** Put an item on the canvas if it isn't there, then select and centre it. */
function vizEnsureCanvasNode(id) {
  let node = viz.nodes.find(n => n.dataId === id);
  if (node) return node;
  const idx = _vizIdx();
  const real = idx.folder.get(id) || idx.item.get(id);
  if (!real) return null;
  const scope = vizScopeOf(id);
  vizPushUndo();
  node = vizAddCanvasNode(real.title || real.name || 'Untitled', idx.folder.get(id) ? 'folder' : scope, id, scope);
  return node;
}

function vizRevealOnCanvas(id) {
  const node = vizEnsureCanvasNode(id);
  if (!node) return;
  viz.selectedNodeId = node.id;
  const container = document.getElementById('viz-canvas-container');
  vizRenderCanvas();
  if (container) {
    vizTweenView({
      x: container.offsetWidth / 2 - (node.x + 90) * viz.zoom,
      y: container.offsetHeight / 2 - (node.y + 30) * viz.zoom
    }, viz.zoom);
  }
  vizSave();
}

function vizStartLinkFromRow(id) {
  const node = vizEnsureCanvasNode(id);
  if (!node) return;
  vizStartLinking(node.id);
  if (typeof toast === 'function') toast('Now click the node to connect it to.', { type: 'info' });
}

/** Everything in one library onto the canvas, without touching the others. */
function vizAddScopeToCanvas(scope) {
  vizPushUndo();
  vizAutoPopulate([scope]);
  vizRenderContentPane();
  vizRenderCanvas();
  setTimeout(() => vizCenterCanvas(), 50);
}

function vizContentToggleFolder(folderId) {
  const wasExpanded = viz.expandedFolderIds.has(folderId);
  if (wasExpanded) {
    viz.expandedFolderIds.delete(folderId);
  } else {
    viz.expandedFolderIds.add(folderId);
  }
  vizSave();   // remembered across mounts, so "collapsed" is a first-visit default
  const expanded = !wasExpanded;
  const body = document.getElementById('viz-content-body');
  const nodeEl = body ? body.querySelector(`.tree-node[data-node-id="${folderId}"]`) : null;
  if (nodeEl) {
    const childrenContainer = nodeEl.querySelector(':scope > .tree-children');
    const chevron = nodeEl.querySelector(':scope > .tree-node-row .tree-node-chevron');
    // Toggling in place leaves aria-expanded stale unless it is set here too.
    const row = nodeEl.querySelector(':scope > .tree-node-row');
    if (row && row.hasAttribute('aria-expanded')) row.setAttribute('aria-expanded', String(expanded));
    if (childrenContainer) childrenContainer.classList.toggle('collapsed', !expanded);
    if (chevron) chevron.classList.toggle('expanded', expanded);
    // A hovered folder that just opened (or closed) starts (or stops) its GIF banner.
    if (row && typeof folderBannerSyncPlay === 'function') folderBannerSyncPlay(row);
  } else {
    vizRenderContentPane();
  }
}

function vizContentClickFolder(folderId) {
  const wasExpanded = viz.expandedFolderIds.has(folderId);
  if (wasExpanded) {
    viz.expandedFolderIds.delete(folderId);
  } else {
    viz.expandedFolderIds.add(folderId);
  }
  const expanded = !wasExpanded;
  viz.selectedFolderId = folderId;
  const canvasNode = viz.nodes.find(n => n.dataId === folderId);
  viz.selectedNodeId = canvasNode ? canvasNode.id : null;

  const body = document.getElementById('viz-content-body');
  const nodeEl = body ? body.querySelector(`.tree-node[data-node-id="${folderId}"]`) : null;
  if (nodeEl) {
    // Update active state across all rows
    body.querySelectorAll('.tree-node-row').forEach(r => r.classList.remove('active'));
    const row = nodeEl.querySelector(':scope > .tree-node-row');
    if (row) row.classList.add('active');
    // Surgical expand/collapse
    const childrenContainer = nodeEl.querySelector(':scope > .tree-children');
    const chevron = nodeEl.querySelector(':scope > .tree-node-row .tree-node-chevron');
    if (childrenContainer) childrenContainer.classList.toggle('collapsed', !expanded);
    if (chevron) chevron.classList.toggle('expanded', expanded);
  } else {
    vizRenderContentPane();
  }
  vizRenderCanvas();
}

function vizContentClickItem(itemId, scope) {
  const canvasNode = viz.nodes.find(n => n.dataId === itemId);
  viz.selectedNodeId = canvasNode ? canvasNode.id : null;
  // Surgical active state update
  const body = document.getElementById('viz-content-body');
  if (body) {
    body.querySelectorAll('.tree-node-row').forEach(r => r.classList.remove('active'));
    const itemEl = body.querySelector(`.tree-item-node[data-node-id="${itemId}"] > .tree-node-row`);
    if (itemEl) itemEl.classList.add('active');
  }
  vizRenderCanvas();
}

/**
 * Put a row on the canvas, wired to its parent.
 *
 * This used to BE the row's right-click handler, which is why this pane never
 * showed a menu: right-clicking silently added a node and nothing else. It is
 * one entry in the shared menu now (see the host's extraActions).
 */
function vizContentCtx(e, id, type) {
  if (e && e.preventDefault) e.preventDefault();
  const scope = vizScopeOf(id) || vizPrimaryScope();
  if (viz.nodes.find(n => n.dataId === id)) return;

  if (type === 'folder') {
    const folder = state.nodes.find(n => n.id === id);
    if (folder) {
      const newNode = vizAddCanvasNode(folder.name, 'folder', id, scope);
      const parentId = folder.parentId || 'root';
      const parentViz = viz.nodes.find(n => n.dataId === parentId && n.scope === scope);
      if (parentViz) vizAddLink(parentViz.id, newNode.id);
    }
  } else {
    const items = getItemsForScope(scope);
    const item = items.find(it => it.id === id);
    if (item) {
      const newNode = vizAddCanvasNode(item.title || item.name || 'Untitled', scope, id, scope);
      const parentId = item.parentId || 'root';
      const parentViz = viz.nodes.find(n => n.dataId === parentId && n.scope === scope);
      if (parentViz) vizAddLink(parentViz.id, newNode.id);
    }
  }
  vizRenderContentPane();
}

function vizContentDragOver(e) {
  e.preventDefault();
  const row = e.target.closest('.tree-node-row');
  if (row) row.classList.add('drag-over');
}

function vizContentDragLeave(e) {
  const row = e.target.closest('.tree-node-row');
  if (row) row.classList.remove('drag-over');
}

function vizNodeClick(e, nodeId) {
  e.stopPropagation();
  // The select tool: a click adds the node to the selection or takes it out.
  if (viz.selectMode) {
    if (viz.selectedNodeIds.has(nodeId)) viz.selectedNodeIds.delete(nodeId);
    else viz.selectedNodeIds.add(nodeId);
    viz.selectedNodeId = viz.selectedNodeIds.has(nodeId) ? nodeId : ([...viz.selectedNodeIds][0] || null);
    vizRenderCanvas();
    vizUpdateSelectionChip();
    return;
  }

  const nodeEl = e.target.closest('.viz-node');
  const isFogged = nodeEl && nodeEl.classList.contains('viz-fog-of-war');

  if (viz.colorModeEnabled && !isFogged) {
    // Painting with several nodes selected paints all of them.
    if (viz.selectedNodeIds.size > 1 && viz.selectedNodeIds.has(nodeId)) {
      vizPushUndo();
      viz.selectedNodeIds.forEach(id => {
        const n = viz.nodes.find(x => x.id === id);
        if (n) n.color = viz.colorPaintColor || null;
      });
      vizRenderCanvas();
      vizSave();
    } else {
      vizEditNodeColor(nodeId, viz.colorPaintColor || null);
    }
    return;
  }

  if (viz.linkingFrom) {
    // Port drag completes via its own pointerup listener — ignore clicks from it
    if (viz.portDrag) return;
    if (viz.linkingFrom !== nodeId) {
      // Detect if clicked on a specific port circle
      const portEl = e.target.closest('.viz-port');
      vizPushUndo();
      const link = vizAddLink(viz.linkingFrom, nodeId);
      if (link) {
        if (viz._linkFromSide) link.fromSide = viz._linkFromSide;
        if (portEl && portEl.dataset.side) {
          link.toSide = portEl.dataset.side;
        } else if (nodeEl) {
          // The same rule the live preview draws, so what you saw is what you get.
          link.toSide = vizSnapSide(nodeEl, e.clientX, e.clientY, viz.linkingFrom, nodeId);
        }
      }
    }
    viz._linkFromSide = null;
    vizCancelLinking();
    return;
  }

  if (viz.linkModeEnabled) {
    // Port clicks are handled separately in vizPortDragStart — only trigger from node body
    if (!e.target.closest('.viz-port')) {
      viz._linkFromSide = null;
      vizStartLinking(nodeId);
    }
    return;
  }

  /* Shift or Ctrl extends the selection. Everything that acts on "the
     selection" — delete, colour, drag — reads viz.selectedNodeIds, and until
     now that set could only ever hold one thing. */
  if (e.shiftKey || e.ctrlKey || e.metaKey) {
    if (viz.selectedNodeIds.has(nodeId)) viz.selectedNodeIds.delete(nodeId);
    else viz.selectedNodeIds.add(nodeId);
    viz.selectedNodeId = viz.selectedNodeIds.size ? nodeId : null;
    vizRenderCanvas();
    vizUpdateSelectionChip();
    return;
  }

  viz.selectedNodeIds.clear();
  viz.selectedNodeId = nodeId;
  vizUpdateSelectionChip();

  const node = viz.nodes.find(n => n.id === nodeId);

  /* While the local graph is on, it follows what you select. Pinning it to the
     node you happened to start from meant the only way to look at somewhere
     else was to turn the whole thing off and on again. */
  if (viz.focusHops > 0 && node && node.type !== 'comment' && node.type !== 'frame'
      && viz.focusNodeId !== nodeId) {
    viz.focusNodeId = nodeId;
    viz.focusArmed = false;
    vizSave();
    vizSyncFocusBtn();
    vizRenderCanvas();
    setTimeout(() => vizCenterCanvas(), 30);
    if (node.dataId && node.dataId !== 'root') vizRevealInTree(node.dataId);
    return;
  }
  if (node && node.type === 'folder' && node.dataId) {
    viz.selectedFolderId = node.dataId === 'root' ? null : node.dataId;
    if (node.dataId && node.dataId !== 'root') viz.expandedFolderIds.add(node.dataId);
    vizRenderContentPane();
    vizHideNodePopup();
  } else {
    // Selection only. The detail card used to appear on a single click, so it
    // opened while you were panning, box-selecting or just aiming at a node —
    // it now needs a deliberate double-click (see vizNodeDblClick).
    vizHideNodePopup();
  }

  // The pane and the canvas were two selections that never met: clicking a
  // node left the tree exactly where it was, however far away the row is.
  if (node && node.dataId && node.dataId !== 'root') vizRevealInTree(node.dataId);

  vizRenderCanvas();
}

function vizHideAllMenus() {
  document.querySelectorAll('.viz-context-menu, .viz-link-menu, #brain-canvas-ctx, #brain-node-ctx, #brain-link-ctx, #brain-version-ctx').forEach(m => m.classList.add('hidden'));
  document.getElementById('viz-link-type-popup')?.classList.add('hidden');
}

/** Position a context menu at the click point, clamped so it never overflows the viewport. */
function vizPositionMenu(menu, clientX, clientY) {
  // Place offscreen first to measure natural size
  menu.style.left = '-9999px';
  menu.style.top = '-9999px';
  menu.classList.remove('hidden');

  const mw = menu.offsetWidth;
  const mh = menu.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pad = 6; // px gap from viewport edge
  // Was -240, which put the menu a quarter of a screen to the LEFT of the
  // pointer. That was compensating for the containing-block bug above (see
  // .route-enter in global.css) — with the coordinates correct, the menu opens
  // at the pointer and only flips when it would run off the edge.
  let left = clientX + 4;
  if (left + mw > vw - pad) left = clientX - mw - 4;
  let top = clientY + 4;
  if (top + mh > vh - pad) top = clientY - mh - 4;

  menu.style.left = Math.max(pad, Math.min(left, vw - mw - pad)) + 'px';
  menu.style.top = Math.max(pad, Math.min(top, vh - mh - pad)) + 'px';
}

function vizCanvasCtx(e) {
  if (viz.activeModule === 'brain') { brainCanvasCtx(e); return; }
  if (e.target.closest('.viz-node')) return;
  e.preventDefault();
  vizHideAllMenus();

  const menu = document.getElementById('viz-canvas-ctx');
  if (!menu) return;

  const scopeLabels = { challenge: 'Program', snippet: 'Snippet', notebook: 'Notebook', general: 'Node' };
  const currentScope = scopeLabels[vizPrimaryScope()] || 'Node';

  const addNodeBtn = menu.querySelector('[onclick="vizCtxAddNode()"]');
  if (addNodeBtn) addNodeBtn.innerHTML = `<i data-lucide="plus-circle"></i> <span>Add ${escapeHTML(currentScope)}</span>`;

  const addFolderBtn = menu.querySelector('[onclick="vizCtxAddFolder()"]');
  if (addFolderBtn) addFolderBtn.innerHTML = `<i data-lucide="folder-plus"></i> <span>Add Category</span>`;

  // Say what the frame would actually enclose, rather than making you find out.
  const frameLabel = document.getElementById('viz-ctx-frame-label');
  if (frameLabel) {
    frameLabel.textContent = viz.selectedNodeIds.size > 1
      ? `Group the ${viz.selectedNodeIds.size} selected` : 'Add Group Frame';
  }

  lucide.createIcons({ root: menu });

  const container = document.getElementById('viz-canvas-container');
  const rect = container ? container.getBoundingClientRect() : { left: 0, top: 0 };

  viz.contextPos = {
    x: (e.clientX - rect.left - viz.pan.x) / viz.zoom,
    y: (e.clientY - rect.top - viz.pan.y) / viz.zoom
  };

  vizPositionMenu(menu, e.clientX, e.clientY);
}

function vizCtxAddNode() {
  showInputDialog('Add Node', null, 'Node name', '', (label) => {
    vizPushUndo();
    const scope = vizPrimaryScope();
    const newNode = vizAddCanvasNode(label.trim(), scope, null, scope, viz.contextPos?.x, viz.contextPos?.y);
    newNode.isDraft = true;
    vizCommitDraftNode(newNode, null);
    vizRenderContentPane();
    vizRenderCanvas();
    vizSave();
    vizHideAllMenus();
  });
}

function vizCtxAddFolder() {
  showInputDialog('Add Folder', null, 'Folder name', '', (label) => {
    vizPushUndo();
    const scope = vizPrimaryScope();
    const node = vizAddCanvasNode(label.trim(), 'folder', null, scope, viz.contextPos?.x, viz.contextPos?.y);
    node.isDraft = true;
    vizCommitDraftNode(node, null);
    vizRenderContentPane();
    vizRenderCanvas();
    vizSave();
    vizHideAllMenus();
  });
}

function vizCtxAddComment() {
  vizPushUndo();
  const scope = vizPrimaryScope();
  const cx = viz.contextPos?.x ?? ((-viz.pan.x / viz.zoom) + 200);
  const cy = viz.contextPos?.y ?? ((-viz.pan.y / viz.zoom) + 200);
  const newNode = vizAddCanvasNode('Comment', 'comment', null, scope, cx, cy);
  newNode.commentTitle = '';
  newNode.commentContent = '';
  vizHideAllMenus();
  vizOpenCommentEditor(newNode);
}

function vizNodeCtx(e, nodeId) {
  e.preventDefault();
  e.stopPropagation();
  vizHideAllMenus();

  const el = document.querySelector(`.viz-node[data-node-id="${nodeId}"]`);
  if (el && el.classList.contains('viz-fog-of-war')) return;

  viz.contextNodeId = nodeId;
  const many = vizCtxPrepare(nodeId) > 1;   // one node, or every selected one (viz-select.js)

  const menu = document.getElementById('viz-node-ctx');
  if (!menu) return;

  const node = viz.nodes.find(n => n.id === nodeId);

  const deleteBtn = menu.querySelector('.viz-ctx-item.danger');
  if (deleteBtn) {
    deleteBtn.style.display = node.dataId === 'root' ? 'none' : 'flex';
  }

  const editCommentBtn = document.getElementById('viz-ctx-edit-comment-btn');
  if (editCommentBtn) {
    editCommentBtn.style.display = node.type === 'comment' ? 'flex' : 'none';
  }

  // Say which of the two deletes this is. Removing a node that stands for a
  // library record removes the record; a comment or a stray node is just a
  // drawing, and calling both "Delete Node" is what made the first one a trap.
  const delLabel = document.getElementById('viz-ctx-delete-label');
  if (delLabel) {
    delLabel.textContent = node.dataId
      ? (node.type === 'folder' ? 'Delete from library…' : 'Delete from library…')
      : 'Remove from canvas';
  }
  if (delLabel && many) delLabel.textContent = 'Delete ' + vizCtxTargets().length + ' selected…';
  const revealBtn = document.getElementById('viz-ctx-reveal-btn');
  if (revealBtn) revealBtn.style.display = (node.dataId && node.dataId !== 'root') ? 'flex' : 'none';

  const collapseBtn = document.getElementById('viz-ctx-collapse-btn');
  const expandBtn = document.getElementById('viz-ctx-expand-btn');
  if (collapseBtn && expandBtn) {
    const hasChildren = viz.links.some(l => l.from === nodeId && !l.isCustom);
    if (many) {
      // A group: offer whichever of the two any of them can take.
      const ts = vizCtxTargets();
      collapseBtn.style.display = ts.some(t => !t.collapsed && viz.links.some(l => l.from === t.id && !l.isCustom)) ? 'flex' : 'none';
      expandBtn.style.display = ts.some(t => t.collapsed) ? 'flex' : 'none';
    } else if (node.collapsed) {
      collapseBtn.style.display = 'none';
      expandBtn.style.display = 'flex';
    } else if (hasChildren) {
      collapseBtn.style.display = 'flex';
      expandBtn.style.display = 'none';
    } else {
      collapseBtn.style.display = 'none';
      expandBtn.style.display = 'none';
    }
  }

  vizPositionMenu(menu, e.clientX, e.clientY);

  menu.querySelectorAll('.viz-color-swatch').forEach(sw => {
    sw.classList.toggle('active', sw.dataset.color === (node?.color || ''));
  });
}

function vizCtxEditColor(color) {
  vizPushUndo();
  const targets = vizCtxTargets();
  if (targets.length > 1) {
    targets.forEach(n => { n.color = color; });
    vizRenderCanvas(); vizSave();
  } else if (viz.contextNodeId) vizEditNodeColor(viz.contextNodeId, color);
  vizHideAllMenus();
}

function vizCtxDeleteNode() {
  // Several selected: the Delete key's path, asked about once.
  if (vizCtxTargets().length > 1) vizDeleteSelection();
  else if (viz.contextNodeId) vizDeleteNode(viz.contextNodeId);
  vizHideAllMenus();
}

function vizCtxEditComment() {
  if (viz.contextNodeId) {
    const node = viz.nodes.find(n => n.id === viz.contextNodeId);
    if (node && node.type === 'comment') {
      vizOpenCommentEditor(node);
    }
  }
  vizHideAllMenus();
}

function vizOpenCommentEditor(node) {
  if (typeof vizHoverClear === 'function') vizHoverClear();
  let overlay = document.getElementById('viz-comment-editor-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'viz-comment-editor-overlay';
    overlay.className = 'viz-comment-editor-overlay';
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div class="viz-comment-editor-window">
      <div class="viz-comment-editor-header">
        <i data-lucide="terminal"></i>
        <span>Edit Comment</span>
        <button class="viz-comment-editor-close" onclick="document.getElementById('viz-comment-editor-overlay').remove(); if(typeof vizHoverClear==='function')vizHoverClear();"><i data-lucide="x"></i></button>
      </div>
      <div class="viz-comment-editor-body">
        <textarea id="viz-comment-editor-textarea" class="viz-comment-editor-textarea" spellcheck="false" placeholder="Enter context here...">${escapeHTML(node.commentContent || '')}</textarea>
      </div>
      <div class="viz-comment-editor-footer">
        <button class="btn btn-primary" id="viz-comment-editor-save">Save & Close</button>
      </div>
    </div>
  `;

  lucide.createIcons({ root: overlay });

  const saveBtn = document.getElementById('viz-comment-editor-save');
  saveBtn.onclick = () => {
    vizPushUndo();
    node.commentContent = document.getElementById('viz-comment-editor-textarea').value;
    vizRenderCanvas();
    vizSave();
    overlay.remove();
    if (typeof vizHoverClear === 'function') vizHoverClear();
  };
}

function vizCtxAddChild() {
  if (viz.contextNodeId) vizAddChildNode(viz.contextNodeId);
  vizHideAllMenus();
}

function vizCtxAddChildFolder() {
  if (viz.contextNodeId) vizAddChildFolder(viz.contextNodeId);
  vizHideAllMenus();
}

function vizCtxAddLink() {
  if (viz.contextNodeId) vizStartLinking(viz.contextNodeId);
  vizHideAllMenus();
}

function vizCtxCollapseChildren() {
  vizCtxTargets().filter(n => !n.collapsed).forEach(n => vizCollapseChildren(n.id));
  vizHideAllMenus();
}

function vizCtxExpandChildren() {
  vizCtxTargets().filter(n => n.collapsed).forEach(n => vizExpandChildren(n.id));
  vizHideAllMenus();
}

function vizLinkCtx(e, linkId) {
  e.preventDefault();
  e.stopPropagation();
  vizHideAllMenus();
  viz.contextLinkId = linkId;
  const menu = document.getElementById('viz-link-ctx');
  if (!menu) return;
  const link = viz.links.find(l => l.id === linkId);
  const lockBtn = menu.querySelector('[data-action="toggle-lock"]');
  if (lockBtn && link) lockBtn.innerHTML = `<i data-lucide="${link.locked ? 'unlock' : 'lock'}"></i> ${link.locked ? 'Unlock' : 'Lock'}`;
  const labelAction = document.getElementById('viz-link-label-action');
  if (labelAction && link) labelAction.textContent = link.label ? 'Edit the label' : 'Add a label';
  menu.querySelectorAll('.viz-color-swatch').forEach(sw => {
    sw.classList.toggle('active', sw.dataset.color === (link?.color || ''));
  });
  lucide.createIcons({ root: menu });
  vizPositionMenu(menu, e.clientX, e.clientY);
}

function vizCtxToggleLock() {
  if (viz.contextLinkId) vizToggleLinkLock(viz.contextLinkId);
  vizHideAllMenus();
}

function vizCtxDeleteLink() {
  if (viz.contextLinkId) vizDeleteLink(viz.contextLinkId);
  vizHideAllMenus();
}

function vizCtxRenameNode() {
  vizHideAllMenus();
  if (!viz.contextNodeId) return;
  const node = viz.nodes.find(n => n.id === viz.contextNodeId);
  if (!node) return;
  showInputDialog('Rename Node', null, 'Name', node.label, (newLabel) => {
    node.label = newLabel.trim();
    if (node.dataId && node.type === 'folder') {
      const folder = state.nodes.find(n => n.id === node.dataId);
      if (folder) { folder.name = node.label; saveData(); }
    }
    vizRenderCanvas();
    vizRenderContentPane();
    vizSave();
  });
}

function vizCtxEditLinkColor(color) {
  vizPushUndo();
  if (!viz.contextLinkId) return;
  const link = viz.links.find(l => l.id === viz.contextLinkId);
  if (link) {
    link.color = color;
    vizRenderCanvas();
    vizSave();
  }
  vizHideAllMenus();
}

function vizCtxSetLinkArrow(type) {
  if (!viz.contextLinkId) return;
  const link = viz.links.find(l => l.id === viz.contextLinkId);
  if (link) {
    link.arrowType = type;
    vizRenderCanvas();
    vizSave();
  }
  vizHideAllMenus();
}

/**
 * Highlight the canvas nodes matching a query.
 *
 * This used to call vizRenderCanvas(), which tore down and rebuilt every node
 * in the graph — 54 ms — to change two CSS classes. It toggles the classes.
 */
function vizSearchNodes(query) {
  if (viz.activeModule === 'brain') {
    brainSearchNodes(query);
    const cb = document.getElementById('viz-search-clear');
    if (cb) cb.classList.toggle('hidden', !query);
    return;
  }
  viz.searchQuery = (query || '').toLowerCase().trim();
  const clearBtn = document.getElementById('viz-search-clear');
  if (clearBtn) clearBtn.classList.toggle('hidden', !viz.searchQuery);

  const scopes = vizGetVisibleScopes();
  viz.highlightedNodeIds = new Set();
  if (viz.searchQuery) {
    viz.nodes.forEach(n => {
      if (!scopes.includes(n.scope)) return;
      if ((n.label || '').toLowerCase().includes(viz.searchQuery)) viz.highlightedNodeIds.add(n.id);
    });
  }
  if (typeof _vizNodeEls !== 'undefined') {
    _vizNodeEls.forEach((el, id) => {
      const node = viz.nodes.find(n => n.id === id);
      const hit = viz.highlightedNodeIds.has(id);
      el.classList.toggle('viz-search-match', !!(viz.searchQuery && hit));
      el.classList.toggle('viz-search-dim', !!(viz.searchQuery && !hit && node && node.type !== 'root'));
    });
  }
  const empty = document.getElementById('viz-canvas-empty');
  if (empty) vizPaintEmptyState(empty, vizVisibleGraph());
}

function vizClearSearch() {
  const inp = document.getElementById('viz-search-input');
  if (inp) inp.value = '';
  clearTimeout(_vizSearchTimer);
  // In Brain the box filters the VERSION LIST (vizPaneSearch → brainSearchSidebar).
  // Clearing it only reset the canvas highlight, so the box went empty while the
  // list stayed filtered by a word that was no longer written anywhere.
  if (viz.activeModule === 'brain') {
    brainSearchSidebar(''); brainSearchNodes('');
    const cb = document.getElementById('viz-search-clear');
    if (cb) cb.classList.add('hidden');
    return;
  }
  viz.paneQuery = '';
  vizRenderContentPane();
  vizSearchNodes('');
}

/**
 * The pane's search box: it filters the sidebar list AND highlights the canvas.
 *
 * It used to do both by calling vizRenderContentPane twice (once here, once
 * inside vizSearchNodes) and then a full canvas rebuild — 70 ms for a single
 * keystroke, with no debounce, so a six-letter query was six of those.
 */
let _vizSearchTimer = null;

function vizPaneSearch(q) {
  clearTimeout(_vizSearchTimer);
  const value = q || '';
  _vizSearchTimer = setTimeout(() => {
    if (viz.activeModule === 'brain') {
      // Brain: the canvas list keeps canvases whose name or notes match, and the
      // notes that match light up on the canvas (Enter steps through them).
      if (typeof brainSearchSidebar === 'function') brainSearchSidebar(value);
      if (typeof brainSearchNodes === 'function') brainSearchNodes(value);
      const cb = document.getElementById('viz-search-clear');
      if (cb) cb.classList.toggle('hidden', !value);
      return;
    }
    viz.paneQuery = value;
    vizRenderContentPane();
    vizSearchNodes(value);
  }, 150);
}

/** Keys in the search box: Enter / Shift+Enter step through Brain's matches, Esc clears. */
function vizSearchKey(e) {
  if (e.key === 'Escape') {
    if (e.target.value) { e.preventDefault(); e.stopPropagation(); vizClearSearch(); }
    else e.target.blur();
    return;
  }
  if (e.key !== 'Enter' || viz.activeModule !== 'brain' || e.isComposing) return;
  e.preventDefault();
  // A query typed in the last 150 ms has not reached the canvas yet.
  if ((brain.searchQuery || '') !== (e.target.value || '').toLowerCase().trim()) {
    clearTimeout(_vizSearchTimer);
    brainSearchSidebar(e.target.value);
    brainSearchNodes(e.target.value);
  }
  brainSearchJump(e.shiftKey ? -1 : 1);
}

/** Double-click a program/snippet/notebook node to open its detail card. */
function vizNodeDblClick(e, nodeId) {
  e.stopPropagation();
  if (viz.linkModeEnabled || viz.linkingFrom) return;
  const node = viz.nodes.find(n => n.id === nodeId);
  if (!node || !['challenge', 'snippet', 'notebook'].includes(node.type)) return;
  // Same fog test the single-click path uses: the class on the rendered node.
  const nodeEl = e.target.closest('.viz-node');
  if (nodeEl && nodeEl.classList.contains('viz-fog-of-war')) { vizHideNodePopup(); return; }
  viz.selectedNodeId = nodeId;
  vizShowNodePopup(node, e.clientX, e.clientY);
}

function vizShowNodePopup(node, x, y) {
  const popup = document.getElementById('viz-node-details-popup');
  if (!popup) return;
  vizHideAllMenus();

  viz.popupTargetNode = node;
  document.getElementById('viz-popup-title').textContent = node.label;

  const typeBadge = document.getElementById('viz-popup-type-badge');
  if (typeBadge) {
    const typeLabels = { challenge: 'Program', snippet: 'Snippet', notebook: 'Notebook' };
    typeBadge.textContent = typeLabels[node.type] || node.type || '';
  }

  const actionsEl = document.getElementById('viz-popup-actions');
  if (actionsEl) {
    const act = (fn, icon, title, color) =>
      `<button class="btn btn-ghost btn-sm" onclick="${fn}" title="${title}" aria-label="${title}" style="padding:0.25rem;"><i data-lucide="${icon}" style="width:16px;height:16px;color:${color};"></i></button>`;
    let btns = '';
    if (node.type === 'challenge') {
      btns = act('vizPopupPlay()', 'play', 'Practice', 'var(--color-success)')
        + act('vizPopupEdit()', 'edit-2', 'Edit', 'var(--color-primary)');
    } else if (node.type === 'snippet') {
      btns = act('vizPopupPlay()', 'eye', 'View in Library', 'var(--color-success)');
    } else if (node.type === 'notebook') {
      btns = act('vizPopupPlay()', 'play', 'Open Notebook', 'var(--color-success)')
        + act('vizPopupEdit()', 'edit-2', 'Edit Notebook', 'var(--color-primary)');
    }
    // Two things the map could do and never offered from the card it opens.
    btns += act('vizPopupFocus()', 'crosshair', 'Show only what is near this', 'var(--text-secondary)')
      + act('vizPopupReveal()', 'list-tree', 'Find in the list', 'var(--text-secondary)');
    actionsEl.innerHTML = btns;
  }

  const statsEl = document.getElementById('viz-popup-stats');
  if (statsEl) {
    if (node.type === 'challenge' && node.dataId) {
      const h = vizHistoryIndex().get(node.dataId) || { n: 0, perfect: 0, best: null, last: 0 };
      statsEl.innerHTML = `
        <div class="viz-popup-stat"><span class="viz-popup-stat-val">${h.n}</span><span class="viz-popup-stat-label">Attempts</span></div>
        <div class="viz-popup-stat"><span class="viz-popup-stat-val" style="color:var(--color-success)">${h.perfect}</span><span class="viz-popup-stat-label">Perfect</span></div>
        <div class="viz-popup-stat"><span class="viz-popup-stat-val" style="color:var(--color-warning)">${h.n ? h.best + '%' : '—'}</span><span class="viz-popup-stat-label">Best</span></div>
      `;
      statsEl.style.display = 'flex';
    } else {
      statsEl.style.display = 'none';
    }
  }

  vizPaintPrereqs(node);

  lucide.createIcons({ root: popup });

  // Measure popup size by showing it offscreen first
  popup.style.left = '-9999px';
  popup.style.top = '-9999px';
  popup.classList.remove('hidden');

  const popupW = popup.offsetWidth || 300;
  const popupH = popup.offsetHeight || 320;
  const pad = 8;
  let popupLeft = x + 12;
  // Open beside the pointer, and flip to the other side rather than sliding to
  // the screen edge — sliding is what made it feel detached from the click.
  let popupTop = y - 12;
  if (popupLeft + popupW > window.innerWidth - pad) popupLeft = x - popupW - 12;
  if (popupTop + popupH > window.innerHeight - pad) popupTop = y - popupH + 12;
  popupLeft = Math.max(pad, Math.min(popupLeft, window.innerWidth - popupW - pad));
  popupTop = Math.max(pad, Math.min(popupTop, window.innerHeight - popupH - pad));

  popup.style.left = popupLeft + 'px';
  popup.style.top = popupTop + 'px';
}

/**
 * The prerequisites section.
 *
 * It used to render one row for EVERY other node on the canvas — 146 of them
 * on the starter pack, 5,445 px of scrolling inside a 160 px box, with no
 * search and no ordering, and it offered snippets as prerequisites for
 * notebooks. What belongs here is the prerequisites that are actually set,
 * plus a way to add one.
 */
function vizPaintPrereqs(node, filter) {
  const list = document.getElementById('viz-popup-locks-list');
  if (!list) return;
  const q = (filter === undefined ? (document.getElementById('viz-prereq-search') || {}).value : filter) || '';
  const query = q.trim().toLowerCase();

  const setIds = new Set();
  viz.links.forEach(l => {
    if (!l.locked) return;
    if (l.to === node.id) setIds.add(l.from);
    else if (l.from === node.id) setIds.add(l.to);
  });

  const row = (n, on) => `
    <div class="viz-prereq-row${on ? ' is-on' : ''}" onclick="vizPopupToggleLock('${n.id}')" role="button" tabindex="0"
         title="${on ? 'Remove this prerequisite' : 'Require this first'}">
      <i data-lucide="${VIZ_NODE_ICONS[n.type] || 'file'}" class="viz-prereq-icon"></i>
      <span class="viz-prereq-name">${escapeHTML(n.label)}</span>
      <i data-lucide="${on ? 'check' : 'plus'}" class="viz-prereq-mark"></i>
    </div>`;

  const set = viz.nodes.filter(n => setIds.has(n.id));
  // Candidates are programs in the SAME library — a snippet was never a
  // sensible prerequisite for a notebook, and a folder is not one at all.
  const candidates = query
    ? viz.nodes.filter(n => n.id !== node.id && !setIds.has(n.id)
      && n.scope === node.scope && ['challenge', 'snippet', 'notebook'].includes(n.type)
      && (n.label || '').toLowerCase().includes(query)).slice(0, 12)
    : [];

  list.innerHTML =
    (set.length ? set.map(n => row(n, true)).join('') : '<div class="viz-prereq-empty">Nothing required yet.</div>')
    + (candidates.length ? '<div class="viz-prereq-sep"></div>' + candidates.map(n => row(n, false)).join('') : '')
    + (query && !candidates.length ? '<div class="viz-prereq-empty">No match in this library.</div>' : '');
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: list });

  const search = document.getElementById('viz-prereq-search');
  if (search) search.value = q;
}

function vizPrereqSearch(v) {
  if (viz.popupTargetNode) vizPaintPrereqs(viz.popupTargetNode, v);
}

function vizPopupFocus() {
  if (!viz.popupTargetNode) return;
  viz.selectedNodeId = viz.popupTargetNode.id;
  vizHideNodePopup();
  viz.focusNodeId = viz.selectedNodeId;
  if (!viz.focusHops) viz.focusHops = 2;
  vizSave();
  vizSyncFocusBtn();
  vizRenderCanvas();
  setTimeout(() => vizCenterCanvas(), 30);
}

function vizPopupReveal() {
  if (!viz.popupTargetNode) return;
  const id = viz.popupTargetNode.dataId;
  vizHideNodePopup();
  vizRevealInTree(id);
}

function vizHideNodePopup() {
  const popup = document.getElementById('viz-node-details-popup');
  if (popup) popup.classList.add('hidden');
  viz.popupTargetNode = null;
}

/* Practice started from Visualize -- a card on the map, a tree row -- comes back
   to Visualize when the attempt ends, as a Brain note's Play does
   (brainReturnArmFrom, brain-libref.js); started in the library, it goes back
   to the library. */
function vizPracticeProgram(id) {
  if (typeof brainReturnArmFrom === 'function') brainReturnArmFrom('coding');
  if (typeof promptTimer === 'function') { promptTimer(id); return; }
  setSessionParam('practiceChallenge', id);
  const c = (state.challenges || []).find(ch => ch.id === id);
  if (c && c.variants && c.variants.length > 0) setSessionParam('practiceVariant', c.variants[0].id);
  setSessionParam('timeLimit', 0);
  spaNavigate('practice');
}

function vizOpenSet(id) {
  if (typeof brainReturnArmFrom === 'function') brainReturnArmFrom('coding');
  // Through the same launcher the library uses, so the timer prompt and
  // the autosave rules are the ones you already know.
  if (typeof startCodingSet === 'function') { startCodingSet(id); return; }
  clearSessionParam('psetAutosave');
  setSessionParam('activeCodingSet', id);
  setSessionParam('codingSetTimeLimit', 0);
  spaNavigate('practice-set');
}

function vizPopupPlay() {
  if (!viz.popupTargetNode || !viz.popupTargetNode.dataId) return;
  const node = viz.popupTargetNode;

  vizHideNodePopup();

  if (node.type === 'challenge') {
    vizPracticeProgram(node.dataId);
  } else if (node.type === 'snippet') {
    spaNavigate('study');
  } else if (node.type === 'notebook') {
    if (typeof brainReturnArmFrom === 'function') brainReturnArmFrom('notes');
    setSessionParam('activeNotebook', node.dataId);
    setSessionParam('notebookTimeLimit', 0);
    spaNavigate('notes-practice');
  }
}

function vizPopupEdit() {
  if (!viz.popupTargetNode || !viz.popupTargetNode.dataId) return;
  const node = viz.popupTargetNode;
  const modal = document.getElementById('viz-admin-modal');
  if (!modal) return;

  const titleEl = document.getElementById('viz-modal-form-title');
  const bodyEl = document.getElementById('viz-admin-modal-body');
  if (!bodyEl) return;

  vizHideNodePopup();

  if (node.type === 'challenge') {
    if (titleEl) titleEl.innerHTML = '<i data-lucide="edit-3" style="color:var(--color-primary);"></i> Edit Program';
    bodyEl.innerHTML = getAdminFormHTML();
    modal.classList.remove('hidden');
    lucide.createIcons({ root: modal });
    setTimeout(() => {
      const formEl = bodyEl.querySelector('#admin-form-container');
      if (formEl) formEl.classList.remove('hidden');
      if (typeof window.currentAdminMode === 'undefined') window.currentAdminMode = 'practice';
      window.currentAdminMode = 'practice';
      if (typeof openAdminForm === 'function') openAdminForm(node.dataId);
    }, 50);
  } else if (node.type === 'notebook') {
    if (titleEl) titleEl.innerHTML = '<i data-lucide="book" style="color:var(--color-primary);"></i> Edit Notebook';
    if (typeof getNotebookFormHTML === 'function') {
      bodyEl.innerHTML = getNotebookFormHTML();
      modal.classList.remove('hidden');
      lucide.createIcons({ root: modal });
      setTimeout(() => {
        if (typeof openNotebookForm === 'function') openNotebookForm(node.dataId);
        const saveBtn = document.getElementById('save-notebook-btn');
        if (saveBtn) {
          saveBtn.onclick = function () {
            if (typeof saveNotebookForm === 'function') {
              const ok = saveNotebookForm();
              if (ok !== false) {
                vizCloseAdminModal();
                vizRenderContentPane();
              }
            }
          };
        }
      }, 60);
    } else {
      if (typeof setSessionParam === 'function') setSessionParam('adminActiveTab', 'notebooks');
      spaNavigate('admin');
    }
  } else {
    spaNavigate('admin');
  }
}

function vizCloseAdminModal() {
  const modal = document.getElementById('viz-admin-modal');
  if (modal) modal.classList.add('hidden');
  if (typeof closeAdminForm === 'function') closeAdminForm();
  if (typeof closeNotebookForm === 'function') closeNotebookForm();
  vizRenderCanvas();
}

function vizPopupToggleLock(otherNodeId) {
  if (!viz.popupTargetNode) return;
  const currentId = viz.popupTargetNode.id;

  const existingLinkIdx = viz.links.findIndex(l => l.locked && ((l.from === otherNodeId && l.to === currentId) || (l.to === otherNodeId && l.from === currentId)));

  if (existingLinkIdx >= 0) {
    viz.links.splice(existingLinkIdx, 1);
  } else {
    viz.links.push({
      id: generateId(),
      from: otherNodeId,
      to: currentId,
      locked: true
    });
  }
  vizRenderCanvas();
  vizSave();

  const popup = document.getElementById('viz-node-details-popup');
  if (popup && !popup.classList.contains('hidden')) {
    vizShowNodePopup(viz.popupTargetNode, parseFloat(popup.style.left) - 20, parseFloat(popup.style.top));
  }
}

function vizToggleFlowyDrag() {
  viz.flowyDragEnabled = !viz.flowyDragEnabled;
  vizSyncMoreMenu();
  vizSave();
}

function vizToggleColorMode() {
  viz.colorModeEnabled = !viz.colorModeEnabled;
  if (viz.colorModeEnabled && viz.selectMode) vizToggleSelectMode(false);
  if (viz.colorModeEnabled) vizClosePopups('viz-color-mode-popup');

  // Turn off link mode for the currently active module
  if (viz.colorModeEnabled) {
    if (viz.activeModule === 'brain') {
      if (typeof brain !== 'undefined' && brain.linkModeEnabled && typeof brainToggleLinkMode === 'function') brainToggleLinkMode();
    } else {
      if (viz.linkModeEnabled) vizToggleLinkMode();
    }
  }

  const btn = document.getElementById('viz-color-toggle-btn');
  if (btn) {
    btn.classList.toggle('is-active', viz.colorModeEnabled);
    btn.classList.add('viz-state-color');
    btn.style.color = '';
    if (!viz.colorModeEnabled) {
      btn.style.borderColor = '';
      btn.style.boxShadow = '';
      const linkBtn = document.getElementById('viz-link-toggle-btn');
      if (linkBtn) { linkBtn.style.borderColor = ''; linkBtn.style.boxShadow = ''; }
    } else if (viz.colorPaintColor) {
      // Re-apply the paint color tint when turning on
      vizSetPaintColor(viz.colorPaintColor);
    }
  }
  const popup = document.getElementById('viz-color-mode-popup');
  if (popup) popup.classList.toggle('hidden', !viz.colorModeEnabled);
  if (btn) btn.setAttribute('aria-pressed', String(!!viz.colorModeEnabled));
  const container = document.getElementById('viz-canvas-container');
  if (container) container.classList.toggle('color-paint-mode', viz.colorModeEnabled);
  vizSave();
}

function vizSetPaintColor(color) {
  viz.colorPaintColor = color;
  document.querySelectorAll('#viz-color-mode-popup .viz-color-swatch').forEach(sw => {
    sw.classList.toggle('active', sw.dataset.color === (color || ''));
  });
  const colorMap = { red: '#ef4444', orange: '#f97316', copper: '#dd8448', yellow: '#eab308', green: '#22c55e', blue: '#3b82f6', purple: '#a855f7', pink: '#ec4899', cyan: '#06b6d4', white: '#ffffff', softwhite: '#e2e8f0', black: '#000000', charcoal: '#131313' };
  const hex = color ? (colorMap[color] || (vizIsHexColor(color) ? color : '')) : '';
  // Tint both the color button and the link button with the selected paint color
  const colorBtn = document.getElementById('viz-color-toggle-btn');
  const linkBtn = document.getElementById('viz-link-toggle-btn');
  if (viz.colorModeEnabled && hex) {
    if (colorBtn) { colorBtn.style.borderColor = hex; colorBtn.style.boxShadow = `0 0 0 2px ${hex}40`; }
    if (linkBtn) { linkBtn.style.borderColor = hex; linkBtn.style.boxShadow = `0 0 0 2px ${hex}40`; }
  } else {
    if (colorBtn) { colorBtn.style.borderColor = ''; colorBtn.style.boxShadow = ''; }
    if (linkBtn) { linkBtn.style.borderColor = ''; linkBtn.style.boxShadow = ''; }
  }
}

function vizToggleLinkTypeDropdown() {
  vizHideAllMenus();
  vizTogglePopup('viz-link-type-popup', () => {
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: document.getElementById('viz-link-type-popup') });
  });
}

/**
 * Which arrowhead a NEW link gets.
 *
 * This used to rewrite the button's innerHTML to an icon plus the word "Link",
 * so choosing anything other than the default turned an icon-only pill into a
 * labelled one — permanently wider, shifting every tool beside it. It swaps
 * the glyph and leaves the shape alone.
 */
/** @param {boolean} [restoring] drawing the saved choice on arrival: nothing to save. */
function vizSetLinkArrowType(type, restoring) {
  viz.defaultLinkArrowType = type;
  document.querySelectorAll('#viz-link-type-popup .viz-link-type-option').forEach(opt => {
    opt.classList.toggle('active', opt.dataset.type === type);
  });
  const popup = document.getElementById('viz-link-type-popup');
  if (popup) popup.classList.add('hidden');
  const linkBtn = document.getElementById('viz-link-toggle-btn');
  if (linkBtn) {
    const iconName = { 'arrow': 'link', 'double-arrow': 'arrow-left-right', 'none': 'minus' }[type] || 'link';
    const glyph = linkBtn.querySelector('i, svg');
    if (glyph) {
      const fresh = document.createElement('i');
      fresh.setAttribute('data-lucide', iconName);
      fresh.style.width = '12px';
      fresh.style.height = '12px';
      glyph.replaceWith(fresh);
      if (typeof lucide !== 'undefined') lucide.createIcons({ el: linkBtn });
    }
    const label = 'Link mode (L) — new links: ' + ({ 'arrow': 'arrow', 'double-arrow': 'double arrow', 'none': 'no arrow' }[type] || 'arrow');
    linkBtn.title = label;
    linkBtn.setAttribute('aria-label', label);
  }
  if (!restoring) vizSave();
}

function vizCtxChangeIcon() {
  if (!viz.contextNodeId) return;
  const node = viz.nodes.find(n => n.id === viz.contextNodeId);
  if (!node) return;
  vizHideAllMenus();

  if (typeof openIconPicker === 'function') {
    openIconPicker(node.icon || 'file').then(newIcon => {
      if (newIcon) {
        node.icon = newIcon;
        if (node.dataId && node.type === 'folder') {
          const folder = state.nodes.find(n => n.id === node.dataId);
          if (folder) { folder.icon = newIcon; saveData(); }
        }
        vizRenderCanvas();
        vizSave();
      }
    });
  }
}

function vizToggleGlobeMode() {
  viz.globeModeEnabled = !viz.globeModeEnabled;
  vizSyncMoreMenu();
  const container = document.getElementById('viz-canvas-container');
  if (container) container.classList.toggle('globe-mode', viz.globeModeEnabled);
  if (viz.activeModule === 'brain') brainRenderCanvas();
  else vizRenderCanvas();
  vizSave();
}

/** The refresh button: an explicit "sync from data", so here General DOES mean
 *  all three libraries — it just no longer happens merely by opening the page. */
function vizAutoPopulateForce() {
  vizAutoPopulate(vizGetVisibleScopes());
  vizRenderContentPane();
  vizRenderCanvas();
  setTimeout(() => vizCenterCanvas(), 50);
}

/* ── Pane header ───────────────────────────────────────────────
   The identity line, subtitle and stat chips, filled per module. The pane used
   to show only an uppercase word and a breadcrumb, so it read as a different
   kind of surface from the library panes it is a copy of. */

/** Show or hide the leaf rows, the same toggle the libraries have. */
function vizToggleTreeItems() {
  const hidden = localStorage.getItem('vizHideItems') !== 'true';
  localStorage.setItem('vizHideItems', hidden);
  const body = document.getElementById('viz-content-body');
  if (body) body.classList.toggle('hide-tree-items', hidden);
  const btn = document.getElementById('viz-toggle-items-btn');
  if (btn) {
    btn.innerHTML = `<i data-lucide="${hidden ? 'eye-off' : 'eye'}" id="viz-toggle-items-icon"></i>`;
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: btn });
  }
}

function _vizChip(stat, icon, value, label, cls, title) {
  return `<div class="mini-stat-chip${cls ? ' ' + cls : ''}" data-stat="${stat}" title="${escapeHTML(title || label)}">
    <i data-lucide="${icon}" style="width:12px;height:12px;"></i>
    <span class="mini-stat-value">${value}</span>
    <span class="mini-stat-label">${label}</span>
  </div>`;
}

/**
 * @param {object} o .label .icon .subtitle .chips (HTML)
 */
function vizPaintHeader(o) {
  const title = document.getElementById('viz-content-scope-label');
  const sub = document.getElementById('viz-header-stats');
  const icon = document.getElementById('viz-header-icon');
  const stats = document.getElementById('viz-mini-stats');
  if (title) title.textContent = o.label;
  if (sub) sub.textContent = o.subtitle;
  // Rebuild rather than re-point: lucide keeps the old class, so switching
  // modules stacked lucide-file-code + lucide-code + lucide-book-open.
  if (icon && icon.dataset.shown !== o.icon) {
    const wrap = icon.parentElement;
    icon.remove();
    wrap.insertAdjacentHTML('afterbegin', `<i data-lucide="${o.icon}" id="viz-header-icon" data-shown="${o.icon}"></i>`);
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: wrap });
    const fresh = document.getElementById('viz-header-icon');
    if (fresh) fresh.dataset.shown = o.icon;
  }
  // Only rebuild when the numbers actually changed. This is called on every
  // sidebar render, so expanding a folder used to tear down and re-create the
  // stat chips — a visible blink of the whole row for no change at all.
  if (stats && stats.__chipSig !== o.chips) {
    stats.__chipSig = o.chips;
    stats.innerHTML = o.chips || '';
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: stats });
  }
}

/**
 * Header for one of the library-backed modules.
 *
 * The chips used to be four inert numbers. They are filters now — the same
 * affordance the Browse filter row has, and the one everybody tries on a
 * number that sits next to a label.
 */
function vizUpdateHeaderStats() {
  const scopes = vizGetVisibleScopes();
  const multi = scopes.length > 1;
  const meta = vizModuleMeta(scopes[0]);
  let items = 0, folders = 0, favs = 0;
  const ids = new Set();
  scopes.forEach(sc => {
    const list = (typeof getItemsForScope === 'function' ? getItemsForScope(sc) : []) || [];
    items += list.length;
    favs += list.filter(x => x && x.favorite).length;
    folders += (state.nodes || []).filter(n => n.type === 'folder' && n.scope === sc).length;
    list.forEach(x => ids.add(x.id));
  });
  // Only the SELECTED libraries' items that are on the canvas, counted once
  // each — the node list spans every library, so a raw count ran past the total.
  const placedIds = new Set();
  (viz.nodes || []).forEach(n => { if (n.dataId && ids.has(n.dataId)) placedIds.add(n.dataId); });
  const placed = placedIds.size;
  const pct = items > 0 ? Math.min(100, Math.round((placed / items) * 100)) : 0;

  // With more than one library up, "On canvas 100%" is a restatement of
  // auto-populate rather than a statistic. What is worth counting is the thing
  // only a multi-library view can have: a link whose ends are in different ones.
  let lastChip;
  if (multi) {
    const scopeById = new Map((viz.nodes || []).map(n => [n.id, n.scope]));
    const cross = (viz.links || []).filter(l => {
      const a = scopeById.get(l.from), b = scopeById.get(l.to);
      return a && b && a !== b;
    }).length;
    lastChip = _vizChip('cross', 'link', cross, 'Cross-links', cross ? 'completed' : '',
      'Links joining two different libraries — drag a row onto a node to make one');
  } else {
    lastChip = `<div class="mini-stat-chip mini-progress-chip" data-stat="progress" title="${placed} of ${items} placed">
        <i data-lucide="trending-up" style="width:12px;height:12px;"></i>
        <span class="mini-bar-pct mini-stat-value">${pct}%</span>
        <div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%;"></div></div>
      </div>`;
  }

  const noun = multi ? 'item' : meta.noun;
  const icon = multi ? 'layers' : meta.headerIcon;
  const f = viz.paneFilter;
  vizPaintHeader({
    label: vizSurfaceLabel(),
    icon: icon,
    subtitle: multi
      ? `${items} items in ${scopes.length} libraries · ${folders} folders`
      : `${items} ${noun}${items !== 1 ? 's' : ''} across ${folders} folder${folders !== 1 ? 's' : ''}`,
    chips:
      _vizFilterChip('total', icon, items, 'Total', null, f, `Show every ${noun}`) +
      _vizFilterChip('placed', 'git-branch', placed, 'On canvas', 'placed', f, 'Only the items already placed on this canvas') +
      _vizFilterChip('fav', 'star', favs, 'Starred', 'starred', f, 'Only your favourites') +
      lastChip
  });
}

/** A stat chip that is also a filter toggle. */
function _vizFilterChip(stat, icon, value, label, filter, active, title) {
  const on = filter !== null && active === filter;
  const cls = 'mini-stat-chip viz-chip-filter' + (on ? ' is-on' : '') + (stat === 'placed' ? ' completed' : '');
  // The label is dropped in a narrow pane, so the number has to be able to
  // explain itself: both go in the tooltip and the accessible name.
  const full = value + ' ' + label + (title ? ' — ' + title : '');
  return `<button type="button" class="${cls}" data-stat="${stat}" title="${escapeHTML(full)}"
      aria-label="${escapeHTML(full)}"
      aria-pressed="${on}" onclick="vizTogglePaneFilter(${filter === null ? 'null' : "'" + filter + "'"})">
    <i data-lucide="${icon}" style="width:12px;height:12px;"></i>
    <span class="mini-stat-value">${value}</span>
    <span class="mini-stat-label">${label}</span>
  </button>`;
}

function vizTogglePaneFilter(filter) {
  viz.paneFilter = (viz.paneFilter === filter) ? null : filter;
  vizRenderContentPane();
}

/** Does a sidebar row survive the active chip filter? */
function vizPaneFilterAllows(item) {
  if (!viz.paneFilter) return true;
  if (viz.paneFilter === 'starred') return !!item.favorite;
  if (viz.paneFilter === 'placed') return viz.nodes.some(n => n.dataId === item.id);
  return true;
}

/** Brain's arrange menu. */
function brainToggleLayoutMenu() { vizTogglePopup('brain-layout-popup'); }

/** Brain's toolbar options only apply to Brain. */
function vizSyncModuleTools() {
  const isBrain = viz.activeModule === 'brain';
  const show = (id, on) => { const el = document.getElementById(id); if (el) el.classList.toggle('hidden', !on); };
  const showWrap = (id, on) => {
    const el = document.getElementById(id);
    if (el && el.parentElement) el.parentElement.classList.toggle('hidden', !on);
  };

  show('brain-only-tools', isBrain);
  show('brain-saved-chip', isBrain);
  show('brain-new-btn', isBrain);
  show('brain-activity-btn', isBrain);
  show('brain-todo-btn', isBrain);
  if (!isBrain && typeof brainActivityToggle === 'function') brainActivityToggle(false);   // its list is Brain's
  if (!isBrain && typeof brainTodoPanelToggle === 'function') brainTodoPanelToggle(false);
  // The library canvases own these four; Brain has its own arrangement menu
  // and no library scope to filter by.
  showWrap('viz-depth-btn', !isBrain);
  showWrap('viz-tint-btn', !isBrain);
  showWrap('viz-focus-btn', !isBrain);
  showWrap('viz-views-btn', !isBrain);

  const popup = document.getElementById('brain-layout-popup');
  if (popup && !isBrain) popup.classList.add('hidden');
  if (typeof vizPaintLegend === 'function') vizPaintLegend();
  if (typeof vizUpdateSelectionChip === 'function') vizUpdateSelectionChip();
  if (typeof vizSyncFocusBtn === 'function') vizSyncFocusBtn();
  if (typeof vizApplyMinimapVisibility === 'function') vizApplyMinimapVisibility();
  if (typeof vizSyncMoreMenu === 'function') vizSyncMoreMenu();
  // Build is Brain's alone; the toolbar's categories follow what is shown.
  if (typeof vizToolCatSync === 'function') vizToolCatSync();
}

/* ── The shortcuts, on request ────────────────────────────────
   These lived in a strip pinned to the bottom of the canvas: permanently in
   the way, permanently selectable, and still only half the list — P and Escape
   were never on it. Behind a button they can be complete, and the canvas gets
   its corner back. */

const VIZ_SHORTCUTS = {
  Keyboard: [
    [['F'], 'Fit the whole graph on screen'],
    [['G'], 'Show only what is near the selected node'],
    [['L'], 'Link mode — click two nodes to connect them'],
    [['P'], 'Force layout on or off'],
    [['/'], 'Jump to the search box'],
    [['+'], 'Zoom in'],
    [['−'], 'Zoom out'],
    [['Ctrl', 'A'], 'Select every node on the canvas'],
    [['Del'], 'Delete what is selected — asks first if it is a library record'],
    [['Esc'], 'Clear the focus, then the selection, then any open menu, then leave canvas only'],
    [['Ctrl', '\\'], 'Canvas only — hide everything but the canvas'],
    [['Ctrl', 'Z'], 'Undo']
  ],
  Mouse: [
    [['Drag'], 'Pan the canvas'],
    [['Shift', 'Drag'], 'Draw a selection box'],
    [['Shift', 'Click'], 'Add a node to the selection'],
    [['Scroll'], 'Zoom towards the pointer'],
    [['Pinch'], 'Zoom, on a touch screen'],
    [['Double-click'], 'Add a node where you clicked'],
    [['Right-click'], 'Node, link and canvas menus'],
    [['Drag map'], 'Scrub the view around the graph']
  ]
};

window.vizShowShortcuts = function () {
  let ov = document.getElementById('viz-shortcuts-modal');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'viz-shortcuts-modal';
    ov.className = 'modal-overlay';
    document.body.appendChild(ov);
  }
  ov.classList.remove('hidden');
  ov.style.opacity = '';

  const group = (name) => `
    <section class="vsk-group">
      <h3>${name}</h3>
      <dl>
        ${VIZ_SHORTCUTS[name].map(row => `
          <div class="vsk-row">
            <dt>${row[0].map(k => '<kbd>' + escapeHTML(k) + '</kbd>').join('')}</dt>
            <dd>${escapeHTML(row[1])}</dd>
          </div>`).join('')}
      </dl>
    </section>`;

  ov.innerHTML = `
    <div class="modal-content vsk-modal" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
      <div class="vsk-head">
        <h2><i data-lucide="keyboard"></i> Shortcuts</h2>
        <button class="btn btn-ghost vsk-close" onclick="vizCloseShortcuts()" aria-label="Close">
          <i data-lucide="x"></i>
        </button>
      </div>
      <div class="vsk-body">
        ${group('Keyboard')}
        ${group('Mouse')}
      </div>
    </div>`;

  ov.onclick = (e) => { if (e.target === ov) vizCloseShortcuts(); };
  document.addEventListener('keydown', _vizShortcutsKey, true);
  if (typeof lucide !== 'undefined') lucide.createIcons({ el: ov });
};

function _vizShortcutsKey(e) {
  if (e.key !== 'Escape') return;
  const ov = document.getElementById('viz-shortcuts-modal');
  if (!ov || ov.classList.contains('hidden')) return;
  // Escape also cancels linking and closes canvas menus, so it must stop here.
  e.stopPropagation();
  vizCloseShortcuts();
}

window.vizCloseShortcuts = function () {
  const ov = document.getElementById('viz-shortcuts-modal');
  document.removeEventListener('keydown', _vizShortcutsKey, true);
  if (ov) { ov.classList.add('hidden'); ov.innerHTML = ''; ov.onclick = null; }
};

/* ── The "More" menu, and the toggles that live in it ─────────
   Fog, globe, drag-along and the minimap are settings you change once and
   forget. They were four of the seventeen buttons competing for attention in
   a single flat toolbar row. */

function vizToggleMoreMenu() { vizTogglePopup('viz-more-popup', vizSyncMoreMenu); }

function vizSyncMoreMenu() {
  const set = (id, on) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('is-on', !!on);
    el.setAttribute('aria-pressed', String(!!on));
  };
  const isBrain = viz.activeModule === 'brain';
  // Fog of war reads the library's prerequisite rules; Brain has none, so the
  // row did nothing at all there.
  const fog = document.getElementById('viz-fog-toggle-btn');
  if (fog) fog.classList.toggle('hidden', isBrain);
  set('viz-fog-toggle-btn', viz.fogEnabled);
  set('viz-globe-toggle-btn', viz.globeModeEnabled);
  set('viz-flow-toggle-btn', viz.flowyDragEnabled);
  set('viz-minimap-btn', vizMinimapVisible());
}

/* The minimap could only be hidden from inside Brain, which is exactly where
   it gets in the way least. On a 375px screen it covers 16% of the canvas. */
const VIZ_MINIMAP_KEY = 'vizMinimapOn';

function vizMinimapVisible() {
  return localStorage.getItem(VIZ_MINIMAP_KEY) !== 'false';
}

function vizToggleMinimap() {
  const on = !vizMinimapVisible();
  try { localStorage.setItem(VIZ_MINIMAP_KEY, String(on)); } catch (e) { /* quota */ }
  vizApplyMinimapVisibility();
  vizSyncMoreMenu();
}

function vizApplyMinimapVisibility() {
  const el = document.getElementById('viz-minimap');
  if (el) el.classList.toggle('hidden', !vizMinimapVisible());
}

/* ── Node menu extras ─────────────────────────────────────── */

function vizCtxFocusHere() {
  const id = viz.contextNodeId;
  vizHideAllMenus();
  if (!id) return;
  viz.selectedNodeId = id;
  viz.focusNodeId = id;
  if (!viz.focusHops) viz.focusHops = 2;
  vizSave();
  vizSyncFocusBtn();
  vizRenderCanvas();
  setTimeout(() => vizCenterCanvas(), 30);
}

function vizCtxReveal() {
  const id = viz.contextNodeId;
  vizHideAllMenus();
  const node = viz.nodes.find(n => n.id === id);
  if (node) vizRevealInTree(node.dataId);
}

/* ── Link labels ──────────────────────────────────────────── */

function vizCtxLabelLink() {
  const id = viz.contextLinkId;
  vizHideAllMenus();
  if (!id) return;
  const link = viz.links.find(l => l.id === id);
  if (!link) return;
  showInputDialog('Label this link',
    'A word or two for what the connection means — "explains", "needs first", "harder version of".',
    'Label', link.label || '', (value) => {
      link.label = (value || '').trim();
      if (typeof _vizLinkSig !== 'undefined') _vizLinkSig = '';
      vizRenderCanvas();
      vizSave();
    });
}
