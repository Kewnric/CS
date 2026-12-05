/* The starter pack's Update banner (no browser):
     node tools/test-pack-update.js
   An installed pack missing what the pack file now ships shows the banner;
   pressing Update brings it in, the banner goes, and pressing again says it
   is already up to date. Run with the real renderBrowse from js/browse.js and
   a content pane that returns early, the way "Select a folder", an open
   program or set, and a locked folder all do -- the case that left the banner
   up however many times Update was pressed. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const FILES = [
  'js/utils.js',
  'js/coding-starter-solutions.js', 'js/coding-starter-core-solutions.js', 'js/coding-starter-core.js',
  'js/coding-starter-ptr-solutions.js', 'js/coding-starter-ptr.js',
  'js/coding-starter-arr-solutions.js', 'js/coding-starter-arr.js',
  'js/coding-starter-loop-solutions.js', 'js/coding-starter-loop.js',
  'js/coding-starter-workshop-files.js', 'js/coding-starter-workshop.js',
  'js/coding-starter.js', 'js/coding-starter-c.js',
  'js/coding-starter-advanced-solutions.js', 'js/coding-starter-advanced.js',
  'js/coding-starter-lists-expected.js', 'js/coding-starter-lists.js',
  'js/coding-starter-prefinal-files.js', 'js/coding-starter-prefinal.js',
  'js/coding-starter-finalboss-files.js', 'js/coding-starter-finalboss.js',
  'js/coding-starter-progressive-files.js', 'js/coding-starter-progressive.js',
  'js/coding-starter-asm.js'
];

let failed = 0, passed = 0;
function ok(cond, name) {
  if (cond) { passed++; return; }
  failed++;
  console.log('FAIL ' + name);
}

let rev = 0;
const toasts = [];
const banner = { innerHTML: '' };
const sb = {
  console,
  state: { challenges: [], nodes: [], codingSets: [], history: [] },
  localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  document: {
    getElementById: (id) => (id === 'browse-starter-banner' ? banner : null),
    querySelector: () => null, querySelectorAll: () => []
  },
  saveData: () => { rev++; },
  stateContentRev: () => rev,
  toast: (m) => toasts.push(m),
  invalidateBrowseCache: () => {}, clearSessionParam: () => {},
  escapeHTML: s => String(s), generateId: () => 'id' + Math.random(),
  /* The content pane in one of its early-return views. */
  renderBrowseTree: () => {}, renderBrowseContent: () => {}
};
sb.window = sb;
sb.globalThis = sb;
vm.createContext(sb);
FILES.forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), sb, { filename: f }));

/* The real renderBrowse, and the memo globals it resets. */
const browseSrc = fs.readFileSync(path.join(ROOT, 'js', 'browse.js'), 'utf8');
const start = browseSrc.indexOf('function renderBrowse() {');
const end = browseSrc.indexOf('\n}\n', start);
ok(start !== -1 && end !== -1, 'renderBrowse found in js/browse.js');
vm.runInContext('var _completedCountMemo, _completedChallengesMap, _browseHistoryIndex;\n'
  + browseSrc.slice(start, end + 3), sb, { filename: 'browse.js#renderBrowse' });

const run = (s) => vm.runInContext(s, sb);

/* Installed before the Assembly folder shipped: the whole pack minus it. */
run(`(function () {
  const p = codingStarterPack();
  p.challenges = p.challenges.filter(c => c.parentId !== 'starter-folder-asm');
  p.nodes = p.nodes.filter(n => n.id !== 'starter-folder-asm');
  state.challenges = p.challenges; state.codingSets = p.sets; state.nodes = p.nodes;
  state.codingMode = 'starter'; state.codingPackLayout = CS_LAYOUT_VERSION;
})()`);

run('renderBrowse()');
/* The Assembly folder and every program in it. */
const nAsm = run('codingStarterAssembly().challenges.length');
ok(run('codingStarterPendingCount()') === nAsm + 1, 'pending: the new folder and its ' + nAsm + ' programs');
ok(new RegExp('Starter pack update\\.</strong> ' + (nAsm + 1) + ' items').test(banner.innerHTML),
  'the banner says ' + (nAsm + 1) + ' items');

run('updateCodingStarterPack()');
ok(run('state.challenges.some(c => c.id === "starter-asm-roll-column")'), 'Update brings in Rolling Column');
ok(run('state.nodes.some(n => n.id === "starter-folder-asm" && n.scope === "challenge")'), '...and its folder');
ok(run('codingStarterPendingCount()') === 0, 'nothing pending after Update');
ok(banner.innerHTML === '', 'the banner is gone after Update, whatever the content pane shows');
ok((toasts[toasts.length - 1] || '') === nAsm + ' new program' + (nAsm === 1 ? '' : 's') + ', 1 new folder.',
  'the toast names what came in, not every program rewritten (got: ' + toasts[toasts.length - 1] + ')');

run('updateCodingStarterPack()');
ok(/^Already up to date\./.test(toasts[toasts.length - 1] || ''),
  'pressing Update again says it is already up to date (got: ' + toasts[toasts.length - 1] + ')');

/* The cloud hands objects back with sorted keys and undefined as null. */
const cloud = (o) => JSON.parse(JSON.stringify(o, (k, v) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const out = {};
  Object.keys(v).sort().forEach(kk => { out[kk] = v[kk] === undefined ? null : v[kk]; });
  return out;
}));
const back = cloud({ c: sb.state.challenges, s: sb.state.codingSets, n: sb.state.nodes });
sb.state.challenges = back.c; sb.state.codingSets = back.s; sb.state.nodes = back.n; rev++;
run('renderBrowse()');
ok(run('codingStarterPendingCount()') === 0 && banner.innerHTML === '', 'still nothing pending after a cloud round trip');

/* A program edited in the pack is kept, and is not counted as pending. */
run('state.challenges.find(c => c.id === "starter-asm-roll-column").title = "My rolling column"; saveData();');
run('renderBrowse()');
ok(banner.innerHTML === '', 'an edited pack program does not raise the banner');
run('updateCodingStarterPack()');
ok(run('state.challenges.find(c => c.id === "starter-asm-roll-column").title') === 'My rolling column', 'Update keeps the edit');

console.log((failed ? failed + ' failed, ' : '') + passed + ' passed');
process.exit(failed ? 1 : 0);
