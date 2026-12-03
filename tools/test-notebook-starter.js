/* Checks every notebook starter pack: its import text parses into exactly the
   questions it promises, numbered 1..n, each one gradable (an answer that
   names a real choice, two or more pairs for matching), nothing skipped.
   Run: node tools/test-notebook-starter.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = { console, module: undefined, window: {} };
vm.createContext(ctx);
for (const f of ['js/notebook-import.js', 'js/admin-notebook-questions.js', 'js/notebook-starter-srwe.js', 'js/notebook-starter.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
}

const EXPECT = { 'srwe-final': 56 };
let fails = 0;
const fail = (m) => { fails++; console.log('FAIL ' + m); };

const packs = vm.runInContext('NB_STARTER_PACKS', ctx);
for (const pack of packs) {
  const raw = vm.runInContext('nbParseImport', ctx)(pack.text());
  if (raw.skipped.length) fail(pack.id + ': skipped lines: ' + JSON.stringify(raw.skipped));
  const report = vm.runInContext('nbImportReport', ctx)(raw.questions, raw.skipped);
  if (report.problems.length) fail(pack.id + ': ' + report.problems.join('; '));
  raw.questions.forEach((q, i) => { if (q.qNum !== i + 1) fail(pack.id + ': question ' + (i + 1) + ' is numbered ' + q.qNum); });

  const sec = vm.runInContext('nbStarterSection', ctx)(pack);
  const want = EXPECT[pack.id];
  if (want == null) fail(pack.id + ': add its question count to EXPECT');
  else if (sec.questions.length !== want) fail(pack.id + ': ' + sec.questions.length + ' questions, expected ' + want);
  const hasAnswer = vm.runInContext('nbqHasAnswer', ctx);
  sec.answerKeysData.forEach(d => {
    if (!hasAnswer(d)) fail(pack.id + ' Q' + d.qNum + ': cannot be graded');
    if (!d.explanation && d.type !== 'matching') fail(pack.id + ' Q' + d.qNum + ': no explanation');
    if (d.type === 'mcq' && !(d.answer in (d.choices || {}))) fail(pack.id + ' Q' + d.qNum + ': answer ' + d.answer + ' is not a choice');
    if (d.type === 'checkbox' && /choose (two|three)/i.test(d.question)) {
      const n = /two/i.test(d.question) ? 2 : 3;
      if (d.answer.length !== n) fail(pack.id + ' Q' + d.qNum + ': says choose ' + n + ' but has ' + d.answer.length + ' answers');
    }
    if (/[\[\]]\s*$/.test(d.question)) fail(pack.id + ' Q' + d.qNum + ': type tag left in the question text');
  });
  const types = {};
  sec.answerKeysData.forEach(d => { types[d.type] = (types[d.type] || 0) + 1; });
  console.log(pack.id + ': ' + sec.questions.length + ' questions ' + JSON.stringify(types) + ', choices up to ' + sec.choices);
}

console.log(fails ? fails + ' failure(s)' : 'all starter packs OK');
process.exit(fails ? 1 : 0);
