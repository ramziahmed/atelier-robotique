// Interpréteur pédagogique : un sous-ensemble du C++ Arduino et de Python.
// Le code de l'élève est lu et exécuté pas à pas ici, jamais transmis au navigateur (pas d'eval).
const Moteur = (() => {
class Fl { constructor(n) { this.n = n; } }              // nombre à virgule
class Erreur extends Error { constructor(m, l) { super(m); this.l = l; } }
const nb = (v, l) => { const n = v instanceof Fl ? v.n : v === true ? 1 : v === false ? 0 : v; if (typeof n !== 'number') throw new Erreur(`un nombre est attendu, pas ${typeof v === 'string' ? 'le texte « ' + v + ' »' : 'cette valeur'}`, l); return n; };
const vrai = v => v instanceof Fl ? v.n !== 0 : Array.isArray(v) ? v.length > 0 : !!v;
const texte = (v, py) => v instanceof Fl ? (py ? (Number.isInteger(v.n) ? v.n.toFixed(1) : String(+v.n.toPrecision(16))) : v.n.toFixed(2))
  : typeof v === 'boolean' ? (py ? (v ? 'True' : 'False') : v ? '1' : '0') : v == null ? (py ? 'None' : '')
  : Array.isArray(v) ? '[' + v.map(x => typeof x === 'string' ? `'${x}'` : texte(x, py)).join(', ') + ']' : typeof v === 'object' || typeof v === 'function' ? '<objet>' : String(v);

// ---------- Découpage en mots ----------
const ECH = { n: '\n', t: '\t', r: '\r', 0: '\0' };
const chaine = s => s.replace(/\\(.)/gs, (_, x) => ECH[x] ?? x);
const nombre = s => { const p = s.replace(/_/g, ''); if (/^0[xb]/i.test(p)) return parseInt(p.slice(2).replace(/[ul]+$/i, ''), /^0x/i.test(p) ? 16 : 2); const q = p.replace(/[uUlLfF]+$/, ''); return /[.eE]/.test(q) || /f$/i.test(p) ? new Fl(parseFloat(q)) : parseInt(q, 10); };
const NUM = '0[xX][\\da-fA-F]+[uUlL]*|0[bB][01]+|(?:\\d[\\d_]*\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?[uUlLfF]*';
const RC = new RegExp(`(\\s+|//[^\\n]*|/\\*[\\s\\S]*?\\*/)|(#[^\\n]*)|(${NUM})|"((?:\\\\.|[^"\\\\\\n])*)"|'((?:\\\\.|[^'\\\\\\n])+)'|([A-Za-zÀ-ÿ_][\\wÀ-ÿ]*)|(<<=|>>=|\\+\\+|--|&&|\\|\\||[-+*/%&|^=!<>]=|<<|>>|->|::|[-+*/%=<>!&|^~?:;,.(){}\\[\\]])`, 'y');
const RP = new RegExp(`([ \\t\\r]+|\\\\\\n|#[^\\n]*)|(\\n)|(${NUM})|([fF]?)(?:"""([\\s\\S]*?)"""|"((?:\\\\.|[^"\\\\\\n])*)"|'((?:\\\\.|[^'\\\\\\n])*)')|([A-Za-zÀ-ÿ_][\\wÀ-ÿ]*)|(\\*\\*=?|//=?|->|[-+*/%&|^=!<>]=|<<|>>|[-+*/%=<>&|^~:;,.(){}\\[\\]@])`, 'y');

function motsC(src, l = 1) {
  const T = [], def = new Map(); let i = 0;
  while (i < src.length) {
    RC.lastIndex = i; const m = RC.exec(src); if (!m) throw new Erreur(`caractère inattendu : ${src[i]}`, l); i = RC.lastIndex;
    if (m[2]) { const d = /^#define\s+(\w+)\s+(.+)/.exec(m[2]); if (d) def.set(d[1], motsC(d[2], l).slice(0, -1)); }
    else if (m[3]) T.push({ k: 'num', v: nombre(m[3]), l });
    else if (m[4] !== undefined) T.push({ k: 'str', v: chaine(m[4]), l });
    else if (m[5] !== undefined) T.push({ k: 'str', v: chaine(m[5]), l });
    else if (m[6]) { if (def.has(m[6])) T.push(...def.get(m[6]).map(t => ({ ...t, l }))); else T.push({ k: 'id', v: m[6], l }); }
    else if (m[7]) T.push({ k: 'op', v: m[7], l });
    l += m[0].split('\n').length - 1;
  }
  T.push({ k: 'fin', v: 'la fin du programme', l }); return T;
}
function motsPy(src) {
  src += '\n'; const T = [], pile = [0]; let i = 0, l = 1, prof = 0, debut = true;
  while (i < src.length) {
    if (debut && !prof) {
      const m = /^([ \t]*)(#[^\n]*|\r?)(\n)?/.exec(src.slice(i, i + 2000));
      if (m[3]) { i += m[0].length; l++; continue; }
      const n = m[1].replace(/\t/g, '    ').length; i += m[1].length; debut = false;
      if (n > pile.at(-1)) { pile.push(n); T.push({ k: 'dec', v: 'un décalage', l }); }
      while (n < pile.at(-1)) { pile.pop(); T.push({ k: 'fdec', v: 'une fin de bloc', l }); }
      if (n !== pile.at(-1)) throw new Erreur('le décalage de cette ligne ne correspond à aucun bloc', l);
    }
    if (i >= src.length) break;
    RP.lastIndex = i; const m = RP.exec(src); if (!m) throw new Erreur(`caractère inattendu : ${src[i]}`, l); i = RP.lastIndex;
    const s = m[5] ?? m[6] ?? m[7];
    if (m[2]) { if (!prof) { T.push({ k: 'nl', v: 'la fin de ligne', l }); debut = true; } }
    else if (m[3]) T.push({ k: 'num', v: nombre(m[3]), l });
    else if (s !== undefined) T.push({ k: m[4] ? 'fstr' : 'str', v: m[4] ? s : chaine(s), l });
    else if (m[8]) T.push({ k: 'id', v: m[8], l });
    else if (m[9]) { if ('([{'.includes(m[9])) prof++; if (')]}'.includes(m[9])) prof--; T.push({ k: 'op', v: m[9], l }); }
    l += m[0].split('\n').length - 1;
  }
  while (pile.pop() > 0) T.push({ k: 'fdec', v: 'une fin de bloc', l });
  T.push({ k: 'fin', v: 'la fin du programme', l }); return T;
}

// ---------- Analyse ----------
const PC = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
const PP = { or: 1, and: 2, '==': 4, '!=': 4, '<': 4, '>': 4, '<=': 4, '>=': 4, in: 4, is: 4, not: 4, '|': 5, '^': 6, '&': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '//': 10, '%': 10 };
const QUAL = new Set(['const', 'static', 'volatile', 'unsigned', 'signed', 'constexpr', 'long', 'short']);
const BASE = new Set(['void', 'int', 'float', 'double', 'bool', 'boolean', 'char', 'byte', 'String', 'word', 'auto', 'size_t', 'uint8_t', 'int8_t', 'int16_t', 'uint16_t', 'int32_t', 'uint32_t', 'Servo', 'WebServer', 'SoftwareSerial']);
const AFF = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '//=', '**=']);
class Analyse {
  constructor(T, py) { this.T = T; this.i = 0; this.py = py; }
  get t() { return this.T[this.i]; }
  est(v) { const t = this.t; return (t.k === 'op' || t.k === 'id') && t.v === v; }
  a(v) { if (this.est(v)) { this.i++; return true; } return false; }
  err(m, t = this.t) { throw new Erreur(m, t.l); }
  veut(v) { if (!this.a(v)) { const p = this.T[this.i - 1] || this.t; this.err(`il manque « ${v} » avant ${this.t.k === 'op' || this.t.k === 'id' ? '« ' + this.t.v + ' »' : this.t.v ?? 'la suite'}`, v === ';' || v === ')' ? p : this.t); } }
  nom() { const t = this.t; if (t.k !== 'id') this.err('un nom est attendu ici'); this.i++; return t.v; }
  // Expressions
  expr() {
    const l = this.t.l;
    if (this.py) {
      if (this.a('lambda')) { const p = []; while (!this.est(':')) { p.push({ n: this.nom() }); if (!this.a(',')) break; } this.veut(':'); return { k: 'lam', p, b: { k: 'ret', e: this.expr(), l }, l }; }
      const e = this.bin(1); if (this.a('if')) { const c = this.bin(1); this.veut('else'); return { k: 'cond', c, a: e, b: this.expr(), l }; } return e;
    }
    const e = this.bin(1);
    if (this.a('?')) { const a = this.expr(); this.veut(':'); return { k: 'cond', c: e, a, b: this.expr(), l }; }
    if (this.t.k === 'op' && AFF.has(this.t.v)) { const op = this.t.v; this.i++; return { k: 'aff', c: this.cible(e), op: op.slice(0, -1), e: this.expr(), l }; }
    return e;
  }
  cible(e) { if (!['nom', 'mem', 'idx', 'liste'].includes(e.k)) throw new Erreur('on ne peut pas affecter une valeur à cette expression', e.l); return e; }
  bin(min) {
    const P = this.py ? PP : PC; let g;
    if (this.py && this.est('not') && min <= 3) { const l = this.t.l; this.i++; g = { k: 'un', op: '!', e: this.bin(4), l }; } else g = this.una();
    for (;;) {
      const t = this.t; let op = t.v; if (t.k !== 'op' && t.k !== 'id' || !Object.hasOwn(P, op) || P[op] < min) return g;
      const p = P[op]; this.i++;
      if (op === 'not') { this.veut('in'); op = 'not in'; } else if (op === 'is') op = this.a('not') ? '!=' : '==';
      const d = this.bin(p + 1);
      if (this.py && p === 4 && g.cmp) g = { k: 'bin', op: 'and', a: g, b: { k: 'bin', op, a: g.fin, b: d, l: t.l }, l: t.l, cmp: 1, fin: d };
      else g = { k: 'bin', op: op === '&&' ? 'and' : op === '||' ? 'or' : op, a: g, b: d, l: t.l, cmp: p === 4, fin: d };
    }
  }
  type() { let q = [], b = ''; while (this.t.k === 'id' && (QUAL.has(this.t.v) || BASE.has(this.t.v) && !b)) { if (BASE.has(this.t.v)) b = this.t.v; else q.push(this.t.v); this.i++; }
    let ptr = false; while (this.est('*') || this.est('&')) { ptr = this.est('*') || ptr; this.i++; }
    const u = q.includes('unsigned'), lg = q.includes('long');
    const t = b === 'float' || b === 'double' ? 'float' : b === 'bool' || b === 'boolean' ? 'bool' : b === 'String' || b === 'char' && ptr ? 'String' : b === 'char' || b === 'auto' || b === 'int8_t' ? 'auto' : b === 'byte' || b === 'uint8_t' ? 'byte'
      : b === 'uint32_t' || u && lg ? 'ulong' : b === 'int32_t' || lg ? 'long' : u || b === 'word' || b === 'uint16_t' || b === 'size_t' ? 'uint' : ['void', 'Servo', 'WebServer', 'SoftwareSerial'].includes(b) ? b : 'int';
    return { t, cst: q.includes('const') && !ptr || q.includes('constexpr'), stat: q.includes('static') }; }
  estType(o = 0) { const t = this.T[this.i + o]; return t.k === 'id' && (QUAL.has(t.v) || BASE.has(t.v)); }
  una() {
    const t = this.t, l = t.l;
    if (t.k === 'op') {
      if ('+-~'.includes(t.v) || !this.py && t.v === '!') { this.i++; return { k: 'un', op: t.v, e: this.una(), l }; }
      if (!this.py && (t.v === '++' || t.v === '--')) { this.i++; return { k: 'inc', c: this.cible(this.una()), d: t.v === '++' ? 1 : -1, av: 1, l }; }
      if (!this.py && t.v === '(' && this.estType(1)) { this.i++; const ty = this.type(); this.veut(')'); return { k: 'cast', t: ty.t, e: this.una(), l }; }
      if (!this.py && (t.v === '&' || t.v === '*')) this.err('les pointeurs ne sont pas pris en charge par le simulateur');
    }
    let e = this.prim();
    for (;;) {
      const l = this.t.l;
      if (this.a('(')) { const a = [], kw = {}; while (!this.est(')')) { if (this.py && this.t.k === 'id' && this.T[this.i + 1].v === '=' && this.T[this.i + 1].k === 'op') { const n = this.nom(); this.i++; kw[n] = this.expr(); } else a.push(this.expr()); if (!this.a(',')) break; } this.veut(')'); e = { k: 'app', f: e, a, kw, l }; }
      else if (this.a('.')) e = { k: 'mem', o: e, n: this.nom(), l };
      else if (this.a('[')) { const i = this.expr(); this.veut(']'); e = { k: 'idx', o: e, i, l }; }
      else if (!this.py && (this.est('++') || this.est('--'))) { e = { k: 'inc', c: this.cible(e), d: this.t.v === '++' ? 1 : -1, l }; this.i++; }
      else if (this.py && this.a('**')) e = { k: 'bin', op: '**', a: e, b: this.una(), l };
      else return e;
    }
  }
  prim() {
    const t = this.t, l = t.l; this.i++;
    if (t.k === 'num') return { k: 'val', v: t.v, l };
    if (t.k === 'str' || t.k === 'fstr') {
      const parts = []; let x = t;
      for (;;) { if (x.k === 'str') parts.push({ k: 'val', v: x.v, l }); else this.fstr(x, parts); if (this.t.k !== 'str' && this.t.k !== 'fstr') break; x = this.t; this.i++; }
      return parts.length === 1 && parts[0].k === 'val' ? parts[0] : { k: 'fstr', p: parts, l };
    }
    if (t.k === 'op' && t.v === '(') { if (this.py && this.a(')')) return { k: 'liste', e: [], l }; const e = this.expr(); if (this.py && this.est(',')) { const L = [e]; while (this.a(',')) { if (this.est(')')) break; L.push(this.expr()); } this.veut(')'); return { k: 'liste', e: L, l }; } this.veut(')'); return e; }
    if (this.py && t.k === 'op' && t.v === '[' || !this.py && t.k === 'op' && t.v === '{') { const f = this.py ? ']' : '}', L = []; while (!this.est(f)) { L.push(this.expr()); if (!this.a(',')) break; } this.veut(f); return { k: 'liste', e: L, l }; }
    if (!this.py && t.k === 'op' && t.v === '[') { this.a('&') || this.a('='); this.veut(']'); const p = this.a('(') ? this.params() : []; return { k: 'lam', p, b: this.bloc(), l }; }
    if (t.k === 'id') {
      const C = this.py ? { True: true, False: false, None: null } : { true: true, false: false };
      if (Object.hasOwn(C, t.v)) return { k: 'val', v: C[t.v], l };
      if (!this.py && BASE.has(t.v) && this.est('(')) { this.i--; const ty = this.type(); this.veut('('); const e = this.expr(); while (this.a(',')) this.expr(); this.veut(')'); return { k: 'cast', t: ty.t, e, l }; }
      return { k: 'nom', n: t.v, l };
    }
    this.i--; this.err(t.k === 'fin' ? 'le programme s’arrête trop tôt : il manque sans doute une accolade ou une parenthèse' : `« ${t.v} » est inattendu ici`);
  }
  fstr(t, out) { const re = /\{\{|\}\}|\{([^{}]*)\}|[^{}]+/g; let m; while (m = re.exec(t.v)) { if (m[1] === undefined) out.push({ k: 'val', v: chaine(m[0] === '{{' ? '{' : m[0] === '}}' ? '}' : m[0]), l: t.l }); else { const d = /^(.*?)(?::([^:]*))?$/s.exec(m[1]), T = motsPy(d[1].trim()); T.forEach(x => x.l = t.l); out.push({ k: 'fmt', e: new Analyse(T, true).expr(), f: d[2] || '', l: t.l }); } } }
  // Instructions C++
  params() { const p = []; while (!this.est(')')) { if (!this.estType()) this.err('le type du paramètre est attendu'); const ty = this.type(); if (this.est(')')) break; p.push({ n: this.nom(), t: ty.t }); if (this.a('[')) { this.veut(']'); p.at(-1).t = 'auto'; } if (!this.a(',')) break; } this.veut(')'); return p; }
  bloc() { const l = this.t.l; this.veut('{'); const b = []; while (!this.est('}')) { if (this.t.k === 'fin') throw new Erreur('l’accolade ouverte ici n’est jamais fermée', l); b.push(this.instr()); } this.i++; return { k: 'bloc', b, l }; }
  decl(glob) {
    const l = this.t.l, ty = this.type(), D = [];
    do {
      this.a('*'); const n = this.nom();
      if (glob && this.est('(') && (this.T[this.i + 1].v === ')' || this.estType(1))) { this.i++; const p = this.params(); if (this.a(';')) return { k: 'bloc', b: [] }; return { k: 'fonc', n, p, b: this.bloc(), t: ty.t, l }; }
      const d = { n, ...ty, l };
      if (this.a('[')) { d.tab = true; if (!this.est(']')) d.taille = this.expr(); this.veut(']'); }
      if (this.a('=')) d.e = this.expr(); else if (this.a('(')) { d.args = []; while (!this.est(')')) { d.args.push(this.expr()); if (!this.a(',')) break; } this.veut(')'); } else if (this.est('{')) d.e = this.prim();
      D.push(d);
    } while (this.a(','));
    this.veut(';'); return { k: 'decl', D, l };
  }
  instr() {
    const l = this.t.l;
    if (this.est('{')) return this.bloc();
    if (this.a(';')) return { k: 'bloc', b: [], l };
    if (this.a('if')) { this.veut('('); const c = this.expr(); this.veut(')'); const a = this.instr(); return { k: 'si', c, a, b: this.a('else') ? this.instr() : null, l }; }
    if (this.a('while')) { this.veut('('); const c = this.expr(); this.veut(')'); return { k: 'tant', c, b: this.instr(), l }; }
    if (this.a('do')) { const b = this.instr(); this.veut('while'); this.veut('('); const c = this.expr(); this.veut(')'); this.veut(';'); return { k: 'faire', c, b, l }; }
    if (this.a('for')) {
      this.veut('('); let i = null;
      if (this.estType()) { const s = this.i, ty = this.type(), n = this.nom(); if (this.a(':')) { const e = this.expr(); this.veut(')'); return { k: 'pour', v: { k: 'nom', n }, t: ty.t, e, b: this.instr(), l }; } this.i = s; i = this.decl(); }
      else if (!this.a(';')) { i = { k: 'ex', e: this.expr(), l }; this.veut(';'); }
      const c = this.est(';') ? null : this.expr(); this.veut(';'); const p = []; while (!this.est(')')) { p.push(this.expr()); if (!this.a(',')) break; } this.veut(')');
      return { k: 'for', i, c, p, b: this.instr(), l };
    }
    if (this.a('switch')) { this.veut('('); const e = this.expr(); this.veut(')'); this.veut('{'); const cas = []; while (!this.a('}')) { let c = null; if (this.a('default')) c = null; else { this.veut('case'); c = this.expr(); } this.veut(':'); const b = []; while (!this.est('case') && !this.est('default') && !this.est('}')) b.push(this.instr()); cas.push({ c, b }); } return { k: 'selon', e, cas, l }; }
    if (this.a('return')) { const e = this.est(';') ? null : this.expr(); this.veut(';'); return { k: 'ret', e, l }; }
    if (this.a('break')) { this.veut(';'); return { k: 'brk', l }; }
    if (this.a('continue')) { this.veut(';'); return { k: 'cnt', l }; }
    if (['struct', 'class', 'enum', 'template', 'typedef', 'goto'].includes(this.t.v)) this.err(`« ${this.t.v} » n’est pas pris en charge par le simulateur`);
    if (this.estType() && !(this.T[this.i + 1].v === '(')) return this.decl();
    const e = this.expr(); this.veut(';'); return { k: 'ex', e, l };
  }
  progC() { const b = []; while (this.t.k !== 'fin') { if (this.a(';')) continue; if (['struct', 'class', 'enum', 'template', 'typedef'].includes(this.t.v)) this.err(`« ${this.t.v} » n’est pas pris en charge par le simulateur`); if (!this.estType()) this.err(`« ${this.t.v} » est inattendu ici : hors des fonctions, on ne trouve que des déclarations`); b.push(this.decl(true)); } return b; }
  // Instructions Python
  suite() { this.veut(':'); if (this.t.k !== 'nl') return this.ligne(); this.i++; if (this.t.k !== 'dec') this.err('le bloc doit être décalé de quatre espaces'); this.i++; const b = []; while (this.t.k !== 'fdec') b.push(this.pi()); this.i++; return { k: 'bloc', b }; }
  ligne() { const b = [this.simple()]; while (this.a(';') && this.t.k !== 'nl') b.push(this.simple()); if (this.t.k !== 'nl') this.err(`« ${this.t.v} » est inattendu ici`); this.i++; return b.length > 1 ? { k: 'bloc', b } : b[0]; }
  nuplet() { const e = this.expr(); if (!this.est(',')) return e; const L = [e]; while (this.a(',')) { if (this.t.k === 'nl' || this.est('=')) break; L.push(this.expr()); } return { k: 'liste', e: L, l: e.l }; }
  simple() {
    const l = this.t.l;
    if (this.a('pass')) return { k: 'bloc', b: [], l };
    if (this.a('break')) return { k: 'brk', l };
    if (this.a('continue')) return { k: 'cnt', l };
    if (this.a('return')) return { k: 'ret', e: this.t.k === 'nl' ? null : this.nuplet(), l };
    if (this.a('global')) { const n = [this.nom()]; while (this.a(',')) n.push(this.nom()); return { k: 'glob', n, l }; }
    if (this.a('import')) { const n = []; do { const m = this.nom(); n.push({ m, a: this.a('as') ? this.nom() : m }); } while (this.a(',')); return { k: 'imp', n, l }; }
    if (this.a('from')) { const m = this.nom(); this.veut('import'); const p = this.a('('), n = []; do { const x = this.nom(); n.push({ x, a: this.a('as') ? this.nom() : x }); } while (this.a(',') && !this.est(')')); if (p) this.veut(')'); return { k: 'depuis', m, n, l }; }
    const e = this.nuplet();
    if (this.t.k === 'op' && AFF.has(this.t.v)) { const op = this.t.v.slice(0, -1); this.i++; return { k: 'ex', e: { k: 'aff', c: this.cible(e), op, e: this.nuplet(), l }, l }; }
    return { k: 'ex', e, l };
  }
  pi() {
    const l = this.t.l;
    if (this.t.k === 'dec') this.err('cette ligne est décalée sans raison');
    if (this.a('if')) { const f = () => { const c = this.expr(), a = this.suite(); return { k: 'si', c, a, b: this.a('elif') ? f() : this.a('else') ? this.suite() : null, l }; }; return f(); }
    if (this.a('while')) { const c = this.expr(); return { k: 'tant', c, b: this.suite(), l }; }
    if (this.a('for')) { let v = { k: 'nom', n: this.nom(), l }; if (this.est(',')) { const L = [v]; while (this.a(',')) L.push({ k: 'nom', n: this.nom(), l }); v = { k: 'liste', e: L, l }; } this.veut('in'); const e = this.expr(); return { k: 'pour', v, e, b: this.suite(), l }; }
    if (this.a('def')) { const n = this.nom(), p = []; this.veut('('); while (!this.est(')')) { const x = { n: this.nom() }; if (this.a('=')) x.d = this.expr(); p.push(x); if (!this.a(',')) break; } this.veut(')'); return { k: 'fonc', n, p, b: this.suite(), l }; }
    if (['class', 'try', 'with', 'async', 'raise', 'del'].includes(this.t.v) && this.t.k === 'id') this.err(`« ${this.t.v} » n’est pas pris en charge par le simulateur`);
    return this.ligne();
  }
  progPy() { const b = []; while (this.t.k !== 'fin') b.push(this.pi()); return b; }
}

// ---------- Exécution ----------
class Portee { constructor(p) { this.p = p; this.v = new Map(); this.g = null; } ou(n) { let s = this; while (s) { if (s.v.has(n)) return s.v.get(n); s = s.p; } } get racine() { let s = this; while (s.p) s = s.p; return s; } }
const BRK = { s: 1 }, CNT = { s: 2 };
// env : { globales: {nom: valeur}, classes: {Servo: args => objet}, modules: {time: {...}}, bits: 16 ou 32 }
function creer(src, langue, env) {
  const py = langue === 'python', arbre = py ? new Analyse(motsPy(src), true).progPy() : new Analyse(motsC(src)).progC();
  const G = new Portee(null); let prof = 0;
  for (const n of Object.keys(env.globales)) G.v.set(n, { v: env.globales[n], sys: 1 });
  const conv = (t, v, l) => { if (py || t === undefined || t === 'auto' || t === 'void' || t === 'Servo' || t === 'WebServer' || t === 'SoftwareSerial' || Array.isArray(v)) return v; if (t === 'String') return texte(v); if (t === 'bool') return vrai(v); if (t === 'float') return new Fl(nb(v, l)); if (typeof v === 'string' && v.length === 1) v = v.charCodeAt(0);
    const n = Math.trunc(nb(v, l)); return t === 'byte' ? n & 255 : t === 'ulong' ? n >>> 0 : t === 'long' || env.bits === 32 && t === 'int' ? n | 0 : t === 'uint' ? (env.bits === 32 ? n >>> 0 : n & 65535) : (n << 16) >> 16; };
  const car = (x, y) => !py && typeof x === 'string' && x.length === 1 && (typeof y === 'number' || y instanceof Fl) ? x.charCodeAt(0) : x;
  const egal = (x, y) => egal2(car(x, y), car(y, x)), egal2 = (a, b) => typeof a === 'string' || typeof b === 'string' || a == null || b == null || typeof a === 'object' && !(a instanceof Fl) || typeof b === 'object' && !(b instanceof Fl) || typeof a === 'function' ? a === b : nb(a) === nb(b);
  function calc(op, a, b, l) {
    if (op === '==') return egal(a, b); if (op === '!=') return !egal(a, b);
    if (op === 'in' || op === 'not in') { const r = Array.isArray(b) ? b.some(x => egal(x, a)) : String(b).includes(a); return op === 'in' ? r : !r; }
    if (typeof a === 'string' || typeof b === 'string') {
      if (op === '+') { if (py && typeof a !== typeof b) throw new Erreur('on ne peut pas additionner du texte et un nombre : utilise str() ou une f-string', l); return texte(a) + texte(b); }
      if (py && op === '*') return String(a).repeat(Math.max(0, Math.min(200, nb(b, l))));
      if (typeof a === typeof b && '<=>='.includes(op)) return op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b;
    }
    if (!py) { a = car(a, 0); b = car(b, 0); } // en C++, un caractère est aussi un nombre : c - '0'
    if (py && op === '*' && Array.isArray(a)) return Array.from({ length: Math.min(5000, a.length * nb(b, l)) }, (_, i) => a[i % a.length]);
    const x = nb(a, l), y = nb(b, l), f = a instanceof Fl || b instanceof Fl, R = n => f ? new Fl(n) : n;
    switch (op) {
      case '<': return x < y; case '>': return x > y; case '<=': return x <= y; case '>=': return x >= y;
      case '+': return R(x + y); case '-': return R(x - y); case '*': return R(x * y);
      case '/': if (!y && (py || !f)) throw new Erreur('division par zéro', l); return py ? new Fl(x / y) : f ? new Fl(x / y) : Math.trunc(x / y);
      case '//': if (!y) throw new Erreur('division par zéro', l); return R(Math.floor(x / y));
      case '%': if (!y) throw new Erreur('division par zéro', l); if (!py && f) throw new Erreur('« % » ne marche qu’avec des entiers', l); return R(py ? ((x % y) + y) % y : x % y);
      case '**': return f || y < 0 ? new Fl(x ** y) : x ** y;
      case '&': return x & y; case '|': return x | y; case '^': return x ^ y; case '<<': return x << y; case '>>': return x >> y;
    }
    throw new Erreur(`opération « ${op} » impossible ici`, l);
  }
  const cell = (n, s, l) => { const c = s.ou(n); if (!c) throw new Erreur(`« ${n} » n’existe pas (ou pas dans ce simulateur) : vérifie l’orthographe et les majuscules`, l); return c; };
  const indice = (o, i, l) => { if (!Array.isArray(o) && typeof o !== 'string') throw new Erreur('seuls les tableaux et les textes acceptent [ ]', l); let k = Math.trunc(nb(i, l)); if (py && k < 0) k += o.length; if (k < 0 || k >= o.length) throw new Erreur(`l’indice ${k} sort du tableau, qui va de 0 à ${o.length - 1}`, l); return k; };
  function membre(o, n, l) {
    if (o && o.g && Object.hasOwn(o.g, n)) return o.g[n]();
    if (o && o.m && Object.hasOwn(o.m, n)) return o.m[n];
    if (Array.isArray(o)) { if (n === 'append') return ([x]) => { if (o.length > 5000) throw new Erreur('liste trop longue pour le simulateur', l); o.push(x); return null; }; if (n === 'pop') return () => o.pop() ?? null; }
    if (typeof o === 'string') { const S = { length: () => o.length, toInt: () => parseInt(o, 10) || 0, toFloat: () => new Fl(parseFloat(o) || 0), c_str: () => o, upper: () => o.toUpperCase(), lower: () => o.toLowerCase(), strip: () => o.trim() }; if (Object.hasOwn(S, n)) return S[n]; }
    throw new Erreur(`« .${n} » n’existe pas ici (ou pas dans ce simulateur)`, l);
  }
  function* affecter(c, v, s, l) {
    if (c.k === 'nom') {
      if (py) { let z = s; if (s.g && s.g.has(c.n)) z = s.racine; const x = z.v.get(c.n); if (x) { x.v = v; x.sys = 0; } else z.v.set(c.n, { v }); return v; }
      const x = cell(c.n, s, l); if (x.sys) throw new Erreur(`« ${c.n} » est réservé, choisis un autre nom`, l); if (x.cst) throw new Erreur(`« ${c.n} » est une constante (const) : sa valeur ne peut pas changer`, l); return x.v = conv(x.t, v, l);
    }
    if (c.k === 'idx') { const o = yield* ev(c.o, s), i = indice(o, yield* ev(c.i, s), l); if (typeof o === 'string') throw new Erreur('un texte ne se modifie pas lettre par lettre ici', l); return o[i] = conv(o.type, v, l); }
    if (c.k === 'mem') { const o = yield* ev(c.o, s); if (o && o.s && Object.hasOwn(o.s, c.n)) { o.s[c.n](v); return v; } throw new Erreur(`« .${c.n} » ne se modifie pas`, l); }
    if (!Array.isArray(v) || v.length !== c.e.length) throw new Erreur('il faut autant de valeurs que de variables', l);
    for (let i = 0; i < v.length; i++) yield* affecter(c.e[i], v[i], s, l); return v;
  }
  function* appel(f, a, kw, l) {
    if (typeof f === 'function') { let r; try { r = f(a, kw || {}); } catch (e) { if (e instanceof Erreur && !e.l) e.l = l; throw e; } if (r && r.next) return yield* r; if (r && r.appeler) return yield* appel(r.appeler, [], null, l); if (r && r.attendre !== undefined) { yield Math.max(r.attendre, .001); return null; } return r === undefined ? null : r; }
    if (!f || !f.corps) throw new Erreur('ceci n’est pas une fonction', l);
    if (++prof > 150) throw new Erreur('trop d’appels imbriqués : la fonction s’appelle-t-elle elle-même sans fin ?', l);
    const s = new Portee(f.s); s.fn = true; if (a.length > f.p.length) throw new Erreur(`trop de valeurs : la fonction en attend ${f.p.length}`, l);
    for (let i = 0; i < f.p.length; i++) { const p = f.p[i]; let v = i < a.length ? a[i] : kw && Object.hasOwn(kw, p.n) ? kw[p.n] : p.d ? yield* ev(p.d, f.s) : undefined; if (v === undefined) throw new Erreur(`il manque la valeur « ${p.n} » dans l’appel`, l); s.v.set(p.n, { v: conv(p.t, v, l), t: p.t }); }
    yield 0; const r = yield* ex(f.corps, s); prof--; const v = r && r.ret !== undefined ? r.ret : null; return f.t && f.t !== 'void' && v !== null ? conv(f.t, v, l) : v;
  }
  const format = (v, f, l) => { let m = /^(0?)(\d*)(?:\.(\d+))?([fd%]?)$/.exec(f); if (!m) throw new Erreur(`format « ${f} » non pris en charge`, l); let t = m[4] === '%' ? (nb(v, l) * 100).toFixed(m[3] ?? 6) + '%' : m[3] !== undefined ? nb(v, l).toFixed(+m[3]) : m[4] === 'f' ? nb(v, l).toFixed(6) : texte(v, py); return t.padStart(+m[2] || 0, m[1] || ' '); };
  function* ev(n, s) {
    switch (n.k) {
      case 'val': return n.v;
      case 'nom': return cell(n.n, s, n.l).v;
      case 'fstr': { let t = ''; for (const p of n.p) t += texte(yield* ev(p, s), py); return t; }
      case 'fmt': return format(yield* ev(n.e, s), n.f, n.l);
      case 'liste': { const L = []; for (const e of n.e) L.push(yield* ev(e, s)); return L; }
      case 'cond': return vrai(yield* ev(n.c, s)) ? yield* ev(n.a, s) : yield* ev(n.b, s);
      case 'un': { const v = yield* ev(n.e, s); if (n.op === '!') return !vrai(v); const x = nb(v, n.l); return n.op === '~' ? ~x : n.op === '-' ? (v instanceof Fl ? new Fl(-x) : -x) : v; }
      case 'bin': { const a = yield* ev(n.a, s); if (n.op === 'and') { if (!vrai(a)) return py ? a : false; const b = yield* ev(n.b, s); return py ? b : vrai(b); } if (n.op === 'or') { if (vrai(a)) return py ? a : true; const b = yield* ev(n.b, s); return py ? b : vrai(b); } return calc(n.op, a, yield* ev(n.b, s), n.l); }
      case 'cast': return conv(n.t, yield* ev(n.e, s), n.l);
      case 'aff': { let v = yield* ev(n.e, s); if (n.op) v = calc(n.op, yield* ev(n.c, s), v, n.l); return yield* affecter(n.c, v, s, n.l); }
      case 'inc': { const a = yield* ev(n.c, s), b = calc('+', a, n.d, n.l), r = yield* affecter(n.c, b, s, n.l); return n.av ? r : a; }
      case 'idx': { const o = yield* ev(n.o, s); return o[indice(o, yield* ev(n.i, s), n.l)]; }
      case 'mem': return membre(yield* ev(n.o, s), n.n, n.l);
      case 'lam': return { corps: n.b, p: n.p, s };
      case 'app': { if (n.f.k === 'nom' && n.f.n === 'sizeof' && !py) { const v = yield* ev(n.a[0], s); return Array.isArray(v) ? v.length : 1; } const f = yield* ev(n.f, s), a = [], kw = {}; for (const x of n.a) a.push(yield* ev(x, s)); for (const k in n.kw) kw[k] = yield* ev(n.kw[k], s); return yield* appel(f, a, kw, n.l); }
    }
  }
  function* ex(n, s) {
    switch (n.k) {
      case 'bloc': { const z = py ? s : new Portee(s); for (const i of n.b) { const r = yield* ex(i, z); if (r) return r; } return; }
      case 'ex': yield* ev(n.e, s); return;
      case 'decl': for (const d of n.D) {
        if (d.stat && d.cell) { s.v.set(d.n, d.cell); continue; }
        let v; const C = env.classes && Object.hasOwn(env.classes, d.t) && env.classes[d.t];
        if (d.t === 'Servo' || d.t === 'WebServer' || d.t === 'SoftwareSerial') { if (!C) throw new Erreur(`« ${d.t} » n’est pas disponible sur cette carte virtuelle`, d.l); const a = []; for (const x of d.args || []) a.push(yield* ev(x, s)); v = C(a); }
        else if (d.tab) { v = d.e ? yield* ev(d.e, s) : []; if (Array.isArray(v)) { v = v.map(x => conv(d.t, x, d.l)); if (d.taille) { const t = nb(yield* ev(d.taille, s), d.l); if (t > 5000) throw new Erreur('tableau trop grand pour le simulateur', d.l); while (v.length < t) v.push(conv(d.t, 0, d.l)); } v.type = d.t; } }
        else v = conv(d.t, d.e ? yield* ev(d.e, s) : d.args && d.args[0] ? yield* ev(d.args[0], s) : d.t === 'String' ? '' : 0, d.l);
        if (s.v.has(d.n) && !s.v.get(d.n).sys) throw new Erreur(`« ${d.n} » est déjà déclaré`, d.l);
        const c = { v, t: d.tab ? 'auto' : d.t, cst: d.cst }; s.v.set(d.n, c); if (d.stat) d.cell = c;
      } return;
      case 'fonc': s.v.set(n.n, { v: { corps: n.b, p: n.p, s, t: n.t } }); return;
      case 'si': if (vrai(yield* ev(n.c, s))) return yield* ex(n.a, s); if (n.b) return yield* ex(n.b, s); return;
      case 'tant': while (vrai(yield* ev(n.c, s))) { yield 0; const r = yield* ex(n.b, s); if (r === BRK) break; if (r && r !== CNT) return r; } return;
      case 'faire': do { yield 0; const r = yield* ex(n.b, s); if (r === BRK) break; if (r && r !== CNT) return r; } while (vrai(yield* ev(n.c, s))); return;
      case 'for': { const z = new Portee(s); if (n.i) yield* ex(n.i, z); while (!n.c || vrai(yield* ev(n.c, z))) { yield 0; const r = yield* ex(n.b, z); if (r === BRK) break; if (r && r !== CNT) return r; for (const p of n.p) yield* ev(p, z); } return; }
      case 'pour': { const o = yield* ev(n.e, s); if (!Array.isArray(o) && typeof o !== 'string') throw new Erreur('on ne peut pas parcourir cette valeur', n.l); for (const x of o) { yield 0; let z = s; if (py) yield* affecter(n.v, x, s, n.l); else { z = new Portee(s); z.v.set(n.v.n, { v: conv(n.t, x, n.l), t: n.t }); } const r = yield* ex(n.b, z); if (r === BRK) break; if (r && r !== CNT) return r; } return; }
      case 'selon': { const v = yield* ev(n.e, s); let on = -1; for (let i = 0; i < n.cas.length && on < 0; i++) if (n.cas[i].c && egal(v, yield* ev(n.cas[i].c, s))) on = i; if (on < 0) on = n.cas.findIndex(c => !c.c); if (on < 0) return; const z = new Portee(s); for (; on < n.cas.length; on++) for (const i of n.cas[on].b) { const r = yield* ex(i, z); if (r === BRK) return; if (r) return r; } return; }
      case 'ret': return { ret: n.e ? yield* ev(n.e, s) : null };
      case 'brk': return BRK; case 'cnt': return CNT;
      case 'glob': s.g = new Set([...(s.g || []), ...n.n]); return;
      case 'imp': for (const { m, a } of n.n) { if (!Object.hasOwn(env.modules, m)) throw new Erreur(`le module « ${m} » n’est pas disponible dans le simulateur`, n.l); s.v.set(a, { v: { m: env.modules[m] } }); } return;
      case 'depuis': { if (!Object.hasOwn(env.modules, n.m)) throw new Erreur(`le module « ${n.m} » n’est pas disponible dans le simulateur`, n.l); for (const { x, a } of n.n) { if (!Object.hasOwn(env.modules[n.m], x)) throw new Erreur(`« ${x} » n’existe pas dans le module ${n.m} du simulateur`, n.l); s.v.set(a, { v: env.modules[n.m][x] }); } return; }
    }
  }
  function* principal() {
    if (py) { for (const i of arbre) { const r = yield* ex(i, G); if (r) throw new Erreur('« return », « break » ou « continue » est mal placé', i.l); } return; }
    for (const i of arbre) if (i.k === 'fonc') yield* ex(i, G);
    for (const i of arbre) if (i.k !== 'fonc') yield* ex(i, { __proto__: Portee.prototype, p: null, v: G.v, g: null });
    const f = n => { const c = G.v.get(n); if (!c || !c.v.corps) throw new Erreur(`la fonction ${n}() est obligatoire`, 1); return c.v; };
    const S = f('setup'), L = f('loop'); yield* appel(S, [], null, S.corps.l);
    for (;;) { yield 0; yield* appel(L, [], null, L.corps.l); }
  }
  return { principal, appel };
}
// Fait avancer le programme par petites tranches pour ne jamais bloquer la page
function lancer(src, langue, env, fini) {
  let stop = false, minuteur, P; const file = [], cadres = [];
  const arret = e => { if (stop) return; stop = true; clearTimeout(minuteur); fini(e); };
  try { P = creer(src, langue, env); } catch (e) { stop = true; queueMicrotask(() => fini(e)); return { arreter() { }, evenement() { } }; }
  cadres.push({ g: P.principal(), h: performance.now() });
  const pas = () => {
    if (stop) return; const t0 = performance.now();
    try {
      for (let k = 0; ; k++) {
        const t = performance.now();
        if (file.length && cadres.length < 5) cadres.push({ g: P.appel(file.shift(), [], null), h: t });
        const c = cadres.at(-1);
        if (c.h > t) { minuteur = setTimeout(pas, Math.min(c.h - t, 25)); return; }
        if (k && t - t0 > 8) { minuteur = setTimeout(pas, 4); return; }
        for (let j = 0; j < 40; j++) { const r = c.g.next(); if (r.done) { cadres.pop(); if (!cadres.length) return arret(null); break; } if (r.value > 0) { const n = performance.now(); c.h = Math.max(c.h, n - 20) + r.value; break; } }
        if (stop) return;
      }
    } catch (e) { arret(e instanceof RangeError ? new Erreur('le programme demande trop de mémoire', 0) : e); }
  };
  minuteur = setTimeout(pas, 0);
  return { arreter: () => arret(null), evenement: f => { if (!stop && f && file.length < 20) file.push(f); } };
}
return { Fl, Erreur, nb, vrai, texte, lancer };
})();
