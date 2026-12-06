/* ============================================================
   GUIDED-TASKS.JS — the Tasks tab, and the tutor walking you through it
   ------------------------------------------------------------
   A program version can carry an ordered list of tasks (variant.tasks), each
   one line or one block. The next task stays locked until the current one
   passes. Check Code, Run Code and the tab's own Check task button verify:

     1. the task's row says VERIFYING;
     2. the editor turns to the task's file and scrolls its lines into view;
     3. a sweep runs down those lines, then they glow green or red;
     4. the tutor (js/tutor-dialog.js) says how it went.

   A pass: "Good. ... Next: <the next task>". A miss: a hint, sharper each
   time -- the author's hint, then your own line with the wrong tokens marked,
   then the line's shape with the names blank -- and, after enough misses,
   Show answer, which shows the line in the dialogue and never types it. A
   task you already passed that breaks becomes the current one again.

   Auto-check (the Tasks tab's switch, or the Feel panel's Tutor page): a
   one-second pause in your typing checks too, and only a pass speaks. It
   never counts a miss, never unmarks a task that broke, never runs your
   program (a task that checks what it prints gets one "Run it" note), and
   never turns the file or scrolls a line you can already see.

   What decides pass or miss is js/guided-tasks-engine.js. Progress (done,
   misses, assisted) rides in the attempt draft. Single-program attempts only.
   Tests: node tools/test-guided-tasks-ui.js
   ============================================================ */

let _gt = { key: '', done: [], misses: {}, assisted: [], log: [], nudged: [], busy: false };
let _gtAutoTimer = null;

const GT_SCAN_MS = 450;
const GT_MARK_MS = 1600;
const GT_AUTO_MS = 1000;      // the pause in typing that auto-check waits for

function gtHasTasks() {
  const v = state && state.activeVariant;
  const c = state && state.activeChallenge;
  return !!(v && Array.isArray(v.tasks) && v.tasks.length && !(c && (c.isFreeground || c.notAttempt)));
}

function _gtTasks() { return (gtHasTasks() && state.activeVariant.tasks) || []; }

/* Progress belongs to one attempt: program + version. Anything that reads it
   for another (the previous program's, still in memory) loads this one's from
   the draft first. */
function _gtKeyNow() {
  const c = state && state.activeChallenge, v = state && state.activeVariant;
  return c && v ? c.id + '|' + v.id : '';
}
function _gtFresh() { return { key: _gtKeyNow(), done: [], misses: {}, assisted: [], log: [], nudged: [], busy: false }; }
function _gtEnsure() {
  if (_gt.key === _gtKeyNow()) return;
  _gt = _gtFresh();
  if (typeof _practiceReadDraft === 'function' && state.activeChallenge && state.activeVariant) {
    const d = _practiceReadDraft(state.activeChallenge.id, state.activeVariant.id);
    if (d && d.gtTasks) gtRestore(d.gtTasks);
  }
}

function _gtSettings() {
  return Object.assign({ intro: '', runChecks: true, recheck: true, showAnswerAfter: 3 },
    (state && state.activeVariant && state.activeVariant.taskSettings) || {});
}

const _gtEsc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(String(s == null ? '' : s)) : String(s == null ? '' : s));

/* A task's own HTML (instruction, Why, hints, pass line, greeting). A shared
   link brings tasks someone else wrote, so it is cleaned the way a shared
   description is (sanitizeHTML, js/utils.js); with no cleaner, it is text. */
const _gtHtml = (s) => (s == null || s === '' ? '' : typeof sanitizeHTML === 'function' ? sanitizeHTML(String(s)) : _gtEsc(s));

/** The student's files as the engine reads them: { name: 'main.c', code }. */
function gtFiles() {
  if (typeof savePracticeFileCode === 'function') { try { savePracticeFileCode(); } catch (e) { /* no editor */ } }
  return (state.userFiles || []).map(f => {
    const name = String(f.name || ''), ext = String(f.ext || '');
    return { name: ext && !name.endsWith(ext) ? name + ext : name, code: f.userCode || '' };
  });
}

/* ── Progress ─────────────────────────────────────────────── */

function gtProgress() {
  _gtEnsure();
  const tasks = _gtTasks();
  let n = 0;
  while (n < tasks.length && _gt.done.indexOf(tasks[n].id) !== -1) n++;
  return { done: n, total: tasks.length, current: Math.min(n, tasks.length) };
}

/** For the draft: null when there is nothing of this attempt's to save. */
function gtDraftFields() {
  if (!gtHasTasks() || _gt.key !== _gtKeyNow()) return null;
  return { done: _gt.done.slice(), misses: Object.assign({}, _gt.misses), assisted: _gt.assisted.slice() };
}

function gtRestore(f) {
  const x = f || {};
  _gt.key = _gtKeyNow();
  _gt.done = Array.isArray(x.done) ? x.done.slice() : [];
  _gt.misses = (x.misses && typeof x.misses === 'object') ? Object.assign({}, x.misses) : {};
  _gt.assisted = Array.isArray(x.assisted) ? x.assisted.slice() : [];
}

function gtReset() {
  _gt = _gtFresh();
  _gtRefreshTab();
}

/* ── The editor: turning to a task, the sweep, the glow ───── */

function _gtFocusFile(fileName) {
  const files = state.userFiles || [];
  const fi = files.findIndex(f => {
    const n = String(f.name || ''), e = String(f.ext || '');
    return (e && !n.endsWith(e) ? n + e : n) === fileName;
  });
  if (fi >= 0 && fi !== (state.activeFileIndex || 0) && typeof loadPracticeFile === 'function') {
    try { loadPracticeFile(fi); } catch (e) { /* the editor is not up */ }
  }
}

function _gtIsOpenFile(fileName) {
  const f = (state.userFiles || [])[state.activeFileIndex || 0];
  if (!f) return false;
  const n = String(f.name || ''), e = String(f.ext || '');
  return (e && !n.endsWith(e) ? n + e : n) === fileName;
}

/* File line -> line on screen, or 0 when it is folded away. */
function _gtViewLine(line) {
  if (typeof edFoldsFor === 'function' && typeof edRealToView === 'function') {
    try { if (edFoldsFor().length) return edRealToView(line); } catch (e) { return line; }
  }
  return line;
}

/** Scroll to a result's lines and sweep them; resolves when it is done.
    gentle (auto-check, while you type): never turn the file, and scroll only
    when the lines are off screen. */
function _gtScan(r, kind, gentle) {
  const ta = document.getElementById('editor-textarea');
  const pre = document.getElementById('editor-pre');
  if (!ta || !pre || !r || !r.lines) return Promise.resolve(null);
  if (gentle) { if (!_gtIsOpenFile(r.file)) return Promise.resolve(null); }
  else _gtFocusFile(r.file);
  const v1 = _gtViewLine(r.lines[0]), v2 = _gtViewLine(r.lines[1]);
  if (!(v1 > 0)) return Promise.resolve(null);            // folded away: nothing on screen to sweep
  // With word wrap a line is not one row, so a band would land on the wrong one.
  if (typeof edGetWrap === 'function' && edGetWrap()) return Promise.resolve(null);
  const cs = typeof getComputedStyle === 'function' ? getComputedStyle(pre) : { lineHeight: '21px' };
  const lh = parseFloat(cs.lineHeight) || 21;
  const padTop = parseFloat(cs.paddingTop) || 0;
  const top = (v1 - 1) * lh, bottom = (v2 > 0 ? v2 : v1) * lh, h = ta.clientHeight || 300;
  if (!gentle || top < ta.scrollTop || bottom > ta.scrollTop + h) {
    ta.scrollTop = Math.max(0, top - h / 3);
    try { ta.dispatchEvent(new Event('scroll')); } catch (e) { /* stub */ }
  }

  let layer = pre.querySelector('.gt-scan-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'gt-scan-layer';
    pre.appendChild(layer);
  }
  const band = document.createElement('div');
  band.className = 'gt-band';
  band.style.top = (padTop + (v1 - 1) * lh) + 'px';
  band.style.height = (Math.max(1, (v2 > 0 ? v2 : v1) - v1 + 1) * lh) + 'px';
  layer.appendChild(band);

  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sweep = (typeof tdSettings === 'function' ? tdSettings().scan : true) && !reduce;
  const ms = sweep ? GT_SCAN_MS : 0;
  if (sweep) band.classList.add('is-scanning');
  return new Promise(res => setTimeout(() => {
    band.classList.remove('is-scanning');
    band.classList.add(kind === 'ok' ? 'is-ok' : 'is-miss');
    setTimeout(() => band.remove(), GT_MARK_MS);
    res(band.getBoundingClientRect ? band.getBoundingClientRect() : null);
  }, ms));
}

/* ── What the tutor says ──────────────────────────────────── */

function _gtPlain(html) { return String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); }

function _gtFirstHas(task) {
  const c = (task.checks || []).find(x => x.kind === 'has');
  return c ? c.text : '';
}

/* Your line with what differs marked: a wrong or extra token underlined, a
   missing one a gap. The missing token itself is not shown -- that would be
   the answer. */
function _gtNearHtml(near) {
  if (!near) return '';
  return '<code>' + near.toks.map(t => {
    if (t.kind === 'missing') return '<span class="gt-gap"></span>';
    return t.bad ? '<span class="gt-bad">' + _gtEsc(t.v) + '</span>' : _gtEsc(t.v);
  }).join(' ') + '</code>';
}

/* The hint for this many misses on this task. */
function _gtHint(task, r, misses) {
  const h = task.hints || [];
  if (r.reason === 'mistake' || r.reason === 'not' || r.reason === 'order' || r.reason === 'noscope') {
    let s = _gtEsc(r.say);
    if (misses >= 2 && h[misses - 1]) s += '<br>' + _gtHtml(h[misses - 1]);
    return s;
  }
  if (r.reason === 'run') return r.say;
  if (misses <= 1) return _gtHtml(h[0]) || ('Not there yet. ' + _gtEsc(_gtPlain(task.instruction) || task.title));
  if (misses === 2) {
    const near = r.near ? 'Close. Your line: ' + _gtNearHtml(r.near) : 'I can\'t find anything like it here. It goes around line ' + r.lines[0] + '.';
    return (h[1] ? _gtHtml(h[1]) + '<br>' : '') + near;
  }
  return _gtHtml(h[2]) || ('It looks like this: <code>' + _gtEsc(typeof gtShape === 'function' ? gtShape(_gtFirstHas(task)) : '') + '</code>');
}

function _gtSay(o) {
  _gt.log.push({ mood: o.mood, text: _gtPlain(o.html) });
  if (_gt.log.length > 20) _gt.log.shift();
  if (typeof tdSay === 'function') tdSay(o);
  _gtRefreshTab();
}

function _gtWhy(task) {
  _gtSay({ mood: 'info', html: '<b>Why?</b> ' + (_gtHtml(task.why) || 'This task has no note yet.'),
           choices: [{ label: 'Got it', run: () => { if (typeof tdClose === 'function') tdClose(); } }] });
}

function gtShowMe(id) {
  const task = _gtTasks().find(t => t.id === id);
  if (!task) return;
  const r = gtCheckTask(task, gtFiles(), _gtPrevFor(id));
  _gtScan(r, r.pass ? 'ok' : 'miss');
}

function gtShowAnswer(id) {
  const task = _gtTasks().find(t => t.id === id);
  if (!task) return;
  if (_gt.assisted.indexOf(id) === -1) _gt.assisted.push(id);
  _gtSay({ mood: 'info', html: 'Here it is: <code>' + _gtEsc(_gtFirstHas(task)) + '</code><br>Type it yourself, then check again.',
           choices: [{ label: 'Why?', run: () => _gtWhy(task) }] });
  if (typeof _practiceAutoSave === 'function') { try { _practiceAutoSave(); } catch (e) { /* no editor */ } }
}

/* Teach me (js/tutor-lesson.js): Show me what it does, Watch me, What if. */
function _gtTeach(task) {
  return typeof tlTeach === 'function' ? [{ label: 'Teach me', run: () => tlTeach(task) }] : [];
}

function _gtMissChoices(task) {
  const out = [
    { label: 'Hint', run: () => { _gt.misses[task.id] = (_gt.misses[task.id] || 0) + 1; gtVerify({ from: 'hint' }); } },
    { label: 'Show me where', run: () => gtShowMe(task.id) },
    { label: 'Why?', run: () => _gtWhy(task) }
  ].concat(_gtTeach(task));
  const after = _gtSettings().showAnswerAfter;
  if (after > 0 && (_gt.misses[task.id] || 0) >= after) out.push({ label: 'Show answer', run: () => gtShowAnswer(task.id) });
  return out;
}

/* The match the task before this one made, for the order check. */
function _gtPrevFor(id) {
  const tasks = _gtTasks();
  const i = tasks.findIndex(t => t.id === id);
  if (i <= 0) return null;
  const res = gtCheckAll(tasks.slice(0, i), gtFiles());
  const r = res[res.length - 1];
  return r && r.pass ? { file: r.file, scope: tasks[i - 1].scope || '', start: r.match.start, end: r.match.end } : null;
}

/* ── Verifying ────────────────────────────────────────────── */

async function _gtRunCheck(task) {
  if (!task.run || typeof runTestCases !== 'function') return { pass: true };
  const src = typeof _buildSubmissionSource === 'function' ? _buildSubmissionSource() : '';
  let res;
  try { res = await runTestCases([{ stdin: task.run.stdin || '', expected: task.run.output || '' }], src); }
  catch (e) { return { pass: false, say: 'I couldn\'t run it: ' + _gtEsc(e && e.message || e) }; }
  const r = (res && res[0]) || {};
  if (r.error) return { pass: false, say: 'It doesn\'t build yet: <code>' + _gtEsc(String(r.actual || r.error).split('\n')[0]) + '</code>' };
  const ok = task.run.expect === 'contains' ? String(r.actual || '').indexOf(task.run.output || '') !== -1 : !!r.passed;
  return ok ? { pass: true } : { pass: false, say: 'The line is right, but running it printed something else. It should print <code>'
    + _gtEsc(String(task.run.output || '').split('\n')[0]) + '</code>.' };
}

/**
 * Verify the tasks. True when every one passes (Check Code then goes on to
 * the tests). from: 'check' | 'run' | 'button' | 'hint' | 'auto'.
 * 'auto' only moves forward: a miss or a break says nothing and changes
 * nothing, and a task that must run stops it with a one-time note.
 */
async function gtVerify(opts) {
  const from = (opts && opts.from) || 'button';
  if (!gtHasTasks()) return true;
  _gtEnsure();
  if (_gt.busy) return false;
  _gt.busy = true;
  let quiet = false;           // an auto check that changed nothing saves nothing (a save syncs)
  try {
    const tasks = _gtTasks();
    const set = _gtSettings();
    const files = gtFiles();
    const before = gtProgress().done;

    // Every task in order, chaining each to the last one that passed.
    const res = [];
    let prev = null;
    tasks.forEach(t => {
      const r = gtCheckTask(t, files, prev);
      res.push(r);
      if (r.pass) prev = { file: r.file, scope: t.scope || '', start: r.match.start, end: r.match.end };
    });

    const auto = from === 'auto';
    let k = (set.recheck === false || auto) ? before : 0;
    while (k < tasks.length && res[k].pass) k++;
    // Auto-check never runs your program: a task that checks what it prints
    // waits for Run Code or Check task, with one note that its line is right.
    let nudge = '';
    if (auto) {
      for (let j = before; j < k; j++) {
        if (!tasks[j].run) continue;
        if (_gt.nudged.indexOf(tasks[j].id) === -1) {
          _gt.nudged.push(tasks[j].id);
          nudge = '<b>Task ' + (j + 1) + ' · ' + _gtEsc(tasks[j].title) + ':</b> the line is right. '
            + (set.runChecks !== false && !(typeof tdSettings === 'function' && tdSettings().runChecks === false)
              ? 'Run it to check what it prints.' : 'Press Check task to run it and check what it prints.');
        }
        k = j;
        break;
      }
      if (k === before) {
        if (nudge) _gtSay({ mood: 'info', html: nudge });
        quiet = true;
        return false;
      }
    }
    // A run check is only asked of a task that is passing for the first time.
    for (let j = before; j < k; j++) {
      if (auto) break;
      const rc = await _gtRunCheck(tasks[j]);
      if (!rc.pass) { res[j] = Object.assign({}, res[j], { pass: false, reason: 'run', say: rc.say }); k = j; break; }
    }

    _gt.done = tasks.slice(0, k).map(t => t.id);
    _gtRefreshTab();

    // The editor shows it: each new pass, then the line that is not there yet.
    for (let j = before; j < k; j++) await _gtScan(res[j], 'ok', auto);
    const broke = set.recheck !== false && k < before;
    if (k >= tasks.length) {
      if (k > before) {
        _gtSay({ mood: 'pass', html: (k - before > 1 ? 'Tasks ' + (before + 1) + '–' + k + ' done. ' : '')
          + (_gtHtml(tasks[k - 1].pass) || 'Good.') + '<br><b>Every task is done.</b>'
          + (from === 'check' ? ' Now the tests.' : ' Press Check Code to run the tests.') });
      } else if (from === 'button') {
        _gtSay({ mood: 'info', html: 'Every task is done. Press Check Code to run the tests.' });
      }
      return true;
    }

    const cur = tasks[k], r = res[k];
    if (!broke && k > before) {
      // Progress: say so, and what is next. Not a miss -- task k was never tried.
      _gtSay({ mood: 'pass', html: (k - before > 1 ? 'Tasks ' + (before + 1) + '–' + k + ' done. ' : '')
        + (_gtHtml(tasks[k - 1].pass) || 'Good.') + ' Still incomplete, though.<br><b>Next:</b> ' + _gtEsc(cur.title)
        + (nudge ? '<br>' + nudge : ''),
        choices: [{ label: 'Next task', run: () => gtSayTask(cur.id) }, { label: 'Why?', run: () => _gtWhy(tasks[k - 1]) }].concat(_gtTeach(cur)) });
      return false;
    }

    const rect = await _gtScan(r, 'miss');
    if (from !== 'hint') _gt.misses[cur.id] = (_gt.misses[cur.id] || 0) + 1;
    const m = Math.max(1, _gt.misses[cur.id] || 0);
    const head = broke
      ? '<b>Task ' + (k + 1) + ' · ' + _gtEsc(cur.title) + '</b> was done, but it isn\'t anymore. '
      : '<b>Task ' + (k + 1) + ' · ' + _gtEsc(cur.title) + '.</b> ';
    _gtSay({ mood: 'fail', html: head + _gtHint(cur, r, m), choices: _gtMissChoices(cur), avoid: rect });
    return false;
  } finally {
    _gt.busy = false;
    if (!quiet && typeof _practiceAutoSave === 'function') { try { _practiceAutoSave(); } catch (e) { /* no editor */ } }
  }
}

/** The tutor reads out a task: its title and what to do. */
function gtSayTask(id) {
  const tasks = _gtTasks();
  const i = tasks.findIndex(t => t.id === id);
  if (i < 0) return;
  const t = tasks[i];
  _gtSay({ mood: 'info', html: '<b>Task ' + (i + 1) + ' of ' + tasks.length + ' · ' + _gtEsc(t.title) + '.</b> ' + _gtHtml(t.instruction),
           choices: [{ label: 'Show me where', run: () => gtShowMe(t.id) }, { label: 'Why?', run: () => _gtWhy(t) }].concat(_gtTeach(t)) });
}

/** After a run finishes (not while it waits for input). */
async function gtAfterRun(session) {
  if (!gtHasTasks() || !session || !session.completed) return;
  if (_gtSettings().runChecks === false) return;
  if (typeof tdSettings === 'function' && tdSettings().runChecks === false) return;
  await gtVerify({ from: 'run' });
}

/* ── Auto-check ───────────────────────────────────────────── */

function _gtAutoOn() { return typeof tdSettings === 'function' && tdSettings().autoCheck === true; }

/** Typing: (re)start the pause. The check runs when you stop. */
function gtAutoSoon() {
  if (!_gtAutoOn() || !gtHasTasks()) return;
  if (_gtAutoTimer) clearTimeout(_gtAutoTimer);
  _gtAutoTimer = setTimeout(() => { _gtAutoTimer = null; return gtAutoCheck(); }, GT_AUTO_MS);
}

/** The pause is over. A check already running (Run Code, Check task) goes first. */
async function gtAutoCheck() {
  if (!_gtAutoOn() || !gtHasTasks()) return;
  _gtEnsure();
  if (_gt.busy) { gtAutoSoon(); return; }
  if (gtProgress().done >= _gtTasks().length) return;
  await gtVerify({ from: 'auto' });
}

/** The switch (Tasks tab, or the Feel panel's row). On checks right away. */
function gtSetAuto(on) {
  if (typeof tdSettings === 'function' && tdSettings().autoCheck !== !!on && typeof tdSetSetting === 'function') tdSetSetting('autoCheck', !!on);
  if (_gtAutoTimer) { clearTimeout(_gtAutoTimer); _gtAutoTimer = null; }
  _gtRefreshTab();
  return on ? gtAutoCheck() : Promise.resolve();
}

/* One listener for the page: practice.js rebinds the editor's own handler on
   every file it opens, so this watches the document for the editor's input. */
if (typeof document !== 'undefined' && document && typeof document.addEventListener === 'function') {
  document.addEventListener('input', (e) => { if (e && e.target && e.target.id === 'editor-textarea') gtAutoSoon(); }, true);
}

/* ── The level is cleared: every task, every test ─────────── */

function _gtNextProgram() {
  const cur = state.activeChallenge;
  if (!cur) return null;
  const byOrder = (a, b) => {
    const oa = typeof programOrder === 'function' ? programOrder(a) : null;
    const ob = typeof programOrder === 'function' ? programOrder(b) : null;
    if (oa != null && ob != null && oa !== ob) return oa - ob;
    return String(a.title || '').localeCompare(String(b.title || ''), undefined, { numeric: true });
  };
  const inFolder = (pid) => (state.challenges || []).filter(c => (c.parentId || null) === (pid || null)).sort(byOrder);
  const sibs = inFolder(cur.parentId);
  const i = sibs.findIndex(c => c.id === cur.id);
  if (i >= 0 && i + 1 < sibs.length) return sibs[i + 1];
  // The end of a folder: the first program of the next folder beside it.
  const node = (state.nodes || []).find(n => n.id === cur.parentId);
  if (!node) return null;
  const folders = (state.nodes || []).filter(n => n.type === 'folder' && n.scope === node.scope && (n.parentId || null) === (node.parentId || null))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const fi = folders.findIndex(n => n.id === node.id);
  for (let j = fi + 1; j < folders.length; j++) {
    const first = inFolder(folders[j].id)[0];
    if (first) return first;
  }
  return null;
}

function gtNextLevel() {
  const next = _gtNextProgram();
  if (!next) return;
  if (typeof browseOpenProgram === 'function') browseOpenProgram(next.id);
  if (typeof spaNavigate === 'function') spaNavigate('browse');
}

/** Check Code finished (the tasks had all passed to get there). */
function gtAfterChecks(check) {
  if (!gtHasTasks() || !check) return;
  if (gtProgress().done < _gtTasks().length) return;
  if (!check.allPass) {
    _gtSay({ mood: 'info', html: 'Every task is done. The tests still fail, so read the output in the Tests tab.' });
    return;
  }
  const next = _gtNextProgram();
  const choices = [{ label: 'Finish level', run: () => { if (typeof confirmFinishAttempt === 'function') confirmFinishAttempt(); } }];
  if (next) choices.push({ label: 'Next level', run: gtNextLevel });
  if (typeof tlReplay === 'function') choices.push({ label: 'Replay', run: () => tlReplay(0) });
  choices.push({ label: 'Stay here', run: () => { if (typeof tdClose === 'function') tdClose(); } });
  _gtSay({ mood: 'clear', html: '<b>LEVEL CLEARED.</b> Every task done, every test passing.'
    + (_gt.assisted.length ? ' (' + _gt.assisted.length + ' with a shown answer.)' : '')
    + (next ? '<br>Next: ' + _gtEsc(next.title) : ''), choices });
}

/* ── Opening the attempt ──────────────────────────────────── */

function gtOnOpen() {
  if (typeof tlClose === 'function') tlClose();   // a lesson card belongs to the level it was opened on
  _gt.key = '';               // whatever is in memory, the draft says where this attempt is
  _gtEnsure();
  if (!gtHasTasks()) return;
  if (typeof _ppActiveTab !== 'undefined') { _ppActiveTab = 'tasks'; if (typeof renderPracticePanel === 'function') renderPracticePanel(); }
  const set = _gtSettings();
  const tasks = _gtTasks();
  const p = gtProgress();
  if (typeof tdSettings === 'function' && !tdSettings().intro) return;
  if (p.done >= tasks.length) return;
  const cur = tasks[p.current];
  // The tour is offered once, here; the Tutor page has it after that.
  const tour = typeof ttStart === 'function' && typeof tdSettings === 'function' && !tdSettings().toured;
  if (tour && typeof tdSetSetting === 'function') tdSetSetting('toured', true);
  _gtSay({ mood: 'info', html: (set.intro ? _gtHtml(set.intro) + '<br>' : tasks.length + ' tasks. ')
      + (p.done ? 'You\'re on task ' + (p.current + 1) + '. ' : '')
      + '<b>Task ' + (p.current + 1) + ' · ' + _gtEsc(cur.title) + '.</b> ' + _gtHtml(cur.instruction),
    choices: [{ label: 'Let\'s go', run: () => { if (typeof tdClose === 'function') tdClose(); } },
              { label: 'Show me where', run: () => gtShowMe(cur.id) }, { label: 'Why?', run: () => _gtWhy(cur) }].concat(_gtTeach(cur))
      .concat(tour ? [{ label: 'Take the tour', run: ttStart }] : []) });
}

/* ── The Tasks tab ────────────────────────────────────────── */

function gtTabHtml() {
  _gtEnsure();
  const tasks = _gtTasks();
  if (!tasks.length) return '';
  const p = gtProgress();
  const pct = Math.round((p.done / tasks.length) * 100);
  const rows = tasks.map((t, i) => {
    const title = '<span class="gt-num">' + (i + 1) + '</span><span class="gt-title">' + _gtEsc(t.title) + '</span>';
    if (i < p.done) {
      const helped = _gt.assisted.indexOf(t.id) !== -1;
      return '<li class="gt-row is-done' + (helped ? ' is-assisted' : '') + '" title="' + (helped ? 'Done, with the answer shown' : 'Done') + '">'
        + '<i data-lucide="' + (helped ? 'life-buoy' : 'check') + '" class="gt-ic"></i>' + title + '</li>';
    }
    if (i === p.current) {
      return '<li class="gt-row is-current"><div class="gt-row-head">' + title + '</div>'
        + '<div class="gt-instr">' + _gtHtml(t.instruction) + '</div>'
        + (t.why ? '<details class="gt-why"><summary>Why?</summary><div>' + _gtHtml(t.why) + '</div></details>' : '')
        + '<div class="gt-actions">'
        + '<button type="button" class="btn btn-secondary gt-check-btn" onclick="gtVerify({ from: \'button\' })"><i data-lucide="scan-line"></i> Check task</button>'
        + '<button type="button" class="btn btn-ghost gt-where-btn" onclick="gtShowMe(\'' + _gtEsc(t.id) + '\')"><i data-lucide="crosshair"></i> Show me where</button>'
        + (typeof tlTeachId === 'function'
          ? '<button type="button" class="btn btn-ghost gt-teach-btn" title="Show me, watch me, what if I get it wrong" onclick="tlTeachId(\'' + _gtEsc(t.id) + '\')"><i data-lucide="graduation-cap"></i> Teach me</button>' : '')
        + (typeof tvAvailable === 'function' && tvAvailable()
          ? '<button type="button" class="btn btn-ghost gt-read-btn" title="Read this task aloud" onclick="tvReadTask(\'' + _gtEsc(t.id) + '\')"><i data-lucide="volume-2"></i> Read it</button>' : '')
        + '</div></li>';
    }
    return '<li class="gt-row is-locked" title="Finish the task before it first"><i data-lucide="lock" class="gt-ic"></i>' + title + '</li>';
  }).join('');
  const allDone = p.done >= tasks.length;
  const log = _gt.log.slice(-4).reverse().map(l => '<li class="gt-log-' + l.mood + '">' + _gtEsc(l.text) + '</li>').join('');
  const auto = _gtAutoOn();
  const sw = '<button type="button" class="gt-auto' + (auto ? ' is-on' : '') + '" aria-pressed="' + auto + '"'
    + ' title="' + (auto ? 'On: a pause in your typing checks the current task' : 'Off: tasks are checked when you check') + '"'
    + ' onclick="gtSetAuto(' + !auto + ')"><i data-lucide="' + (auto ? 'zap' : 'zap-off') + '"></i> Auto-check</button>';
  return '<div class="gt-tab">'
    + '<div class="gt-progress"><div class="gt-progress-head"><b>' + (allDone ? 'All ' + tasks.length + ' tasks done' : 'Task ' + (p.current + 1) + ' of ' + tasks.length) + '</b>' + sw + '</div>'
    + '<span class="gt-bar"><i style="width:' + pct + '%"></i></span></div>'
    + '<ol class="gt-list">' + rows + '</ol>'
    + (allDone ? '<p class="gt-alldone">Every task is done. Check Code runs the tests.</p>' : '')
    + (log ? '<div class="gt-log"><div class="gt-log-head">The tutor said</div><ul>' + log + '</ul></div>' : '')
    + '</div>';
}

function _gtRefreshTab() {
  if (typeof _ppActiveTab === 'undefined' || _ppActiveTab !== 'tasks') return;
  if (typeof _ppRenderTabBody === 'function') { try { _ppRenderTabBody(); } catch (e) { /* no panel */ } }
}
