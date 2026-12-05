/* ============================================================
   PORT-DIALOGUE.JS — the tutor's look, taken from the user's own showcase
   ------------------------------------------------------------
     node tools/port-dialogue.js [path to game-dialogue-showcase.html]

   The Guided Tasks tutor talks through the dialogue boxes the user designed
   in game-dialogue-showcase.html (three themes, five styles each). They are
   NOT rewritten here: this copies the showcase's CSS rules, its .dlg markup
   and its avatars as they are, and only

     - scopes every rule under .td-host.th-<theme>, so nothing leaks into the
       app and nothing in the app restyles them;
     - drops the showcase page itself (.pg, .grid, .scene, the labels and
       replay buttons) and its phone-width media queries;
     - renames its keyframes (sys-dx -> td-sys-dx) so they cannot collide;
     - shrinks the sizes for a box at the foot of the code editor (text
       18px -> 14px, avatar 96px -> 56px, paddings x0.7, choice buttons
       44px -> 32px tall);
     - puts {AV} where an avatar went and {NAME} where the speaker's name went.

   Writes css/tutor-dialog.css and js/tutor-dialog-styles.js. Run again if
   the showcase changes; both files are generated, so edit this instead.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = process.argv[2] || 'C:/Users/kewnr/Desktop/myexamples/Dialogs/game-dialogue-showcase.html';
const html = fs.readFileSync(SRC, 'utf8');

const THEMES = ['system', 'link', 'reactor'];
const THEME_NAMES = { system: 'Awakened System', link: 'Link Interface', reactor: 'Reactor Glass' };
const SPEAKERS = { system: ['Hana Seo'], link: ['Mira'], reactor: ['Vera'] };
const DROP = /\.(pg|wrap|sub|grid|lab|no|rp|scene|s[1-5])\b|(^|[\s>+~,])h1\b/;

/* ── CSS ──────────────────────────────────────────────────── */
const style = html.slice(html.indexOf('<style>') + 7, html.indexOf('</style>'));

/** Split CSS text into top-level statements: { head, body } (body unparsed). */
function statements(css) {
  const out = [];
  let i = 0;
  while (i < css.length) {
    while (i < css.length && /\s/.test(css[i])) i++;
    if (i >= css.length) break;
    if (css.startsWith('/*', i)) { const e = css.indexOf('*/', i + 2); i = e < 0 ? css.length : e + 2; continue; }
    const open = css.indexOf('{', i);
    if (open < 0) break;
    let d = 0, j = open;
    for (; j < css.length; j++) {
      if (css[j] === '{') d++;
      else if (css[j] === '}') { d--; if (d === 0) break; }
    }
    out.push({ head: css.slice(i, open).trim(), body: css.slice(open + 1, j) });
    i = j + 1;
  }
  return out;
}

const scale = (n, f) => {
  const v = Math.round(n * f * 10) / 10;
  return (Number.isInteger(v) ? String(v) : v.toFixed(1)) + 'px';
};

/* The attempt-size pass over one rule's declarations. */
function resize(sel, body) {
  let b = body;
  // The small type (names, headers) first, from the showcase's own values;
  // then the text and the buttons to their set sizes, so nothing shrinks twice.
  b = b.replace(/font:(\d+) (1[3-5])px/g, (m, w, n) => 'font:' + w + ' ' + scale(+n, 0.85));
  b = b.replace(/font-size:1[3-5]px/g, m => 'font-size:' + scale(+m.slice(10, 12), 0.85));
  if (/\.tx\b/.test(sel)) b = b.replace(/font-size:18px/g, 'font-size:14px').replace(/min-height:52px/g, 'min-height:40px');
  if (/\.op\b/.test(sel)) b = b.replace(/min-height:44px/g, 'min-height:32px').replace(/font-size:1[67]px/g, 'font-size:13px');
  if (/\.av\b/.test(sel)) b = b.replace(/width:96px;height:96px/g, 'width:56px;height:56px');
  b = b.replace(/padding:([^;}]+)/g, (m, v) => 'padding:' + v.replace(/(\d+(?:\.\d+)?)px/g, (x, n) => scale(+n, 0.7)));
  return b;
}

function rewriteSel(sel, theme) {
  const parts = sel.split(',').map(s => s.trim()).filter(Boolean);
  const kept = parts.filter(p => p.startsWith('.th-' + theme) && !DROP.test(p.slice(('.th-' + theme).length)));
  return kept.map(p => '.td-host.th-' + theme + p.slice(('.th-' + theme).length)).join(',');
}

const renameFrames = (s) => s.replace(/\b(sys|lnk|rct)-([a-z]+)\b/g, 'td-$1-$2');

const css = [];
const keyframes = [];
let reduced = '';
statements(style).forEach(st => {
  if (st.head.startsWith('@keyframes')) {
    if (/@keyframes (sys|lnk|rct)-/.test(st.head)) keyframes.push(renameFrames(st.head) + '{' + st.body + '}');
    return;
  }
  if (st.head.startsWith('@media')) {
    if (!/prefers-reduced-motion/.test(st.head)) return;            // phone widths: not this box
    statements(st.body).forEach(inner => {
      THEMES.forEach(t => {
        const sel = rewriteSel(inner.head, t);
        if (sel) reduced += sel + '{' + inner.body + '}\n';
      });
    });
    return;
  }
  THEMES.forEach(t => {
    // The page carried each theme's type; the host carries it now.
    if (st.head === '.th-' + t + ' .pg') {
      const font = (st.body.match(/font:[^;]+/) || [''])[0].replace(/(\d+)px/, (m, n) => scale(+n, 0.85));
      const color = (st.body.match(/(^|;)color:[^;]+/) || [''])[0].replace(/^;/, '');
      css.push('.td-host.th-' + t + '{' + [font, color].filter(Boolean).join(';') + '}');
      return;
    }
    const sel = rewriteSel(st.head, t);
    if (sel) css.push(sel + '{' + resize(sel, st.body) + '}');
  });
});

const HOST = `
/* ── Where the box sits: the foot of the code editor, out of the way of the
   lines being checked (.td-top moves it up when they are low on screen). ── */
.td-host{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);width:min(560px,calc(100% - 28px));z-index:40;pointer-events:auto}
.td-host.td-top{bottom:auto;top:14px}
.td-host.td-fixed{position:fixed;bottom:24px;z-index:9000}
.td-host .dlg{position:relative}
.td-host .td-x{position:absolute;top:-10px;right:-10px;z-index:2;width:22px;height:22px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(8,12,22,.85);color:#e8f3ff;font:600 12px/1 system-ui,sans-serif;cursor:pointer;display:grid;place-items:center}
.td-host .td-x:hover{background:rgba(40,60,100,.95)}
.td-host .tx code{font:500 .92em/1.3 'JetBrains Mono',ui-monospace,monospace;padding:0 .25em;border-radius:3px;background:rgba(127,160,220,.16)}
.td-host .gt-bad{text-decoration:underline wavy #ff5d6c;text-underline-offset:3px}
.td-host .gt-gap{display:inline-block;min-width:.7em;border-bottom:2px solid #ff5d6c;margin:0 .1em}
/* A miss: Awakened System switches to its Red warning window; the other two
   keep the chosen style and ring its box in red. */
.td-host.th-link.td-mood-fail .box,.td-host.th-reactor.td-mood-fail .box{outline:2px solid #ff5d6c;outline-offset:2px}
`;

const out = '/* GENERATED by tools/port-dialogue.js from the user\'s dialogue showcase\n'
  + '   (game-dialogue-showcase.html). Edit the tool, not this file. */\n'
  + renameFrames(css.join('\n')) + '\n' + HOST + '\n' + keyframes.join('\n') + '\n'
  + '@media(prefers-reduced-motion:reduce){\n' + reduced + '}\n';
fs.writeFileSync(path.join(ROOT, 'css', 'tutor-dialog.css'), out);

/* ── Markup and avatars ───────────────────────────────────── */
function dlgOf(section) {
  const at = section.indexOf('<div class="dlg');
  if (at < 0) return null;
  const re = /<div\b|<\/div>/g;
  re.lastIndex = at;
  let d = 0, m;
  while ((m = re.exec(section))) {
    d += m[0] === '</div>' ? -1 : 1;
    if (d === 0) return section.slice(at, m.index + 6);
  }
  return null;
}

const styles = {}, names = {}, avatars = {};
THEMES.forEach(t => {
  const a = html.indexOf('<template id="t-' + t + '">');
  const b = html.indexOf('</template>', a);
  const tpl = html.slice(a, b);
  const sections = tpl.split('<section>').slice(1);
  styles[t] = [];
  names[t] = [];
  sections.forEach(sec => {
    const label = (sec.match(/<b>([^<]+)<\/b><small>([^<]+)<\/small>/) || []);
    names[t].push({ name: label[1] || '', hint: label[2] || '' });
    let dlg = dlgOf(sec);
    if (!dlg) throw new Error('no .dlg in a ' + t + ' section');
    dlg = dlg.replace(/src="(data:image\/[^"]+)"/g, (m, uri) => {
      if (!avatars[t]) avatars[t] = uri;
      return 'src="{AV}"';
    });
    SPEAKERS[t].forEach(n => { dlg = dlg.split(n).join('{NAME}'); });
    styles[t].push(dlg.replace(/\n/g, ''));
  });
  if (styles[t].length !== 5) throw new Error(t + ': expected 5 styles, found ' + styles[t].length);
  if (!avatars[t]) throw new Error(t + ': no avatar');
});

const js = '/* GENERATED by tools/port-dialogue.js from the user\'s dialogue showcase\n'
  + '   (game-dialogue-showcase.html). Edit the tool, not this file.\n'
  + '   TD_STYLES[theme][i] is one style\'s .dlg markup with {AV} and {NAME}\n'
  + '   where the avatar and the speaker go; js/tutor-dialog.js fills them. */\n'
  + 'const TD_THEME_NAMES = ' + JSON.stringify(THEME_NAMES) + ';\n'
  + 'const TD_STYLE_NAMES = ' + JSON.stringify(names) + ';\n'
  + 'const TD_STYLES = ' + JSON.stringify(styles) + ';\n'
  + 'const TD_AVATARS = ' + JSON.stringify(avatars) + ';\n';
fs.writeFileSync(path.join(ROOT, 'js', 'tutor-dialog-styles.js'), js);

console.log('css/tutor-dialog.css: ' + css.length + ' rules, ' + keyframes.length + ' keyframes');
console.log('js/tutor-dialog-styles.js: ' + THEMES.map(t => t + ' ' + styles[t].length).join(', ')
  + ', avatars ' + Object.keys(avatars).length + ', ' + Math.round(js.length / 1024) + ' KB');
