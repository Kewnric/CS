/* ============================================================
   TUTOR-VOICE.JS — the tutor reads aloud
   ------------------------------------------------------------
   With Voice on (the Feel panel's Tutor page, or the speaker button on the
   tutor's box), every line the tutor says is read aloud as it types, and so
   is a task when the tutor reads it out. The Tasks tab's "Read it" button
   reads the current task whether the voice is on or not: it was asked for.

   It is the browser's own speech (speechSynthesis): free, offline on most
   systems, nothing sent anywhere. Code is read as words -- "temp arrow data",
   "p not equal to null" -- and the punctuation a voice would spell out
   (; { }) is left out. A new line cancels the one before it; closing the box
   stops it. Settings ride in ssp.tutor: voice, voiceName ('' = the
   browser's default), voiceRate (0.85, 1 or 1.2).
   Tests: node tools/test-tutor-voice.js
   ============================================================ */

const TV_RATES = [{ v: 0.85, name: 'Slow' }, { v: 1, name: 'Normal' }, { v: 1.2, name: 'Fast' }];

function tvAvailable() {
  return typeof speechSynthesis !== 'undefined' && !!speechSynthesis && typeof speechSynthesis.speak === 'function'
    && typeof SpeechSynthesisUtterance === 'function';
}

/** Code and symbols as words a voice reads well. */
function tvSpeakable(text) {
  let s = String(text == null ? '' : text);
  s = s.replace(/\\n/g, ' newline ')
    .replace(/%(l?[a-z])/g, ' percent $1 ')
    .replace(/->/g, ' arrow ')
    .replace(/==/g, ' equals ')
    .replace(/!=/g, ' not equal to ')
    .replace(/<=/g, ' at most ')
    .replace(/>=/g, ' at least ')
    .replace(/&&/g, ' and ')
    .replace(/\|\|/g, ' or ')
    .replace(/\+\+/g, ' plus plus ')
    .replace(/--(?=\s|$|[;)\]A-Za-z_])/g, ' minus minus ')
    .replace(/(^|[\s(,=!])\*(?=[A-Za-z_(])/g, '$1 star ')
    .replace(/(^|[\s(,=])&(?=[A-Za-z_])/g, '$1 address of ')
    .replace(/([A-Za-z0-9_)\]])\.(?=[A-Za-z_])/g, '$1 dot ')
    .replace(/\bNULL\b/g, 'null')
    .replace(/[;{}()]/g, ' ');           // a voice spells brackets out; the words carry it
  return s.replace(/\s+/g, ' ').trim();
}

/** The browser's voices, English ones first: [{ name, lang }]. */
function tvVoices() {
  if (!tvAvailable()) return [];
  let list = [];
  try { list = speechSynthesis.getVoices() || []; } catch (e) { list = []; }
  const en = (v) => /^en\b|^en-/i.test(v.lang || '') ? 0 : 1;
  return list.map(v => ({ name: String(v.name || ''), lang: String(v.lang || '') }))
    .sort((a, b) => en(a) - en(b) || a.name.localeCompare(b.name));
}

function _tvVoiceNamed(name) {
  if (!name || !tvAvailable()) return null;
  try { return (speechSynthesis.getVoices() || []).find(v => v.name === name) || null; } catch (e) { return null; }
}

/** Say it. force: read even with the voice off (the user pressed Read it). */
function tvSpeak(text, force) {
  if (!tvAvailable()) return;
  const s = typeof tdSettings === 'function' ? tdSettings() : { voice: false, voiceRate: 1, voiceName: '' };
  if (!force && !s.voice) return;
  const words = tvSpeakable(text);
  if (!words) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(words);
    u.rate = s.voiceRate || 1;
    const v = _tvVoiceNamed(s.voiceName);
    if (v) { u.voice = v; if (v.lang) u.lang = v.lang; }
    speechSynthesis.speak(u);
  } catch (e) { /* a browser that refuses: stay quiet */ }
}

function tvStop() {
  if (!tvAvailable()) return;
  try { speechSynthesis.cancel(); } catch (e) { /* nothing playing */ }
}

/** The switch: the box's speaker button and the Feel row. On reads the line on screen. */
function tvSetVoice(on) {
  if (typeof tdSetSetting === 'function') tdSetSetting('voice', !!on);
  if (!on) { tvStop(); return; }
  if (typeof _tdBox !== 'undefined' && _tdBox && _tdBox.plain) tvSpeak(_tdBox.plain);
}

function tvPickVoice(i) {
  const v = tvVoices()[i];
  if (typeof tdSetSetting === 'function') tdSetSetting('voiceName', v ? v.name : '');
  tvSpeak('This is my voice.', true);
}

function tvPickRate(r) {
  if (typeof tdSetSetting === 'function') tdSetSetting('voiceRate', r);
  tvSpeak('This is how fast I talk.', true);
}

/** The Tasks tab's Read it: the task's number, title and instruction. */
function tvReadTask(id) {
  const tasks = typeof _gtTasks === 'function' ? _gtTasks() : [];
  const i = tasks.findIndex(t => t.id === id);
  if (i < 0) return;
  const t = tasks[i];
  const plain = (h) => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  tvSpeak('Task ' + (i + 1) + '. ' + plain(t.title) + '. ' + plain(t.instruction), true);
}

/** The Feel panel's Voice rows (inside the Tutor page). */
function tvFeelRows(s, onOff) {
  if (typeof _feelOpt !== 'function') return '';
  if (!tvAvailable()) return '<div class="feel-sub">Voice</div>' + _feelOpt({ name: 'Voice', hint: 'this browser has no speech', on: false, title: 'Not available here', onclick: '' });
  let h = '<div class="feel-sub">Voice</div>' + onOff('voice', 'Voice', 'reads the tutor and the tasks aloud', 'silent');
  if (!s.voice) return h;
  const voices = tvVoices().slice(0, 8);
  h += _feelOpt({ name: 'Default voice', on: !s.voiceName, title: 'The browser\'s own voice', onclick: 'tvPickVoice(-1)' });
  h += voices.map((v, i) => _feelOpt({ name: v.name, hint: v.lang, on: s.voiceName === v.name, title: 'Use ' + v.name, onclick: 'tvPickVoice(' + i + ')' })).join('');
  h += TV_RATES.map(r => _feelOpt({ name: r.name, on: s.voiceRate === r.v, title: r.name + ' speech', onclick: 'tvPickRate(' + r.v + ')' })).join('');
  return h;
}
