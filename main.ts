// Tiny spreadsheet: evaluates the formula subset in SPEC.md over every
// workbook under /input/<id>/workbook.txt, writing /output/<id>/values.txt.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input', O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const E = (c) => ({ e: c }), isE = (v) => v && typeof v === 'object', fl = Math.floor;
const TK = /\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const NT = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const at = (s) => [s.charCodeAt(0) - 64, +s.slice(1)];
const fin = (x) => Number.isFinite(x) ? x : E('#NUM!');
function N(v) {
  if (typeof v === 'number') return v;
  if (v === null) return 0;
  if (isE(v)) return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  const m = NT.exec(v);
  return m ? (m[2] ? +m[1] / 100 : +m[1]) : E('#VALUE!');
}
const S = (v) => typeof v === 'string' ? v : v === null ? '' : isE(v) ? v : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : v === 0 ? '0' : String(Number(v.toPrecision(15)));
function B(v) {
  if (typeof v === 'boolean') return v;
  if (isE(v)) return v;
  if (v === null) return false;
  if (typeof v === 'number') return v !== 0;
  const u = v.toUpperCase();
  return u === 'TRUE' ? true : u === 'FALSE' ? false : E('#VALUE!');
}
const R = (v) => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
function O(a, b) {
  if (a === null || b === null) {
    if (a === null && b === null) return 0;
    if (a === null) a = typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false;
    else b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false;
  }
  const x = R(a), y = R(b);
  if (x !== y) return x < y ? -1 : 1;
  if (x === 1) { const l = a.toLowerCase(), m = b.toLowerCase(); return l < m ? -1 : l > m ? 1 : 0; }
  return a < b ? -1 : a > b ? 1 : 0;
}
const T = (a, b) => a !== null && b !== null && !isE(a) && !isE(b) && R(a) === R(b);
function L(v, l, t) {
  let f = -1;
  for (let k = 0; k < l.length; k++) {
    const x = l[k];
    if (!T(x, v)) continue;
    const o = O(x, v);
    if (t === 0) { if (o === 0) return k; }
    else if (t === 1 ? o <= 0 : o >= 0) f = k;
    else break;
  }
  return f;
}
const W = (v) => isE(v) ? v : Math.trunc(v);
const days = (y, m, d) => {
  y -= m <= 2 ? 1 : 0;
  const e = fl(y / 400), o = y - e * 400;
  return e * 146097 + o * 365 + fl(o / 4) - fl(o / 100) + fl((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1 - 719468;
};
const civ = (z) => {
  z += 719468;
  const e = fl(z / 146097), de = z - e * 146097, o = fl((de - fl(de / 1460) + fl(de / 36524) - fl(de / 146096)) / 365);
  const dy = de - (365 * o + fl(o / 4) - fl(o / 100)), mp = fl((5 * dy + 2) / 153), m = mp + (mp < 10 ? 3 : -9);
  return [o + e * 400 + (m <= 2 ? 1 : 0), m, dy - fl((153 * mp + 2) / 5) + 1];
};
const EP = days(1899, 12, 30);

function parse(src) {
  const ts = [];
  let m;
  TK.lastIndex = 0;
  while ((m = TK.exec(src))) ts.push(m);
  let i = 0;
  const op = (v) => ts[i] && ts[i][5] === v;
  const bin = (nx, ops) => () => {
    let a = nx();
    while (ts[i] && ops.includes(ts[i][5])) a = ['b', ts[i++][5], a, nx()];
    return a;
  };
  const prim = () => {
    const t = ts[i++];
    if (!t) return ['l', 0];
    if (t[1] !== undefined) return ['l', +t[1]];
    if (t[2] !== undefined) return ['l', t[2].slice(1, -1).replaceAll('""', '"')];
    if (t[3] !== undefined) {
      const p = t[3].replaceAll('$', '').split(':'), a = at(p[0]);
      if (p.length < 2) return ['r', a[0], a[1]];
      const b = at(p[1]);
      return ['g', Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
    }
    if (t[4] !== undefined) {
      const w = t[4].toUpperCase();
      if (op('(')) {
        i++;
        const a = [];
        if (!op(')')) { a.push(cmp()); while (op(',')) { i++; a.push(cmp()); } }
        i++;
        return ['f', w, a];
      }
      if (w === 'TRUE') return ['l', true];
      if (w === 'FALSE') return ['l', false];
      return ['m', w];
    }
    const e = cmp();
    i++;
    return e;
  };
  const un = () => op('-') || op('+') ? ['n', ts[i++][5], un()] : prim();
  const pct = () => { let a = un(); while (op('%')) { i++; a = ['p', a]; } return a; };
  const cmp = bin(bin(bin(bin(bin(pct, ['^']), ['*', '/']), ['+', '-']), ['&']), ['=', '<>', '<', '>', '<=', '>=']);
  return cmp();
}

function workbook(text) {
  const M = new Map(), F = [];
  for (const line of text.split('\n')) {
    if (!line) continue;
    const t = line.indexOf('\t'), ref = line.slice(0, t), s = line.slice(t + 1);
    const c = ref.charCodeAt(0) - 64, r = +ref.slice(1), x = { c, r };
    if (s[0] === '=') { x.ast = parse(s.slice(1)); x.f = 1; F.push(x); }
    else x.v = s[0] === "'" ? s.slice(1) : s === 'TRUE' ? true : s === 'FALSE' ? false : /^-?\d+(\.\d+)?$/.test(s) ? +s : s;
    M.set(r * 32 + c, x);
  }
  const walk = (n, s, g) => {
    if (n[0] === 'r') s.push(n);
    else if (n[0] === 'g') g.push(n);
    else if (n[0] === 'b') { walk(n[2], s, g); walk(n[3], s, g); }
    else if (n[0] === 'n') walk(n[2], s, g);
    else if (n[0] === 'p') walk(n[1], s, g);
    else if (n[0] === 'f') for (const a of n[2]) walk(a, s, g);
  };
  const D = new Map();
  for (const x of F) {
    const s = [], g = [];
    walk(x.ast, s, g);
    const o = new Set();
    for (const n of s) { const y = M.get(n[2] * 32 + n[1]); if (y && y.f) o.add(y); }
    for (const q of g) for (const y of F) if (y.c >= q[1] && y.c <= q[3] && y.r >= q[2] && y.r <= q[4]) o.add(y);
    D.set(x, [...o]);
  }
  const C = new Set();
  for (const x of F) {
    const seen = new Set([x]), q = [x];
    let f = 0;
    while (q.length && !f) {
      const u = q.pop();
      for (const y of D.get(u)) if (y === x) f = 1; else if (!seen.has(y)) { seen.add(y); q.push(y); }
    }
    if (f) C.add(x);
  }
  const res = (v) => v === null ? 0 : v === undefined ? E('#VALUE!') : v;
  const get = (c, r) => {
    const x = M.get(r * 32 + c);
    if (!x) return null;
    if (!x.f) return x.v;
    if (C.has(x)) return E('#CIRC!');
    if (x.v === undefined) x.v = res(ev(x.ast));
    return x.v;
  };
  const rect = (n) => n[0] === 'r' ? [0, n[1], n[2], n[1], n[2]] : n[0] === 'g' ? n : null;
  const cells = (q) => {
    const o = [];
    for (let r = q[2]; r <= q[4]; r++) for (let c = q[1]; c <= q[3]; c++) o.push(get(c, r));
    return o;
  };
  const nums = (a) => {
    const o = [];
    for (const n of a) {
      const q = rect(n);
      if (q) { for (const v of cells(q)) { if (isE(v)) return v; if (typeof v === 'number') o.push(v); } }
      else { const v = N(ev(n)); if (isE(v)) return v; o.push(v); }
    }
    return o;
  };
  const part = (a, k) => {
    if (a.length !== 1) return E('#VALUE!');
    let n = N(ev(a[0]));
    if (isE(n)) return n;
    n = fl(n);
    if (n < 61 || n > 2958465) return E('#NUM!');
    return civ(n + EP)[k];
  };
  const side = (a, l) => {
    if (a.length < 1 || a.length > 2) return E('#VALUE!');
    const t = S(ev(a[0]));
    if (isE(t)) return t;
    const n = a.length === 2 ? W(N(ev(a[1]))) : 1;
    if (isE(n)) return n;
    if (n < 0) return E('#VALUE!');
    return l ? t.slice(0, n) : n === 0 ? '' : t.slice(-n);
  };
  const Fns = {
    SUM: (a) => { const x = nums(a); return isE(x) ? x : fin(x.reduce((s, y) => s + y, 0)); },
    AVERAGE: (a) => { const x = nums(a); if (isE(x)) return x; if (!x.length) return E('#DIV/0!'); return fin(x.reduce((s, y) => s + y, 0) / x.length); },
    MIN: (a) => { const x = nums(a); if (isE(x)) return x; let m = x.length ? x[0] : 0; for (const y of x) if (y < m) m = y; return m; },
    MAX: (a) => { const x = nums(a); if (isE(x)) return x; let m = x.length ? x[0] : 0; for (const y of x) if (y > m) m = y; return m; },
    COUNT: (a) => {
      let n = 0;
      for (const x of a) {
        const q = rect(x);
        if (q) { for (const v of cells(q)) if (typeof v === 'number') n++; continue; }
        const v = ev(x);
        if (typeof v === 'number') n++;
        else if (typeof v === 'boolean' || typeof v === 'string' && !isE(N(v))) n++;
      }
      return n;
    },
    IF: (a) => {
      if (a.length < 2 || a.length > 3) return E('#VALUE!');
      const c = B(ev(a[0]));
      if (isE(c)) return c;
      return c ? ev(a[1]) : a.length === 3 ? ev(a[2]) : false;
    },
    VLOOKUP: (a) => {
      if (a.length < 3 || a.length > 4) return E('#VALUE!');
      const v = ev(a[0]);
      if (isE(v)) return v;
      if (v === null) return E('#N/A');
      const q = rect(a[1]);
      if (!q) return E('#VALUE!');
      const col = W(N(ev(a[2])));
      if (isE(col)) return col;
      const ap = a.length === 4 ? B(ev(a[3])) : true;
      if (isE(ap)) return ap;
      if (col < 1) return E('#VALUE!');
      if (col > q[3] - q[1] + 1) return E('#REF!');
      const k = L(v, cells([0, q[1], q[2], q[1], q[4]]), ap ? 1 : 0);
      if (k < 0) return E('#N/A');
      return get(q[1] + col - 1, q[2] + k);
    },
    INDEX: (a) => {
      if (a.length < 2 || a.length > 3) return E('#VALUE!');
      const q = rect(a[0]);
      if (!q) return E('#VALUE!');
      let row = W(N(ev(a[1])));
      if (isE(row)) return row;
      let col = 1;
      if (a.length === 3) { col = W(N(ev(a[2]))); if (isE(col)) return col; }
      else if (q[2] === q[4] && q[3] > q[1]) { col = row; row = 1; }
      if (row < 1 || col < 1) return E('#VALUE!');
      if (row > q[4] - q[2] + 1 || col > q[3] - q[1] + 1) return E('#REF!');
      return get(q[1] + col - 1, q[2] + row - 1);
    },
    MATCH: (a) => {
      if (a.length < 2 || a.length > 3) return E('#VALUE!');
      const v = ev(a[0]);
      if (isE(v)) return v;
      if (v === null) return E('#N/A');
      const q = rect(a[1]);
      if (!q) return E('#VALUE!');
      let t = 1;
      if (a.length === 3) { t = W(N(ev(a[2]))); if (isE(t)) return t; t = Math.sign(t); }
      if (q[2] !== q[4] && q[1] !== q[3]) return E('#N/A');
      const k = L(v, cells(q), t);
      return k < 0 ? E('#N/A') : k + 1;
    },
    CONCAT: (a) => {
      let s = '';
      for (const x of a) {
        const q = rect(x);
        const vs = q ? cells(q) : [ev(x)];
        for (const v of vs) { const t = S(v); if (isE(t)) return t; s += t; }
      }
      return s;
    },
    LEFT: (a) => side(a, 1),
    RIGHT: (a) => side(a, 0),
    LEN: (a) => { if (a.length !== 1) return E('#VALUE!'); const t = S(ev(a[0])); return isE(t) ? t : t.length; },
    DATE: (a) => {
      if (a.length !== 3) return E('#VALUE!');
      const p = [];
      for (const x of a) { const v = W(N(ev(x))); if (isE(v)) return v; p.push(v); }
      const y = p[0], m = p[1], d = p[2];
      if (y < 1900 || y > 9999) return E('#NUM!');
      const mo = y * 12 + m - 1, yy = fl(mo / 12), s = days(yy, mo - yy * 12 + 1, 1) + d - 1 - EP;
      if (s < 61 || s > 2958465) return E('#NUM!');
      return s;
    },
    YEAR: (a) => part(a, 0),
    MONTH: (a) => part(a, 1),
    DAY: (a) => part(a, 2),
  };
  function bin(op, a, b) {
    if (op === '&') { const s = S(a); if (isE(s)) return s; const t = S(b); return isE(t) ? t : s + t; }
    if (op === '=' || op === '<>' || op === '<' || op === '>' || op === '<=' || op === '>=') {
      if (isE(a)) return a;
      if (isE(b)) return b;
      const o = O(a, b);
      return op === '=' ? o === 0 : op === '<>' ? o !== 0 : op === '<' ? o < 0 : op === '>' ? o > 0 : op === '<=' ? o <= 0 : o >= 0;
    }
    const x = N(a);
    if (isE(x)) return x;
    const y = N(b);
    if (isE(y)) return y;
    if (op === '+') return fin(x + y);
    if (op === '-') return fin(x - y);
    if (op === '*') return fin(x * y);
    if (op === '/') return y === 0 ? E('#DIV/0!') : fin(x / y);
    if (x === 0 && y === 0) return E('#NUM!');
    if (x === 0 && y < 0) return E('#DIV/0!');
    const p = Math.pow(x, y);
    return Number.isNaN(p) ? E('#NUM!') : fin(p);
  }
  function ev(n) {
    const k = n[0];
    if (k === 'l') return n[1];
    if (k === 'r') return get(n[1], n[2]);
    if (k === 'g') return E('#VALUE!');
    if (k === 'm') return E('#NAME?');
    if (k === 'n') { const v = ev(n[2]); if (n[1] === '+') return v; const x = N(v); return isE(x) ? x : x === 0 ? 0 : -x; }
    if (k === 'p') { const x = N(ev(n[1])); return isE(x) ? x : x / 100; }
    if (k === 'f') { const f = Fns[n[1]]; return f === undefined || !Object.hasOwn(Fns, n[1]) ? E('#NAME?') : f(n[2]); }
    return bin(n[1], ev(n[2]), ev(n[3]));
  }
  const fmt = (v) => isE(v) ? v.e : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v === 'string' ? JSON.stringify(v) : v === null ? '0' : String(v === 0 ? 0 : v);
  return F.map((x) => String.fromCharCode(64 + x.c) + x.r + '\t' + fmt(get(x.c, x.r)) + '\n').join('');
}

for (const id of readdirSync(I).sort()) {
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'values.txt'), workbook(readFileSync(join(I, id, 'workbook.txt'), 'utf8')));
}
