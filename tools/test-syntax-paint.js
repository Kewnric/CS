#!/usr/bin/env node
/* ============================================================
   TEST-SYNTAX-PAINT.JS — the painted code is the textarea's text
   ------------------------------------------------------------
   The editor draws its code twice: the textarea you type in (invisible
   text) and #editor-code, painted by js/syntax.js. Everything laid over the
   code -- the letter animation, the bracket boxes, the fold badges -- finds a
   character by its OFFSET in the painted copy, so the painted text must be
   the source character for character. A character the HTML parser drops
   (a NUL) put every one of them a character to the right after it: Lv 075's
   notes held a real NUL where '\0' was meant.

     node tools/test-syntax-paint.js
   ============================================================ */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = { console, document: { addEventListener() {}, body: { dataset: {} } }, window: { addEventListener() {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/syntax.js'), 'utf8'), ctx, { filename: 'js/syntax.js' });
const hl = vm.runInContext('syntaxHighlight', ctx);

let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; return; }
  fail++;
  console.log('FAIL  ' + name + (detail ? '\n      ' + detail : ''));
}

/* What a browser's HTML parser leaves of the painted HTML, as text: tags
   gone, the five entities the painter writes decoded, and a NUL dropped, as
   the parser drops one from text. */
const NUL = String.fromCharCode(0);
const parsed = html => html.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
  .split(NUL).join('');

/** The painted text against the source: same length, and the same character wherever the source has no NUL. */
function samePlaces(code) {
  const out = parsed(hl(code));
  if (out.length !== code.length) return 'length ' + out.length + ', source ' + code.length;
  for (let i = 0; i < code.length; i++) {
    if (code[i] !== NUL && code[i] !== out[i]) return 'differs at ' + i + ': ' + JSON.stringify(code.slice(Math.max(0, i - 20), i + 10));
  }
  return '';
}

/* A NUL keeps its place: one character, never the parser's nothing. */
const withNul = "/* studID (8 characters and the '" + NUL + "') */\nint main(void){\n    for(trav = wl; ss)\n}\n";
check('a NUL is painted as one character', samePlaces(withNul) === '', samePlaces(withNul));
check('a NUL is never in the painted HTML', hl(withNul).indexOf(NUL) === -1);
check('it is painted as a word joiner (no width)', parsed(hl(withNul)).indexOf('⁠') === withNul.indexOf(NUL));
check('the character after it is where the textarea has it',
      parsed(hl(withNul)).indexOf('ss)') === withNul.indexOf('ss)'));
const keep = vm.runInContext("typeof syntaxKeepNul === 'function' ? syntaxKeepNul : null", ctx);
check('code without a NUL is untouched by it', !!keep && keep('int x = 0;') === 'int x = 0;');

/* Every code text the app ships, and the notes shown with it, holds no NUL and paints character for character. */
let samples = 0;
for (const f of fs.readdirSync(path.join(root, 'js')).filter(f => /^coding-starter.*\.js$/.test(f))) {
  const src = fs.readFileSync(path.join(root, 'js', f), 'utf8');
  const re = /"(starterCode|code|notes)": ("(?:[^"\\]|\\.)*")/g;
  let m;
  while ((m = re.exec(src))) {
    let text;
    try { text = JSON.parse(m[2]); } catch (e) { continue; }
    check(f + ' ' + m[1] + ' holds no NUL', text.indexOf(NUL) === -1, JSON.stringify(text.slice(0, 60)));
    if (m[1] === 'notes') continue;
    samples++;
    const why = samePlaces(text);
    check(f + ' sample ' + samples + ' paints in place', !why, why);
  }
}
check('found the shipped code', samples > 100, samples + ' samples');

/* The level sources: a '\0' in a template literal is a NUL, not backslash-zero. */
const pdir = path.join(root, 'tools/progressive');
for (const f of fs.readdirSync(pdir).filter(f => f.endsWith('.js'))) {
  const walk = (v, where) => {
    if (typeof v === 'string') check(f + where + ' holds no NUL', v.indexOf(NUL) === -1);
    else if (v && typeof v === 'object') Object.keys(v).forEach(k => walk(v[k], where + '.' + k));
  };
  walk(require(path.join(pdir, f)), '');
}

console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
