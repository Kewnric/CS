/* ============================================================
   TUTOR-VOICE.JS — the tutor reads aloud
   ------------------------------------------------------------
   With Voice on (the Feel panel's Tutor page, or the speaker button on the
   tutor's box), every line the tutor says is read aloud as it types, and so
   is a task when the tutor reads it out. The Tasks tab's "Read it" button
   reads the current task whether the voice is on or not: it was asked for.

   It speaks through the description's reader (js/speech.js), so it is the
   same voice, pitch, speed and volume as Read aloud (ssp.speech; nobody
   choosing means the same default, Rosa where installed), and the box reads
   along the same way: the word being said lights, words already said step
   back dimmer, and the line is put back as written when the voice ends.
   The tutor keeps only the switch (`voice` in ssp.tutor); the Tutor page's
   "Reading voice" row opens Read aloud's own panel.

   Code is read as words -- "temp arrow data", "p not equal to null": <code>
   by speech.js's code reader, code written in a sentence by tvSpeakable. A
   new line cancels the one before it; closing the box stops it, but never a
   reading that is not the tutor's (the description's).
   Tests: node tools/test-tutor-voice.js
   ============================================================ */

let _tvOwn = 0;               // the tutor's utterance while it is speaking (a number), else 0
let _tvSeq = 0;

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

function _tvOn(force) {
  if (!tvAvailable()) return false;
  const s = typeof tdSettings === 'function' ? tdSettings() : { voice: false };
  return !!(force || s.voice);
}

/* Each utterance the tutor starts is numbered; its end clears the mark only
   if it is still the tutor's latest. */
function _tvStart(go) {
  const me = ++_tvSeq;
  let ok = false;
  try { ok = !!go(() => { if (_tvOwn === me) _tvOwn = 0; }); } catch (e) { ok = false; }   // a browser that refuses: stay quiet
  if (ok) _tvOwn = me;
  return ok;
}

/** Say it. force: read even with the voice off (the user pressed Read it). */
function tvSpeak(text, force) {
  if (!_tvOn(force) || typeof speak !== 'function') return false;
  const words = tvSpeakable(text);
  if (!words) return false;
  return _tvStart(end => speak(words, { onend: end }));
}

/** Say the tutor's line from its element, lighting each word as it is said
    (speech.js's read-along). root may still be off screen. */
function tvSpeakAlong(root, force) {
  if (!root || !_tvOn(force) || typeof speakElementAlong !== 'function') return false;
  return _tvStart(end => speakElementAlong(root, { say: tvSpeakable, onend: end }));
}

/** Stop the tutor. Only the tutor: a description being read keeps going. */
function tvStop() {
  if (!_tvOwn) return;
  _tvOwn = 0;
  if (typeof speechStop === 'function') { speechStop(); return; }
  try { speechSynthesis.cancel(); } catch (e) { /* nothing playing */ }
}

/** The switch: the box's speaker button and the Feel row. On reads the line on screen. */
function tvSetVoice(on) {
  if (typeof tdSetSetting === 'function') tdSetSetting('voice', !!on);
  if (!on) { tvStop(); return; }
  if (typeof tdSpeakBox === 'function') tdSpeakBox();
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

/** The voice Read aloud uses now, shortened for a row: "Rosa Online (Natural)". */
function _tvVoiceLabel() {
  const v = typeof speechActiveVoice === 'function' ? speechActiveVoice() : null;
  if (!v || !v.name) return 'the browser\'s voice';
  return String(v.name).replace(/^Microsoft\s+/i, '').replace(/\s+-\s+.*$/, '');
}

/** The Feel panel's Voice rows (inside the Tutor page). */
function tvFeelRows(s, onOff) {
  if (typeof _feelOpt !== 'function') return '';
  if (!tvAvailable()) return '<div class="feel-sub">Voice</div>' + _feelOpt({ name: 'Voice', hint: 'this browser has no speech', on: false, title: 'Not available here', onclick: '' });
  let h = '<div class="feel-sub">Voice</div>' + onOff('voice', 'Voice', 'reads the tutor and the tasks aloud', 'silent');
  if (!s.voice || typeof openSpeechPanel !== 'function') return h;
  h += _feelOpt({ name: 'Reading voice', hint: _tvVoiceLabel() + ', as Read aloud',
    title: 'The voice, pitch and speed the description reads with (opens Read Aloud)', onclick: 'openSpeechPanel()' });
  return h;
}
