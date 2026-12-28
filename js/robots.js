// Table de câblage et essai des robots décrits dans js/robots-donnees.js.
// Le comportement du robot est calculé à partir des fils posés et du code, comme sur le vrai montage.
const Robots = (() => {
const $ = id => document.getElementById(id), { Fl, Erreur, nb, vrai, texte } = Moteur;
let R = ROBOTS[0], prog = R.codes[0], plan = [], piste = 'gare', tele = 'ir', mode = 0;
// Le robot tout-en-un réunit tous les modules : a('ir') dit si le robot affiché possède ce module
const a = k => R.module === k || R.module === 'tout', tout = () => R.module === 'tout', radio = () => tout() ? tele : R.module, taille = () => tout() ? [500, 790] : [400, 650];
const html = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`), fin = s => html(s.replace(/ ([:;?!»])/g, '\u00a0$1'));

// ---------- Modules : bornes [id, étiquette, x, nom], rôles (v : 5 V, g : masse, s : signaux) et dessin ----------
const SIMPLE = [['A', 1, 2], ['A', 3, 4], ['B', 1, 2], ['B', 3, 4]], PLAQUE = { hc: [['A', 1, 2], ['B', 1, 2], ['M', 1, 2], ['S', 1, 2]], ir: SIMPLE, ligne: SIMPLE, sonar: SIMPLE };
const capteurLigne = (c, x, n) => [['v', 'VCC'], ['g', 'GND'], ['n', 'DO'], ['a', 'AO']].map(([i, l], k) => ['c' + c + i, l, x + k * 24, `${l} du capteur ${n}`]);
const MODULES = {
  hc: { nom: 'HC-05', v: ['hv'], g: ['hg'], s: ['hst', 'hrx', 'htx', 'hen'], bornes: [['hst', 'STATE'], ['hrx', 'RXD'], ['htx', 'TXD'], ['hg', 'GND'], ['hv', 'VCC'], ['hen', 'EN']].map(([i, n], k) => [i, n, 152 + k * 27, n + ' du HC-05']),
    dessin: () => `<rect x="138" y="554" width="162" height="88" rx="5" fill="#1c5fb5"/><rect x="170" y="594" width="98" height="42" rx="3" fill="#1f8a4c"/><path d="M180 630v-10h10v10h10v-10h10v10h10v-10h10" fill="none" stroke="#f1d26b" stroke-width="2"/>${txt(152, 616, 'HC-05', 10, '#fff', 'middle', 'transform="rotate(-90 152 616)" font-weight="700"')}<circle id="rb-hc" cx="285" cy="612" r="4.5" fill="#5b1d1d"/>` },
  ir: { nom: 'récepteur infrarouge', v: ['irv'], g: ['irg'], s: ['iro'], bornes: [['iro', 'OUT', 192, 'OUT du récepteur'], ['irg', 'GND', 219, 'GND du récepteur'], ['irv', 'VCC', 246, 'VCC du récepteur']],
    dessin: () => `<rect x="170" y="554" width="98" height="82" rx="5" fill="#1b1f20"/><rect x="199" y="596" width="40" height="34" rx="4" fill="#0b0d0e" stroke="#4a5356"/><circle cx="219" cy="613" r="11" fill="#2b3235"/><circle id="rb-ir" cx="184" cy="613" r="4.5" fill="#5b1d1d"/>${txt(278, 616, 'Récepteur IR', 9, '#10292c', 'start')}` },
  ligne: { nom: 'capteur', v: ['cgv', 'cdv'], g: ['cgg', 'cdg'], s: ['cgn', 'cga', 'cdn', 'cda'], bornes: [...capteurLigne('g', 124, 'gauche'), ...capteurLigne('d', 262, 'droit')],
    dessin: () => [[111, 'Capteur gauche', 'rb-cg'], [249, 'Capteur droit', 'rb-cd']].map(([x, n, i]) => `<rect x="${x}" y="554" width="98" height="70" rx="5" fill="#1c5fb5"/><circle cx="${x + 32}" cy="607" r="9" fill="#15191a"/><circle cx="${x + 56}" cy="607" r="9" fill="#6d6af0"/><circle id="${i}" cx="${x + 82}" cy="607" r="4.5" fill="#134b1f"/>${txt(x + 49, 638, n, 9, '#10292c')}`).join('') },
  sonar: { nom: 'capteur ou servo', v: ['srv', 'sev'], g: ['srg', 'seg'], s: ['srt', 'sre', 'ses'], bornes: [['srv', 'VCC', 124, 'VCC du HC-SR04'], ['srt', 'Trig', 148, 'Trig du HC-SR04'], ['sre', 'Echo', 172, 'Echo du HC-SR04'], ['srg', 'GND', 196, 'GND du HC-SR04'], ['seg', '−', 272, 'le fil marron du servo'], ['sev', '+', 296, 'le fil rouge du servo'], ['ses', 'S', 320, 'le fil orange du servo']],
    dessin: () => `<rect x="106" y="554" width="108" height="72" rx="5" fill="#1c5fb5"/>${[133, 187].map(x => `<circle cx="${x}" cy="608" r="15" fill="#dfe5e6"/><circle cx="${x}" cy="608" r="10" fill="#444c4f"/>`).join('')}${txt(160, 640, 'HC-SR04', 9, '#10292c')}<rect x="252" y="554" width="88" height="60" rx="4" fill="#2f7de0"/><circle cx="296" cy="603" r="9" fill="#5b9cf0"/><g id="rb-palonnier" transform="rotate(0 296 603)"><rect x="293.5" y="591" width="5" height="15" rx="2.5" fill="#fff"/></g>${txt(296, 640, 'Servo SG90', 9, '#10292c')}` }
};

{ // Robot 5 : Bluetooth et infrarouge au-dessus de la plaque, capteurs et tête en dessous
  const T = Object.values(MODULES), pris = (m, dx) => m.bornes.map(([i, c, x, n]) => [i, c, x + dx, n, 702]);
  MODULES.tout = { v: T.flatMap(m => m.v), g: T.flatMap(m => m.g), s: T.flatMap(m => m.s),
    bornes: [...MODULES.hc.bornes.map(([i, c, , n], k) => [i, c, 164 + k * 27, n, 490, 1]), ...MODULES.ir.bornes.map(([i, c, , n], k) => [i, c, 342 + k * 27, n, 490, 1]), ...pris(MODULES.ligne, -103), ...pris(MODULES.sonar, 146)],
    dessin: () => `<rect x="150" y="406" width="162" height="94" rx="5" fill="#1c5fb5"/><rect x="182" y="412" width="98" height="42" rx="3" fill="#1f8a4c"/><path d="M192 418v10h10v-10h10v10h10v-10h10v10h10" fill="none" stroke="#f1d26b" stroke-width="2"/>${txt(231, 446, 'HC-05', 10, '#fff', 'middle', 'font-weight="700"')}<circle id="rb-hc" cx="297" cy="432" r="4.5" fill="#5b1d1d"/>
<rect x="320" y="406" width="98" height="94" rx="5" fill="#1b1f20"/><rect x="349" y="412" width="40" height="34" rx="4" fill="#0b0d0e" stroke="#4a5356"/><circle cx="369" cy="429" r="11" fill="#2b3235"/><circle id="rb-ir" cx="334" cy="429" r="4.5" fill="#5b1d1d"/>${txt(369, 460, 'Récepteur IR', 9)}
<g transform="translate(-103 136)">${MODULES.ligne.dessin()}</g><g transform="translate(146 136)">${MODULES.sonar.dessin()}</g>` };
}

// ---------- Bornes : id -> [x, y, nom complet, étiquette, direction du fil, trou simple ?] ----------
const P = {};
function placerBornes() {
for (const k in P) delete P[k];
const borne = (id, x, y, nom, court, dx, dy, trou) => { P[id] = { id, x, y, nom, court, dx, dy, trou }; };
borne('mg+', 66, 44, 'le fil rouge du moteur gauche', '', 1, 0); borne('mg-', 66, 72, 'le fil noir du moteur gauche', '', 1, 0);
borne('md+', 334, 44, 'le fil rouge du moteur droit', '', -1, 0); borne('md-', 334, 72, 'le fil noir du moteur droit', '', -1, 0);
borne('o1', 101, 44, 'OUT1', 'OUT1', -1, 0); borne('o2', 101, 72, 'OUT2', 'OUT2', -1, 0); borne('o4', 299, 44, 'OUT4', 'OUT4', 1, 0); borne('o3', 299, 72, 'OUT3', 'OUT3', 1, 0);
[['l12', '12V'], ['lg', 'GND'], ['l5', '5V']].forEach(([i, n], k) => borne(i, 103 + k * 25, 128, n + ' du pilote', n, 0, 1));
['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB'].forEach((n, k) => borne(n.toLowerCase(), 181 + k * 23.5, 128, n + ' du pilote', n, 0, 1, true));
borne('agnd', 32, 222, 'GND de l’Arduino, en haut', 'GND', 0, -1, true);
for (let n = 13; n >= 0; n--) borne('d' + n, 32 + (14 - n) * 24, 222, 'la broche ' + n, String(n), 0, -1, true);
[['a3v', '3.3V', '3,3V de l’Arduino'], ['a5v', '5V', '5V de l’Arduino'], ['ag1', 'GND', 'GND de l’Arduino'], ['ag2', 'GND', 'GND de l’Arduino'], ['vin', 'VIN', 'VIN de l’Arduino'], ...[0, 1, 2, 3, 4, 5].map(n => ['a' + n, 'A' + n, 'la broche A' + n])].forEach(([i, c, n], k) => borne(i, 100 + k * 26.5, 366, n, c, 0, 1, true));
if (tout()) {
  for (let k = 1; k <= 8; k++) { borne('bA' + k, 104 + k * 26, 548, 'le rail + (5V) de la plaque, trou ' + k, '', 0, k === 1 || k === 6 || k === 8 ? -1 : 1, true); borne('bB' + k, 117 + k * 26, 580, 'le rail − (GND) de la plaque, trou ' + k, '', 0, k === 1 || k === 4 || k === 7 ? -1 : 1, true); }
  [['M', 'RXD', 362], ['S', 'D3', 396]].forEach(([c, n, x]) => { borne('b' + c + 1, x, 548, `la colonne ${n} de la plaque, trou du haut`, n, 0, -1, true); borne('b' + c + 2, x, 580, `la colonne ${n} de la plaque, trou du bas`, '', 0, 1, true); });
} else PLAQUE[R.module].forEach(([c, n, h], k) => { const l = { A: ['5V', 'la colonne 5V'], B: ['GND', 'la colonne GND'], M: ['RXD', 'la colonne RXD'], S: ['D3', 'la colonne D3'] }[c]; borne('b' + c + n, 158 + k * 42, 440, l[1] + ' de la plaque, trou du haut', l[0], 0, -1, true); borne('b' + c + h, 158 + k * 42, 492, l[1] + ' de la plaque, trou du bas', '', 0, 1, true); });
MODULES[R.module].bornes.forEach(([i, c, x, n, y = 566, dy = -1]) => borne(i, x, y, n, c, 0, dy, true));
borne('s2', 44, 416, 'l’interrupteur, côté pilote', '', 0, -1); borne('s1', 44, 470, 'l’interrupteur, côté piles', '', 0, 1);
borne('p+', 32, 510, 'le plus des piles', '+', 0, -1); borne('p-', 74, 510, 'le moins des piles', '−', 0, -1);
}
const POSES = { cavA: 'le cavalier ENA', cavB: 'le cavalier ENB', r1: 'la résistance de 1 kΩ', r2: 'la résistance de 2 kΩ' };

// ---------- État ----------
let fils = [], poses = { cavA: 0, cavB: 0, r1: 0, r2: 0 }, choix = null, guide = true, marche = false, historique = [];
let B = {}, course = null, image = 0, dernier = 0, lie = false, bt = null, robot, notes = new Set(), messages = '', sale = false, ir = null, trig = {}, servo = null;
const cle = () => 'atelier-robotique-voiture-' + R.id;
const garder = () => { try { localStorage.setItem(cle(), JSON.stringify({ fils, poses })); } catch { } };
function charger() { fils = []; poses = { cavA: 0, cavB: 0, r1: 0, r2: 0 }; historique = []; choix = null; try { const m = JSON.parse(localStorage.getItem(cle())); if (m) { fils = m.fils.filter(f => P[f[0]] && P[f[1]]); for (const k in poses) poses[k] = m.poses[k] ? 1 : 0; } } catch { } }

// ---------- Électricité ----------
// Regroupe les bornes reliées entre elles et renvoie « même(a, b) »
function reseau(avecInter) {
  const pere = {}, r = x => { while (pere[x] !== undefined) x = pere[x]; return x; }, u = (a, b) => { a = r(a); b = r(b); if (a !== b) pere[a] = b; };
  u('agnd', 'ag1'); u('ag1', 'ag2'); for (const c of 'ABMS') Object.keys(P).filter(i => i[0] === 'b' && i[1] === c).forEach((i, k, T) => k && u(T[0], i));
  fils.forEach(f => u(f[0], f[1])); if (avecInter) u('s1', 's2');
  const meme = (a, b) => r(a) === r(b); meme.groupe = a => Object.keys(P).filter(x => meme(a, x)); return meme;
}
const NUM = Array.from({ length: 14 }, (_, i) => 'd' + i), SORTIES = ['o1', 'o2', 'o3', 'o4'], ENTREES = ['ena', 'in1', 'in2', 'in3', 'in4', 'enb'];
const nomDe = i => P[i].nom;
// Erreurs qui abîmeraient le matériel : le robot refuse de s'allumer
function dangers() {
  const m = reseau(true), L = [], M = MODULES[R.module], masses = ['p-', 'lg', 'agnd'], logique = [...M.v, ...M.s], relie = (a, T) => T.find(x => x !== a && m(a, x));
  const envers = M.g.find(g => m(g, 'a5v') || m(g, 'l5')); if (envers) L.push(`${nomDe(envers)} reçoit le 5 V : le module est branché à l’envers.`);
  let x = relie('p+', [...masses, ...M.g]); if (x) L.push(m('p+', 'p-') ? 'Court-circuit : le plus et le moins des piles se touchent. Les piles chaufferaient très fort.' : `Le plus des piles arrive sur ${nomDe(x)} : l’alimentation est à l’envers.`);
  if (m('p-', 'l12') || m('p-', 'vin')) if (!x) L.push('Le moins des piles arrive sur une borne d’alimentation (12V ou VIN) : l’alimentation est à l’envers.');
  x = relie('p+', ['a5v', 'a3v', 'l5', ...NUM, 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', ...ENTREES, ...logique, ...SORTIES]); if (x) L.push(`Les piles donnent environ 7,4 V : c’est trop pour ${nomDe(x)}. Retire ce fil.`);
  for (const s of ['a5v', 'l5']) { x = relie(s, masses); if (x) { L.push(`Court-circuit : ${nomDe(s)} touche ${nomDe(x)}.`); break; } }
  x = relie('a3v', [...masses, 'a5v', 'l5']); if (x) L.push(`${nomDe('a3v')} ne doit pas toucher ${nomDe(x)}.`);
  for (const o of SORTIES) { x = relie(o, [...SORTIES, ...NUM, ...masses, 'a5v', 'a3v', 'l5', ...ENTREES, ...logique, ...M.g]); if (x) { L.push(`${o.replace('o', 'OUT')} est une sortie de puissance : elle ne doit aller que vers un moteur, pas vers ${nomDe(x)}.`); break; } }
  for (const d of NUM) { x = relie(d, [...masses, 'a5v', 'a3v', 'l5']); if (x) { L.push(`${nomDe(d)[0].toUpperCase() + nomDe(d).slice(1)} touche ${nomDe(x)} : une sortie de l’Arduino serait en court-circuit.`); break; } }
  return L;
}
function etatElec(inter) {
  const m = reseau(inter), pilote = m('p+', 'l12') && m('p-', 'lg'), commun = m('lg', 'agnd');
  const carte = m('p+', 'vin') && m('p-', 'agnd') || pilote && commun && m('l5', 'a5v'), actif = (v, g) => !!(carte && m(v, 'a5v') && m(g, 'agnd')), hc = actif('hv', 'hg');
  const num = i => NUM.findIndex(d => m(d, i));
  // Tension reçue par RXD : directe, à travers 1 kΩ, ou bien divisée
  const direct = num('hrx') >= 0 || m('hrx', 'a5v'), pont = poses.r1 && m('hrx', 'bM1') && NUM.findIndex(d => m(d, 'bS1')) >= 0, divise = pont && poses.r2 && m('bB1', 'agnd');
  return { m, pilote, commun, carte, hc, ir: actif('irv', 'irg'), cg: actif('cgv', 'cgg'), cd: actif('cdv', 'cdg'), sonar: actif('srv', 'srg'), servo: actif('sev', 'seg'), num, direct, pont, divise, tx: num('htx'), rx: direct ? num('hrx') : pont ? NUM.findIndex(d => m(d, 'bS1')) : -1 };
}
const niveau = (E, i) => { if (!E.commun || !E.carte) return 0; if (i === 'ena' && !poses.cavA || i === 'enb' && !poses.cavB) return 1; if (E.m(i, 'a5v')) return 1; const d = E.num(i); return d >= 0 && B[d] && B[d].mode === 'OUTPUT' ? B[d].v : 0; };
// Force d'un moteur, de -1 à 1 ; le moteur droit est monté en miroir
function moteur(E, c) {
  if (!E.pilote) return 0; const s = b => SORTIES.find(o => E.m(o, c + b)), a = s('+'), z = s('-'); if (!a || !z) return 0;
  const en = { o1: 'ena', o2: 'ena', o3: 'enb', o4: 'enb' }, h = o => niveau(E, 'in' + o[1]), f = (h(a) - h(z)) * Math.min(niveau(E, en[a]), niveau(E, en[z]));
  return c === 'mg' ? f : -f;
}
function controle() {
  const E = etatElec(true), L = [], ok = (v, t, non, a) => L.push([!!v, (v ? t : non + '.'), a]), brochees = T => T.every(i => E.num(i) >= 0);
  ok(E.pilote, 'Le pilote L298N est alimenté', 'Le pilote L298N n’a pas de courant', 'Relie les piles, l’interrupteur, 12V et GND du pilote.');
  ok(E.carte, 'L’Arduino est alimentée', 'L’Arduino n’a pas de courant', 'Relie 12V du pilote à VIN, et les deux GND.');
  ok(E.commun, 'La masse est commune', 'La masse n’est pas commune', 'Relie GND du pilote à GND de l’Arduino.');
  const AL = 'Relie VCC au 5V et GND à la masse, par la plaque.';
  if (a('hc')) {
    ok(E.hc, 'Le HC-05 est alimenté', 'Le HC-05 n’a pas de courant', AL); ok(E.tx >= 0, 'L’Arduino entend le Bluetooth', 'L’Arduino n’entend pas le HC-05', 'Relie TXD du HC-05 à la broche 2.');
    ok(E.divise && !E.direct, 'RXD est protégé en 3,3 V', 'RXD n’est pas protégé', E.direct ? 'RXD reçoit 5 V : passe par les deux résistances.' : 'Pose les résistances de 1 kΩ et 2 kΩ, puis relie D3 et RXD.');
  }
  if (a('ir')) { ok(E.ir, 'Le récepteur infrarouge est alimenté', 'Le récepteur infrarouge n’a pas de courant', AL); ok(E.num('iro') >= 0, 'L’Arduino entend la télécommande', 'L’Arduino n’entend pas le récepteur', 'Relie OUT à la broche 5.'); }
  if (a('ligne')) for (const [c, n, a] of [['g', 'gauche', 'A0'], ['d', 'droit', 'A1']]) { ok(E['c' + c], `Le capteur ${n} est alimenté`, `Le capteur ${n} n’a pas de courant`, AL); const x = a.toLowerCase(), y = a === 'A0' ? 'a1' : 'a0', s = b => E.m('c' + c + 'a', b) || E.m('c' + c + 'n', b); ok(s(x), `Le capteur ${n} arrive sur ${a}`, s(y) ? `Le capteur ${n} est sur la mauvaise entrée` : `Le capteur ${n} n’est pas lu`, `Relie sa sortie AO à ${a}.`); }
  if (a('sonar')) { ok(E.sonar, 'Le HC-SR04 est alimenté', 'Le HC-SR04 n’a pas de courant', AL); ok(E.num('srt') >= 0 && E.num('sre') >= 0, 'Le HC-SR04 peut mesurer', 'Le HC-SR04 ne peut pas mesurer', 'Relie Trig à la broche 13 et Echo à la broche 12.'); ok(E.servo && E.num('ses') >= 0, 'Le servo peut tourner la tête', 'Le servo ne bouge pas', 'Relie le rouge au 5V, le marron à GND et l’orange à la broche 4.'); }
  const M = (c, a, b, T, cav, n) => { const s = x => SORTIES.find(o => E.m(o, c + x)), p = s('+'), q = s('-'), pris = p && q && p !== q && [a, b].includes(p) && [a, b].includes(q); ok(pris && brochees(T.slice(1)) && (cav ? E.num(T[0]) >= 0 : true), `Le moteur ${n} est commandé`, `Le moteur ${n} ne répond pas`, !pris ? `Relie ses deux fils à ${a.replace('o', 'OUT')} et ${b.replace('o', 'OUT')}.` : cav && !plan.some(l => l.pose) ? `Remets le cavalier ${T[0].toUpperCase()}.` : `Relie ${T.slice(cav ? 0 : 1).map(x => x.toUpperCase()).join(', ')} à l’Arduino.`); if (pris && p !== (c === 'mg' ? 'o1' : 'o4')) ok(false, '', `Le moteur ${n} est inversé`, 'Il tournera à l’envers : échange ses deux fils.'); };
  M('mg', 'o1', 'o2', ['ena', 'in1', 'in2'], poses.cavA, 'gauche'); M('md', 'o3', 'o4', ['enb', 'in3', 'in4'], poses.cavB, 'droit');
  const reste = plan.filter(l => !fait(l, reseau(false))).length; ok(!reste, 'Tous les fils suivent le plan', `${reste} branchement${reste > 1 ? 's' : ''} du plan ${reste > 1 ? 'manquent' : 'manque'}`, 'Le programme compte sur ces broches.');
  return L;
}

// ---------- Plan de câblage ----------
const estGeste = l => !Array.isArray(l), fait = (l, m) => estGeste(l) ? !!poses[l.pose] : m(l[0], l[1]);
const memeFil = (f, a, b) => f[0] === a && f[1] === b || f[0] === b && f[1] === a;
const prochain = m => plan.find(l => !fait(l, m));
const dire = (t, k = '') => { $('rb-info').textContent = t; $('rb-info').className = k; };
const COULEURS = ['#7b4fd0', '#2467d8', '#2a9a45', '#efb40c', '#f07a24', '#d0408f'];
function memoriser() { historique.push(JSON.stringify({ fils, poses })); if (historique.length > 60) historique.shift(); }
function eteindreAvant() { if (marche) { couper(); dire('Robot éteint : on ne touche jamais aux fils sous tension.'); } }
function relier(a, b) {
  if (a === b) return; if (fils.some(f => memeFil(f, a, b))) return dire('Ces deux bornes sont déjà reliées.');
  for (const x of [a, b]) { if (x === 'ena' && !poses.cavA || x === 'enb' && !poses.cavB) return dire(`Le cavalier ${x.toUpperCase()} occupe cette broche : touche-le pour le retirer.`, 'err'); if (P[x].trou && fils.some(f => f.includes(x))) return dire(`Il y a déjà un fil sur ${nomDe(x)}. Touche ce fil pour le retirer.`, 'err'); }
  eteindreAvant(); const avant = reseau(false), n0 = plan.filter(l => fait(l, avant)).length, peur = dangers().length;
  const l = plan.find(l => !estGeste(l) && memeFil(l, a, b)); memoriser(); fils.push([a, b, l ? l[2] : COULEURS[fils.length % COULEURS.length]]);
  const n1 = plan.filter(l => fait(l, reseau(false))).length, D = dangers();
  if (D.length > peur || D.length && !l) dire('Attention ! ' + D[0], 'err');
  else if (l || n1 > n0) felicite(); else dire(`Fil posé entre ${nomDe(a)} et ${nomDe(b)}, mais il n’est pas dans le plan. Tu peux l’essayer ou l’annuler.`, 'err');
  maj();
}
function felicite() { const m = reseau(false), e = R.etapes.find(e => e.fils.some(l => !fait(l, m))); dire(!e ? 'Câblage terminé ! Descends pour allumer ton robot.' : e.fils.some(l => fait(l, m)) ? 'Bien branché !' : `Étape terminée. On passe à : ${e.nom.toLowerCase()}.`, 'ok'); }
function poser(k) {
  if (k.startsWith('r') || poses[k] === 0 || !fils.some(f => f.includes(k === 'cavA' ? 'ena' : 'enb'))) { eteindreAvant(); memoriser(); poses[k] = poses[k] ? 0 : 1; if (k[0] === 'c' && poses[k] && !plan.some(l => l.pose === k)) dire(`Pour ce robot, ${POSES[k]} reste en place : sans lui, le moteur ne tourne pas. Touche-le pour le remettre.`, 'err'); else if (poses[k] && plan.some(l => l.pose === k)) felicite(); else dire(`Tu as ${k[0] === 'r' ? 'retiré' : 'remis'} ${POSES[k]}.`); maj(); } else dire('Retire d’abord le fil de cette broche.', 'err');
}
function retirer(i) { eteindreAvant(); memoriser(); const [f] = fils.splice(i, 1); dire(`Fil retiré entre ${nomDe(f[0])} et ${nomDe(f[1])}.`); maj(); }
function cablerEtape(e) {
  eteindreAvant(); memoriser(); const du = new Set(e.fils.filter(l => !estGeste(l)).flatMap(l => [l[0], l[1]]));
  fils = fils.filter(f => plan.some(l => !estGeste(l) && memeFil(l, f[0], f[1])) || !du.has(f[0]) && !du.has(f[1]));
  if (du.has('in1')) for (const k of ['cavA', 'cavB']) poses[k] = plan.some(l => l.pose === k) ? 1 : 0;
  e.fils.forEach(l => { if (estGeste(l)) poses[l.pose] = 1; else if (!fils.some(f => memeFil(f, l[0], l[1]))) fils.push([l[0], l[1], l[2]]); });
}

// ---------- Dessin de la table ----------
const txt = (x, y, t, s = 9, c = '#fff', a = 'middle', plus = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}" ${plus}>${t}</text>`;
const moteurSvg = (x, sens) => `<g transform="translate(${x} 0) scale(${sens} 1)"><rect x="-6" y="22" width="22" height="9" rx="2" fill="#eceff0"/><rect x="6" y="6" width="34" height="58" rx="5" fill="#f5a623"/><rect x="10" y="62" width="26" height="28" rx="4" fill="#b9c2c5"/><rect x="14" y="88" width="18" height="6" fill="#8b979b"/></g>`;
const resistance = (x1, x2, y, c, id) => `<g class="piece" data-pose="${id}" tabindex="0" role="button" aria-label="${POSES[id]}"><rect x="${Math.min(x1, x2) - 6}" y="${y - 14}" width="${Math.abs(x2 - x1) + 12}" height="28" fill="transparent"/><path d="M${x1} ${y}H${x2}" stroke="#7d888b" stroke-width="2"/><rect x="${(x1 + x2) / 2 - 12}" y="${y - 5}" width="24" height="10" rx="4" fill="#e6cf9c"/>${c.map((k, i) => `<rect x="${(x1 + x2) / 2 - 8 + i * 5}" y="${y - 5}" width="2.6" height="10" fill="${k}"/>`).join('')}</g>`;
function fond() {
  const vis = i => `<circle cx="${P[i].x}" cy="${P[i].y}" r="8.5" fill="#1b4fa8"/><circle cx="${P[i].x}" cy="${P[i].y}" r="5.5" fill="#c9d1d3"/><path d="M${P[i].x - 4} ${P[i].y}h8" stroke="#6b7679" stroke-width="1.6"/>`;
  const trou = i => `<rect x="${P[i].x - 6}" y="${P[i].y - 6}" width="12" height="12" rx="2" fill="#15191a"/><rect x="${P[i].x - 2.5}" y="${P[i].y - 2.5}" width="5" height="5" fill="#59666a"/>`;
  const [W, H] = taille(), plaque = tout() ? `<rect x="106" y="526" width="308" height="80" rx="6" fill="#fbfcfb" stroke="#bccac9"/><path d="M120 535H322" stroke="#e02b2b" stroke-width="1.6"/><path d="M120 593H335" stroke="#2467d8" stroke-width="1.6"/>${txt(113, 552, '+', 12, '#e02b2b')}${txt(113, 584, '−', 12, '#2467d8')}${txt(330, 552, '5V', 8.5, '#10292c')}${txt(326, 603, 'GND', 8.5, '#10292c')}${['M', 'S'].map(c => `<rect x="${P['b' + c + 1].x - 9}" y="538" width="18" height="52" rx="4" fill="#e4eceb"/>${txt(P['b' + c + 1].x, 601, P['b' + c + 1].court, 8.5, '#10292c')}`).join('')}${Object.keys(P).filter(i => /^b[ABMS]/.test(i)).map(trou).join('')}`
    : `<rect x="134" y="410" width="174" height="96" rx="6" fill="#fbfcfb" stroke="#bccac9"/>${PLAQUE[R.module].map(([c, n, h], k) => { const x = 158 + k * 42; return `<rect x="${x - 9}" y="430" width="18" height="72" rx="4" fill="#e4eceb"/>${txt(x - 11, 443, P['b' + c + n].court, 8.5, '#10292c', 'end')}${trou('b' + c + n)}${trou('b' + c + h)}`; }).join('')}`;
  return `<rect width="${W}" height="${H}" rx="10" fill="#dfe7e6"/>
${moteurSvg(12, 1)}${moteurSvg(388, -1)}${txt(33, 108, 'Moteur gauche', 9, '#10292c', 'middle')}${txt(367, 108, 'Moteur droit', 9, '#10292c', 'middle')}
${['mg', 'md'].map(c => `<path d="M${c === 'mg' ? 48 : 352} 76Q${c === 'mg' ? 52 : 348} 44 ${P[c + '+'].x} 44" fill="none" stroke="#e02b2b" stroke-width="3"/><path d="M${c === 'mg' ? 48 : 352} 82Q${c === 'mg' ? 56 : 344} 74 ${P[c + '-'].x} 72" fill="none" stroke="#23282a" stroke-width="3"/><circle cx="${P[c + '+'].x}" cy="44" r="5.5" fill="#e02b2b" stroke="#fff" stroke-width="1.5"/><circle cx="${P[c + '-'].x}" cy="72" r="5.5" fill="#23282a" stroke="#fff" stroke-width="1.5"/>`).join('')}
<rect x="88" y="10" width="224" height="132" rx="7" fill="#c92a2a"/><rect x="156" y="14" width="88" height="46" rx="3" fill="#1b1f20"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${162 + i * 9.5} 16v42" stroke="#444c4f" stroke-width="3"/>`).join('')}${txt(200, 76, 'Pilote L298N', 11, '#fff', 'middle', 'font-weight="700"')}
${['l12', 'lg', 'l5', ...SORTIES].map(vis).join('')}${ENTREES.map(trou).join('')}
${['l12', 'lg', 'l5', ...ENTREES].map(i => txt(P[i].x, 113, P[i].court)).join('')}${txt(114, 47, 'OUT1', 9, '#fff', 'start')}${txt(114, 75, 'OUT2', 9, '#fff', 'start')}${txt(286, 47, 'OUT4', 9, '#fff', 'end')}${txt(286, 75, 'OUT3', 9, '#fff', 'end')}
<rect x="14" y="208" width="372" height="174" rx="9" fill="#00797f"/><rect x="4" y="262" width="44" height="38" rx="3" fill="#c3cbce"/><rect x="6" y="326" width="38" height="30" rx="3" fill="#1b1f20"/><rect x="170" y="296" width="150" height="28" rx="3" fill="#1b1f20"/>${txt(200, 281, 'ARDUINO UNO', 17, '#fff', 'middle', 'font-weight="700"')}${txt(245, 314, 'ATMEGA328P', 9, '#9fb0b3')}<circle id="rb-on" cx="346" cy="278" r="5" fill="#0b4f53"/>${txt(346, 295, 'ON', 8)}
${['agnd', ...NUM, 'a3v', 'a5v', 'ag1', 'ag2', 'vin', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5'].map(trou).join('')}${['agnd', ...NUM].map(i => txt(P[i].x, 242, P[i].court, i === 'agnd' ? 8.5 : 10)).join('')}${['a3v', 'a5v', 'ag1', 'ag2', 'vin', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5'].map(i => txt(P[i].x, 353, P[i].court, 9)).join('')}
${plaque}
${MODULES[R.module].dessin()}${MODULES[R.module].bornes.map(([i]) => trou(i) + txt(P[i].x, P[i].y + (P[i].dy < 0 ? 21 : -15), P[i].court, 8.5)).join('')}
<rect x="26" y="426" width="36" height="34" rx="4" fill="#1b1f20"/><rect id="rb-int" x="32" y="430" width="24" height="26" rx="2" fill="#d62828"/>${txt(44, 447, 'O / I', 8)}${['s1', 's2'].map(i => `<circle cx="${P[i].x}" cy="${P[i].y}" r="5.5" fill="#c9d1d3" stroke="#59666a" stroke-width="1.5"/>`).join('')}${txt(65, 446, 'Interrupteur', 7.6, '#10292c', 'start')}
<rect x="12" y="520" width="84" height="122" rx="5" fill="#1b1f20"/><rect x="18" y="528" width="33" height="106" rx="6" fill="#2b62cf"/><rect x="57" y="528" width="33" height="106" rx="6" fill="#2b62cf"/>${txt(34.5, 585, '18650', 10, '#fff', 'middle', 'transform="rotate(-90 34.5 585)"')}${txt(73.5, 585, '18650', 10, '#fff', 'middle', 'transform="rotate(-90 73.5 585)"')}<circle cx="32" cy="510" r="6.5" fill="#e02b2b" stroke="#fff" stroke-width="1.5"/><circle cx="74" cy="510" r="6.5" fill="#23282a" stroke="#fff" stroke-width="1.5"/>${txt(32, 513.5, '+', 10)}${txt(74, 513.5, '−', 10)}`;
}
// Trait à angles arrondis passant par une liste de points
function trace(T, r = 10) {
  let d = `M${T[0].join(' ')}`; for (let i = 1; i < T.length - 1; i++) { const [x, y] = T[i], vers = ([u, v]) => { const l = Math.hypot(u - x, v - y) || 1, k = Math.min(r, l / 2) / l; return `${x + (u - x) * k} ${y + (v - y) * k}`; }; d += `L${vers(T[i - 1])}Q${x} ${y} ${vers(T[i + 1])}`; } return d + `L${T.at(-1).join(' ')}`;
}
// Robot 5 : les signaux descendent dans un couloir à droite, un fil par file
const FILES = { d13: [164, 487], d12: [171, 480], d5: [180, 473], d4: [186, 466], d3: [192, 456], d2: [198, 449], a1: [387, 442], a0: [394, 435] }, ARRIVEES = { iro: 507, htx: 514, bS1: 520, cga: 649, cda: 655, srt: 661, sre: 667, ses: 673 };
function couloir(p, q) {
  if (memeFil([p.id, q.id], 'a5v', 'bA1')) return trace([[P.a5v.x, 366], [130, 396], [130, 548]]);
  if (memeFil([p.id, q.id], 'ag1', 'bB1')) return trace([[P.ag1.x, 366], [P.ag1.x, 392], [143, 392], [143, 580]], 6);
  if (memeFil([p.id, q.id], 'hrx', 'bM1')) return trace([[P.hrx.x, 490], [P.hrx.x, 520], [362, 520], [362, 548]], 6);
  if (memeFil([p.id, q.id], 'cgv', 'bA2')) return trace([[156, 548], [156, 612], [104, 655], [21, 655], [21, 702]]);
  const [h, z] = p.y < q.y ? [p, q] : [q, p]; if (!/^[ad]\d/.test(h.id) || z.y < 450) return null;
  const [y, x] = FILES[h.id] || (h.id[0] === 'd' ? [204, 494] : [380, 494]), s = ARRIVEES[z.id] || (z.y < 500 ? 510 : z.y < 600 ? 520 : 678); return trace([[h.x, h.y], [h.x, y], [x, y], [x, s], [z.x, s], [z.x, z.y]]);
}
function chemin(a, b) {
  const p = P[a], q = P[b], c5 = tout() && couloir(p, q); if (c5) return c5; const d = Math.hypot(p.x - q.x, p.y - q.y), k = Math.min(90, 14 + d * .38);
  // Les fils qui font le tour des cartes passent sur les côtés
  const tour = { 'htx|d2': () => [[P.htx.x, 528, 392, 540, 392, 400], [392, 240, 380, 176, P.d2.x, 212]], 'd3|bS1': () => [[P.d3.x, 168, 396, 170, 396, 300], [396, 400, 300, 392, P.bS1.x, 434]], 's2|l12': () => [[44, 392, 6, 400, 6, 300], [6, 200, 14, 172, 56, 164], [92, 157, P.l12.x, 152, P.l12.x, 134]], 'l12|vin': () => [[P.l12.x, 176, 11, 160, 11, 280], [11, 430, 200, 410, P.vin.x, 372]], 'p-|lg': () => [[74, 474, 117, 480, 117, 400], [117, 330, 117, 260, 117, 205], [117, 176, P.lg.x, 172, P.lg.x, 134]] };
  for (const c in tour) { const [u, v] = c.split('|'); if (memeFil([u, v], a, b)) return `M${P[u].x} ${P[u].y}` + tour[c]().map(t => 'C' + t.join(' ')).join('') + `L${P[v].x} ${P[v].y}`; }
  // Du haut de l'Arduino vers un module : par la droite. D'une entrée analogique vers un capteur : entre la plaque et le bord
  const [h, z] = p.y < q.y ? [p, q] : [q, p];
  if (/^d\d/.test(h.id) && z.y > 500) { const v = { d13: 8, d12: 16 }[h.id] || 0, X = 393 - v; return `M${h.x} ${h.y}C${h.x} ${200 - v} ${h.x + 6} ${190 - v} ${h.x + 26} ${188 - v}L${X - 46} ${188 - v}C${X - 6} ${188 - v} ${X} ${206 - v} ${X} 250L${X} 470C${X} 540 ${z.x} ${534 - v} ${z.x} ${z.y}`; }
  if (/^a\d/.test(h.id) && z.y > 500) { const v = h.id === 'a0' ? 0 : 9; return `M${h.x} ${h.y}C${h.x} ${398 - v} 318 ${388 - v} ${318 + v} 430L${318 + v} 480C${318 + v} ${530 + v} ${z.x} ${520 + v} ${z.x} ${z.y}`; }
  return `M${p.x} ${p.y}C${p.x + p.dx * k} ${p.y + p.dy * k} ${q.x + q.dx * k} ${q.y + q.dy * k} ${q.x} ${q.y}`;
}
function maj() {
  garder(); const m = reseau(false), cible = guide && prochain(m);
  $('rb-fils').innerHTML = fils.map((f, i) => { const d = chemin(f[0], f[1]); return `<g class="fil" data-fil="${i}"><path d="${d}" stroke="#0009" stroke-width="5.6"/><path d="${d}" stroke="${f[2]}" stroke-width="3.8"/><path d="${d}" stroke="transparent" stroke-width="13"/></g>`; }).join('');
  $('rb-pieces').innerHTML = (!a('hc') ? '' : tout() ? (poses.r1 ? resistance(362, 396, 564, ['#7a4a1c', '#111', '#c22'], 'r1') : resistance(150, 208, 638, ['#7a4a1c', '#111', '#c22'], 'r1') + txt(179, 626, '1 kΩ', 9, '#10292c')) + (poses.r2 ? resistance(P.bB8.x, 362, 580, ['#c22', '#111', '#c22'], 'r2') : resistance(250, 308, 638, ['#c22', '#111', '#c22'], 'r2') + txt(279, 626, '2 kΩ', 9, '#10292c')) : (poses.r1 ? resistance(P.bM1.x, P.bS1.x, 458, ['#7a4a1c', '#111', '#c22'], 'r1') : resistance(322, 380, 446, ['#7a4a1c', '#111', '#c22'], 'r1') + txt(351, 434, '1 kΩ', 9, '#10292c')) + (poses.r2 ? resistance(P.bB1.x, P.bM1.x, 474, ['#c22', '#111', '#c22'], 'r2') : resistance(322, 380, 490, ['#c22', '#111', '#c22'], 'r2') + txt(351, 478, '2 kΩ', 9, '#10292c')))
    + ['cavA', 'cavB'].map(k => { const p = P[k === 'cavA' ? 'ena' : 'enb']; p.haut = poses[k] ? 90 : p.y; return `<g class="piece" data-pose="${k}" tabindex="0" role="button" aria-label="${poses[k] ? 'Remettre' : 'Retirer'} ${POSES[k]}"><rect x="${p.x - 12}" y="${p.haut - 13}" width="24" height="26" fill="transparent"/><rect x="${p.x - 8}" y="${p.haut - 9}" width="16" height="19" rx="2" fill="#15191a" stroke="#fff" stroke-width="1.4"/></g>`; }).join('');
  document.querySelectorAll('.borne').forEach(g => { const i = g.dataset.b; g.classList.toggle('choisie', i === choix); g.classList.toggle('cible', !!cible && !estGeste(cible) && (cible[0] === i || cible[1] === i)); g.setAttribute('aria-pressed', i === choix); });
  document.querySelectorAll('[data-pose]').forEach(g => g.classList.toggle('cible', !!cible && cible.pose === g.dataset.pose));
  const suite = prochain(m), n = plan.filter(l => fait(l, m)).length;
  $('rb-consigne').innerHTML = suite ? `<b>À faire :</b> ${fin(suite.texte || suite[3])}.` : '<b>Tout est branché.</b> Tu peux allumer le robot.';
  $('rb-compte').textContent = `${n} sur ${plan.length}`; $('rb-barre').value = n;
  $('rb-etapes').innerHTML = R.etapes.map((e, k) => { const f = e.fils.filter(l => fait(l, m)).length, fini = f === e.fils.length, ici = !fini && e.fils.includes(suite); return `<details ${ici ? 'open' : ''}><summary><span class="num ${fini ? 'fini' : ''}">${fini ? '✓' : k + 1}</span>${fin(e.nom)}<small>${f}/${e.fils.length}</small></summary><p>${fin(e.aide)}</p><ul>${e.fils.map(l => `<li class="${fait(l, m) ? 'fait' : ''} ${l === suite ? 'suite' : ''}">${estGeste(l) ? '' : `<i style="background:${l[2]}"></i>`}<span>${fin((t => t[0].toUpperCase() + t.slice(1))(l.texte || l[3]))}</span></li>`).join('')}</ul>${fini ? '' : `<button type="button" class="lien" data-etape="${k}">Câbler cette étape pour moi</button>`}</details>`; }).join('');
  $('rb-annuler').disabled = !historique.length; majControle();
}
function majControle() {
  const D = dangers(), L = controle();
  $('rb-controle').innerHTML = D.map(d => `<li class="non"><b>Danger.</b> ${fin(d)}</li>`).join('') + L.map(([v, t, a]) => `<li class="${v ? 'oui' : 'non'}"><b>${fin(t)}</b>${v ? '' : ' ' + fin(a)}</li>`).join('');
  const n = L.filter(l => !l[0]).length + D.length; $('rb-bilan').textContent = n ? `Contrôle du câblage : ${n} point${n > 1 ? 's' : ''} à corriger` : 'Contrôle du câblage : tout est bon';
}
function toucher(i) { if (!choix) { choix = i; dire(`Départ : ${nomDe(i)}. Touche maintenant l’autre borne.`); maj(); } else { const a = choix; choix = null; if (a === i) dire('Sélection annulée.'); else relier(a, i); maj(); } }
function brancherTable() {
  const s = $('rb-table'); let tire = null;
  const pt = e => { const r = s.getBoundingClientRect(), [W, H] = taille(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const proche = (e, max = 15) => { const [x, y] = pt(e); let b = null, d = max; for (const i in P) { const h = Math.hypot(P[i].x - x, P[i].y - y); if (h < d) { d = h; b = i; } } return b; };
  s.onpointerdown = e => { if (e.button) return; const piece = e.target.closest('[data-pose]'), b = piece ? null : proche(e); tire = { b, piece, fil: e.target.closest('.fil'), x: e.clientX, y: e.clientY }; if (b) { try { s.setPointerCapture(e.pointerId); } catch { } } };
  s.onpointermove = e => { if (!tire || !tire.b || Math.hypot(e.clientX - tire.x, e.clientY - tire.y) < 10) return; tire.long = true; const [x, y] = pt(e); $('rb-tire').setAttribute('d', `M${P[tire.b].x} ${P[tire.b].y}L${x} ${y}`); };
  s.onpointerup = e => { const t = tire; tire = null; $('rb-tire').setAttribute('d', ''); if (!t) return;
    if (t.long) { const f = proche(e, 20); choix = null; if (f && f !== t.b) relier(t.b, f); else dire('Relâche le fil sur une borne.'); return maj(); }
    if (t.piece) return poser(t.piece.dataset.pose); if (t.b) return toucher(t.b); if (t.fil) retirer(+t.fil.dataset.fil); };
  s.onpointercancel = () => { tire = null; $('rb-tire').setAttribute('d', ''); };
  s.onkeydown = e => { if (e.key !== 'Enter' && e.key !== ' ') return; const g = e.target.closest('.borne,[data-pose]'); if (!g) return; e.preventDefault(); if (g.dataset.pose) { poser(g.dataset.pose); } else toucher(g.dataset.b); };
}

// ---------- Programme ----------
const parler = t => { messages = (messages + t).slice(-3000); sale = true; const m = tout() && !prog.sans && /(?:^|\n)Mode ([1-4])\n$/.exec(messages); if (m) passerEnMode(+m[1]); };
const noter = t => { if (notes.has(t)) return; notes.add(t); parler((messages && !messages.endsWith('\n') ? '\n' : '') + 'Simulateur : ' + t + '\n'); };
function env() {
  const t0 = performance.now();
  const br = p => { p = p instanceof Fl ? p.n : p; if (typeof p === 'number' && (p < 0 || p > 19)) throw new Erreur(`la broche ${p} n’existe pas sur cette carte`); return B[p] || (B[p] = { n: p, mode: '', v: 0 }); };
  const ecrire = (p, v) => { const b = br(p); if (b.mode !== 'OUTPUT') return noter(`la broche ${b.n} n’est pas réglée en sortie : ajoute pinMode(${b.n}, OUTPUT) dans setup().`); b.v = v; };
  const globales = { ...Simu.communsC(parler, () => performance.now() - t0), LED_BUILTIN: 13,
    pinMode: ([p, m]) => { br(p).mode = m === 'PULLUP' ? 'INPUT' : m; }, digitalWrite: ([p, v]) => { if (vrai(v)) trig[String(p instanceof Fl ? p.n : p)] = 1; ecrire(p, vrai(v) ? 1 : 0); }, digitalRead: ([p]) => { const b = br(p), c = lireCapteur(p); return b.mode === 'OUTPUT' ? (b.v > 0 ? 1 : 0) : c > 500 ? 1 : 0; }, analogRead: ([p]) => { p = nb0(p); if (p < 6) p += 14; return lireCapteur(p) ?? 220 + Math.floor(Math.random() * 60); },
    pulseIn: ([p, , t]) => { const d = mesurer(nb0(p)), limite = t === undefined ? 1e6 : nb(t), us = d * 58; return attendre(us > 23200 || !d ? Math.min(limite, 38000) / 1000 : us / 1000, us > 23200 || us > limite || !d ? 0 : Math.round(us)); },
    IrReceiver: { m: { begin: ([x]) => { ir = { broche: nb(x), file: [] }; }, decode: () => ir && ir.file.length ? 1 : 0, resume: () => { if (ir) ir.file.shift(); } }, g: { decodedIRData: () => ({ g: { command: () => ir && ir.file[0] || 0, address: () => 0 } }) } },
    analogWrite: ([p, v]) => { const b = br(p), x = Math.max(0, Math.min(255, nb(v))); if (!b.mode) b.mode = 'OUTPUT'; if (![3, 5, 6, 9, 10, 11].includes(b.n)) { noter(`la broche ${b.n} n’a pas de PWM : elle ne sait que s’allumer ou s’éteindre.`); ecrire(p, x > 127 ? 1 : 0); } else ecrire(p, x / 255); } };
  const classes = { Servo: () => { let b = -1, a = 90; const s = { m: { attach: ([p]) => { b = nb(p); servo = { broche: b, angle: a }; }, write: ([x]) => { a = Math.max(0, Math.min(180, Math.round(nb(x)))); if (servo && b >= 0) servo.angle = a; else noter('le servo n’est pas attaché : ajoute attach(4) dans setup().'); }, read: () => a, detach: () => { servo = null; } } }; return s; }, SoftwareSerial: a => { const rx = nb(a[0] ?? -1), tx = nb(a[1] ?? -1), s = { rx, tx, bauds: 0, file: [] }; bt = s;
    const sortie = Simu.communsC(t => { const E = etatElec(true); if (!lie || !E.hc) return; if (E.rx === tx && s.bauds === 9600) recu(t); }, () => 0).Serial.m;
    return { m: { begin: ([v]) => { s.bauds = nb(v); if (s.bauds !== 9600) noter('le HC-05 parle à 9600 bauds : à une autre vitesse, les ordres sont illisibles.'); }, available: () => s.file.length, read: () => s.file.length ? s.file.shift() : -1, peek: () => s.file.length ? s.file[0] : -1, listen: () => 1, flush: () => null, print: sortie.print, println: sortie.println, write: ([v]) => sortie.print([typeof v === 'number' ? String.fromCharCode(v) : v]) } }; } };
  return { globales, classes, modules: {}, bits: 16 };
}
const nb0 = p => p instanceof Fl ? p.n : p;
const attendre = (ms, v) => ({ next: (() => { let k = 0; return () => k++ ? { done: true, value: v } : { done: false, value: ms }; })(), [Symbol.iterator]() { return this; } });
const bid = p => typeof p === 'number' ? (p < 14 ? 'd' + p : 'a' + (p - 14)) : String(p).toLowerCase();
// Un capteur de ligne voit-il du noir ? AO donne une valeur, DO donne tout ou rien
function lireCapteur(p) {
  if (!a('ligne')) return null; const E = etatElec(true), i = bid(nb0(p));
  for (const [c, s] of [['g', -1], ['d', 1]]) { if (!E['c' + c]) continue; const n = surNoir(s); if (E.m(i, 'c' + c + 'a')) return (n ? 830 : 110) + Math.floor(Math.random() * 40); if (E.m(i, 'c' + c + 'n')) return n ? 1023 : 0; }
  return null;
}
// Le HC-SR04 répond si Trig a reçu une impulsion et si Echo arrive sur la broche lue
function mesurer(p) { const E = etatElec(true); if (!a('sonar') || !E.sonar || E.num('sre') !== p || !trig[E.num('srt')]) return 0; trig[E.num('srt')] = 0; return distance(); }
let reponse = '';
function recu(t) { reponse += t; const L = reponse.split('\n'); if (L.length > 1) { $('rb-recu').textContent = 'Réponse du robot : ' + L.at(-2).trim().slice(0, 40); reponse = L.at(-1); } }
const etat = (t, k = '') => { $('rb-etat').textContent = t; $('rb-etat').className = k; };
function allumer() {
  const D = dangers(); if (D.length) return etat('Le robot reste éteint. ' + D[0], 'err');
  marche = true; B = {}; bt = ir = servo = null; trig = {}; notes = new Set(); messages = ''; reponse = ''; sale = true; $('rb-ligne').hidden = true; $('rb-recu').textContent = '';
  mode = 0; if (piste !== R.piste) changerPiste(R.piste); const E = etatElec(true); boutons();
  if (!E.carte) { etat('L’interrupteur est sur marche, mais l’Arduino ne reçoit pas de courant. Regarde le contrôle du câblage.', 'err'); return animer(); }
  let moi; const fini = e => { if (course !== moi) return; course = null; Object.values(B).forEach(b => { if (e) b.v = 0; }); if (e) { const l = e.l || 0, z = $('rb-code').value.split('\n')[l - 1]; couper(); etat(l ? `Erreur ligne ${l} : ${e.message}.` : `Erreur : ${e.message}.`, 'err'); if (z && z.trim()) { $('rb-ligne').textContent = z; $('rb-ligne').hidden = false; } if (!(e instanceof Erreur)) console.error(e); } };
  moi = course = Moteur.lancer($('rb-code').value, 'cpp', env(), fini);
  const risque = E.hc && (E.direct || E.pont && !E.divise);
  const manque = prog.sans ? '' : a('hc') && !E.hc ? 'le module HC-05 ne reçoit pas de courant' : a('ir') && !E.ir ? 'le récepteur infrarouge ne reçoit pas de courant' : a('ligne') && !(E.cg && E.cd) ? 'un capteur de ligne ne reçoit pas de courant' : a('sonar') && !E.sonar ? 'le HC-SR04 ne reçoit pas de courant' : risque ? 'RXD reçoit 5 V : un vrai module peut s’abîmer' : '';
  etat(manque ? `Le robot est allumé, mais ${manque}.` : 'Le robot est allumé. ' + (R.module === 'hc' && !prog.sans ? 'Connecte ton téléphone.' : prog.essai), manque ? 'err' : 'ok'); animer();
}
function couper() { const c = course; course = null; marche = false; lie = false; bt = ir = servo = null; B = {}; if (c) c.arreter(); robot.vg = robot.vd = 0; boutons(); etat('Le robot est éteint.'); }
function boutons() {
  $('rb-marche').textContent = marche ? 'Éteindre le robot' : 'Allumer le robot'; $('rb-marche').setAttribute('aria-pressed', marche);
  const E = marche && etatElec(true), K = radio(), tel = K === 'hc'; $('rb-tel').hidden = prog.sans || !tel && K !== 'ir'; if ($('rb-tel').hidden) return;
  if (tout()) { $('rb-lier').hidden = $('rb-lien').hidden = !tel; $('rb-ordre').textContent = ''; document.querySelectorAll('[data-tele]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tele === tele)); document.querySelector('.croix [data-o=S]').textContent = tel ? '■' : 'OK'; document.querySelectorAll('.rb-modes button').forEach(b => b.setAttribute('aria-pressed', !!marche && +b.dataset.o === mode)); }
  if (tel) { $('rb-lier').disabled = !(E && E.hc); $('rb-lier').textContent = lie ? 'Déconnecter' : 'Se connecter au HC-05'; $('rb-lien').textContent = lie ? 'Connecté à HC-05' : E && E.hc ? 'HC-05 trouvé' : 'Aucun module visible'; $('rb-lien').className = lie ? 'on' : ''; }
  document.querySelectorAll('#rb-tel [data-o]').forEach(b => b.disabled = tel ? !lie : !marche); if (!marche) $('rb-ordre').textContent = '';
}
const CODES_IR = { F: 0x18, B: 0x52, L: 0x08, R: 0x5A, S: 0x1C, 1: 0x45, 2: 0x46, 3: 0x47, 4: 0x44, 5: 0x40, 6: 0x43, 7: 0x07, 8: 0x15, 9: 0x09, '*': 0x16, 0: 0x19, '#': 0x0D };
let dernierOrdre = '';
// Robot 5 : quand le programme annonce « Mode 3 », la piste de ce mode s'installe
const MODES = { 1: ['Télécommande', 'gare', 'pilote avec les flèches de la télécommande.'], 2: ['Bluetooth', 'gare', 'pilote avec les flèches du téléphone.'], 3: ['Ligne', 'ligne', 'le robot suit la ligne tout seul.'], 4: ['Obstacles', 'explore', 'le robot évite le bloc et les murs.'] };
function passerEnMode(n) { mode = n; if (MODES[n][1] !== piste) changerPiste(MODES[n][1]); boutons(); etat(`Mode ${n} : ${MODES[n][2]}`, 'ok'); }
function envoyer(o) {
  if (!course) return; const E = etatElec(true); dernierOrdre = o;
  if (radio() === 'ir') {
    const c = CODES_IR[o]; $('rb-ordre').textContent = 'Code envoyé : 0x' + c.toString(16).toUpperCase();
    if (!E.ir) return etat('Le récepteur infrarouge n’a pas de courant.', 'err'); if (E.num('iro') < 0) return etat('Ordre envoyé, mais l’Arduino n’entend rien : OUT n’est pas relié.', 'err');
    if (!ir) return etat('Le programme n’écoute pas le récepteur : ajoute IrReceiver.begin(5) dans setup().', 'err');
    if (E.num('iro') !== ir.broche) return etat(`OUT arrive sur la broche ${E.num('iro')}, mais le code écoute la broche ${ir.broche}.`, 'err');
    if (ir.file.length < 20) ir.file.push(c);
  } else {
    if (!lie) return; const l = R.lettres[o] || o; $('rb-ordre').textContent = 'Lettre envoyée : ' + l; if (!bt) return;
    if (E.tx < 0) return etat('Ordre envoyé, mais l’Arduino n’entend rien : TXD n’est pas relié.', 'err');
    if (E.tx !== bt.rx) return etat(`TXD arrive sur la broche ${E.tx}, mais le code écoute la broche ${bt.rx}.`, 'err');
    if (bt.bauds !== 9600) etat(`Ordre illisible : le HC-05 parle à 9600 bauds, le code à ${bt.bauds}.`, 'err');
    if (bt.file.length < 60) bt.file.push(bt.bauds === 9600 ? l : '?'); if (bt.bauds !== 9600) return;
  }
  if (tout() && MODES[o]) { if (+o === mode) etat(`Le robot est déjà en mode ${o}.`, 'ok'); return; }
  const voulu = tele === 'ir' ? 1 : 2; if (tout() && mode && mode !== voulu) return etat(`Le robot est en mode ${mode} (${MODES[mode][0]}). Appuie sur ${voulu} pour le piloter avec ${tele === 'ir' ? 'la télécommande' : 'le téléphone'}.`, 'err');
  if (prog.lecture || !'FBLR'.includes(o)) { if (o === 'S') etat('Stop.', 'ok'); return; }
  setTimeout(() => {
    if (!marche || dernierOrdre !== o) return; const g = Math.sign(tourne('mg')), d = Math.sign(tourne('md')), juste = { F: g > 0 && d > 0, B: g < 0 && d < 0, L: g < 0 && d > 0, R: g > 0 && d < 0 }[o];
    etat(!g && !d ? 'Ordre reçu, mais aucun moteur ne tourne. Regarde le contrôle du câblage.' : !g || !d ? `Seul le moteur ${g ? 'gauche' : 'droit'} tourne : vérifie l’autre.` : juste ? 'Le robot obéit.' : 'Une roue tourne dans le mauvais sens : vérifie les fils des moteurs et de IN1 à IN4.', g && d && juste ? 'ok' : 'err');
  }, 250);
}
const tourne = c => { const f = marche ? moteur(etatElec(true), c) : 0; return Math.abs(f) < .25 ? 0 : f; };

// ---------- Piste (en cm) ----------
const LX = 200, LY = 150, RR = 10, GARE = [158, 104, 34, 34], ARRIVEE = [177, 11, 5, 34], TRACE = 'M20 125H118Q148 125 148 101Q148 77 118 77H72Q46 77 46 52Q46 28 72 28H179', LARGEUR = 3.6;
const PISTES = {
  gare: { depart: [26, 26], murs: [[70, 0, 16, 74], [118, 82, 16, 68]], but: 'gare le robot sur la case verte sans toucher les murs' },
  ligne: { depart: [24, 125], murs: [], but: 'suis la ligne jusqu’à la barre d’arrivée' },
  explore: { depart: [24, 75], murs: [[88, 60, 24, 30]], but: 'roule 30 secondes sans choc' }
};
let points = null;
const murs = () => PISTES[piste].murs, dansPiste = (x, y) => x > 0 && y > 0 && x < LX && y < LY;
const libre = (x, y, r = RR) => x > r && y > r && x < LX - r && y < LY - r && !murs().some(([a, b, l, h]) => Math.hypot(x - Math.max(a, Math.min(x, a + l)), y - Math.max(b, Math.min(y, b + h))) < r);
const devant = (d, c) => [robot.x + Math.cos(robot.a) * d - Math.sin(robot.a) * c, robot.y + Math.sin(robot.a) * d + Math.cos(robot.a) * c];
function surNoir(cote) {
  if (piste !== 'ligne') return false; if (!points) { const t = document.createElementNS('http://www.w3.org/2000/svg', 'path'); t.setAttribute('d', TRACE); const n = t.getTotalLength(); points = Array.from({ length: Math.ceil(n) + 1 }, (_, i) => t.getPointAtLength(i)); }
  const [x, y] = devant(11, cote * 3.4); if (!dansPiste(x, y)) return false; if (x > ARRIVEE[0] && x < ARRIVEE[0] + ARRIVEE[2] && y > ARRIVEE[1] && y < ARRIVEE[1] + ARRIVEE[3]) return true;
  return points.some(p => Math.hypot(p.x - x, p.y - y) < LARGEUR / 2);
}
// Distance vue par le capteur : tête à 90° droit devant, vers 0° à droite, vers 180° à gauche
function distance() { const [x, y] = devant(10, 0); let m = 400; for (const e of [-.3, -.15, 0, .15, .3]) { const a = robot.a + (90 - robot.tete) * Math.PI / 180 + e; for (let d = 1; d < 260; d++) if (!libre(x + Math.cos(a) * d, y + Math.sin(a) * d, .1)) { m = Math.min(m, d); break; } } return Math.max(2, m); }
function decor() {
  $('rb-decor').innerHTML = (piste === 'gare' ? `<rect x="${GARE[0]}" y="${GARE[1]}" width="34" height="34" rx="2" fill="#35c46a" opacity=".3"/><rect x="${GARE[0]}" y="${GARE[1]}" width="34" height="34" rx="2" fill="none" stroke="#1f8a4c" stroke-width="1.5" stroke-dasharray="4 2"/><text x="175" y="125" font-size="12" font-weight="700" fill="#1f8a4c" text-anchor="middle">P</text>` : piste === 'ligne' ? `<path d="${TRACE}" fill="none" stroke="#15191a" stroke-width="${LARGEUR}"/><rect x="${ARRIVEE[0]}" y="${ARRIVEE[1]}" width="${ARRIVEE[2]}" height="${ARRIVEE[3]}" fill="#15191a"/>` : '')
    + murs().map(([x, y, l, h]) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="#b83d0b"/><rect x="${x + 2}" y="${y + 1}" width="${l - 4}" height="${h - 2}" fill="#e06a35"/>`).join('');
  document.querySelector('.arene').setAttribute('aria-label', `Piste vue de dessus avec le robot. Mission : ${PISTES[piste].but}.`);
}
function changerPiste(p) { piste = p; decor(); replacer(); if ($('rb-capteurs')) $('rb-capteurs').textContent = ''; }
const replacer = () => { const [x, y] = PISTES[piste].depart; robot = { x, y, a: 0, vg: 0, vd: 0, chocs: 0, contact: false, gagne: false, t: 0, bouge: false, tete: 90 }; peindreRobot(); };
function bouger(dt) {
  const r = robot, k = Math.min(1, dt * 18), E = marche ? etatElec(true) : null, f = c => { const v = E ? moteur(E, c) : 0; return Math.abs(v) < .25 ? 0 : v * (R.vitesse[piste] || R.vitesse); };
  r.vg += (f('mg') - r.vg) * k; r.vd += (f('md') - r.vd) * k; const u = (r.vg + r.vd) / 2, x = r.x + Math.cos(r.a) * u * dt, y = r.y + Math.sin(r.a) * u * dt, roule = Math.abs(r.vg) + Math.abs(r.vd) > 2;
  r.a += (r.vg - r.vd) / 17 * dt; if (roule) r.bouge = true; if (r.bouge && !r.gagne && marche) r.t += dt;
  if (libre(x, y)) { r.x = x; r.y = y; if (Math.abs(u) > 1) r.contact = false; } else { if (!r.contact) { r.contact = true; r.chocs++; } if (libre(x, r.y)) r.x = x; else if (libre(r.x, y)) r.y = y; }
  if (E && servo && E.servo && E.num('ses') === servo.broche) r.tete += Math.max(-500 * dt, Math.min(500 * dt, servo.angle - r.tete));
  if (!r.gagne) r.gagne = piste === 'gare' ? !roule && Math.abs(r.x - GARE[0] - 17) < 9 && Math.abs(r.y - GARE[1] - 17) < 9 : piste === 'ligne' ? !roule && r.x > ARRIVEE[0] - 18 && r.y < 48 : r.t >= 30 && !r.chocs;
}
function peindreRobot() {
  const r = robot, n = r.chocs ? `${r.chocs} choc${r.chocs > 1 ? 's' : ''}` : 'aucun choc', s = Math.floor(r.t); $('rb-robot').setAttribute('transform', `translate(${r.x.toFixed(2)} ${r.y.toFixed(2)}) rotate(${(r.a * 180 / Math.PI).toFixed(1)})`);
  if ($('rb-tete')) { $('rb-tete').setAttribute('transform', `translate(9 0) rotate(${(90 - r.tete).toFixed(0)})`); $('rb-palonnier').setAttribute('transform', `rotate(${(90 - r.tete).toFixed(0)} 296 603)`); }
  $('rb-mission').textContent = r.gagne ? { gare: `Garé en ${s} s, ${n}. Bravo !`, ligne: `Arrivée en ${s} s. Bravo !`, explore: `${s} s sans choc. Bravo !` }[piste] : `Mission : ${PISTES[piste].but}.` + (r.bouge ? ` ${s} s, ${n}.` : '');
}
function animer() { if (!image) { dernier = performance.now(); image = requestAnimationFrame(cadre); } }
function cadre(t) {
  image = 0; const dt = Math.min(.05, (t - dernier) / 1000 || 0); dernier = t; bouger(dt); peindreRobot();
  const E = marche ? etatElec(true) : null; $('rb-on').setAttribute('fill', E && E.carte ? '#7dff9b' : '#0b4f53'); if ($('rb-hc')) $('rb-hc').setAttribute('fill', E && E.hc && (lie ? t % 2000 < 200 : t % 400 < 200) ? '#ff5a4a' : '#5b1d1d'); if ($('rb-ir')) $('rb-ir').setAttribute('fill', E && E.ir ? '#ff5a4a' : '#5b1d1d');
  if (a('ligne')) { const v = c => E && E['c' + c] ? (surNoir(c === 'g' ? -1 : 1) ? 'noir' : 'blanc') : 'éteint'; $('rb-cg').setAttribute('fill', v('g') === 'blanc' ? '#7dff9b' : '#134b1f'); $('rb-cd').setAttribute('fill', v('d') === 'blanc' ? '#7dff9b' : '#134b1f'); if (piste === 'ligne') $('rb-capteurs').textContent = `Capteur gauche : ${v('g')}. Capteur droit : ${v('d')}.`; }
  if (a('sonar') && piste === 'explore') $('rb-capteurs').textContent = E && E.sonar ? `Distance vue : ${Math.round(distance())} cm. Tête : ${Math.round(robot.tete)}°.` : 'Capteur éteint.'; $('rb-int').setAttribute('fill', marche ? '#ff5a4a' : '#a81f1f');
  if (sale) { sale = false; $('rb-msg').textContent = messages; $('rb-msg').hidden = !messages; $('rb-msg').scrollTop = 1e6; }
  if (marche || Math.abs(robot.vg) + Math.abs(robot.vd) > .5) image = requestAnimationFrame(cadre);
}

// ---------- Page ----------
const etoiles = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const module3 = () => { const T = { ligne: '<rect x="8" y="-6" width="5" height="5" rx="1" fill="#1c5fb5"/><rect x="8" y="1" width="5" height="5" rx="1" fill="#1c5fb5"/><circle cx="11" cy="-3.4" r="1.2" fill="#fff"/><circle cx="11" cy="3.4" r="1.2" fill="#fff"/>', sonar: '<g id="rb-tete"><path d="M2 0L34 -7V7Z" fill="#1fb5c0" opacity=".25"/><rect x="-1" y="-6" width="4" height="12" rx="1" fill="#1c5fb5"/><circle cx="2" cy="-3" r="2" fill="#dfe5e6"/><circle cx="2" cy="3" r="2" fill="#dfe5e6"/></g>', ir: '<rect x="7" y="-2.5" width="5" height="5" rx="1" fill="#15191a"/>', hc: '<rect x="7" y="-5" width="4" height="10" rx="1" fill="#1c5fb5"/>' }; return tout() ? T.ligne + T.sonar : T[R.module]; };
const touches = L => L.map(([o, s, n]) => `<button type="button" data-o="${o}" aria-label="${n}">${s}</button>`).join('');
const CROIX = [['F', '▲', 'Avancer'], ['L', '◀', 'Gauche'], ['S', '■', 'Stop'], ['R', '▶', 'Droite'], ['B', '▼', 'Reculer']];
function choisir(id) {
  const r = ROBOTS.find(x => x.id === id); if (!r) return; if (R === r && $('rb-table')) return; quitter(); R = r; piste = R.piste; mode = 0; prog = R.codes[0]; plan = R.etapes.flatMap(e => e.fils); placerBornes(); charger(); dessinerPage();
}
function choisirProg(k) { if (marche) couper(); prog = R.codes[k]; $('rb-code').value = prog.code; $('rb-ligne').hidden = $('rb-msg').hidden = true; messages = ''; $('rb-essaye').textContent = prog.essai; $('rb-ino').href = 'codes/' + prog.fichier; $('rb-num').hidden = !prog.lecture; mode = 0; changerPiste(R.piste); boutons(); etat('Le robot est éteint.'); }
function init() { R = null; $('robots-choix').innerHTML = ROBOTS.map(r => `<a href="#robot-${r.id}">${html(r.nom)}</a>`).join(''); choisir(ROBOTS[0].id); }
function dessinerPage() {
  document.querySelectorAll('#robots-choix a').forEach(a => a.hash === '#robot-' + R.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  $('robots-page').innerHTML = `<section class="rb-un">${R.video ? `<div class="rb-video"><video controls playsinline preload="none" poster="${R.affiche}" width="720" height="1280"><source src="${R.video}" type="video/mp4">Ton navigateur ne peut pas lire cette vidéo.</video></div>` : `<a class="rb-video" href="#livres"><img src="${R.livre[0]}" alt="Couverture du livre ${html(R.livre[1])}"></a>`}
<div><h2>${fin(R.titre)}</h2><p>${fin(R.resume)}</p><p class="rb-fiche"><span>Niveau <b aria-label="${R.niveau} sur 3">${etoiles(R.niveau)}</b></span>${R.temps ? `<span>Montage <b>${R.temps}</b></span>` : ''}${R.duree ? `<span>Vidéo <b>${R.duree}</b></span>` : ''}</p>${R.livre ? `<p>Ce robot est expliqué pas à pas dans le livre <a href="#livres">${html(R.livre[1])}</a>.</p>` : ''}${R.avis ? `<p class="note">${fin(R.avis)}</p>` : ''}<h3>Le matériel</h3><ul class="rb-mat">${R.materiel.map(x => `<li>${fin(x)}</li>`).join('')}</ul><p class="btns"><a class="btn" href="#robot-${R.id}" data-vers="rb-cabler">Câbler ce robot</a><a class="btn alt" href="#robot-${R.id}" data-vers="rb-essai">Aller à l’essai</a></p></div>${R.image ? `<a class="rb-vue" href="${R.image}" target="_blank" rel="noopener"><img src="${R.image}" alt="Vue d’ensemble : ${html(R.titre)} et ses pièces" loading="lazy"></a>` : ''}</section>
<section id="rb-cabler"><h2>Câble ton robot</h2><p>Touche une borne, puis celle où va le fil. Avec une souris, tu peux aussi tirer le fil. Touche un fil pour le retirer.</p>
<div class="rb-cable"><div><div class="rb-tete"><p id="rb-consigne"></p><p id="rb-info" role="status"></p></div>
<svg id="rb-table" viewBox="0 0 ${taille().join(' ')}" role="group" aria-label="Table de câblage"><g>${fond()}</g><g id="rb-fils" fill="none" stroke-linecap="round"></g><g id="rb-bornes">${Object.values(P).map(p => `<g class="borne" data-b="${p.id}" tabindex="0" role="button" aria-label="${html(p.nom)}"><title>${html(p.nom)}</title><rect x="${p.x - 11.5}" y="${p.y - 12}" width="23" height="24" fill="transparent"/><circle cx="${p.x}" cy="${p.y}" r="10"/></g>`).join('')}</g><g id="rb-pieces"></g><path id="rb-tire" fill="none" stroke="#10292c" stroke-width="3" stroke-dasharray="6 4"/></svg></div>
<div class="rb-guide"><p class="rb-prog"><label for="rb-barre">Branchements faits</label><b id="rb-compte"></b></p><progress id="rb-barre" max="${plan.length}" value="0"></progress><label class="rb-coche"><input type="checkbox" id="rb-guide" checked>Montrer les bornes à relier</label><div id="rb-etapes"></div><p class="btns"><button type="button" class="btn alt" id="rb-annuler">Annuler</button><button type="button" class="btn alt" id="rb-tout">Tout câbler</button><button type="button" class="btn alt" id="rb-vider">Tout débrancher</button></p></div></div></section>
<section id="rb-essai"><h2>Allume et essaie</h2><p>Le robot suit tes fils et ton code : une erreur de câblage se voit tout de suite.</p>
<div class="btns rb-cmd"><button type="button" class="btn" id="rb-marche" aria-pressed="false">Allumer le robot</button><p id="rb-etat" role="status">Le robot est éteint.</p></div>
<div class="atelier"><div><svg class="arene" viewBox="-3 -3 ${LX + 6} ${LY + 6}" role="img" ><rect x="-3" y="-3" width="${LX + 6}" height="${LY + 6}" rx="3" fill="#10292c"/><rect width="${LX}" height="${LY}" fill="#f3f7f6"/><path d="M25 0V150M50 0V150M75 0V150M100 0V150M125 0V150M150 0V150M175 0V150M0 25H200M0 50H200M0 75H200M0 100H200M0 125H200" stroke="#d5e0df" stroke-width=".7"/><g id="rb-decor"></g>
<g id="rb-robot"><rect x="-5" y="-11" width="10" height="4" rx="1.2" fill="#22292b"/><rect x="-5" y="7" width="10" height="4" rx="1.2" fill="#22292b"/><rect x="-11" y="-7.5" width="20" height="15" rx="3" fill="#ffc93c" stroke="#b98a08" stroke-width=".7"/><rect x="-10" y="-4.5" width="5" height="9" rx="1" fill="#2b62cf"/><rect x="-4" y="-4" width="4" height="8" rx="1" fill="#c92a2a"/><rect x="1" y="-4" width="5" height="8" rx="1" fill="#00868d"/>${module3()}</g></svg><p id="rb-mission"></p>${a('ligne') || a('sonar') ? '<p id="rb-capteurs"></p>' : ''}<button type="button" class="lien" id="rb-replacer">Remettre le robot au départ</button>
<div class="rb-tel ${R.module === 'ir' ? 'rb-ir' : ''}" id="rb-tel">${tout() ? '<div class="rb-choix" role="group" aria-label="Piloter avec"><button type="button" data-tele="ir">Télécommande</button><button type="button" data-tele="hc">Téléphone</button></div>' : ''}${R.module === 'ir' ? '<p><b>Télécommande</b></p>' : `<p>${tout() ? '' : '<b>Mon robot</b>'}<span id="rb-lien"></span></p><button type="button" class="btn" id="rb-lier"></button>`}${tout() ? `<div class="rb-modes" role="group" aria-label="Changer de mode">${touches(Object.entries(MODES).map(([k, m]) => [k, `<b>${k}</b> ${m[0]}`, `Mode ${k}, ${m[0]}`]))}</div>` : ''}<div class="croix" role="group" aria-label="Manette">${touches(CROIX.map(c => R.module === 'ir' && c[0] === 'S' ? ['S', 'OK', 'OK, stop'] : c))}</div><div class="rb-num" id="rb-num" hidden>${R.module === 'ir' ? touches([...'123456789*0#'].map(c => [c, c, 'Touche ' + c])) : ''}</div><small id="rb-ordre"></small><small id="rb-recu"></small></div></div>
<div class="ed"><details class="rb-ctl" open><summary id="rb-bilan"></summary><ul id="rb-controle"></ul></details><label for="rb-prog">Programme</label><select id="rb-prog">${R.codes.map((c, i) => `<option value="${i}">${html(c.nom)}</option>`).join('')}</select><p id="rb-essaye"></p><label for="rb-code">Code C++</label><textarea id="rb-code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea><pre id="rb-ligne" hidden></pre><pre id="rb-msg" hidden tabindex="0" aria-label="Messages du simulateur"></pre><p class="btns"><a class="btn" id="rb-ino" download>Télécharger le .ino</a><button type="button" class="btn alt" id="rb-copier">Copier le code</button><button type="button" class="btn alt" id="rb-origine">Remettre le code d’origine</button></p></div></div></section>
<section><h2>Avant de passer au vrai robot</h2><ul class="rb-mat">${R.conseils.map(x => `<li>${fin(x)}</li>`).join('')}</ul></section>`;
  brancherTable(); choisirProg(0); maj(); $('rb-prog').onchange = e => choisirProg(e.target.value);
  document.querySelectorAll('[data-vers]').forEach(a => a.onclick = e => { e.preventDefault(); $(a.dataset.vers).scrollIntoView({ block: 'start' }); });
  $('rb-guide').onchange = e => { guide = e.target.checked; maj(); };
  $('rb-etapes').onclick = e => { const b = e.target.closest('[data-etape]'); if (b) { cablerEtape(R.etapes[b.dataset.etape]); choix = null; felicite(); maj(); } };
  $('rb-annuler').onclick = () => { const h = historique.pop(); if (!h) return; eteindreAvant(); ({ fils, poses } = JSON.parse(h)); choix = null; dire('Dernier geste annulé.'); maj(); };
  $('rb-tout').onclick = () => { eteindreAvant(); memoriser(); const h = historique.length; fils = []; R.etapes.forEach(cablerEtape); historique.length = h; choix = null; felicite(); maj(); };
  $('rb-vider').onclick = () => { eteindreAvant(); memoriser(); fils = []; poses = { cavA: 0, cavB: 0, r1: 0, r2: 0 }; choix = null; dire('Tout est débranché. « Annuler » remet tes fils.'); maj(); };
  $('rb-marche').onclick = () => marche ? couper() : allumer();
  if ($('rb-lier')) $('rb-lier').onclick = () => { lie = !lie; if (!lie && bt) bt.file.push(R.lettres.S); boutons(); etat(lie ? 'Téléphone connecté. ' + prog.essai : 'Téléphone déconnecté.', lie ? 'ok' : ''); };
  document.querySelectorAll('[data-tele]').forEach(b => b.onclick = () => { tele = b.dataset.tele; boutons(); });
  $('rb-replacer').onclick = replacer; $('rb-origine').onclick = () => { $('rb-code').value = prog.code; $('rb-ligne').hidden = true; if (marche) couper(); };
  $('rb-code').oninput = () => { if (marche) couper(); etat('Code modifié : allume le robot pour l’essayer.'); };
  $('rb-copier').onclick = async () => { try { await navigator.clipboard.writeText($('rb-code').value); $('rb-copier').textContent = 'Code copié'; } catch { $('rb-code').select(); $('rb-copier').textContent = 'Code sélectionné'; } setTimeout(() => { $('rb-copier').textContent = 'Copier le code'; }, 1800); };
  // tenir : le robot s'arrête quand on lâche. Sinon, un appui suffit et OK ou stop arrête.
  let tenu = null; const appui = o => { if (tenu === o) return; tenu = o; envoyer(o); }, lache = () => { const t = tenu; tenu = null; if (t && t !== 'S' && R.tenir) envoyer('S'); };
  document.querySelectorAll('#rb-tel [data-o]').forEach(b => { b.onpointerdown = e => { e.preventDefault(); b.focus({ preventScroll: true }); try { b.setPointerCapture(e.pointerId); } catch { } appui(b.dataset.o); }; b.onpointerup = b.onpointercancel = b.onblur = lache; b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); appui(b.dataset.o); } }; b.oncontextmenu = e => e.preventDefault(); });
  const croix = document.querySelector('.croix'), FL = { ArrowUp: 'F', ArrowDown: 'B', ArrowLeft: 'L', ArrowRight: 'R' }; croix.addEventListener('keydown', e => { if (FL[e.key]) { e.preventDefault(); appui(FL[e.key]); } }); croix.addEventListener('keyup', lache);
}
function quitter() { if (marche) couper(); const v = document.querySelector('.rb-video video'); if (v) v.pause(); }
return { init, choisir, quitter, existe: id => ROBOTS.some(r => r.id === id) };
})();
