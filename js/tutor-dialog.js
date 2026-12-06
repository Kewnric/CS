/* ============================================================
   TUTOR-DIALOG.JS — the voice of Guided Tasks
   ------------------------------------------------------------
   One game-style dialogue box at the foot of the code editor: "Good, temp is
   declared. Still incomplete, though: next, ...". Its look is the user's own
   dialogue showcase, ported as it is by tools/port-dialogue.js into
   css/tutor-dialog.css and js/tutor-dialog-styles.js (three themes, five
   styles each). The typing is the showcase's too: one 20 ms tick, a ghost
   copy of the rest of the line holding the box at its final size, a click on
   the text to finish it, and the choices arriving when it is done.

   It never takes the keyboard. Esc, the x, or a click in the code closes it.
   Settings are on the Feel panel's Tutor page (ssp.tutor, synced).
   Tests: node tools/test-tutor-dialog.js
   ============================================================ */

const TD_KEY = 'ssp.tutor';
// The voice itself (which, pitch, speed) is Read aloud's (ssp.speech): see js/tutor-voice.js.
const TD_DEFAULTS = { theme: 'system', style: 1, avatar: true, speed: 26, intro: true, runChecks: true, scan: true, autoCheck: false,
  voice: false, predict: true, toured: false };
const TD_SPEEDS = [{ v: 44, name: 'Slow' }, { v: 26, name: 'Normal' }, { v: 14, name: 'Fast' }];
const TD_SPEAKER = { system: 'SYSTEM', link: 'Mira', reactor: 'Vera' };

let _tdBox = null;            // the box on screen: { host, dlg, plain, html, n, L, acc, timer, choices, busy }

/** The tutor settings, each checked: a bad stored value falls back to its default. */
function tdSettings() {
  let raw = {};
  try { raw = JSON.parse(localStorage.getItem(TD_KEY) || '{}') || {}; } catch (e) { raw = {}; }
  const s = Object.assign({}, TD_DEFAULTS);
  if (['system', 'link', 'reactor'].indexOf(raw.theme) !== -1) s.theme = raw.theme;
  if (Number.isInteger(raw.style) && raw.style >= 1 && raw.style <= 5) s.style = raw.style;
  if (TD_SPEEDS.some(x => x.v === raw.speed)) s.speed = raw.speed;
  ['avatar', 'intro', 'runChecks', 'scan', 'autoCheck', 'voice', 'predict', 'toured'].forEach(k => { if (typeof raw[k] === 'boolean') s[k] = raw[k]; });
  return s;
}

function tdSetSetting(key, value) {
  const s = tdSettings();
  s[key] = value;
  try { localStorage.setItem(TD_KEY, JSON.stringify(s)); } catch (e) { /* private mode */ }
  if (typeof feelSync === 'function') feelSync();
}

/* Which of the theme's five styles to draw. A miss in Awakened System uses
   its Red warning window; everything else is the style you picked. */
function _tdStyleIndex(theme, style, mood) {
  if (theme === 'system' && mood === 'fail') return 2;
  return Math.max(1, Math.min(5, style | 0)) - 1;
}

/* One style's markup with its avatar and speaker filled in -- or with no
   avatar at all, which is the showcase's standard layout. */
function _tdMarkup(theme, idx, avatarOn, name) {
  let m = (TD_STYLES[theme] || TD_STYLES.system)[idx] || TD_STYLES.system[0];
  if (!avatarOn) m = m.replace(/<div class="av">[\s\S]*?<\/div>/g, '');
  const esc = typeof escapeHTML === 'function' ? escapeHTML : (x => String(x));
  return m.split('{AV}').join(TD_AVATARS[theme] || '').split('{NAME}').join(esc(name || TD_SPEAKER[theme] || ''));
}

function _tdPlain(html) {
  const d = document.createElement('div');
  d.innerHTML = html;
  return (d.textContent || '').replace(/\s+/g, ' ').trim();
}

/* Where the box lives: over the code, inside the editor's own box, so it
   moves with the layout. Anywhere else (a Feel preview), fixed to the page. */
function _tdMount() {
  const ta = document.getElementById('editor-textarea');
  const host = document.createElement('div');
  // On a tour the box sits on the page, above the dimming (js/tutor-tour.js).
  const touring = typeof ttActive === 'function' && ttActive();
  if (!touring && ta && ta.parentElement) { ta.parentElement.appendChild(host); return host; }
  host.classList.add('td-fixed');
  document.body.appendChild(host);
  return host;
}

/* ── Reading along ──────────────────────────────────────────
   With the voice on, the line is read the way the description is
   (speech.js's read-along): the word being said lights, words already said
   step back dimmer. The voice starts with the typing, so it reads a copy of
   the line (_tdBox.along, the rich HTML marked up word by word) that goes into
   the box when the typing ends. Until then the typed text shows the same two
   states as .td-said / .td-now, found through each word's place in the line. */

/* raw (a textContent) index -> index in _tdPlain's collapsed, trimmed text. */
function _tdPlainMap(raw) {
  const map = new Array(raw.length + 1);
  let p = 0, started = false, ws = false;
  for (let i = 0; i < raw.length; i++) {
    map[i] = p;
    if (!/\s/.test(raw[i])) { p++; started = true; ws = false; }
    else if (started && !ws) { p++; ws = true; }
  }
  map[raw.length] = p;
  return map;
}

/* The word being said, as [start, end) in the typed text; null when not reading. */
function _tdSaying() {
  const b = _tdBox;
  if (!b || !b.along || typeof speechReadAlongNow !== 'function') return null;
  const now = speechReadAlongNow(b.along);
  const w = now && now.at >= 0 ? now.words[now.at] : null;
  if (!w || typeof w.raw !== 'number') return null;
  if (!b.plainAt) b.plainAt = _tdPlainMap(b.along.textContent || '');
  const end = Math.min(w.raw + w.rawLen, b.plainAt.length - 1);
  return [b.plainAt[w.raw], b.plainAt[end]];
}

/** Read the box's line aloud, along. force: even with the voice off. */
function tdSpeakBox(force) {
  const b = _tdBox;
  if (!b || typeof tvSpeakAlong !== 'function') return false;
  if (!force && !tdSettings().voice) return false;
  if (typeof tvAvailable === 'function' && !tvAvailable()) return false;
  const root = document.createElement('span');
  root.className = 'td-along';
  root.innerHTML = b.html;
  b.along = root;
  b.plainAt = null;
  const tw = b.n >= b.L ? b.dlg.querySelector('.tw') : null;
  if (tw) { tw.textContent = ''; tw.appendChild(root); }   // already typed: the copy takes the line's place now
  if (tvSpeakAlong(root, force)) return true;
  b.along = null;                 // nothing was said: the line stays as written
  if (tw) tw.innerHTML = b.html;
  return false;
}

function _tdPaint() {
  if (!_tdBox) return;
  const n = Math.max(0, _tdBox.n);
  const tw = _tdBox.dlg.querySelector('.tw'), gh = _tdBox.dlg.querySelector('.gh');
  if (gh) gh.textContent = _tdBox.plain.slice(n);
  if (!tw) return;
  const r = _tdSaying();
  if (!r) { tw.textContent = _tdBox.plain.slice(0, n); return; }
  const a = Math.min(n, r[0]), z = Math.min(n, r[1]);
  tw.textContent = '';
  [['td-said', 0, a], ['td-now', a, z]].forEach(([cls, from, to]) => {
    if (to <= from) return;
    const sp = document.createElement('span');
    sp.className = cls;
    sp.textContent = _tdBox.plain.slice(from, to);
    tw.appendChild(sp);
  });
  if (n > z) tw.appendChild(document.createTextNode(_tdBox.plain.slice(z, n)));
}

function _tdFinish() {
  if (!_tdBox) return;
  _tdBox.n = _tdBox.L;
  const tw = _tdBox.dlg.querySelector('.tw'), gh = _tdBox.dlg.querySelector('.gh');
  // The rich version (code, marked tokens) goes in once the typing is done --
  // the read-along copy when the voice is reading it, so it keeps its place.
  if (tw) {
    if (_tdBox.along) { tw.textContent = ''; tw.appendChild(_tdBox.along); }
    else tw.innerHTML = _tdBox.html;
  }
  if (gh) gh.textContent = '';
  _tdBox.dlg.classList.remove('typing');
  _tdBox.dlg.classList.add('done');
  if (_tdBox.timer) { clearInterval(_tdBox.timer); _tdBox.timer = null; }
  const box = _tdBox.dlg.querySelector('.ops');
  if (!box) return;
  const num = box.hasAttribute('data-num');
  box.textContent = '';
  (_tdBox.choices || []).forEach((c, j) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'op';
    b.dataset.j = j;
    if (num) { const i = document.createElement('b'); i.textContent = j + 1; b.append(i); }
    b.append(c.label);
    box.append(b);
  });
}

/**
 * Say something. Replaces whatever the tutor was saying.
 * @param o { mood:'info'|'pass'|'fail'|'clear', html, choices:[{label, run}], avoid: DOMRect|null, name? }
 */
function tdSay(o) {
  // On a tour, words that are not the tour's hold it and offer to continue it.
  if (typeof ttDecorate === 'function') o = ttDecorate(o) || o;
  tdClose();
  const s = tdSettings();
  const host = _tdMount();
  host.className = 'td-host th-' + s.theme + (host.classList.contains('td-fixed') ? ' td-fixed' : '')
    + ' td-mood-' + (o.mood || 'info');
  host.setAttribute('role', 'status');
  host.setAttribute('aria-live', 'polite');
  const canSpeak = typeof tvAvailable === 'function' && tvAvailable();
  host.innerHTML = '<button type="button" class="td-x" aria-label="Close" title="Close (Esc)">×</button>'
    + (canSpeak ? '<button type="button" class="td-voice' + (s.voice ? ' is-on' : '') + '" aria-pressed="' + !!s.voice + '"'
      + ' aria-label="Voice" title="' + (s.voice ? 'Voice on: click to mute' : 'Voice off: click to hear me') + '"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg></button>' : '')
    + _tdMarkup(s.theme, _tdStyleIndex(s.theme, s.style, o.mood), s.avatar, o.name);
  const dlg = host.querySelector('.dlg');
  if (!dlg) { host.remove(); return; }
  dlg.classList.add('typing');

  if (o.avoid && host.parentElement && !host.classList.contains('td-fixed')) {
    const pane = host.parentElement.getBoundingClientRect();
    const mid = (o.avoid.top + o.avoid.bottom) / 2;
    if (mid > pane.top + pane.height / 2) host.classList.add('td-top');
  } else if (o.avoid && host.classList.contains('td-fixed') && typeof innerHeight === 'number' && o.avoid.bottom > innerHeight - 260) {
    host.classList.add('td-top');   // on the page: off the bottom when what it shows is down there
  }

  const html = String(o.html || '');
  const plain = _tdPlain(html);
  _tdBox = { host, dlg, html, plain, n: -8, L: plain.length, acc: 0, choices: o.choices || [], busy: false, timer: null, tour: !!o.tour,
    along: null, plainAt: null };
  _tdPaint();
  tdSpeakBox();

  host.addEventListener('click', (e) => {
    if (!_tdBox || _tdBox.host !== host) return;
    if (e.target.closest('.td-x')) { tdClose(); return; }
    const vb = e.target.closest('.td-voice');
    if (vb) {
      const on = !tdSettings().voice;
      if (typeof tvSetVoice === 'function') tvSetVoice(on);
      vb.classList.toggle('is-on', on);
      vb.setAttribute('aria-pressed', String(on));
      vb.title = on ? 'Voice on: click to mute' : 'Voice off: click to hear me';
      return;
    }
    if (e.target.closest('.tx')) { if (_tdBox.n < _tdBox.L) _tdFinish(); return; }
    const b = e.target.closest('.op');
    if (b && !_tdBox.busy) {
      _tdBox.busy = true;
      const j = +b.dataset.j;
      host.querySelectorAll('.op').forEach((x, i) => x.classList.add(i === j ? 'on' : 'off'));
      const c = _tdBox.choices[j];
      setTimeout(() => {
        if (!_tdBox || _tdBox.host !== host) return;
        if (c && typeof c.run === 'function') c.run();
        else tdClose();
      }, 420);
    }
  });

  const sp = s.speed;
  _tdBox.timer = setInterval(() => {
    if (!_tdBox || _tdBox.host !== host) return;
    _tdBox.acc += 20;
    if (_tdBox.acc < sp) return;
    const step = Math.floor(_tdBox.acc / sp);
    _tdBox.acc %= sp;
    _tdBox.n = Math.min(_tdBox.L, _tdBox.n + step);
    if (_tdBox.n >= _tdBox.L) _tdFinish(); else if (_tdBox.n > 0) _tdPaint();
  }, 20);
}

function tdClose() {
  if (typeof tvStop === 'function') tvStop();
  if (!_tdBox) return;
  if (_tdBox.timer) clearInterval(_tdBox.timer);
  if (_tdBox.host && _tdBox.host.parentElement) _tdBox.host.remove();
  _tdBox = null;
}

function tdIsOpen() { return !!_tdBox; }

// Esc, or a click in the code, puts it away: the tutor never holds the keyboard.
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && _tdBox) tdClose(); });
  document.addEventListener('mousedown', (e) => {
    // A tour's stop stays up: Ctrl+Space asks for a click into the code.
    if (_tdBox && !_tdBox.tour && e.target && e.target.id === 'editor-textarea') tdClose();
  });
}

/* ── Feel panel: the Tutor page ───────────────────────────── */

function tdPreview() {
  tdSay({ mood: 'pass', html: 'This is how I\'ll talk to you. <b>Good</b>, that line is right. Still incomplete, though: there\'s more.',
          choices: [{ label: 'Got it', run: tdClose }] });
}

function tdPick(key, value) {
  tdSetSetting(key, value);
  if (key === 'theme' || key === 'style' || key === 'avatar' || key === 'speed') tdPreview();
  if (key === 'autoCheck' && typeof gtSetAuto === 'function') gtSetAuto(value);
  if (key === 'voice' && typeof tvSetVoice === 'function') tvSetVoice(value);   // off stops it now; on reads the line on screen   // the Tasks tab's switch, and a check now
}

function tdFeelRows() {
  if (typeof _feelOpt !== 'function' || typeof TD_STYLES === 'undefined') return '';
  const s = tdSettings();
  const onOff = (key, name, onHint, offHint) => _feelOpt({ name, hint: s[key] ? onHint : offHint, on: s[key],
    title: name + ' (click to switch)', onclick: "tdPick('" + key + "', " + !s[key] + ')' });
  return '<div class="feel-sub">Theme</div>'
    + ['system', 'link', 'reactor'].map(t => _feelOpt({ name: TD_THEME_NAMES[t], on: s.theme === t,
        hint: t === 'system' ? 'the system window, red on a miss' : t === 'link' ? 'bright panels' : 'dark glass',
        title: 'Use the ' + TD_THEME_NAMES[t] + ' dialogue (shows a sample)', onclick: "tdPick('theme', '" + t + "')" })).join('')
    + '<div class="feel-sub">Style</div>'
    + TD_STYLE_NAMES[s.theme].map((x, i) => _feelOpt({ name: (i + 1) + ' ' + x.name, hint: x.hint, on: s.style === i + 1,
        title: x.hint + ' (shows a sample)', onclick: "tdPick('style', " + (i + 1) + ')' })).join('')
    + '<div class="feel-sub">Typing</div>'
    + TD_SPEEDS.map(x => _feelOpt({ name: x.name, on: s.speed === x.v, title: x.name + ' typing (shows a sample)',
        onclick: "tdPick('speed', " + x.v + ')' })).join('')
    + '<div class="feel-sub">Tutor</div>'
    + onOff('avatar', 'Avatar', 'the speaker\'s picture beside the box', 'the box alone')
    + onOff('intro', 'Greeting', 'says what the level is when it opens', 'quiet until you check')
    + onOff('runChecks', 'Run Code checks tasks', 'a run also checks the current task', 'only Check Code checks tasks')
    + onOff('autoCheck', 'Auto-check tasks', 'a pause in your typing checks the current task', 'only when you check')
    + onOff('predict', 'Predict first', 'Show me asks what a line will do before showing it', 'Show me shows it straight away')
    + onOff('scan', 'Scan animation', 'a sweep over the lines being checked', 'no sweep')
    + (typeof tvFeelRows === 'function' ? tvFeelRows(s, onOff) : '')
    + (typeof ttStart === 'function' ? '<div class="feel-sub">Tour</div>'
      + _feelOpt({ name: 'Take the tour', hint: 'a walk through a level\'s buttons, one real click at a time',
        title: 'Start the tour (on a level)', onclick: 'ttStart()' }) : '');
}
