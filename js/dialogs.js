/* ============================================================
   DIALOGS.JS — Modal / Dialog System + Focus Trap
   ============================================================ */

let _focusTrapCleanup = null;
let _previouslyFocused = null;

/** Trap Tab focus inside a modal container until released. */
function _trapFocus(modalEl) {
  _releaseFocusTrap();
  _previouslyFocused = document.activeElement;
  const focusable = () => modalEl.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
  const handler = (e) => {
    if (e.key !== 'Tab') return;
    const els = focusable();
    if (els.length === 0) return;
    const first = els[0], last = els[els.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  modalEl.addEventListener('keydown', handler);
  _focusTrapCleanup = () => modalEl.removeEventListener('keydown', handler);
  // Auto-focus first focusable element
  requestAnimationFrame(() => {
    const els = focusable();
    if (els.length > 0) els[els.length > 1 ? els.length - 1 : 0].focus();
  });
}

function _releaseFocusTrap() {
  if (_focusTrapCleanup) { _focusTrapCleanup(); _focusTrapCleanup = null; }
  if (_previouslyFocused && typeof _previouslyFocused.focus === 'function') {
    try { _previouslyFocused.focus(); } catch (e) {}
  }
  _previouslyFocused = null;
}

// Smooth modal close with fade-out animation
function closeModalSmooth(modalEl) {
  if (!modalEl) return;
  _releaseFocusTrap();
  /* The exit belongs to the stylesheet now (css/mx-core.css): .hidden goes on
     at once and a `display` transition keeps the dialog drawn while it leaves.
     So a dialog opened from this one's callback is never fighting a timer, and
     this close looks like every other popup's. The scripted fade below is what
     is left for a browser without that, and it is skipped when motion is off --
     it held an invisible dialog over the page for its 200 ms. */
  if (window.Motion && (Motion.prefersReducedMotion() || Motion.cssExits)) {
    modalEl._dlgSeq = (modalEl._dlgSeq || 0) + 1;
    modalEl.classList.add('hidden');
    return;
  }
  const content = modalEl.querySelector('.modal-content');
  modalEl.style.transition = 'opacity 0.2s ease';
  modalEl.style.opacity = '0';
  if (content) {
    content.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
    content.style.transform = 'scale(0.95)';
    content.style.opacity = '0';
  }
  const seq = modalEl._dlgSeq = (modalEl._dlgSeq || 0) + 1;
  setTimeout(() => {
    // Reopened since (see _dlgOpen): this close has been overtaken.
    if (modalEl._dlgSeq !== seq) return;
    modalEl.classList.add('hidden');
    modalEl.style.opacity = '';
    modalEl.style.transition = '';
    if (content) {
      content.style.transform = '';
      content.style.opacity = '';
      content.style.transition = '';
    }
  }, 200);
}

/**
 * Show a modal, cancelling any close still fading it out.
 *
 * closeModalSmooth hides the modal 200ms after it is asked to. Every dialog
 * here shares #dialog-modal, so a confirm whose callback opens the next dialog
 * (Reset All Data's "Final Confirmation", Bulk Reset's "Progress Reset") had
 * that dialog hidden by the timer the first one left behind. Bumping the
 * sequence lets the timer see it has been overtaken.
 *
 * It also clears the layout classes showChoice, the icon picker and the banner
 * cropper add. Only their own buttons removed them, so one dismissed with Esc
 * or a backdrop click left every later confirm laid out as a choice list.
 * This is now the ONLY place they come off: a close that took its class off
 * changed the dialog's layout while its exit was still on screen -- Cancel on
 * "Leave attempt?" narrowed the box and slid Cancel up beside the choices for
 * the length of the fade.
 */
function _dlgOpen(modal, variant) {
  modal._dlgSeq = (modal._dlgSeq || 0) + 1;
  modal.classList.remove('dialog-choice', 'dialog-icons', 'dialog-banner', 'dialog-stack');
  if (variant) modal.classList.add(variant);
  modal.style.opacity = '';
  modal.style.transition = '';
  const content = modal.querySelector('.modal-content');
  if (content) {
    content.style.transform = '';
    content.style.opacity = '';
    content.style.transition = '';
    content.style.animation = '';
    content.classList.remove('dlg-error');
  }
  modal.classList.remove('hidden');
}

/** @param {string} title @param {string} message @param {boolean} [isError] */
function showMessage(title, message, isError = false) {
  const modal = document.getElementById('dialog-modal');
  if (!modal) { alert(title + ': ' + message); return; }
  modal.setAttribute('role', 'alertdialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', title);
  document.getElementById('dialog-title').innerText = title;
  document.getElementById('dialog-msg').innerText = message;
  const iconEl = document.getElementById('dialog-icon');
  iconEl.innerHTML = isError
    ? '<i data-lucide="alert-circle" class="modal-icon-svg" style="color: var(--color-danger);"></i>'
    : '<i data-lucide="info" class="modal-icon-svg" style="color: var(--color-primary);"></i>';
  document.getElementById('dialog-actions').innerHTML = `
    <button onclick="closeModalSmooth(document.getElementById('dialog-modal'))" class="btn btn-secondary" style="flex:1;">OK</button>
  `;
  _dlgOpen(modal);
  _trapFocus(modal);
  if (isError) {
    const content = modal.querySelector('.modal-content');
    if (content) {
      /* A class, not an inline animation: inline would replace the dialog's
         entrance outright, and it used to add a bounce the app's dialogs have
         otherwise given up. The shake follows the entrance (mx-core.css). */
      content.classList.remove('dlg-error');
      void content.offsetWidth;
      content.classList.add('dlg-error');
    }
  }
  lucide.createIcons({ root: modal });
}

/** @param {string} title @param {string} message @param {function} onConfirm
 *  @param {{tone?:'primary'|'danger', confirmLabel?:string}} [opts] */
function showConfirm(title, message, onConfirm, opts) {
  const modal = document.getElementById('dialog-modal');
  if (!modal) { if (confirm(title + ': ' + message)) onConfirm(); return; }
  modal.setAttribute('role', 'alertdialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', title);
  document.getElementById('dialog-title').innerText = title;
  document.getElementById('dialog-msg').innerText = message;
  document.getElementById('dialog-icon').innerHTML = '<i data-lucide="help-circle" class="modal-icon-svg" style="color: var(--color-warning);"></i>';

  const btnContainer = document.getElementById('dialog-actions');
  // A red "Confirm" is right for deleting and wrong for finishing an attempt or
  // adding a pack. Callers doing something constructive pass
  // { tone: 'primary', confirmLabel: 'Finish' }; everything else is unchanged.
  const o = opts || {};
  btnContainer.innerHTML = `
    <button id="dlg-cancel" class="btn btn-secondary" style="flex:1;">Cancel</button>
    <button id="dlg-confirm" class="btn ${o.tone === 'primary' ? 'btn-primary' : 'btn-danger'}" style="flex:1;">${escapeHTML(o.confirmLabel || 'Confirm')}</button>
  `;

  document.getElementById('dlg-cancel').onclick = () => closeModalSmooth(modal);
  document.getElementById('dlg-confirm').onclick = () => {
    closeModalSmooth(modal);
    onConfirm();
  };

  _dlgOpen(modal);
  _trapFocus(modal);
  lucide.createIcons({ root: modal });
}

/**
 * Two ways forward plus Cancel, where neither way is the obvious one.
 *
 * showConfirm has a single Confirm, which forces a question with two real
 * answers to be asked as two questions or to quietly pick one. Leaving an
 * attempt is exactly that: keeping the work and throwing it away are both
 * legitimate, and the app should not choose.
 *
 * LAID OUT AS ROWS, not as buttons side by side. Two pills of five words each,
 * in a 420px box, made the reader work out the difference from the labels
 * alone -- and the labels are the shortest part of the answer. Each option
 * gets its own row with the consequence written underneath, which is the
 * sentence that actually decides it. Rows also stop the two from being one
 * mis-aim apart, which matters when one of them destroys work.
 *
 * @param {object} o
 *   { title, message,
 *     primary:   { label, detail, icon },
 *     secondary: { label, detail, icon },
 *     danger, onPrimary, onSecondary }
 *   Strings are still accepted for primary/secondary, for callers that only
 *   want labels.
 */
function showChoice(o) {
  const asOpt = (v) => (typeof v === 'string') ? { label: v, detail: '', icon: '' } : (v || {});
  const primary = asOpt(o.primary);
  const secondary = asOpt(o.secondary);

  const modal = document.getElementById('dialog-modal');
  if (!modal) {
    // No modal host: fall back to the browser's one question, and take the
    // SAFE branch on cancel rather than the destructive one.
    if (confirm(o.title + ': ' + o.message + '\n\nOK = ' + primary.label + ', Cancel = stay')) o.onPrimary();
    return;
  }
  modal.setAttribute('role', 'alertdialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', o.title);
  document.getElementById('dialog-title').innerText = o.title;
  document.getElementById('dialog-msg').innerText = o.message || '';
  document.getElementById('dialog-icon').innerHTML =
    '<i data-lucide="help-circle" class="modal-icon-svg" style="color: var(--color-warning);"></i>';

  const row = (id, opt, kind) =>
    '<button id="' + id + '" class="dlg-choice' + (kind ? ' ' + kind : '') + '" type="button">'
    + (opt.icon ? '<span class="dlg-choice-ic"><i data-lucide="' + opt.icon + '"></i></span>' : '')
    + '<span class="dlg-choice-text">'
    + '<span class="dlg-choice-label">' + escapeHTML(opt.label || '') + '</span>'
    + (opt.detail ? '<span class="dlg-choice-detail">' + escapeHTML(opt.detail) + '</span>' : '')
    + '</span>'
    + '<span class="dlg-choice-go" aria-hidden="true"><i data-lucide="arrow-right"></i></span>'
    + '</button>';

  /* The safe option first: it is the one most people want, and putting the
     destructive one under the cursor's resting place is how accidents happen. */
  const btnContainer = document.getElementById('dialog-actions');
  btnContainer.innerHTML =
    '<div class="dlg-choice-list">'
    + row('dlg-primary', primary, 'is-primary')
    + row('dlg-second', secondary, o.danger ? 'is-danger' : '')
    + '</div>'
    + '<button id="dlg-cancel" class="dlg-choice-cancel" type="button">Cancel</button>';

  // The layout class stays on through the exit (the dialog is still drawn while
  // it fades); _dlgOpen takes it off when the next dialog opens.
  const close = () => closeModalSmooth(modal);
  document.getElementById('dlg-cancel').onclick = close;
  document.getElementById('dlg-second').onclick = () => { close(); if (o.onSecondary) o.onSecondary(); };
  document.getElementById('dlg-primary').onclick = () => { close(); if (o.onPrimary) o.onPrimary(); };

  _dlgOpen(modal, 'dialog-choice');
  _trapFocus(modal);
  lucide.createIcons({ root: modal });
}

/**
 * A question with any number of answers, each a row: its label, the line
 * under it, an icon and an optional tag on the right (Added, Update...), with
 * Cancel underneath. showChoice is the two-answer one; a row of buttons
 * (_showThreeButtonDialog) cut every label but the shortest on a phone, which
 * is where the Starter packs picker read "Finals (70)" as ": Finals (70)".
 *
 * o: { title, message, icon, options: [{ value, label, detail, icon, tag, kind }],
 *      onPick(value), onCancel }. kind: 'is-primary' or 'is-danger'.
 */
function showChoiceList(o) {
  const options = (o.options || []).filter(Boolean);
  const modal = document.getElementById('dialog-modal');
  if (!modal) {
    const pick = prompt(o.title + '\n\n' + options.map((x, i) => (i + 1) + '. ' + x.label).join('\n'));
    const n = parseInt(pick, 10);
    if (n >= 1 && n <= options.length) { if (o.onPick) o.onPick(options[n - 1].value); }
    else if (o.onCancel) o.onCancel();
    return;
  }
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', o.title || '');
  document.getElementById('dialog-title').innerText = o.title || '';
  document.getElementById('dialog-msg').innerText = o.message || '';
  document.getElementById('dialog-icon').innerHTML =
    '<i data-lucide="' + escapeHTML(o.icon || 'list') + '" class="modal-icon-svg" style="color: var(--color-primary);"></i>';
  document.getElementById('dialog-actions').innerHTML =
    '<div class="dlg-choice-list" role="list">'
    + options.map((opt, i) =>
      '<button id="dlg-opt-' + i + '" class="dlg-choice' + (opt.kind ? ' ' + opt.kind : '') + '" type="button" role="listitem">'
      + (opt.icon ? '<span class="dlg-choice-ic"><i data-lucide="' + escapeHTML(opt.icon) + '"></i></span>' : '')
      + '<span class="dlg-choice-text">'
      + '<span class="dlg-choice-label">' + escapeHTML(opt.label || '') + '</span>'
      + (opt.detail ? '<span class="dlg-choice-detail">' + escapeHTML(opt.detail) + '</span>' : '')
      + '</span>'
      + (opt.tag ? '<span class="dlg-choice-tag">' + escapeHTML(opt.tag) + '</span>' : '')
      + '<span class="dlg-choice-go" aria-hidden="true"><i data-lucide="chevron-right"></i></span>'
      + '</button>').join('')
    + '</div>'
    + '<button id="dlg-cancel" class="dlg-choice-cancel" type="button">Cancel</button>';

  const close = () => closeModalSmooth(modal);
  document.getElementById('dlg-cancel').onclick = () => { close(); if (o.onCancel) o.onCancel(); };
  options.forEach((opt, i) => {
    document.getElementById('dlg-opt-' + i).onclick = () => { close(); if (o.onPick) o.onPick(opt.value); };
  });
  _dlgOpen(modal, 'dialog-choice');
  _trapFocus(modal);
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: modal });
}

function showUnsavedConfirm(onDiscard, onSave) {
  const modal = document.getElementById('dialog-modal');
  if (!modal) {
    if (confirm('You have unsaved changes. Discard?')) onDiscard();
    return;
  }
  document.getElementById('dialog-title').innerText = 'Unsaved Changes';
  document.getElementById('dialog-msg').innerText = 'You have unsaved modifications. What would you like to do?';
  document.getElementById('dialog-icon').innerHTML = '<i data-lucide="alert-triangle" class="modal-icon-svg" style="color: var(--color-warning);"></i>';

  const btnContainer = document.getElementById('dialog-actions');
  btnContainer.innerHTML = `
    <button id="dlg-cancel" class="btn btn-ghost" style="flex:1;">Cancel</button>
    <button id="dlg-discard" class="btn btn-danger" style="flex:1;">Discard</button>
    <button id="dlg-save" class="btn btn-primary" style="flex:1;">Save Changes</button>
  `;

  document.getElementById('dlg-cancel').onclick = () => closeModalSmooth(modal);
  document.getElementById('dlg-discard').onclick = () => {
    closeModalSmooth(modal);
    onDiscard();
  };
  document.getElementById('dlg-save').onclick = () => {
    closeModalSmooth(modal);
    onSave();
  };

  _dlgOpen(modal);
  lucide.createIcons({ root: modal });
}

/** Truncate program output for compact display in the result modal. */
function _rmTrunc(s, n) {
  s = String(s == null ? '' : s);
  if (s === '') return '(no output)';
  return s.length > n ? s.slice(0, n) + '…' : s;
}

function showResultModal(data) {
  const modal = document.getElementById('result-modal');
  if (!modal) return;
  const iconContainer = document.getElementById('rm-icon');
  const titleEl = document.getElementById('rm-title');
  const descEl = document.getElementById('rm-desc');
  const actionsEl = document.getElementById('rm-actions');

  if (typeof data === 'number') {
    data = { score: data, isPerfect: arguments[1], earnedBadges: arguments[2] || [] };
  }

  const { score, isPerfect, earnedBadges = [], perFileScores = [], duration = 0, linesMatched = 0, linesTotal = 0, attemptNumber = 1, prevScore = null, hintsUsed = 0 } = data;

  let badgesHTML = '';
  if (earnedBadges.length > 0) {
    badgesHTML = `
      <div class="result-badges-container">
        <div class="result-badges-title">Achievement Unlocked!</div>
        ${earnedBadges.map(b => `
          <div class="result-badge-item">
            <span class="result-badge-icon">${b.icon}</span>
            <div>
              <div class="result-badge-name">${escapeHTML(b.name)}</div>
              <div class="result-badge-desc">${escapeHTML(b.desc)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  const deltaHTML = prevScore !== null
    ? (() => {
        const diff = score - prevScore;
        if (diff > 0) return `<span style="color:var(--color-success);">+${diff}% from last</span>`;
        if (diff < 0) return `<span style="color:var(--color-danger);">${diff}% from last</span>`;
        return `<span style="color:var(--text-tertiary);">Same as last</span>`;
      })()
    : `<span style="color:var(--text-tertiary);">First attempt</span>`;

  const hintHTML = hintsUsed > 0
    ? `<div style="color:var(--color-warning); font-size:0.75rem; margin-top:0.375rem;">-${hintsUsed * 5}% hint penalty applied (${hintsUsed} hint${hintsUsed > 1 ? 's' : ''} used)</div>`
    : '';

  let fileBreakdownHTML = '';
  if (perFileScores.length > 1) {
    fileBreakdownHTML = `<div class="result-file-breakdown">${perFileScores.map(f => {
      const barColor = f.score === 100 ? 'var(--color-success)' : f.score >= 50 ? 'var(--color-warning)' : 'var(--color-danger)';
      return `<div class="result-file-row">
        <span class="result-file-name">${escapeHTML(f.name)}</span>
        <div class="result-file-bar"><div class="result-file-fill" style="width:${f.score}%; background:${barColor};"></div></div>
        <span class="result-file-pct">${f.score}%</span>
      </div>`;
    }).join('')}</div>`;
  }

  // Test-case results (when the challenge has authored tests)
  let testHTML = '';
  if (data.testResults && data.testResults.length > 0) {
    const tr = data.testResults;
    const passed = tr.filter(r => r.passed).length;
    const headColor = passed === tr.length ? 'var(--color-success)' : 'var(--color-warning)';
    testHTML = `
      <div style="margin-top:0.75rem; text-align:left; border:1px solid var(--border-color); border-radius:var(--radius-md); overflow:hidden;">
        <div style="display:flex; align-items:center; gap:0.4rem; padding:0.5rem 0.75rem; background:var(--bg-surface-hover); font-size:0.8125rem; font-weight:700; color:${headColor};">
          <i data-lucide="flask-conical" style="width:14px;height:14px;"></i> Tests passed: ${passed}/${tr.length}
        </div>
        <div style="display:flex; flex-direction:column; max-height:210px; overflow-y:auto;">
          ${tr.map(r => {
            const ok = r.passed;
            const color = ok ? 'var(--color-success)' : 'var(--color-danger)';
            const detail = (!ok && !r.hidden) ? `
              <div style="padding:0.1rem 0.75rem 0.6rem 1.9rem; font-family:var(--font-mono); font-size:0.7rem;">
                ${r.error ? `<div style="color:var(--color-danger); margin-bottom:0.3rem;">${escapeHTML(r.error)}</div>` : ''}
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
                  <div><div style="color:var(--text-tertiary); margin-bottom:0.15rem;">Expected</div><pre style="margin:0; white-space:pre-wrap; word-break:break-word; background:var(--bg-surface); padding:0.35rem 0.45rem; border-radius:4px; color:var(--color-success);">${escapeHTML(_rmTrunc(r.expected, 400))}</pre></div>
                  <div><div style="color:var(--text-tertiary); margin-bottom:0.15rem;">Got</div><pre style="margin:0; white-space:pre-wrap; word-break:break-word; background:var(--bg-surface); padding:0.35rem 0.45rem; border-radius:4px; color:var(--text-secondary);">${escapeHTML(_rmTrunc(r.actual, 400))}</pre></div>
                </div>
              </div>` : '';
            return `
              <div style="display:flex; align-items:center; gap:0.45rem; padding:0.4rem 0.75rem; border-top:1px solid var(--border-color);">
                <i data-lucide="${ok ? 'check-circle-2' : 'x-circle'}" style="width:14px;height:14px;color:${color};flex-shrink:0;"></i>
                <span style="font-size:0.8125rem; color:var(--text-primary);">${escapeHTML(r.name)}</span>
                ${r.hidden ? '<span style="font-size:0.7rem; color:var(--text-tertiary); margin-left:0.25rem;">(hidden)</span>' : ''}
                <span style="margin-left:auto; font-size:0.72rem; font-weight:700; color:${color};">${ok ? 'PASS' : 'FAIL'}</span>
              </div>
              ${detail}
            `;
          }).join('')}
        </div>
      </div>`;
  }

  const statsHTML = `
    <div class="result-stats-row">
      <div class="result-stat"><span class="result-stat-value">${typeof formatTimeDisplay === 'function' ? formatTimeDisplay(duration) : duration + 's'}</span><span class="result-stat-label">Time</span></div>
      <div class="result-stat" title="Lines matching the reference. A partly right line counts as part of one, so this is rounded."><span class="result-stat-value">${Math.round(linesMatched)}/${linesTotal}</span><span class="result-stat-label">Lines</span></div>
      <div class="result-stat"><span class="result-stat-value">#${attemptNumber}</span><span class="result-stat-label">Attempt</span></div>
      <div class="result-stat"><span class="result-stat-value">${deltaHTML}</span><span class="result-stat-label">Trend</span></div>
    </div>
    ${testHTML}
    ${fileBreakdownHTML}
    ${hintHTML}
    ${badgesHTML}
  `;

  const _testsLabel = (data.testResults && data.testResults.length)
    ? `${data.testResults.filter(r => r.passed).length}/${data.testResults.length} tests`
    : '';

  if (isPerfect) {
    iconContainer.innerHTML = '<i data-lucide="check-circle-2" class="modal-icon-svg" style="color: var(--color-success);"></i>';
    titleEl.innerText = (data.scoreBasis === 'tests') ? 'All Tests Passed! 🎉' : 'Perfect Score!';
    descEl.innerHTML = statsHTML;
    actionsEl.innerHTML = `
      <button onclick="closeResultModal(); goToSolution();" class="btn btn-secondary" style="flex:1;">
        <i data-lucide="file-diff" style="width:18px;height:18px;"></i> View Solution
      </button>
      <button onclick="closeResultModal(); spaNavigate('browse');" class="btn btn-primary" style="flex:1;">Continue</button>
    `;
  } else {
    iconContainer.innerHTML = '<i data-lucide="alert-circle" class="modal-icon-svg" style="color: var(--color-warning);"></i>';
    titleEl.innerText = (data.scoreBasis === 'tests') ? `${score}% · ${_testsLabel}` : score + '% Match';
    descEl.innerHTML = statsHTML;
    actionsEl.innerHTML = `
      <button onclick="retryPractice()" class="btn btn-secondary" style="flex:1;">
        <i data-lucide="refresh-ccw" style="width:18px;height:18px;"></i> Retry
      </button>
      <button onclick="closeResultModal(); goToSolution();" class="btn btn-primary" style="flex:1;">
        <i data-lucide="file-text" style="width:18px;height:18px;"></i> Check Solution
      </button>
    `;
  }

  _dlgOpen(modal);
  lucide.createIcons({ root: modal });
}

function closeResultModal() {
  const modal = document.getElementById('result-modal');
  if (modal) modal.classList.add('hidden');
}

// ── showInputDialog — replaces native prompt() ──
// onConfirm receives the trimmed non-empty string the user typed.
/** Replaces native prompt(). @param {string} title @param {string|null} message @param {string} placeholder @param {string} defaultValue @param {function(string): void} onConfirm called only with non-empty trimmed value */
/* ── Icon picker ─────────────────────────────────────────────
   Asking for "a Lucide icon name" in a text box put the whole burden on the
   person typing: you had to know the set had 1,663 icons in it, know what any
   of them were called, and get the spelling exactly right, with a blank result
   and no message when you did not. Nobody knows those names by heart.

   So: search the real set, see the icons, click one.

   NAMES COME FROM THE LIBRARY, not from a list kept here -- lucide.icons has
   every icon in whatever build is loaded, so this cannot go stale or offer
   something that will not render.

   Lucide exposes them in PascalCase and data-lucide wants kebab, and the
   conversion is the one thing here that can silently produce a broken icon.
   Two rules rather than one: a digit needs a break in front of it or Grid2x2
   comes out as grid2x2, and a capital run needs breaking before its last
   letter or AArrowDown comes out as aarrow-down. Every name is then checked
   against the library before it is offered. */

const ICON_PICKER_SUGGESTED = [
  'folder', 'folder-open', 'file', 'file-text', 'file-code', 'code', 'code-2',
  'terminal', 'braces', 'binary', 'bug', 'git-branch', 'database', 'server',
  'book', 'book-open', 'library', 'graduation-cap', 'notebook-pen', 'pencil',
  'star', 'heart', 'flame', 'rocket', 'zap', 'sparkles', 'crown', 'trophy',
  'target', 'flag', 'bookmark', 'pin', 'tag', 'hash', 'key', 'lock',
  'lightbulb', 'brain', 'puzzle', 'layers', 'box', 'package', 'archive',
  'list', 'list-checks', 'check', 'circle-check', 'clock', 'calendar',
  'bar-chart', 'trending-up', 'activity', 'gauge', 'timer', 'hourglass',
  'cpu', 'memory-stick', 'hard-drive', 'network', 'link', 'globe',
  'sun', 'moon', 'cloud', 'wind', 'droplet', 'leaf', 'mountain', 'compass'
];

function _iconPickerToKebab(name) {
  return String(name)
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

/** Every icon the loaded Lucide build actually has, in data-lucide form. */
function iconPickerNames() {
  if (typeof lucide === 'undefined' || !lucide.icons) return ICON_PICKER_SUGGESTED.slice();
  if (!iconPickerNames._cache) {
    iconPickerNames._cache = Object.keys(lucide.icons).map(_iconPickerToKebab).sort();
  }
  return iconPickerNames._cache;
}

/* Favourite icons: eight slots you fill yourself (the star by the current
   pick), and the last eight you confirmed. Both per device. */
const ICON_FAVS_KEY = 'ssp.iconFavourites';
const ICON_RECENT_KEY = 'ssp.iconRecent';
const ICON_SLOTS = 8;
function _iconList(key) {
  try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string' && x).slice(0, ICON_SLOTS) : []; }
  catch (e) { return []; }
}
function _iconListSave(key, list) {
  try { localStorage.setItem(key, JSON.stringify(list.slice(0, ICON_SLOTS))); } catch (e) { /* private mode */ }
}

/**
 * @param {string} current  the icon already set, pre-selected if it exists
 * @param {function} onConfirm  called with the chosen name, or '' to clear
 */
function showIconPicker(title, message, current, onConfirm) {
  const all = iconPickerNames();
  const known = new Set(all);
  let picked = (current || '').trim();

  const modal = document.getElementById('dialog-modal');
  if (!modal) {
    const v = prompt(message || title, picked);
    if (v !== null) onConfirm(v.trim());
    return;
  }
  document.getElementById('dialog-title').innerText = title;
  document.getElementById('dialog-msg').innerText = message || '';
  document.getElementById('dialog-icon').innerHTML =
    '<i data-lucide="image" class="modal-icon-svg" style="color:var(--color-primary);"></i>';

  document.getElementById('dialog-actions').innerHTML =
    '<div class="iconpick">'
    + '<div class="iconpick-shelf"><span class="iconpick-shelf-label"><i data-lucide="star"></i> Favourites</span>'
    + '<div id="iconpick-favs" class="iconpick-slots"></div></div>'
    + '<div class="iconpick-shelf" id="iconpick-recent-row"><span class="iconpick-shelf-label"><i data-lucide="history"></i> Recent</span>'
    + '<div id="iconpick-recent" class="iconpick-slots"></div></div>'
    + '<input id="iconpick-q" class="form-input iconpick-search" type="search" autocomplete="off"'
    + ' placeholder="Search ' + all.length + ' icons…" />'
    + '<div id="iconpick-grid" class="iconpick-grid" role="listbox" aria-label="Icons"></div>'
    + '<div class="iconpick-foot">'
    + '<span id="iconpick-current" class="iconpick-current"></span>'
    + '<button id="iconpick-star" class="iconpick-star" type="button" aria-pressed="false" title="Keep this icon in Favourites"><i data-lucide="star"></i></button>'
    + '<span class="iconpick-spacer"></span>'
    + '<button id="dlg-clear" class="btn btn-ghost btn-sm" type="button">No icon</button>'
    + '<button id="dlg-cancel" class="btn btn-secondary btn-sm" type="button">Cancel</button>'
    + '<button id="dlg-confirm" class="btn btn-primary btn-sm" type="button">Confirm</button>'
    + '</div></div>';

  const grid = document.getElementById('iconpick-grid');
  const q = document.getElementById('iconpick-q');
  const foot = document.getElementById('iconpick-current');

  /* Capped. 1,663 inline SVGs is several thousand DOM nodes and a visibly
     locked tab; a search that cannot show everything is not a problem, because
     nobody scrolls past a hundred icons looking for one. */
  const LIMIT = 140;

  function paint() {
    const term = q.value.trim().toLowerCase();
    let list;
    if (!term) {
      // Something to look at before typing, rather than a wall or a blank.
      list = ICON_PICKER_SUGGESTED.filter(nm => known.has(nm));
      if (picked && known.has(picked) && list.indexOf(picked) === -1) list.unshift(picked);
    } else {
      list = all.filter(nm => nm.indexOf(term) !== -1);
      // Whole-word and prefix matches first: "book" should not bury `book`
      // under `bookmark` and `book-open`.
      list.sort((a, b) => {
        const ap = a === term ? 0 : a.indexOf(term) === 0 ? 1 : 2;
        const bp = b === term ? 0 : b.indexOf(term) === 0 ? 1 : 2;
        return ap !== bp ? ap - bp : a.localeCompare(b);
      });
    }
    const shown = list.slice(0, LIMIT);
    grid.innerHTML = shown.length
      ? shown.map(nm =>
          '<button type="button" class="iconpick-cell' + (nm === picked ? ' is-on' : '') + '"'
          + ' data-icon="' + nm + '" title="' + nm + '" role="option"'
          + ' aria-selected="' + (nm === picked) + '">'
          + '<i data-lucide="' + nm + '"></i></button>').join('')
        + (list.length > shown.length
            ? '<div class="iconpick-more">' + (list.length - shown.length) + ' more — keep typing</div>'
            : '')
      : '<div class="iconpick-more">Nothing matches “' + escapeHTML(term) + '”</div>';
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: grid });
    foot.innerHTML = picked
      ? '<i data-lucide="' + picked + '"></i><code>' + escapeHTML(picked) + '</code>'
      : '<span class="iconpick-none">No icon selected</span>';
    if (picked && typeof lucide !== 'undefined') lucide.createIcons({ root: foot });
    paintShelves();
  }

  /* The shelves: eight favourite slots (empty ones wait for the star) and the
     icons you confirmed most recently. A slot picks its icon; the x on a
     favourite takes it off the shelf. */
  function paintShelves() {
    const favs = _iconList(ICON_FAVS_KEY).filter(nm => known.has(nm));
    const recent = _iconList(ICON_RECENT_KEY).filter(nm => known.has(nm));
    const slot = (nm, fav) =>
      '<div class="iconpick-slot is-filled' + (nm === picked ? ' is-on' : '') + '" role="button" tabindex="0" data-icon="' + nm + '" title="' + nm + '">'
      + '<i data-lucide="' + nm + '"></i>'
      + (fav ? '<button type="button" class="iconpick-slot-x" data-unfav="' + nm + '" title="Remove from Favourites" aria-label="Remove ' + nm + ' from Favourites">&times;</button>' : '')
      + '</div>';
    const favBox = document.getElementById('iconpick-favs');
    if (favBox) {
      let html = favs.map(nm => slot(nm, true)).join('');
      for (let i = favs.length; i < ICON_SLOTS; i++) {
        html += '<span class="iconpick-slot is-empty" title="Empty. Pick an icon and press the star to keep it here."></span>';
      }
      favBox.innerHTML = html;
    }
    const recBox = document.getElementById('iconpick-recent');
    const recRow = document.getElementById('iconpick-recent-row');
    if (recBox) recBox.innerHTML = recent.map(nm => slot(nm, false)).join('');
    if (recRow) recRow.classList.toggle('hidden', !recent.length);
    const star = document.getElementById('iconpick-star');
    if (star) {
      const on = !!picked && favs.indexOf(picked) !== -1;
      star.classList.toggle('is-on', on);
      star.setAttribute('aria-pressed', String(on));
      star.disabled = !picked;
      star.title = on ? 'In Favourites. Press to take it off.' : 'Keep this icon in Favourites';
    }
    const box = document.querySelector('.iconpick');
    if (box && typeof lucide !== 'undefined') {
      lucide.createIcons({ root: favBox || box });
      if (recBox) lucide.createIcons({ root: recBox });
    }
  }

  const iconBox = document.querySelector('.iconpick');
  iconBox.addEventListener('click', e => {
    const x = e.target.closest && e.target.closest('[data-unfav]');
    if (x) {
      e.stopPropagation();
      _iconListSave(ICON_FAVS_KEY, _iconList(ICON_FAVS_KEY).filter(nm => nm !== x.getAttribute('data-unfav')));
      paintShelves();
      return;
    }
    const sl = e.target.closest && e.target.closest('.iconpick-slot.is-filled');
    if (sl) { picked = sl.getAttribute('data-icon'); paint(); return; }
    if (e.target.closest && e.target.closest('#iconpick-star')) {
      if (!picked) return;
      const favs = _iconList(ICON_FAVS_KEY);
      const at = favs.indexOf(picked);
      if (at !== -1) favs.splice(at, 1);
      else if (favs.length < ICON_SLOTS) favs.push(picked);
      else { favs.pop(); favs.unshift(picked); }   // full: the newest takes the first slot
      _iconListSave(ICON_FAVS_KEY, favs);
      paintShelves();
    }
  });
  const remember = nm => {
    if (!nm) return;
    _iconListSave(ICON_RECENT_KEY, [nm].concat(_iconList(ICON_RECENT_KEY).filter(x => x !== nm)));
  };

  grid.addEventListener('click', e => {
    const cell = e.target.closest && e.target.closest('.iconpick-cell');
    if (!cell) return;
    picked = cell.getAttribute('data-icon');
    paint();
  });
  q.addEventListener('input', paint);

  // Laid out as a picker until it has gone; _dlgOpen resets the class.
  const close = () => closeModalSmooth(modal);
  document.getElementById('dlg-cancel').onclick = close;
  document.getElementById('dlg-clear').onclick = () => { close(); onConfirm(''); };
  document.getElementById('dlg-confirm').onclick = () => { close(); remember(picked); onConfirm(picked); };
  q.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault();
      // Enter on an exact name takes it even without a click.
      const t = q.value.trim().toLowerCase();
      if (known.has(t)) picked = t;
      if (picked) { close(); remember(picked); onConfirm(picked); }
    }
  });

  paint();
  _dlgOpen(modal, 'dialog-icons');
  _trapFocus(modal);
  lucide.createIcons({ root: modal });
  setTimeout(() => q.focus(), 50);
}

/* The box opens EMPTY and focused, ready to type. A default value -- a
   suggested name like "New Folder", or the current name when renaming -- is
   shown as the placeholder rather than typed into the box, where it had to be
   deleted before anything new could go in. Enter on an empty box takes it.
   A dialog that edits a value in place (a comma list you add to) passes
   { prefill: true } as a sixth argument to keep the text in the box. */
function showInputDialog(title, message, placeholder, defaultValue, onConfirm, opts) {
  const modal = document.getElementById('dialog-modal');
  const suggestion = String(defaultValue == null ? '' : defaultValue).trim();
  const prefill = !!(opts && opts.prefill);
  if (!modal) {
    const result = prompt(message || title, prefill ? suggestion : '');
    if (result === null) return;
    const v = result.trim() || (prefill ? '' : suggestion);
    if (v) onConfirm(v);
    return;
  }

  document.getElementById('dialog-title').innerText = title;
  document.getElementById('dialog-msg').innerText = message || '';
  document.getElementById('dialog-icon').innerHTML =
    '<i data-lucide="edit-3" class="modal-icon-svg" style="color:var(--color-primary);"></i>';

  const btnContainer = document.getElementById('dialog-actions');
  btnContainer.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:0.625rem;width:100%;">
      <input id="dlg-input" class="form-input" autocomplete="off"
        placeholder="${escapeHTML(!prefill && suggestion ? suggestion : (placeholder || ''))}"
        value="${escapeHTML(prefill ? suggestion : '')}"
        style="width:100%;" />
      <div style="display:flex;gap:0.5rem;">
        <button id="dlg-cancel" class="btn btn-secondary" style="flex:1;">Cancel</button>
        <button id="dlg-confirm" class="btn btn-primary" style="flex:1;">Confirm</button>
      </div>
    </div>
  `;

  const input = document.getElementById('dlg-input');
  const doConfirm = () => {
    const val = input.value.trim() || (prefill ? '' : suggestion);
    if (!val) { input.focus(); return; }
    closeModalSmooth(modal);
    onConfirm(val);
  };

  document.getElementById('dlg-cancel').onclick = () => closeModalSmooth(modal);
  document.getElementById('dlg-confirm').onclick = doConfirm;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') doConfirm();
    // Ctrl+S (Cmd+S) is "save this": the name is confirmed, as with Enter,
    // instead of the browser's Save Page dialog opening over it.
    else if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 's' || e.key === 'S' || e.code === 'KeyS')) {
      e.preventDefault();
      if (!e.repeat) doConfirm();
    }
  });

  _dlgOpen(modal);
  lucide.createIcons({ root: modal });
  // Focus at once, and again once the opening animation and whatever click
  // opened the dialog (a menu closing, a button keeping focus) have settled,
  // so the caret is always waiting in the box. A text being kept is selected,
  // so typing replaces it and an arrow key keeps it.
  const ready = () => {
    if (!input.isConnected || modal.classList.contains('hidden') || document.activeElement === input) return;
    input.focus({ preventScroll: true });
    if (prefill && input.value) input.select();
  };
  ready();
  setTimeout(ready, 80);
  setTimeout(ready, 260);
}

// ── showListPickerDialog — replaces numbered-list prompt() ──
// options = [{ label: string (HTML-safe), value: any }]
// onConfirm receives the chosen option's value, or null for "Root".
/** Replaces numbered-list prompt(). @param {string} title @param {string|null} message @param {Array<{label:string,value:*}>} options @param {function(*): void} onConfirm called with selected value (null = root) */
function showListPickerDialog(title, message, options, onConfirm) {
  const modal = document.getElementById('dialog-modal');
  if (!modal) {
    let opts = '0 — Root (no parent)\n';
    options.forEach((o, i) => { opts += `${i + 1} — ${o.label}\n`; });
    const choice = prompt('Choose destination:\n' + opts);
    if (choice === null) return;
    const idx = parseInt(choice);
    if (!isNaN(idx)) onConfirm(idx === 0 ? null : (options[idx - 1]?.value ?? null));
    return;
  }

  document.getElementById('dialog-title').innerText = title;
  document.getElementById('dialog-msg').innerText = message || '';
  document.getElementById('dialog-icon').innerHTML =
    '<i data-lucide="folder-tree" class="modal-icon-svg" style="color:var(--color-primary);"></i>';

  const allOpts = [{ label: 'Root (no parent)', value: null }, ...options];

  const btnContainer = document.getElementById('dialog-actions');
  btnContainer.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:0.625rem;width:100%;">
      <div style="max-height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:0.25rem;">
        ${allOpts.map((o, i) => `
          <div class="dlg-pick-item" data-idx="${i}"
            style="padding:0.5rem 0.75rem;border-radius:var(--radius-sm);cursor:pointer;
                   border:1px solid var(--border-color);font-size:0.8125rem;
                   color:var(--text-primary);display:flex;align-items:center;gap:0.5rem;"
            onmouseenter="this.style.background='var(--bg-surface-hover)'"
            onmouseleave="this.style.background=''">
            ${i === 0 ? '<i data-lucide="home" style="width:12px;height:12px;flex-shrink:0;"></i>' : '<i data-lucide="folder" style="width:12px;height:12px;flex-shrink:0;"></i>'}
            ${typeof escapeHTML === 'function' ? escapeHTML(o.label) : o.label}
          </div>
        `).join('')}
      </div>
      <button id="dlg-cancel" class="btn btn-secondary" style="width:100%;">Cancel</button>
    </div>
  `;

  document.getElementById('dlg-cancel').onclick = () => closeModalSmooth(modal);

  btnContainer.querySelectorAll('.dlg-pick-item').forEach((item) => {
    item.onclick = () => {
      const idx = parseInt(item.getAttribute('data-idx'));
      closeModalSmooth(modal);
      onConfirm(allOpts[idx] ? allOpts[idx].value : null);
    };
  });

  _dlgOpen(modal);
  lucide.createIcons({ root: modal });
}

// Global Modal Hooks: Close on Escape key and Click Outside
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay:not(.hidden)').forEach(modal => {
      closeModalSmooth(modal);
    });
  }
});

document.addEventListener('click', (e) => {
  if (e.target && e.target.classList && e.target.classList.contains('modal-overlay')) {
    closeModalSmooth(e.target);
  }
});
