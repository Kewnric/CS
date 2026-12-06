/* test-tutor-voice.js -- the tutor's voice (js/tutor-voice.js) and where it is wired:
   the tutor box (js/tutor-dialog.js), the Tasks tab (js/guided-tasks.js), and the
   description's reader it speaks through (js/speech.js): the same voice, pitch and
   speed (ssp.speech), and the same read-along -- each word lights as it is said
   and steps back dimmer once said.
     node tools/test-tutor-voice.js
   The browser's speech is faked: it records what it was asked to say, and a test
   plays the engine's word boundaries and its end. The page is tools/mini-dom.js. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { makeDocument, NodeFilter } = require('./mini-dom');

const ROOT = path.join(__dirname, '..');
const store = {};
const spoken = [];
let cancels = 0;
let ticks = [];
const document = makeDocument();

const VOICES = [
  { name: 'Zeta FR', lang: 'fr-FR', voiceURI: 'zeta' },
  { name: 'Alice', lang: 'en-GB', voiceURI: 'alice' },
  { name: 'Microsoft Rosa Online (Natural) - English (Philippines)', lang: 'en-PH', voiceURI: 'rosa' },
  { name: 'Bob', lang: 'en-US', voiceURI: 'bob', default: true }
];

const sb = {
  console, setTimeout: () => 0, clearTimeout: () => {},
  setInterval: (f) => { ticks.push(f); return ticks.length; }, clearInterval: (id) => { if (id) ticks[id - 1] = null; },
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  document, NodeFilter,
  DOMParser: function () { this.parseFromString = (s) => { const b = document.createElement('body'); b.innerHTML = s; return { body: b, createTextNode: t => document.createTextNode(t) }; }; },
  escapeHTML: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  state: {},
  SpeechSynthesisUtterance: function (t) { this.text = t; },
  speechSynthesis: {
    speak(u) { spoken.push(u); }, cancel() { cancels++; },
    getVoices: () => VOICES, addEventListener() {}, speaking: false
  }
};
sb.window = sb;
vm.createContext(sb);
['js/speech.js', 'js/tutor-dialog-styles.js', 'js/tutor-dialog.js', 'js/tutor-voice.js', 'js/guided-tasks-engine.js', 'js/guided-tasks.js'].forEach(f => {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), sb, { filename: f });
});
const run = (s) => vm.runInContext(s, sb);

let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message); }
  // Nothing carries into the next test: the box shut, the reader stopped.
  try { run('tdClose(); speechStop()'); } catch (e) { /* not loaded */ }
}
function eq(a, b, what) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error((what || 'value') + ': expected ' + y + ', got ' + x);
}
const has = (s, w, what) => { if (String(s).indexOf(w) === -1) throw new Error((what || 'text') + ' has no "' + w + '": ' + String(s).replace(/data:image[^"]*/g, 'data:...').slice(0, 300)); };
const voiceOn = (on) => { store['ssp.tutor'] = JSON.stringify({ voice: on }); };
const last = () => spoken[spoken.length - 1];
/* The engine reaching a word: its charIndex in the text it was handed. */
const reach = (u, word) => {
  const at = u.text.indexOf(word);
  if (at < 0) throw new Error('"' + word + '" is not in what was said: ' + u.text);
  u.onboundary({ name: 'word', charIndex: at });
};
const tw = () => run('_tdBox').dlg.querySelector('.tw');
const tick = () => { const f = ticks[ticks.length - 1]; if (f) f(); };
const typeTo = (n) => { for (let i = 0; i < 500 && run('_tdBox') && run('_tdBox.n') < n; i++) tick(); };
const finish = () => typeTo(run('_tdBox.L'));
const words = (host) => host.querySelectorAll('.rp-w');
const wordEl = (host, text) => words(host).find(w => w.textContent === text);
const desc = (html) => { const d = document.createElement('div'); d.innerHTML = html; document.body.appendChild(d); return d; };

test('speakable reads code aloud', () => {
  eq(run("tvSpeakable('temp->data = data;')"), 'temp arrow data = data');
  const a = run("tvSpeakable('if (p != NULL && *p == 0)')");
  ['not equal to', ' and ', 'star p', 'equals'].forEach(w => has(a, w));
  const b = run("tvSpeakable('printf(\"%d\\\\n\", x);')");
  has(b, 'percent d'); has(b, 'newline');
  has(run("tvSpeakable('(*p).data')"), 'star p dot data');
  has(run("tvSpeakable('scanf(\"%d\", &n);')"), 'address of n');
});

test('speaks only when on, and a new line cancels the old', () => {
  spoken.length = 0; cancels = 0;
  voiceOn(false);
  run("tvSpeak('Good.')");
  eq(spoken.length, 0, 'off: silent');
  voiceOn(true);
  run("tvSpeak('One.'); tvSpeak('Two.')");
  eq(spoken.map(u => u.text), ['One.', 'Two.'], 'spoken');
  if (cancels < 2) throw new Error('each line should cancel the one before it, cancels: ' + cancels);
  voiceOn(false);
  spoken.length = 0;
  run("tvSpeak('Asked for.', true)");
  eq(spoken.length, 1, 'a direct request speaks even when the voice is off');
});

test('the voice is the description\'s: its voice, pitch, speed and volume (ssp.speech)', () => {
  store['ssp.speech'] = JSON.stringify({ voiceURI: 'bob', pitch: 1.4, rate: 1.3, volume: 0.8 });
  voiceOn(true);
  spoken.length = 0;
  run("tvSpeak('Hi.')");
  const u = last();
  eq([u.voice && u.voice.voiceURI, u.pitch, u.rate, u.volume], ['bob', 1.4, 1.3, 0.8], 'tutor');
  const d = desc('<p>The description.</p>');
  sb._d = d;
  run('speakElementAlong(_d)');
  const v = last();
  eq([v.voice && v.voice.voiceURI, v.pitch, v.rate], [u.voice.voiceURI, u.pitch, u.rate], 'description and tutor alike');
  run("tdSay({ mood: 'info', html: 'Hello there.' })");
  eq(last().voice && last().voice.voiceURI, 'bob', 'the box');
  d.remove();
  delete store['ssp.speech'];
});

test('nobody chose a voice: the tutor gets the description\'s default too (Rosa)', () => {
  delete store['ssp.speech'];
  spoken.length = 0;
  run("tvSpeak('Hi.', true)");
  eq(last().voice && last().voice.voiceURI, 'rosa', 'voice');
});

test('the box reads along: the word being said lights, said words dim, while it types', () => {
  voiceOn(true);
  spoken.length = 0;
  run("tdSay({ mood: 'pass', html: 'Good, <code>temp</code> is ready.' })");
  eq(spoken.length, 1, 'spoken once');
  const u = last();
  eq(u.text, 'Good, temp is ready.', 'what is said');
  typeTo(14);                            // "Good, temp is " is on screen, "ready." is not
  reach(u, 'is ');
  tick();
  const said = tw().querySelector('.td-said'), now = tw().querySelector('.td-now');
  if (!said || !now) throw new Error('no said/now while typing: ' + tw().innerHTML);
  eq([said.textContent, now.textContent], ['Good, temp ', 'is'], 'said, now');
  if (tw().textContent.indexOf('ready') !== -1 && run('_tdBox.n') < 15) throw new Error('typed ahead: ' + tw().textContent);
});

test('when the typing ends the line keeps its place in the reading, then goes back as written', () => {
  voiceOn(true);
  spoken.length = 0;
  run("tdSay({ mood: 'pass', html: 'Good, <code>temp</code> is ready.' })");
  const u = last();
  reach(u, 'is ');
  finish();
  const box = tw();
  const code = box.querySelector('code');
  if (!code) throw new Error('the rich line (code) did not go in: ' + box.innerHTML);
  if (!code.classList.contains('is-said')) throw new Error('code said before "is" is not dimmed: ' + box.innerHTML);
  if (!wordEl(box, 'Good,').classList.contains('is-said')) throw new Error('"Good," not dimmed');
  if (!wordEl(box, 'is').classList.contains('is-now')) throw new Error('"is" not lit');
  if (wordEl(box, 'ready.').classList.contains('is-said')) throw new Error('"ready." dimmed before it was said');
  reach(u, 'ready');
  if (!wordEl(box, 'is').classList.contains('is-said')) throw new Error('"is" not dimmed once passed');
  u.onend();
  eq(box.textContent, 'Good, temp is ready.', 'text');
  eq(words(box).length, 0, 'read-along markup left behind');
  has(box.innerHTML, '<code>temp</code>', 'as written');
});

test('the voice ending mid-typing: the rest types plain', () => {
  voiceOn(true);
  spoken.length = 0;
  run("tdSay({ mood: 'info', html: 'One two three four five six seven.' })");
  const u = last();
  typeTo(10);
  reach(u, 'two');
  tick();
  if (!tw().querySelector('.td-said')) throw new Error('no dimming while reading');
  u.onend();
  tick();
  if (tw().querySelector('.td-said') || tw().querySelector('.td-now')) throw new Error('still dimmed after the voice ended: ' + tw().innerHTML);
  finish();
  eq(tw().textContent, 'One two three four five six seven.', 'typed out');
});

test('voice off: nothing said, the box types and shows the line as before', () => {
  voiceOn(false);
  spoken.length = 0;
  run("tdSay({ mood: 'info', html: 'Good, <code>temp</code> is ready.' })");
  typeTo(8);
  if (tw().querySelector('.td-said')) throw new Error('dimmed with the voice off');
  finish();
  eq(spoken.length, 0, 'spoken');
  eq(tw().innerHTML, 'Good, <code>temp</code> is ready.', 'line');
});

test('prose code in the box is said as words, and still lights the right word', () => {
  voiceOn(true);
  spoken.length = 0;
  run("tdSay({ mood: 'fail', html: 'Set temp->next = NULL; first.' })");
  const u = last();
  has(u.text, 'temp arrow next', 'said');
  has(u.text, 'null', 'said');
  finish();
  reach(u, 'arrow');
  if (!wordEl(tw(), 'temp->next').classList.contains('is-now')) throw new Error('"temp->next" not lit: ' + tw().innerHTML);
  reach(u, 'first');
  if (!wordEl(tw(), 'first.').classList.contains('is-now')) throw new Error('"first." not lit');
});

test('turning the voice on reads the line already on screen, along', () => {
  voiceOn(false);
  spoken.length = 0;
  run("tdSay({ mood: 'info', html: 'Already <b>here</b>.' })");
  finish();
  run('tvSetVoice(true)');
  eq(spoken.length, 1, 'spoken');
  reach(last(), 'here');
  const b = tw().querySelector('b');
  if (!b || !b.querySelector('.rp-w') || !b.querySelector('.rp-w').classList.contains('is-now')) throw new Error('"here" not lit: ' + tw().innerHTML);
  run('tvSetVoice(false)');
  eq(words(tw()).length, 0, 'off puts the line back');
  has(tw().innerHTML, '<b>here</b>', 'as written');
});

test('tdClose stops the tutor\'s voice, and only the tutor\'s', () => {
  voiceOn(true);
  run("tdSay({ mood: 'info', html: 'Talking.' })");
  let c = cancels;
  run('tdClose()');
  if (cancels <= c) throw new Error('tdClose did not stop the tutor');
  // The description is being read; the tutor is silent: its lines must not stop it.
  voiceOn(false);
  const d = desc('<p>Read me to the end.</p>');
  sb._d = d;
  run('speakElementAlong(_d)');
  c = cancels;
  run("tdSay({ mood: 'info', html: 'A quiet line.' }); tdClose()");
  eq(cancels, c, 'cancels');
  if (!d.classList.contains('rp-reading')) throw new Error('the description stopped reading along');
  run('speechStop()');
  d.remove();
});

test('a reading\'s late end does not undo the next one', () => {
  const a = desc('<p>First text.</p>'), b = desc('<p>Second text.</p>');
  sb._a = a; sb._b = b;
  run('speakElementAlong(_a)');
  const ua = last();
  run('speakElementAlong(_b)');
  ua.onend();                       // the browser reports the cancelled one afterwards
  if (!b.classList.contains('rp-reading')) throw new Error('the second reading was undone');
  eq(words(b).length, 2, 'its words');
  eq(words(a).length, 0, 'the first put back');
  run('speechStop()');
  a.remove(); b.remove();
});

test('read-along: no doubled spaces, so a charIndex lands on its word', () => {
  const d = desc('<p>One</p><p> two</p><b>three</b> <i>four</i>');
  sb._d = d;
  run('speakElementAlong(_d)');
  const u = last();
  if (/\s\s/.test(u.text)) throw new Error('doubled space in "' + u.text + '"');
  has(u.text, 'three four', 'a space between two inline elements');
  reach(u, 'two');
  if (!wordEl(d, 'two').classList.contains('is-now')) throw new Error('"two" not lit');
  reach(u, 'four');
  if (!wordEl(d, 'four').classList.contains('is-now')) throw new Error('"four" not lit');
  run('speechStop()');
  d.remove();
});

test('read-along: a word the voice skips still dims when it is passed', () => {
  const d = desc('<p>one — two three</p>');
  sb._d = d;
  run('speakElementAlong(_d)');
  const u = last();
  reach(u, 'one');
  reach(u, 'two');
  if (!wordEl(d, '—').classList.contains('is-said')) throw new Error('the dash was skipped and left bright');
  run('speechStop()');
  d.remove();
});

test('the box has a voice button when speech is available', () => {
  run("tdSay({ mood: 'info', html: 'Hello.' })");
  has(run('_tdBox.host').innerHTML, 'td-voice', 'box');
});

test('the settings validate', () => {
  store['ssp.tutor'] = JSON.stringify({ voice: 'yes' });
  eq(run('tdSettings().voice'), false, 'fallback');
  store['ssp.tutor'] = JSON.stringify({ voice: true, predict: false, toured: true });
  const t = run('tdSettings()');
  eq([t.voice, t.predict, t.toured], [true, false, true], 'kept');
  if ('voiceName' in t || 'voiceRate' in t) throw new Error('the tutor keeps a voice of its own: ' + JSON.stringify(t));
  delete store['ssp.tutor'];
});

test('Feel rows: Voice, and the reading voice is Read aloud\'s', () => {
  voiceOn(true);
  sb._feelOpt = (o) => '<row onclick="' + o.onclick + '">' + o.name + ' | ' + (o.hint || '') + '</row>';
  const rows = run('tdFeelRows()');
  delete sb._feelOpt;
  has(rows, '>Voice', 'Tutor page');
  has(rows, 'openSpeechPanel()', 'a row that opens Read aloud');
  has(rows, 'Rosa', 'the voice in use is named');
  if (rows.indexOf('Alice') !== -1) throw new Error('a voice list of its own');
  voiceOn(false);
});

test('no speechSynthesis: unavailable, no throw, no buttons', () => {
  const real = sb.speechSynthesis;
  delete sb.speechSynthesis;
  try {
    eq(run('tvAvailable()'), false, 'available');
    voiceOn(true);
    run("tvSpeak('Hello.'); tvStop()");
    run("tdSay({ mood: 'info', html: 'Hello.' })");
    if (run('_tdBox.host').innerHTML.indexOf('td-voice') !== -1) throw new Error('a voice button with no voice');
    finish();
    eq(tw().innerHTML, 'Hello.', 'line');
    run('tdClose()');
  } finally { sb.speechSynthesis = real; voiceOn(false); }
});

test('the current task row has a speaker button that reads the task', () => {
  sb.state.activeChallenge = { id: 'c1', title: 'Level' };
  sb.state.activeVariant = { id: 'v1', taskSettings: {}, tasks: [
    { id: 't1', title: 'Declare temp', instruction: 'Write <code>LinkedList temp;</code>', checks: [{ kind: 'has', text: 'LinkedList temp;' }] }] };
  sb.state.userFiles = [{ name: 'main', ext: '.c', userCode: '' }];
  run('gtReset()');
  has(run('gtTabHtml()'), "tvReadTask('t1')", 'Tasks tab');
  voiceOn(false);
  spoken.length = 0;
  run("tvReadTask('t1')");
  eq(spoken.length, 1, 'read even with the voice off: it was asked for');
  has(spoken[0].text, 'Declare temp');
  has(spoken[0].text, 'LinkedList temp');
  eq(spoken[0].voice && spoken[0].voice.voiceURI, 'rosa', 'in the reading voice');
});

console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
process.exit(failed ? 1 : 0);
