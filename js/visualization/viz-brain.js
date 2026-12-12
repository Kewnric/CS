/* ============================================================
   VIZ-BRAIN.JS — The Versioned Comment Brain System
   ============================================================ */

const brain = {
  versions: [],
  folders: [],
  activeVersionId: null,
  nodes: [],
  links: [],
  pan: { x: 0, y: 0 },
  zoom: 1,
  selectedNodeId: null,
  // The select tool's group (viz-select.js); selectedNodeId stays the one
  // note the single-note actions (edit, copy) use.
  selectedNodeIds: new Set(),
  marquee: null,
  linkingFrom: null,
  linkModeEnabled: false,
  draggingNode: null,
  dragOffset: { x: 0, y: 0 },
  isPanning: false,
  panStart: { x: 0, y: 0 },
  panStartOffset: { x: 0, y: 0 },
  contextPos: null,
  contextNodeId: null,
  contextLinkId: null,
  _ctxVersionId: null,
  _dragStartPos: null,
  _hasDragged: false,
  _undoStack: [],
  _redoStack: [],
  searchQuery: '',
  _highlightedIds: new Set(),
  _focusedParentId: null,
  // The directory notes opened from the version's own canvas down to the one
  // on screen (brain-dir.js). Empty: the version's own canvas is on screen.
  dirPath: [],
};

// (Removed BRAIN_STORAGE_KEY constant, using getBrainStorageKey() instead)

let _brainSaveFailed = false;

function brainSave() {
  try {
    storeSetJSON(getBrainStorageKey(), ({
      versions: brain.versions,
      folders: brain.folders,
      activeVersionId: brain.activeVersionId,
      // Collapsing the pseudo-folder wrote brain.rootOpen and then never saved
      // it, so it sprang back open on every reload.
      rootOpen: brain.rootOpen !== false,
    }));
    _brainSaveFailed = false;
  } catch (e) {
    // A failed write here used to be a console warning and nothing else, so a
    // full quota looked exactly like a successful save while the work was lost.
    console.warn('[Brain] save failed', e);
    if (!_brainSaveFailed && typeof toast === 'function') {
      toast('Could not save the brain — browser storage is full. Export a backup before you lose work.',
        { type: 'error', duration: 12000 });
    }
    _brainSaveFailed = true;
    const chip = document.getElementById('brain-saved-chip');
    if (chip) {
      chip.dataset.label = 'Not saved';
      chip.classList.remove('is-empty');
      chip.innerHTML = '<i data-lucide="alert-triangle" style="width:11px;height:11px;"></i><span class="brain-saved-text">Not saved</span>';
      if (typeof lucide !== 'undefined') lucide.createIcons({ root: chip });
    }
    return;
  }
  if (typeof scheduleCloudSave === 'function') scheduleCloudSave();
  if (typeof phoneFeedQueue === 'function') phoneFeedQueue();   // the phone app's task feed (phone-feed.js)
}

/* Reads compressed saves (store-codec.js); see storeCompactExisting. */
const BRAIN_READS_PACKED = true;

function brainLoad() {
  const raw = localStorage.getItem(getBrainStorageKey());
  if (!raw) return;
  try {
    const d = JSON.parse(storeDecode(raw));
    brain.versions = d.versions || [];
    brain.folders = d.folders || [];
    brain.activeVersionId = d.activeVersionId || null;
    brain.rootOpen = d.rootOpen !== false;
    // Countdowns are re-read from what was loaded (brain-tasks.js), after the
    // caller has put the canvas on screen.
    if (typeof brainTasksBoot === 'function') setTimeout(brainTasksBoot, 0);
  } catch (e) {
    console.warn('[Brain] load failed', e);
    // The next save would write an empty brain over it; keep a copy first.
    if (typeof storeSetAside === 'function') storeSetAside(getBrainStorageKey(), raw);
  }
}

function brainSaveCurrentVersion() {
  if (brain._batch || !brain.activeVersionId) return;
  const v = brain.versions.find(v => v.id === brain.activeVersionId);
  if (!v) return;
  // Inside a directory note the canvas on screen is that note's own (brain-dir.js).
  const into = brain.dirPath.length && typeof brainDirContainer === 'function' ? brainDirContainer(v) : v;
  if (!into) return;
  // Notes linked to a time object get a task of its length (brain-time.js),
  // before the copy is taken, so the timer is saved with the edit that set it.
  if (typeof brainTimeSync === 'function') brainTimeSync();
  // Made and last-edited dates, by comparing with the copy about to be replaced (brain-dates.js).
  if (typeof brainDatesStamp === 'function') brainDatesStamp(into, v, brain.nodes, brain.links);
  into.nodes = JSON.parse(JSON.stringify(brain.nodes.map(n => {
    const { _resizeObserver, ...rest } = n;   // strip anything an older build left
    return rest;
  })));
  into.links = JSON.parse(JSON.stringify(brain.links));
  into.pan = { ...brain.pan };
  into.zoom = brain.zoom;
  brainSave();
  brainMarkSaved();
  if (typeof brainTodoPanelRefresh === 'function') brainTodoPanelRefresh();   // the Tasks panel follows edits (brain-todo.js)
}

function brainSwitchVersion(id) {
  brainSaveCurrentVersion();
  brain._undoStack = [];
  brain._redoStack = [];
  brainPaintUndoButtons();
  const v = brain.versions.find(v => v.id === id);
  if (!v) return;
  // A canvas opens at its top level. With the undo history gone, nothing can
  // bring back a deleted directory note any more, so its canvases go too.
  const left = brain.versions.find(x => x.id === brain.activeVersionId);
  brain.dirPath = [];
  if (typeof brainDirPrune === 'function') { brainDirPrune(left); brainDirPrune(v); }
  brain.activeVersionId = id;
  brain.nodes = JSON.parse(JSON.stringify(v.nodes || []));
  brain.links = JSON.parse(JSON.stringify(v.links || []));
  brain.pan = v.pan ? { ...v.pan } : { x: 0, y: 0 };
  brain.zoom = v.zoom || 1;
  brain.selectedNodeId = null;
  brain.linkingFrom = null;
  brain.linkModeEnabled = false;
  brain._searchAt = -1;
  v.openedAt = Date.now();          // for the tooltip; it no longer moves the row
  brainSave();
  brainClearObservers();
  brainStopSavedTicker();
  brainRenderSidebar();
  brainRenderCanvas();
  setTimeout(() => brainUpdateMinimap(), 50);
}

function brainCreateVersion(folderId) {
  showInputDialog('New Canvas', null, 'Canvas name', 'New Canvas', (name) => {
    const clean = (name || '').trim() || 'Untitled canvas';   // never a blank row
    const id = 'bv_' + generateId();
    brain.versions.push({ id, name: clean, folderId: folderId || null, nodes: [], links: [], pan: { x: 0, y: 0 }, zoom: 1,
      createdAt: Date.now(), updatedAt: Date.now() });
    brainSave();
    brainRenderSidebar();
    if (!brain.activeVersionId) brainSwitchVersion(id);
  });
}

function brainDeleteVersion(id) {
  const v = brain.versions.find(x => x.id === id);
  if (!v) return;
  const go = () => {
    // Keep the whole record and its position so Undo is exact. This was the
    // only destructive action in the app with no way back.
    const at = brain.versions.indexOf(v);
    const snapshot = JSON.parse(JSON.stringify(v));
    const wasActive = brain.activeVersionId === id;
    brain.versions = brain.versions.filter(x => x.id !== id);
    if (wasActive) {
      brain.activeVersionId = null;
      brain.dirPath = [];
      brain.nodes = []; brain.links = [];
      brain.pan = { x: 0, y: 0 }; brain.zoom = 1;
    }
    brainSave(); brainRenderSidebar(); brainRenderCanvas();
    if (typeof toast === 'function') {
      toast(`Deleted “${snapshot.name}”.`, {
        type: 'info', duration: 8000,
        action: { label: 'Undo', onClick: () => {
          brain.versions.splice(Math.min(at, brain.versions.length), 0, snapshot);
          brainSave();
          if (wasActive) brainSwitchVersion(snapshot.id); else brainRenderSidebar();
        } }
      });
    }
  };
  if (typeof showConfirm === 'function') {
    showConfirm('Delete version?', `Delete “${v.name}”? You can undo this from the toast that follows.`, go);
  } else { go(); }
}

function brainRenameVersion(id) {
  const v = brain.versions.find(v => v.id === id);
  if (!v) return;
  showInputDialog('Rename Version', null, 'Version name', v.name, (name) => {
    const was = v.name;
    v.name = (name || '').trim() || v.name;
    if (v.name !== was) v.updatedAt = Date.now();
    brainSave(); brainRenderSidebar(); brainUpdateCanvasToolbar();
  });
}

function brainDuplicateVersion(id) {
  const src = brain.versions.find(v => v.id === id);
  if (!src) return;
  const newId = 'bv_' + generateId();
  // A second duplicate used to produce a second "(Copy)" with the same name.
  const base = src.name.replace(/\s*\(Copy(?: \d+)?\)$/, '');
  let name = base + ' (Copy)';
  for (let n = 2; brain.versions.some(v => v.name === name); n++) name = `${base} (Copy ${n})`;
  brain.versions.push({
    id: newId, name: name, folderId: src.folderId,
    order: (typeof src.order === 'number' ? src.order : 0) + 0.5,   // right under its source
    nodes: JSON.parse(JSON.stringify(src.nodes || [])),
    links: JSON.parse(JSON.stringify(src.links || [])),
    pan: { ...src.pan }, zoom: src.zoom,
    ...(src.dirs ? { dirs: JSON.parse(JSON.stringify(src.dirs)) } : {}),   // its directories' canvases
    createdAt: Date.now(), updatedAt: Date.now(),   // a new canvas; its notes keep their own dates
  });
  brainSave(); brainRenderSidebar();
}

function brainCreateFolder(parentId) {
  showInputDialog('New Folder', null, 'Folder name', 'New Folder', (name) => {
    const id = 'bf_' + generateId();
    brain.folders.push({ id, name: (name || '').trim() || 'Untitled folder', parentId: parentId || null, collapsed: false,
      createdAt: Date.now(), updatedAt: Date.now() });
    brainSave(); brainRenderSidebar();
  });
}

function brainDeleteFolder(id) {
  const f = brain.folders.find(x => x.id === id);
  if (!f) return;
  const kids = brain.folders.filter(c => c.parentId === id).length +
               brain.versions.filter(v => v.folderId === id).length;
  const go = () => {
    const parent = f.parentId || null;
    // Snapshotted before the move so Undo can put the folder back and return
    // everything that was inside it, the way brainDeleteVersion does.
    const at = brain.folders.indexOf(f);
    const snapshot = JSON.parse(JSON.stringify(f));
    const movedFolders = brain.folders.filter(c => c.parentId === id).map(c => c.id);
    const movedVersions = brain.versions.filter(v => v.folderId === id).map(v => v.id);
    // Child FOLDERS were left pointing at a folder that no longer exists, so
    // they and everything under them vanished from the tree for good. Both
    // kinds move up to the deleted folder's own parent.
    brain.folders.forEach(c => { if (c.parentId === id) c.parentId = parent; });
    brain.versions.forEach(v => { if (v.folderId === id) v.folderId = parent; });
    brain.folders = brain.folders.filter(x => x.id !== id);
    brainSave(); brainRenderSidebar();
    if (typeof toast === 'function') {
      toast('Deleted \u201c' + snapshot.name + '\u201d.', {
        type: 'info', duration: 8000,
        action: { label: 'Undo', onClick: () => {
          brain.folders.splice(Math.min(at, brain.folders.length), 0, snapshot);
          movedFolders.forEach(cid => {
            const c = brain.folders.find(x => x.id === cid);
            if (c) c.parentId = id;
          });
          movedVersions.forEach(vid => {
            const v = brain.versions.find(x => x.id === vid);
            if (v) v.folderId = id;
          });
          brainSave(); brainRenderSidebar();
        } }
      });
    }
  };
  const where = f.parentId ? 'the folder above' : 'the top level';
  if (typeof showConfirm === 'function') {
    showConfirm('Delete folder?',
      kids ? `Delete “${f.name}”? The ${kids} item${kids !== 1 ? 's' : ''} inside move to ${where}.`
           : `Delete “${f.name}”?`, go);
  } else { go(); }
}

function brainRenameFolder(id) {
  const f = brain.folders.find(f => f.id === id);
  if (!f) return;
  showInputDialog('Rename Folder', null, 'Folder name', f.name, (name) => {
    const was = f.name;
    f.name = (name || '').trim() || f.name;
    if (f.name !== was) f.updatedAt = Date.now();
    brainSave(); brainRenderSidebar();
  });
}

/**
 * @param {string} id folder id, or '__root__' for the loose-versions row
 * @param {Event} [e] the chevron's click. The row and the chevron both toggle,
 *   so without stopping propagation here the two fired in turn and cancelled
 *   each other out — the folder never opened.
 */
function brainToggleFolder(id, e) {
  if (e) { e.stopPropagation(); e.preventDefault(); }
  let open;
  if (id === '__root__') {          // the loose-versions pseudo-folder
    brain.rootOpen = brain.rootOpen === false;
    open = brain.rootOpen;
  } else {
    const f = brain.folders.find(f => f.id === id);
    if (!f) return;
    f.collapsed = !f.collapsed;
    open = !f.collapsed;
  }
  // Opening a folder closes the ones beside it, as in the Coding Library.
  let repaint = false;
  if (open) _brainCloseSiblings(id).forEach(sib => { if (!brainSetFolderOpen(sib, false)) repaint = true; });
  brainSave();
  // Flip the classes on the rows that are already there. Re-rendering the pane
  // threw the .tree-children element away in the same frame, so the
  // grid-template-rows transition never got to run and the header's stat chips
  // were rebuilt on every toggle — a visible blink. This is what the library
  // trees do (see toggleBrowseExpand).
  if (!brainSetFolderOpen(id, open) || repaint) brainRenderSidebar();
  else brainRenderSidebar({ recordOnly: true });   // the DOM changed by hand
}

/**
 * Close the folders beside one: same parent, and at the top level the
 * Uncategorized pseudo-folder too (the library's accordion, setNodeExpanded).
 * Ancestors are never siblings, so the open path stays open. A closed folder
 * keeps what is open inside it. Returns the ids it closed.
 */
function _brainCloseSiblings(id, keep) {
  const parent = id === '__root__' ? null : ((brain.folders.find(f => f.id === id) || {}).parentId || null);
  const closed = [];
  brain.folders.forEach(f => {
    if (f.id === id || (keep && keep.has(f.id)) || (f.parentId || null) !== parent || f.collapsed) return;
    f.collapsed = true;
    closed.push(f.id);
  });
  if (!parent && id !== '__root__' && brain.rootOpen !== false && !(keep && keep.has('__root__'))) {
    brain.rootOpen = false;
    closed.push('__root__');
  }
  return closed;
}

/**
 * Apply an expanded/collapsed state to a folder row that is already on screen.
 * @returns {boolean} false when the row isn't rendered and a redraw is needed
 */
function brainSetFolderOpen(id, open) {
  const body = document.getElementById('viz-content-body');
  if (!body) return false;
  const sel = (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(id) : id;
  const nodeEl = body.querySelector(`.tree-node[data-node-id="${sel}"]`);
  if (!nodeEl) return false;
  const kids = nodeEl.querySelector(':scope > .tree-children');
  if (!kids) return false;
  const row = nodeEl.querySelector(':scope > .tree-node-row');
  const chev = row && row.querySelector('.tree-node-chevron');
  kids.classList.toggle('collapsed', !open);
  if (chev) chev.classList.toggle('expanded', open);
  // Toggling in place used to leave the accessible state stale.
  if (row && row.hasAttribute('aria-expanded')) row.setAttribute('aria-expanded', String(open));
  // Clicking a Brain folder only opens it, so this is where its GIF banner starts.
  if (row && typeof folderBannerSyncPlay === 'function') folderBannerSyncPlay(row);
  return true;
}

/* ── Sidebar ───────────────────────────────────────────────────
   Brain used to draw its own rows with a hand-rolled `depth * 14px` indent, so
   it had no drag-and-drop, no ARIA, no shared menu and looked nothing like the
   library trees. It is a tree host now (see registerTreeHost below) and gets
   all of that from tree-dnd.js — the only Brain-specific part is where the data
   comes from, which the host's `data` adapter supplies.

   Creating things lives in the right-click menu and one compact header button,
   not in three full-width buttons stacked above the list. */

/* The tree is committed the way the library trees are (tree-dnd.js
   treeCommit), which is what gives it their animations. Its markup carries
   structure only: which canvas is open is a class put on afterwards, and the
   numbers that change while you work (a canvas's node and link count, when it
   was last opened) are painted after too. So opening another canvas leaves
   the rows in place and the highlight slides from one to the other, instead
   of every row being thrown away and drawn again already highlighted; a real
   change (adding, renaming, moving, deleting) rebuilds, and the rows fan in
   top to bottom. `recordOnly` re-records the markup without writing it, for
   the folder toggles that animate open and shut in place. */
function brainRenderSidebar(opts) {
  const recordOnly = !!(opts && opts.recordOnly);
  if (!recordOnly && typeof vizSyncModuleTools === 'function') vizSyncModuleTools();
  if (_brainSettleOrder()) brainSave();   // every canvas in a fixed place
  const body = document.getElementById('viz-content-body');
  const titleEl = recordOnly ? null : document.getElementById('viz-content-scope-label');
  const breadcrumbEl = recordOnly ? null : document.getElementById('viz-content-breadcrumb');
  if (!body) return;
  if (recordOnly && body.dataset.treeNs !== 'brain') return;

  const active = brain.versions.find(v => v.id === brain.activeVersionId);
  const nodeCount = active ? (active.nodes || []).length : 0;
  const linkCount = active ? (active.links || []).length : 0;
  if (recordOnly) { /* header untouched */ } else if (typeof vizPaintHeader === 'function') {
    vizPaintHeader({
      label: 'Brain',
      icon: 'brain-circuit',
      subtitle: `${brain.versions.length} version${brain.versions.length !== 1 ? 's' : ''} across ${brain.folders.length} folder${brain.folders.length !== 1 ? 's' : ''}`,
      chips:
        _vizChip('total', 'file-text', brain.versions.length, 'Versions', '', 'Saved brain versions') +
        _vizChip('folders', 'folder', brain.folders.length, 'Folders') +
        _vizChip('nodes', 'circle-dot', nodeCount, 'Nodes', 'completed', 'Nodes in the version you are viewing') +
        _vizChip('links', 'git-branch', linkCount, 'Links', '', 'Connections in the version you are viewing')
    });
  } else if (titleEl) {
    titleEl.textContent = 'Brain';
  }
  // The path to the open version's folder, or nothing at all. It used to be the
  // fixed word "Versions", which said nothing and could not be clicked.
  if (breadcrumbEl) brainPaintBreadcrumb(breadcrumbEl, active);

  // The search box filters the version list, not just canvas nodes — it sat
  // above a list it had no effect on.
  const q = (brain.sidebarQuery || '').trim().toLowerCase();
  // A canvas matches by its name or by the words of any note on it (brain-labels.js).
  const matches = (v) => !q || brainVersionMatches(v, q);
  const folderHasMatch = (fid) => brain.versions.some(v => v.folderId === fid && matches(v)) ||
    brain.folders.filter(f => f.parentId === fid).some(c => folderHasMatch(c.id));

  function versionRow(v, depth) {
    // Your own icon if you gave it one; otherwise lock, pin or a page.
    const icon = v.icon || (v.locked ? 'lock' : (v.pinned ? 'pin' : 'file-text'));
    const acc = (typeof treeAccentAttrs === 'function') ? treeAccentAttrs(v) : { cls: '', style: '' };
    // With an icon of its own, pin and lock still show, as small marks.
    const marks = (v.icon && v.pinned ? '<i data-lucide="pin" class="tree-node-star brain-tree-mark"></i>' : '')
      + (v.icon && v.locked ? '<i data-lucide="lock" class="tree-node-star brain-tree-mark"></i>' : '')
      + (v.favorite ? '<i data-lucide="star" class="tree-node-star"></i>' : '');
    return `
      <div class="tree-node tree-item-node${acc.cls}" data-level="${depth}" data-node-id="${v.id}"${acc.style}>
        <div class="tree-node-row"
             ${treeRowAttrs({ ns: 'brain', id: v.id, kind: 'item', level: depth })}
             style="padding-left: calc(0.75rem + ${TREE_ITEM_INSET}rem)"
             oncontextmenu="treeContextMenu(event, '${v.id}', 'brain')"
             onmouseenter="brainDatesHover(this, 'canvas', '${v.id}')" onmouseleave="brainDatesHoverEnd()"
             onclick="brainSwitchVersion('${v.id}')">
          <i class="tree-node-chevron invisible"></i>
          <i data-lucide="${escapeHTML(icon)}" class="tree-node-icon item-icon-color" style="width:14px;height:14px;"></i>
          <span class="tree-node-label" style="font-weight:400; font-size:0.875rem;">${escapeHTML(v.name)}</span>
          ${marks}
          ${typeof brainFreshDotHTML === 'function' ? brainFreshDotHTML(v) : ''}
          <span class="brain-version-size" data-size-of="${v.id}"></span>
          <span class="brain-active-dot" aria-hidden="true"></span>
        </div>
      </div>`;
  }

  function render(parentId, depth) {
    let html = '';
    treeChildren(parentId, 'brain', 'brain').forEach(entry => {
      const n = entry.node;
      if (entry.kind === 'folder') {
        if (q && !folderHasMatch(n.id)) return;
        const open = !n.collapsed || !!q;
        // Everything underneath, not just direct children — the library badge
        // (countItemsRecursive) has always counted the whole subtree, so a
        // folder of folders read "0" here and non-zero there.
        const count = brainFolderCount(n.id);
        const hasKids = count > 0 || brain.folders.some(f => (f.parentId || null) === n.id);
        const acc = (typeof treeAccentAttrs === 'function') ? treeAccentAttrs(n) : { cls: '', style: '' };
        html += `
          <div class="tree-node${acc.cls}" data-level="${depth}" data-node-id="${n.id}"${acc.style}>
            <div class="tree-node-row"
                 ${treeRowAttrs({ ns: 'brain', id: n.id, kind: 'folder', level: depth, expanded: open })}
                 style="padding-left: calc(0.75rem + 0rem)"
                 oncontextmenu="treeContextMenu(event, '${n.id}', 'brain')"
                 onmouseenter="brainDatesHover(this, 'folder', '${n.id}')" onmouseleave="brainDatesHoverEnd()"
                 onclick="brainToggleFolder('${n.id}')">${typeof folderBannerHTML === 'function' ? folderBannerHTML(n) : ''}
              <i data-lucide="chevron-right" class="tree-node-chevron ${hasKids ? (open ? 'expanded' : '') : 'invisible'}"
                 onclick="brainToggleFolder('${n.id}', event)"></i>
              <i data-lucide="${escapeHTML(n.icon || 'folder')}" class="tree-node-icon folder-icon-color"></i>
              <span class="tree-node-label" ondblclick="event.stopPropagation();brainRenameFolder('${n.id}')">${escapeHTML(n.name)}</span>
              <span class="tree-node-badge">${count}</span>
            </div>
            <div class="tree-children ${open ? '' : 'collapsed'}" role="group">
              <div class="tree-children-inner">${render(n.id, depth + 1)}</div>
            </div>
          </div>`;
        return;
      }
      // A loose version belongs to the pseudo-folder below, not to the top
      // level as well — rendering both listed every one of them twice.
      if (depth === 0 && !parentId) return;
      if (!matches(n)) return;
      html += versionRow(n, depth + 1);
    });
    return html;
  }

  let html = render(null, 0);

  // Loose versions hang off a pseudo-folder, exactly like the libraries, so the
  // pane reads as a tree of folders even with none of your own. Right-click it
  // to switch it to your starred versions.
  //
  // It is drawn even when it holds nothing (the library does the same): it is
  // the drop target for "put this back at the top level" and the only way to
  // reach the Favourites cycle, and hiding it took both away exactly when you
  // had just dragged the last version out of it.
  const loose = brainRootVersions().filter(matches);
  if (!q || loose.length) {
    const meta = (typeof libRootMeta === 'function') ? libRootMeta('brain') : { label: 'Uncategorized', icon: 'inbox', hint: '' };
    const open = brain.rootOpen !== false;
    html += `
      <div class="tree-node" data-level="0" data-node-id="__root__">
        <div class="tree-node-row"
             ${treeRowAttrs({ ns: 'brain', id: '__root__', kind: 'folder', level: 0, expanded: open, draggable: false })}
             style="padding-left: calc(0.75rem + 0rem)"
             oncontextmenu="treeContextMenu(event, '__root__', 'brain')"
             onclick="brainToggleFolder('__root__')">
          <i data-lucide="chevron-right" class="tree-node-chevron ${loose.length ? (open ? 'expanded' : '') : 'invisible'}"
             onclick="brainToggleFolder('__root__', event)"></i>
          <i data-lucide="${meta.icon}" class="tree-node-icon item-icon-color"></i>
          <span class="tree-node-label" title="${escapeHTML(meta.hint)}">${meta.label}</span>
          <span class="tree-node-badge">${loose.length}</span>
        </div>
        <div class="tree-children ${open ? '' : 'collapsed'}" role="group">
          <div class="tree-children-inner">${loose.map(v => versionRow(v, 1)).join('')}</div>
        </div>
      </div>`;
  }

  if (!brain.versions.length && !brain.folders.length) {
    html = `<div class="viz-content-empty brain-empty">
      <i data-lucide="brain-circuit"></i>
      <p>No canvases yet.</p>
      <button type="button" class="btn btn-primary btn-sm" onclick="brainCreateVersion(null)">
        <i data-lucide="plus" style="width:13px;height:13px;"></i> New Canvas
      </button>
      <p class="brain-empty-hint">Right-click anywhere in this pane for folders and import.</p>
    </div>`;
  } else if (!html) {
    html = `<div class="viz-content-empty"><i data-lucide="search-x"></i><p>No canvas matches “${escapeHTML(brain.sidebarQuery || '')}”.</p></div>`;
  } else {
    html += treeRootDropHTML('brain');
  }

  body.dataset.treeNs = 'brain';
  body.setAttribute('role', 'tree');
  body.setAttribute('aria-label', 'Brain versions');
  body.classList.toggle('hide-tree-items', localStorage.getItem('vizHideItems') === 'true');
  body.setAttribute('oncontextmenu', "treePaneContextMenu(event, 'brain')");
  if (recordOnly) {
    if (typeof treeSyncMarkup === 'function') treeSyncMarkup(body, html);
    return;
  }
  // Written only when the structure changed, then the open canvas marked.
  let rebuilt = true;
  if (typeof treeCommit === 'function') rebuilt = treeCommit(body, html, brain.activeVersionId);
  else body.innerHTML = html;
  if (rebuilt && typeof lucide !== 'undefined') lucide.createIcons({ root: body });
  _brainPaintVersionSizes(body);
}

/** Each canvas's node·link count, painted on the rows already there. */
function _brainPaintVersionSizes(body) {
  body.querySelectorAll('.brain-version-size[data-size-of]').forEach(el => {
    const v = brain.versions.find(x => x.id === el.dataset.sizeOf);
    if (!v) return;
    const nodes = (v.nodes || []).length, links = (v.links || []).length;
    const text = nodes + '·' + links;
    if (el.textContent !== text) el.textContent = text;
    el.title = nodes + ' node' + (nodes !== 1 ? 's' : '') + ', ' + links + ' link' + (links !== 1 ? 's' : '');
  });
}

/** A canvas row's tooltip, written when the pointer arrives (it holds the time last opened). */
function brainVersionTip(row, id) {
  const v = brain.versions.find(x => x.id === id);
  if (v) row.title = brainVersionTooltip(v);
}

/** Open a brain folder and scroll its row into view. */
function brainRevealFolder(id) {
  const f = brain.folders.find(x => x.id === id);
  if (!f) return;
  // Every folder from the top down to this one opens; the ones beside each
  // step close (the library's expandNodePath).
  const path = [];
  for (let cur = f, guard = 0; cur && guard < 60; guard++) {
    path.push(cur.id);
    cur = cur.parentId ? brain.folders.find(x => x.id === cur.parentId) : null;
  }
  const onPath = new Set(path);
  let painted = true;
  path.forEach(pid => {
    const pf = brain.folders.find(x => x.id === pid);
    if (pf) pf.collapsed = false;
    _brainCloseSiblings(pid, onPath).forEach(sib => { if (!brainSetFolderOpen(sib, false)) painted = false; });
    if (!brainSetFolderOpen(pid, true)) painted = false;
  });
  brainSave();
  if (!painted) brainRenderSidebar(); else brainRenderSidebar({ recordOnly: true });
  const row = document.querySelector('#viz-content-body .tree-node[data-node-id="' + id + '"] .tree-node-row');
  if (row) {
    row.scrollIntoView({ block: 'nearest', behavior: vizPrefersReducedMotion() ? 'auto' : 'smooth' });
    row.classList.add('viz-reveal-flash');
    setTimeout(() => row.classList.remove('viz-reveal-flash'), 1200);
  }
}

/** Where the open version lives, as a clickable path. */
function brainPaintBreadcrumb(el, active) {
  if (!active || !active.folderId) { el.classList.add('hidden'); el.innerHTML = ''; return; }
  const chain = [];
  let cur = brain.folders.find(f => f.id === active.folderId), guard = 0;
  while (cur && guard++ < 60) {
    chain.unshift(cur);
    cur = cur.parentId ? brain.folders.find(f => f.id === cur.parentId) : null;
  }
  if (!chain.length) { el.classList.add('hidden'); el.innerHTML = ''; return; }
  const sep = '<span class="viz-crumb-sep" aria-hidden="true">/</span>';
  el.classList.remove('hidden');
  el.setAttribute('aria-label', 'Folder path');
  el.innerHTML = '<button type="button" class="viz-breadcrumb-item" onclick="brainCollapseAll(false)" title="All versions">Brain</button>'
    + chain.map((f, i) => sep + '<button type="button" class="viz-breadcrumb-item"'
      + (i === chain.length - 1 ? ' aria-current="true"' : '')
      + ' onclick="brainRevealFolder(&quot;' + f.id + '&quot;)" title="' + escapeHTML(f.name) + '">'
      + escapeHTML(f.name) + '</button>').join('');
}

/** Versions in a folder and every folder under it — the library's badge rule. */
function brainFolderCount(fid) {
  let n = brain.versions.filter(v => (v.folderId || null) === fid).length;
  brain.folders.filter(f => (f.parentId || null) === fid).forEach(f => { n += brainFolderCount(f.id); });
  return n;
}

/** What the pseudo-folder holds: loose versions, or your starred ones. */
function brainRootVersions() {
  const fav = (typeof libRootMode === 'function') && libRootMode('brain') === 'favorites';
  const list = fav ? brain.versions.filter(v => v.favorite) : brain.versions.filter(v => !v.folderId);
  // Pinned first, then each in its own place.
  return list.slice().sort(brainVersionSort);
}

/* A canvas stays where it is. The list used to be sorted most recently opened
   first, so clicking a canvas to open it moved it to the top of its folder and
   shuffled the rest. Now only pinning or dragging moves one; opening a canvas
   only moves the highlight. Every canvas has an `order` within its folder, and
   one without (an older one, a new one, an import) gets its place here: an
   unordered folder keeps the order it showed until now, frozen once, and a
   newcomer goes to the end. */
function _brainSettleOrder() {
  const groups = new Map();
  brain.versions.forEach(v => {
    const k = v.folderId || '';
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(v);
  });
  let changed = false;
  groups.forEach(list => {
    const placed = list.filter(v => typeof v.order === 'number');
    if (placed.length === list.length) return;
    changed = true;
    if (!placed.length) {
      list.slice().sort((a, b) => ((b.openedAt || 0) - (a.openedAt || 0)) || (a.name || '').localeCompare(b.name || ''))
        .forEach((v, i) => { v.order = i; });
      return;
    }
    let next = Math.max(...placed.map(v => v.order)) + 1;
    list.forEach(v => { if (typeof v.order !== 'number') v.order = next++; });
  });
  return changed;
}

function brainVersionSort(a, b) {
  if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
  const ao = typeof a.order === 'number' ? a.order : Infinity;
  const bo = typeof b.order === 'number' ? b.order : Infinity;
  if (ao !== bo) return ao - bo;
  return brain.versions.indexOf(a) - brain.versions.indexOf(b);
}

function brainVersionTooltip(v) {
  const bits = [];
  if (v.pinned) bits.push('Pinned');
  if (v.locked) bits.push('Locked');
  if (v.openedAt) bits.push('Last opened ' + new Date(v.openedAt).toLocaleString());
  return bits.join(' · ') || v.name;
}

/* Brain keeps its versions and folders in its own store, so it supplies the
   accessors the engine would otherwise take from state.nodes. */
registerTreeHost('brain', {
  scope: 'brain',
  container: '#viz-content-body',
  selectNs: 'brain',
  rerender: () => brainRenderSidebar(),
  data: {
    folders: (parentId) => brain.folders.filter(f => (f.parentId || null) === (parentId || null))
      .slice().sort((a, b) => (a.order || 0) - (b.order || 0)),
    items: (parentId) => brain.versions.filter(v => (v.folderId || null) === (parentId || null))
      .slice().sort(brainVersionSort),
    find: (id) => {
      const f = brain.folders.find(x => x.id === id);
      if (f) return { kind: 'folder', node: f };
      const v = brain.versions.find(x => x.id === id);
      // The engine reads `parentId`; a version calls it folderId.
      if (v) return { kind: 'item', node: new Proxy(v, {
        get: (t, k) => k === 'parentId' ? (t.folderId || null) : t[k],
        set: (t, k, val) => { if (k === 'parentId') t.folderId = val; else t[k] = val; return true; }
      }) };
      return null;
    },
    setOrder: (parentId, ids) => {
      ids.forEach((id, i) => {
        const f = brain.folders.find(x => x.id === id);
        if (f) { f.order = i; f.parentId = parentId || null; return; }
        const v = brain.versions.find(x => x.id === id);
        if (v) { v.order = i; v.folderId = parentId || null; }
      });
      brainSave();
    }
  },
  // Brain lives in its own store, so the engine's saveData() would not persist
  // anything it changes (an undone move, a star from a drop onto Favourites).
  save: () => brainSave(),
  expand: (id) => {
    // In place: this fires mid-drag, and re-rendering the tree under the
    // pointer replaces the rows the drag is tracking.
    if (id === '__root__') {
      if (brain.rootOpen === false) { brain.rootOpen = true; brainSave(); if (!brainSetFolderOpen(id, true)) brainRenderSidebar(); else brainRenderSidebar({ recordOnly: true }); }
      return;
    }
    const f = brain.folders.find(x => x.id === id);
    if (f && f.collapsed) { f.collapsed = false; brainSave(); if (!brainSetFolderOpen(id, true)) brainRenderSidebar(); else brainRenderSidebar({ recordOnly: true }); }
  },
  isExpanded: (id) => {
    if (id === '__root__') return brain.rootOpen !== false;
    const f = brain.folders.find(x => x.id === id);
    return !!f && !f.collapsed;
  },
  toggle: (id) => brainToggleFolder(id),
  onRename: (id, kind) => (kind === 'folder' ? brainRenameFolder(id) : brainRenameVersion(id)),
  onNewSubfolder: (id) => brainCreateFolder(id),
  onDelete: (id, kind) => (kind === 'folder' ? brainDeleteFolder(id) : brainDeleteVersion(id)),
  acceptsDrop: (targetId) => (typeof libRootAcceptsDrop === 'function') && libRootAcceptsDrop('brain', targetId),
  onDropInto: (targetId, ids) => (typeof libRootDropInto === 'function') &&
    libRootDropInto('brain', targetId, ids, (id) => brain.versions.find(v => v.id === id)),
  // Right-click on the empty pane: this is where creating things lives now.
  paneActions: () => ([
    { icon: 'plus', label: 'New Canvas', fn: () => brainCreateVersion(null) },
    { icon: 'folder-plus', label: 'New folder', fn: () => brainCreateFolder(null) },
    { icon: 'download', label: 'Import shared canvas…', fn: () => brainImportVersion() },
    { sep: true },
    { icon: 'chevrons-down-up', label: 'Collapse all folders', fn: () => brainCollapseAll(true) },
    { icon: 'chevrons-up-down', label: 'Expand all folders', fn: () => brainCollapseAll(false) }
  ]),
  // A folder's menu opens with what you make in it: a canvas, then a folder.
  leadActions: (id, kind) => kind !== 'folder' ? [] : [
    { icon: 'plus', label: 'New Canvas', fn: () => brainCreateVersion(id) },
    { icon: 'folder-plus', label: 'New subfolder', subfolder: true, fn: () => brainCreateFolder(id) }
  ],
  // Uncategorized: a canvas made here is loose, at the top level.
  pseudoActions: (id) => id === '__root__' ? [{ icon: 'plus', label: 'New Canvas', fn: () => brainCreateVersion(null) }] : [],
  extraActions: (id, kind) => {
    if (kind === 'folder') {
      return [
        { icon: 'image', label: 'Change icon...', fn: () => brainTreeSetIcon([id]) },
        { icon: 'palette', label: 'Highlight colour...', fn: () => brainTreeSetColor([id]) }
      ];
    }
    const v = brain.versions.find(x => x.id === id);
    if (!v) return [];
    return [
      { icon: 'image', label: 'Change icon...', fn: () => brainTreeSetIcon([id]) },
      { icon: 'palette', label: 'Highlight colour...', fn: () => brainTreeSetColor([id]) },
      { icon: 'copy', label: 'Duplicate', fn: () => brainDuplicateVersion(id) },
      { icon: v.pinned ? 'pin-off' : 'pin', label: v.pinned ? 'Unpin' : 'Pin to top', fn: () => brainTogglePin(id) },
      { icon: v.favorite ? 'star-off' : 'star', label: v.favorite ? 'Remove star' : 'Star', fn: () => brainToggleStar(id) },
      { icon: v.locked ? 'unlock' : 'lock', label: v.locked ? 'Unlock' : 'Lock (read-only)', fn: () => brainSetLocked(id, !v.locked) },
      { icon: 'git-compare', label: 'Compare with open version', fn: () => brainCompareVersions(id) },
      { icon: 'share-2', label: 'Share', fn: () => { brain._ctxVersionId = id; brainCtxVersionShare(); } }
    ];
  },
  /* Several ticked rows at once: what the one-row menu offers, minus what
     only means something for one (rename, duplicate, compare, share). */
  batchActions: (ids) => ([
    { icon: 'image', label: 'Change icon for all…', fn: () => brainTreeSetIcon(ids) },
    { icon: 'palette', label: 'Highlight colour for all…', fn: () => brainTreeSetColor(ids) },
    { icon: 'star', label: 'Star all', fn: () => brainTreeBatchFlag(ids, 'favorite', true, 'Starred') },
    { icon: 'star-off', label: 'Unstar all', fn: () => brainTreeBatchFlag(ids, 'favorite', false, 'Unstarred') },
    { icon: 'pin', label: 'Pin all', fn: () => brainTreeBatchFlag(ids, 'pinned', true, 'Pinned') },
    { icon: 'pin-off', label: 'Unpin all', fn: () => brainTreeBatchFlag(ids, 'pinned', false, 'Unpinned') },
    { icon: 'lock', label: 'Lock all', fn: () => brainTreeBatchFlag(ids, 'locked', true, 'Locked') },
    { icon: 'unlock', label: 'Unlock all', fn: () => brainTreeBatchFlag(ids, 'locked', false, 'Unlocked') }
  ]),
  onBatchDelete: (ids) => brainTreeBatchDelete(ids)
});

/* ── Icons, colours and batches for the Brain tree ────────────────
   The Coding Library tree's row tools, over Brain's own store: a Lucide icon
   per folder or canvas (showIconPicker), the highlight colour dialog
   (treeColorDialog: label and left bar, and the right rail), and the edits
   that apply to several ticked rows at once. Each takes a list of ids, so the
   single-row menu and the batch menu share one writer. */
function _brainTreeRecs(ids) {
  return (ids || []).map(id => brain.folders.find(f => f.id === id) || brain.versions.find(v => v.id === id)).filter(Boolean);
}

function _brainTreeDone(n, what) {
  brainSave(); brainRenderSidebar();
  if (n > 1 && typeof toast === 'function') toast(what + ' for ' + n + ' items.', { type: 'success' });
}

function brainTreeSetIcon(ids) {
  const recs = _brainTreeRecs(ids);
  if (!recs.length) return;
  const apply = (v) => {
    const name = (v || '').trim();
    recs.forEach(r => { if (name) r.icon = name; else delete r.icon; });
    _brainTreeDone(recs.length, name ? 'Icon set' : 'Icon cleared');
  };
  const title = recs.length > 1 ? 'Change icon for ' + recs.length : 'Change icon';
  const current = recs.length === 1 ? (recs[0].icon || '') : '';
  if (typeof showIconPicker === 'function') showIconPicker(title, 'Search and pick one, or clear it.', current, apply);
  else showInputDialog(title, 'A Lucide icon name, for example "rocket".', 'Icon', current, apply);
}

function brainTreeSetColor(ids) {
  const recs = _brainTreeRecs(ids);
  if (!recs.length || typeof treeColorDialog !== 'function') return;
  treeColorDialog({
    title: recs.length > 1 ? 'Highlight colour for ' + recs.length : 'Highlight colour',
    current: recs.length === 1 ? { text: recs[0].color || '', rail: recs[0].railColor || '', icon: recs[0].iconColor || '',
      bullet: typeof treeLevelBulletColor === 'function' ? treeLevelBulletColor(ids[0]) : '' } : null,
    apply: (target, colorId) => {
      // The bullet colour is the whole level's (tree-dnd.js), the rest are each canvas's.
      if (target === 'bullet') { if (typeof treeSetLevelBulletColor === 'function') treeSetLevelBulletColor(ids, colorId); return; }
      recs.forEach(r => _treeWriteColor(r, target, colorId));
      brainSave(); brainRenderSidebar();
    }
  });
}

/** Star, pin or lock every ticked canvas (folders have none of the three). */
function brainTreeBatchFlag(ids, key, on, what) {
  const vs = (ids || []).map(id => brain.versions.find(v => v.id === id)).filter(Boolean);
  if (!vs.length) {
    if (typeof toast === 'function') toast('That applies to canvases, and none are selected.', { type: 'info' });
    return;
  }
  vs.forEach(v => { if (on) v[key] = true; else delete v[key]; });
  _brainTreeDone(vs.length, what);
  if (key === 'locked' && vs.some(v => v.id === brain.activeVersionId)) brainApplyOpts();
}

/**
 * Delete every ticked folder and canvas behind one confirmation and one Undo.
 * A deleted folder's contents move up to its parent, as a single delete does;
 * the open canvas, if deleted, is closed.
 */
function brainTreeBatchDelete(ids) {
  const vIds = new Set((ids || []).filter(id => brain.versions.some(v => v.id === id)));
  const fIds = new Set((ids || []).filter(id => brain.folders.some(f => f.id === id)));
  if (!vIds.size && !fIds.size) return;
  const parts = [];
  if (vIds.size) parts.push(vIds.size + ' canvas' + (vIds.size === 1 ? '' : 'es'));
  if (fIds.size) parts.push(fIds.size + ' folder' + (fIds.size === 1 ? '' : 's'));
  const go = () => {
    const before = { folders: JSON.parse(JSON.stringify(brain.folders)), versions: JSON.parse(JSON.stringify(brain.versions)) };
    const wasActive = brain.activeVersionId;
    const closesActive = vIds.has(wasActive);
    // A deleted folder's children go to its nearest surviving ancestor.
    const parentOf = id => (brain.folders.find(f => f.id === id) || {}).parentId || null;
    const survivor = id => { let p = id, guard = 0; while (p && fIds.has(p) && guard++ < 60) p = parentOf(p); return p || null; };
    const newParent = new Map([...fIds].map(id => [id, survivor(parentOf(id))]));
    brain.folders.forEach(f => { if (fIds.has(f.parentId)) f.parentId = newParent.get(f.parentId); });
    brain.versions.forEach(v => { if (fIds.has(v.folderId)) v.folderId = newParent.get(v.folderId); });
    brain.folders = brain.folders.filter(f => !fIds.has(f.id));
    brain.versions = brain.versions.filter(v => !vIds.has(v.id));
    if (closesActive) {
      brain.activeVersionId = null;
      brain.dirPath = [];
      brain.nodes = []; brain.links = [];
      brain.pan = { x: 0, y: 0 }; brain.zoom = 1;
    }
    brainSave(); brainRenderSidebar();
    if (closesActive) { brainRenderCanvas(); brainUpdateCanvasToolbar(); }
    if (typeof toast === 'function') {
      toast('Deleted ' + parts.join(' and ') + '.', {
        type: 'info', duration: 8000,
        action: { label: 'Undo', onClick: () => {
          brain.folders = before.folders;
          brain.versions = before.versions;
          brainSave();
          if (closesActive) brainSwitchVersion(wasActive); else brainRenderSidebar();
        } }
      });
    }
  };
  if (typeof showConfirm === 'function') {
    showConfirm('Delete ' + parts.join(' and ') + '?',
      'What is inside a deleted folder moves up a level. You can undo this from the toast that follows.', go);
  } else { go(); }
}

/** Filter the version list (see brainRenderSidebar). */
function brainSearchSidebar(q) {
  brain.sidebarQuery = q || '';
  brainRenderSidebar();
}

function brainCollapseAll(collapsed) {
  brain.folders.forEach(f => { f.collapsed = collapsed; });
  brain.rootOpen = !collapsed;
  brainSave();
  // Drive the rows that are already on screen so this animates like a single
  // toggle does, instead of the whole list blinking out and back.
  let painted = true;
  brain.folders.forEach(f => { if (!brainSetFolderOpen(f.id, !collapsed)) painted = false; });
  if (!brainSetFolderOpen('__root__', !collapsed)) painted = false;
  if (!painted) brainRenderSidebar(); else brainRenderSidebar({ recordOnly: true });
}

function brainTogglePin(id) {
  const v = brain.versions.find(x => x.id === id);
  if (!v) return;
  v.pinned = !v.pinned;
  brainSave(); brainRenderSidebar();
}

function brainToggleStar(id) {
  const v = brain.versions.find(x => x.id === id);
  if (!v) return;
  v.favorite = !v.favorite;
  brainSave(); brainRenderSidebar();
}

function brainSetLocked(id, locked) {
  const v = brain.versions.find(x => x.id === id);
  if (!v) return;
  v.locked = locked;
  brainSave(); brainRenderSidebar();
  if (id === brain.activeVersionId) brainApplyOpts();
}

/**
 * What changed between two versions. A "versioned brain" with no way to see the
 * difference between two versions is just a list of files.
 */
function brainCompareVersions(id) {
  const other = brain.versions.find(v => v.id === id);
  const cur = brain.versions.find(v => v.id === brain.activeVersionId);
  if (!other) return;
  if (!cur || cur.id === other.id) {
    if (typeof showMessage === 'function') showMessage('Compare', 'Open a different version first, then compare against it.', true);
    return;
  }
  // Objects have no text: compare them by their own words (brain-labels.js), not their ids.
  const text = n => (brainNodeLines(n).join(' · ') || n.title || n.id || '').trim();
  const a = new Map((cur.nodes || []).map(n => [text(n), n]));
  const b = new Map((other.nodes || []).map(n => [text(n), n]));
  const added = [...b.keys()].filter(k => k && !a.has(k));
  const removed = [...a.keys()].filter(k => k && !b.has(k));
  const list = (arr) => arr.length
    ? '<ul class="brain-diff-list">' + arr.slice(0, 12).map(t =>
      `<li>${escapeHTML(t.length > 70 ? t.slice(0, 70) + '…' : t)}</li>`).join('') +
      (arr.length > 12 ? `<li class="brain-diff-more">+${arr.length - 12} more</li>` : '') + '</ul>'
    : '<p class="brain-diff-none">None</p>';

  const html = `
    <div class="brain-diff">
      <div class="brain-diff-head">
        <span><strong>${escapeHTML(cur.name)}</strong> <em>(open)</em></span>
        <i data-lucide="arrow-right" style="width:14px;height:14px;"></i>
        <span><strong>${escapeHTML(other.name)}</strong></span>
      </div>
      <div class="brain-diff-counts">
        <span>${(cur.nodes || []).length} → ${(other.nodes || []).length} nodes</span>
        <span>${(cur.links || []).length} → ${(other.links || []).length} links</span>
      </div>
      <h4 class="brain-diff-title added">Only in “${escapeHTML(other.name)}” (${added.length})</h4>
      ${list(added)}
      <h4 class="brain-diff-title removed">Only in “${escapeHTML(cur.name)}” (${removed.length})</h4>
      ${list(removed)}
    </div>`;
  // showMessage writes with innerText, so this gets its own small surface
  // rather than printing markup at the user.
  const overlay = document.createElement('div');
  overlay.id = 'brain-diff-dlg';
  overlay.className = 'modal-overlay fd-overlay';
  overlay.innerHTML = `
    <div class="modal-content fd-box" role="dialog" aria-modal="true" aria-label="Compare versions">
      <h3 class="fd-title"><i data-lucide="git-compare"></i> Compare versions</h3>
      ${html}
      <div class="fd-actions"><button class="btn btn-secondary btn-sm" id="brain-diff-close">Close</button></div>
    </div>`;
  document.body.appendChild(overlay);
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: overlay });
  const close = () => overlay.remove();
  overlay.querySelector('#brain-diff-close').onclick = close;
  overlay.addEventListener('click', ev => { if (ev.target === overlay) close(); });
  document.addEventListener('keydown', function esc(ev) {
    if (ev.key === 'Escape') { close(); document.removeEventListener('keydown', esc); }
  });
}

function brainVersionCtx(e, id) {
  e.preventDefault(); e.stopPropagation();
  brain._ctxVersionId = id;
  const menu = document.getElementById('brain-version-ctx');
  if (!menu) return;
  if (typeof vizPositionMenu === 'function') vizPositionMenu(menu, e.clientX, e.clientY);
  else { menu.style.left = e.clientX + 'px'; menu.style.top = e.clientY + 'px'; menu.classList.remove('hidden'); }
}
function brainCtxVersionRename() { if (brain._ctxVersionId) brainRenameVersion(brain._ctxVersionId); brainHideAllMenus(); }
function brainCtxVersionDelete() { if (brain._ctxVersionId) brainDeleteVersion(brain._ctxVersionId); brainHideAllMenus(); }
function brainCtxVersionDuplicate() { if (brain._ctxVersionId) brainDuplicateVersion(brain._ctxVersionId); brainHideAllMenus(); }

function brainCtxVersionShare() {
  const v = brain.versions.find(v => v.id === brain._ctxVersionId);
  if (!v) return;
  brainHideAllMenus();
  const shareable = {
    _type: 'brain-version',
    name: v.name,
    nodes: v.nodes || [],
    links: v.links || [],
    pan: v.pan || { x: 0, y: 0 },
    zoom: v.zoom || 1
  };
  if (v.dirs) shareable.dirs = v.dirs;   // its directories' canvases (brain-dir.js)
  const encoded = encodeShareData(shareable);
  if (!encoded) {
    if (typeof showMessage === 'function') showMessage('Error', 'Failed to encode version for sharing.', true);
    return;
  }
  navigator.clipboard.writeText(encoded).then(() => {
    showShareToast('Brain version copied to clipboard!');
  }).catch(() => {
    prompt('Copy this share data:', encoded);
  });
}

function brainImportVersion() {
  showInputDialog('Import Brain Version', null, 'Paste shared data here', '', (pasted) => {
    if (!pasted || !pasted.trim()) return;
    const shared = decodeShareData(pasted.trim());
    if (!shared || shared._type !== 'brain-version') {
      if (typeof showMessage === 'function') showMessage('Error', 'Invalid brain version data.', true);
      return;
    }
    const id = 'bv_' + generateId();
    const fresh = {
      id,
      name: '[Shared] ' + (shared.name || 'Version'),
      folderId: null,
      nodes: shared.nodes || [],
      links: shared.links || [],
      pan: shared.pan || { x: 0, y: 0 },
      zoom: shared.zoom || 1,
      createdAt: Date.now(), updatedAt: Date.now()
    };
    if (shared.dirs && typeof shared.dirs === 'object') fresh.dirs = shared.dirs;
    brain.versions.push(fresh);
    brainSave();
    brainSwitchVersion(id);
    if (typeof vizSwitchModule === 'function') vizSwitchModule('brain');
    showShareToast('Brain version imported!');
  });
}

function brainUpdateCanvasToolbar() {
  const v = brain.versions.find(v => v.id === brain.activeVersionId);
  // Inside a directory note: the way there above, the directory's name below.
  if (v && brain.dirPath.length && typeof brainDirTrail === 'function') {
    const names = brainDirTrail(v);
    vizSetCanvasTitle(names.slice(0, -1).join(' › '), names[names.length - 1], 'folder-open');
    return;
  }
  vizSetCanvasTitle('Brain', v ? v.name : 'No version open', 'brain-circuit');
}

/* Undo and redo keep up to 40 whole-canvas snapshots each, as JSON text.
   A snapshot is one JSON.stringify of the canvas: it used to deep-copy the
   notes first and then stringify the copy, twice the work on every edit. */
const BRAIN_UNDO_MAX = 40;

function _brainSnap() {
  return JSON.stringify({ nodes: brain.nodes, links: brain.links });
}

function brainPushUndo() {
  // A menu action applied to several notes is one edit: one undo step.
  if (brain._batch) { if (brain._batchPushed) return; brain._batchPushed = true; }
  brain._undoStack.push(_brainSnap());
  if (brain._undoStack.length > BRAIN_UNDO_MAX) brain._undoStack.shift();
  brain._redoStack = [];   // a new edit ends what could be redone
  brainPaintUndoButtons();
}

/** The toolbar's Undo and Redo buttons follow Brain's stacks. */
function brainPaintUndoButtons() {
  const paint = (id, on) => {
    const btn = document.getElementById(id);
    if (btn) { btn.disabled = !on; btn.style.opacity = on ? '1' : '0.5'; }
  };
  paint('viz-undo-btn', brain._undoStack.length > 0);
  paint('viz-redo-btn', !!(brain._redoStack && brain._redoStack.length));
}

function _brainApplySnap(snap) {
  // Never cut a directory note loose from its canvases (brain-dir.js).
  if (typeof brainDirKeepIds === 'function') brainDirKeepIds(snap.nodes, brain.nodes);
  brain.nodes = snap.nodes;
  brain.links = snap.links;
  brainRenderCanvas(); brainSaveCurrentVersion();
  if (typeof _btSchedule === 'function') _btSchedule();
  brainPaintUndoButtons();
}

function brainUndo() {
  if (!brain._undoStack.length) return;
  const snap = JSON.parse(brain._undoStack.pop());
  if (!brain._redoStack) brain._redoStack = [];
  brain._redoStack.push(_brainSnap());
  if (brain._redoStack.length > BRAIN_UNDO_MAX) brain._redoStack.shift();
  _brainApplySnap(snap);
}

/** Ctrl+Y / Ctrl+Shift+Z: put back what the last undo took away. */
function brainRedo() {
  if (!brain._redoStack || !brain._redoStack.length) return;
  const snap = JSON.parse(brain._redoStack.pop());
  brain._undoStack.push(_brainSnap());
  if (brain._undoStack.length > BRAIN_UNDO_MAX) brain._undoStack.shift();
  _brainApplySnap(snap);
}

/* ── Brain's camera, through the shared one ───────────────────
   These were a second copy of the viz camera with a different zoom floor
   (0.2 vs 0.04) and no easing, so Fit here could not fit a large map either
   and every jump was a cut. They call the shared helpers now. */
function brainZoomIn() { vizZoomBy(1.2); }
function brainZoomOut() { vizZoomBy(1 / 1.2); }
function brainZoomReset() { brainCenterCanvas(); }

function brainUpdateZoomDisplay() {
  const el = document.getElementById('viz-zoom-level');
  if (el) el.textContent = Math.round(brain.zoom * 100) + '%';
}

function brainCenterCanvas(instant) {
  const container = document.getElementById('viz-canvas-container');
  const g = vizVisibleGraph();
  if (!container || !g.nodes.length) { brainRenderCanvas(); return; }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  g.nodes.forEach(n => {
    const w = n.w || 250, h = n.h || 80;
    minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x + w);
    minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y + h);
  });
  const pad = 90, cw = container.offsetWidth, ch = container.offsetHeight;
  const zoom = vizClampZoom(Math.min(cw / (maxX - minX + pad * 2), ch / (maxY - minY + pad * 2), 1.2));
  const pan = {
    x: cw / 2 - ((minX + (maxX - minX) / 2) * zoom),
    y: ch / 2 - ((minY + (maxY - minY) / 2) * zoom)
  };
  if (instant) { brain.pan = pan; brain.zoom = zoom; vizApplyTransform(); brainUpdateZoomDisplay(); }
  else vizTweenView(pan, zoom);
  brainSaveCurrentVersion();
}

function brainUpdateMinimap() {
  const canvas = document.getElementById('viz-minimap-canvas');
  const container = document.getElementById('viz-canvas-container');
  const viewportEl = document.getElementById('viz-minimap-viewport');
  if (!canvas || !container) return;
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  // Collapsed subtrees are not on screen, so they are not on the map either.
  const g = vizVisibleGraph();
  if (!g.nodes.length) { if (viewportEl) viewportEl.style.display = 'none'; return; }
  if (viewportEl) viewportEl.style.display = '';
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  g.nodes.forEach(n => { minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x + (n.w || 250)); minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y + (n.h || 80)); });
  const pad = 40, wW = Math.max(maxX - minX + pad * 2, 1), wH = Math.max(maxY - minY + pad * 2, 1);
  const scale = Math.min(W / wW, H / wH), ox = (W - wW * scale) / 2 - (minX - pad) * scale, oy = (H - wH * scale) / 2 - (minY - pad) * scale;
  canvas._mmScale = scale; canvas._mmOx = ox; canvas._mmOy = oy;
  ctx.strokeStyle = 'rgba(148,163,184,0.25)'; ctx.lineWidth = 1;
  ctx.beginPath();
  g.links.forEach(l => {
    const fn = g.nodeById.get(l.from), tn = g.nodeById.get(l.to);
    if (!fn || !tn) return;
    ctx.moveTo(fn.x * scale + ox, fn.y * scale + oy); ctx.lineTo(tn.x * scale + ox, tn.y * scale + oy);
  });
  ctx.stroke();
  g.nodes.forEach(n => {
    ctx.fillStyle = n.id === brain.selectedNodeId ? '#6366f1' : (n.color ? vizColorMap(n.color) : 'rgba(245,158,11,0.7)');
    ctx.globalAlpha = n.id === brain.selectedNodeId ? 1 : 0.7;
    ctx.beginPath(); ctx.roundRect(n.x * scale + ox, n.y * scale + oy, Math.max((n.w || 150) * scale, 4), Math.max((n.h || 48) * scale, 3), 2); ctx.fill();
    ctx.globalAlpha = 1;
  });
  const cW = container.offsetWidth, cH = container.offsetHeight;
  const vx = (-brain.pan.x / brain.zoom) * scale + ox, vy = (-brain.pan.y / brain.zoom) * scale + oy;
  const vw = (cW / brain.zoom) * scale, vh = (cH / brain.zoom) * scale;
  if (viewportEl) {
    const cx = Math.max(0, Math.min(vx, W)), cy = Math.max(0, Math.min(vy, H));
    viewportEl.style.left = cx + 'px'; viewportEl.style.top = cy + 'px';
    viewportEl.style.width = Math.max(Math.min(vw, W - cx), 4) + 'px';
    viewportEl.style.height = Math.max(Math.min(vh, H - cy), 4) + 'px';
  }
}

function brainRenderCanvas() {
  if (brain._batch) return;   // drawn once when the whole batch is done (brainForEachTarget)
  const container = document.getElementById('viz-canvas-container');
  const svg = document.getElementById('viz-canvas-svg');
  const nodesLayer = document.getElementById('viz-nodes-layer');
  const emptyState = document.getElementById('viz-canvas-empty');
  if (!container || !nodesLayer) return;

  brainUpdateCanvasToolbar();
  if (typeof brainDirPaint === 'function') brainDirPaint();   // the directory path, if inside one

  if (!brain.activeVersionId) {
    if (emptyState) {
      emptyState.classList.remove('hidden');
      emptyState.querySelector('h3') && (emptyState.querySelector('h3').textContent = 'Brain Canvas');
      const p = emptyState.querySelector('p');
      if (p) p.textContent = 'Select or create a version from the left pane.';
    }
    nodesLayer.innerHTML = '';
    if (svg) svg.innerHTML = '';
    brainUpdateZoomDisplay();
    return;
  }
  if (emptyState) emptyState.classList.toggle('hidden', brain.nodes.length > 0);
  brainApplyOpts();

  nodesLayer.style.transform = `translate(${brain.pan.x}px, ${brain.pan.y}px) scale(${brain.zoom})`;
  if (svg) svg.style.transform = `translate(${brain.pan.x}px, ${brain.pan.y}px) scale(${brain.zoom})`;
  const headsSvg = document.getElementById('viz-heads-svg');
  if (headsSvg && svg) headsSvg.style.transform = svg.style.transform;
  nodesLayer.innerHTML = '';
  // Manhua bubbles share one SVG under every note, so overlapping bubbles can
  // merge (brainPaintBubbles).
  const bubbleSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  bubbleSvg.id = 'brain-bubbles';
  bubbleSvg.setAttribute('class', 'brain-bubbles');
  bubbleSvg.setAttribute('aria-hidden', 'true');
  nodesLayer.appendChild(bubbleSvg);
  // Its own watcher: any size change of a Manhua note's box repaints the
  // bubbles. The note observer below returns early whenever it grows a note to
  // fit its text, and during a corner drag that meant the bubble was skipped
  // and left at its old size, wider or narrower than the note.
  if (_brainBubbleRO) _brainBubbleRO.disconnect();
  _brainBubbleRO = typeof ResizeObserver === 'function' ? new ResizeObserver(() => brainPaintBubbles()) : null;
  const renderedNodeMap = new Map();

  const brainHiddenByCollapse = new Set();
  brain.nodes.forEach(n => {
    if (n.collapsed) {
      vizGetAllDescendants(n.id, brain.nodes, brain.links).forEach(d => brainHiddenByCollapse.add(d));
    }
  });
  const brainBridgeGhostIds = new Set();
  brain.links.filter(l => l.isBridge && l.bridgeSourceId).forEach(l => {
    const sourceNode = brain.nodes.find(n => n.id === l.bridgeSourceId);
    if (!sourceNode) return;
    if (!sourceNode.collapsed && !brainHiddenByCollapse.has(l.bridgeSourceId)) {
      const targetId = l.from === l.bridgeSourceId ? l.to : l.from;
      brainBridgeGhostIds.add(targetId);
    }
  });
  const brainFocusIds = new Set();
  if (brain._focusedParentId) {
    brainFocusIds.add(brain._focusedParentId);
    vizGetAllDescendants(brain._focusedParentId, brain.nodes, brain.links).forEach(d => brainFocusIds.add(d));
  }
  const brainVisibleNodes = brain.nodes.filter(n => !brainHiddenByCollapse.has(n.id));
  // A selection only ever holds notes on the canvas on screen.
  if (brain.selectedNodeIds.size) {
    const here = new Set(brain.nodes.map(n => n.id));
    brain.selectedNodeIds.forEach(id => { if (!here.has(id)) brain.selectedNodeIds.delete(id); });
  }
  const brainVisibleIds = new Set(brainVisibleNodes.map(n => n.id));
  const fits = [];   // every note's after-render fit, done together (_brainFitRendered)
  if (typeof brainMoneyBeginRender === 'function') brainMoneyBeginRender();   // budgets worked out again (brain-money.js)
  // A search stays lit through edits: the notes that match are worked out again.
  if (brain.searchQuery && typeof brainSearchMatchIds === 'function') brain._highlightedIds = brainSearchMatchIds(brain.nodes, brain.searchQuery);

  brainVisibleNodes.forEach(node => {
    const el = document.createElement('div');
    // Drawings stay drawn in Globe mode: a globe of an arrow says nothing.
    const isGlobe = viz.globeModeEnabled && !node.shape;
    const isGhost = brainBridgeGhostIds.has(node.id) || (brain._focusedParentId && !brainFocusIds.has(node.id));
    el.className = `viz-node ${node.id === brain.selectedNodeId || brain.selectedNodeIds.has(node.id) ? 'selected' : ''}${brain.selectedNodeIds.has(node.id) ? ' in-group' : ''}${isGlobe ? ' viz-globe-node' : ''}${isGhost ? ' viz-bridge-ghost' : ''}`;
    el.dataset.type = 'comment';
    vizApplyNodeColor(el, node.color);   // a palette name or a hex code
    vizApplyNodeBg(el, node.bg);
    // Text settings ride on custom properties the note's text reads.
    if (node.textColor) el.style.setProperty('--note-text', vizColorMap(node.textColor));
    if (node.paraSpacing) el.style.setProperty('--note-para', BRAIN_PARA_SPACING[node.paraSpacing] || '0');
    brainNoteVars(el, node);   // alignment, font, sizes, spacing, code settings
    if (node.border && !isGlobe) el.dataset.border = node.border;
    // One of the nine animated borders (brain-borders.js): its card style, and its layer below.
    const bfx = !isGlobe && !node.shape && typeof brainBorderFx === 'function' ? brainBorderFx(node.border) : null;
    if (bfx) el.classList.add('bfx-card');
    const codeLang = isGlobe ? null : brainShownLang(node);
    if (codeLang) el.dataset.code = codeLang;   // a code note: brainNoteBodyHTML
    if (node.shape && !isGlobe) {
      el.dataset.shape = node.shape;
      if (node.rot) el.dataset.rot = node.rot;   // text and the timeline's + follow it in CSS
      if (node.angle) el.style.rotate = node.angle + 'deg';   // turned by its handle
      // An object's fill is the full Background colour, not a note's dark tint.
      if (node.bg) el.style.setProperty('--shape-fill-c', vizColorMap(node.bg));
    }
    if (node.border === 'manhua' && !isGlobe) {
      el.dataset.bubble = BRAIN_BUBBLE_IDS.has(node.bubble) ? node.bubble : 'speech';
      if (_brainBubbleRO) _brainBubbleRO.observe(el);
    }
    const isElectric = node.border === 'electric' && !isGlobe;
    const isMedieval = node.border === 'medieval' && !isGlobe;
    if (isElectric) brainEnsureElectricFilter();
    el.style.left = node.x + 'px';
    el.style.top = node.y + 'px';
    el.dataset.nodeId = node.id;
    const isHighlighted = brain.searchQuery && brain._highlightedIds && brain._highlightedIds.has(node.id);
    const isDimmed = brain.searchQuery && brain._highlightedIds && !brain._highlightedIds.has(node.id);
    if (isHighlighted) el.classList.add('viz-search-match');
    if (isDimmed) el.classList.add('viz-search-dim');
    // Only a size you actually dragged is honoured. The observer below used to
    // write w/h on its very first callback — the initial layout pass — so every
    // note silently froze at whatever its first render produced.
    const styleW = (node.userSized && node.w) ? `width:${node.w}px;` : `width:${brainNoteDefaultW(node, codeLang)}px;`;
    const styleH = (node.userSized && node.h) ? `height:${node.h}px;` : '';
    let brainCollapseBadge = '';
    if (node.collapsed) {
      const cnt = (node._collapsedChildren || []).length;
      brainCollapseBadge = `<span class="viz-collapse-badge" title="${cnt} hidden children">+${cnt}</span>`;
    }
    if (isGlobe) {
      // A bag, a step, Total money or a clock keeps its own icon and words
      // (brain-labels.js): they used to come out as "Idea Node".
      const lines = brainNodeLines(node);
      const icon = brainNodeIcon(node);
      const displayLabel = lines.length ? brainNodeName(node, 31) : 'Idea Node';
      const shown = lines.slice(0, 12).map(escapeHTML).join('<br>') + (lines.length > 12 ? '<br>…' : '');
      el.innerHTML = `
        <div class="viz-globe-circle" title="${escapeHTML(displayLabel)}">
          <i data-lucide="${icon}"></i>
        </div>
        <div class="viz-globe-expand" style="${styleW}">
          <div class="viz-node-header" style="align-items: flex-start;">
            <i data-lucide="${icon}" style="margin-top: 2px;"></i>
            <span class="viz-node-title" style="white-space: normal; overflow: visible; word-break: break-word; max-height: none;">${shown || 'Double-click or right-click to edit...'}</span>
          </div>
          <div class="viz-node-subtitle" style="margin-top: 4px;">${brainNodeKindName(node)}</div>
        </div>
        ${brainCollapseBadge}
      `;
    } else {
      // Objects draw under their label (the SVG comes first) and have no
      // placeholder: an arrow with no label is just an arrow.
      const objectLayer = node.shape ? '<svg class="shape-svg" aria-hidden="true"></svg>' : '';
      const objectTop = node.shape === 'timeline'
        ? '<div class="shape-tl-labels" aria-hidden="true"></div><button class="shape-tl-add" type="button" title="Extend the timeline" aria-label="Extend the timeline">+</button>' : '';
      el.innerHTML = `${isElectric ? BRAIN_ELECTRIC_BACK : ''}${objectLayer}<div class="viz-node-inner" style="${styleW}${styleH}">
        <div class="viz-comment-body">
          <div class="viz-comment-content">${node.time && typeof brainTimeBodyHTML === 'function' ? brainTimeBodyHTML(node)
            : node.wallet && typeof brainMoneyWalletHTML === 'function' ? brainMoneyWalletHTML(node)
            : node.cash && typeof brainMoneyCashHTML === 'function' ? brainMoneyCashHTML(node)
            : node.pack && typeof brainPackBodyHTML === 'function' ? brainPackBodyHTML(node)
            : node.todo && typeof brainTodoBodyHTML === 'function' ? brainTodoBodyHTML(node)
            : brainNoteBodyHTML(node, brainShownText(node))}</div>
        </div>
      </div>${isElectric ? BRAIN_ELECTRIC_FRONT : ''}${isMedieval ? BRAIN_MEDIEVAL_FRONT : ''}${bfx ? BRAIN_BORDER_FX[bfx] : ''}${node.border === 'manhua' ? '<div class="bb-resize" title="Resize" aria-hidden="true"></div>' : ''}${brainCollapseBadge}`;
      const grip = el.querySelector('.bb-resize');
      if (grip) grip.addEventListener('pointerdown', e => brainBubbleResizeStart(e, node.id, el));
      // A note that links to a library item: its tag and its button (brain-libref.js).
      if (node.ref && typeof brainRefDecorate === 'function') brainRefDecorate(el, node);
      // A time range: its wheels (brain-time.js).
      if (node.time && typeof brainTimeDecorate === 'function') brainTimeDecorate(el, node);
      // Total money's and a Spend / Add step's cards, and the cost chip under a plain note (brain-money.js).
      if (typeof brainMoneyDecorate === 'function') brainMoneyDecorate(el, node);
      // A bag's checklist or a tray of things (brain-pack.js).
      if (node.pack && typeof brainPackDecorate === 'function') brainPackDecorate(el, node);
      // A Task card: its title, steps, due date and timer (brain-todo.js).
      if (node.todo && typeof brainTodoDecorate === 'function') brainTodoDecorate(el, node);
      // The check mark put on it from its menu (brainCtxToggleCheck).
      if (node.checked && !node.todo) el.insertAdjacentHTML('beforeend', _brainCheckPop && _brainCheckPop.has(node.id) ? BRAIN_CHECK_BADGE.replace('brain-check-badge', 'brain-check-badge is-new') : BRAIN_CHECK_BADGE);
      // A task: its countdown pill on the bottom edge (brain-tasks.js).
      if (typeof brainTaskDecorate === 'function') brainTaskDecorate(el, node);
      // A directory: the folder mark on its other corner (brain-dir.js).
      if (node.dir && typeof brainDirBadgeHTML === 'function') {
        el.classList.add('is-dir');
        el.insertAdjacentHTML('beforeend', brainDirBadgeHTML(node));
      }
      if (objectTop) el.insertAdjacentHTML('beforeend', objectTop);
      if (node.shape) {
        el.insertAdjacentHTML('beforeend', '<button class="shape-rotate" type="button" title="Drag to rotate (Shift: 15° steps)" aria-label="Rotate"><i data-lucide="rotate-cw"></i></button>');
        el.querySelector(':scope > .shape-rotate').addEventListener('pointerdown', ev => brainShapeRotateStart(ev, node.id, el));
      }
      const extend = el.querySelector('.shape-tl-add');
      if (extend) {
        extend.addEventListener('pointerdown', e => e.stopPropagation());
        extend.addEventListener('click', e => { e.stopPropagation(); brainExtendTimeline(node.id); });
      }
    }
    // Measured and fitted after the render, with every other note, in one
    // pass (_brainFitRendered); then watched for a resize by hand.
    fits.push({ el, node, watch: (inner) => {
      // ResizeObserver always fires once for the current size the moment it
      // starts observing. Treating that as a resize baked the first layout's
      // height into the note for good, and the text was then clipped as soon as
      // it grew. Only later firings are a real drag of the corner handle.
      let initial = true;
      const obs = new ResizeObserver(() => {
        if (initial) { initial = false; return; }
        // Dragged smaller than its words, it stops at the nearest size that
        // still fits them -- and that is the size recorded, here and now. It
        // used to wait for the next callback, and a redraw in between (the
        // release of the drag is also a click on the note) rebuilt the note
        // from its old size: it sprang back to where it started.
        vizFitNoteHeight(inner);
        brainSizeElectric(el, inner); if (typeof brainSizeBorderFx === 'function') brainSizeBorderFx(el, inner);
        if (node.shape) brainPaintShape(el, node);
        if (node.task && typeof brainTaskLayout === 'function') brainTaskLayout(el);
        if (brainFitBubble(el, inner)) brainUpdateSVGLinks();
        else if (node.border === 'manhua') brainPaintBubbles();
        // Typing in the open editor changes the size too; that is not a
        // resize by hand, and recording it would freeze the note's height.
        if (performance.now() - (el._liveEditAt || 0) < 250) return;
        if (inner.offsetWidth > 0) { node.w = inner.offsetWidth; node.h = inner.offsetHeight; node.userSized = true; }
      });
      obs.observe(inner);
      _brainObservers.set(node.id, obs);
    } });
    if (!isGhost) {
      el.addEventListener('pointerdown', (e) => brainNodeMouseDown(e, node.id));
      el.addEventListener('click', (e) => brainNodeClick(e, node.id));
      el.addEventListener('contextmenu', (e) => brainNodeCtx(e, node.id));
      el.addEventListener('mouseenter', () => { if (typeof vizHoverFocus === 'function') vizHoverFocus(node.id); });
      el.addEventListener('mouseleave', () => { if (typeof vizHoverClear === 'function') vizHoverClear(); });
      // A directory note opens its own canvas instead; its text is edited
      // from its menu (Edit).
      el.addEventListener('dblclick', (e) => {
        e.stopPropagation(); brainHideAllMenus();
        if (node.dir && typeof brainDirEnter === 'function') brainDirEnter(node.id);
        else brainOpenEditor(node);
      });
      // Arrows, lines and timelines are drawings, not things to connect: no ports.
      if (!BRAIN_PORTLESS.has(node.shape)) ['top','right','bottom','left'].forEach(side => {
        const port = document.createElement('div');
        port.className = 'viz-port';
        port.dataset.side = side;
        port.dataset.nodeId = node.id;
        port.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          e.stopPropagation(); e.preventDefault();
          // The port sits over the last few pixels of every link arriving
          // here, arrowhead included -- exactly where you reach to move that
          // link -- so it used to swallow the press and start a new link
          // instead. Pressed on an arriving link's line, it takes that link's
          // tip; pressed clear of one, it starts a new link as before.
          const arriving = _brainLinkArrivingAt(e, node.id);
          if (arriving) _brainLinkEndDrag(e, arriving, 'tip');
          else brainPortDragStart(e, node.id, side);
        });
        el.appendChild(port);
      });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const lx = e.clientX - r.left, ly = e.clientY - r.top;
        const w = r.width, h = r.height;
        const dTop = ly, dBottom = h - ly, dLeft = lx, dRight = w - lx;
        const min = Math.min(dTop, dBottom, dLeft, dRight);
        el.dataset.nearSide = min === dTop ? 'top' : min === dBottom ? 'bottom' : min === dLeft ? 'left' : 'right';
      });
      el.addEventListener('mouseleave', () => { delete el.dataset.nearSide; });
    }
    nodesLayer.appendChild(el);
    renderedNodeMap.set(node.id, el);
  });
  setTimeout(() => _brainFitRendered(fits), 0);

  let svgContent = '';
  brain.links.filter(l => brainVisibleIds.has(l.from) && brainVisibleIds.has(l.to)).forEach(link => {
    const fn = brain.nodes.find(n => n.id === link.from), tn = brain.nodes.find(n => n.id === link.to);
    if (!fn || !tn) return;
    const fEl = renderedNodeMap.get(link.from), tEl = renderedNodeMap.get(link.to);
    const fw = fEl ? fEl.offsetWidth : 250, fh = fEl ? fEl.offsetHeight : 80;
    const tw = tEl ? tEl.offsetWidth : 250, th = tEl ? tEl.offsetHeight : 80;
    const d = typeof vizBezierPath === 'function'
      ? vizBezierPath(fn.x, fn.y, fw, fh, tn.x, tn.y, tw, th, link.fromSide, link.toSide)
      : `M ${fn.x + fw/2} ${fn.y + fh/2} L ${tn.x + tw/2} ${tn.y + th/2}`;
    const lc = link.color ? `stroke:${vizColorMap(link.color)};` : '';
    const arrowId = link.color ? vizArrowheadId(link.color) : 'viz-arrowhead-custom';
    // Older links have no arrowType; they were always drawn with one head.
    const arrowType = link.arrowType || 'arrow';
    const markerEnd = arrowType !== 'none' ? `marker-end="url(#${arrowId})"` : '';
    const markerStart = arrowType === 'double-arrow' ? `marker-start="url(#${arrowId}-back)"` : '';
    const isBridgeGhost = link.isBridge && (brainBridgeGhostIds.has(link.from) || brainBridgeGhostIds.has(link.to));
    const isFocusGhost = brain._focusedParentId && (!brainFocusIds.has(link.from) || !brainFocusIds.has(link.to));
    const isGhostLink = isBridgeGhost || isFocusGhost;
    const ghostStyle = isGhostLink ? 'opacity:0.3;stroke-dasharray:6,4;' : '';
    svgContent += `<g class="viz-link-group${isGhostLink ? ' viz-bridge-ghost-link' : ''}" data-link-id="${link.id}" oncontextmenu="brainLinkCtx(event,'${link.id}')">
      <path class="viz-link-hitbox" d="${d}"/>
      <path class="viz-link custom-link" d="${d}" style="${lc}${ghostStyle}" ${markerEnd} ${markerStart}/>
    </g>`;
  });
  if (brain.linkingFrom) {
    const fn = brain.nodes.find(n => n.id === brain.linkingFrom);
    if (fn) {
      const fEl = renderedNodeMap.get(brain.linkingFrom);
      const fw = fEl ? fEl.offsetWidth : 250, fh = fEl ? fEl.offsetHeight : 80;
      const side = brain._portDragSide || brain._linkFromSide || 'right';
      const port = typeof vizPortCenter === 'function' ? vizPortCenter(fn.x, fn.y, fw, fh, side) : { x: fn.x + fw / 2, y: fn.y + fh / 2 };
      svgContent += `<path id="viz-temp-link" class="viz-link custom-link" d="M ${port.x} ${port.y} L ${port.x} ${port.y}" style="pointer-events:none;"/>`;
    }
  }
  const existingDefs = svg ? svg.querySelector('defs') : null;
  if (svg) {
    svg.innerHTML = svgContent;
    // Brain draws with the main canvas's arrowhead markers, and switching
    // modules wipes the SVG (_vizResetRenderCache). Arriving at Brain that way
    // left no markers at all, so every link was drawn headless: it looked like
    // "None" while its real type, and the menu, said "Arrow".
    if (existingDefs && existingDefs.querySelector('marker')) svg.insertBefore(existingDefs, svg.firstChild);
    else if (typeof _vizBuildDefs === 'function') _vizBuildDefs(svg);
    vizSyncHeads();
    svg.querySelectorAll('g.viz-link-group').forEach(g => g.addEventListener('pointerdown', ev => brainLinkGrab(ev, g.dataset.linkId)));
  }
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: container });
  brainPaintBubbles();
  brainUpdateZoomDisplay();
  brainUpdateMinimap();
  if (typeof vizForce !== 'undefined' && vizForce.enabled) vizForceWake();
}

function brainNodeClick(e, nodeId) {
  e.stopPropagation();
  // Color paint mode (shared with viz canvas)
  if (typeof viz !== 'undefined' && viz.colorModeEnabled) {
    const node = brain.nodes.find(n => n.id === nodeId);
    if (node) { node.color = viz.colorPaintColor || null; brainRenderCanvas(); brainSaveCurrentVersion(); }
    return;
  }
  if (brain.linkingFrom) {
    // Port drag completes via its own mouseup listener — skip if an actual drag is in progress
    if (brain._portDragging) return;
    if (brain.linkingFrom !== nodeId) {
      // Detect if the click was on a specific port circle
      const portEl = e.target.closest('.viz-port');
      brainPushUndo();
      const fromId = brain.linkingFrom;
      const fromSide = brain._linkFromSide || null;

      // Build the link with side info
      if (!brain.links.find(l =>
        (l.from === fromId && l.to === nodeId) ||
        (l.from === nodeId && l.to === fromId)
      )) {
        const fromNode = brain.nodes.find(n => n.id === fromId);
        const toNode   = brain.nodes.find(n => n.id === nodeId);
        const toFEl    = document.querySelector(`.viz-node[data-node-id="${nodeId}"]`);
        let toSide;

        if (portEl && portEl.dataset.side) {
          // Clicked directly on a port circle
          toSide = portEl.dataset.side;
        } else if (toFEl) {
          const rect = toFEl.getBoundingClientRect();
          const lx = e.clientX - rect.left, ly = e.clientY - rect.top;
          const w = rect.width, h = rect.height;
          const ef = 0.25;
          const inCX = lx > w * ef && lx < w * (1 - ef);
          const inCY = ly > h * ef && ly < h * (1 - ef);
          if (inCX && inCY) {
            // Center zone — auto from node centers
            const tw = toFEl.offsetWidth, th = toFEl.offsetHeight;
            const dx = (toNode.x + tw / 2) - (fromNode.x + tw / 2);
            const dy = (toNode.y + th / 2) - (fromNode.y + th / 2);
            toSide = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'left' : 'right') : (dy >= 0 ? 'top' : 'bottom');
          } else {
            const dTop = ly, dBottom = h - ly, dLeft = lx, dRight = w - lx;
            const minD = Math.min(dTop, dBottom, dLeft, dRight);
            toSide = minD === dTop ? 'top' : minD === dBottom ? 'bottom' : minD === dLeft ? 'left' : 'right';
          }
        } else {
          const tw = 250, th = 80;
          const dx = (toNode.x + tw / 2) - (fromNode.x + 125);
          const dy = (toNode.y + th / 2) - (fromNode.y + 40);
          toSide = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'left' : 'right') : (dy >= 0 ? 'top' : 'bottom');
        }

        const isBridge = (fromNode && fromNode.collapsed) || (toNode && toNode.collapsed);
        const bridgeSrc = isBridge ? (fromNode && fromNode.collapsed ? fromId : nodeId) : null;
        brain.links.push({
          id: 'bl_' + generateId(), from: fromId, to: nodeId,
          color: null, ..._brainLastLinkStyle(), fromSide, toSide,
          isBridge: isBridge || false, bridgeSourceId: bridgeSrc
        });
        brainRenderCanvas(); brainSaveCurrentVersion();
      }
    }
    brain._linkFromSide = null;
    brainCancelLinking();
    return;
  }
  if (brain.linkModeEnabled) {
    // Port clicks are handled separately in brainPortDragStart
    if (!e.target.closest('.viz-port')) {
      brain._linkFromSide = null;
      brainStartLinking(nodeId);
    }
    return;
  }
  // The select tool, or Shift / Ctrl: the note joins the selection or leaves it.
  // The release of a group drag is not a click: the group stays selected.
  if (brain._hasDraggedGroup) { brain._hasDraggedGroup = false; return; }
  if (viz.selectMode || e.shiftKey || e.ctrlKey || e.metaKey) {
    brainToggleInSelection(nodeId);
    return;
  }
  brain.selectedNodeIds.clear();
  vizUpdateSelectionChip();
  brain.selectedNodeId = nodeId;
  // Selecting is only a mark on the notes. Redrawing the canvas for it ran
  // twice in every double-click that opens a note, and the redraw's sizing
  // pass then landed in the editor's opening frames (traced: a 15 ms stall).
  // A size taken from a corner drag still redraws, as below.
  if (_brainHarvestSize(nodeId)) brainRenderCanvas();
  else brainPaintSelection();
}

/* A size dragged by the corner handle, read straight off the note before a
   redraw replaces it. The resize observer records sizes a frame late, and the
   release of a corner drag is also a click on the note, whose redraw rebuilt
   it from the size it had before: it sprang back. A note dragged smaller than
   its words is first fitted to them, so what is kept is the nearest size that
   fits. A size the render set itself (no height of its own, or the one it was
   given) is left alone, and so is one that typing in the editor caused.
   True when it kept a new size, and the note is to be redrawn with it. */
function _brainHarvestSize(nodeId) {
  const node = brain.nodes.find(n => n.id === nodeId);
  const el = document.querySelector(`.viz-node[data-node-id="${nodeId}"]`);
  const inner = el && el.querySelector(':scope > .viz-node-inner');
  if (!node || !inner || !inner.style.height || !inner.offsetWidth) return false;
  if (el._liveEditAt && performance.now() - el._liveEditAt < 250) return false;   // typing, not a drag
  vizFitNoteHeight(inner);
  const w = inner.offsetWidth, h = inner.offsetHeight;
  if (node.userSized && w === node.w && h === node.h) return false;
  node.w = w; node.h = h; node.userSized = true;
  brainSaveCurrentVersion();
  return true;
}

/* ── Copy, paste and duplicate notes ────────────────────────────
   Ctrl+C copies the selected note; Ctrl+V drops a copy where the pointer is
   -- the copied note, or with nothing copied, the selected one -- and Ctrl+D
   duplicates the selected one beside it. A copy is the whole note (text,
   look, code, a library link) with a new id and no links. */
let _brainClip = null;
let _brainPointer = null;
document.addEventListener('pointermove', e => { _brainPointer = { x: e.clientX, y: e.clientY }; }, { passive: true });

function brainCopyNode(nodeId) {
  const node = brain.nodes.find(n => n.id === nodeId);
  if (!node) return false;
  _brainClip = JSON.parse(JSON.stringify(node));
  if (typeof brainDirPack === 'function') brainDirPack(_brainClip);   // a directory takes its canvases along
  if (typeof toast === 'function') toast('Note copied. Ctrl+V pastes it.', { type: 'info' });
  return true;
}

function brainPasteNode(fromId) {
  const src = fromId ? brain.nodes.find(n => n.id === fromId) : (_brainClip || (brain.selectedNodeId && brain.nodes.find(n => n.id === brain.selectedNodeId)));
  if (!src) return false;
  brainPushUndo();
  const copy = JSON.parse(JSON.stringify(src));
  copy.id = 'bn_' + generateId();
  copy.createdAt = copy.updatedAt = Date.now();   // made now, whatever the original's dates
  delete copy.checkedAt;
  delete copy.collapsed;
  delete copy._collapsedChildren;
  // A directory gets its own copies of its canvases (brain-dir.js).
  if (typeof brainDirUnpack === 'function') brainDirUnpack(copy); else delete copy.dirPack;
  // A bag's things get ids of their own: two cards sharing one confused a move between them.
  if (copy.pack && typeof brainPackFreshIds === 'function') brainPackFreshIds(copy.pack);
  // Under the pointer when it is over the canvas; otherwise just down and to
  // the right of the original, stepping further for each paste in a row.
  const c = document.getElementById('viz-canvas-container');
  const r = c && c.getBoundingClientRect();
  const p = _brainPointer;
  if (!fromId && r && p && p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom) {
    copy.x = Math.round((p.x - r.left - brain.pan.x) / brain.zoom - 20);
    copy.y = Math.round((p.y - r.top - brain.pan.y) / brain.zoom - 20);
  } else {
    let x = (src.x || 0) + 32, y = (src.y || 0) + 32;
    while (brain.nodes.some(n => n.x === x && n.y === y)) { x += 32; y += 32; }
    copy.x = x; copy.y = y;
  }
  if (copy.task) {   // a copy starts fresh, its timer where the original's floats
    copy.task = copy.task.pos ? { dur: copy.task.dur, state: 'idle', pos: copy.task.pos } : { dur: copy.task.dur, state: 'idle' };
    delete copy.checked;
  }
  brain.nodes.push(copy);
  brain.selectedNodeId = copy.id;
  brainRenderCanvas(); brainSaveCurrentVersion();
  return true;
}

/* ── Dragging and panning, on pointer events ──────────────────
   Brain had its own copy of all of this, bound to mouse events only and with
   the same read/write thrash in the link repaint. It shares the engine now:
   one geometry snapshot per drag, one repaint per frame, and a finger works. */

function brainNodeMouseDown(e, nodeId) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  e.stopPropagation();
  if (typeof viz !== 'undefined' && viz.colorModeEnabled) return;
  if (viz.selectMode) return;   // the select tool only selects: nothing is dragged
  const node = brain.nodes.find(n => n.id === nodeId);
  if (!node) return;
  // Pressing a note outside the group starts a fresh selection; a note in it
  // drags the whole group.
  if (!brain.selectedNodeIds.has(nodeId) && !(e.shiftKey || e.ctrlKey || e.metaKey)) brain.selectedNodeIds.clear();
  const inner = e.target.closest('.viz-node-inner');
  if (inner) {
    const rect = inner.getBoundingClientRect();
    if ((e.clientX - rect.left) / brain.zoom > inner.offsetWidth - 25 && (e.clientY - rect.top) / brain.zoom > inner.offsetHeight - 25) return;
  }
  const container = document.getElementById('viz-canvas-container');
  const rect = container ? container.getBoundingClientRect() : { left: 0, top: 0 };
  // Undo is pushed on the first actual MOVE, not here — pressing on a node to
  // select it used to bank a snapshot, so after clicking a few nodes Ctrl+Z
  // did nothing visible several times in a row before it reached a real edit.
  brain._undoArmed = true;
  brain.draggingNode = nodeId; brain._hasDragged = false; brain._dragStartPos = { x: e.clientX, y: e.clientY };
  brain.dragOffset.x = (e.clientX - rect.left - brain.pan.x) / brain.zoom - node.x;
  brain.dragOffset.y = (e.clientY - rect.top - brain.pan.y) / brain.zoom - node.y;
  vizGeom.graph = vizVisibleGraph();
  vizGeomHold(vizGeom.graph);
  document.addEventListener('pointermove', brainNodeDrag);
  document.addEventListener('pointerup', brainNodeDragEnd);
  document.addEventListener('pointercancel', brainNodeDragEnd);
}

function brainNodeDrag(e) {
  if (brainIsLocked()) return;          // read-only version
  if (!brain.draggingNode) return;
  if (!brain._hasDragged) {
    if (brain._dragStartPos && Math.abs(e.clientX - brain._dragStartPos.x) < 3 && Math.abs(e.clientY - brain._dragStartPos.y) < 3) return;
    brain._hasDragged = true;
    if (brain._undoArmed) { brainPushUndo(); brain._undoArmed = false; }
    brain._prevDragPos = { x: e.clientX, y: e.clientY };
  }
  const node = brain.nodes.find(n => n.id === brain.draggingNode);
  if (!node) return;
  const container = document.getElementById('viz-canvas-container');
  const rect = container ? container.getBoundingClientRect() : { left: 0, top: 0 };
  const newX = (e.clientX - rect.left - brain.pan.x) / brain.zoom - brain.dragOffset.x;
  const newY = (e.clientY - rect.top - brain.pan.y) / brain.zoom - brain.dragOffset.y;

  if (viz.flowyDragEnabled && brain._prevDragPos) {
    const dx = (e.clientX - brain._prevDragPos.x) / brain.zoom;
    const dy = (e.clientY - brain._prevDragPos.y) / brain.zoom;
    brainFlowDragConnected(brain.draggingNode, dx, dy, new Set([brain.draggingNode]));
  }
  brain._prevDragPos = { x: e.clientX, y: e.clientY };

  const gdx = newX - node.x, gdy = newY - node.y;
  node.x = newX;
  node.y = newY;
  const el = document.querySelector(`.viz-node[data-node-id="${node.id}"]`);
  if (el) { _brainDragPlace(el, node, true); el.classList.add('dragging'); }
  // The rest of the group comes along.
  if (brain.selectedNodeIds.size > 1 && brain.selectedNodeIds.has(node.id) && (gdx || gdy)) {
    brain._hasDraggedGroup = true;
    brain.selectedNodeIds.forEach(id => {
      if (id === node.id) return;
      const o = brain.nodes.find(n => n.id === id);
      if (!o) return;
      o.x += gdx; o.y += gdy;
      const oe = document.querySelector(`.viz-node[data-node-id="${id}"]`);
      if (oe) _brainDragPlace(oe, o);
    });
  }
  vizSchedulePaint(() => { brainUpdateSVGLinks(); brainUpdateMinimap(); });
}

/* A note being dragged moves on its own GPU layer: `translate` from where it
   was drawn, not left/top. left/top laid the canvas out again and repainted
   the note and everything under it on every frame of the drag -- its border's
   glow and blur layers, pictures, the notes it passed over -- which is what
   made dragging lag. The layer is only moved; nothing is redrawn. left/top
   are written once, on the drop (_brainDragSettle). With the force layout on,
   the simulation writes left/top of every note but the one held, so the
   others it moves (a group, Flowy drag) keep left/top there. */
function _brainDragPlace(el, n, held) {
  const sim = typeof vizForce !== 'undefined' && vizForce.enabled;
  if (!held && sim) { el.style.left = n.x + 'px'; el.style.top = n.y + 'px'; return; }
  if (!el._dragBase) {
    el._dragBase = { x: parseFloat(el.style.left) || 0, y: parseFloat(el.style.top) || 0 };
    el.style.willChange = 'translate';
    (brain._dragEls || (brain._dragEls = new Set())).add(el);
  }
  el.style.translate = (n.x - el._dragBase.x) + 'px ' + (n.y - el._dragBase.y) + 'px';
}

/** The drop: every note moved on a layer goes back to plain left/top. */
function _brainDragSettle() {
  const els = brain._dragEls;
  brain._dragEls = null;
  if (!els) return;
  els.forEach(el => {
    const n = brain.nodes.find(x => x.id === el.dataset.nodeId);
    if (n) { el.style.left = n.x + 'px'; el.style.top = n.y + 'px'; }
    el.style.translate = '';
    el.style.willChange = '';
    el._dragBase = null;
  });
}

function brainFlowDragConnected(nodeId, dx, dy, visited) {
  const connected = brain.links
    .filter(l => l.from === nodeId || l.to === nodeId)
    .map(l => l.from === nodeId ? l.to : l.from)
    .filter(id => !visited.has(id));
  connected.forEach(id => {
    visited.add(id);
    const n = brain.nodes.find(n => n.id === id);
    if (n) {
      n.x += dx; n.y += dy;
      const el = document.querySelector(`.viz-node[data-node-id="${id}"]`);
      if (el) _brainDragPlace(el, n);
    }
    brainFlowDragConnected(id, dx, dy, visited);
  });
}

/** The shared painter: one read pass, one write pass. */
function brainUpdateSVGLinks() {
  vizPaintLinks(vizGeom.held && vizGeom.graph ? vizGeom.graph : null);
  brainPaintBubbles();   // bubbles follow their notes wherever links do
}

function brainNodeDragEnd() {
  vizCancelScheduledPaint();
  // Keep the id: the snap block below read brain.draggingNode AFTER it had been
  // set to null, so the condition was never true and Snap to grid did nothing
  // at all — the toolbar toggle was decorative.
  const droppedId = brain.draggingNode;
  if (droppedId) { const el = document.querySelector(`.viz-node[data-node-id="${droppedId}"]`); if (el) el.classList.remove('dragging'); }
  brain.draggingNode = null;
  brain._prevDragPos = null;
  document.removeEventListener('pointermove', brainNodeDrag);
  document.removeEventListener('pointerup', brainNodeDragEnd);
  document.removeEventListener('pointercancel', brainNodeDragEnd);
  vizGeomRelease();
  if (brain._hasDragged) {
    // Land on the grid the canvas draws, when snapping is on.
    if (brainOpts().snap && droppedId) {
      const group = brain.selectedNodeIds.has(droppedId) ? brain.selectedNodeIds : new Set([droppedId]);
      group.forEach(id => {
        const n = brain.nodes.find(x => x.id === id);
        if (n) { n.x = brainSnap(n.x); n.y = brainSnap(n.y); }
      });
    }
    _brainDragSettle();
    brainRenderCanvas(); brainSaveCurrentVersion();
  }
  _brainDragSettle();   // nothing moved, or the redraw was held: still no layer left behind
  brain._hasDragged = false;
  brain._undoArmed = false;
}

const _brainPointers = new Map();
let _brainPinch = null;

function brainCanvasMouseDown(e) {
  if (e.target.closest('.viz-node') || e.target.closest('.viz-minimap')) return;
  if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1) return;
  if (e.button === 1) e.preventDefault();   // the middle button pans, never autoscrolls
  _brainPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (_brainPointers.size === 2) {
    const pts = [..._brainPointers.values()];
    _brainPinch = {
      dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
      zoom: brain.zoom, cx: (pts[0].x + pts[1].x) / 2, cy: (pts[0].y + pts[1].y) / 2
    };
    brain.isPanning = false;
    return;
  }
  if (_brainPointers.size > 2) return;
  // The select tool's box (Shift or Ctrl draws one without it).
  if (!vizPanPress(e) && (viz.selectMode || e.shiftKey || e.ctrlKey || e.metaKey) && brain.activeVersionId) {
    brainMarqueeStart(e);
    return;
  }
  vizStopTween();
  brain.isPanning = true;
  brain.panStart = { x: e.clientX, y: e.clientY };
  brain.panStartOffset = { ...brain.pan };
  const container = document.getElementById('viz-canvas-container');
  if (container) container.classList.add('panning');
}

function brainCanvasMouseMove(e) {
  if (_brainPointers.has(e.pointerId)) _brainPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (_brainPinch && _brainPointers.size >= 2) {
    const pts = [..._brainPointers.values()];
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
    const container = document.getElementById('viz-canvas-container');
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const mx = _brainPinch.cx - rect.left, my = _brainPinch.cy - rect.top;
    const tx = (mx - brain.pan.x) / brain.zoom, ty = (my - brain.pan.y) / brain.zoom;
    brain.zoom = vizClampZoom(_brainPinch.zoom * (dist / _brainPinch.dist));
    brain.pan.x = mx - tx * brain.zoom;
    brain.pan.y = my - ty * brain.zoom;
    vizApplyTransform();
    brainUpdateZoomDisplay();
    return;
  }
  if (brain.marquee) { brainMarqueeMove(e); return; }

  if (brain.linkingFrom) {
    const tempLink = document.getElementById('viz-temp-link');
    const container = document.getElementById('viz-canvas-container');
    if (tempLink && container) {
      const rect = container.getBoundingClientRect();
      const snap = brain._portDragging && brain._portSnap;
      const mx = ((snap ? snap.x : e.clientX) - rect.left - brain.pan.x) / brain.zoom;
      const my = ((snap ? snap.y : e.clientY) - rect.top - brain.pan.y) / brain.zoom;
      const d = tempLink.getAttribute('d') || '';
      const m = d.match(/M (\S+) (\S+)/);
      if (m) {
        const fx = parseFloat(m[1]), fy = parseFloat(m[2]);
        const cp = vizTempLinkCP(fx, fy, mx, my, brain._portDragSide || null, snap ? snap.side : null);
        tempLink.setAttribute('d', `M ${fx} ${fy} C ${cp.c1x} ${cp.c1y}, ${cp.c2x} ${cp.c2y}, ${mx} ${my}`);
      }
    }
  }
  if (!brain.isPanning) return;
  brain.pan.x = brain.panStartOffset.x + (e.clientX - brain.panStart.x);
  brain.pan.y = brain.panStartOffset.y + (e.clientY - brain.panStart.y);
  vizSchedulePaint(() => vizApplyTransform());
}

/**
 * Document-level: this runs for EVERY pointerup on the page while Brain is
 * open, not just ones on the canvas.
 *
 * It used to call brainSaveCurrentVersion() unconditionally, which repainted
 * the "Saved just now" chip in the canvas toolbar. That chip sits in the same
 * flex row as the Brain toolbar buttons, so rewriting it between mouseup and
 * click reflowed the row and the browser never dispatched the click at all —
 * which is why those buttons needed a second press to do anything.
 */
function brainCanvasMouseUp(e) {
  if (e && e.pointerId !== undefined) _brainPointers.delete(e.pointerId);
  if (_brainPointers.size < 2 && _brainPinch) { _brainPinch = null; brainSaveCurrentVersion(); }
  if (brain.marquee) { brainMarqueeEnd(e); return; }
  if (!brain.isPanning) return;
  vizCancelScheduledPaint();
  brain.isPanning = false;
  const container = document.getElementById('viz-canvas-container');
  if (container) container.classList.remove('panning');
  const moved = brain.pan.x !== brain.panStartOffset.x || brain.pan.y !== brain.panStartOffset.y;
  if (moved) { vizApplyTransform(); brainSaveCurrentVersion(); }
  // A click on empty canvas (a press that did not pan) deselects. Nothing did,
  // so a note's highlight or an object's dashed box stayed after clicking away.
  else if (brain.selectedNodeId || brain.selectedNodeIds.size) brainClearSelection();
}

let _brainWheelSaveTimer = null;

function brainCanvasWheel(e) {
  e.preventDefault();
  const container = document.getElementById('viz-canvas-container');
  if (!container) return;
  vizStopTween();
  const rect = container.getBoundingClientRect();
  const mx = e.clientX - rect.left, my = e.clientY - rect.top;
  const tx = (mx - brain.pan.x) / brain.zoom, ty = (my - brain.pan.y) / brain.zoom;
  const factor = e.deltaY > 0 ? 0.92 : 1.087;
  const newZoom = vizClampZoom(brain.zoom * factor);
  brain.pan.x = mx - tx * newZoom; brain.pan.y = my - ty * newZoom;
  brain.zoom = newZoom;
  // Transform-only (full re-render per wheel tick was rebuilding all nodes)
  vizApplyTransform();
  brainUpdateZoomDisplay();
  clearTimeout(_brainWheelSaveTimer);
  _brainWheelSaveTimer = setTimeout(() => brainSaveCurrentVersion(), 400);
}

/* ── What a double-click makes ──────────────────────────────────
   Another of what you last pressed, right-clicked or added, so a run of
   them is one double-click each: after a Spend / Add step a new step (its
   amount ready to type), after a bag a bag, after Total money, a tray or a
   time range another of those. After a plain note, or before anything, a
   plain note; pressing a drawing changes nothing. Kept for this visit only. */
let _brainLastKind = 'note';

/** 'cash' | 'wallet' | 'time' | 'bag' | 'tray' | 'note'. */
function brainNodeKind(node) {
  if (!node) return 'note';
  if (node.cash) return 'cash';
  if (node.wallet) return 'wallet';
  if (node.time) return 'time';
  if (node.pack) return node.pack.tray ? 'tray' : 'bag';
  if (node.todo) return 'todo';
  return 'note';
}

function brainRememberKind(node) {
  if (node && !node.shape) _brainLastKind = brainNodeKind(node);
}

// Any press on a note, even on a card's own controls (which stop the press
// before the note sees it): the capture phase sees it first.
document.addEventListener('pointerdown', e => {
  const el = e.target.closest && e.target.closest('.viz-node');
  if (!el || !el.dataset.nodeId || !el.parentElement || el.parentElement.id !== 'viz-nodes-layer') return;
  brainRememberKind(brain.nodes.find(n => n.id === el.dataset.nodeId));
}, true);

function brainCanvasDblClick(e) {
  if (!brain.activeVersionId) return;
  if (e.target.closest('.viz-node') || e.target.closest('.viz-minimap')) return;
  const container = document.getElementById('viz-canvas-container');
  if (!container) return;
  const rect = container.getBoundingClientRect();
  const x = (e.clientX - rect.left - brain.pan.x) / brain.zoom;
  const y = (e.clientY - rect.top - brain.pan.y) / brain.zoom;
  const kind = _brainLastKind;
  if ((kind === 'cash' || kind === 'wallet') && typeof brainMoneyInsert === 'function') brainMoneyInsert(x, y, kind === 'cash' ? 'cash' : undefined);
  else if (kind === 'time' && typeof brainTimeInsert === 'function') brainTimeInsert(x, y);
  else if ((kind === 'bag' || kind === 'tray') && typeof brainPackInsert === 'function') brainPackInsert(x, y, kind === 'tray');
  else if (kind === 'todo' && typeof brainTodoInsert === 'function') brainTodoInsert(x, y);
  else brainAddCommentNode(x, y);
}

function brainCanvasCtx(e) {
  if (e.target.closest('.viz-node')) return;
  e.preventDefault();
  brainHideAllMenus();
  const menu = document.getElementById('brain-canvas-ctx');
  if (!menu) return;
  const container = document.getElementById('viz-canvas-container');
  const rect = container ? container.getBoundingClientRect() : { left: 0, top: 0 };
  brain.contextPos = { x: (e.clientX - rect.left - brain.pan.x) / brain.zoom, y: (e.clientY - rect.top - brain.pan.y) / brain.zoom };
  if (typeof vizPositionMenu === 'function') vizPositionMenu(menu, e.clientX, e.clientY);
  else { menu.style.left = e.clientX + 'px'; menu.style.top = e.clientY + 'px'; menu.classList.remove('hidden'); }
}

/** Make sure there is a version to add to (a first note or object makes one). */
function _brainEnsureVersion() {
  if (brain.activeVersionId) return;
  const id = 'bv_' + generateId();
  brain.versions.push({ id, name: 'Default Version', folderId: null, nodes: [], links: [], pan: { x: 0, y: 0 }, zoom: 1,
    createdAt: Date.now(), updatedAt: Date.now() });
  brain.activeVersionId = id;
  brain.dirPath = [];
  brainSave();
  brainRenderSidebar();
  brainUpdateCanvasToolbar();
}

function brainAddCommentNode(x, y) {
  brainPushUndo();
  _brainEnsureVersion();

  const cx = x !== undefined ? x : ((-brain.pan.x / brain.zoom) + 200);
  const cy = y !== undefined ? y : ((-brain.pan.y / brain.zoom) + 200);
  const id = 'bn_' + generateId();
  /* A double-click or "Add note here" puts the note's corner exactly where it
     was asked for. Only the toolbar's add, which has no place, scatters a
     little so a few in a row do not stack; the scatter used to apply to all of
     them, so a note landed up to 20 units off the spot (more, zoomed in). */
  const placed = x !== undefined && y !== undefined;
  const scatter = () => placed ? 0 : (Math.random() - 0.5) * 40;
  const node = { id, commentContent: '', color: null, x: cx + scatter(), y: cy + scatter() };
  _brainLastKind = 'note';   // the next double-click makes a note too
  Object.assign(node, _brainLastStyle());   // the look you last gave a note
  // ...and Code mode, if the last note you saved was code.
  let lastCode = '';
  try { lastCode = localStorage.getItem('ssp.brainNewNoteCode') || ''; } catch (_) { lastCode = ''; }
  if (lastCode && BRAIN_CODE_LANGS.some(l => l[0] === lastCode)) node.codeLang = lastCode;
  brain.nodes.push(node);
  brain.selectedNodeId = id;
  brainRenderCanvas();
  // Opened once the redraw's fit pass (queued by the render, so it runs first)
  // is done: in the same task, the redraw and the fitting of every note landed
  // on the editor's first frames and its entrance stuttered.
  setTimeout(() => {
    const n = brain.nodes.find(x => x.id === id);
    if (n && document.body.dataset.route === 'visualization') brainOpenEditor(n);
  }, 0);
}

function brainDeleteNode(nodeId, sure) {
  // A directory note asks twice: a whole canvas, or several, go with it (brain-dir.js).
  const doomed = brain.nodes.find(n => n.id === nodeId);
  if (!sure && typeof brainDirGuardsDelete === 'function' && brainDirGuardsDelete(doomed)) {
    brainDirConfirmDelete(doomed, () => brainDeleteNode(nodeId, true));
    return;
  }
  brainPushUndo();
  brain.nodes = brain.nodes.filter(n => n.id !== nodeId);
  brain.links = brain.links.filter(l => l.from !== nodeId && l.to !== nodeId);
  if (brain.selectedNodeId === nodeId) brain.selectedNodeId = null;
  if (brain._focusedParentId) {
    const desc = vizGetAllDescendants(brain._focusedParentId, brain.nodes, brain.links);
    if (desc.size === 0) brain._focusedParentId = null;
  }
  brainRenderCanvas(); brainSaveCurrentVersion();
}

/* The note window's header tools, left to right: the open mode's settings,
   then the Text | Code switch. Narrow, the settings fold behind one button
   (a container query on the header). */
function _brainCeStepHTML(opt, label, min, max) {
  return `<div class="viz-ce-step" data-opt="${opt}" data-min="${min}" data-max="${max}" role="group" aria-label="${label}" title="${label}">`
    + `<button type="button" data-d="-1" aria-label="Smaller">&minus;</button><span class="v"></span><button type="button" data-d="1" aria-label="Larger">+</button></div>`;
}
function _brainCeDdHTML(opt, label, icon, items) {
  return `<div class="viz-ce-dd" data-opt="${opt}"><button type="button" class="viz-ce-dd-btn" aria-haspopup="listbox" aria-expanded="false" title="${label}" aria-label="${label}">`
    + `<i data-lucide="${icon}"></i><span class="v"></span><i data-lucide="chevron-down" class="viz-ce-chev"></i></button>`
    + `<div class="viz-ce-dd-menu hidden" role="listbox" aria-label="${label}"><div class="viz-ce-dd-title">${label}</div>`
    + items.map(([v, t]) => `<button type="button" role="option" data-value="${v}">${t}</button>`).join('') + '</div></div>';
}
function _brainEditorToolsHTML() {
  return `<div class="viz-ce-tools">
    <button class="viz-ce-opts-btn" id="viz-ce-opts-btn" type="button" aria-expanded="false" aria-controls="viz-ce-opts" title="Settings" aria-label="Settings"><i data-lucide="sliders-horizontal"></i></button>
    <div class="viz-ce-opts" id="viz-ce-opts" data-mode="text" role="toolbar" aria-label="Note settings">
      <div class="viz-ce-optgroup" data-for="code">
        <div class="viz-ce-lang">
          <button class="viz-ce-lang-btn" id="viz-ce-lang" type="button" aria-haspopup="listbox" aria-expanded="false" title="Language"><span id="viz-ce-lang-name">C</span><i data-lucide="chevron-down"></i></button>
          <div class="viz-ce-lang-menu hidden" id="viz-ce-lang-menu" role="listbox" aria-label="Language">
            ${BRAIN_CODE_LANGS.map(([k, n]) => `<button type="button" role="option" data-lang="${k}">${n}</button>`).join('')}
          </div>
        </div>
        ${_brainCeStepHTML('codeSize', 'Code size', 10, 24)}
        ${_brainCeDdHTML('codeLine', 'Line height', 'unfold-vertical', [[1.2, '1.2 Tight'], [1.5, '1.5 Normal'], [1.8, '1.8 Loose']])}
        ${_brainCeDdHTML('codeTab', 'Tab width', 'indent-increase', [[2, '2 spaces'], [4, '4 spaces'], [8, '8 spaces']])}
        <button type="button" class="viz-ce-tg" data-opt="codeWrap" aria-pressed="true" title="Wrap long lines" aria-label="Wrap long lines"><i data-lucide="wrap-text"></i></button>
      </div>
      <div class="viz-ce-optgroup" data-for="text">
        ${_brainCeStepHTML('fontSize', 'Text size', 10, 28)}
        ${_brainCeDdHTML('lineSpacing', 'Line spacing', 'unfold-vertical', [[1, '1.0'], [1.15, '1.15'], [1.5, '1.5'], [2, '2.0']])}
        ${_brainCeDdHTML('fontFamily', 'Font', 'type', [['', 'Default'], ['arial', 'Arial'], ['sans', 'Sans-serif'], ['comic', 'Comic (Manga)']])}
        <div class="viz-ce-seg" data-opt="textAlign" role="group" aria-label="Alignment">
          <button type="button" data-value="left" title="Align left" aria-label="Align left"><i data-lucide="align-left"></i></button>
          <button type="button" data-value="center" title="Centre" aria-label="Centre"><i data-lucide="align-center"></i></button>
          <button type="button" data-value="right" title="Align right" aria-label="Align right"><i data-lucide="align-right"></i></button>
        </div>
      </div>
    </div>
    <div class="viz-ce-mode" id="viz-ce-mode" data-active="text" role="group" aria-label="Note type">
      <span class="viz-ce-mode-ink" aria-hidden="true"></span>
      <button type="button" data-mode="text" aria-pressed="true" title="Text: plain prose"><i data-lucide="type"></i><span>Text</span></button>
      <button type="button" data-mode="code" aria-pressed="false" title="Code: highlighted, auto-indented, brackets closed for you"><i data-lucide="code-xml"></i><span>Code</span></button>
    </div>
  </div>`;
}
const BRAIN_FONT_NAMES = { '': 'Default', arial: 'Arial', sans: 'Sans', comic: 'Comic' };

function brainOpenEditor(node) {
  if (node && node.time) return;   // a time range has no text to edit: its digits are its wheels (brain-time.js)
  // Total money's and a Spend / Add step's only words are their amount: type that instead (brain-money.js).
  if (node && (node.wallet || node.cash)) { if (typeof brainMoneyEditAmount === 'function') brainMoneyEditAmount(node.id); return; }
  // A bag or tray: its things are edited on the card; Edit renames it (brain-pack.js).
  if (node && node.pack) { if (typeof brainPackRename === 'function') brainPackRename(node.id); return; }
  // A Task card: Edit renames it; its steps and details are edited on the card (brain-todo.js).
  if (node && node.todo) { if (typeof brainTodoRename === 'function') brainTodoRename(node.id); return; }
  if (typeof vizHoverClear === 'function') vizHoverClear();
  let overlay = document.getElementById('viz-comment-editor-overlay');
  // Unblurred, the canvas behind takes clicks, so another note can be opened
  // while this one is. Only Save & Close keeps typing, so that note goes back
  // to its saved text; the window keeps its place and state.
  let carry = null;
  if (overlay) {
    if (typeof overlay._discard === 'function') overlay._discard();
    if (typeof dictDetach === 'function') dictDetach(overlay.querySelector('textarea'));   // voice typing stays with its note
    const prevWin = overlay.querySelector('.viz-comment-editor-window');
    carry = { floating: overlay.classList.contains('is-floating'), at: prevWin ? prevWin.style.translate : '' };
    overlay.remove();
  }
  overlay = document.createElement('div');
  overlay.id = 'viz-comment-editor-overlay';
  // Floating from its very first frame when that is how it opens. Made boxed
  // and floated a moment later, it showed the canvas blurred and then faded
  // the blur away (the overlay transitions its backdrop) on every new note.
  const opensFloating = carry ? !!carry.floating
    : !!(typeof winMemGet === 'function' && (winMemGet('brainNote') || {}).floating);
  overlay.className = 'viz-comment-editor-overlay' + (opensFloating ? ' is-floating' : '');
  document.body.appendChild(overlay);
  overlay.innerHTML = `<div class="viz-comment-editor-window">
    <div class="viz-comment-editor-header">
      <i data-lucide="brain-circuit"></i>
      <span>Brain Note</span>
      ${node.shape ? '' : _brainEditorToolsHTML()}
      <button class="viz-comment-editor-close viz-comment-editor-min" id="viz-comment-editor-min" title="Unblur the canvas behind the note" aria-label="Unblur the canvas behind the note"><i data-lucide="minus"></i></button>
      <button class="viz-comment-editor-close" id="viz-comment-editor-x" title="Close" aria-label="Close"><i data-lucide="x"></i></button>
    </div>
    ${node.shape ? '' : '<div class="viz-ce-imgs" id="viz-ce-imgs" role="list" aria-label="Pictures in this note" hidden></div>'}
    <div class="viz-comment-editor-body">
      <pre class="viz-ce-hl" id="viz-ce-hl" aria-hidden="true"><code id="viz-ce-hl-code"></code></pre>
      <textarea id="viz-comment-editor-textarea" class="viz-comment-editor-textarea" spellcheck="false" placeholder="Enter your idea...">${escapeHTML(node.commentContent || '')}</textarea>
    </div>
    <div class="viz-comment-editor-footer">
      <button class="btn btn-secondary btn-sm" id="viz-comment-editor-reset" title="Put back the note's saved text"><i data-lucide="rotate-ccw" style="width:14px;height:14px;"></i> Reset</button>
      <button class="btn btn-primary btn-sm" id="viz-comment-editor-save" title="Save &amp; Close (Ctrl+S)"><i data-lucide="check" style="width:14px;height:14px;"></i> Save &amp; Close</button>
    </div>
  </div>`;
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: overlay });
  // Ready to type the moment it opens, caret after any existing text. Deferred
  // a tick so the click or double-click that opened it has finished.
  const textarea = document.getElementById('viz-comment-editor-textarea');
  setTimeout(() => {
    if (!textarea.isConnected) return;
    textarea.focus({ preventScroll: true });
    const end = textarea.value.length;
    textarea.setSelectionRange(end, end);
  }, 0);
  const nodeId = node.id;
  const savedText = node.commentContent || '';
  // The note as it opened, and which canvas it is on: if it is deleted while
  // this window is open (Delete, the menu, a cut), Save puts it back with the
  // words typed here instead of dropping them (brainEditorRestore).
  const openedCopy = JSON.parse(JSON.stringify(node));
  const openedLinks = brain.links.filter(l => l.from === nodeId || l.to === nodeId).map(l => ({ ...l }));
  const openedCanvas = brainCanvasKey();

  /* Code: the Code switch turns the box into a code editor for the language
     picked beside it, and the note into a code block. Like the text, it is
     only a preview until Save & Close. */
  const savedLang = node.shape ? null : (BRAIN_CODE_LANGS.some(l => l[0] === node.codeLang) ? node.codeLang : null);
  let codeLang = savedLang;
  let pickLang = savedLang || _brainLastCodeLang();
  const hl = document.getElementById('viz-ce-hl');
  const hlCode = document.getElementById('viz-ce-hl-code');
  const modeBox = document.getElementById('viz-ce-mode');
  const optsBox = document.getElementById('viz-ce-opts');
  const optsBtn = document.getElementById('viz-ce-opts-btn');
  const langBtn = document.getElementById('viz-ce-lang');
  // The note's Text and Code settings, as saved (null = default); a preview
  // like the text until Save & Close, and Reset puts them back.
  const savedOpts = brainNoteOpts(node);
  let opts = { ...savedOpts };
  // Its pictures, a preview like the text until Save & Close (brainShownImages).
  const savedImages = node.shape ? [] : _brainImgList(node.images);
  let images = savedImages.map(im => ({ ...im }));
  const langMenu = document.getElementById('viz-ce-lang-menu');
  const syncHl = () => { hl.scrollTop = textarea.scrollTop; hl.scrollLeft = textarea.scrollLeft; };
  const paintHl = () => {
    if (!codeLang) { hlCode.innerHTML = ''; return; }
    hl.classList.toggle('tk-on', codeLang !== 'c');
    hlCode.innerHTML = brainCodeHTML(textarea.value, codeLang) + '<br/>';
    syncHl();
  };
  /* The window follows the settings too: code at its size, height and tab
     width (scaled up from the note's, which is drawn small on the canvas),
     prose in the note's font, size, spacing and alignment. */
  const paintOpts = () => {
    const d = BRAIN_OPT_DEFAULTS;
    const val = k => (opts[k] != null ? opts[k] : d[k]);
    const set = (k, v) => { if (v == null) overlay.style.removeProperty(k); else overlay.style.setProperty(k, v); };
    const wrap = !!codeLang && val('codeWrap') !== false;
    overlay.classList.toggle('ce-wrap', wrap);
    if (codeLang) {
      set('--ce-size', (15 * val('codeSize') / d.codeSize).toFixed(2) + 'px');
      set('--ce-line', val('codeLine'));
      set('--ce-tab', val('codeTab'));
      set('--ce-font', null); set('--ce-align', null); set('--ce-case', null);
    } else {
      set('--ce-size', (15 * val('fontSize') / d.fontSize).toFixed(2) + 'px');
      set('--ce-line', val('lineSpacing'));
      set('--ce-tab', null);
      set('--ce-font', BRAIN_FONTS[opts.fontFamily] || null);
      set('--ce-case', opts.fontFamily === 'comic' ? 'uppercase' : null);
      set('--ce-align', opts.textAlign || (node.border === 'manhua' ? 'center' : null));
    }
    textarea.wrap = codeLang ? (wrap ? 'soft' : 'off') : 'soft';
    // Wrapped code: the copy under the textarea must wrap at the same width,
    // so it gives up exactly the room the textarea's scrollbar takes.
    hl.style.paddingRight = wrap ? 'calc(1.25rem + ' + Math.max(0, textarea.offsetWidth - textarea.clientWidth) + 'px)' : '';
    if (!optsBox) return;
    optsBox.dataset.mode = codeLang ? 'code' : 'text';
    optsBox.querySelectorAll('.viz-ce-step').forEach(b => { b.querySelector('.v').textContent = val(b.dataset.opt); });
    optsBox.querySelectorAll('.viz-ce-dd').forEach(b => {
      const k = b.dataset.opt, v = val(k);
      b.querySelector('.v').textContent = k === 'fontFamily' ? BRAIN_FONT_NAMES[v || ''] || 'Default' : String(v);
      b.querySelectorAll('[data-value]').forEach(o => o.setAttribute('aria-selected', String(o.dataset.value === String(v == null ? '' : v))));
    });
    optsBox.querySelectorAll('.viz-ce-tg').forEach(b => b.setAttribute('aria-pressed', String(val(b.dataset.opt) !== false)));
    const align = opts.textAlign || (node.border === 'manhua' ? 'center' : 'left');
    optsBox.querySelectorAll('.viz-ce-seg [data-value]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.value === align)));
  };
  const paintCode = () => {
    overlay.classList.toggle('is-code', !!codeLang);
    textarea.placeholder = codeLang ? 'Write ' + _brainCodeLangName(codeLang) + '...'
      : (node.shape ? 'Enter your idea...' : 'Enter your idea... (Ctrl+V pastes a picture or screenshot)');
    if (modeBox) {
      modeBox.dataset.active = codeLang ? 'code' : 'text';
      modeBox.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.mode === 'code') === !!codeLang)));
    }
    paintOpts();
    const name = document.getElementById('viz-ce-lang-name');
    if (name) name.textContent = _brainCodeLangName(pickLang);
    if (langMenu) langMenu.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-selected', b.dataset.lang === pickLang ? 'true' : 'false'));
    paintHl();
  };
  textarea.addEventListener('scroll', syncHl);

  /* Live preview: the note on the canvas shows each keystroke, so with the
     editor unblurred you watch it change as you type. It is only a preview
     (brain._livePreview, which rendering reads): nothing is written to the
     note, the undo history or storage until Save & Close. Close, opening
     another note, or leaving Visualize drops it and the note shows its saved
     text again. Only the one note's text is redrawn, so the editor keeps its
     focus and nothing flickers. */
  const applyLive = () => {
    brain._livePreview = { id: nodeId, text: textarea.value, lang: codeLang, opts: { ...opts }, images: images.slice() };
    const el = document.querySelector(`.viz-node[data-node-id="${nodeId}"]`);
    const inner = el && el.querySelector('.viz-node-inner');
    const content = el && el.querySelector('.viz-comment-content');
    if (!content) return;
    // Text-driven size changes are not a resize by hand (see the note's
    // ResizeObserver): mark them so the note's height is not frozen.
    el._liveEditAt = performance.now();
    const live = brain.nodes.find(x => x.id === nodeId);
    if (codeLang && !el.dataset.shape) el.dataset.code = codeLang; else delete el.dataset.code;
    if (live && !el.dataset.shape) brainNoteVars(el, live);
    // A code note starts wider, as it renders; a size you dragged stays.
    if (inner && live && !live.userSized && !el.dataset.shape) inner.style.width = brainNoteDefaultW(live, codeLang) + 'px';
    content.innerHTML = live ? brainNoteBodyHTML(live, textarea.value)
      : brainNoteParagraphs(textarea.value || (el.dataset.shape ? '' : 'Double-click or right-click to edit...'));
    if (inner) { vizFitNoteHeight(inner); brainSizeElectric(el, inner); if (typeof brainSizeBorderFx === 'function') brainSizeBorderFx(el, inner); brainFitBubble(el, inner); }
    if (el.dataset.shape) { const n = brain.nodes.find(x => x.id === nodeId); if (n) brainPaintShape(el, n); }
    brainUpdateSVGLinks();
  };
  textarea.addEventListener('input', () => { paintHl(); applyLive(); });
  /* Right-click the text box: voice typing (and Cut / Copy / Paste), from
     dictation.js. What you say goes in at the caret like typing, so it is
     the same preview until Save & Close. Shift+right-click is the browser's
     own menu. */
  const dictCtx = { bar: overlay.querySelector('.viz-comment-editor-footer'), isCode: () => !!codeLang };
  textarea.addEventListener('contextmenu', e => {
    if (e.shiftKey || typeof dictMenu !== 'function') return;
    dictMenu(e, textarea, dictCtx);
  });
  overlay.addEventListener('keydown', e => {
    if (typeof dictIsShortcut !== 'function' || !dictIsShortcut(e)) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) dictToggle(textarea, dictCtx);
  }, true);
  // Code gets the code editor's keys; prose keeps Tab-to-indent.
  textarea.addEventListener('keydown', e => codeLang ? _brainCodeKey(e, textarea, codeLang) : _brainEditorTabKey(e, textarea));
  // Phone keyboards say nothing in keydown; beforeinput carries the character
  // (as in the Coding Library's editor, editor.js).
  textarea.addEventListener('beforeinput', e => {
    if (!codeLang) return;
    let key = null;
    if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') key = 'Enter';
    else if (e.inputType === 'insertText' && e.data && e.data.length === 1) key = e.data;
    if (key && _brainCodeEntry(textarea, key, false, codeLang)) e.preventDefault();
  });

  /* Pictures: Ctrl+V of a copied picture or screenshot, or a picture file
     dropped on the window. Each is stored (scaled to BRAIN_IMG_MAX_SIDE) and
     shown in the strip above the text and on the note; × takes it off. */
  const imgStrip = document.getElementById('viz-ce-imgs');
  let imgPending = 0;
  let saveWhenStored = false;
  const paintImgs = () => {
    if (!imgStrip) return;
    const cloudMax = typeof MEDIA_CLOUD_MAX === 'number' ? MEDIA_CLOUD_MAX : 1000000;
    imgStrip.innerHTML = images.map((im, i) => {
      const big = typeof mediaBytes === 'function' && mediaBytes(im.src) > cloudMax;
      const src = typeof mediaSrc === 'function' ? mediaSrc(im.src, 'thumb') : im.src;
      return `<figure class="viz-ce-img" role="listitem" data-i="${i}"><img src="${escapeHTML(src)}" alt="Picture ${i + 1}" draggable="false">`
        + (big ? '<span class="viz-ce-img-tag" title="Over 1 MB: kept on this device only, not copied to the cloud">This device</span>' : '')
        + `<button type="button" class="viz-ce-img-x" data-i="${i}" title="Remove this picture" aria-label="Remove picture ${i + 1}"><i data-lucide="x"></i></button></figure>`;
    }).join('') + (imgPending ? '<figure class="viz-ce-img is-pending" role="listitem"><i data-lucide="loader-circle"></i><span>Adding…</span></figure>' : '');
    imgStrip.hidden = !images.length && !imgPending;
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: imgStrip });
  };
  if (imgStrip) {
    imgStrip.addEventListener('pointerdown', ev => ev.stopPropagation());
    imgStrip.addEventListener('click', ev => {
      const x = ev.target.closest && ev.target.closest('.viz-ce-img-x');
      if (!x) return;
      images.splice(+x.dataset.i, 1);
      paintImgs(); applyLive();
      textarea.focus({ preventScroll: true });
    });
  }
  const addImageFiles = files => {
    if (!imgStrip || !files.length) return;
    if (typeof mediaUpload !== 'function') {
      if (typeof toast === 'function') toast('Pictures cannot be stored in this browser.', { type: 'error' });
      return;
    }
    files.forEach(f => {
      imgPending++;
      paintImgs();
      mediaUpload(f, { maxSide: BRAIN_IMG_MAX_SIDE })
        .then(ref => _brainImgSize(ref).then(sz => ({ src: ref, w: sz.w, h: sz.h })))
        .then(im => {
          if (!overlay.isConnected) return;   // the window went meanwhile: nothing to add it to
          images.push(im);
          applyLive();
        })
        .catch(() => { if (typeof toast === 'function') toast('That picture could not be read.', { type: 'error' }); })
        .then(() => {
          imgPending--;
          if (!overlay.isConnected) return;
          paintImgs();
          if (!imgPending && saveWhenStored) finish(true);
        });
    });
  };
  const imageFilesOf = dt => {
    if (!dt) return [];
    const out = [];
    Array.from(dt.items || []).forEach(it => {
      if (it.kind === 'file' && /^image\//.test(it.type)) { const f = it.getAsFile(); if (f) out.push(f); }
    });
    if (!out.length) Array.from(dt.files || []).forEach(f => { if (/^image\//.test(f.type)) out.push(f); });
    return out;
  };
  if (imgStrip) {
    overlay.addEventListener('paste', e => {
      const dt = e.clipboardData;
      // Cells copied from Excel or Word come with a picture of themselves as
      // well as their text: text on the clipboard means a text paste.
      if (!dt || (dt.getData('text/plain') || '').trim()) return;
      const files = imageFilesOf(dt);
      if (!files.length) return;
      e.preventDefault();
      e.stopPropagation();
      addImageFiles(files);
    });
    const hasFiles = e => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
    const win = overlay.querySelector('.viz-comment-editor-window');
    overlay.addEventListener('dragover', e => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      if (win) win.classList.add('is-drop');
    });
    overlay.addEventListener('dragleave', e => { if (win && !win.contains(e.relatedTarget)) win.classList.remove('is-drop'); });
    overlay.addEventListener('drop', e => {
      if (win) win.classList.remove('is-drop');
      if (!hasFiles(e)) return;
      e.preventDefault();
      addImageFiles(imageFilesOf(e.dataTransfer));
    });
    paintImgs();
  }

  const closeLangMenu = () => {
    if (!langMenu || langMenu.classList.contains('hidden')) return;
    langMenu.classList.add('hidden');
    langBtn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', outsideLang, true);
  };
  const outsideLang = ev => { if (!ev.target.closest || !ev.target.closest('.viz-ce-lang')) closeLangMenu(); };
  // Text | Code: converts the note between prose and a code block. The words
  // are kept exactly as typed either way.
  if (modeBox) modeBox.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
    const want = b.dataset.mode === 'code' ? pickLang : null;
    if (want === codeLang) return;
    codeLang = want;
    closeOptMenus(); closeLangMenu();
    paintCode(); applyLive();
    textarea.focus({ preventScroll: true });
  });
  // One settings dropdown open at a time; any press outside closes it.
  const closeOptMenus = (except) => {
    if (!optsBox) return;
    optsBox.querySelectorAll('.viz-ce-dd').forEach(dd => {
      if (dd === except) return;
      dd.querySelector('.viz-ce-dd-menu').classList.add('hidden');
      dd.querySelector('.viz-ce-dd-btn').setAttribute('aria-expanded', 'false');
    });
  };
  const outsideOpts = ev => {
    // The window went without Save or Close (another note opened over it, or the page changed).
    if (!overlay.isConnected) { document.removeEventListener('pointerdown', outsideOpts, true); return; }
    const t = ev.target;
    if (!t.closest || !t.closest('.viz-ce-dd')) closeOptMenus();
    if (optsBox && optsBox.classList.contains('is-open') && (!t.closest || !t.closest('.viz-ce-opts, .viz-ce-opts-btn'))) {
      optsBox.classList.remove('is-open'); optsBtn.setAttribute('aria-expanded', 'false');
    }
  };
  document.addEventListener('pointerdown', outsideOpts, true);
  const setOpt = (k, v) => {
    opts[k] = v === BRAIN_OPT_DEFAULTS[k] ? null : v;
    paintOpts(); applyLive();
  };
  if (optsBox) {
    optsBox.addEventListener('pointerdown', ev => ev.stopPropagation());   // not a header drag
    optsBox.querySelectorAll('.viz-ce-step').forEach(b => b.querySelectorAll('[data-d]').forEach(btn => btn.onclick = () => {
      const k = b.dataset.opt;
      const cur = opts[k] != null ? opts[k] : BRAIN_OPT_DEFAULTS[k];
      setOpt(k, Math.min(+b.dataset.max, Math.max(+b.dataset.min, cur + (+btn.dataset.d))));
    }));
    optsBox.querySelectorAll('.viz-ce-dd').forEach(dd => {
      const btn = dd.querySelector('.viz-ce-dd-btn'), menu = dd.querySelector('.viz-ce-dd-menu');
      btn.onclick = () => {
        const open = menu.classList.contains('hidden');
        closeOptMenus(dd); closeLangMenu();
        menu.classList.toggle('hidden', !open);
        btn.setAttribute('aria-expanded', String(open));
      };
      menu.querySelectorAll('[data-value]').forEach(o => o.onclick = () => {
        const raw = o.dataset.value;
        setOpt(dd.dataset.opt, dd.dataset.opt === 'fontFamily' ? (raw || null) : parseFloat(raw));
        closeOptMenus();
        textarea.focus({ preventScroll: true });
      });
    });
    optsBox.querySelectorAll('.viz-ce-tg').forEach(b => b.onclick = () => {
      const k = b.dataset.opt;
      setOpt(k, (opts[k] != null ? opts[k] : BRAIN_OPT_DEFAULTS[k]) === false);
    });
    optsBox.querySelectorAll('.viz-ce-seg [data-value]').forEach(b => b.onclick = () => setOpt('textAlign', b.dataset.value));
  }
  if (optsBtn) optsBtn.onclick = () => {
    const open = !optsBox.classList.contains('is-open');
    optsBox.classList.toggle('is-open', open);
    optsBtn.setAttribute('aria-expanded', String(open));
  };
  if (langBtn) langBtn.onclick = () => {
    closeOptMenus();
    if (!langMenu.classList.contains('hidden')) { closeLangMenu(); return; }
    langMenu.classList.remove('hidden');
    langBtn.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', outsideLang, true);
  };
  if (langMenu) {
    langMenu.addEventListener('pointerdown', ev => ev.stopPropagation());   // not a header drag
    langMenu.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => {
      pickLang = codeLang = b.dataset.lang;
      try { localStorage.setItem('ssp.brainCodeLang', pickLang); } catch (_) { /* private mode */ }
      closeLangMenu();
      paintCode(); applyLive();
      textarea.focus({ preventScroll: true });
    });
  }
  paintCode();

  // Reset: back to the text (and code setting) the note had when this editor opened.
  document.getElementById('viz-comment-editor-reset').onclick = () => {
    textarea.value = savedText;
    codeLang = savedLang;
    opts = { ...savedOpts };
    images = savedImages.map(im => ({ ...im }));
    paintImgs();
    if (savedLang) pickLang = savedLang;
    paintCode();
    applyLive();
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(savedText.length, savedText.length);
  };
  // Not saved: drop the preview and redraw the note with its saved text.
  overlay._discard = () => {
    if (!brain._livePreview || brain._livePreview.id !== nodeId) return;
    brain._livePreview = null;
    brainRenderCanvas();
  };
  const finish = (keep) => {
    // A picture still being stored: Save waits for it rather than losing it.
    if (keep && imgPending) {
      saveWhenStored = true;
      const btn = document.getElementById('viz-comment-editor-save');
      if (btn) btn.disabled = true;
      return;
    }
    // The mic goes off first; words still being heard go in, so Save keeps them.
    if (typeof dictDetach === 'function') dictDetach(textarea);
    if (keep) {
      brain._livePreview = null;
      // Looked up by id: an undo replaces the node objects, and the one this
      // editor opened with may be stale by then.
      let target = brain.nodes.find(n => n.id === nodeId);
      const restored = !target;
      if (!target) target = brainEditorRestore(openedCopy, openedLinks, openedCanvas, {
        text: textarea.value, codeLang, images, changed: textarea.value !== savedText || JSON.stringify(images) !== JSON.stringify(savedImages)
      });
      const optsChanged = target && BRAIN_OPT_KEYS.some(k => (target[k] != null ? target[k] : null) !== opts[k]);
      const imagesChanged = target && JSON.stringify(target.shape ? [] : _brainImgList(target.images)) !== JSON.stringify(images);
      if (target && ((target.commentContent || '') !== textarea.value || (target.codeLang || null) !== (codeLang || null) || optsChanged || imagesChanged)) {
        if (!restored) brainPushUndo();   // a note put back already took its undo step
        target.commentContent = textarea.value;
        if (codeLang) target.codeLang = codeLang; else delete target.codeLang;
        if (imagesChanged) { if (images.length) target.images = images.map(im => ({ ...im })); else delete target.images; }
        BRAIN_OPT_KEYS.forEach(k => { if (opts[k] == null) delete target[k]; else target[k] = opts[k]; });
        if (optsChanged) _brainRememberStyle(target);   // the next new note starts with these
        brainSaveCurrentVersion();
      }
      // The next new note starts the way this one was saved: as code in this
      // language, or as text. (A shape's label is never code.)
      if (target && !target.shape) {
        try { localStorage.setItem('ssp.brainNewNoteCode', codeLang || ''); } catch (_) { /* private mode */ }
      }
      brainRenderCanvas();
    } else {
      overlay._discard();
    }
    closeLangMenu();
    document.removeEventListener('pointerdown', outsideOpts, true);
    overlay.remove();
    if (typeof vizHoverClear === 'function') vizHoverClear();
  };
  document.getElementById('viz-comment-editor-save').onclick = () => finish(true);
  // Ctrl+S (Cmd+S on a Mac) anywhere in the window is Save & Close, instead
  // of the browser's Save Page dialog.
  overlay.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || (e.key !== 's' && e.key !== 'S' && e.code !== 'KeyS')) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat || !overlay.isConnected) return;
    finish(true);
  });
  document.getElementById('viz-comment-editor-x').onclick = () => finish(false);
  overlay.classList.add('is-anchored');
  _brainCenterEditorWindow(overlay.querySelector('.viz-comment-editor-window'));
  _brainWireEditorFloat(overlay, textarea);
  // Open the way the last note editor was left: floating or boxed, and where.
  const was = carry || (typeof winMemGet === 'function' ? winMemGet('brainNote') : null);
  if (was) {
    const win = overlay.querySelector('.viz-comment-editor-window');
    if (win && was.at) { if (carry) win.style.translate = carry.at; else winMemPlace(win, was.at); }
    if (was.floating) _brainSetEditorFloating(overlay, true, textarea);   // after the move, which it records
  }
}

/** Which canvas is on screen: the version, and the directory note opened inside it. */
function brainCanvasKey() {
  const path = brain.dirPath || [];
  return (brain.activeVersionId || '') + '|' + (path.length ? path[path.length - 1].dirId : '');
}

/**
 * Save & Close found its note gone: deleted while the window was open. With
 * nothing typed it stays gone. With words typed, on the same canvas, the note
 * comes back as it opened (with its links to notes still there), as its own
 * undo step, and the caller writes the words in; on another canvas the words
 * go to the clipboard. Returns the note put back, or null.
 */
function brainEditorRestore(copy, links, canvas, edit) {
  if (!edit || !edit.changed) return null;
  if (canvas !== brainCanvasKey()) {
    try { if (navigator.clipboard) navigator.clipboard.writeText(edit.text || ''); } catch (_) { /* no clipboard */ }
    if (typeof toast === 'function') toast('That note is on another canvas now. Your text was copied to the clipboard.', { type: 'info' });
    return null;
  }
  brainPushUndo();
  const node = JSON.parse(JSON.stringify(copy));
  brain.nodes.push(node);
  const ids = new Set(brain.nodes.map(n => n.id));
  links.forEach(l => { if (ids.has(l.from) && ids.has(l.to) && !brain.links.some(x => x.id === l.id)) brain.links.push({ ...l }); });
  // The caller's change check compares against this copy, so the typed words count as a change.
  node.commentContent = copy.commentContent || '';
  if (typeof toast === 'function') toast('That note was deleted while open. Save put it back with your text.', { type: 'info' });
  return node;
}

/* Ctrl+S anywhere on the canvas page saves. The note editor caught it only
   while the keyboard was inside its window; with the window floating and a
   click on the canvas or the tree in between -- or a folder or canvas name
   being typed in the tree -- Ctrl+S fell through to the browser's Save Page
   dialog, or to nothing. Now: an open note editor saves and closes; a name
   being typed is committed; and the canvas itself is saved. */
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || (e.key !== 's' && e.key !== 'S' && e.code !== 'KeyS')) return;
  if (document.body.dataset.route !== 'visualization') return;
  e.preventDefault();
  e.stopPropagation();
  if (e.repeat) return;
  // A name being asked for (New Folder, New Canvas, Rename): Ctrl+S confirms
  // it, as Enter does. Only a dialog with a name field -- never a yes/no one,
  // where Confirm might delete something.
  const dlg = document.getElementById('dialog-modal');
  const dlgOk = dlg && !dlg.classList.contains('hidden') && dlg.style.opacity !== '0'
    && dlg.querySelector('#dlg-input') && dlg.querySelector('#dlg-confirm');
  if (dlgOk) { dlgOk.click(); return; }
  const overlay = document.getElementById('viz-comment-editor-overlay');
  const saveBtn = overlay && overlay.isConnected && document.getElementById('viz-comment-editor-save');
  if (saveBtn) { saveBtn.click(); return; }
  const a = document.activeElement;
  if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && !a.closest('.viz-wheel')) a.blur();   // commits a name
  if (typeof viz !== 'undefined' && viz.activeModule === 'brain') {
    if (typeof brainSaveCurrentVersion === 'function') brainSaveCurrentVersion();
  } else if (typeof vizSave === 'function') vizSave();
  // In the background, like every other save: a stall on Ctrl+S is felt, and a
  // save still in flight is written synchronously if the tab closes first.
  if (typeof _flushSaveData === 'function') _flushSaveData({ background: true });
  if (typeof toast === 'function') toast('Saved', { type: 'success' });
}, true);

/* ── The note editor as a floating window ───────────────────────
   The Run Code terminal's pattern (practice.js _termWireFloat): the dash does
   not hide the note, it unblurs the canvas behind it and lets clicks through,
   so you can look at, pan and pick on the map while writing. It becomes a box,
   which puts the blur back and re-centres the window. The header drags the
   window in either state. */
function _brainWireEditorFloat(overlay, textarea) {
  const win = overlay.querySelector('.viz-comment-editor-window');
  const head = overlay.querySelector('.viz-comment-editor-header');
  const btn = overlay.querySelector('#viz-comment-editor-min');
  if (!win || !head || !btn) return;
  btn.onclick = () => _brainSetEditorFloating(overlay, !overlay.classList.contains('is-floating'), textarea);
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
    if (typeof winMemNote === 'function') winMemNote('brainNote', overlay, win);   // the next note opens here
  };
  head.addEventListener('pointerup', end);
  head.addEventListener('pointercancel', end);
}

/* Tab in the note editor indents instead of moving focus to the Reset
   button. A caret gets a tab; a selection over several lines indents every
   line; Shift+Tab takes one tab (or up to four spaces) off the start of each
   line touched. insertText keeps the textarea's own undo, and fires the
   input event the live preview listens for. */
function _brainEditorTabKey(e, ta) {
  if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey) return;
  e.preventDefault();
  const insert = (text) => {
    if (!document.execCommand('insertText', false, text)) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    }
  };
  const v = ta.value, s = ta.selectionStart, end = ta.selectionEnd;
  if (!e.shiftKey && !v.slice(s, end).includes('\n')) { insert('\t'); return; }
  const from = v.lastIndexOf('\n', s - 1) + 1;
  const nl = v.indexOf('\n', end);
  const to = (s === end || end === 0 || v[end - 1] !== '\n') ? (nl === -1 ? v.length : nl) : end - 1;
  const lines = v.slice(from, to).split('\n');
  let firstShift = 0;
  const out = lines.map((l, i) => {
    if (!e.shiftKey) { if (i === 0) firstShift = 1; return '\t' + l; }
    const m = l.match(/^(\t| {1,4})/);
    if (i === 0) firstShift = m ? -m[0].length : 0;
    return m ? l.slice(m[0].length) : l;
  }).join('\n');
  if (out === v.slice(from, to)) return;
  ta.setSelectionRange(from, to);
  insert(out);
  if (s === end) {
    const caret = Math.max(from, s + firstShift);
    ta.setSelectionRange(caret, caret);
  } else {
    ta.setSelectionRange(from, from + out.length);
  }
}

/* Placed by its top-left, centred once. Centred by flexbox instead, a resize
   from the corner grew the window on both sides at once, so the corner moved
   half as far as the pointer and drifted off it. */
function _brainCenterEditorWindow(win) {
  if (!win) return;
  win.style.left = Math.max(8, (innerWidth - win.offsetWidth) / 2) + 'px';
  win.style.top = Math.max(8, (innerHeight - win.offsetHeight) / 2) + 'px';
}

function _brainSetEditorFloating(overlay, on, textarea) {
  overlay.classList.toggle('is-floating', on);
  const win = overlay.querySelector('.viz-comment-editor-window');
  if (!on && win) { win.style.translate = ''; _brainCenterEditorWindow(win); }   // back to the centre, at its size now
  if (typeof winMemNote === 'function') winMemNote('brainNote', overlay, win);
  const btn = overlay.querySelector('#viz-comment-editor-min');
  if (btn) {
    btn.title = on ? 'Restore: blur the canvas and centre the note' : 'Unblur the canvas behind the note';
    btn.setAttribute('aria-label', btn.title);
    btn.innerHTML = '<i data-lucide="' + (on ? 'square' : 'minus') + '"></i>';
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: btn });
  }
  // Typing should still go to the note, not to the button just clicked.
  if (textarea && textarea.isConnected) textarea.focus({ preventScroll: true });
}

function brainAddLink(fromId, toId) {
  brainPushUndo();
  if (brain.links.find(l => (l.from === fromId && l.to === toId) || (l.from === toId && l.to === fromId))) return;
  const fromNode = brain.nodes.find(n => n.id === fromId);
  const toNode = brain.nodes.find(n => n.id === toId);
  const isBridge = (fromNode && fromNode.collapsed) || (toNode && toNode.collapsed);
  const bridgeSourceId = isBridge ? (fromNode && fromNode.collapsed ? fromId : toId) : null;
  brain.links.push({ id: 'bl_' + generateId(), from: fromId, to: toId, color: null, ..._brainLastLinkStyle(), isBridge: isBridge || false, bridgeSourceId });
  brainRenderCanvas(); brainSaveCurrentVersion();
}

function brainDeleteLink(linkId) {
  brainPushUndo();
  brain.links = brain.links.filter(l => l.id !== linkId);
  brainRenderCanvas(); brainSaveCurrentVersion();
}

function brainStartLinking(nodeId) {
  brain.linkingFrom = nodeId;
  const container = document.getElementById('viz-canvas-container');
  if (container) container.classList.add('linking-mode');
  if (typeof vizHoverClear === 'function') vizHoverClear();
  let hint = document.getElementById('viz-linking-hint');
  if (!hint) {
    hint = document.createElement('div'); hint.id = 'viz-linking-hint'; hint.className = 'viz-linking-hint';
    hint.innerHTML = '<i data-lucide="link"></i> Click another node to connect';
    container.appendChild(hint); if (typeof lucide !== 'undefined') lucide.createIcons({ root: hint });
  }
  hint.classList.remove('hidden');
  brainRenderCanvas();
}

function brainCancelLinking() {
  brain.linkingFrom = null;
  const container = document.getElementById('viz-canvas-container');
  if (container) container.classList.remove('linking-mode');
  // The re-render below replaces the hovered node, so its mouseleave never
  // fires; a link dropped on empty canvas left every node dimmed by hover focus.
  if (typeof vizHoverClear === 'function') vizHoverClear();
  const hint = document.getElementById('viz-linking-hint');
  if (hint) hint.classList.add('hidden');
  brainRenderCanvas();
}

function brainToggleLinkMode() {
  brain.linkModeEnabled = !brain.linkModeEnabled;
  if (brain.linkModeEnabled && viz.selectMode) vizToggleSelectMode(false);

  // Mirror vizToggleLinkMode: turn off color paint mode when enabling link mode
  if (brain.linkModeEnabled && viz.colorModeEnabled) {
    viz.colorModeEnabled = false;
    const colorBtn = document.getElementById('viz-color-toggle-btn');
    if (colorBtn) { colorBtn.classList.remove('is-active'); colorBtn.style.color = ''; colorBtn.style.borderColor = ''; }
    const colorPopup = document.getElementById('viz-color-mode-popup');
    if (colorPopup) colorPopup.classList.add('hidden');
    const container = document.getElementById('viz-canvas-container');
    if (container) container.classList.remove('color-paint-mode');
  }

  if (!brain.linkModeEnabled && brain.linkingFrom) brainCancelLinking();

  const btn = document.getElementById('viz-link-toggle-btn');
  if (btn) {
    btn.classList.toggle('is-active', brain.linkModeEnabled);
    btn.style.color = '';
    btn.style.borderColor = '';
  }

  // Apply cursor hint on canvas container
  const container = document.getElementById('viz-canvas-container');
  if (container) container.classList.toggle('linking-mode', brain.linkModeEnabled);
}

function brainPortDragStart(e, nodeId, side, opts) {
  e.stopPropagation(); e.preventDefault();

  // ---- Link-toggle mode: treat port mousedown as a click, not a drag ----
  // (A link end grabbed off its node is always a drag: see brainLinkGrab.)
  if (!(opts && opts.regrab) && (brain.linkModeEnabled || brain.linkingFrom)) {
    if (brain.linkingFrom) {
      // Already linking — complete to this specific port side
      if (brain._portDragging) return;
      if (brain.linkingFrom !== nodeId) {
        brainPushUndo();
        const fromId   = brain.linkingFrom;
        const fromSide = brain._linkFromSide || null;
        if (!brain.links.find(l =>
          (l.from === fromId && l.to === nodeId) ||
          (l.from === nodeId && l.to === fromId)
        )) {
          const fromNode = brain.nodes.find(n => n.id === fromId);
          const toNode   = brain.nodes.find(n => n.id === nodeId);
          const isBridge = (fromNode && fromNode.collapsed) || (toNode && toNode.collapsed);
          const bridgeSrc = isBridge ? (fromNode && fromNode.collapsed ? fromId : nodeId) : null;
          brain.links.push({
            id: 'bl_' + generateId(), from: fromId, to: nodeId,
            color: null, ..._brainLastLinkStyle(), fromSide, toSide: side,
            isBridge: isBridge || false, bridgeSourceId: bridgeSrc
          });
          brainRenderCanvas(); brainSaveCurrentVersion();
        }
      }
      brain._linkFromSide = null;
      brainCancelLinking();
    } else {
      // Not yet linking — start from this specific port side
      brain._linkFromSide = side;
      brainStartLinking(nodeId);
    }
    return;
  }

  // ---- Normal drag-to-link mode ----
  brain._portDragging = true;
  brain.linkingFrom = nodeId;
  brain._portDragSide = side;
  const container = document.getElementById('viz-canvas-container');
  if (container) container.classList.add('linking-mode');
  if (typeof vizHoverClear === 'function') vizHoverClear();
  brainRenderCanvas();

  // Near a port: it shows, and the link end jumps onto it until you pull away.
  // Runs in the capture phase, so the snap is set before the canvas handler
  // redraws the temp link from it.
  function onMove(mv) {
    if (!brain._portDragging) return;
    const snap = brain._portSnap = vizNearestPort(mv.clientX, mv.clientY, nodeId);
    if (snap) vizPaintLinkTarget(snap.el, snap.side); else vizClearLinkTarget();
  }
  document.addEventListener('pointermove', onMove, true);

  function onUp(upEvent) {
    document.removeEventListener('pointerup', onUp, true);
    document.removeEventListener('pointercancel', onUp, true);
    document.removeEventListener('pointermove', onMove, true);
    brain._portSnap = null;
    vizClearLinkTarget();
    if (!brain.linkingFrom) return;
    const snap = vizNearestPort(upEvent.clientX, upEvent.clientY, nodeId);
    const els = document.elementsFromPoint(upEvent.clientX, upEvent.clientY);
    const targetEl = els.find(el => el.dataset && el.dataset.nodeId && el.dataset.nodeId !== nodeId);
    const targetNodeId = snap ? snap.nodeId : (targetEl ? targetEl.dataset.nodeId : null);
    if (targetNodeId && brain.nodes.find(n => n.id === targetNodeId)) {
      // Avoid duplicate links
      const exists = brain.links.find(l =>
        (l.from === nodeId && l.to === targetNodeId) ||
        (l.from === targetNodeId && l.to === nodeId)
      );
      if (!exists) {
        const fromNode = brain.nodes.find(n => n.id === nodeId);
        const toNode   = brain.nodes.find(n => n.id === targetNodeId);
        const toFEl    = toNode ? document.querySelector(`.viz-node[data-node-id="${targetNodeId}"]`) : null;

        // --- Determine toSide from where the cursor actually landed ---
        let toSide;

        // 1. Dropped directly on a port circle of the target node
        const portEl = els.find(el =>
          el.classList && el.classList.contains('viz-port') &&
          el.dataset.nodeId === targetNodeId &&
          el.dataset.side
        );

        if (snap) {
          toSide = snap.side;
        } else if (portEl) {
          toSide = portEl.dataset.side;
        } else if (toFEl) {
          const rect = toFEl.getBoundingClientRect();
          const lx = upEvent.clientX - rect.left;
          const ly = upEvent.clientY - rect.top;
          const w = rect.width, h = rect.height;

          // 2. Dropped in the outer 25% edge zone → snap to nearest edge
          // 3. Dropped in the center 50% zone → auto center-to-center
          const edgeFraction = 0.25;
          const inCenterX = lx > w * edgeFraction && lx < w * (1 - edgeFraction);
          const inCenterY = ly > h * edgeFraction && ly < h * (1 - edgeFraction);

          if (inCenterX && inCenterY) {
            // Center zone — auto from node centers
            const tw = toFEl.offsetWidth, th = toFEl.offsetHeight;
            const dx = (toNode.x + tw / 2) - (fromNode.x + (toFEl.offsetWidth  / 2));
            const dy = (toNode.y + th / 2) - (fromNode.y + (toFEl.offsetHeight / 2));
            toSide = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'left' : 'right') : (dy >= 0 ? 'top' : 'bottom');
          } else {
            // Edge zone — nearest side
            const dTop = ly, dBottom = h - ly, dLeft = lx, dRight = w - lx;
            const minDist = Math.min(dTop, dBottom, dLeft, dRight);
            toSide = minDist === dTop    ? 'top'
                   : minDist === dBottom ? 'bottom'
                   : minDist === dLeft   ? 'left'
                   :                       'right';
          }
        } else {
          // Fallback — auto from node centers
          const tw = 250, th = 80;
          const dx = (toNode.x + tw / 2) - (fromNode.x + 125);
          const dy = (toNode.y + th / 2) - (fromNode.y + 40);
          toSide = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'left' : 'right') : (dy >= 0 ? 'top' : 'bottom');
        }

        const isBridge = (fromNode && fromNode.collapsed) || (toNode && toNode.collapsed);
        const bridgeSourceId = isBridge ? (fromNode && fromNode.collapsed ? nodeId : targetNodeId) : null;
        const made = { id: 'bl_' + generateId(), from: nodeId, to: targetNodeId, color: null, fromSide: side, toSide, isBridge: isBridge || false, bridgeSourceId };
        // A new link takes the look you last gave one; a link end grabbed and
        // dropped here keeps its own look, and its direction when it was the
        // start that moved (brainLinkGrab).
        if (opts && opts.carry) Object.assign(made, opts.carry);
        else Object.assign(made, _brainLastLinkStyle());
        if (opts && opts.reverse) {
          [made.from, made.to] = [made.to, made.from];
          [made.fromSide, made.toSide] = [made.toSide, made.fromSide];
        }
        brain.links.push(made);
        brainRenderCanvas(); brainSaveCurrentVersion();
      } else if (opts && opts.original) {
        // A moved end dropped where the same connection already exists: the
        // link goes back where it was rather than vanishing.
        brain.links.push(opts.original);
        brainRenderCanvas(); brainSaveCurrentVersion();
      }
    }
    brain._portDragSide = null;
    brain._portDragging = false;
    brainCancelLinking();
  }
  document.addEventListener('pointerup', onUp, true);
  document.addEventListener('pointercancel', onUp, true);
}

/* Grab a link by one of its ends to move that end. Pressed on its first or
   last third, that end comes off its note and follows the pointer like a new
   connection, with the same port snapping: dropped on a note it reconnects
   there, keeping the link's id, colour, arrow type and direction; dropped on
   empty canvas it stays disconnected. One undo step either way. The middle
   third is left alone, so the canvas can still be panned from it. The tip can
   also be taken from the port it arrives at (see the port's pointerdown). */
function brainLinkGrab(e, linkId) {
  if ((e.pointerType === 'mouse' && e.button !== 0) || brainIsLocked() || brain.linkModeEnabled || brain.linkingFrom) return;
  const link = brain.links.find(l => l.id === linkId);
  const path = e.currentTarget && e.currentTarget.querySelector('.viz-link-hitbox');
  const pt = _brainCanvasPoint(e);
  if (!link || !path || !pt || typeof path.getTotalLength !== 'function') return;
  const L = path.getTotalLength();
  if (!L) return;
  // Where along the link the press landed, as a share of its length (0 at the
  // note it leaves, 1 at the tip). Paths are in canvas units.
  let at = 0, bestD = Infinity;
  for (let i = 0; i <= 60; i++) {
    const p = path.getPointAtLength(L * i / 60);
    const d = (p.x - pt.x) ** 2 + (p.y - pt.y) ** 2;
    if (d < bestD) { bestD = d; at = i / 60; }
  }
  if (at > 1 / 3 && at < 2 / 3) return;
  _brainLinkEndDrag(e, link, at >= 2 / 3 ? 'tip' : 'start');
}

/** A pointer event's position in canvas units. */
function _brainCanvasPoint(e) {
  const container = document.getElementById('viz-canvas-container');
  if (!container) return null;
  const r = container.getBoundingClientRect();
  return { x: (e.clientX - r.left - brain.pan.x) / brain.zoom, y: (e.clientY - r.top - brain.pan.y) / brain.zoom };
}

/* The link whose tip arrives at this note under the pointer, if any: its
   line passes within 10 canvas units of the press somewhere in its last 40. */
function _brainLinkArrivingAt(e, nodeId) {
  if (brainIsLocked() || brain.linkModeEnabled || brain.linkingFrom) return null;
  const svg = document.getElementById('viz-canvas-svg');
  const pt = _brainCanvasPoint(e);
  if (!svg || !pt) return null;
  let best = null, bestD = 10 * 10;
  brain.links.forEach(link => {
    if (link.to !== nodeId) return;
    const g = svg.querySelector(`g.viz-link-group[data-link-id="${link.id}"]`);
    const path = g && g.querySelector('.viz-link-hitbox');
    if (!path || typeof path.getTotalLength !== 'function') return;
    const L = path.getTotalLength();
    for (let s = Math.max(0, L - 40); s <= L; s += 4) {
      const p = path.getPointAtLength(s);
      const d = (p.x - pt.x) ** 2 + (p.y - pt.y) ** 2;
      if (d <= bestD) { bestD = d; best = link; }
    }
  });
  return best;
}

/* Where a link is attached, as opposed to what it looks like. Everything
   else -- id, colour, arrow type, and anything a link gains later -- travels
   with an end that is moved. */
const BRAIN_LINK_PLACE_KEYS = new Set(['from', 'to', 'fromSide', 'toSide', 'isBridge', 'bridgeSourceId']);

/* Move one end of a link. Nothing comes off until the pointer has moved a few
   pixels: a plain click near a link's end used to disconnect it on the spot.
   Then the end leaves its note and follows the pointer (brainPortDragStart),
   held at the other end. */
function _brainLinkEndDrag(e, link, end) {
  e.stopPropagation(); e.preventDefault();
  const x0 = e.clientX, y0 = e.clientY;
  const stop = () => {
    document.removeEventListener('pointermove', onMove, true);
    document.removeEventListener('pointerup', stop, true);
    document.removeEventListener('pointercancel', stop, true);
  };
  function onMove(mv) {
    if (Math.hypot(mv.clientX - x0, mv.clientY - y0) < 4) return;
    stop();
    if (!brain.links.includes(link)) return;
    brainPushUndo();
    const carry = {};
    Object.keys(link).forEach(k => { if (!BRAIN_LINK_PLACE_KEYS.has(k)) carry[k] = link[k]; });
    brain.links = brain.links.filter(l => l !== link);
    brainSaveCurrentVersion();   // dropped on nothing, it stays disconnected
    if (end === 'tip') brainPortDragStart(mv, link.from, link.fromSide || null, { regrab: true, carry, original: link });
    else brainPortDragStart(mv, link.to, link.toSide || null, { regrab: true, carry, original: link, reverse: true });
  }
  document.addEventListener('pointermove', onMove, true);
  document.addEventListener('pointerup', stop, true);
  document.addEventListener('pointercancel', stop, true);
}

function brainHideAllMenus() {
  document.querySelectorAll('.viz-context-menu, .viz-link-menu, #brain-canvas-ctx, #brain-node-ctx, #brain-link-ctx, #brain-version-ctx').forEach(m => m.classList.add('hidden'));
}

/* A check mark on a note: a green badge on its top-right corner, whatever its
   border. Drawn inline (no icon pass needed) and above every border layer. */
const BRAIN_CHECK_BADGE = '<span class="brain-check-badge" role="img" aria-label="Checked">'
  + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span>';
let _brainCheckPop = null;   // the notes whose mark was just put on: they pop in once

/** Check or uncheck the note -- or, for a selection, all of them the way the
 *  right-clicked one goes, so a mixed group ends up all one way. */
function brainCtxToggleCheck() {
  const node = brain.nodes.find(n => n.id === brain.contextNodeId);
  if (!node) return;
  const on = !node.checked;
  const targets = brainCtxTargets().filter(n => !!n.checked !== on);
  brainHideAllMenus();
  if (!targets.length) return;
  brainPushUndo();
  // A task checked by hand is finished now and its next step starts; one
  // unchecked is ready to run again (brain-tasks.js).
  const started = [];
  targets.forEach(n => {
    if (on) { n.checked = true; if (typeof brainTaskFinishNow === 'function') started.push(...brainTaskFinishNow(n)); }
    else { delete n.checked; if (typeof brainTaskUndone === 'function') brainTaskUndone(n); }
  });
  _brainCheckPop = on ? new Set(targets.map(n => n.id)) : null;
  brainRenderCanvas();
  _brainCheckPop = null;
  brainSaveCurrentVersion();
  if (started.length && typeof brainTaskPulses === 'function') brainTaskPulses(started);
  if (typeof _btSchedule === 'function') _btSchedule();
}

function brainNodeCtx(e, nodeId) {
  e.preventDefault(); e.stopPropagation();
  brainHideAllMenus();
  brain.contextNodeId = nodeId;
  brainCtxPrepare(nodeId);   // one note, or every selected one (viz-select.js)
  const menu = document.getElementById('brain-node-ctx');
  if (!menu) return;
  const node = brain.nodes.find(n => n.id === nodeId);
  const collapseBtn = document.getElementById('brain-ctx-collapse-btn');
  const expandBtn = document.getElementById('brain-ctx-expand-btn');
  if (collapseBtn && expandBtn) {
    const hasChildren = brain.links.some(l => l.from === nodeId);
    if (node && node.collapsed) {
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
  // Every dropdown opens collapsed, and before the menu is measured, so it is
  // placed at its real size.
  _brainCloseNodeSubs(null);
  _brainShowColorTargetList(false);
  if (typeof brainRefSyncCtx === 'function') brainRefSyncCtx(node);   // a library link's section
  const checkBtn = document.getElementById('brain-ctx-check-btn');
  if (checkBtn) {
    const on = !!(node && node.checked);
    checkBtn.classList.toggle('is-on', on);
    checkBtn.setAttribute('aria-pressed', String(on));
    checkBtn.title = on ? 'Take the check mark off' : 'Put a check mark on this note';
    const label = checkBtn.querySelector('span');
    if (label) label.textContent = on ? 'Uncheck' : 'Check';
  }
  if (typeof brainDirSyncCtx === 'function') brainDirSyncCtx(node);   // the Directory switch
  if (typeof brainTaskSyncCtx === 'function') brainTaskSyncCtx(node);  // the Task switch and its timer
  if (typeof brainDatesSyncCtx === 'function') brainDatesSyncCtx(node); // made, edited, done (brain-dates.js)
  if (typeof vizPositionMenu === 'function') vizPositionMenu(menu, e.clientX, e.clientY);
  else { menu.style.left = e.clientX + 'px'; menu.style.top = e.clientY + 'px'; menu.classList.remove('hidden'); }
  _brainMarkNodeMenu();
}

/* Personalize Color: one swatch row paints whichever of text / background /
   border edge is toggled on. The toggle stays where you left it. */
const BRAIN_COLOR_PROPS = { text: 'textColor', bg: 'bg', edge: 'color' };

const BRAIN_COLOR_TARGET_LABELS = { text: 'Text Color', bg: 'Background Color', edge: 'Border Edge Color' };

function brainSetColorTarget(target) {
  brain._colorTarget = target;
  _brainShowColorTargetList(false);
  _brainMarkNodeMenu();
}

/** The target dropdown: which part of the note the swatches paint. */
function brainToggleColorTargetList(e) {
  if (e) e.stopPropagation();
  const list = document.getElementById('brain-color-target-list');
  _brainShowColorTargetList(!!list && list.classList.contains('hidden'));
}
function _brainShowColorTargetList(open) {
  const list = document.getElementById('brain-color-target-list');
  const btn = document.getElementById('brain-color-target-btn');
  if (list) list.classList.toggle('hidden', !open);
  if (btn) btn.setAttribute('aria-expanded', String(open));
}

/** Applies to the toggled target and keeps the menu open, so you can switch
 *  target and pick again. */
function brainCtxPickColor(color) {
  if (brainForEachTarget(() => brainCtxPickColor(color))) { _brainMarkNodeMenu(); return; }
  const node = brain.contextNodeId && brain.nodes.find(n => n.id === brain.contextNodeId);
  if (!node) return;
  const prop = BRAIN_COLOR_PROPS[brain._colorTarget || 'edge'];
  if ((node[prop] || null) === (color || null)) return;
  brainPushUndo();
  if (color) node[prop] = color; else delete node[prop];
  _brainRememberStyle(node);
  brainRenderCanvas(); brainSaveCurrentVersion();
  _brainMarkNodeMenu();
}

/** Mark each control in the node menu with the context note's current value. */
function _brainMarkNodeMenu() {
  const menu = document.getElementById('brain-node-ctx');
  const node = menu && brain.contextNodeId && brain.nodes.find(n => n.id === brain.contextNodeId);
  if (!node) return;
  const mark = (sel, attr, value) => menu.querySelectorAll(sel).forEach(o => o.classList.toggle('active', o.dataset[attr] === value));
  const target = brain._colorTarget || 'edge';
  // The label says the current value too. Default text is near-white, so a
  // note can look white while its setting is Default; spelling it out stops
  // that reading as the menu getting it wrong.
  const current = node[BRAIN_COLOR_PROPS[target]];
  const label = document.getElementById('brain-color-target-label');
  if (label) label.textContent = BRAIN_COLOR_TARGET_LABELS[target] + ' · '
    + (current ? current.charAt(0).toUpperCase() + current.slice(1) : 'Default');
  menu.querySelectorAll('#brain-color-target-list [data-target]').forEach(o => {
    const on = o.dataset.target === target;
    o.classList.toggle('active', on);
    o.setAttribute('aria-selected', String(on));
  });
  mark('#brain-note-swatches .viz-color-swatch', 'color', node[BRAIN_COLOR_PROPS[target]] || '');
  mark('#brain-node-border-menu .viz-link-type-option', 'border', node?.border || '');
  const borderRow = document.getElementById('brain-node-border-toggle');
  if (borderRow) borderRow.classList.toggle('hidden', !!node.shape);
  // Manhua's dropdown (and Bubble Shape in it) only exists for a Manhua note:
  // any other border folds it away.
  if (node.border !== 'manhua') {
    ['manhua', 'bubble'].forEach(k => {
      const sub = document.getElementById('brain-node-' + k + '-menu');
      const toggle = document.getElementById('brain-node-' + k + '-toggle');
      if (sub) sub.classList.add('hidden');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
  }
  mark('#brain-node-bubble-menu .viz-link-type-option', 'bubble', BRAIN_BUBBLE_IDS.has(node.bubble) ? node.bubble : 'speech');
  // Unset is the border's own: centred lettering on Manhua, left elsewhere.
  mark('#brain-node-align-menu .viz-link-type-option', 'value', node?.textAlign || (node.border === 'manhua' ? 'center' : 'left'));
  mark('#brain-node-font-menu .viz-link-type-option', 'value', BRAIN_FONTS[node.fontFamily] ? node.fontFamily : '');
  mark('[data-prop="lineSpacing"] button', 'value', String(node?.lineSpacing || 1.5));
  mark('[data-prop="paraSpacing"] button', 'value', node?.paraSpacing || '');
}

/** What a note shows: the open editor's unsaved preview, or its saved text. */
function brainShownText(node) {
  const p = brain._livePreview;
  return p && p.id === node.id ? p.text : node.commentContent;
}

/* ── Objects ────────────────────────────────────────────────────
   Free-standing things to put on the map: arrows and lines that join nothing,
   a timeline, shapes and plain text. Each is a Brain note with a `shape`, so
   it moves, links, deletes, undoes, saves and resizes like any note, its label
   is the note's text (double-click to edit), and Personalize Color gives its
   stroke (Border Edge), fill (Background) and label (Text). It is drawn into
   an SVG sized to the note, repainted whenever the note changes size. */
const BRAIN_SHAPES = [
  ['arrow', 'Arrow', 'arrow-right', 200, 56], ['double', 'Double arrow', 'arrow-left-right', 200, 56],
  ['line', 'Line', 'minus', 200, 56], ['timeline', 'Timeline', 'git-commit-horizontal', 380, 84],
  ['rect', 'Rectangle', 'square', 160, 100], ['rounded', 'Rounded rectangle', 'rectangle-horizontal', 160, 100],
  ['ellipse', 'Ellipse', 'circle', 160, 100], ['diamond', 'Diamond', 'diamond', 150, 110],
  ['triangle', 'Triangle', 'triangle', 140, 110], ['star', 'Star', 'star', 130, 120],
  ['text', 'Text', 'type', 150, 50]
];
const BRAIN_PORTLESS = new Set(['arrow', 'double', 'line', 'timeline']);

function brainToggleInsertMenu() { vizTogglePopup('brain-insert-popup'); }

/** Drop an object in the middle of what is on screen. */
function brainInsertShape(kind) {
  const def = BRAIN_SHAPES.find(x => x[0] === kind);
  if (!def) return;
  vizClosePopups();
  brainPushUndo();
  _brainEnsureVersion();
  const c = document.getElementById('viz-canvas-container');
  const r = c ? c.getBoundingClientRect() : { width: 800, height: 600 };
  const [, , , w, h] = def;
  const node = {
    id: 'bn_' + generateId(), color: null, shape: kind,
    commentContent: kind === 'timeline' ? 'Step 1\nStep 2\nStep 3\nStep 4' : kind === 'text' ? 'Text' : '',
    x: Math.round((r.width / 2 - brain.pan.x) / brain.zoom - w / 2),
    y: Math.round((r.height / 2 - brain.pan.y) / brain.zoom - h / 2),
    w, h, userSized: true
  };
  if (kind === 'timeline') node.segs = 3;
  brain.nodes.push(node);
  brain.selectedNodeId = node.id;
  brainRenderCanvas(); brainSaveCurrentVersion();
}

/** Timeline +: one more segment, the timeline longer by one segment's length. */
function brainExtendTimeline(nodeId) {
  const node = brain.nodes.find(n => n.id === nodeId);
  if (!node) return;
  const inner = document.querySelector(`.viz-node[data-node-id="${nodeId}"] .viz-node-inner`);
  const segs = node.segs || 3;
  const w = (inner && inner.offsetWidth) || node.w || 380;
  const h = (inner && inner.offsetHeight) || node.h || 84;
  const vertical = (node.rot || 0) % 180 !== 0;   // turned, it grows downwards (or up)
  brainPushUndo();
  node.segs = segs + 1;
  if (vertical) { node.w = w; node.h = Math.round(h + (h - 2 * BRAIN_TL_PAD) / segs); }
  else { node.h = h; node.w = Math.round(w + (w - 2 * BRAIN_TL_PAD) / segs); }
  node.userSized = true;
  brainRenderCanvas(); brainSaveCurrentVersion();
}


const BRAIN_TL_PAD = 18;   // the timeline's line starts and ends this far in

/* Rotating an object: drag the round handle above a selected object, as in a
   drawing program. The angle follows the pointer round the object's centre,
   with Shift snapping to 15-degree steps, and is stored on the object
   (node.angle) and applied as a CSS rotate, so the drawing and its label turn
   together. One undo step per turn. */
/* The angle readout: a small tag beside the pointer while an object turns,
   showing its angle in whole degrees, that fades away a moment after you let
   go. It lives in the canvas container, so it stays upright and on top. */
let _brainAngleTip = null, _brainAngleTipTimer = 0;
function _brainShowAngle(ev, angle) {
  const container = document.getElementById('viz-canvas-container');
  if (!container) return;
  if (!_brainAngleTip || !_brainAngleTip.isConnected) {
    _brainAngleTip = document.createElement('div');
    _brainAngleTip.className = 'brain-angle-tip';
    container.appendChild(_brainAngleTip);
  }
  clearTimeout(_brainAngleTipTimer);
  _brainAngleTip.classList.remove('is-fading');
  const r = container.getBoundingClientRect();
  _brainAngleTip.style.left = (ev.clientX - r.left + 16) + 'px';
  _brainAngleTip.style.top = (ev.clientY - r.top + 16) + 'px';
  _brainAngleTip.textContent = (Math.round(angle) % 360) + '°';
}
function _brainFadeAngle() {
  const tip = _brainAngleTip;
  if (!tip) return;
  tip.classList.add('is-fading');
  clearTimeout(_brainAngleTipTimer);
  _brainAngleTipTimer = setTimeout(() => {
    if (tip === _brainAngleTip) _brainAngleTip = null;
    tip.remove();
  }, 1600);
}

function brainShapeRotateStart(e, nodeId, el) {
  if ((e.pointerType === 'mouse' && e.button !== 0) || brainIsLocked()) return;
  e.stopPropagation();
  e.preventDefault();
  const node = brain.nodes.find(n => n.id === nodeId);
  const handle = e.currentTarget;
  if (!node || !handle) return;
  // The centre does not move while turning, so measure it once.
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const angleAt = ev => Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI;
  const from = angleAt(e), base = node.angle || 0;
  let turned = false, angle = base;
  handle.setPointerCapture(e.pointerId);
  el.classList.add('is-rotating');
  _brainShowAngle(e, base);
  const move = ev => {
    if (!turned) { brainPushUndo(); turned = true; }
    angle = base + (angleAt(ev) - from);
    if (ev.shiftKey) angle = Math.round(angle / 15) * 15;
    angle = ((angle % 360) + 360) % 360;
    el.style.rotate = angle + 'deg';
    _brainShowAngle(ev, angle);
  };
  const up = () => {
    handle.removeEventListener('pointermove', move);
    handle.removeEventListener('pointerup', up);
    handle.removeEventListener('pointercancel', up);
    el.classList.remove('is-rotating');
    _brainFadeAngle();
    if (!turned) return;
    const target = brain.nodes.find(n => n.id === nodeId);
    if (target) { if (Math.round(angle) % 360) target.angle = Math.round(angle * 10) / 10; else delete target.angle; }
    brainSaveCurrentVersion();
  };
  handle.addEventListener('pointermove', move);
  handle.addEventListener('pointerup', up);
  handle.addEventListener('pointercancel', up);
}

/** Draw an object into its SVG at the note's current size. */
function brainPaintShape(el, node) {
  const svg = el && el.querySelector(':scope > .shape-svg');
  if (!svg) return;
  const w = el.offsetWidth, h = el.offsetHeight;
  if (!w || !h) return;
  svg.setAttribute('width', w);
  svg.setAttribute('height', h);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const f = n => Math.round(n * 10) / 10;
  const rot = (((node.rot || 0) % 360) + 360) % 360;
  const kind = node.shape;
  const head = (x1, y1, x2, y2) => {   // a filled arrowhead at (x2, y2)
    const a = Math.atan2(y2 - y1, x2 - x1), L = 13, W = 6.5;
    const bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
    return `<path class="shape-ink-fill" d="M${f(x2)} ${f(y2)}L${f(bx + W * Math.sin(a))} ${f(by - W * Math.cos(a))}L${f(bx - W * Math.sin(a))} ${f(by + W * Math.cos(a))}Z"/>`;
  };
  let out = '';
  if (kind === 'arrow' || kind === 'double' || kind === 'line') {
    // Horizontal ones run along the bottom with the label above; vertical ones
    // run down the middle.
    const p = 8, horiz = rot === 0 || rot === 180;
    const y = h - 14, x = w / 2;
    let [x1, y1, x2, y2] = horiz ? [p, y, w - p, y] : [x, p, x, h - p];
    if (rot === 180 || rot === 270) [x1, y1, x2, y2] = [x2, y2, x1, y1];
    // The shaft stops short of each head so it never pokes through its tip.
    const trim = (ax, ay, bx2, by2, d) => { const L = Math.hypot(bx2 - ax, by2 - ay) || 1; return [bx2 - (bx2 - ax) / L * d, by2 - (by2 - ay) / L * d]; };
    let [sx, sy] = [x1, y1], [ex, ey] = [x2, y2];
    if (kind !== 'line') [ex, ey] = trim(x1, y1, x2, y2, 10);
    if (kind === 'double') [sx, sy] = trim(x2, y2, x1, y1, 10);
    out = `<path class="shape-stroke" d="M${f(sx)} ${f(sy)}L${f(ex)} ${f(ey)}"/>`;
    if (kind !== 'line') out += head(x1, y1, x2, y2);
    if (kind === 'double') out += head(x2, y2, x1, y1);
  } else if (kind === 'timeline') {
    // Runs left to right; turned, top to bottom, right to left, bottom to top.
    // The labels sit below, beside, above or beside the dots to match.
    const segs = Math.max(1, node.segs || 3), p = BRAIN_TL_PAD;
    const vertical = rot === 90 || rot === 270;
    const len = vertical ? h : w, step = (len - 2 * p) / segs;
    const across = { 0: h * 0.38, 90: 28, 180: h * 0.62, 270: w - 28 }[rot];
    const at = i => {   // the i-th milestone's point
      const t = (rot === 180 || rot === 270) ? len - p - step * i : p + step * i;
      return vertical ? [across, t] : [t, across];
    };
    const [ax, ay] = at(0), [bx, by] = at(segs);
    out = `<path class="shape-stroke" d="M${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}"/>`;
    const labels = String(brainShownText(node) || '').split('\n');
    const place = { 0: [0, 12, 'translateX(-50%)'], 180: [0, -12, 'translate(-50%, -100%)'],
      90: [14, 0, 'translateY(-50%)'], 270: [-14, 0, 'translate(-100%, -50%)'] }[rot];
    let html = '';
    for (let i = 0; i <= segs; i++) {
      const [cx, cy] = at(i);
      out += `<circle class="shape-ink-fill" cx="${f(cx)}" cy="${f(cy)}" r="5"/>`;
      if (labels[i]) html += `<span class="shape-tl-label" style="left:${f(cx + place[0])}px;top:${f(cy + place[1])}px;transform:${place[2]}">${escapeHTML(labels[i])}</span>`;
    }
    const lab = el.querySelector(':scope > .shape-tl-labels');
    if (lab) lab.innerHTML = html;
  } else if (kind === 'rect' || kind === 'rounded') {
    const r = kind === 'rounded' ? Math.min(16, h / 4) : 2;
    out = `<rect class="shape-shape" x="1.25" y="1.25" width="${f(w - 2.5)}" height="${f(h - 2.5)}" rx="${f(r)}"/>`;
  } else if (kind === 'ellipse') {
    out = `<ellipse class="shape-shape" cx="${f(w / 2)}" cy="${f(h / 2)}" rx="${f(w / 2 - 1.25)}" ry="${f(h / 2 - 1.25)}"/>`;
  } else if (kind === 'diamond') {
    out = `<path class="shape-shape" d="M${f(w / 2)} 1.25L${f(w - 1.25)} ${f(h / 2)}L${f(w / 2)} ${f(h - 1.25)}L1.25 ${f(h / 2)}Z"/>`;
  } else if (kind === 'triangle') {
    const e = 1.25;
    const pts = {
      0: [[w / 2, e], [w - e, h - e], [e, h - e]], 90: [[w - e, h / 2], [e, h - e], [e, e]],
      180: [[w / 2, h - e], [e, e], [w - e, e]], 270: [[e, h / 2], [w - e, e], [w - e, h - e]]
    }[rot];
    out = `<path class="shape-shape" d="M${pts.map(q => f(q[0]) + ' ' + f(q[1])).join('L')}Z"/>`;
  } else if (kind === 'star') {
    const cx = w / 2, cy = h / 2 + h * 0.04, rx = w / 2 - 1.5, ry = h / 2 - 1.5, pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + rot * Math.PI / 180 + i * Math.PI / 5, k = i % 2 ? 0.45 : 1;
      pts.push(f(cx + rx * k * Math.cos(a)) + ' ' + f(cy + ry * k * Math.sin(a)));
    }
    out = `<path class="shape-shape" d="M${pts.join('L')}Z"/>`;
  }
  svg.innerHTML = out;
}

/* ── The last look you gave a note ─────────────────────────────
   Changing a note's border, bubble, colours, alignment, font or spacing
   remembers that note's whole look, and the next note you make starts with
   it: switch one note to Manhua and the next one is Manhua too. Objects keep
   their own looks and are not remembered. */
const BRAIN_STYLE_KEYS = ['border', 'bubble', 'color', 'bg', 'textColor', 'textAlign', 'fontFamily', 'lineSpacing', 'paraSpacing',
  'fontSize', 'codeSize', 'codeLine', 'codeTab', 'codeWrap'];
function _brainRememberStyle(node) {
  // Only a plain note's look is remembered for the next one: restyling a drawing, a
  // time range, a money card or a bag must not dress the next double-clicked note as it.
  if (!node || node.shape || node.time || node.wallet || node.cash || node.pack || node.todo) return;
  const style = {};
  BRAIN_STYLE_KEYS.forEach(k => { if (node[k] != null) style[k] = node[k]; });
  try { localStorage.setItem('ssp.brainNoteStyle', JSON.stringify(style)); } catch (_) { /* private mode */ }
}
function _brainLastStyle() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('ssp.brainNoteStyle') || '{}') || {}; } catch (_) { saved = {}; }
  const style = {};
  BRAIN_STYLE_KEYS.forEach(k => { if (saved[k] != null) style[k] = saved[k]; });
  return style;
}

/* -- Note text ----------------------------------------------------
   One <p> per line you typed, so each Enter starts a paragraph and paragraph
   spacing has something to space; an empty line keeps its height. */
const BRAIN_PARA_SPACING = { s: '0.35em', m: '0.75em', l: '1.25em' };
/* Font Family. Unset is the border's own default (CSS): the app's font, or
   comic lettering on Manhua. --font-comic is the stack in visualization.css. */
const BRAIN_FONTS = { arial: 'Arial, Helvetica, sans-serif', sans: 'sans-serif', comic: 'var(--font-comic)' };
/* ── Code notes ─────────────────────────────────────────────────
   A note can hold code instead of prose: the Code switch in the note window,
   with its language beside it. C is coloured and typed as in the Coding
   Library's editor (syntaxHighlight, edTextEntry); HTML, CSS and JavaScript
   as in Memorization Typing (mtHighlightHTML), brackets coloured in pairs by
   depth. Either way the editor auto-indents, closes brackets and quotes,
   steps over a closer already there, and HTML closes the tag you open. On the
   canvas a code note is a dark code block (Dark+ colours need a dark ground,
   whatever colour the note is). */
const BRAIN_CODE_LANGS = [['c', 'C'], ['html', 'HTML'], ['css', 'CSS'], ['js', 'JavaScript']];

function _brainCodeLangName(lang) {
  const hit = BRAIN_CODE_LANGS.find(l => l[0] === lang);
  return hit ? hit[1] : 'C';
}
function _brainLastCodeLang() {
  let lang = null;
  try { lang = localStorage.getItem('ssp.brainCodeLang'); } catch (_) { /* private mode */ }
  return BRAIN_CODE_LANGS.some(l => l[0] === lang) ? lang : 'c';
}

/** The language a note is shown in: the open editor's preview, or its own. Objects are never code. */
function brainShownLang(node) {
  const p = brain._livePreview;
  const lang = p && p.id === node.id && 'lang' in p ? p.lang : node.codeLang;
  return !node.shape && BRAIN_CODE_LANGS.some(l => l[0] === lang) ? lang : null;
}

/** Highlighted, escaped HTML for code in one of BRAIN_CODE_LANGS. */
function brainCodeHTML(text, lang) {
  const src = String(text || '');
  if (lang === 'c') return typeof syntaxHighlight === 'function' ? syntaxHighlight(src) : escapeHTML(src);
  return typeof mtHighlightHTML === 'function' ? mtHighlightHTML(src, lang) : escapeHTML(src);
}

/* ── Pictures in a note ─────────────────────────────────────────
   Ctrl+V (or a dropped file) in the note window adds a picture. It goes to the
   picture store (media-store.js: IndexedDB on this device; a copy of each one
   under 1 MB follows a signed-in library to the cloud as its own document, a
   bigger one stays on this device only), and the note keeps only
   `images: [{ src: 'media:…', w, h }]`, drawn above its text, full width.
   w/h give each picture its shape before it has loaded, so the note is sized
   right on the first pass (vizFitNoteHeight reads it at once). */
const BRAIN_IMG_MAX_SIDE = 1920;   // a full-HD screenshot keeps every pixel

/** A saved `images` value as a clean list of copies (anything malformed left out). */
function _brainImgList(list) {
  return Array.isArray(list)
    ? list.filter(im => im && typeof im.src === 'string' && im.src).map(im => ({ src: im.src, w: +im.w || 0, h: +im.h || 0 }))
    : [];
}

/** The pictures a note shows: the open window's unsaved list, or its own. Objects have none. */
function brainShownImages(node) {
  if (!node || node.shape) return [];
  const p = brain._livePreview;
  return _brainImgList(p && p.id === node.id && p.images ? p.images : node.images);
}

function brainNoteImagesHTML(node) {
  const imgs = brainShownImages(node);
  if (!imgs.length) return '';
  const src = v => (typeof mediaSrc === 'function' ? mediaSrc(v) : v);
  // One line, no spaces between tags: the note's text box keeps white space.
  return '<div class="brain-imgs">' + imgs.map(im => {
    const shape = im.w > 0 && im.h > 0 ? ` style="aspect-ratio:${+im.w} / ${+im.h}"` : '';
    return `<img class="brain-img" src="${escapeHTML(src(im.src))}"${shape} alt="" draggable="false" decoding="async">`;
  }).join('') + '</div>';
}

/** A stored picture's size: from the store, else by loading it (the data: URL a
 *  browser without IndexedDB is given). Resolves to { w, h }, 0s if unknown. */
function _brainImgSize(src) {
  const info = typeof mediaInfo === 'function' ? mediaInfo(src) : null;
  if (info && info.w && info.h) return Promise.resolve({ w: info.w, h: info.h });
  return new Promise(resolve => {
    const im = new Image();
    im.onload = () => resolve({ w: im.naturalWidth || 0, h: im.naturalHeight || 0 });
    im.onerror = () => resolve({ w: 0, h: 0 });
    im.src = typeof mediaSrc === 'function' ? mediaSrc(src) : src;
  });
}

/** How wide a note starts before you size it: code and pictures get more room. */
function brainNoteDefaultW(node, lang) {
  if (node && node.time) return 360;   // a time range: two clock faces and their length (brain-time.js)
  if (node && node.wallet) return 300;  // Total money (brain-money.js)
  if (node && node.cash) return 230;    // a Spend / Add step (brain-money.js)
  if (node && node.pack) return 260;    // a bag or a tray (brain-pack.js)
  if (node && node.todo) return 280;    // a Task card (brain-todo.js)
  return lang || brainShownImages(node).length ? 360 : 250;
}

/** A note's body: its pictures, then a code block for a code note with something in it, paragraphs otherwise. */
function brainNoteBodyHTML(node, text) {
  const pics = brainNoteImagesHTML(node);
  const lang = brainShownLang(node);
  if (lang && text) {
    return pics + `<pre class="brain-code${lang === 'c' ? '' : ' tk-on'}" data-lang="${_brainCodeLangName(lang)}"><code>${brainCodeHTML(text, lang)}</code></pre>`;
  }
  // A picture with no words needs no "Double-click to edit" under it.
  if (pics && !text) return pics;
  return pics + brainNoteParagraphs(text || (node.shape ? '' : 'Double-click or right-click to edit...'));
}

/* The code editor's keys: the Coding Library's line commands (Ctrl+/ comment,
   Ctrl+D duplicate, Alt+Up/Down move), then text entry. */
function _brainCodeKey(e, ta, lang) {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && (e.key === '/' || e.code === 'Slash')) {
    e.preventDefault();
    if (lang === 'css') _brainBlockComment(ta, '/*', '*/');
    else if (lang === 'html') _brainBlockComment(ta, '<!--', '-->');
    else edToggleComment(ta);
    return;
  }
  if (mod && !e.shiftKey && (e.key === 'd' || e.key === 'D')) { e.preventDefault(); edDuplicateLines(ta); return; }
  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); edMoveLines(ta, e.key === 'ArrowUp' ? -1 : 1); return; }
  if (mod || e.altKey) return;
  if (_brainCodeEntry(ta, e.key, e.shiftKey, lang)) e.preventDefault();
}

/** One character typed into code: true when it was handled here. */
function _brainCodeEntry(ta, key, shiftKey, lang) {
  const v = ta.value, s = ta.selectionStart, end = ta.selectionEnd;
  // A closer already next to the caret (one auto-closed earlier) is stepped over.
  if (s === end && /^[)\]}"'`]$/.test(key) && v[s] === key) { ta.setSelectionRange(s + 1, s + 1); return true; }
  // An apostrophe in a word (don't, it's) is not the start of a string.
  if ((key === "'" || key === '`') && s === end && /\w/.test(v[s - 1] || '')) return false;
  if (lang === 'html' && s === end) {
    const before = v.slice(0, s);
    // Finishing an opening tag writes its closing tag after the caret.
    if (key === '>') {
      const m = before.match(/<([A-Za-z][\w:-]*)(?:\s[^<>]*)?$/);
      if (m && !before.endsWith('/') && !(typeof MT_HTML_VOID !== 'undefined' && MT_HTML_VOID.has(m[1].toLowerCase()))) {
        edReplaceRange(ta, s, end, '></' + m[1] + '>', s + 1);
        return true;
      }
    }
    // Enter between <tag> and </tag> opens an indented line between them.
    if (key === 'Enter' && /<[A-Za-z][^<>]*>$/.test(before) && /^<\/[A-Za-z]/.test(v.slice(s))) {
      const indent = before.slice(before.lastIndexOf('\n') + 1).match(/^\s*/)[0];
      edReplaceRange(ta, s, end, '\n' + indent + ED_INDENT + '\n' + indent, s + 1 + indent.length + ED_INDENT.length);
      return true;
    }
  }
  return edTextEntry(ta, key, shiftKey);
}

/** Ctrl+/ for CSS and HTML: wrap the lines in a block comment, or unwrap them. */
function _brainBlockComment(ta, open, close) {
  const span = edLineSpan(ta);
  const body = span.text.trim();
  if (!body) return;
  const lead = span.text.match(/^\s*/)[0];
  const out = body.startsWith(open) && body.endsWith(close)
    ? lead + body.slice(open.length, body.length - close.length).trim()
    : lead + open + ' ' + body + ' ' + close;
  edReplaceRange(ta, span.start, span.end, out, [span.start, span.start + out.length]);
}

/* ── Note settings (the note window's Text and Code settings) ──────────
   Saved on the note, null meaning the default below; the right-click menu's
   Align, Font and Spacing set the same fields. They reach the note on the
   canvas as custom properties (brainNoteVars), and the open window's preview
   wins while it is open (brainShownOpts). */
const BRAIN_OPT_DEFAULTS = { fontSize: 14, lineSpacing: 1.5, fontFamily: null, textAlign: null,
  codeSize: 12, codeLine: 1.5, codeTab: 4, codeWrap: true };
const BRAIN_OPT_KEYS = Object.keys(BRAIN_OPT_DEFAULTS);

/** A note's settings as saved: each key, or null for its default. */
function brainNoteOpts(node) {
  const o = {};
  BRAIN_OPT_KEYS.forEach(k => { o[k] = node && node[k] != null ? node[k] : null; });
  return o;
}
/** What the note shows: the open window's unsaved settings, or its own. */
function brainShownOpts(node) {
  const p = brain._livePreview;
  return p && p.id === node.id && p.opts ? p.opts : brainNoteOpts(node);
}
/** Put a note's settings on its element (set, or cleared back to the CSS default). */
function brainNoteVars(el, node) {
  const o = brainShownOpts(node);
  const put = (name, v) => { if (v == null || v === '') el.style.removeProperty(name); else el.style.setProperty(name, v); };
  put('--note-align', o.textAlign);
  put('--note-line', o.lineSpacing);
  put('--note-size', o.fontSize != null ? o.fontSize + 'px' : null);
  put('--note-font', BRAIN_FONTS[o.fontFamily] || null);
  // Manga lettering is set in capitals; the other faces are not.
  put('--note-case', BRAIN_FONTS[o.fontFamily] ? (o.fontFamily === 'comic' ? 'uppercase' : 'none') : null);
  put('--code-size', o.codeSize != null ? o.codeSize + 'px' : null);
  put('--code-line', o.codeLine);
  put('--code-tab', o.codeTab);
  if (o.codeWrap === false) el.dataset.wrap = '0'; else delete el.dataset.wrap;
}

function brainNoteParagraphs(text) {
  return String(text).split('\n').map(l => '<p>' + (l ? escapeHTML(l) : '<br>') + '</p>').join('');
}

/* The node menu's dropdowns, one open at a time. */
const BRAIN_NODE_SUBS = ['colors', 'border', 'manhua', 'bubble', 'align', 'font', 'spacing'];
function _brainCloseNodeSubs(except) {
  BRAIN_NODE_SUBS.forEach(k => {
    if (k === except) return;
    const sub = document.getElementById('brain-node-' + k + '-menu');
    const toggle = document.getElementById('brain-node-' + k + '-toggle');
    if (sub) sub.classList.add('hidden');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  });
}
/* Manhua Border and its Bubble Shape are nested inside Border Type, so they
   open on their own, without the one-at-a-time rule closing what they sit in. */
function brainToggleBubbleSub(e) {
  _brainToggleCtxSub(e, 'brain-node-ctx', 'brain-node-bubble-menu', 'brain-node-bubble-toggle');
}

/** Manhua Border: makes the note Manhua and opens its dropdown; on a note
 *  that already is, it just folds the dropdown open or shut. */
function brainCtxManhua(e) {
  if (e) e.stopPropagation();
  const node = brain.contextNodeId && brain.nodes.find(n => n.id === brain.contextNodeId);
  if (!node) return;
  const sub = document.getElementById('brain-node-manhua-menu');
  if (node.border !== 'manhua') {
    brainCtxSetBorder('manhua');
    if (sub && sub.classList.contains('hidden')) _brainToggleCtxSub(null, 'brain-node-ctx', 'brain-node-manhua-menu', 'brain-node-manhua-toggle');
    return;
  }
  _brainToggleCtxSub(null, 'brain-node-ctx', 'brain-node-manhua-menu', 'brain-node-manhua-toggle');
}
function brainToggleNodeSub(e, key) {
  _brainCloseNodeSubs(key);
  _brainToggleCtxSub(e, 'brain-node-ctx', 'brain-node-' + key + '-menu', 'brain-node-' + key + '-toggle');
}

/** Set (or with null, clear back to default) one of the context note's settings. */
function brainCtxSetNote(prop, value) {
  if (brainForEachTarget(() => brainCtxSetNote(prop, value))) { brainHideAllMenus(); return; }
  const node = brain.contextNodeId && brain.nodes.find(n => n.id === brain.contextNodeId);
  if (!node) { brainHideAllMenus(); return; }
  if ((node[prop] == null ? null : node[prop]) === (value == null ? null : value)) { brainHideAllMenus(); return; }
  brainPushUndo();
  if (value == null) delete node[prop]; else node[prop] = value;
  _brainRememberStyle(node);
  brainRenderCanvas(); brainSaveCurrentVersion();
  brainHideAllMenus();
}

/* -- Border types ----------------------------------------------
   Default is the extruded slab. Electric is a crackling line in the note's own
   colour: the border is pushed around by animated turbulence noise (an SVG
   displacement filter), with two blurred copies for glow, an overlay sheen and
   a soft halo behind. The filter lives once in the page; each note only draws
   the layers. */
const BRAIN_ELECTRIC_BACK = '<div class="viz-electric-bg" aria-hidden="true"></div>';
const BRAIN_ELECTRIC_FRONT = '<div class="viz-electric" aria-hidden="true">'
  + '<div class="viz-electric-glow-1"></div><div class="viz-electric-glow-2"></div>'
  + '<div class="viz-electric-line"></div></div>'
  // Siblings of the card, not inside .viz-electric, so their blend reaches it.
  + '<div class="viz-electric-sheens" aria-hidden="true">'
  + '<div class="viz-electric-sheen"></div><div class="viz-electric-sheen"></div></div>';

/* Medieval: the Art Deco card's corner ornaments, one per corner. Each is a
   small square just outside the corner with two brackets running along the
   edges from it (::before and ::after). Outside the card's clipped box, so
   they are siblings of it. */
const BRAIN_MEDIEVAL_FRONT = '<div class="viz-md" aria-hidden="true">'
  + ['is-top is-left', 'is-top is-right', 'is-bottom is-left', 'is-bottom is-right']
    .map(c => '<div class="viz-md-corner ' + c + '"></div>').join('')
  + '</div>';

/* Manhua: the bubble is sized round the text, so the text always sits inside
   it, however much is typed. An ellipse through a rectangle's corners is
   sqrt(2) times the rectangle's half-size, so each side gets about 21% of the
   text box; bursts letter inside their inner points, so they get more, and a
   caption hugs its text. Set as the text area's margins, which is what makes
   the note's box, and with it the bubble, that size. [x, y] per side. */
const BRAIN_BUBBLE_ROOM = {
  caption: [0, 0], yell: [0.33, 0.33], announce: [0.24, 0.24],
  'two-part': [0.3, 0.3], 'off-panel': [0.3, 0.3], 'speech-v': [0.14, 0.42]
};
function brainFitBubble(el, inner, w, h) {
  if (!el || el.dataset.border !== 'manhua') return false;
  const [kx, ky] = BRAIN_BUBBLE_ROOM[el.dataset.bubble] || [0.21, 0.21];
  const m = Math.round((h != null ? h : inner.offsetHeight) * ky + 6) + 'px ' + Math.round((w != null ? w : inner.offsetWidth) * kx + 8) + 'px';
  if (inner.style.margin === m) return false;
  inner.style.margin = m;
  return true;
}

/* Manhua's resize grip. The text area's own resize corner sat inside the
   balloon beside the words once the balloon was sized round the text, so a
   Manhua note hides it and carries this grip just inside the balloon's edge
   at its lower right (a caption's in its corner). Dragging resizes the text
   box and the balloon grows round it; the pointer is divided by how far the
   grip moves per pixel of text box (its place in the box times 1 + both
   margins) and by the zoom, so the grip stays under it. */
function brainBubbleResizeStart(e, nodeId, el) {
  if (e.button !== 0 || brainIsLocked()) return;
  e.stopPropagation();
  e.preventDefault();
  const inner = el.querySelector('.viz-node-inner');
  const grip = e.currentTarget;
  if (!inner || !grip) return;
  const [kx, ky] = BRAIN_BUBBLE_ROOM[el.dataset.bubble] || [0.21, 0.21];
  const at = el.dataset.bubble === 'caption' ? 1 : 0.8536;
  const z = brain.zoom || 1;
  const sx = e.clientX, sy = e.clientY, sw = inner.offsetWidth, sh = inner.offsetHeight;
  let moved = false;
  grip.setPointerCapture(e.pointerId);
  const move = ev => {
    if (!moved) { brainPushUndo(); moved = true; }
    inner.style.width = Math.max(100, sw + (ev.clientX - sx) / z / (at * (1 + 2 * kx))) + 'px';
    inner.style.height = Math.max(50, sh + (ev.clientY - sy) / z / (at * (1 + 2 * ky))) + 'px';
  };
  const up = () => {
    grip.removeEventListener('pointermove', move);
    grip.removeEventListener('pointerup', up);
    grip.removeEventListener('pointercancel', up);
    // The note's observer records the size; this keeps it.
    if (moved) {
      const node = brain.nodes.find(n => n.id === nodeId);
      if (node) { node.w = inner.offsetWidth; node.h = inner.offsetHeight; node.userSized = true; }
      brainSaveCurrentVersion();
    }
  };
  grip.addEventListener('pointermove', move);
  grip.addEventListener('pointerup', up);
  grip.addEventListener('pointercancel', up);
}

/** Electric's halo and sheen blur in proportion to the note (CSS --el-min). */
function brainSizeElectric(el, inner, w, h) {
  if (el.dataset.border !== 'electric') return;
  el.style.setProperty('--el-min', Math.min(w != null ? w : inner.offsetWidth, h != null ? h : inner.offsetHeight) + 'px');
}

/* After a render, every note is fitted at once: all the reads, then all the
   writes. Each note used to do this in a task of its own, reading its size
   right after the note before it had written one, so the canvas was laid out
   again once per note (and the links and bubbles repainted once per note that
   grew) -- dozens of layouts in a row after every redraw, landing on the
   first frames of whatever opened next, the new note's editor included. */
function _brainFitRendered(fits) {
  const live = [];
  fits.forEach(f => {
    if (!f.el.isConnected) return;   // drawn over by a newer render, which fits its own
    const inner = f.el.querySelector('.viz-node-inner');
    if (!inner) return;
    // The observer is kept OFF the node. Storing it there meant it went
    // through brainSaveCurrentVersion's JSON round-trip, so it was written
    // into localStorage as an empty object and came back as one — and the
    // next render then called .disconnect() on a plain object and threw.
    const prev = _brainObservers.get(f.node.id);
    if (prev) prev.disconnect();                  // no per-render leak
    live.push({ f, inner, el: f.el, node: f.node });
  });
  if (!live.length) return;
  // A dragged height is the note's size while its text fits, never a cap that
  // hides the rest (vizFitNoteHeight, read and written in two passes here).
  // Before observing, so the fit is part of the size the observer starts from.
  // Links were drawn to the old edge during render, so they repaint if it grew.
  live.forEach(j => {
    const over = j.inner.scrollHeight - j.inner.clientHeight;
    j.fitH = over > 1 ? parseFloat(getComputedStyle(j.inner).height) + over : null;
  });
  let relink = false;
  live.forEach(j => { if (j.fitH != null) { j.inner.style.height = j.fitH + 'px'; relink = true; } });
  // Sizes for the Manhua balloon, the Electric glow and the animated borders.
  const sized = live.filter(j => j.node.border === 'manhua' || j.el.dataset.border === 'electric' || j.el.classList.contains('bfx-card'));
  sized.forEach(j => { j.w = j.inner.offsetWidth; j.h = j.inner.offsetHeight; });
  sized.forEach(j => {
    if (brainFitBubble(j.el, j.inner, j.w, j.h)) relink = true;
    brainSizeElectric(j.el, j.inner, j.w, j.h);
    if (typeof brainSizeBorderFx === 'function') brainSizeBorderFx(j.el, j.inner, j.w, j.h);
  });
  live.forEach(j => {
    if (j.node.shape) brainPaintShape(j.el, j.node);
    if (j.node.task && typeof brainTaskLayout === 'function') brainTaskLayout(j.el);   // the timer's leader line
  });
  if (relink) brainUpdateSVGLinks();   // the bubbles with them
  else if (live.some(j => j.node.border === 'manhua')) brainPaintBubbles();
  live.forEach(j => j.f.watch(j.inner));
}

function brainEnsureElectricFilter() {
  if (document.getElementById('viz-electric-defs')) return;
  // Four noise fields, scrolled in opposite directions and blended, displace the
  // border. Octaves past 6 are finer than a pixel at this base frequency, so 6
  // looks the same as 10 at a fraction of the cost.
  //
  // Each pair of fields is one noise scrolled by a period P and by P less, so
  // together they cover the filter area — but only if P is no bigger than that
  // area. The original scrolled 700px and 490px, exactly the area of its
  // 350x500 card; on a ~330x70 note that left most of the area with no noise,
  // and there the displacement map shifts the border a flat 15px instead of
  // crackling it. P is now under the smallest note's area (min 100x50 note ->
  // 140x90 here), and the loop is shortened to keep the original's speed
  // (about 117px/s down, 82px/s across).
  const PY = 80, PX = 120;
  const field = (seed, attr, from, to, dur, out, animate) =>
    `<feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="6" seed="${seed}"/>`
    + `<feOffset dx="0" dy="0" result="${out}">`
    + (animate ? `<animate attributeName="${attr}" values="${from}; ${to}" dur="${dur}s" repeatCount="indefinite" calcMode="linear"/>` : '')
    + '</feOffset>';
  const filter = (id, animate) =>
    `<filter id="${id}" color-interpolation-filters="sRGB" x="-20%" y="-40%" width="140%" height="180%">`
    + field(1, 'dy', PY, 0, 0.68, 'o1', animate) + field(1, 'dy', 0, -PY, 0.68, 'o2', animate)
    + field(2, 'dx', PX, 0, 1.46, 'o3', animate) + field(2, 'dx', 0, -PX, 1.46, 'o4', animate)
    + '<feComposite in="o1" in2="o2" result="p1"/><feComposite in="o3" in2="o4" result="p2"/>'
    + '<feBlend in="p1" in2="p2" mode="color-dodge" result="noise"/>'
    + '<feDisplacementMap in="SourceGraphic" in2="noise" scale="30" xChannelSelector="R" yChannelSelector="B"/>'
    + '</filter>';
  const holder = document.createElement('div');
  holder.innerHTML = '<svg id="viz-electric-defs" aria-hidden="true" focusable="false" width="0" height="0"'
    + ' style="position:absolute;width:0;height:0;overflow:hidden"><defs>'
    + filter('viz-electric-displace', true)
    + filter('viz-electric-still', false)   // reduced motion: jagged, but still
    + '</defs></svg>';
  document.body.appendChild(holder.firstElementChild);
}


function brainCtxSetBorder(type) {
  if (brainForEachTarget(() => brainCtxSetBorder(type))) { _brainMarkNodeMenu(); return; }
  const node = brain.contextNodeId && brain.nodes.find(n => n.id === brain.contextNodeId);
  if (!node || (node.border || null) === (type || null)) return;
  brainPushUndo();
  if (type) node.border = type; else delete node.border;
  _brainRememberStyle(node);
  brainRenderCanvas(); brainSaveCurrentVersion();
  // The menu stays open: picking Manhua reveals its Bubble dropdown here.
  _brainMarkNodeMenu();
}

/* ── Manhua bubbles ─────────────────────────────────────────────
   The speech-bubble shapes of a comic page. Every Manhua note's bubble is
   drawn into one SVG under all the notes, in two passes: first every outline
   at double width, then every fill on top. A fill hides the inner half of its
   own outline and any part of another bubble's outline inside it, so where
   bubbles overlap only the outside edge of the union is left: they merge, the
   way lettered balloons do. */
const BRAIN_BUBBLES = [
  ['speech', 'Normal Speech'], ['speech-v', 'Speech (Vertical)'], ['two-part', 'Speech in Two Parts'],
  ['off-panel', 'Off-Panel Speech'], ['yell', 'Yelling'], ['weak', 'Weak or Fading'],
  ['whisper', 'Whispering'], ['announce', 'Announcement'], ['think', 'Thinking'],
  ['daydream', 'Daydreaming'], ['caption', 'Caption or Narration'], ['negative', 'Negative Emotions']
];
const BRAIN_BUBBLE_IDS = new Set(BRAIN_BUBBLES.map(b => b[0]));
let _brainBubbleRO = null;   // see brainRenderCanvas

function brainCtxSetBubble(id) {
  if (brainForEachTarget(() => brainCtxSetBubble(id))) { _brainMarkNodeMenu(); return; }
  const node = brain.contextNodeId && brain.nodes.find(n => n.id === brain.contextNodeId);
  if (!node || (node.bubble || 'speech') === id) return;
  brainPushUndo();
  if (id === 'speech') delete node.bubble; else node.bubble = id;
  _brainRememberStyle(node);
  brainRenderCanvas(); brainSaveCurrentVersion();
  _brainMarkNodeMenu();
}

/** Repaint every Manhua bubble (cheap: only Manhua notes are measured). */
function brainPaintBubbles() {
  const svg = document.getElementById('brain-bubbles');
  if (!svg) return;
  let strokes = '', fills = '';
  brain.nodes.forEach(node => {
    if (node.border !== 'manhua') return;
    const el = svg.parentNode.querySelector(`.viz-node[data-node-id="${node.id}"]`);
    if (!el || el.classList.contains('viz-globe-node')) return;
    const shape = BRAIN_BUBBLE_IDS.has(node.bubble) ? node.bubble : 'speech';
    const parts = _brainBubbleShape(shape, node.x, node.y, el.offsetWidth, el.offsetHeight, _brainBubbleRand(node.id));
    const neg = shape === 'negative';
    const fill = node.bg ? vizColorMap(node.bg) : (neg ? '#0a0a0a' : '#ffffff');
    // Manhua's own default edge is the comic outline: black (light on the black
    // Negative balloon). Every border type keeps its own default.
    const stroke = node.color ? vizColorMap(node.color) : (neg ? '#f8fafc' : '#111111');
    const dash = shape === 'whisper' ? ';stroke-dasharray:8 6' : '';
    const ghost = el.classList.contains('viz-bridge-ghost') ? ' opacity="0.25"' : '';
    // Selection does not touch the bubble: no recoloured edge, no glow.
    // data-node-id lets hover focus fade a bubble with its note (vizHoverFocus).
    parts.forEach(d => {
      strokes += `<path data-node-id="${node.id}" d="${d}" style="stroke:${stroke}${dash}"${ghost}/>`;
      fills += `<path data-node-id="${node.id}" d="${d}" style="fill:${fill}"${ghost}/>`;
    });
  });
  svg.innerHTML = `<g class="bb-strokes">${strokes}</g><g class="bb-fills">${fills}</g>`;
}

/* Seeded per note, so a yell's spikes or a cloud's puffs keep their shape
   from one render to the next. */
function _brainBubbleRand(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => {
    h += 0x6D2B79F5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A bubble around a note's box, as separate closed paths (each filled on its
 *  own, so overlapping pieces never cancel out). Angles are clockwise from +x,
 *  screen y down; tails point down and to the right. */
function _brainBubbleShape(shape, x, y, w, h, rnd) {
  const f = n => Math.round(n * 10) / 10;
  const pt = p => f(p[0]) + ' ' + f(p[1]);
  const poly = pts => 'M' + pts.map(pt).join('L') + 'Z';
  const ellipse = (cx, cy, rx, ry) =>
    `M${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)}Z`;
  const deg = a => a * Math.PI / 180;
  const on = (cx, cy, rx, ry, a, k = 1) => [cx + rx * k * Math.cos(deg(a)), cy + ry * k * Math.sin(deg(a))];
  // The bubble fills the note's own box: the text area has a margin round it
  // (CSS, per shape), so the box is already bubble-sized. An ellipse fitted to
  // a box meets it at the middle of each side, which is where the ports sit
  // and where links end, so both land on the bubble's edge. Drawn outside the
  // box instead, they all sat inside the balloon.
  const box = () => ({ cx: x + w / 2, cy: y + h / 2, rx: w / 2, ry: h / 2 });
  const tail = (b, a1 = 52, a2 = 74, tip = [0.66, 1.42]) =>
    poly([on(b.cx, b.cy, b.rx, b.ry, a1, 0.8), [b.cx + b.rx * tip[0], b.cy + b.ry * tip[1]], on(b.cx, b.cy, b.rx, b.ry, a2, 0.8)]);
  const perim = (rx, ry) => Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  // Puffs: arcs bulging outward between points round the ellipse.
  const cloud = (b, size, jitter) => {
    const n = Math.max(8, Math.min(40, Math.round(perim(b.rx, b.ry) / size)));
    const pts = [];
    for (let i = 0; i < n; i++) pts.push(on(b.cx, b.cy, b.rx, b.ry, (360 / n) * (i + (jitter ? (rnd() - 0.5) * 0.4 : 0))));
    let d = 'M' + pt(pts[0]);
    for (let i = 1; i <= n; i++) {
      const a = pts[i - 1], c = pts[i % n];
      const r = Math.hypot(c[0] - a[0], c[1] - a[1]) * (jitter ? 0.55 + rnd() * 0.25 : 0.62);
      d += `A${f(r)} ${f(r)} 0 0 1 ${pt(c)}`;
    }
    return d + 'Z';
  };
  // Spikes: alternating outer and inner points round the ellipse.
  const burst = (b, n, outer, inner, jitter) => {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (180 / n) * i + (jitter ? (rnd() - 0.5) * (120 / n) : 0);
      const k = i % 2 === 0 ? outer + (jitter ? rnd() * 0.3 : 0) : inner + (jitter ? rnd() * 0.06 : 0);
      pts.push(on(b.cx, b.cy, b.rx, b.ry, a, k));
    }
    return poly(pts);
  };
  const circle = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;

  switch (shape) {
    case 'speech-v': {
      const b = box(0.06, 0.38);
      return [ellipse(b.cx, b.cy, b.rx, b.ry), tail(b)];
    }
    case 'two-part': {
      const b = box(0.1, 0.2);
      const X = b.cx - b.rx, Y = b.cy - b.ry, W = b.rx * 2, H = b.ry * 2;
      const B = { cx: X + W * 0.66, cy: Y + H * 0.6, rx: W * 0.36, ry: H * 0.45 };
      return [ellipse(X + W * 0.34, Y + H * 0.4, W * 0.36, H * 0.45), ellipse(B.cx, B.cy, B.rx, B.ry), tail(B)];
    }
    case 'off-panel': {
      // A notch cut into the edge instead of a tail: the speaker is off-panel.
      const b = box(0.1, 0.2);
      const g1 = on(b.cx, b.cy, b.rx, b.ry, 36), g2 = on(b.cx, b.cy, b.rx, b.ry, 54);
      const notch = on(b.cx, b.cy, b.rx, b.ry, 45, 0.74);
      return [`M${pt(g2)}A${f(b.rx)} ${f(b.ry)} 0 1 1 ${pt(g1)}L${pt(notch)}Z`];
    }
    case 'yell':
      return [burst(box(0.14, 0.26), 13, 1.12, 0.86, true)];
    case 'announce':
      return [burst(box(0.14, 0.26), 24, 1.2, 0.97, false)];
    case 'weak': {
      const b = box(0.1, 0.22);
      // A thin tail with a wobble in it, like the voice trailing off.
      const b1 = on(b.cx, b.cy, b.rx, b.ry, 58, 0.85), b2 = on(b.cx, b.cy, b.rx, b.ry, 66, 0.85);
      const tip = [b.cx + b.rx * 0.5, b.cy + b.ry * 1.6];
      const c1 = [b.cx + b.rx * 0.78, b.cy + b.ry * 1.18], c2 = [b.cx + b.rx * 0.68, b.cy + b.ry * 1.22];
      return [cloud(b, 26, true), `M${pt(b1)}Q${pt(c1)} ${pt(tip)}Q${pt(c2)} ${pt(b2)}Z`];
    }
    case 'whisper': {
      const b = box(0.1, 0.2);
      return [ellipse(b.cx, b.cy, b.rx, b.ry), tail(b, 56, 70, [0.6, 1.32])];
    }
    case 'think':
    case 'negative': {
      const b = box(0.1, 0.2);
      return [ellipse(b.cx, b.cy, b.rx, b.ry)];
    }
    case 'daydream': {
      const b = box(0.1, 0.22);
      const r = Math.min(b.rx, b.ry) * 0.17 + 3;
      return [cloud(b, 38, false),
        circle(b.cx + b.rx * 0.72, b.cy + b.ry * 1.14, r),
        circle(b.cx + b.rx * 0.92, b.cy + b.ry * 1.36, r * 0.66),
        circle(b.cx + b.rx * 1.06, b.cy + b.ry * 1.52, r * 0.42)];
    }
    case 'caption': {
      const X = x, Y = y, W = w, H = h, r = 8;
      return [`M${f(X + r)} ${f(Y)}H${f(X + W - r)}A${r} ${r} 0 0 1 ${f(X + W)} ${f(Y + r)}V${f(Y + H - r)}`
        + `A${r} ${r} 0 0 1 ${f(X + W - r)} ${f(Y + H)}H${f(X + r)}A${r} ${r} 0 0 1 ${f(X)} ${f(Y + H - r)}`
        + `V${f(Y + r)}A${r} ${r} 0 0 1 ${f(X + r)} ${f(Y)}Z`];
    }
    default: {   // speech
      const b = box(0.1, 0.2);
      return [ellipse(b.cx, b.cy, b.rx, b.ry), tail(b)];
    }
  }
}

function brainLinkCtx(e, linkId) {
  e.preventDefault(); e.stopPropagation();
  brainHideAllMenus();
  brain.contextLinkId = linkId;
  const menu = document.getElementById('brain-link-ctx');
  if (!menu) return;
  if (typeof vizPositionMenu === 'function') vizPositionMenu(menu, e.clientX, e.clientY);
  else { menu.style.left = e.clientX + 'px'; menu.style.top = e.clientY + 'px'; menu.classList.remove('hidden'); }
  const link = brain.links.find(l => l.id === linkId);
  menu.querySelectorAll('.viz-color-swatch').forEach(sw => { sw.classList.toggle('active', sw.dataset.color === (link?.color || '')); });
  const type = (link && link.arrowType) || 'arrow';
  menu.querySelectorAll('#brain-link-type-menu [data-type]').forEach(o => {
    o.classList.toggle('active', o.dataset.type === type);
    o.setAttribute('aria-checked', String(o.dataset.type === type));
  });
}

/** Connector Type: opens its options inside the link menu, below the row. */
function brainToggleConnectorType(e) {
  _brainToggleCtxSub(e, 'brain-link-ctx', 'brain-link-type-menu', 'brain-link-type-toggle');
}

/** A dropdown that opens inside a context menu, below its own row. */
function _brainToggleCtxSub(e, menuId, subId, toggleId) {
  if (e) e.stopPropagation();
  const menu = document.getElementById(menuId);
  const sub = document.getElementById(subId);
  const toggle = document.getElementById(toggleId);
  if (!menu || !sub) return;
  const open = !sub.classList.toggle('hidden');
  if (toggle) toggle.setAttribute('aria-expanded', String(open));
  // The menu just grew; opened near the bottom of the screen it would run off.
  const r = menu.getBoundingClientRect();
  const over = r.bottom - (window.innerHeight - 6);
  if (over > 0) menu.style.top = Math.max(6, r.top - over) + 'px';
}

/* ── The last look you gave a link ──────────────────────────────
   Changing a link's colour or connector type remembers both, and every link
   you draw after that starts with them, so a run of red double arrows does
   not need setting up one link at a time. Per device, like the note style. */
function _brainRememberLinkStyle(link) {
  if (!link) return;
  const style = { color: link.color || null, arrowType: link.arrowType || null };
  try { localStorage.setItem('ssp.brainLinkStyle', JSON.stringify(style)); } catch (_) { /* private mode */ }
}
function _brainLastLinkStyle() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('ssp.brainLinkStyle') || '{}') || {}; } catch (_) { saved = {}; }
  const style = {};
  if (typeof saved.color === 'string' && saved.color) style.color = saved.color;
  if (typeof saved.arrowType === 'string' && saved.arrowType && saved.arrowType !== 'arrow') style.arrowType = saved.arrowType;
  return style;
}

function brainCtxSetLinkArrow(type) {
  const link = brain.contextLinkId && brain.links.find(l => l.id === brain.contextLinkId);
  if (!link || (link.arrowType || 'arrow') === type) { brainHideAllMenus(); return; }
  brainPushUndo();
  link.arrowType = type;
  _brainRememberLinkStyle(link);
  brainRenderCanvas(); brainSaveCurrentVersion();
  brainHideAllMenus();
}

function brainCtxAddComment() {
  brainHideAllMenus();
  brainAddCommentNode(brain.contextPos?.x, brain.contextPos?.y);
}

function brainCtxEditComment() {
  if (!brain.contextNodeId) return;
  const node = brain.nodes.find(n => n.id === brain.contextNodeId);
  if (node) brainOpenEditor(node);
  brainHideAllMenus();
}

function brainCtxDeleteNode() {
  const targets = brainCtxTargets();
  brainHideAllMenus();
  brainDeleteTargets(targets);   // one note, or every selected one, asked about once
}


function brainCtxDeleteLink() {
  if (brain.contextLinkId) brainDeleteLink(brain.contextLinkId);
  brainHideAllMenus();
}

function brainCtxEditLinkColor(color) {
  if (!brain.contextLinkId) { brainHideAllMenus(); return; }
  const link = brain.links.find(l => l.id === brain.contextLinkId);
  if (!link) { brainHideAllMenus(); return; }
  brainPushUndo();
  if (link) { link.color = color; _brainRememberLinkStyle(link); brainRenderCanvas(); brainSaveCurrentVersion(); }
  brainHideAllMenus();
}

function brainCtxCollapseChildren() {
  if (brainForEachTarget(() => brainCtxCollapseChildren())) { brainHideAllMenus(); return; }
  if (!brain.contextNodeId) { brainHideAllMenus(); return; }
  const node = brain.nodes.find(n => n.id === brain.contextNodeId);
  if (!node) { brainHideAllMenus(); return; }
  const descIds = vizGetAllDescendants(node.id, brain.nodes, brain.links);
  if (descIds.size === 0) { brainHideAllMenus(); return; }
  brainPushUndo();
  node._collapsedChildren = [];
  descIds.forEach(cid => {
    const child = brain.nodes.find(n => n.id === cid);
    if (child) node._collapsedChildren.push({ id: cid, dx: child.x - node.x, dy: child.y - node.y });
  });
  node.collapsed = true;
  brain._focusedParentId = null;
  brainRenderCanvas();
  brainSaveCurrentVersion();
  brainHideAllMenus();
}

function brainCtxExpandChildren() {
  if (brainForEachTarget(() => brainCtxExpandChildren())) { brainHideAllMenus(); return; }
  if (!brain.contextNodeId) { brainHideAllMenus(); return; }
  const node = brain.nodes.find(n => n.id === brain.contextNodeId);
  if (!node || !node.collapsed) { brainHideAllMenus(); return; }
  brainPushUndo();
  const descIds = vizGetAllDescendants(node.id, brain.nodes, brain.links);
  if (node._collapsedChildren) {
    node._collapsedChildren.forEach(snap => {
      const child = brain.nodes.find(n => n.id === snap.id);
      if (child) { child.x = node.x + snap.dx; child.y = node.y + snap.dy; }
    });
  }
  const restoredBoxes = [];
  descIds.forEach(cid => {
    const c = brain.nodes.find(n => n.id === cid);
    if (c) restoredBoxes.push({ x: c.x, y: c.y, w: c.w || 250, h: c.h || 80 });
  });
  if (restoredBoxes.length > 0) {
    const pad = 20;
    const envX = Math.min(...restoredBoxes.map(b => b.x)) - pad;
    const envY = Math.min(...restoredBoxes.map(b => b.y)) - pad;
    const envR = Math.max(...restoredBoxes.map(b => b.x + b.w)) + pad;
    const envB = Math.max(...restoredBoxes.map(b => b.y + b.h)) + pad;
    brain.nodes.forEach(n => {
      if (n.id === node.id || descIds.has(n.id)) return;
      const nw = n.w || 250, nh = n.h || 80;
      const nx2 = n.x + nw, ny2 = n.y + nh;
      if (n.x < envR && nx2 > envX && n.y < envB && ny2 > envY) {
        n.y = envB + 30;
      }
    });
  }
  node.collapsed = false;
  delete node._collapsedChildren;
  brain._focusedParentId = node.id;
  brainRenderCanvas();
  brainSaveCurrentVersion();
  brainHideAllMenus();
}

function brainCtxStartLink() {
  if (brain.contextNodeId) brainStartLinking(brain.contextNodeId);
  brainHideAllMenus();
}

/* (An older brainAutoLayout lived here. It was shadowed by the one further down
   — same name, later declaration — so it had not run since the arrange menu
   was added. Removed rather than left to look live.) */

/**
 * Light up the notes whose words match (brain-labels.js: a bag's things, a
 * step's label, a clock's range count too) and dim the rest. It only toggles
 * two classes: it used to redraw the whole canvas on every keystroke.
 */
function brainSearchNodes(query) {
  brain.searchQuery = (query || '').toLowerCase().trim();
  brain._highlightedIds = brainSearchMatchIds(brain.nodes, brain.searchQuery);
  brain._searchAt = -1;
  brainPaintSearch();
}

function brainPaintSearch() {
  const q = brain.searchQuery, ids = brain._highlightedIds || new Set();
  document.querySelectorAll('#viz-nodes-layer > .viz-node[data-node-id]').forEach(el => {
    const hit = !!q && ids.has(el.dataset.nodeId);
    el.classList.toggle('viz-search-match', hit);
    el.classList.toggle('viz-search-dim', !!q && !hit);
  });
  const count = document.getElementById('viz-search-count');
  if (count) {
    count.textContent = q ? (ids.size ? (brain._searchAt >= 0 ? (brain._searchAt + 1) + ' / ' : '') + ids.size : '0') : '';
    count.classList.toggle('hidden', !q);
    count.title = q ? (ids.size ? 'Enter: next match · Shift+Enter: previous' : 'Nothing on this canvas matches') : '';
  }
}

/** Enter in the search box: centre the next match (dir -1 the previous) and select it. */
function brainSearchJump(dir) {
  if (!brain.searchQuery) return;
  const list = brainSearchOrder(brain.nodes, brain._highlightedIds || new Set());
  if (!list.length) { if (typeof toast === 'function') toast('Nothing on this canvas matches.', { type: 'info' }); return; }
  const n = list.length;
  brain._searchAt = ((brain._searchAt == null || brain._searchAt < 0) ? (dir < 0 ? n - 1 : 0) : ((brain._searchAt + dir) % n + n) % n);
  const node = list[brain._searchAt];
  const container = document.getElementById('viz-canvas-container');
  const el = document.querySelector(`#viz-nodes-layer > .viz-node[data-node-id="${node.id}"]`);
  if (container) {
    const w = el ? el.offsetWidth : (node.w || 250), h = el ? el.offsetHeight : (node.h || 80);
    const zoom = Math.max(brain.zoom, 0.8);
    vizTweenView({ x: container.offsetWidth / 2 - (node.x + w / 2) * zoom, y: container.offsetHeight / 2 - (node.y + h / 2) * zoom }, zoom);
  }
  brain.selectedNodeId = node.id;
  if (brain.selectedNodeIds) brain.selectedNodeIds.clear();
  if (typeof brainPaintSelection === 'function') brainPaintSelection();
  brainPaintSearch();
}

function brainClearSearch() {
  const inp = document.getElementById('viz-search-input');
  if (inp) inp.value = '';
  brainSearchNodes('');
}

function initBrain() {
  brainLoad();
  brain.dirPath = [];   // Brain opens on the version's own canvas, never inside a directory
  // The pane's search box is shared with the other modules and comes back
  // empty; the version filter did not, so the list stayed filtered by a word
  // that was no longer written anywhere.
  brain.sidebarQuery = '';
  brain.searchQuery = '';
  brain._highlightedIds = new Set();
  brain._searchAt = -1;
  const inp = document.getElementById('viz-search-input');
  if (inp) inp.value = '';
  // Without this the option buttons showed their defaults rather than what is
  // stored, so the first press of one looked like it had done nothing.
  brainApplyOpts();
  // Back from a program a note played (brain-libref.js): where you left it, not the whole canvas framed.
  let back = null;
  if (brain.activeVersionId) {
    const v = brain.versions.find(v => v.id === brain.activeVersionId);
    if (v) {
      brain.nodes = JSON.parse(JSON.stringify(v.nodes || []));
      brain.links = JSON.parse(JSON.stringify(v.links || []));
      brain.pan = v.pan ? { ...v.pan } : { x: 0, y: 0 };
      brain.zoom = v.zoom || 1;
      back = typeof brainReturnViewTake === 'function' ? brainReturnViewTake(v.id) : null;
      if (back) { brain.pan = back.pan; brain.zoom = back.zoom; }
    } else { brain.activeVersionId = null; }
  }
  brainRenderSidebar();
  brainRenderCanvas();
  brainPaintSaved();   // build the chip now so its width is settled before use
  setTimeout(() => { if (brain.nodes.length > 0 && !back) brainCenterCanvas(); else brainUpdateMinimap(); }, 50);
}

/* ============================================================
   BRAIN — canvas options
   ------------------------------------------------------------
   Everything here is a per-user preference rather than part of a
   version, so it lives in localStorage and applies to whichever
   map you open. The grid was already drawn on the canvas but
   nothing snapped to it; the minimap could not be dismissed; and
   a map you only wanted to READ was one stray drag away from
   being rearranged.
   ============================================================ */

/* Live ResizeObservers, keyed by node id — never stored on the node itself. */
const _brainObservers = new Map();

function brainClearObservers() {
  _brainObservers.forEach(o => { try { o.disconnect(); } catch (e) { /* gone */ } });
  _brainObservers.clear();
}

const BRAIN_GRID = 24;                 // matches .viz-canvas-container's grid
const BRAIN_OPT_KEY = 'brainCanvasOpts';

function brainOpts() {
  try {
    const raw = JSON.parse(localStorage.getItem(BRAIN_OPT_KEY));
    return Object.assign({ snap: false, links: true, minimap: true }, raw || {});
  } catch (e) {
    return { snap: false, links: true, minimap: true };
  }
}

function brainSetOpt(key, value) {
  const o = brainOpts();
  o[key] = value;
  try { localStorage.setItem(BRAIN_OPT_KEY, JSON.stringify(o)); } catch (e) { /* quota */ }
  brainApplyOpts();
}

function brainToggleOpt(key) { brainSetOpt(key, !brainOpts()[key]); }

/** Round a coordinate onto the grid the canvas already draws. */
function brainSnap(v) {
  return brainOpts().snap ? Math.round(v / BRAIN_GRID) * BRAIN_GRID : v;
}

/** Is the version you are looking at read-only? */
function brainIsLocked() {
  const v = brain.versions.find(x => x.id === brain.activeVersionId);
  return !!(v && v.locked);
}

function brainToggleLock() {
  const v = brain.versions.find(x => x.id === brain.activeVersionId);
  if (!v) {
    // Pressing this with nothing open used to be completely silent.
    if (typeof toast === 'function') toast('Open a version first.', { type: 'info' });
    return;
  }
  v.locked = !v.locked;
  brainSave();
  brainRenderSidebar();
  brainApplyOpts();
  if (typeof toast === 'function') {
    toast(v.locked ? `“${v.name}” is locked — nodes can't be moved.` : `“${v.name}” unlocked.`, { type: 'info' });
  }
}

/** Push the current options onto the DOM. */
function brainApplyOpts() {
  const o = brainOpts();
  const container = document.getElementById('viz-canvas-container');
  if (container) {
    container.classList.toggle('brain-hide-links', !o.links);
    container.classList.toggle('brain-locked', brainIsLocked());
  }
  // The minimap switch is shared with the library canvases now (it lives in
  // the toolbar's More menu), so Brain no longer owns it.
  if (typeof vizApplyMinimapVisibility === 'function') vizApplyMinimapVisibility();
  [['brain-snap-btn', o.snap], ['brain-links-btn', o.links],
   ['brain-lock-btn', brainIsLocked()]
  ].forEach(([id, on]) => {
    const b = document.getElementById(id);
    if (b) b.classList.toggle('active', !!on);
  });
}

/* ── Auto-layout ───────────────────────────────────────────────
   Placing every node by hand is the main cost of using this canvas. These are
   one-shot arrangements, undoable like any other edit. */

function brainAutoLayout(kind) {
  if (!brain.activeVersionId) return;
  if (brainIsLocked()) {
    if (typeof toast === 'function') toast('This version is locked.', { type: 'warning' });
    return;
  }
  const nodes = brain.nodes;
  if (!nodes.length) return;
  brainPushUndo();

  if (kind === 'grid') {
    const cols = Math.ceil(Math.sqrt(nodes.length));
    nodes.forEach((n, i) => {
      n.x = (i % cols) * 260;
      n.y = Math.floor(i / cols) * 170;
    });
  } else if (kind === 'radial') {
    const cx = 0, cy = 0;
    const r = Math.max(240, nodes.length * 34);
    nodes.forEach((n, i) => {
      const a = (i / nodes.length) * Math.PI * 2;
      n.x = cx + Math.cos(a) * r;
      n.y = cy + Math.sin(a) * r;
    });
  } else {
    // 'tree': lay each connected component out in depth bands, so a map built
    // by linking one node to the next reads top-to-bottom.
    const children = new Map();
    const indeg = new Map();
    nodes.forEach(n => { children.set(n.id, []); indeg.set(n.id, 0); });
    brain.links.forEach(l => {
      if (!children.has(l.from) || !indeg.has(l.to)) return;
      children.get(l.from).push(l.to);
      indeg.set(l.to, indeg.get(l.to) + 1);
    });
    const roots = nodes.filter(n => indeg.get(n.id) === 0);
    const seen = new Set();
    let col = 0;
    const place = (id, depth) => {
      if (seen.has(id)) return;
      seen.add(id);
      const n = nodes.find(x => x.id === id);
      if (n) { n.x = col * 240; n.y = depth * 150; col++; }
      children.get(id).forEach(c => place(c, depth + 1));
    };
    (roots.length ? roots : [nodes[0]]).forEach(r => place(r.id, 0));
    nodes.forEach(n => { if (!seen.has(n.id)) { n.x = col * 240; n.y = 0; col++; } });
  }

  if (brainOpts().snap) nodes.forEach(n => { n.x = brainSnap(n.x); n.y = brainSnap(n.y); });
  brainRenderCanvas();
  brainSaveCurrentVersion();
  brainCenterCanvas();
  if (typeof toast === 'function') toast('Nodes arranged.', { type: 'success' });
}

/* ── "Saved" indicator ─────────────────────────────────────────
   Every drag, zoom and pan writes to storage, but nothing said so — there was
   no way to tell a saved map from an unsaved one. */

let _brainSavedAt = 0;
let _brainSavedTick = null;

function brainMarkSaved() {
  if (_brainSaveFailed) return;
  _brainSavedAt = Date.now();
  brainPaintSaved();
  if (!_brainSavedTick) _brainSavedTick = setInterval(brainPaintSaved, 5000);
}

/**
 * Only the words change. Rebuilding the chip's innerHTML on every tick threw
 * away and re-created the icon, which relaid out the whole toolbar row — see
 * brainCanvasMouseUp for what that cost. The chip also reserves its width in
 * CSS so going from empty to "Saved just now" cannot shift the buttons beside
 * it either.
 */
function brainPaintSaved() {
  const el = document.getElementById('brain-saved-chip');
  if (!el) return;
  const label = _brainSavedAt ? (() => {
    const secs = Math.round((Date.now() - _brainSavedAt) / 1000);
    return 'Saved ' + (secs < 5 ? 'just now' : secs < 60 ? secs + 's ago' : Math.round(secs / 60) + 'm ago');
  })() : '';
  if (el.dataset.label === label) return;
  el.dataset.label = label;
  if (!el.querySelector('.brain-saved-text')) {
    el.innerHTML = '<i data-lucide="check-circle-2" style="width:11px;height:11px;"></i><span class="brain-saved-text"></span>';
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: el });
  }
  el.classList.toggle('is-empty', !label);
  const span = el.querySelector('.brain-saved-text');
  if (span) span.textContent = label;
}

function brainStopSavedTicker() {
  if (_brainSavedTick) { clearInterval(_brainSavedTick); _brainSavedTick = null; }
  _brainSavedAt = 0;
  brainPaintSaved();   // the chip kept the previous version's "Saved 4m ago"
}
