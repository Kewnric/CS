/* test-tutor-voice.js -- the tutor's voice (js/tutor-voice.js) and where it is wired:
   the tutor box (js/tutor-dialog.js) and the Tasks tab (js/guided-tasks.js).
     node tools/test-tutor-voice.js
   The browser's speech is faked: it only records what it was asked to say. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const store = {};
const spoken = [];
let cancels = 0;

/* Just enough DOM for tdSay: a host whose .dlg exists, and a div whose
   textContent is its HTML without the tags. */
function fakeEl() {
  const e = {
    _h: '', style: {}, dataset: {}, parentElement: null,
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, contains(c) { return this._s.has(c); }, toggle() {} },
    set innerHTML(v) { this._h = String(v); }, get innerHTML() { return this._h; },
    get textContent() { return this._h.replace(/<[^>]*>/g, ''); }, set textContent(v) { this._h = String(v); },
    querySelector(sel) { return sel === '.dlg' ? (this._dlg = this._dlg || fakeEl()) : null; },
    querySelectorAll() { return []; }, addEventListener() {}, setAttribute() {}, hasAttribute() { return false; },
    remove() {}, appendChild() {}, append() {}
  };
  return e;
}

const sb = {
  console, setTimeout, clearTimeout, setInterval: () => 1, clearInterval: () => {},
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {},
    createElement: () => fakeEl(), body: { appendChild() {} } },
  escapeHTML: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  state: {},
  SpeechSynthesisUtterance: function (t) { this.text = t; },
  speechSynthesis: {
    speak(u) { spoken.push(u); }, cancel() { cancels++; },
    getVoices: () => [{ name: 'Zeta FR', lang: 'fr-FR' }, { name: 'Alice', lang: 'en-GB' }, { name: 'Bob', lang: 'en-US' }]
  },
  window: {}
};
sb.window = sb;
vm.createContext(sb);
['js/tutor-dialog-styles.js', 'js/tutor-dialog.js', 'js/tutor-voice.js', 'js/guided-tasks-engine.js', 'js/guided-tasks.js'].forEach(f => {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), sb, { filename: f });
});
const run = (s) => vm.runInContext(s, sb);

let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b, what) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error((what || 'value') + ': expected ' + y + ', got ' + x);
}
const has = (s, w, what) => { if (String(s).indexOf(w) === -1) throw new Error((what || 'text') + ' has no "' + w + '": ' + String(s).replace(/data:image[^"]*/g, 'data:...').slice(0, 300)); };
const voiceOn = (on) => { store['ssp.tutor'] = JSON.stringify({ voice: on }); };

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
  run("tvSpeak('Forced.', true)");
  voiceOn(false);
  spoken.length = 0;
  run("tvSpeak('Asked for.', true)");
  eq(spoken.length, 1, 'a direct request speaks even when the voice is off');
});

test('the chosen voice and speed are used', () => {
  spoken.length = 0;
  store['ssp.tutor'] = JSON.stringify({ voice: true, voiceName: 'Bob', voiceRate: 1.2 });
  run("tvSpeak('Hi.')");
  eq(spoken[0].voice && spoken[0].voice.name, 'Bob', 'voice');
  eq(spoken[0].rate, 1.2, 'rate');
});

test('voices: English first', () => {
  eq(run('tvVoices()').map(v => v.name), ['Alice', 'Bob', 'Zeta FR']);
});

test('tdSay speaks the plain text; tdClose stops', () => {
  voiceOn(true);
  spoken.length = 0; cancels = 0;
  run("tdSay({ mood: 'pass', html: 'Good, <code>temp</code> is ready.' })");
  eq(spoken.length, 1, 'spoken');
  eq(spoken[0].text, 'Good, temp is ready.', 'plain text');
  const c = cancels;
  run('tdClose()');
  if (cancels <= c) throw new Error('tdClose did not stop the voice');
  voiceOn(false);
});

test('the box has a voice button when speech is available', () => {
  run("tdSay({ mood: 'info', html: 'Hello.' })");
  const host = run('_tdBox.host');
  has(host.innerHTML, 'td-voice', 'box');
  run('tdClose()');
});

test('the settings validate', () => {
  store['ssp.tutor'] = JSON.stringify({ voice: 'yes', voiceRate: 3, voiceName: 7 });
  const s = run('tdSettings()');
  eq([s.voice, s.voiceRate, s.voiceName], [false, 1, ''], 'fallbacks');
  store['ssp.tutor'] = JSON.stringify({ voice: true, voiceRate: 0.85, voiceName: 'Alice', predict: false, toured: true });
  const t = run('tdSettings()');
  eq([t.voice, t.voiceRate, t.voiceName, t.predict, t.toured], [true, 0.85, 'Alice', false, true], 'kept');
  delete store['ssp.tutor'];
});

test('Feel rows have Voice, voices and speeds', () => {
  voiceOn(true);
  sb._feelOpt = (o) => '<row>' + o.name + '</row>';
  const rows = run('tdFeelRows()');
  delete sb._feelOpt;
  ['Voice', 'Alice', 'Bob', 'Slow', 'Normal', 'Fast'].forEach(w => has(rows, w, 'Tutor page'));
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
});

console.log(failed ? failed + ' failed, ' + passed + ' passed' : 'all passed (' + passed + ')');
process.exit(failed ? 1 : 0);
