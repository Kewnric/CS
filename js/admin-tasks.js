/* ============================================================
   ADMIN-TASKS.JS — step 4 of the program editor: Guided Tasks
   ------------------------------------------------------------
   Authoring for variant.tasks / variant.taskSettings (the attempt side is
   js/guided-tasks.js, the matching js/guided-tasks-engine.js). For the open
   version: the task list (add, duplicate, delete, reorder), each task's
   title, instruction, Why, file, function and order; its checks (must have,
   must not have, common mistake) with alternatives and the mistake's message;
   a picker that turns clicked lines of the target code into one check; an
   optional run check; the tutor's pass line and hints 1-3 (blank = automatic);
   the version's task settings. Test tasks runs every task on the target (each
   must pass, in order) and on the starter (task 1 must not), and the same
   problems feed the step rail.

   Typing in a box writes through without redrawing (a redraw would take the
   caret); anything that changes the shape of the list redraws this block only.
   Tests: node tools/test-admin-tasks.js
   ============================================================ */

const AF_TASK_KINDS = [
  { kind: 'has', label: 'Must have' },
  { kind: 'not', label: 'Must not have' },
  { kind: 'mistake', label: 'Common mistake' }
];
const AF_TASK_SETTINGS = { intro: '', runChecks: true, recheck: true, showAnswerAfter: 3 };

let _afTaskPicking = null;      // { ti, lines: [file line, ...] } while the line picker is open
let _afTaskTested = null;       // the last Test tasks result, drawn until the next change

function _afTaskVar() {
  const st = typeof adminState !== 'undefined' ? adminState : null;
  if (!st || !st.variants) return null;
  return st.variants[st.activeVariantIndex || 0] || st.variants[0] || null;
}

const _afTaskEsc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(String(s == null ? '' : s)) : String(s == null ? '' : s));
const _afTaskFileName = (f) => {
  const n = String(f.name || ''), e = String(f.ext || '');
  return e && !n.endsWith(e) ? n + e : n;
};

/* The version's files as the engine reads them: the target ('code') or the starter. */
function _afTaskFiles(v, which) {
  const files = (v && v.files && v.files.length) ? v.files
    : [{ name: 'main', ext: '.c', code: (v && v.code) || '', starterCode: (v && v.starterCode) || '' }];
  return files.map(f => ({ name: _afTaskFileName(f), code: String(f[which] || '') }));
}

function _afTaskDefaultFile(v) {
  const files = (v && v.files) || [];
  const f = files.find(x => !x.locked) || files[0];
  return f ? _afTaskFileName(f) : 'main.c';
}

/** The functions defined in a file's target code, in order: `name ( ... ) {` at the top level. */
function afTaskFunctions(v, fileName) {
  const file = _afTaskFiles(v, 'code').find(f => f.name === fileName) || _afTaskFiles(v, 'code')[0];
  if (!file || typeof gtTokenize !== 'function') return [];
  const toks = gtTokenize(file.code);
  const out = [];
  let depth = 0;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.v === '{') { depth++; continue; }
    if (t.v === '}') { depth = Math.max(0, depth - 1); continue; }
    if (depth || t.k !== 'id' || !toks[i + 1] || toks[i + 1].v !== '(') continue;
    let d = 0, j = i + 1;
    for (; j < toks.length; j++) {
      if (toks[j].v === '(') d++;
      else if (toks[j].v === ')') { d--; if (d === 0) break; }
    }
    if (toks[j + 1] && toks[j + 1].v === '{' && out.indexOf(t.v) === -1) out.push(t.v);
    i = j;
  }
  return out;
}

/* ── Test tasks ───────────────────────────────────────────── */

/** Every task on the target (each must pass, in order) and on the starter (task 1 must not). */
function afTaskTestAll(v) {
  const tasks = (v && v.tasks) || [];
  const problems = [];
  if (!tasks.length || typeof gtCheckAll !== 'function') return { target: [], starter: [], problems };
  tasks.forEach((t, i) => {
    if (!(t.checks || []).some(c => String(c.text || '').trim())) problems.push('Task ' + (i + 1) + ' has no checks');
  });
  const target = gtCheckAll(tasks, _afTaskFiles(v, 'code'));
  const bad = target.findIndex(r => !r.pass);
  if (bad !== -1) problems.push('Task ' + (bad + 1) + ' fails on the target: ' + target[bad].reason);
  const starter = gtCheckAll(tasks, _afTaskFiles(v, 'starterCode'));
  if (starter[0] && starter[0].pass) problems.push('Task 1 already passes on the starter');
  return { target, starter, problems };
}

/** What the step rail lists as still wrong with this version's tasks. */
function afTaskIssues(v) {
  return afTaskTestAll(v).problems;
}

function afTaskTestRun() {
  const v = _afTaskVar();
  if (!v) return;
  _afTaskTested = afTaskTestAll(v);
  _afTasksRender();
}

function _afTaskTestHtml(v) {
  const res = _afTaskTested;
  if (!res) return '';
  const cell = (r, wantPass) => {
    if (!r) return '<td class="af-tt-skip">not reached</td>';
    const good = r.pass === wantPass;
    return '<td class="' + (good ? 'af-tt-good' : 'af-tt-bad') + '">' + (r.pass ? 'passes' : 'fails · ' + _afTaskEsc(r.reason)) + '</td>';
  };
  const rows = (v.tasks || []).map((t, i) => '<tr><td>' + (i + 1) + ' · ' + _afTaskEsc(t.title || 'Untitled') + '</td>'
    + cell(res.target[i], true) + (i === 0 ? cell(res.starter[0], false) : '<td class="af-tt-skip">—</td>') + '</tr>').join('');
  return '<table class="af-task-test"><thead><tr><th>Task</th><th>On the target</th><th>On the starter</th></tr></thead><tbody>'
    + rows + '</tbody></table>'
    + (res.problems.length
      ? '<ul class="af-task-problems">' + res.problems.map(p => '<li>' + _afTaskEsc(p) + '</li>').join('') + '</ul>'
      : '<p class="af-task-allgood">Every task passes on the target, in order, and task 1 still has work to do on the starter.</p>');
}

/* ── The step ─────────────────────────────────────────────── */

function _afTaskCheckHtml(t, ti, c, ci) {
  const kinds = AF_TASK_KINDS.map(k => '<option value="' + k.kind + '"' + (c.kind === k.kind ? ' selected' : '') + '>' + k.label + '</option>').join('');
  return '<div class="af-task-check af-tc-' + _afTaskEsc(c.kind) + '">'
    + '<div class="af-task-check-row">'
    + '<select class="form-select" onchange="afTaskCheckField(' + ti + ', ' + ci + ', \'kind\', this.value)">' + kinds + '</select>'
    + '<input class="form-input af-code-field" value="' + _afTaskEsc(c.text) + '" placeholder="e.g. Waitlist temp;" oninput="afTaskCheckField(' + ti + ', ' + ci + ', \'text\', this.value)" />'
    + '<button type="button" class="btn btn-ghost" style="padding:0.25rem;" title="Remove this check" onclick="afTaskCheckDelete(' + ti + ', ' + ci + ')"><i data-lucide="x" style="width:15px;height:15px;"></i></button>'
    + '</div>'
    + (c.kind === 'has'
      ? '<textarea rows="1" class="form-textarea af-grow af-code-field" placeholder="Also accept (one per line, optional)" oninput="afTaskCheckField(' + ti + ', ' + ci + ', \'alts\', this.value)">' + _afTaskEsc((c.alts || []).join('\n')) + '</textarea>'
      : '<input class="form-input" value="' + _afTaskEsc(c.say) + '" placeholder="What the tutor says when this is found" oninput="afTaskCheckField(' + ti + ', ' + ci + ', \'say\', this.value)" />')
    + '</div>';
}

function _afTaskPickerHtml(v, t, ti) {
  if (!_afTaskPicking || _afTaskPicking.ti !== ti) return '';
  const file = _afTaskFiles(v, 'code').find(f => f.name === t.file) || _afTaskFiles(v, 'code')[0];
  const lines = String((file && file.code) || '').split('\n');
  let from = 1, to = lines.length;
  if (t.scope && typeof gtTokenize === 'function') {
    const toks = gtTokenize(file.code);
    const sc = gtFindScope(toks, t.scope);
    if (sc && toks[sc.from]) { from = toks[sc.from].line; to = toks[Math.max(sc.from, sc.to - 1)].line; }
  }
  let rows = '';
  for (let n = from; n <= to; n++) {
    const on = _afTaskPicking.lines.indexOf(n) !== -1;
    rows += '<button type="button" class="af-pick-line' + (on ? ' on' : '') + '" onclick="afTaskPickToggle(' + n + ')">'
      + '<span class="af-pick-ln">' + n + '</span><code>' + (_afTaskEsc(lines[n - 1].replace(/\r$/, '')) || ' ') + '</code></button>';
  }
  return '<div class="af-task-picker">'
    + '<div class="af-task-picker-head"><span>Click the lines this task checks' + (t.scope ? ' (in ' + _afTaskEsc(t.scope) + ')' : '') + '.</span>'
    + '<button type="button" class="btn btn-primary btn-sm" onclick="afTaskPickAdd()"' + (_afTaskPicking.lines.length ? '' : ' disabled') + '>Add as check</button>'
    + '<button type="button" class="btn btn-ghost btn-sm" onclick="afTaskPickCancel()">Cancel</button></div>'
    + '<div class="af-task-picker-code">' + rows + '</div></div>';
}

function _afTaskHtml(v, t, ti, count) {
  const files = (v.files || []).map(_afTaskFileName);
  const fileOpts = files.map(n => '<option' + (n === t.file ? ' selected' : '') + '>' + _afTaskEsc(n) + '</option>').join('');
  const fns = afTaskFunctions(v, t.file);
  if (t.scope && fns.indexOf(t.scope) === -1) fns.push(t.scope);
  const fnOpts = '<option value=""' + (t.scope ? '' : ' selected') + '>Whole file</option>'
    + fns.map(n => '<option' + (n === t.scope ? ' selected' : '') + '>' + _afTaskEsc(n) + '</option>').join('');
  const order = t.same ? 'same' : (t.order === 'any' ? 'any' : 'after-previous');
  const orderOpts = [['after-previous', 'After the task before it'], ['same', 'Replaces the line of the task before it'], ['any', 'Anywhere']]
    .map(o => '<option value="' + o[0] + '"' + (order === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('');
  const run = t.run || { stdin: '', expect: 'contains', output: '' };
  const hint = (n) => '<input class="form-input" value="' + _afTaskEsc((t.hints || [])[n - 1] || '') + '" placeholder="Hint ' + n
    + (n === 2 ? ' (blank: your line, the wrong tokens marked)' : n === 3 ? ' (blank: the line\'s shape, names left out)' : ' (blank: the instruction again)')
    + '" oninput="afTaskField(' + ti + ', \'hint' + n + '\', this.value)" />';
  const lbl = (s) => '<span class="af-task-lbl">' + s + '</span>';

  return '<div class="sample-item af-task" data-task-idx="' + ti + '">'
    + '<div class="af-task-head">'
    + '<span class="af-move">'
    + '<button onclick="afTaskMove(' + ti + ', -1)"' + (ti === 0 ? ' disabled' : '') + ' title="Move up"><i data-lucide="chevron-up"></i></button>'
    + '<button onclick="afTaskMove(' + ti + ', 1)"' + (ti === count - 1 ? ' disabled' : '') + ' title="Move down"><i data-lucide="chevron-down"></i></button>'
    + '</span>'
    + '<span class="af-task-n">' + (ti + 1) + '</span>'
    + '<input class="form-input af-task-title" value="' + _afTaskEsc(t.title) + '" placeholder="Task title (e.g. Declare temp)" oninput="afTaskField(' + ti + ', \'title\', this.value)" />'
    + '<button onclick="afTaskDup(' + ti + ')" class="btn btn-ghost" style="padding:0.25rem;" title="Duplicate this task"><i data-lucide="copy" style="width:15px;height:15px;color:var(--text-tertiary);"></i></button>'
    + '<button onclick="afTaskDelete(' + ti + ')" class="btn btn-ghost" style="padding:0.25rem;" title="Delete this task"><i data-lucide="trash-2" style="width:16px;height:16px;color:var(--color-danger);"></i></button>'
    + '</div>'
    + '<div class="af-task-grid">'
    + '<label>' + lbl('Instruction (HTML)') + '<textarea rows="2" class="form-textarea af-grow" placeholder="Under Step 1, declare the pointer that will hold the new node." oninput="afTaskField(' + ti + ', \'instruction\', this.value)">' + _afTaskEsc(t.instruction) + '</textarea></label>'
    + '<label>' + lbl('Why? (HTML)') + '<textarea rows="2" class="form-textarea af-grow" placeholder="What this line is for, and when you need it." oninput="afTaskField(' + ti + ', \'why\', this.value)">' + _afTaskEsc(t.why) + '</textarea></label>'
    + '</div>'
    + '<div class="af-task-where">'
    + '<label>' + lbl('File') + '<select class="form-select" onchange="afTaskField(' + ti + ', \'file\', this.value)">' + fileOpts + '</select></label>'
    + '<label>' + lbl('Function') + '<select class="form-select" onchange="afTaskField(' + ti + ', \'scope\', this.value)">' + fnOpts + '</select></label>'
    + '<label>' + lbl('Order') + '<select class="form-select" onchange="afTaskField(' + ti + ', \'order\', this.value)">' + orderOpts + '</select></label>'
    + '</div>'
    + '<div class="af-task-checks">'
    + lbl('Checks')
    + (t.checks || []).map((c, ci) => _afTaskCheckHtml(t, ti, c, ci)).join('')
    + '<div class="af-task-check-add">'
    + AF_TASK_KINDS.map(k => '<button type="button" class="btn btn-ghost btn-sm" onclick="afTaskCheckAdd(' + ti + ', \'' + k.kind + '\')"><i data-lucide="plus" style="width:13px;height:13px;"></i> ' + k.label + '</button>').join('')
    + '<button type="button" class="btn btn-ghost btn-sm" onclick="afTaskPick(' + ti + ')" title="Click lines of the target code to make a Must have check"><i data-lucide="mouse-pointer-click" style="width:13px;height:13px;"></i> Pick from target</button>'
    + '</div>'
    + _afTaskPickerHtml(v, t, ti)
    + '</div>'
    + '<details class="af-task-more"' + (t.run || (t.hints || []).some(Boolean) || t.pass ? ' open' : '') + '><summary>The tutor and the run check</summary>'
    + '<label>' + lbl('When it passes') + '<input class="form-input" value="' + _afTaskEsc(t.pass) + '" placeholder="Good. temp is ready. Still incomplete: ..." oninput="afTaskField(' + ti + ', \'pass\', this.value)" /></label>'
    + '<div class="af-task-hints">' + hint(1) + hint(2) + hint(3) + '</div>'
    + '<div class="af-task-run">'
    + '<label>' + lbl('Run check: stdin (optional)') + '<textarea rows="1" class="form-textarea af-grow af-code-field" oninput="afTaskField(' + ti + ', \'runStdin\', this.value)">' + _afTaskEsc(run.stdin) + '</textarea></label>'
    + '<label>' + lbl('Output') + '<select class="form-select" onchange="afTaskField(' + ti + ', \'runExpect\', this.value)">'
    + '<option value="contains"' + (run.expect !== 'equals' ? ' selected' : '') + '>contains</option>'
    + '<option value="equals"' + (run.expect === 'equals' ? ' selected' : '') + '>equals</option></select></label>'
    + '<label>' + lbl('Expected output') + '<textarea rows="1" class="form-textarea af-grow af-code-field" oninput="afTaskField(' + ti + ', \'runOutput\', this.value)">' + _afTaskEsc(run.output) + '</textarea></label>'
    + '</div></details>'
    + '</div>';
}

/** The step's contents (the caller wraps it in #af-tasks-block, data-step 4). */
function afTasksHTML(v) {
  if (!v) return '';
  const tasks = v.tasks || [];
  const s = Object.assign({}, AF_TASK_SETTINGS, v.taskSettings || {});
  return '<div class="af-tasks">'
    + '<div class="af-tasks-top">'
    + '<label class="form-label" style="margin-bottom:0; display:flex; align-items:center; gap:0.4rem;"><i data-lucide="list-checks" style="width:14px;height:14px;color:var(--color-primary);"></i> Guided Tasks'
    + '<span style="font-weight:400; font-size:0.72rem; opacity:0.7;">(the attempt walks through these in order, one line or block each)</span></label>'
    + '<div style="display:flex; gap:0.4rem;">'
    + '<button type="button" class="btn btn-ghost btn-sm" style="color:var(--color-success); font-weight:600;" onclick="afTaskTestRun()"' + (tasks.length ? '' : ' disabled') + ' title="Run every task against the target and the starter"><i data-lucide="scan-line" style="width:14px;height:14px;"></i> Test tasks</button>'
    + '<button type="button" class="btn btn-ghost btn-sm" style="color:var(--color-primary); font-weight:600;" onclick="afTaskAdd()"><i data-lucide="plus-circle" style="width:14px;height:14px;"></i> Add Task</button>'
    + '</div></div>'
    + '<div id="af-tasks-test">' + _afTaskTestHtml(v) + '</div>'
    + '<p class="af-task-legend">Patterns are C tokens, so spaces and comments never count. <code>{id}</code> any name · <code>{num}</code> any number · <code>{str}</code> any string · <code>{expr}</code> anything up to the next <code>;</code> <code>,</code> or closing bracket.</p>'
    + (tasks.length
      ? '<div class="af-task-settings">'
        + '<label>' + '<span class="af-task-lbl">Greeting when the attempt opens</span><input class="form-input" value="' + _afTaskEsc(s.intro) + '" placeholder="(blank: how many tasks there are)" oninput="afTaskSettingField(\'intro\', this.value)" /></label>'
        + '<label>' + '<span class="af-task-lbl">Show answer after</span><input type="number" min="0" max="9" class="form-input" value="' + (s.showAnswerAfter | 0) + '" title="Misses on one task before Show answer is offered (0 = never)" oninput="afTaskSettingField(\'showAnswerAfter\', this.value)" /></label>'
        + '<label class="af-check"><input type="checkbox"' + (s.runChecks ? ' checked' : '') + ' onchange="afTaskSettingField(\'runChecks\', this.checked)" /> <span>Run Code checks the current task</span></label>'
        + '<label class="af-check"><input type="checkbox"' + (s.recheck ? ' checked' : '') + ' onchange="afTaskSettingField(\'recheck\', this.checked)" /> <span>Re-check done tasks (a broken one is current again)</span></label>'
        + '</div>'
      : '')
    + '<div class="af-task-list">'
    + (tasks.length ? tasks.map((t, ti) => _afTaskHtml(v, t, ti, tasks.length)).join('')
      : '<p style="font-size:0.75rem; color:var(--text-tertiary); font-style:italic;">No tasks: the attempt has no Tasks tab. Add one to walk the student through the code a line at a time.</p>')
    + '</div></div>';
}

function _afTasksRender() {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('af-tasks-block');
  const v = _afTaskVar();
  if (!el || !v) return;
  el.innerHTML = afTasksHTML(v);
  if (typeof lucide !== 'undefined') lucide.createIcons({ root: el });
  if (typeof afAutosizeAll === 'function') afAutosizeAll(el);
  if (typeof afRenderRail === 'function') afRenderRail();
}

/* Every change: the form is dirty, an old test result is stale. */
function _afTaskChanged(redraw) {
  _afTaskTested = null;
  if (typeof _adminMarkDirty === 'function') _adminMarkDirty();
  if (redraw) _afTasksRender();
  else if (typeof afRenderRail === 'function' && typeof document !== 'undefined') afRenderRail();
}

/* ── Handlers ─────────────────────────────────────────────── */

function afTaskAdd() {
  const v = _afTaskVar();
  if (!v) return;
  if (!v.tasks) v.tasks = [];
  const prev = v.tasks[v.tasks.length - 1];
  v.tasks.push({ id: 't' + generateId(), title: 'Task ' + (v.tasks.length + 1), instruction: '', why: '',
    file: prev ? prev.file : _afTaskDefaultFile(v), scope: prev ? (prev.scope || '') : '',
    checks: [{ kind: 'has', text: '' }], order: 'after-previous', run: null, pass: '', hints: [null, null, null] });
  _afTaskChanged(true);
}

function afTaskDup(ti) {
  const v = _afTaskVar();
  if (!v || !v.tasks || !v.tasks[ti]) return;
  const copy = JSON.parse(JSON.stringify(v.tasks[ti]));
  copy.id = 't' + generateId();
  v.tasks.splice(ti + 1, 0, copy);
  _afTaskChanged(true);
}

function afTaskDelete(ti) {
  const v = _afTaskVar();
  if (!v || !v.tasks || !v.tasks[ti]) return;
  v.tasks.splice(ti, 1);
  if (_afTaskPicking && _afTaskPicking.ti === ti) _afTaskPicking = null;
  _afTaskChanged(true);
}

function afTaskMove(ti, d) {
  const v = _afTaskVar();
  const j = ti + d;
  if (!v || !v.tasks || !v.tasks[ti] || j < 0 || j >= v.tasks.length) return;
  const t = v.tasks[ti];
  v.tasks[ti] = v.tasks[j];
  v.tasks[j] = t;
  _afTaskPicking = null;
  _afTaskChanged(true);
}

function afTaskField(ti, key, value) {
  const v = _afTaskVar();
  const t = v && v.tasks && v.tasks[ti];
  if (!t) return;
  let redraw = false;
  const m = /^hint([123])$/.exec(key);
  if (m) {
    if (!Array.isArray(t.hints)) t.hints = [null, null, null];
    t.hints[+m[1] - 1] = String(value).trim() ? String(value) : null;
  } else if (key === 'runStdin' || key === 'runExpect' || key === 'runOutput') {
    const r = Object.assign({ stdin: '', expect: 'contains', output: '' }, t.run || {});
    r[key === 'runStdin' ? 'stdin' : key === 'runExpect' ? 'expect' : 'output'] = String(value);
    t.run = (r.stdin || r.output) ? { stdin: r.stdin, expect: r.expect === 'equals' ? 'equals' : 'contains', output: r.output } : null;
  } else if (key === 'order') {
    t.order = value === 'any' ? 'any' : 'after-previous';
    if (value === 'same') t.same = true; else delete t.same;
  } else if (key === 'file') {
    t.file = String(value);
    // Another file has other functions: keep the function only if this one has it too.
    if (t.scope && afTaskFunctions(v, t.file).indexOf(t.scope) === -1) t.scope = '';
    redraw = true;
  } else if (key === 'scope') {
    t.scope = String(value);
    redraw = true;
  } else if (['title', 'instruction', 'why', 'pass'].indexOf(key) !== -1) {
    t[key] = String(value);
  } else {
    return;
  }
  _afTaskChanged(redraw);
}

function afTaskCheckAdd(ti, kind) {
  const v = _afTaskVar();
  const t = v && v.tasks && v.tasks[ti];
  if (!t) return;
  if (!t.checks) t.checks = [];
  const k = AF_TASK_KINDS.some(x => x.kind === kind) ? kind : 'has';
  t.checks.push(k === 'has' ? { kind: k, text: '' } : { kind: k, text: '', say: '' });
  _afTaskChanged(true);
}

function afTaskCheckField(ti, ci, key, value) {
  const v = _afTaskVar();
  const c = v && v.tasks && v.tasks[ti] && (v.tasks[ti].checks || [])[ci];
  if (!c) return;
  if (key === 'kind') {
    const k = AF_TASK_KINDS.some(x => x.kind === value) ? value : 'has';
    const text = c.text || '', say = c.say || '', alts = c.alts;
    Object.keys(c).forEach(x => delete c[x]);
    c.kind = k;
    c.text = text;
    if (k === 'has') { if (alts && alts.length) c.alts = alts; } else c.say = say;
    _afTaskChanged(true);
    return;
  }
  if (key === 'alts') {
    const list = String(value).split('\n').map(s => s.trim()).filter(Boolean);
    if (list.length) c.alts = list; else delete c.alts;
  } else if (key === 'text' || key === 'say') {
    c[key] = String(value);
  } else {
    return;
  }
  _afTaskChanged(false);
}

function afTaskCheckDelete(ti, ci) {
  const v = _afTaskVar();
  const t = v && v.tasks && v.tasks[ti];
  if (!t || !(t.checks || [])[ci]) return;
  t.checks.splice(ci, 1);
  _afTaskChanged(true);
}

/* ── Pick from target ─────────────────────────────────────── */

function afTaskPick(ti) {
  const v = _afTaskVar();
  if (!v || !v.tasks || !v.tasks[ti]) return;
  _afTaskPicking = (_afTaskPicking && _afTaskPicking.ti === ti) ? null : { ti, lines: [] };
  _afTasksRender();
}

function afTaskPickToggle(line) {
  if (!_afTaskPicking) return;
  const at = _afTaskPicking.lines.indexOf(line);
  if (at === -1) _afTaskPicking.lines.push(line); else _afTaskPicking.lines.splice(at, 1);
  _afTasksRender();
}

function afTaskPickCancel() {
  _afTaskPicking = null;
  _afTasksRender();
}

/** The picked lines, trimmed and joined with a space, as one Must have check. */
function afTaskPickAdd() {
  const v = _afTaskVar();
  if (!_afTaskPicking || !v) return;
  const t = v.tasks && v.tasks[_afTaskPicking.ti];
  if (!t) { _afTaskPicking = null; return; }
  const file = _afTaskFiles(v, 'code').find(f => f.name === t.file) || _afTaskFiles(v, 'code')[0];
  const lines = String((file && file.code) || '').split('\n');
  const text = _afTaskPicking.lines.slice().sort((a, b) => a - b)
    .map(n => String(lines[n - 1] || '').trim()).filter(Boolean).join(' ');
  _afTaskPicking = null;
  if (!text) { _afTasksRender(); return; }
  if (!t.checks) t.checks = [];
  // A new task's empty Must have takes it; otherwise it is one more check.
  const empty = t.checks.find(c => c.kind === 'has' && !String(c.text || '').trim());
  if (empty) empty.text = text; else t.checks.push({ kind: 'has', text });
  _afTaskChanged(true);
}

/* ── Settings ─────────────────────────────────────────────── */

function afTaskSettingField(key, value) {
  const v = _afTaskVar();
  if (!v || !(key in AF_TASK_SETTINGS)) return;
  const s = Object.assign({}, AF_TASK_SETTINGS, v.taskSettings || {});
  if (key === 'showAnswerAfter') s[key] = Math.max(0, Math.min(9, parseInt(value, 10) || 0));
  else if (key === 'intro') s[key] = String(value);
  else s[key] = !!value;
  v.taskSettings = s;
  _afTaskChanged(false);
}
