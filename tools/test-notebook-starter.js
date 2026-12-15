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
const files = ['js/notebook-import.js', 'js/admin-notebook-questions.js']
  .concat(fs.readdirSync(path.join(root, 'js')).filter(f => /^notebook-starter-.+\.js$/.test(f)).sort().map(f => 'js/' + f))
  .concat(['js/notebook-starter.js']);
for (const f of files) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
}

const EXPECT = { 'prog2-finals': 70, 'srwe-final': 56, 'srwe-final-exam': 174,
  'mcn-newborn-nutrition': 148, 'mcn-newborn': 206, 'mcn-infant': 122,
  'mcn-toddler': 97, 'mcn-lifespan': 125, 'mcn-theories': 128, 'mcn-school': 123 };
let fails = 0;
const fail = (m) => { fails++; console.log('FAIL ' + m); };

const packs = vm.runInContext('NB_STARTER_PACKS', ctx);
for (const pack of packs) {
  if (pack.questions) {
    // A pack of ready records (its questions carry code): no import text to
    // parse, but every code block must be closed, or the rest of the question
    // would be drawn as code.
    pack.questions().forEach((q, i) => {
      ['question', 'explanation'].forEach(f => {
        const fences = String(q[f] || '').split(/\r?\n/).filter(l => /^\s*(```|~~~)/.test(l)).length;
        if (fences % 2) fail(pack.id + ' Q' + (i + 1) + ': a code block in its ' + f + ' is not closed');
      });
    });
  } else {
    const raw = vm.runInContext('nbParseImport', ctx)(pack.text());
    if (raw.skipped.length) fail(pack.id + ': skipped lines: ' + JSON.stringify(raw.skipped));
    const report = vm.runInContext('nbImportReport', ctx)(raw.questions, raw.skipped);
    if (report.problems.length) fail(pack.id + ': ' + report.problems.join('; '));
    raw.questions.forEach((q, i) => { if (q.qNum !== i + 1) fail(pack.id + ': question ' + (i + 1) + ' is numbered ' + q.qNum); });
  }

  // A pack with "Topic:" lines is one section per topic; check them as one.
  const secs = vm.runInContext('nbStarterSections', ctx)(pack);
  if (pack.topics != null && secs.length !== pack.topics) fail(pack.id + ': ' + secs.length + ' topic sections, expected ' + pack.topics);
  secs.forEach(x => { if (!x.label) fail(pack.id + ': a section has no name'); });
  const sec = { questions: [].concat(...secs.map(x => x.questions)), answerKeysData: [].concat(...secs.map(x => x.answerKeysData)),
                choices: Math.max(...secs.map(x => x.choices || 0)) };
  if (pack.hints) sec.answerKeysData.forEach(d => { if (!d.hint) fail(pack.id + ': "' + d.question.slice(0, 50) + '" has no hint'); });
  const want = EXPECT[pack.id];
  if (want == null) fail(pack.id + ': add its question count to EXPECT');
  else if (sec.questions.length !== want) fail(pack.id + ': ' + sec.questions.length + ' questions, expected ' + want);
  const hasAnswer = vm.runInContext('nbqHasAnswer', ctx);
  sec.answerKeysData.forEach(d => {
    if (!hasAnswer(d)) fail(pack.id + ' Q' + d.qNum + ': cannot be graded');
    if (!d.explanation && d.type !== 'matching') fail(pack.id + ' Q' + d.qNum + ': no explanation');
    if (d.type === 'mcq' && !(d.answer in (d.choices || {}))) fail(pack.id + ' Q' + d.qNum + ': answer ' + d.answer + ' is not a choice');
    const choose = d.question.match(/\(choose (two|three)\.?\)/i);
    if (choose) {
      const n = choose[1].toLowerCase() === 'two' ? 2 : 3;
      if (d.type !== 'checkbox') fail(pack.id + ' Q' + d.qNum + ': says choose ' + n + ' but is ' + d.type);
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
