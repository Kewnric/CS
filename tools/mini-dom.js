/* mini-dom.js -- just enough of a page for tests that move real nodes around:
   elements with children, text nodes, innerHTML both ways, classList, closest
   and querySelector for tags and classes, fragments, and a text-node tree walker.
   No layout. Used by tools/test-tutor-voice.js.
     const { makeDocument } = require('./mini-dom'); const document = makeDocument(); */
'use strict';

const VOID = new Set(['br', 'img', 'hr', 'input', 'meta', 'link', 'source', 'wbr']);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", nbsp: ' ' };
const decode = (s) => String(s).replace(/&(#?\w+);/g, (m, k) => (k in ENT ? ENT[k] : m));
const escText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function makeDocument() {
  class Node {
    constructor(type) { this.nodeType = type; this.parentNode = null; this.childNodes = []; }
    get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; }
    get firstChild() { return this.childNodes[0] || null; }
    get textContent() { return this.childNodes.map(c => c.textContent).join(''); }
    set textContent(v) { this._clear(); if (String(v)) this.appendChild(new Text(v)); }
    _clear() { this.childNodes.forEach(c => { c.parentNode = null; }); this.childNodes = []; }
    _detach() { if (this.parentNode) this.parentNode.removeChild(this); }
    appendChild(n) {
      if (n.nodeType === 11) { n.childNodes.slice().forEach(c => this.appendChild(c)); return n; }
      n._detach(); n.parentNode = this; this.childNodes.push(n); return n;
    }
    append(...ns) { ns.forEach(n => this.appendChild(typeof n === 'string' ? new Text(n) : n)); }
    removeChild(n) { const i = this.childNodes.indexOf(n); if (i >= 0) { this.childNodes.splice(i, 1); n.parentNode = null; } return n; }
    replaceChild(nu, old) {
      const i = this.childNodes.indexOf(old);
      if (i < 0) throw new Error('replaceChild: not a child');
      const list = nu.nodeType === 11 ? nu.childNodes.slice() : [nu];
      list.forEach(c => c._detach());
      if (nu.nodeType === 11) nu.childNodes = [];
      old.parentNode = null;
      this.childNodes.splice(i, 1, ...list);
      list.forEach(c => { c.parentNode = this; });
      return old;
    }
    contains(n) { for (let x = n; x; x = x.parentNode) if (x === this) return true; return false; }
    remove() { this._detach(); }
  }
  class Text extends Node {
    constructor(v) { super(3); this.nodeValue = String(v); }
    get textContent() { return this.nodeValue; }
    set textContent(v) { this.nodeValue = String(v); }
  }
  class Fragment extends Node { constructor() { super(11); } }
  class Element extends Node {
    constructor(tag) {
      super(1);
      this.tagName = String(tag).toUpperCase();
      this.attrs = {};
      this.dataset = {};
      const props = {};
      this.style = {
        _p: props,
        setProperty(k, v) { props[k] = String(v); },
        getPropertyValue(k) { return props[k] || ''; },
        removeProperty(k) { delete props[k]; }
      };
      const self = this;
      this.classList = {
        _l() { return (self.attrs.class || '').split(/\s+/).filter(Boolean); },
        _w(l) { self.attrs.class = l.join(' '); },
        add(...cs) { const l = this._l(); cs.forEach(c => { if (l.indexOf(c) < 0) l.push(c); }); this._w(l); },
        remove(...cs) { this._w(this._l().filter(c => cs.indexOf(c) < 0)); },
        contains(c) { return this._l().indexOf(c) >= 0; },
        toggle(c, on) { const want = on === undefined ? !this.contains(c) : !!on; if (want) this.add(c); else this.remove(c); return want; }
      };
      this.listeners = {};
    }
    get className() { return this.attrs.class || ''; }
    set className(v) { this.attrs.class = String(v); }
    get id() { return this.attrs.id || ''; }
    set id(v) { this.attrs.id = String(v); }
    get children() { return this.childNodes.filter(c => c.nodeType === 1); }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    hasAttribute(k) { return k in this.attrs; }
    removeAttribute(k) { delete this.attrs[k]; }
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
    removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn); }
    get innerHTML() { return this.childNodes.map(serialize).join(''); }
    set innerHTML(v) { this._clear(); parseInto(this, String(v)); }
    _matches(sel) {
      sel = sel.trim();
      if (sel[0] === '.') return sel.slice(1).split('.').every(c => this.classList.contains(c));
      if (sel[0] === '#') return this.id === sel.slice(1);
      return this.tagName === sel.toUpperCase();
    }
    matches(sel) { return sel.split(',').some(s => this._matches(s)); }
    closest(sel) { for (let x = this; x && x.nodeType === 1; x = x.parentNode) if (x.matches(sel)) return x; return null; }
    querySelectorAll(sel) {
      const out = [];
      const walk = (n) => n.childNodes.forEach(c => { if (c.nodeType === 1) { if (c.matches(sel)) out.push(c); walk(c); } });
      walk(this);
      return out;
    }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    getBoundingClientRect() { return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }; }
  }

  function serialize(n) {
    if (n.nodeType === 3) return escText(n.nodeValue);
    const tag = n.tagName.toLowerCase();
    const attrs = Object.keys(n.attrs).map(k => ' ' + k + '="' + escAttr(n.attrs[k]) + '"').join('');
    if (VOID.has(tag)) return '<' + tag + attrs + '>';
    return '<' + tag + attrs + '>' + n.childNodes.map(serialize).join('') + '</' + tag + '>';
  }

  function parseInto(root, html) {
    const re = /<!--[\s\S]*?-->|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+|<)/g;
    const stack = [root];
    let m;
    while ((m = re.exec(html))) {
      const top = stack[stack.length - 1];
      if (m[0].startsWith('<!--')) continue;
      if (m[1]) {                                   // a closing tag: pop to its opener
        const t = m[1].toUpperCase();
        for (let i = stack.length - 1; i > 0; i--) if (stack[i].tagName === t) { stack.length = i; break; }
        continue;
      }
      if (m[2]) {
        const el = new Element(m[2]);
        const ar = /([^\s=>\/]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
        let a;
        while ((a = ar.exec(m[3] || ''))) el.attrs[a[1]] = decode(a[3] !== undefined ? a[3] : a[4] !== undefined ? a[4] : a[5] !== undefined ? a[5] : '');
        top.appendChild(el);
        if (!m[4] && !VOID.has(m[2].toLowerCase())) stack.push(el);
        continue;
      }
      top.appendChild(new Text(decode(m[5])));
    }
  }

  const body = new Element('body');
  const html = new Element('html');
  html.appendChild(body);
  const listeners = {};
  const document = {
    body, documentElement: html,
    createElement: (t) => new Element(t),
    createTextNode: (v) => new Text(v),
    createDocumentFragment: () => new Fragment(),
    getElementById: (id) => body.querySelector('#' + id),
    querySelector: (s) => body.querySelector(s),
    querySelectorAll: (s) => body.querySelectorAll(s),
    addEventListener: (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); },
    removeEventListener: (type, fn) => { listeners[type] = (listeners[type] || []).filter(f => f !== fn); },
    listeners,
    /* SHOW_TEXT only: the text nodes under root, in order, as they are now. */
    createTreeWalker(root) {
      const list = [];
      const walk = (n) => n.childNodes.forEach(c => { if (c.nodeType === 3) list.push(c); else walk(c); });
      walk(root);
      let i = 0;
      return { nextNode: () => (i < list.length ? list[i++] : null) };
    }
  };
  return document;
}

module.exports = { makeDocument, NodeFilter: { SHOW_TEXT: 4 } };
