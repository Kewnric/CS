/* check-dup-globals.js -- top-level names declared by more than one script
     node tools/check-dup-globals.js                       report clashes (exit 1 if any)
     node tools/check-dup-globals.js --dump [file ...]     also list every file's names
     node tools/check-dup-globals.js --replace js/fold.js=C:/tmp/fold.js
                                                           scan another copy in that file's place

   Every classic script on the page shares ONE global scope. A name declared at
   top level by two of them either kills the later file outright (any let,
   const or class in the pair: SyntaxError, so none of that file exists) or
   silently replaces the earlier one (function and var: the later one wins).

   No brace counting. V8 itself finds each file's declarations: the file is
   compiled with `throw 0;` in front, so nothing in it runs, and run in a fresh
   vm context. Before the throw, V8 has already declared everything the file
   declares at top level, exactly as a browser would: var and function names
   land on the context's global object, and let, const and class names in its
   global lexical scope, which the inspector lists
   (Runtime.globalLexicalScopeNames). Comments, strings, templates, regex
   literals, destructuring and IIFEs need no special handling: a file wrapped
   in one IIFE simply declares nothing.

   The scripts: every local <script src> and inline classic <script> in
   index.html, in the order they run (blocking ones while the page parses,
   then the deferred ones), then the .js files under js/ and vendor/ that
   index.html does not list, which themes.js and xcc-runner.js load on demand
   into the same page. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');

/* ---------- Which scripts share the page's global scope ---------- */

const attr = (attrs, name) => {
  const m = new RegExp('(?:^|\\s)' + name + '(?:\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+)))?(?=\\s|$)', 'i').exec(attrs);
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : null;
};
const isClassicType = (type) => type === null || type === '' || /^(text|application)\/(javascript|ecmascript)$/i.test(type.trim());
const lineAt = (text, index) => text.slice(0, index).split('\n').length;

/** Every script the page runs: { label, file (repo-relative, or null when inline), source?, when }. */
function collectScripts(root, replace) {
  const htmlRaw = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  // Blank out HTML comments (newlines kept, so line numbers still match).
  const html = htmlRaw.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ' '));
  const blocking = [], deferred = [], async = [];
  const listed = new Set();
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[1];
    if (!isClassicType(attr(attrs, 'type'))) continue;   // modules, JSON, templates
    const src = attr(attrs, 'src');
    if (src !== null) {
      if (/^([a-z]+:)?\/\//i.test(src) || /^data:/i.test(src)) continue;   // CDN: not in the repo
      const file = path.posix.normalize(src.split(/[?#]/)[0].replace(/^\.?\//, ''));
      listed.add(file);
      const entry = { label: file, file, when: 'index.html' };
      if (attr(attrs, 'async') !== null) async.push(entry);
      else if (attr(attrs, 'defer') !== null) deferred.push(entry);
      else blocking.push(entry);
    } else {
      const line = lineAt(html, m.index);
      // Pad with blank lines so V8's line numbers are index.html's own.
      const source = '\n'.repeat(lineAt(html, m.index + m[0].indexOf('>') + 1) - 1) + m[2];
      blocking.push({ label: 'index.html:' + line, file: null, source, when: 'inline' });
    }
  }
  const onDemand = [];
  for (const dir of ['js', 'vendor']) {
    for (const file of walk(root, dir)) {
      if (!listed.has(file)) onDemand.push({ label: file, file, when: 'on demand' });
    }
  }
  const all = [...blocking, ...deferred, ...async, ...onDemand];
  for (const s of all) {
    if (s.file === null) continue;
    const swap = replace && replace.get(s.file);
    const abs = swap || path.join(root, s.file);
    if (swap) s.label += ' (from ' + swap + ')';
    if (fs.existsSync(abs)) s.source = fs.readFileSync(abs, 'utf8');
    else s.missing = abs;
  }
  return all;
}

function walk(root, dir) {
  const out = [];
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return out;
  for (const ent of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = dir + '/' + ent.name;
    if (ent.isDirectory()) out.push(...walk(root, rel));
    else if (ent.isFile() && ent.name.endsWith('.js')) out.push(rel);
  }
  return out.sort();
}

/* ---------- What one script declares, according to V8 ---------- */

let session = null, contexts = null, ctxSeq = 0;
function inspectorSession() {
  if (session) return session;
  let inspector;
  try { inspector = require('inspector'); } catch (e) {
    throw new Error('this Node has no inspector module, so let/const/class names cannot be listed');
  }
  session = new inspector.Session();
  session.connect();
  contexts = new Map();   // name -> executionContextId
  session.on('Runtime.executionContextCreated', (msg) => contexts.set(msg.params.context.name, msg.params.context.id));
  session.post('Runtime.enable');
  return session;
}
/* The same-thread inspector answers synchronously; this says so if it ever does not. */
function post(method, params) {
  let out = null;
  inspectorSession().post(method, params, (err, res) => { out = { err, res }; });
  if (!out) throw new Error('inspector did not answer ' + method + ' synchronously');
  if (out.err) throw new Error(method + ': ' + (out.err.message || out.err));
  return out.res;
}

const DIRECTIVE = /^(?:\s|\/\/[^\n]*|\/\*[\s\S]*?\*\/)*(['"])use strict\1/;

/**
 * The top-level names one script declares: [{ name, kind, line }], or
 * { error } when it does not compile. kind is function | var | let | const |
 * class (lexical names whose keyword is not found read "let/const/class").
 */
function scanSource(source, label) {
  inspectorSession();
  let src = source.replace(/^\uFEFF/, '');
  let head = '';
  const bang = /^#![^\n]*/.exec(src);   // a hashbang only works as the first line
  if (bang) { head = bang[0]; src = src.slice(bang[0].length); }
  // 'use strict' has to stay first to count; strictness decides whether a
  // function declared inside a top-level block also becomes a global.
  const stop = (DIRECTIVE.test(src) ? "'use strict';" : '') + 'throw 0;';
  const name = 'check-dup-globals ' + (++ctxSeq);
  const ctx = vm.createContext({}, { name });
  const id = contexts.get(name);
  if (id === undefined) throw new Error('inspector never reported the context for ' + label);
  const builtins = new Map(vm.runInContext('Object.getOwnPropertyNames(globalThis).map(k => [k, globalThis[k]])', ctx));
  let script;
  try {
    script = new vm.Script(head + stop + src, { filename: label });
  } catch (e) {
    return { error: e.name + ': ' + e.message + ' (' + label + where(e) + ')' };
  }
  try { script.runInContext(ctx); } catch (e) {
    if (e !== 0) return { error: e.name + ': ' + e.message + ' (' + label + ')' };   // a clash with a built-in
  }
  const names = [];
  for (const [k, v] of vm.runInContext('Object.getOwnPropertyNames(globalThis).map(k => [k, globalThis[k]])', ctx)) {
    if (builtins.has(k) && Object.is(builtins.get(k), v)) continue;   // NaN !== NaN
    names.push({ name: k, kind: typeof v === 'function' ? 'function' : 'var' });
  }
  for (const k of post('Runtime.globalLexicalScopeNames', { executionContextId: id }).names) {
    names.push({ name: k, kind: 'let/const/class' });
  }
  for (const n of names) Object.assign(n, locate(source, n.name, n.kind));
  return { names: names.sort((a, b) => (a.line || 1e9) - (b.line || 1e9) || (a.name < b.name ? -1 : 1)) };
}

function where(e) {
  const m = /:(\d+)\s*$/m.exec(String(e.stack).split('\n')[0]);
  return m ? ':' + m[1] : '';
}

const esc = (s) => s.replace(/[$]/g, '\\$');
/* The line that declares a name: column 0 first, then anywhere. Best effort,
   for the report only; destructured names may have none. */
function locate(source, name, kind) {
  const n = esc(name);
  const kw = kind === 'function' ? '(?:async\\s+)?function\\s*\\*?\\s*'
    : kind === 'var' ? 'var\\s+' : '(?:let|const|class)\\s+';
  const pats = [new RegExp('^' + kw + n + '(?![\\w$])', 'm'), new RegExp('(?:^|[^\\w$.])' + kw + n + '(?![\\w$])', 'm')];
  for (const re of pats) {
    const m = re.exec(source);
    if (!m) continue;
    const line = lineAt(source, m.index + (m[0].length - m[0].trimStart().length));
    const k = /^\s*(?:async\s+)?(function|var|let|const|class)/.exec(source.slice(m.index).replace(/^[^\w$]/, ''));
    return { line, kind: k ? k[1] : kind };
  }
  return {};
}

/* ---------- Clashes ---------- */

function scanAll(scripts) {
  return scripts.map((s) => (s.missing ? { ...s, error: 'missing file ' + s.missing } : { ...s, ...scanSource(s.source, s.label) }));
}

function findClashes(scans) {
  const by = new Map();
  for (const s of scans) {
    for (const n of s.names || []) {
      if (!by.has(n.name)) by.set(n.name, []);
      by.get(n.name).push({ label: s.label, line: n.line, kind: n.kind });
    }
  }
  return [...by].filter(([, v]) => new Set(v.map((d) => d.label)).size > 1)
    .map(([name, decls]) => ({ name, decls, fatal: decls.some((d) => !/^(function|var)$/.test(d.kind)) }));
}

/* ---------- Command line ---------- */

function main(argv) {
  const replace = new Map();
  let dump = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dump') dump = [];
    else if (a === '--replace') {
      const v = argv[++i] || '';
      const eqAt = v.indexOf('=');
      if (eqAt < 1) { console.error('--replace wants FILE=PATH, e.g. js/fold.js=C:/tmp/fold.js'); return 2; }
      replace.set(path.posix.normalize(v.slice(0, eqAt).replace(/\\/g, '/').replace(/^\.?\//, '')), path.resolve(v.slice(eqAt + 1)));
    } else if (a === '--help' || a === '-h') { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); return 0; }
    else if (dump && !a.startsWith('--')) dump.push(a.replace(/\\/g, '/').replace(/^\.?\//, ''));
    else { console.error('unknown argument: ' + a); return 2; }
  }

  const scripts = collectScripts(ROOT, replace);
  for (const f of replace.keys()) {
    if (!scripts.some((s) => s.file === f)) { console.error('--replace: ' + f + ' is not one of the page\'s scripts'); return 2; }
  }
  const scans = scanAll(scripts);

  if (dump) {
    for (const s of scans) {
      if (dump.length && !dump.some((f) => s.label === f || s.label.startsWith(f + ' '))) continue;
      console.log(s.label + '  [' + s.when + ']' + (s.error ? '  ERROR ' + s.error : '  ' + s.names.length + ' names'));
      for (const n of s.names || []) console.log('  ' + String(n.line || '?').padStart(5) + '  ' + n.kind.padEnd(15) + n.name);
    }
    console.log('');
  }

  let bad = 0;
  for (const s of scans.filter((x) => x.error)) { bad++; console.log('ERROR ' + s.error); }
  const clashes = findClashes(scans);
  for (const c of clashes) {
    bad++;
    console.log('CLASH ' + c.name + (c.fatal
      ? '  (a let/const/class is involved: the later file is a SyntaxError and does not load at all)'
      : '  (the later declaration silently replaces the earlier one)'));
    for (const d of c.decls) console.log('      ' + d.label + (d.line ? ':' + d.line : '') + '  ' + d.kind);
  }
  const total = scans.reduce((t, s) => t + (s.names ? s.names.length : 0), 0);
  console.log((clashes.length ? clashes.length + ' clash' + (clashes.length > 1 ? 'es' : '') : 'No clashes') + ': '
    + total + ' top-level names across ' + scans.length + ' scripts (' + scans.filter((s) => s.when === 'on demand').length + ' loaded on demand).');
  return bad ? 1 : 0;
}

module.exports = { collectScripts, scanSource, scanAll, findClashes, main };

if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error(e.stack || e); process.exitCode = 2; }
}
