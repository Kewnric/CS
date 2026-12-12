/* ============================================================
   BRAIN MONEY — a budget that counts down through your notes
   ------------------------------------------------------------
   Two objects of their own (Insert > Money, or right-click the canvas):

     Total money  a wallet: what you start with, what is spent, and what you
                  can expect to have left ("Expected left ₱120 – 500").
     Spend / Add  one step of money out or in: a − Spend | + Add switch, the
                  amount, and what is left after it.

   Click an amount to type it. Math works (1020+618, 3x150, (100+20)*2), so
   does a range for an estimate (100-120, or 100+20 to 150), and k (1.5k);
   while you type, "= ₱1,638" shows what it comes to. "100-120" is a range
   when the second number is the bigger one; "1020-618" takes 618 off. A
   leading + or - sets a Spend / Add step's way; a currency typed into Total
   money ($300) becomes its currency. Scroll on an amount to step it (Total
   money by 100, a step by 10; Shift: ten times that).

   A plain note can also carry a cost (right-click > Cost), or count from its
   text when that whole text is a signed or currency amount ("- 1000",
   "₱150"); a chip under it shows the cost and the money left after it.

   WHAT COUNTS. Every note joined to the wallet by links -- however they
   point, through notes with no cost -- is in its budget; another wallet is
   a border (its own budget starts there). "Left after this" follows the
   arrows the way they are drawn from the wallet: a step's balance takes off
   its own amount and every amount on the way to it, so a chain
   (Total -> Ticket -> Boat -> Van) reads as a running balance, and each
   branch as "if I go this way". The wallet's Expected left takes off every
   cost in its budget. Ranges add up as ranges: the low end of what is left
   spends the high end of every estimate, the high end the low end.

   DATA: wallet = { lo, hi, cur } (Total money); cash = { lo, hi, in? }
   (Spend / Add); money = { lo, hi, in? } (a plain note's cost). Wallets and
   steps have no text to edit (brainOpenEditor opens the amount instead).
   Nothing is stored that can be worked out: totals are computed once per
   canvas render (brainMoneyBeginRender) and again in place after a change
   to an amount (brainMoneyRepaint).
   ============================================================ */

const BRAIN_MONEY_CUR = '₱';
const BRAIN_MONEY_STEP = 100;            // a scroll notch on Total money; Shift: 10x
const BRAIN_MONEY_CASH_STEP = 10;        // a scroll notch on a Spend / Add step; Shift: 10x
const BRAIN_MONEY_BURST_MS = 1500;       // amount changes closer than this are one undo step
const BRAIN_MONEY_SAVE_MS = 400;
const _BM_NUM = '(\\d[\\d,]*(?:\\.\\d+)?|\\.\\d+)\\s*(k)?';

let _bmCache = null;
let _bmBurst = null;
let _bmSaveTimer = 0;
let _bmWheel = { acc: 0, at: 0 };
let _bmCtxAt = null;      // where the note menu was opened, to place it again when the Cost box opens

const _BM_SVG = {
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3v3a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5"/><path d="M18 12h.01"/></svg>'
};

/* ── Amounts ──────────────────────────────────────────────────── */

function _bmRound(v) { return Math.round(v * 100) / 100; }

function _bmNum(s, k) {
  const v = parseFloat(String(s).replace(/,/g, ''));
  return isFinite(v) ? (k ? v * 1000 : v) : NaN;
}

/**
 * Arithmetic on amounts: + - * / (x for times), brackets, unary minus,
 * 1,000 and 1.5k. -> { v, ops } (ops: an operator was used), or null for
 * anything else (a letter, a stray sign, division by 0). Never eval.
 */
function _bmExpr(src) {
  const toks = [];
  const re = /\s*(?:(\d[\d,]*(?:\.\d+)?|\.\d+)(k?)|([-+*/()x]))/y;
  const s = String(src).trim();
  let i = 0;
  while (i < s.length) {
    re.lastIndex = i;
    const m = re.exec(s);
    if (!m || !m[0].length) return null;
    if (m[1] != null) toks.push({ n: _bmNum(m[1], m[2]) });
    else toks.push({ op: m[3] === 'x' ? '*' : m[3] });
    i = re.lastIndex;
  }
  if (!toks.length) return null;
  let p = 0;
  const factor = () => {
    const t = toks[p++];
    if (!t) return NaN;
    if (t.op === '-') return -factor();
    if (t.op === '+') return factor();
    if (t.op === '(') {
      const v = sum();
      if (!toks[p] || toks[p].op !== ')') return NaN;
      p++;
      return v;
    }
    return t.n != null ? t.n : NaN;
  };
  const term = () => {
    let v = factor();
    while (toks[p] && (toks[p].op === '*' || toks[p].op === '/')) {
      const op = toks[p++].op, r = factor();
      v = op === '*' ? v * r : (r === 0 ? NaN : v / r);
    }
    return v;
  };
  const sum = () => {
    let v = term();
    while (toks[p] && (toks[p].op === '+' || toks[p].op === '-')) {
      const op = toks[p++].op, r = term();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  };
  const v = sum();
  if (p !== toks.length || !isFinite(v)) return null;
  return { v: _bmRound(v), ops: toks.some(t => t.op) };
}

/**
 * "1000", "1,000", "₱1000", "P1000", "1000 pesos", "1.5k", "1020+618",
 * "100-120", "₱100 – ₱120", "100+20 to 150", "- 1000", "+500", "$300" ->
 * { lo, hi, sign: -1 | 0 | 1, cur: '₱' | '$' | ... | null, math }, or null.
 * An amount is never below 0: the sign in front says which way it goes.
 */
function brainMoneyParse(text) {
  let t = String(text == null ? '' : text).trim().toLowerCase();
  if (!t) return null;
  t = t.replace(/−/g, '-').replace(/[–—]/g, '–').replace(/[×✕]/g, '*').replace(/÷/g, '/');
  let sign = 0;
  const sm = t.match(/^([+-])\s*/);
  if (sm) { sign = sm[1] === '+' ? 1 : -1; t = t.slice(sm[0].length); }
  let cur = null;
  t = t.replace(/[₱$€£¥]/g, m => { cur = cur || m; return ' '; });
  t = t.replace(/\b(?:php|pesos?)\b/g, () => { cur = cur || '₱'; return ' '; });
  t = t.replace(/(^|[\s–~+*/(-])p(?=\s*[\d.(])/g, (m, a) => { cur = cur || '₱'; return a + ' '; });
  t = t.replace(/\s+/g, ' ').trim();
  if (!t) return null;
  const out = (lo, hi, math) => {
    if (lo > hi) { const x = lo; lo = hi; hi = x; }
    return lo < 0 ? null : { lo, hi, sign, cur, math: !!math };
  };
  // A range said outright -- "100 to 120", "100 ~ 120", "100 – 120" -- each side may be a sum.
  const sides = t.split(/\s*(?:\bto\b|~|–)\s*/);
  if (sides.length > 2) return null;
  if (sides.length === 2) {
    const a = _bmExpr(sides[0]), b = _bmExpr(sides[1]);
    return a && b ? out(a.v, b.v, a.ops || b.ops) : null;
  }
  // "100-120": two plain numbers, the second bigger, is an estimate; "1020-618" takes 618 off.
  const m = t.match(new RegExp('^' + _BM_NUM + '\\s*-\\s*' + _BM_NUM + '$'));
  if (m) {
    const a = _bmNum(m[1], m[2]), b = _bmNum(m[3], m[4]);
    if (a < b) return out(_bmRound(a), _bmRound(b), false);
  }
  const e = _bmExpr(t);
  return e ? out(e.v, e.v, e.ops) : null;
}

/** What a typed amount comes to, for the live "= ₱1,638" under the box: '' when it is just a number. */
function brainMoneyPreview(text, cur) {
  const raw = String(text || '').trim();
  if (!raw) return '';
  const p = brainMoneyParse(raw);
  if (!p) return /[\d]/.test(raw) ? '= ?' : '';
  if (!p.math && p.lo === p.hi) return '';
  return '= ' + (p.sign > 0 ? '+' : p.sign < 0 ? '−' : '') + brainMoneyRange(p.lo, p.hi, p.cur || cur);
}

/** A note whose whole text is an amount with a sign or a currency costs it ("- 1000", "₱150"); "+500" brings it in. */
function brainMoneyFromText(text) {
  const lines = String(text || '').split('\n').map(s => s.trim()).filter(Boolean);
  if (lines.length !== 1) return null;
  const p = brainMoneyParse(lines[0]);
  if (!p || (!p.sign && !p.cur) || !(p.hi > 0)) return null;
  return p.sign > 0 ? { lo: p.lo, hi: p.hi, in: true } : { lo: p.lo, hi: p.hi };
}

/** The first amount or range written anywhere in a note ("Ticket ₱1000" -> "1000"), to start the Cost box with. */
function brainMoneyGuess(text) {
  const n = '(\\d[\\d,]*(?:\\.\\d+)?k?)';
  const m = String(text || '').match(new RegExp('(?:₱|php|p)?\\s*' + n + '(?:\\s*(?:-|–|to)\\s*(?:₱|p)?\\s*' + n + ')?', 'i'));
  if (!m) return '';
  return m[2] ? m[1] + '-' + m[2] : m[1];
}

/** 1000 -> "1,000"; 99.5 -> "99.50". No sign, no currency. */
function brainMoneyNum(n) {
  const a = Math.abs(_bmRound(n));
  return Number.isInteger(a) ? a.toLocaleString('en-US')
    : a.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** -50 -> "−₱50". */
function brainMoneyFmt(n, cur) {
  return (_bmRound(n) < 0 ? '−' : '') + (cur || BRAIN_MONEY_CUR) + brainMoneyNum(n);
}

/** "₱1,000", "₱120 – 500", "−₱50 – ₱200". */
function brainMoneyRange(lo, hi, cur) {
  if (_bmRound(lo) === _bmRound(hi)) return brainMoneyFmt(lo, cur);
  if (lo >= 0) return brainMoneyFmt(lo, cur) + ' – ' + brainMoneyNum(hi);
  return brainMoneyFmt(lo, cur) + ' – ' + brainMoneyFmt(hi, cur);
}

/** What an amount box starts with: "1000", "100-120", "+500" (with signed). */
function _bmInputText(m, signed) {
  const v = x => String(_bmRound(x));
  return (signed && m.in ? '+' : '') + (m.lo === m.hi ? v(m.lo) : v(m.lo) + '-' + v(m.hi));
}

/** ok: never short; risk: short at the bad end of the estimates; short: short even at the good end. */
function brainMoneyTone(left) {
  if (!left) return 'ok';
  if (left.lo >= 0) return 'ok';
  return left.hi < 0 ? 'short' : 'risk';
}

/* ── What a note costs, and what is left ──────────────────────── */

/** Wallets, time ranges, bags and drawings never cost anything. */
function brainMoneyNoCost(n) {
  return !n || !!n.wallet || !!n.time || !!n.pack
    || !!(n.shape && typeof BRAIN_PORTLESS !== 'undefined' && BRAIN_PORTLESS.has(n.shape));
}

/** { lo, hi, in, auto, step } for anything with an amount (a step, a cost, or a note's text), else null. */
function brainMoneyCostOf(n) {
  if (brainMoneyNoCost(n)) return null;
  if (n.cash) return n.cash.hi > 0 ? { lo: n.cash.lo, hi: n.cash.hi, in: !!n.cash.in, auto: false, step: true } : null;
  if (n.money && n.money.hi > 0) return { lo: n.money.lo, hi: n.money.hi, in: !!n.money.in, auto: false };
  const t = brainMoneyFromText(n.commentContent);
  return t ? { lo: t.lo, hi: t.hi, in: !!t.in, auto: true } : null;
}

/**
 * Every wallet's budget and every costed note's place in one:
 *   wallets: id -> { start, spent, income, left, count, est, cur }
 *   notes:   id -> { walletId, cost, left (after this note, or null), cur }
 */
function brainMoneyCompute(nodes, links) {
  const byId = new Map(nodes.map(n => [n.id, n]));
  const adj = new Map(), out = new Map(), inn = new Map();
  nodes.forEach(n => { adj.set(n.id, []); out.set(n.id, []); inn.set(n.id, []); });
  (links || []).forEach(l => {
    if (!byId.has(l.from) || !byId.has(l.to) || l.from === l.to) return;
    adj.get(l.from).push(l.to); adj.get(l.to).push(l.from);
    out.get(l.from).push(l.to); inn.get(l.to).push(l.from);
  });
  const costs = new Map();
  nodes.forEach(n => { const c = brainMoneyCostOf(n); if (c) costs.set(n.id, c); });
  const wallets = new Map(), notes = new Map();
  const sum = ids => {
    const s = { sLo: 0, sHi: 0, iLo: 0, iHi: 0, count: 0, est: 0 };
    ids.forEach(id => {
      const c = costs.get(id);
      if (!c) return;
      s.count++;
      if (c.lo !== c.hi) s.est++;
      if (c.in) { s.iLo += c.lo; s.iHi += c.hi; } else { s.sLo += c.lo; s.sHi += c.hi; }
    });
    return s;
  };
  const leftOf = (w, s) => ({ lo: _bmRound(w.lo - s.sHi + s.iLo), hi: _bmRound(w.hi - s.sLo + s.iHi) });

  nodes.filter(n => n.wallet).forEach(wn => {
    const w = { lo: +wn.wallet.lo || 0, hi: +wn.wallet.hi || 0 };
    const cur = wn.wallet.cur || BRAIN_MONEY_CUR;
    // Its budget: everything joined to it, however the links point; another wallet is a border.
    const budget = new Set([wn.id]);
    const q = [wn.id];
    while (q.length) {
      adj.get(q.shift()).forEach(o => {
        if (budget.has(o) || byId.get(o).wallet) return;
        budget.add(o); q.push(o);
      });
    }
    const s = sum(budget);
    wallets.set(wn.id, {
      start: w, cur, count: s.count, est: s.est,
      spent: { lo: _bmRound(s.sLo), hi: _bmRound(s.sHi) },
      income: { lo: _bmRound(s.iLo), hi: _bmRound(s.iHi) },
      left: leftOf(w, s)
    });
    // The way the arrows point from it: a costed note's balance is the wallet
    // less its own cost and every cost before it on that way.
    const reach = new Set();
    const q2 = [wn.id];
    while (q2.length) {
      out.get(q2.shift()).forEach(o => {
        if (o === wn.id || reach.has(o) || !budget.has(o)) return;
        reach.add(o); q2.push(o);
      });
    }
    reach.forEach(id => {
      if (!costs.has(id) || notes.has(id)) return;   // the first wallet to reach a note keeps it
      const before = new Set([id]);
      const q3 = [id];
      while (q3.length) {
        inn.get(q3.shift()).forEach(p => {
          if (before.has(p) || !reach.has(p)) return;
          before.add(p); q3.push(p);
        });
      }
      notes.set(id, { walletId: wn.id, cost: costs.get(id), left: leftOf(w, sum(before)), cur });
    });
    budget.forEach(id => {
      if (costs.has(id) && !notes.has(id)) notes.set(id, { walletId: wn.id, cost: costs.get(id), left: null, cur });
    });
  });
  costs.forEach((c, id) => { if (!notes.has(id)) notes.set(id, { walletId: null, cost: c, left: null, cur: BRAIN_MONEY_CUR }); });
  return { wallets, notes };
}

/** This render's totals, worked out once (brainMoneyBeginRender drops them). */
function _bmCalc() {
  if (!_bmCache) _bmCache = brainMoneyCompute(brain.nodes, brain.links);
  return _bmCache;
}

/** Called at the top of every canvas render: the notes or links may have changed. */
function brainMoneyBeginRender() { _bmCache = null; }

/* ── Making one ───────────────────────────────────────────────── */

/** A new Total money (kind 'wallet') or Spend / Add step (kind 'cash'), at (x, y) or mid-view. */
function brainMoneyInsert(x, y, kind) {
  const cash = kind === 'cash';
  if (typeof vizClosePopups === 'function') vizClosePopups();
  brainPushUndo();
  _brainEnsureVersion();
  const placed = x != null && y != null;
  const c = document.getElementById('viz-canvas-container');
  const r = c ? c.getBoundingClientRect() : { width: 800, height: 600 };
  const node = {
    id: 'bn_' + generateId(), commentContent: '', color: null,
    x: Math.round(placed ? x : (r.width / 2 - brain.pan.x) / brain.zoom - (cash ? 115 : 150)),
    y: Math.round(placed ? y : (r.height / 2 - brain.pan.y) / brain.zoom - (cash ? 50 : 80))
  };
  if (cash) node.cash = { lo: 0, hi: 0 };
  else node.wallet = { lo: 0, hi: 0, cur: BRAIN_MONEY_CUR };
  const look = typeof _brainLastStyle === 'function' ? _brainLastStyle() : {};
  ['color', 'bg', 'textColor'].forEach(k => { if (look[k] != null) node[k] = look[k]; });
  brain.nodes.push(node);
  brain.selectedNodeId = node.id;
  brainRenderCanvas(); brainSaveCurrentVersion();
  setTimeout(() => brainMoneyEditAmount(node.id), 0);   // ready to type
}

function brainMoneyInsertCash(x, y) { brainMoneyInsert(x, y, 'cash'); }

function brainCtxAddMoney() {
  brainHideAllMenus();
  brainMoneyInsert(brain.contextPos && brain.contextPos.x, brain.contextPos && brain.contextPos.y);
}

function brainCtxAddCash() {
  brainHideAllMenus();
  brainMoneyInsert(brain.contextPos && brain.contextPos.x, brain.contextPos && brain.contextPos.y, 'cash');
}

/* ── Drawing ──────────────────────────────────────────────────── */

function _bmEmpty(node) {
  const w = { lo: +node.wallet.lo || 0, hi: +node.wallet.hi || 0 };
  return { start: w, cur: node.wallet.cur || BRAIN_MONEY_CUR, count: 0, est: 0,
    spent: { lo: 0, hi: 0 }, income: { lo: 0, hi: 0 }, left: { lo: w.lo, hi: w.hi } };
}

function _bmStatsHTML(s) {
  const cur = s.cur;
  const tone = brainMoneyTone(s.left);
  const counted = s.count
    ? `${s.count} cost${s.count === 1 ? '' : 's'} linked${s.est ? `, ${s.est} of them an estimate` : ''}`
    : 'No costs linked yet';
  let html = `<div class="bmw-row" title="${counted}"><span>Spent</span><b>${brainMoneyRange(s.spent.lo, s.spent.hi, cur)}</b></div>`;
  if (s.income.hi > 0) html += `<div class="bmw-row is-in"><span>Coming in</span><b>+${brainMoneyRange(s.income.lo, s.income.hi, cur)}</b></div>`;
  const label = tone === 'short' ? 'Short by' : 'Expected left';
  const val = tone === 'short' ? brainMoneyRange(-s.left.hi, -s.left.lo, cur) : brainMoneyRange(s.left.lo, s.left.hi, cur);
  const why = tone === 'risk' ? ' title="Might run short if the estimates come in high"' : '';
  // The bar: what is surely spent, the estimates' spread, and what is left.
  const base = s.start.hi + s.income.hi;
  let bar = '';
  if (base > 0) {
    const pct = v => Math.max(0, Math.min(100, v / base * 100)).toFixed(2) + '%';
    bar = `<div class="bmw-bar" aria-hidden="true"><i class="bmw-spent" style="width:${pct(s.spent.lo)}"></i>`
      + `<i class="bmw-est" style="left:${pct(s.spent.lo)};width:${pct(s.spent.hi - s.spent.lo)}"></i></div>`;
  }
  return html + `<div class="bmw-left is-${tone}"${why}><span class="bmw-left-label">${label}</span>`
    + `<span class="bmw-left-val">${val}</span>${bar}</div>`;
}

const _BM_AMT_TIP = 'Click to type an amount. Math works (1020+618), and a range is an estimate (100-120).';

/** Total money, inside its note's body (brainRenderCanvas). */
function brainMoneyWalletHTML(node) {
  const s = _bmCalc().wallets.get(node.id) || _bmEmpty(node);
  return `<div class="bmw" data-bmw="${node.id}">`
    + `<div class="bmw-head"><span class="bmw-ic">${_BM_SVG.wallet}</span><span class="bmw-name">Total money</span>`
    + `<button type="button" class="bmw-amt" title="${_BM_AMT_TIP} Scroll to change it by ${BRAIN_MONEY_STEP} (Shift: ${BRAIN_MONEY_STEP * 10}).">`
    + `${brainMoneyRange(s.start.lo, s.start.hi, s.cur)}</button></div>`
    + `<div class="bmw-stats">${_bmStatsHTML(s)}</div></div>`;
}

/** A Spend / Add step's inside: the switch, the amount, what is left after it. */
function _bmCashInner(node) {
  const c = node.cash;
  const info = _bmCalc().notes.get(node.id);
  const cur = (info && info.cur) || BRAIN_MONEY_CUR;
  const tone = info && info.left ? brainMoneyTone(info.left) : '';
  const left = info && info.left ? brainMoneyRange(info.left.lo, info.left.hi, cur) + ' left'
    : info && info.walletId ? 'Counted in Total money'
    : c.hi > 0 ? 'Not linked to Total money' : 'Type an amount';
  const leftTip = info && info.walletId && !info.left
    ? ' title="Arrows from Total money do not lead here, so it has no running balance"' : '';
  return `<div class="bmx-head"><span class="bmx-modes" role="radiogroup" aria-label="Spend or add">`
    + `<button type="button" role="radio" data-mode="out" aria-checked="${!c.in}" title="Spend: takes it off">− Spend</button>`
    + `<button type="button" role="radio" data-mode="in" aria-checked="${!!c.in}" title="Add: puts it in">+ Add</button></span>`
    + (c.lo !== c.hi ? '<span class="bmx-est" title="A range: an estimate">est.</span>' : '') + '</div>'
    + `<button type="button" class="bmx-amt" title="${_BM_AMT_TIP} Scroll to change it by ${BRAIN_MONEY_CASH_STEP} (Shift: ${BRAIN_MONEY_CASH_STEP * 10}).">`
    + `${c.in ? '+' : '−'}${brainMoneyRange(c.lo, c.hi, cur)}</button>`
    + `<div class="bmx-left${tone ? ' is-' + tone : ''}"${leftTip}>${left}</div>`;
}

/** A Spend / Add step, inside its note's body (brainRenderCanvas). */
function brainMoneyCashHTML(node) {
  return `<div class="bmx${node.cash.in ? ' is-in' : ''}" data-bmx="${node.id}">${_bmCashInner(node)}</div>`;
}

/** The chip under a plain note with a cost: its cost, and what is left after it. */
function brainMoneyChipHTML(info) {
  if (!info) return '';
  const c = info.cost, cur = info.cur;
  const parts = [];
  // A note whose text is the amount already says it; the chip only adds the balance.
  if (!c.auto) parts.push(`<span class="bmc-cost${c.in ? ' is-in' : ''}">${c.in ? '+' : '−'}${brainMoneyRange(c.lo, c.hi, cur)}</span>`);
  const tone = brainMoneyTone(info.left);
  if (info.left) parts.push(`<span class="bmc-left is-${tone}">${brainMoneyRange(info.left.lo, info.left.hi, cur)} left</span>`);
  if (!parts.length) return '';
  const what = (c.in ? 'Brings in ' : 'Costs ') + brainMoneyRange(c.lo, c.hi, cur) + (c.lo !== c.hi ? ' (an estimate)' : '');
  const where = info.left ? ' · ' + brainMoneyRange(info.left.lo, info.left.hi, cur) + ' left after this'
    : (info.walletId ? ' · not on the way the arrows lead from Total money' : ' · not linked to a Total money');
  return `<button type="button" class="bmc${info.walletId ? '' : ' is-loose'}" title="${what}${where}. Click to change.">${parts.join('')}</button>`;
}

/** Total money's card, a step's card, or the cost chip under a plain note (brainRenderCanvas). */
function brainMoneyDecorate(el, node) {
  if (node.wallet || node.cash) {
    el.classList.add(node.wallet ? 'is-wallet' : 'is-cash');
    const root = el.querySelector(node.wallet ? '.bmw' : '.bmx');
    if (root) _bmBindCard(root, node.id);
  }
  _bmPlaceChip(el, node);
}

function _bmPlaceChip(el, node) {
  el.querySelectorAll(':scope > .bmc').forEach(x => x.remove());
  if (node.wallet || node.cash) return;   // their own cards say it all
  const html = brainMoneyChipHTML(_bmCalc().notes.get(node.id));
  if (!html) return;
  el.insertAdjacentHTML('beforeend', html);
  const chip = el.querySelector(':scope > .bmc');
  // The chip is not the note: pressing it never drags, selects or edits it.
  chip.addEventListener('pointerdown', e => e.stopPropagation());
  chip.addEventListener('dblclick', e => e.stopPropagation());
  chip.addEventListener('click', e => { e.stopPropagation(); brainMoneyChipMenu(e, node.id); });
}

/** Work the totals out again and redraw every card and chip in place (no canvas render). */
function brainMoneyRepaint() {
  _bmCache = null;
  const layer = document.getElementById('viz-nodes-layer');
  if (!layer) return;
  const byId = new Map(brain.nodes.map(n => [n.id, n]));
  layer.querySelectorAll(':scope > .viz-node').forEach(el => {
    const n = byId.get(el.dataset.nodeId);
    if (!n) return;
    if (n.wallet || n.cash) el._liveEditAt = performance.now();   // a card that grows is not a resize by hand
    if (n.wallet) { const root = el.querySelector('.bmw'); if (root) _bmPaintWallet(root, n); }
    else if (n.cash) { const root = el.querySelector('.bmx'); if (root) _bmPaintCash(root, n); }
    _bmPlaceChip(el, n);
  });
  if (typeof brainUpdateSVGLinks === 'function') brainUpdateSVGLinks();
}

function _bmPaintWallet(root, node) {
  const s = _bmCalc().wallets.get(node.id) || _bmEmpty(node);
  const amt = root.querySelector('.bmw-amt');
  if (amt && !root.querySelector('.bm-edit')) amt.textContent = brainMoneyRange(s.start.lo, s.start.hi, s.cur);
  const stats = root.querySelector('.bmw-stats');
  if (stats) stats.innerHTML = _bmStatsHTML(s);
}

function _bmPaintCash(root, node) {
  root.classList.toggle('is-in', !!node.cash.in);
  if (!root.querySelector('.bm-edit')) { root.innerHTML = _bmCashInner(node); return; }
  // Typing in it: leave the box alone, bring the balance up to date.
  const tmp = document.createElement('div');
  tmp.innerHTML = _bmCashInner(node);
  const now = root.querySelector('.bmx-left'), next = tmp.querySelector('.bmx-left');
  if (now && next) now.replaceWith(next);
}

/* ── Amounts on the cards ─────────────────────────────────────── */

/** One undo step per run of changes; saved once it settles; redrawn in place now. */
function _bmSet(nodeId, field, value) {
  const node = brain.nodes.find(n => n.id === nodeId);
  if (!node || !node[field]) return;
  const now = performance.now();
  if (!_bmBurst || _bmBurst.id !== nodeId || now - _bmBurst.at > BRAIN_MONEY_BURST_MS) brainPushUndo();
  _bmBurst = { id: nodeId, at: now };
  node[field] = value;
  brainMoneyRepaint();
  clearTimeout(_bmSaveTimer);
  _bmSaveTimer = setTimeout(() => { _bmSaveTimer = 0; brainSaveCurrentVersion(); }, BRAIN_MONEY_SAVE_MS);
}

/** A step's amount as stored: `in` only when it is money coming in. */
function _bmCash(lo, hi, isIn) {
  return isIn ? { lo, hi, in: true } : { lo, hi };
}

/** Type a card's amount (a click on it, a double-click on the card, or its menu's Edit). */
function brainMoneyEditAmount(nodeId) {
  const node = brain.nodes.find(n => n.id === nodeId);
  if (!node || !(node.wallet || node.cash)) return;
  const el = document.querySelector(`#viz-nodes-layer > .viz-node[data-node-id="${nodeId}"]`);
  const root = el && el.querySelector(node.wallet ? '.bmw' : '.bmx');
  const amt = root && root.querySelector(node.wallet ? '.bmw-amt' : '.bmx-amt');
  if (!amt || root.querySelector('.bm-edit')) return;
  const isWallet = !!node.wallet;
  const was = node.wallet || node.cash;
  const cur = isWallet ? (was.cur || BRAIN_MONEY_CUR) : (((_bmCalc().notes.get(nodeId) || {}).cur) || BRAIN_MONEY_CUR);
  const wrap = document.createElement('span');
  wrap.className = 'bm-edit';
  const input = document.createElement('input');
  input.className = 'bmw-input' + (isWallet ? '' : ' bmx-input');
  input.type = 'text';
  input.inputMode = 'decimal';
  input.placeholder = isWallet ? '5000' : '150';
  input.setAttribute('aria-label', (isWallet ? 'Total money' : 'Amount') + ': a number, math like 1020+618, or a range like 100-120');
  input.value = was.hi > 0 ? _bmInputText(was, false) : '';
  const eq = document.createElement('span');
  eq.className = 'bm-eq';
  eq.setAttribute('aria-live', 'polite');
  wrap.append(input, eq);
  amt.style.display = 'none';
  amt.after(wrap);
  input.addEventListener('input', () => { eq.textContent = brainMoneyPreview(input.value, cur); });
  let done = false;
  const finish = keep => {
    if (done) return;
    done = true;
    const typed = input.value.trim();
    const p = keep ? brainMoneyParse(typed) : null;
    wrap.remove();
    amt.style.display = '';
    if (keep && typed && !p) {
      if (typeof toast === 'function') toast('Type an amount like 5000, 1020+618, 5k or 100-120.', { type: 'info' });
      return;
    }
    if (!p) return;
    let next;
    if (isWallet) next = { lo: p.lo, hi: p.hi, cur: p.cur || was.cur || BRAIN_MONEY_CUR };
    else next = _bmCash(p.lo, p.hi, p.sign > 0 ? true : p.sign < 0 ? false : !!was.in);
    if (JSON.stringify(next) === JSON.stringify(was)) return;
    _bmBurst = null;   // a typed amount is its own undo step
    _bmSet(nodeId, isWallet ? 'wallet' : 'cash', next);
    clearTimeout(_bmSaveTimer); _bmSaveTimer = 0;
    brainSaveCurrentVersion();
  };
  input.addEventListener('keydown', e => {
    e.stopPropagation();   // the canvas's keys never act while you type
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
  });
  input.addEventListener('blur', () => finish(true));
  input.focus({ preventScroll: true });
  input.select();
}

// A press anywhere off the amount box finishes it (the canvas's own press may
// prevent the default, which would leave the box open with the keyboard in it).
document.addEventListener('pointerdown', e => {
  const a = document.activeElement;
  if (a && a.classList && a.classList.contains('bmw-input') && e.target !== a) a.blur();
}, true);

function _bmWheelSteps(e) {
  let dy = e.deltaY;
  if (e.deltaMode === 1) dy *= 33; else if (e.deltaMode === 2) dy *= 400;
  if (!dy) return 0;
  const now = performance.now();
  if (now - _bmWheel.at > 220 || Math.sign(dy) !== Math.sign(_bmWheel.acc)) _bmWheel.acc = 0;
  _bmWheel.at = now;
  if (Math.abs(dy) >= 50) { _bmWheel.acc = 0; return dy < 0 ? 1 : -1; }
  _bmWheel.acc += dy;
  if (Math.abs(_bmWheel.acc) < 50) return 0;
  const s = _bmWheel.acc < 0 ? 1 : -1;
  _bmWheel.acc = 0;
  return s;
}

/** Total money's or a step's card: its amount (click to type, scroll to step) and a step's switch. */
function _bmBindCard(root, nodeId) {
  const own = e => e.target.closest && e.target.closest('.bmw-amt, .bmx-amt, .bm-edit, .bmx-modes');
  root.addEventListener('pointerdown', e => { if (own(e)) e.stopPropagation(); });
  root.addEventListener('dblclick', e => { if (own(e)) e.stopPropagation(); });
  root.addEventListener('click', e => {
    if (!own(e)) return;
    e.stopPropagation();
    if (typeof brainHideAllMenus === 'function') brainHideAllMenus();
    const mode = e.target.closest('.bmx-modes button');
    if (mode) {
      const node = brain.nodes.find(n => n.id === nodeId);
      const isIn = mode.dataset.mode === 'in';
      if (node && node.cash && !!node.cash.in !== isIn) {
        _bmBurst = null;
        _bmSet(nodeId, 'cash', _bmCash(node.cash.lo, node.cash.hi, isIn));
      }
      return;
    }
    if (e.target.closest('.bmw-amt, .bmx-amt')) brainMoneyEditAmount(nodeId);
  });
  // Scroll on the amount: up adds a step, down takes one off, never below 0.
  root.addEventListener('wheel', e => {
    const amt = e.target.closest && e.target.closest('.bmw-amt, .bmx-amt');
    if (!amt || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    e.stopPropagation();
    const dir = _bmWheelSteps(e);
    const node = brain.nodes.find(n => n.id === nodeId);
    const field = node && (node.wallet ? 'wallet' : node.cash ? 'cash' : null);
    if (!dir || !field) return;
    const v = node[field];
    const step = (field === 'wallet' ? BRAIN_MONEY_STEP : BRAIN_MONEY_CASH_STEP) * (e.shiftKey ? 10 : 1) * dir;
    const lo = Math.max(0, _bmRound(v.lo + step));
    const hi = Math.max(lo, _bmRound(v.hi + step));
    if (lo === v.lo && hi === v.hi) return;
    _bmSet(nodeId, field, field === 'wallet' ? { lo, hi, cur: v.cur || BRAIN_MONEY_CUR } : _bmCash(lo, hi, !!v.in));
  }, { passive: false });
}

/* ── A plain note's cost (the note menu's Cost box) ───────────── */

/** Can this note carry a cost of its own? Not a wallet, a step (it has its amount), a time range or a drawing. */
function _bmCostable(n) { return !!n && !n.cash && !brainMoneyNoCost(n); }

/** Give notes a cost ({ lo, hi, in? }), or with null take it off. One undo step. */
function brainMoneySet(ids, money) {
  const nodes = ids.map(id => brain.nodes.find(n => n.id === id)).filter(_bmCostable);
  if (!nodes.length) return;
  brainPushUndo();
  nodes.forEach(n => {
    if (money) n.money = Object.assign({ lo: money.lo, hi: money.hi }, money.in ? { in: true } : {});
    else delete n.money;
  });
  brainRenderCanvas(); brainSaveCurrentVersion();
}

function brainMoneyMenuHTML() {
  return `<div class="bnm-money hidden" id="brain-ctx-money">
    <div class="bnm-label">Cost</div>
    <div class="bnm-task-custom">
      <input id="brain-money-input" type="text" inputmode="decimal" placeholder="1000, 100-120, or 1020+618"
        aria-label="Cost: an amount, math, a range for an estimate, + for money coming in"
        oninput="brainCtxMoneyPreview()"
        onkeydown="if (event.key === 'Enter') { event.preventDefault(); brainCtxMoneySet(); }">
      <button type="button" onclick="brainCtxMoneySet()">Set</button>
      <button type="button" id="brain-money-clear" onclick="brainCtxMoneyClear()">Remove</button>
    </div>
    <div class="bnm-money-hint" id="brain-money-hint"></div>
  </div>`;
}

/** The note menu shows the Cost switch (only on a plain note) and, with a cost, its box. */
function brainMoneySyncCtx(node) {
  const btn = document.getElementById('brain-ctx-money-btn');
  const box = document.getElementById('brain-ctx-money');
  const able = _bmCostable(node);
  const on = !!(able && node.money);
  if (btn) {
    btn.classList.toggle('hidden', !able);
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.title = on ? 'Change or remove this note\'s cost' : 'Give this note a cost (or an estimate, like 100-120)';
  }
  if (!box) return;
  box.classList.toggle('hidden', !on);
  if (able) _bmFillBox(node);
}

function _bmFillBox(node) {
  const input = document.getElementById('brain-money-input');
  const clear = document.getElementById('brain-money-clear');
  const hint = document.getElementById('brain-money-hint');
  if (input && document.activeElement !== input) {
    input.value = node.money ? _bmInputText(node.money, true) : brainMoneyGuess(node.commentContent);
  }
  if (clear) clear.classList.toggle('hidden', !node.money);
  if (!hint) return;
  const info = _bmCalc().notes.get(node.id);
  let text = '';
  if (info && info.cost.auto && !node.money) text = 'Counted from its text: ' + (info.cost.in ? '+' : '−') + brainMoneyRange(info.cost.lo, info.cost.hi, info.cur) + '. A cost set here wins.';
  else if (info && info.left) text = brainMoneyRange(info.left.lo, info.left.hi, info.cur) + ' left after this.';
  else if (info && info.walletId) text = 'In Total money\'s budget; arrows from it lead elsewhere, so no balance here.';
  else text = 'Link it to a Total money to count it. + is money coming in.';
  hint.dataset.base = text;
  hint.textContent = text;
}

/** While typing in the Cost box: what it comes to ("= ₱1,638"), else the box's usual line. */
function brainCtxMoneyPreview() {
  const input = document.getElementById('brain-money-input');
  const hint = document.getElementById('brain-money-hint');
  if (!input || !hint) return;
  const eq = brainMoneyPreview(input.value);
  hint.textContent = eq || hint.dataset.base || '';
  hint.classList.toggle('is-eq', !!eq);
}

/** The Cost switch opens or closes the box (a cost is only set with Set). */
function brainCtxMoneyToggle() {
  const box = document.getElementById('brain-ctx-money');
  if (!box) return;
  const open = box.classList.contains('hidden');
  box.classList.toggle('hidden', !open);
  if (open) _bmFocusBox();
}

function _bmFocusBox() {
  const menu = document.getElementById('brain-node-ctx');
  if (menu && _bmCtxAt && typeof vizPositionMenu === 'function') vizPositionMenu(menu, _bmCtxAt.x, _bmCtxAt.y);   // room for the box
  const input = document.getElementById('brain-money-input');
  if (input) { input.focus({ preventScroll: true }); input.select(); }
}

function brainCtxMoneySet() {
  const input = document.getElementById('brain-money-input');
  const p = brainMoneyParse(input && input.value);
  if (!p) {
    if (input) { input.classList.add('is-bad'); setTimeout(() => input.classList.remove('is-bad'), 600); }
    return;
  }
  const ids = brainCtxTargets().filter(_bmCostable).map(n => n.id);
  brainMoneySet(ids, p.hi > 0 ? { lo: p.lo, hi: p.hi, in: p.sign > 0 } : null);
  brainHideAllMenus();
}

function brainCtxMoneyClear() {
  brainMoneySet(brainCtxTargets().filter(n => n.money).map(n => n.id), null);
  brainHideAllMenus();
}

/** A click on a note's chip: its menu, with the Cost box open. */
function brainMoneyChipMenu(e, nodeId) {
  brainNodeCtx(e, nodeId);
  const box = document.getElementById('brain-ctx-money');
  if (box) box.classList.remove('hidden');
  _bmFocusBox();
}

/** Where the note menu opened (brainNodeCtx), for placing it again. */
function brainMoneyCtxAt(x, y) { _bmCtxAt = { x, y }; }
