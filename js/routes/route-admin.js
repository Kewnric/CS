/* Route: admin (Admin Hub, Coding Admin, Notes Admin, Snippets Admin) */

function getAdminFormHTML() {
  return `
    <div id="admin-form-container" class="admin-form-panel hidden">
      <!-- Header -->
      <div class="admin-form-header">
        <div class="af-header-left">
          ${adminFormBackButtonHTML()}
          
          <div class="af-header-badge" style="background:var(--color-primary-subtle);">
            <i data-lucide="code-2" style="width:18px;height:18px;color:var(--color-primary);" aria-hidden="true"></i>
          </div>
          <div class="af-header-text">
            <h2 id="admin-form-title">Edit Program</h2>
            <p>Coding challenge configuration</p>
          </div>
          <span class="af-save-status" id="admin-save-status" aria-live="polite"></span>
        </div>
        <button onclick="confirmCloseAdminForm(closeAdminForm, saveAdminForm)" class="btn btn-ghost af-close-btn" id="close-form-btn" aria-label="Close form" title="Close (Esc)">
          <i data-lucide="x" style="width:20px;height:20px;" aria-hidden="true"></i>
        </button>
      </div>

      <!-- Four steps rather than four screens of scrolling. The rail is the
           only way to see where you are and what is still missing. -->
      <nav class="af-step-rail" id="af-step-rail" aria-label="Program editor steps"></nav>

      <!-- Section: Identity -->
      <div class="af-section" data-step="1">
        <div class="af-section-header">
          <i data-lucide="info" class="af-section-icon" style="color:var(--color-primary);"></i>
          <span>Basic Info</span>
        </div>
        <div class="af-section-body">
          <div class="af-row-2">
            <div class="af-field af-field-wide">
              <label class="form-label" for="admin-title"><i data-lucide="type" class="af-label-icon"></i>Program Title <span class="af-req" data-req-for="admin-title">*</span></label>
              <input id="admin-title" required aria-required="true" oninput="if (adminState) { adminState.title = this.value; afRenderRail(); }" placeholder="e.g. Basic Math Operations" class="form-input af-input-bold" />
            </div>
            <div class="af-field">
              <label class="form-label"><i data-lucide="folder" class="af-label-icon"></i>Category</label>
              <div id="admin-category-cs"></div>
              <select id="admin-category" onchange="adminState.parentId = this.value || null" class="hidden" aria-hidden="true" tabindex="-1"></select>
            </div>
          </div>

          <div class="af-field">
            <label class="form-label" for="admin-cover-desc"><i data-lucide="align-left" class="af-label-icon"></i>Cover Description <span class="af-req" data-req-for="admin-cover-desc">*</span> <span class="af-label-hint">(shown in Browse)</span></label>
            <textarea id="admin-cover-desc" oninput="if (adminState) { adminState.coverDescription = this.value; afRenderRail(); }" rows="2" class="form-textarea af-grow" placeholder="Brief overview of the program..."></textarea>
          </div>

          <div class="af-field">
            <label class="form-label"><i data-lucide="image" class="af-label-icon"></i>Cover Image <span class="af-label-hint">(optional — shown in Browse &amp; the Home carousel)</span></label>
            <div id="admin-cover-field" class="nb-cover-field"></div>
          </div>

          <div class="af-row-2">
            <!-- admin-form.js renderAdminLang / adminSetLang: names the files' type
                 (main.c, main.js, index.html, main.asm) and paints the Code step's
                 Starter and Target editors in that language. -->
            <div class="af-field">
              <label class="form-label"><i data-lucide="code-xml" class="af-label-icon"></i>Language <span class="af-label-hint">(file type and colouring in Code)</span></label>
              <div id="admin-lang-cs"></div>
            </div>
            <div class="af-field">
              <label class="form-label"><i data-lucide="tag" class="af-label-icon"></i>Alias <span class="af-label-hint">(optional — short name shown on the boss bar)</span></label>
              <input id="admin-alias" class="form-input" maxlength="28" placeholder="e.g. Celsius → F"
                     oninput="if(adminState) { adminState.alias = this.value.trim() || null; window.adminIsDirty = true; setSaveStatus('admin-save-status','unsaved'); }" />
            </div>
          </div>

          <div class="af-field">
            <label class="af-check" for="admin-cheatsheet">
              <input type="checkbox" id="admin-cheatsheet"
                     onchange="if(adminState) { adminState.cheatsheet = this.checked; window.adminIsDirty = true; setSaveStatus('admin-save-status','unsaved'); }" />
              <span class="af-check-text">
                <i data-lucide="book-open" class="af-label-icon"></i>Cheat sheet
                <span class="af-label-hint">— adds a reference-sheet button to this program's attempt</span>
              </span>
            </label>
          </div>

          <div class="af-row-2" style="gap:0.75rem;">
            <div class="af-field" style="flex:1;">
              <label class="form-label"><i data-lucide="signal" class="af-label-icon"></i>Difficulty</label>
              <select id="admin-difficulty" class="form-select" onchange="if(adminState) { adminState.difficulty = this.value || null; window.adminIsDirty = true; setSaveStatus('admin-save-status','unsaved'); }">
                <option value="">Auto (from history)</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div class="af-field" style="flex:1;">
              <label class="form-label"><i data-lucide="swords" class="af-label-icon"></i>Level <span class="af-label-hint">(1–100 — boss LV. and Library grouping)</span></label>
              <input id="admin-level" type="number" min="1" max="100" step="1" class="form-input" placeholder="1–100"
                     oninput="if(adminState) { const v = parseInt(this.value, 10); adminState.level = (v > 0 ? Math.min(v, 100) : null); window.adminIsDirty = true; setSaveStatus('admin-save-status','unsaved'); }" />
            </div>
          </div>

          <div class="af-field">
            <label class="form-label"><i data-lucide="tag" class="af-label-icon"></i>Tags</label>
            <div class="af-tag-input-row">
              <input id="admin-tag-input" onkeydown="handleAdminTagKeydown(event)" placeholder="Type a tag and press Enter (commas for multi)..." class="form-input" />
              <button onclick="addAdminTag()" class="btn btn-secondary btn-sm af-add-btn"><i data-lucide="plus" style="width:13px;height:13px;"></i> Add</button>
            </div>
            <div id="admin-tag-suggestions" class="af-tag-suggestions"></div>
            <div id="admin-tags-list" class="af-tags-list"></div>
          </div>
        </div>
      </div>

      <!-- Section: Variants -->
      <div class="af-section" data-step="2 3 4">
        <div class="af-section-header" style="color:var(--color-accent);">
          <i data-lucide="layers" class="af-section-icon" style="color:var(--color-accent);"></i>
          <span>Versions / Variants</span>
          <button onclick="afDuplicateVariant()" class="btn btn-ghost btn-sm af-section-action" title="Copy this version, its code and its tests">
            <i data-lucide="copy" style="width:14px;height:14px;"></i> Duplicate
          </button>
          <button onclick="addAdminVariant()" class="btn btn-ghost btn-sm af-section-action" id="add-variant-btn" style="color:var(--color-accent);">
            <i data-lucide="plus-circle" style="width:13px;height:13px;"></i> Add Version
          </button>
        </div>
        <div class="af-section-body" style="padding-top:0.5rem;">
          <div id="admin-variant-tabs" class="variant-tabs"></div>
          <div id="admin-variant-content" style="flex:1;display:flex;flex-direction:column;gap:0.875rem;"></div>
        </div>
      </div>

      <div class="af-section" data-step="5">
        <div class="af-section-header">
          <i data-lucide="clipboard-check" class="af-section-icon" style="color:var(--color-success);"></i>
          <span>Review</span>
        </div>
        <div class="af-section-body" id="af-review-body"></div>
      </div>

      <div class="admin-form-footer">
        <div class="af-footer-hint">
          <span id="af-step-of">Step 1 of 5</span>
        </div>
        <div class="af-footer-actions">
          <!-- Arrows, not shortcuts. -->
          <button onclick="afPrevStep()" class="btn btn-secondary af-step-btn" id="af-prev-btn" title="Previous step">
            <i data-lucide="chevron-left" style="width:16px;height:16px;"></i> Back
          </button>
          <button onclick="afNextStep()" class="btn btn-secondary af-step-btn" id="af-next-btn" title="Next step">
            Next <i data-lucide="chevron-right" style="width:16px;height:16px;"></i>
          </button>
          <span class="af-footer-sep"></span>
          <button onclick="confirmCloseAdminForm(closeAdminForm, saveAdminForm)" class="btn btn-secondary">
            <i data-lucide="x" style="width:15px;height:15px;"></i> Discard
          </button>
          <button onclick="saveAdminForm()" class="btn btn-primary" id="save-all-btn">
            <i data-lucide="save" style="width:15px;height:15px;"></i> Save Program
          </button>
        </div>
      </div>
    </div>
  `;
}

function getNotebookFormHTML() {
  return `
    <div id="notebook-form-container" class="admin-form-panel">
      <div class="admin-form-header">
        <div class="af-header-left">
          ${adminFormBackButtonHTML()}
          
          <div class="af-header-badge" style="background:rgba(245,158,11,0.12);">
            <i data-lucide="book-open" style="width:18px;height:18px;color:var(--color-warning);"></i>
          </div>
          <div class="af-header-text">
            <h2 id="notebook-form-title">Edit Notebook</h2>
            <p>MCQ notebook / quiz configuration</p>
          </div>
          <span class="af-save-status" id="notebook-save-status" aria-live="polite"></span>
        </div>
        <button onclick="confirmCloseAdminForm(closeNotebookForm, saveNotebookForm)" class="btn btn-ghost af-close-btn" aria-label="Close form" title="Close (Esc)">
          <i data-lucide="x" style="width:20px;height:20px;" aria-hidden="true"></i>
        </button>
      </div>

      <div class="af-section">
        <div class="af-section-header" style="color:var(--color-warning);">
          <i data-lucide="info" class="af-section-icon" style="color:var(--color-warning);"></i>
          <span>Basic Info</span>
        </div>
        <div class="af-section-body">
          <div class="af-row-2">
            <div class="af-field af-field-wide">
              <label class="form-label" for="notebook-title">Notebook Title <span class="af-req" id="notebook-title-req">*</span></label>
              <input id="notebook-title" required aria-required="true" oninput="notebookAdminState.title = this.value; document.getElementById('notebook-title-req')?.classList.toggle('is-filled', !!this.value.trim())" class="form-input af-input-bold" placeholder="e.g. Calculus Quiz 1" />
            </div>
            <div class="af-field">
              <label class="form-label">Category</label>
              <div id="notebook-category-cs"></div>
              <select id="notebook-category" onchange="notebookAdminState.parentId = this.value || null" class="hidden" aria-hidden="true" tabindex="-1"></select>
            </div>
          </div>
          <div class="af-row-2">
            <div class="af-field">
              <label class="form-label">Icon</label>
              <div id="notebook-icon-picker-container"></div>
            </div>
            <div class="af-field af-field-wide">
              <label class="form-label">Tags</label>
              <!-- The chosen tags, and a button to a full window for picking
                   them. Typing and suggestions crammed into this column cut
                   the Add button off. -->
              <div class="nb-tags-field">
                <div id="notebook-tags-list" class="nb-tags-chips"></div>
                <button type="button" class="btn btn-secondary btn-sm nb-tags-open" onclick="nbOpenTagsWindow()">
                  <i data-lucide="tags" style="width:14px;height:14px;"></i> <span id="nb-tags-open-label">Add tags</span>
                </button>
              </div>
            </div>
          </div>
          <div class="af-row-2" style="gap:0.75rem;">
            <div class="af-field" style="flex:1;">
              <label class="form-label"><i data-lucide="signal" class="af-label-icon"></i>Difficulty</label>
              <select id="notebook-difficulty" class="form-select" aria-label="Notebook difficulty" onchange="if(notebookAdminState) { notebookAdminState.difficulty = this.value || null; window.adminIsDirty = true; setSaveStatus('notebook-save-status','unsaved'); }">
                <option value="">None</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div class="af-field" style="flex:1;">
              <label class="form-label"><i data-lucide="trending-up" class="af-label-icon"></i>Level <span class="af-label-hint">(1–100 — orders the Library grid)</span></label>
              <input id="notebook-level" type="number" min="1" max="100" step="1" class="form-input" placeholder="1–100"
                     oninput="if(notebookAdminState) { const v = parseInt(this.value, 10); notebookAdminState.level = (v > 0 ? Math.min(v, 100) : null); window.adminIsDirty = true; setSaveStatus('notebook-save-status','unsaved'); }" />
            </div>
          </div>
          <div class="af-field">
            <label class="form-label">Description</label>
            <textarea id="notebook-desc" oninput="notebookAdminState.description = this.value" rows="2" class="form-textarea af-grow" style="min-height:56px;" placeholder="Brief overview of the notebook..."></textarea>
          </div>
          <div class="af-field">
            <label class="form-label"><i data-lucide="image" class="af-label-icon"></i>Cover Image <span class="af-label-hint">(optional — shown on the Home carousel)</span></label>
            <div id="notebook-cover-field" class="nb-cover-field"></div>
          </div>
        </div>
      </div>

      <div class="af-section">
        <div class="af-section-header" style="color:var(--color-primary);">
          <i data-lucide="list" class="af-section-icon" style="color:var(--color-primary);"></i>
          <span>Sections</span>
          <button onclick="nbToggleAllSections()" class="btn btn-ghost btn-sm af-section-action" title="Collapse or expand every section">
            <i data-lucide="chevrons-down-up" style="width:13px;height:13px;"></i> Fold all
          </button>
          <button onclick="addNotebookSection()" class="btn btn-ghost btn-sm af-section-action" style="color:var(--color-primary);">
            <i data-lucide="plus-circle" style="width:13px;height:13px;"></i> Add Section
          </button>
        </div>
        <div class="af-section-body" style="padding-top:0.5rem;">
          <div id="notebook-sections-content" style="display:flex;flex-direction:column;gap:1rem;"></div>
        </div>
      </div>

      <div class="admin-form-footer">
        <div class="af-footer-hint"><kbd>Ctrl</kbd>+<kbd>S</kbd> save</div>
        <div class="af-footer-actions">
          <button onclick="nbPreviewNotebook()" class="btn btn-secondary" title="Save and try this notebook as a student would">
            <i data-lucide="play" style="width:15px;height:15px;"></i> Preview
          </button>
          <button onclick="confirmCloseAdminForm(closeNotebookForm, saveNotebookForm)" class="btn btn-secondary">
            <i data-lucide="x" style="width:15px;height:15px;"></i> Discard
          </button>
          <button onclick="saveNotebookForm()" class="btn btn-primary" id="save-notebook-btn">
            <i data-lucide="save" style="width:15px;height:15px;"></i> Save Notebook
          </button>
        </div>
      </div>
    </div>
  `;
}

function getSnippetFormHTML() {
  return `
    <div id="study-form-container" class="admin-form-panel">
      <!-- Header -->
      <div class="admin-form-header">
        <div class="af-header-left">
          ${adminFormBackButtonHTML()}
          
          <div class="af-header-badge" style="background:rgba(6,182,212,0.12);">
            <i data-lucide="code" style="width:18px;height:18px;color:var(--color-accent);" aria-hidden="true"></i>
          </div>
          <div class="af-header-text">
            <h2 id="study-form-title">Edit Snippet</h2>
            <p>Code snippet / study material</p>
          </div>
          <span class="af-save-status" id="study-save-status" aria-live="polite"></span>
        </div>
        <button onclick="confirmCloseAdminForm(closeStudyForm, saveStudyForm)" class="btn btn-ghost af-close-btn" aria-label="Close form" title="Close (Esc)">
          <i data-lucide="x" style="width:20px;height:20px;" aria-hidden="true"></i>
        </button>
      </div>

      <!-- Section: Identity -->
      <div class="af-section">
        <div class="af-section-header" style="color:var(--color-accent);">
          <i data-lucide="info" class="af-section-icon" style="color:var(--color-accent);"></i>
          <span>Basic Info</span>
        </div>
        <div class="af-section-body">
          <div class="af-row-2">
            <div class="af-field af-field-wide">
              <label class="form-label" for="study-title"><i data-lucide="type" class="af-label-icon"></i>Snippet Title</label>
              <input id="study-title" oninput="studyModeState.title = this.value" class="form-input af-input-bold" placeholder="e.g. Pointer Arithmetic" />
            </div>
            <div class="af-field">
              <label class="form-label"><i data-lucide="folder" class="af-label-icon"></i>Category</label>
              <div id="study-category-cs"></div>
              <select id="study-category" onchange="studyModeState.parentId = this.value || null" class="hidden" aria-hidden="true" tabindex="-1"></select>
            </div>
          </div>
          <div class="af-field">
            <label class="form-label" for="study-language"><i data-lucide="code" class="af-label-icon"></i>Language <span class="af-label-hint">(optional — groups and filters the Snippet Library)</span></label>
            <input id="study-language" class="form-input" list="study-language-list" maxlength="16" placeholder="e.g. C, shell, sql"
                   oninput="if(studyModeState) { studyModeState.language = this.value.trim() || null; window.studyIsDirty = true; setSaveStatus('study-save-status','unsaved'); }" />
            <!-- Kept in step with the Test Cases language picker: a snippet
                 labelled MySQL there should be labelled MySQL here too. -->
            <datalist id="study-language-list">
              <option value="C"></option><option value="C++"></option><option value="Python"></option>
              <option value="JavaScript"></option><option value="Java"></option><option value="Assembly"></option>
              <option value="SQL"></option><option value="MySQL"></option><option value="PostgreSQL"></option>
              <option value="SQLite"></option><option value="HTML"></option><option value="CSS"></option>
              <option value="Shell"></option>
            </datalist>
          </div>
          <div class="af-field">
            <label class="form-label"><i data-lucide="tag" class="af-label-icon"></i>Tags</label>
            <div class="af-tag-input-row">
              <input id="study-tag-input" onkeydown="handleStudyTagKeydown(event)" placeholder="Type a tag and press Enter (commas for multi)..." class="form-input" />
              <button onclick="addStudyTag()" class="btn btn-secondary btn-sm af-add-btn"><i data-lucide="plus" style="width:13px;height:13px;"></i> Add</button>
            </div>
            <div id="study-tag-suggestions" class="af-tag-suggestions"></div>
            <div id="study-tags-list" class="af-tags-list"></div>
          </div>
          <div class="af-row-2" style="gap:0.75rem;">
            <div class="af-field" style="flex:1;">
              <label class="form-label"><i data-lucide="signal" class="af-label-icon"></i>Difficulty</label>
              <select id="study-difficulty" class="form-select" aria-label="Snippet difficulty" onchange="if(studyModeState) { studyModeState.difficulty = this.value || null; window.adminIsDirty = true; setSaveStatus('study-save-status','unsaved'); }">
                <option value="">None</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div class="af-field" style="flex:1;">
              <label class="form-label"><i data-lucide="trending-up" class="af-label-icon"></i>Level <span class="af-label-hint">(1–100 — orders the Library grid)</span></label>
              <input id="study-level" type="number" min="1" max="100" step="1" class="form-input" placeholder="1–100"
                     oninput="if(studyModeState) { const v = parseInt(this.value, 10); studyModeState.level = (v > 0 ? Math.min(v, 100) : null); window.adminIsDirty = true; setSaveStatus('study-save-status','unsaved'); }" />
            </div>
          </div>
          <div class="af-field">
            <label class="form-label"><i data-lucide="image" class="af-label-icon"></i>Cover Image <span class="af-label-hint">(optional — shown on the Library card and Home carousel)</span></label>
            <div id="study-cover-field" class="nb-cover-field"></div>
          </div>
        </div>
      </div>

      <!-- Section: Content -->
      <div class="af-section">
        <div class="af-section-header" style="color:var(--color-primary);">
          <i data-lucide="file-text" class="af-section-icon" style="color:var(--color-primary);"></i>
          <span>Content</span>
        </div>
        <div class="af-section-body">
          <div class="af-field">
            <label class="form-label">Description <span style="font-weight:400;color:var(--text-tertiary);">(Rich Text)</span></label>
            <div id="study-desc-editor" style="border-radius:var(--radius-md);background:var(--bg-surface);min-height:150px;"></div>
          </div>
          <div class="af-field">
            <label class="form-label">Comments / Notes</label>
            <div id="study-comments-editor" style="border-radius:var(--radius-md);background:var(--bg-surface);min-height:150px;"></div>
          </div>
        </div>
      </div>

      <!-- Section: Links -->
      <div class="af-section">
        <div class="af-section-header" style="color:var(--color-warning);">
          <i data-lucide="link" class="af-section-icon" style="color:var(--color-warning);"></i>
          <span>Linked Challenges</span>
        </div>
        <div class="af-section-body">
          <div class="af-field">
            <label class="form-label">Link a related program</label>
            <div style="display:flex;gap:0.5rem;">
              <select id="study-challenge-select" class="form-select" aria-label="Related coding program" title="Related coding program" style="flex:1;"></select>
              <button onclick="addStudyRelatedChallenge()" class="btn btn-secondary btn-sm" style="white-space:nowrap;"><i data-lucide="link" style="width:13px;height:13px;"></i> Link</button>
            </div>
          </div>
          <div id="study-related-challenges-list" style="display:flex;flex-direction:column;gap:0.5rem;"></div>
        </div>
      </div>


      <!-- Section: Test Cases
           The coding library's tab strip means versions of one program. Here the
           same strip means test cases: one tab is one question the student
           answers, and one answer box on the attempt. A snippet has no single
           solution to hold in one big editor, which is why the target-code and
           starter-code boxes that shape made necessary are gone. -->
      <div class="af-section">
        <div class="af-section-header" style="color:var(--color-success);">
          <i data-lucide="list-checks" class="af-section-icon" style="color:var(--color-success);"></i>
          <span>Test Cases</span>
          <button onclick="addStudyExample()" class="btn btn-ghost btn-sm af-section-action" style="color:var(--color-success);">
            <i data-lucide="plus-circle" style="width:13px;height:13px;"></i> Add Case
          </button>
        </div>
        <div class="af-section-body" style="padding-top:0.5rem;">
          <div class="sqladm-top">
            <div>
              <label class="form-label">Language</label>
              <select id="sql-dialect" class="form-select" onchange="sqlSetDialect(this.value)">
                <option>MySQL</option>
                <option>PostgreSQL</option>
                <option>SQLite</option>
                <option>C</option>
                <option>JavaScript</option>
                <option>HTML</option>
                <option>CSS</option>
              </select>
              <p class="sqladm-hint" id="sql-lang-hint"></p>
            </div>
            <div style="flex:1;min-width:0;">
              <label class="form-label">
                Setup shown to the student in a locked <code>init</code> tab
                <span class="af-label-hint">(optional)</span>
              </label>
              <textarea id="sql-init" rows="3" class="form-textarea af-grow af-code-field"
                        placeholder="CREATE TABLE Suspects (...);"
                        oninput="sqlSetInit(this.value)"></textarea>
            </div>
          </div>
          <div class="divider"></div>
          <div id="study-examples-tabs" class="variant-tabs"></div>
          <div id="study-examples-content" style="flex:1;display:flex;flex-direction:column;gap:0.875rem;"></div>
        </div>
      </div>

      <div class="admin-form-footer">
        <div class="af-footer-hint"><kbd>Ctrl</kbd>+<kbd>S</kbd> save · <kbd>Esc</kbd> close</div>
        <div class="af-footer-actions">
          <button onclick="confirmCloseAdminForm(closeStudyForm, saveStudyForm)" class="btn btn-secondary">
            <i data-lucide="x" style="width:15px;height:15px;"></i> Discard
          </button>
          <button onclick="saveStudyForm()" class="btn btn-primary" id="save-study-btn">
            <i data-lucide="save" style="width:15px;height:15px;"></i> Save Snippet
          </button>
        </div>
      </div>
    </div>
  `;
}

/* --- Admin Hub dashboard --- */
function adminTemplate() {
  return `
    <div class="home-content">
      <div class="home-scroll lib-hub animate-fade-in">
        <section class="lib-hub-hero fade-in-up">
          <div class="lib-hub-hero-icon"><i data-lucide="settings"></i></div>
          <h1 class="lib-hub-title">Admin Panel</h1>
          <p class="lib-hub-subtitle">Manage wings, customize challenges, and configure system settings.</p>
          <div class="lib-hub-totals" id="admin-hub-totals"></div>
        </section>

        <section>
          <h2 class="lib-hub-section-title"><i data-lucide="sliders"></i> Active Wings Config</h2>
          <div class="lib-hub-grid stagger-children" id="admin-hub-active"></div>
        </section>

        <section style="margin-top:2rem;">
          <h2 class="lib-hub-section-title"><i data-lucide="boxes"></i> Other Wings</h2>
          <div class="lib-hub-grid lib-hub-grid-compact stagger-children" id="admin-hub-soon"></div>
        </section>
      </div>
    </div>
  `;
}

function adminInit() {
  const challenges = state.challenges || [];
  const notebooks = state.notebooks || [];
  const snippets = state.snippets || [];

  const codingFolders = state.nodes.filter(n => n.scope === 'challenge' && n.type === 'folder').length;
  const notebookFolders = state.nodes.filter(n => n.scope === 'notebook' && n.type === 'folder').length;
  const snippetFolders = state.nodes.filter(n => n.scope === 'snippet' && n.type === 'folder').length;

  const totals = document.getElementById('admin-hub-totals');
  if (totals) {
    totals.innerHTML = `
      ${_libStatChip('sliders', `${5 + LIBRARY_WINGS.length} wings`)}
      ${_libStatChip('file-code', countNoun(challenges.length, 'program'))}
      ${_libStatChip('book-open', countNoun(notebooks.length, 'notebook'))}
      ${_libStatChip('code', countNoun(snippets.length, 'snippet'))}
    `;
  }

  const active = document.getElementById('admin-hub-active');
  if (active) {
    // The same spatial card as the Library hub: it tilts toward the pointer
    // and its layers lift apart.
    const card = (route, cls, icon, name, desc, chips, accent) =>
      libSpatialCardHTML({ route, cls, icon, name, desc, chips, accent });

    active.innerHTML =
      card('admin-coding', 'lib-card-coding', 'code-2', 'Coding Library Admin',
        'Configure challenge programs, add variants/test cases, organize categories, and define prerequisite lock rules.',
        _libStatChip('file-code', countNoun(challenges.length, 'program')) + _libStatChip('folder', countNoun(codingFolders, 'folder'))) +
      card('admin-templates', 'lib-card-templates', 'puzzle', 'Templates Admin',
        'Write the code shapes you drill in the Training hub: mark the names that change, give it a test, import a set from an AI.',
        _libStatChip('puzzle', countNoun((state.templates || []).length, 'template')), '#a855f7') +
      card('admin-notes', 'lib-card-notes', 'book-open', 'Notes Library Admin',
        'Configure MCQ notebooks, set up questions/answers, and categorize quiz sets.',
        _libStatChip('book-open', countNoun(notebooks.length, 'notebook')) + _libStatChip('folder', countNoun(notebookFolders, 'folder'))) +
      card('admin-snippets', 'lib-card-snippets', 'code', 'Snippet Library Admin',
        'Manage reference snippets, pre-filled code, rich text comments, and link related challenges.',
        _libStatChip('code', countNoun(snippets.length, 'snippet')) + _libStatChip('folder', countNoun(snippetFolders, 'folder'))) +
      card('admin-typing', 'lib-card-typing', 'keyboard', 'Memorization Typing Admin',
        'Paste the text or code you want to memorise — prose, or C, HTML, CSS and JavaScript with their own highlighting.',
        _libStatChip('file-text', `${(state.typeItems || []).length} entr${(state.typeItems || []).length === 1 ? 'y' : 'ies'}`) +
        _libStatChip('code-2', `${(state.typeItems || []).filter(it => it.kind === 'code').length} code`), '#e2b714') +
      card('admin-language', 'lib-card-language', 'languages', 'Language Library Admin',
        'Write dictionary entries across four languages, build drill puzzles, and script scenario encounters.',
        _libStatChip('book-a', countNoun((state.langWords || []).length, 'word')) +
        _libStatChip('dumbbell', countNoun((state.langSets || []).length, 'set')) +
        _libStatChip('swords', countNoun((state.langScenarios || []).length, 'scenario'))) +
      /* The seven wings belong in this grid, not in a section of their own.
         Each is an individual library exactly as the four above are, and the
         Library hub already files them beside the others in Your collections
         — an admin that sorted them differently would be describing an app
         that no longer exists. */
      LIBRARY_WINGS.map(w => {
        const n = (typeof wingItems === 'function') ? wingItems(w.key).length : 0;
        const schema = (typeof wingSchema === 'function') ? wingSchema(w.key) : null;
        const noun = schema ? (n === 1 ? schema.noun : schema.nounPlural) : 'entries';
        const folders = state.nodes.filter(x => x.scope === 'wing:' + w.key && x.type === 'folder').length;
        // "… Admin", like the four beside them. Every card in this grid opens an
        // admin page, and the Library hub is where the plain names belong.
        return card('admin-' + w.key, 'lib-card-wing', w.icon,
          escapeHTML(w.name) + ' Admin', escapeHTML(w.tagline || ''),
          _libStatChip('file-text', `${n} ${noun}`) +
          _libStatChip('folder', `${folders} folder${folders === 1 ? '' : 's'}`),
          w.accent);
      }).join('');
  }

  /* One card, standing in for whatever comes next — the same marker the
     Library hub keeps. The wings moved up into the grid above the moment they
     had real admin sections; leaving a finished library filed under "other"
     would say something untrue about the state of the app. */
  const soon = document.getElementById('admin-hub-soon');
  if (soon) {
    soon.innerHTML = libSpatialCardHTML({
      cls: 'lib-card-placeholder', role: 'note', onclick: 'libPlaceholderNote()',
      icon: 'package-plus', arrow: 'sparkles', name: 'Placeholder Library',
      desc: 'Room for the next wing. Its admin will appear here.',
      chips: _libStatChip('clock', 'Not built yet'),
    });
  }

  const adminRoot = document.querySelector('.lib-hub');
  if (typeof lucide !== 'undefined') lucide.createIcons(adminRoot ? { root: adminRoot } : undefined);
  if (typeof libSpatialBind === 'function') libSpatialBind(adminRoot);
}

function adminDestroy() {}


/* --- Coding Admin Wing --- */
function adminCodingTemplate() {
  return `
    <div class="messenger-layout">
      <main class="messenger-pane-1">
        <div class="pane-1-header">
          <div style="display: flex; align-items: center; gap: 0.5rem; width: 100%; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex: 1; min-width: 0;">
              <button onclick="spaNavigate('admin')" class="btn-back-dark" style="margin-right: 0.5rem; padding: 0.25rem 0.5rem; font-size: 0.75rem; flex-shrink: 0;">
                <i data-lucide="chevron-left" style="width:14px;height:14px;"></i> Back
              </button>
              <h2 class="section-header-animated" style="margin: 0; display: flex; align-items: center;">
                <span class="section-header-icon-wrap browse-icon-wrap">
                  <i data-lucide="code-2"></i>
                  <span class="section-header-icon-ring"></span>
                </span>
                <span class="section-header-text">
                  <span class="section-header-title">Coding Admin</span>
                  <span class="section-header-subtitle" id="admin-coding-header-stats">Loading...</span>
                </span>
              </h2>
            </div>
            <button class="tutorial-trigger-btn" onclick="GuidedTutorial.start()" title="Show Page Tour" aria-label="Show Page Tour" style="flex-shrink: 0;">
              <i data-lucide="graduation-cap" aria-hidden="true"></i>
            </button>
          </div>
          <div class="search-container" style="width: 100%; margin-top: 0.75rem;">
            <i data-lucide="search"></i>
            <input type="text" id="admin-search-input" class="search-input" placeholder="Search programs..." oninput="(window._adminSearchDebounced || (window._adminSearchDebounced = debounce(renderAdmin, 220)))()" aria-label="Search programs">
          </div>
          <div id="admin-filter-container"></div>
        </div>
        <div class="pane-1-content">
          <div id="admin-practice-wrapper">
            <!-- General: browse the library the way the library does, by
                 opening categories rather than reading one flat list. -->
            <details class="admin-panel admin-panel-general collapsed" data-collection="general" open>
              <summary onclick="adminSectionClick(event)" title="Open a category to see what is inside it, set the order programs run in, and lock categories behind prerequisites.">
                <i data-lucide="chevron-right" class="admin-panel-chev"></i>
                <i data-lucide="compass" style="color:var(--color-accent);width:16px;height:16px;"></i>
                <span class="admin-panel-name">General</span>
                <span class="admin-panel-count" id="admin-general-count">0</span>
              </summary>
              <div class="admin-panel-slot"><div class="admin-panel-body">
                <div id="admin-general-nav" class="admin-gen-list"></div>
              </div></div>
            </details>

            <!-- Programs -->
            <!-- Programs: the full list, grouped by folder. It used to show two
                 and hide the rest behind a "Show N more…" disclosure. -->
            <details class="admin-panel admin-panel-programs" data-collection="programs" open>
              <summary onclick="adminSectionClick(event)">
                <i data-lucide="chevron-right" class="admin-panel-chev"></i>
                <i data-lucide="code" style="color:var(--color-primary);width:16px;height:16px;"></i>
                <span class="admin-panel-name">Programs</span>
                <span class="admin-panel-count" id="admin-programs-count">0</span>
                <span class="admin-panel-tools">
                  <button class="admin-tool-btn" id="admin-select-all-btn"
                          onclick="event.preventDefault(); event.stopPropagation(); adminSelectAllVisible();"
                          title="Select or deselect every program shown (Ctrl+A)" aria-label="Select all programs">
                    <i data-lucide="check-square" class="admin-tool-ic"></i>
                    <span>Select all</span>
                  </button>
                  <button class="admin-tool-btn" id="admin-groups-btn"
                          onclick="event.preventDefault(); event.stopPropagation(); adminToggleAllGroups();"
                          title="Fold every folder" aria-label="Fold every folder">
                    <i data-lucide="chevrons-down-up" class="admin-tool-ic" id="admin-groups-ic"></i>
                    <span id="admin-groups-label">Collapse all</span>
                  </button>
                </span>
              </summary>
              <div class="admin-panel-slot"><div class="admin-panel-body">
                <!-- Only present while something is selected (see _adminRenderSelectionBar). -->
                <div id="admin-selection-bar" class="admin-selection-bar hidden" role="toolbar" aria-label="Bulk actions"></div>
                <div id="admin-table-body-preview"></div>
              </div></div>
            </details>

            <!-- Practice Sets. Programs is what you come here for, so everything
                 below it is collapsed by default rather than sharing the scroll. -->
            <details class="admin-panel collapsed" data-collection="sets" open>
              <summary onclick="adminSectionClick(event)" title="Bundle several problems into one session.">
                <i data-lucide="chevron-right" class="admin-panel-chev"></i>
                <i data-lucide="layout-grid" style="color:var(--color-accent);width:16px;height:16px;"></i>
                <span class="admin-panel-name">Practice Sets</span>
                <span class="admin-panel-count" id="admin-sets-count">0</span>
              </summary>
              <div class="admin-panel-slot"><div class="admin-panel-body">
                <div id="admin-sets-list" style="display:flex; flex-direction:column; gap:0.5rem; margin-bottom:0.75rem;"></div>
                <button onclick="openSetBuilder('new')" class="btn btn-secondary" style="width:100%;">
                  <i data-lucide="plus" style="width:16px;height:16px;"></i> New Practice Set
                </button>
              </div></div>
            </details>

            <!-- Categories -->
            <details class="admin-panel collapsed" data-collection="cats" open>
              <summary onclick="adminSectionClick(event)">
                <i data-lucide="chevron-right" class="admin-panel-chev"></i>
                <i data-lucide="folder" style="color:var(--color-warning);width:16px;height:16px;"></i>
                <span class="admin-panel-name">Categories</span>
                <span class="admin-panel-count" id="admin-cats-count">0</span>
              </summary>
              <div class="admin-panel-slot"><div class="admin-panel-body">
              <ul id="admin-category-list-preview" style="display:flex; flex-direction:column; gap:0.5rem; margin-bottom:0.5rem; list-style:none; padding:0;"></ul>
              
              <div class="tree-node" id="admin-categories-dropdown-wrapper" style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md);">
                <div class="tree-node-row" onclick="toggleAdminSection('admin-categories-content', event)" style="cursor: pointer; padding: 0.75rem 1rem; border-radius: var(--radius-md);">
                  <i data-lucide="chevron-right" class="tree-node-chevron"></i>
                  <span class="tree-node-label" style="font-weight:600; font-size:0.95rem; color: var(--text-secondary);">Show <span id="admin-categories-rest-count">0</span> more categories...</span>
                </div>
                <div class="tree-children collapsed" id="admin-categories-content">
                  <div class="tree-children-inner" style="padding: 0 1rem 1rem 1rem;">
                    <ul id="admin-category-list-rest" style="display:flex; flex-direction:column; gap:0.5rem; margin-bottom:1rem; list-style:none; padding:0;"></ul>
                    <div style="display:flex; gap:0.5rem;">
                      <input id="new-category-input" placeholder="New Category" onkeydown="if(event.key==='Enter') addCategory()" class="form-input" style="flex:1;" />
                      <button onclick="addCategory()" class="btn btn-secondary btn-icon" id="add-category-btn" title="Add Category"><i data-lucide="plus" style="width:18px;height:18px;"></i></button>
                    </div>
                  </div>
                </div>
              </div>
              
              <div id="admin-categories-fallback-add" style="display:none; gap:0.5rem; margin-top: 0.5rem;">
                <input id="new-category-input-fallback" placeholder="New Category" onkeydown="if(event.key==='Enter') { document.getElementById('new-category-input').value = this.value; addCategory(); this.value=''; }" class="form-input" style="flex:1;" />
                <button onclick="document.getElementById('new-category-input').value = document.getElementById('new-category-input-fallback').value; addCategory(); document.getElementById('new-category-input-fallback').value='';" class="btn btn-secondary btn-icon" title="Add Category"><i data-lucide="plus" style="width:18px;height:18px;"></i></button>
              </div>
              </div></div>
            </details>

            <!-- Skill Tree Locks -->
            <details class="admin-panel collapsed" data-collection="locks" open>
              <summary onclick="adminSectionClick(event)">
                <i data-lucide="chevron-right" class="admin-panel-chev"></i>
                <i data-lucide="lock" style="color:var(--text-tertiary);width:16px;height:16px;"></i>
                <span class="admin-panel-name">Skill Tree Locks</span>
                <span class="admin-panel-count" id="admin-locks-count">0</span>
              </summary>
              <div class="admin-panel-slot"><div class="admin-panel-body">
                <div style="display:flex; flex-direction:column; gap:0.75rem; margin-bottom: 0.5rem;" id="admin-lock-rules-preview"></div>

                <div class="tree-node" id="admin-locks-dropdown-wrapper" style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-md);">
                  <div class="tree-node-row" onclick="toggleAdminSection('admin-locks-content', event)" style="cursor: pointer; padding: 0.75rem 1rem; border-radius: var(--radius-md);">
                    <i data-lucide="chevron-right" class="tree-node-chevron"></i>
                    <span class="tree-node-label" style="font-weight:600; font-size:0.95rem; color: var(--text-secondary);">Show <span id="admin-locks-rest-count">0</span> more locks...</span>
                  </div>
                  <div class="tree-children collapsed" id="admin-locks-content">
                    <div class="tree-children-inner" style="padding: 0 1rem 1rem 1rem;">
                      <div style="display:flex; flex-direction:column; gap:0.75rem;" id="admin-lock-rules-rest"></div>
                    </div>
                  </div>
                </div>
              </div></div>
            </details>
          </div>
        </div>
      </main>
      <div class="resizer-divider" onmousedown="initResizerDrag(event, this)"></div>
      <section class="messenger-pane-2">
        <div id="admin-card-browser" class="admin-card-browser hidden"></div>
        <div id="admin-empty-state" class="admin-empty-state">
          <div class="admin-empty-content">
            <div class="admin-empty-icon">
              <i data-lucide="edit-3" aria-hidden="true"></i>
            </div>
            <h2 class="admin-empty-title">Select a program to edit</h2>
            <p class="admin-empty-subtitle" id="admin-empty-sub">Choose a program from the left panel, or create a new one.</p>
          </div>
          <button onclick="openNewAdminItem()" class="btn btn-primary bottom-center-action" id="new-program-btn">
            <i data-lucide="plus" style="width:18px;height:18px;"></i> <span id="new-btn-text">Create New Program</span>
          </button>
        </div>
        ${getAdminFormHTML()}
      </section>
    </div>
  `;
}

function adminCodingInit() {
  window.currentAdminMode = 'practice';
  renderAdmin();

  // Populate dynamic header stats
  const totalPrograms = state.challenges ? state.challenges.length : 0;
  const folders = state.nodes.filter(n => n.scope === 'challenge' && n.type === 'folder').length;
  const sub = document.getElementById('admin-coding-header-stats');
  if (sub) {
    // Three coloured counts rather than a sentence; the words are in the tooltips.
    const sets = (state.codingSets || []).length;
    const stat = (icon, color, n, word) =>
      `<span class="ap-stat" style="--c:${color};" title="${n} ${word}${n === 1 ? '' : 's'}"><i data-lucide="${icon}"></i>${n}</span>`;
    sub.innerHTML = stat('file-code', 'var(--color-primary)', totalPrograms, 'program') +
      stat('folder', 'var(--color-warning)', folders, 'folder') +
      stat('layout-grid', '#ec4899', sets, 'practice set');
    if (typeof lucide !== 'undefined') lucide.createIcons({ root: sub });
  }

  if (typeof renderAdminSets === 'function') renderAdminSets();
  if (typeof bindAdminFormListeners === 'function') bindAdminFormListeners();
  if (typeof bindAdminKeyboardShortcuts === 'function') bindAdminKeyboardShortcuts();
  GuidedTutorial.init('admin-coding');
  adminOpenPrefill('program');
}

/* A form to open pre-filled, handed over from another screen (Freeground's
   Save as program / snippet). Taken once; unsaved, so leaving asks. */
function adminOpenPrefill(kind) {
  const pre = getSessionParam('adminPrefill');
  if (!pre || pre.kind !== kind) return;
  clearSessionParam('adminPrefill');
  if (kind === 'program' && typeof openAdminForm === 'function') openAdminForm('new', pre);
  else if (kind === 'snippet' && typeof openStudyForm === 'function') openStudyForm('new', pre);
  else return;
  window.adminIsDirty = true;
  if (typeof setSaveStatus === 'function') setSaveStatus(kind === 'program' ? 'admin-save-status' : 'study-save-status', 'unsaved');
}

function adminCodingDestroy() {
  window.adminIsDirty = false;
  if (typeof unbindAdminKeyboardShortcuts === 'function') unbindAdminKeyboardShortcuts();
  if (typeof GuidedTutorial !== 'undefined' && GuidedTutorial.end) GuidedTutorial.end();
  if (typeof _aliFolderPickerCleanup === 'function') _aliFolderPickerCleanup();
  if (typeof adminState !== 'undefined') adminState = null;
  window.saveCurrentAdminForm = null;
}


/* --- Notes Admin Wing --- */
function adminNotesTemplate() {
  return `
    <div class="messenger-layout">
      <main class="messenger-pane-1">
        <div class="pane-1-header">
          <div style="display: flex; align-items: center; gap: 0.5rem; width: 100%; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex: 1; min-width: 0;">
              <button onclick="spaNavigate('admin')" class="btn-back-dark" style="margin-right: 0.5rem; padding: 0.25rem 0.5rem; font-size: 0.75rem; flex-shrink: 0;">
                <i data-lucide="chevron-left" style="width:14px;height:14px;"></i> Back
              </button>
              <h2 class="section-header-animated" style="margin: 0; display: flex; align-items: center;">
                <span class="section-header-icon-wrap study-icon-wrap">
                  <i data-lucide="book-open"></i>
                  <span class="section-header-icon-ring"></span>
                </span>
                <span class="section-header-text">
                  <span class="section-header-title">Notes Admin</span>
                  <span class="section-header-subtitle" id="admin-notes-header-stats">Loading...</span>
                </span>
              </h2>
            </div>
            <button class="tutorial-trigger-btn" onclick="GuidedTutorial.start()" title="Show Page Tour" aria-label="Show Page Tour" style="flex-shrink: 0;">
              <i data-lucide="graduation-cap" aria-hidden="true"></i>
            </button>
          </div>
          <div class="search-container" style="width: 100%; margin-top: 0.75rem;">
            <i data-lucide="search"></i>
            <input type="text" id="admin-search-input" class="search-input" placeholder="Search notebooks..." oninput="(window._adminSearchDebounced || (window._adminSearchDebounced = debounce(renderAdmin, 220)))()" aria-label="Search notebooks">
          </div>
          <div id="admin-filter-container"></div>
        </div>
        <div class="pane-1-content">
          <div id="admin-study-wrapper">
            <!-- General: browse the library the way the library does, by
                 opening categories rather than reading one flat list. -->
            <details class="admin-panel admin-panel-general collapsed" data-collection="general" open>
              <summary onclick="adminSectionClick(event)">
                <i data-lucide="chevron-right" class="admin-panel-chev"></i>
                <i data-lucide="compass" style="color:var(--color-accent);width:16px;height:16px;"></i>
                <span class="admin-panel-name">General</span>
                <span class="admin-panel-count" id="admin-general-count">0</span>
              </summary>
              <div class="admin-panel-slot"><div class="admin-panel-body">
                <p style="font-size:0.75rem; color:var(--text-tertiary); margin-bottom:0.6rem;">Open a category to see what is inside it, and set the order notebooks run in.</p>
                <div id="admin-general-nav" class="admin-gen-list"></div>
              </div></div>
            </details>

            <details class="admin-panel" data-collection="notebooks" open>
              <summary onclick="adminSectionClick(event)">
                <i data-lucide="chevron-right" class="admin-panel-chev"></i>
                <i data-lucide="book-open" style="color:var(--color-primary);width:16px;height:16px;"></i>
                <span class="admin-panel-name">Notebooks</span>
                <span class="admin-panel-count" id="admin-notebooks-count">0</span>
                <span class="admin-panel-tools">
                  <button class="admin-tool-btn" id="nb-select-all-btn"
                          onclick="event.preventDefault(); event.stopPropagation(); nbSelectAllVisible();"
                          title="Select or deselect every notebook shown (Ctrl+A)" aria-label="Select all notebooks">
                    <i data-lucide="check-square" class="admin-tool-ic"></i>
                    <span>Select all</span>
                  </button>
                </span>
              </summary>
              <div class="admin-panel-slot"><div class="admin-panel-body">
                <!-- Only present while something is selected (see _nbRenderSelectionBar). -->
                <div id="nb-selection-bar" class="admin-selection-bar hidden" role="toolbar" aria-label="Bulk actions"></div>
                <div style="display:flex; flex-direction:column; gap:0.25rem;" id="notebook-table-body"></div>
              </div></div>
            </details>

            <details class="admin-panel collapsed" data-collection="cats" id="notebook-category-container" open>
              <summary onclick="adminSectionClick(event)">
                <i data-lucide="chevron-right" class="admin-panel-chev"></i>
                <i data-lucide="folder" style="color:var(--color-warning);width:16px;height:16px;"></i>
                <span class="admin-panel-name">Categories</span>
                <span class="admin-panel-count" id="admin-nb-cats-count">0</span>
              </summary>
              <div class="admin-panel-slot"><div class="admin-panel-body">
                <ul id="notebook-category-list" style="display:flex; flex-direction:column; gap:0.5rem; margin-bottom:1rem; list-style:none; padding: 0;"></ul>
                <div style="display:flex; gap:0.5rem;">
                  <input id="new-notebook-category-input" placeholder="New Category" onkeydown="if(event.key==='Enter') addNotebookCategory()" class="form-input" style="flex:1;" />
                  <button onclick="addNotebookCategory()" class="btn btn-secondary btn-icon" title="Add Category"><i data-lucide="plus" style="width:18px;height:18px;"></i></button>
                </div>
              </div></div>
            </details>
          </div>
        </div>
      </main>
      <div class="resizer-divider" onmousedown="initResizerDrag(event, this)"></div>
      <section class="messenger-pane-2">
        <div id="admin-card-browser" class="admin-card-browser hidden"></div>
        <div id="admin-empty-state" class="admin-empty-state">
          <div class="admin-empty-content">
            <div class="admin-empty-icon">
              <i data-lucide="edit-3" aria-hidden="true"></i>
            </div>
            <h2 class="admin-empty-title">Select a notebook to edit</h2>
            <p class="admin-empty-subtitle" id="admin-empty-sub">Choose a notebook from the left panel, or create a new one.</p>
          </div>
          <button onclick="openNewAdminItem()" class="btn btn-primary bottom-center-action" id="new-program-btn">
            <i data-lucide="plus" style="width:18px;height:18px;"></i> <span id="new-btn-text">Create New Notebook</span>
          </button>
        </div>
        ${getNotebookFormHTML()}
      </section>
    </div>
  `;
}

function adminNotesInit() {
  window.currentAdminMode = 'study';
  // NOT window.currentAdminStudyTab: admin-core declares it with `let`, which
  // makes a lexical binding rather than a window property, so assigning through
  // window created a second variable that renderAdmin() never reads. The
  // snippets page dispatched to renderNotebookAdmin() and drew nothing.
  currentAdminStudyTab = 'notes';
  renderAdmin();

  // Populate dynamic header stats
  const notebooks = state.notebooks || [];
  const folders = state.nodes.filter(n => n.scope === 'notebook' && n.type === 'folder').length;
  const sub = document.getElementById('admin-notes-header-stats');
  if (sub) {
    sub.textContent = `${notebooks.length} notebook${notebooks.length !== 1 ? 's' : ''} across ${folders} folder${folders !== 1 ? 's' : ''}`;
  }

  if (typeof bindAdminFormListeners === 'function') bindAdminFormListeners();
  if (typeof bindAdminKeyboardShortcuts === 'function') bindAdminKeyboardShortcuts();
  GuidedTutorial.init('admin-notes');

  // Arrived from a notebook card's Edit button: open that notebook.
  const editId = typeof getSessionParam === 'function' ? getSessionParam('adminOpenNotebook') : null;
  if (editId) {
    clearSessionParam('adminOpenNotebook');
    if ((state.notebooks || []).some(n => n.id === editId) && typeof openNotebookForm === 'function') openNotebookForm(editId);
  }
}

function adminNotesDestroy() {
  window.adminIsDirty = false;
  if (typeof unbindAdminKeyboardShortcuts === 'function') unbindAdminKeyboardShortcuts();
  if (typeof GuidedTutorial !== 'undefined' && GuidedTutorial.end) GuidedTutorial.end();
  if (typeof _aliFolderPickerCleanup === 'function') _aliFolderPickerCleanup();
  if (typeof notebookAdminState !== 'undefined') notebookAdminState = null;
  window.saveCurrentAdminForm = null;
}


/* --- Snippets Admin Wing --- */
function adminSnippetsTemplate() {
  return `
    <div class="messenger-layout">
      <main class="messenger-pane-1">
        <div class="pane-1-header">
          <div style="display: flex; align-items: center; gap: 0.5rem; width: 100%; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 0.5rem; flex: 1; min-width: 0;">
              <button onclick="spaNavigate('admin')" class="btn-back-dark" style="margin-right: 0.5rem; padding: 0.25rem 0.5rem; font-size: 0.75rem; flex-shrink: 0;">
                <i data-lucide="chevron-left" style="width:14px;height:14px;"></i> Back
              </button>
              <h2 class="section-header-animated" style="margin: 0; display: flex; align-items: center;">
                <span class="section-header-icon-wrap snippets-icon-wrap">
                  <i data-lucide="code"></i>
                  <span class="section-header-icon-ring"></span>
                </span>
                <span class="section-header-text">
                  <span class="section-header-title">Snippets Admin</span>
                  <span class="section-header-subtitle" id="admin-snippets-header-stats">Loading...</span>
                </span>
              </h2>
            </div>
            <button class="tutorial-trigger-btn" onclick="GuidedTutorial.start()" title="Show Page Tour" aria-label="Show Page Tour" style="flex-shrink: 0;">
              <i data-lucide="graduation-cap" aria-hidden="true"></i>
            </button>
          </div>
          <div class="search-container" style="width: 100%; margin-top: 0.75rem;">
            <i data-lucide="search"></i>
            <input type="text" id="admin-search-input" class="search-input" placeholder="Search snippets..." oninput="(window._adminSearchDebounced || (window._adminSearchDebounced = debounce(renderAdmin, 220)))()" aria-label="Search snippets">
          </div>
          <div id="admin-filter-container"></div>
        </div>
        <div class="pane-1-content">
          <div id="admin-study-wrapper">
            <!-- General: browse the library the way the library does, by
                 opening categories rather than reading one flat list. -->
            <details class="admin-panel admin-panel-general collapsed" data-collection="general" open>
              <summary onclick="adminSectionClick(event)">
                <i data-lucide="chevron-right" class="admin-panel-chev"></i>
                <i data-lucide="compass" style="color:var(--color-accent);width:16px;height:16px;"></i>
                <span class="admin-panel-name">General</span>
                <span class="admin-panel-count" id="admin-general-count">0</span>
              </summary>
              <div class="admin-panel-slot"><div class="admin-panel-body">
                <p style="font-size:0.75rem; color:var(--text-tertiary); margin-bottom:0.6rem;">Open a category to see what is inside it, and set the order snippets appear in.</p>
                <div id="admin-general-nav" class="admin-gen-list"></div>
              </div></div>
            </details>

            <details class="admin-panel" data-collection="snippets" open>
              <summary onclick="adminSectionClick(event)">
                <i data-lucide="chevron-right" class="admin-panel-chev"></i>
                <i data-lucide="code" style="color:var(--color-accent);width:16px;height:16px;"></i>
                <span class="admin-panel-name">Snippets</span>
                <span class="admin-panel-count" id="admin-snippets-count">0</span>
              </summary>
              <div class="admin-panel-slot"><div class="admin-panel-body">
                <div style="display:flex; flex-direction:column; gap:0.25rem;" id="study-table-body"></div>
              </div></div>
            </details>

            <details class="admin-panel collapsed" data-collection="cats" id="study-category-container" open>
              <summary onclick="adminSectionClick(event)">
                <i data-lucide="chevron-right" class="admin-panel-chev"></i>
                <i data-lucide="folder" style="color:var(--color-warning);width:16px;height:16px;"></i>
                <span class="admin-panel-name">Categories</span>
                <span class="admin-panel-count" id="admin-snip-cats-count">0</span>
              </summary>
              <div class="admin-panel-slot"><div class="admin-panel-body">
                <ul id="study-category-list" style="display:flex; flex-direction:column; gap:0.5rem; margin-bottom:1rem; list-style:none; padding: 0;"></ul>
                <div style="display:flex; gap:0.5rem;">
                  <input id="new-study-category-input" placeholder="New Category" onkeydown="if(event.key==='Enter') addStudyCategory()" class="form-input" style="flex:1;" />
                  <button onclick="addStudyCategory()" class="btn btn-secondary btn-icon" title="Add Category"><i data-lucide="plus" style="width:18px;height:18px;"></i></button>
                </div>
              </div></div>
            </details>
          </div>
        </div>
      </main>
      <div class="resizer-divider" onmousedown="initResizerDrag(event, this)"></div>
      <section class="messenger-pane-2">
        <div id="admin-card-browser" class="admin-card-browser hidden"></div>
        <div id="admin-empty-state" class="admin-empty-state">
          <div class="admin-empty-content">
            <div class="admin-empty-icon">
              <i data-lucide="edit-3" aria-hidden="true"></i>
            </div>
            <h2 class="admin-empty-title">Select a snippet to edit</h2>
            <p class="admin-empty-subtitle" id="admin-empty-sub">Choose a snippet from the left panel, or create a new one.</p>
          </div>
          <button onclick="openNewAdminItem()" class="btn btn-primary bottom-center-action" id="new-program-btn">
            <i data-lucide="plus" style="width:18px;height:18px;"></i> <span id="new-btn-text">Create New Snippet</span>
          </button>
        </div>
        ${getSnippetFormHTML()}
      </section>
    </div>
  `;
}

function adminSnippetsInit() {
  window.currentAdminMode = 'study';
  currentAdminStudyTab = 'snippets';   // see adminNotesInit: must be the binding, not window
  renderAdmin();

  // Populate dynamic header stats
  const snippets = state.snippets || [];
  const folders = state.nodes.filter(n => n.scope === 'snippet' && n.type === 'folder').length;
  const sub = document.getElementById('admin-snippets-header-stats');
  if (sub) {
    sub.textContent = `${snippets.length} snippet${snippets.length !== 1 ? 's' : ''} across ${folders} folder${folders !== 1 ? 's' : ''}`;
  }

  if (typeof bindAdminFormListeners === 'function') bindAdminFormListeners();
  if (typeof bindAdminKeyboardShortcuts === 'function') bindAdminKeyboardShortcuts();
  GuidedTutorial.init('admin-snippets');
  adminOpenPrefill('snippet');
}

function adminSnippetsDestroy() {
  window.adminIsDirty = false;
  if (typeof unbindAdminKeyboardShortcuts === 'function') unbindAdminKeyboardShortcuts();
  if (typeof GuidedTutorial !== 'undefined' && GuidedTutorial.end) GuidedTutorial.end();
  if (typeof _aliFolderPickerCleanup === 'function') _aliFolderPickerCleanup();
  if (typeof studyModeState !== 'undefined') studyModeState = null;
  window.saveCurrentAdminForm = null;
}
