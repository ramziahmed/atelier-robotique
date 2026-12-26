// Robots à construire : vidéo, table de câblage et essai du robot.
// Le comportement du robot est calculé à partir des fils posés et du code, comme sur le vrai montage.
const ROBOTS = [{
  id: 'bluetooth', nom: 'Robot Bluetooth',
  resume: 'Un robot à deux roues que tu pilotes avec ton téléphone.',
  video: 'videos/robot-bluetooth.mp4', affiche: 'videos/robot-bluetooth.jpg', duree: '2 min 33',
  materiel: ['Arduino UNO', 'Pilote de moteurs L298N', '2 motoréducteurs et leurs roues', 'Module Bluetooth HC-05', 'Mini plaque d’essai', 'Résistances de 1 kΩ et 2 kΩ', '2 piles 18650 et leur support', 'Interrupteur', 'Châssis et roue libre'],
  // Chaque ligne : [borne, borne, couleur, consigne] ou { pose, texte } pour un geste
  etapes: [
    { nom: 'Les moteurs', aide: 'Chaque moteur a deux fils. Si une roue tourne à l’envers, il suffit de les échanger.', fils: [
      ['mg+', 'o1', '#e02b2b', 'fil rouge du moteur gauche vers OUT1'], ['mg-', 'o2', '#23282a', 'fil noir du moteur gauche vers OUT2'],
      ['md-', 'o3', '#23282a', 'fil noir du moteur droit vers OUT3'], ['md+', 'o4', '#e02b2b', 'fil rouge du moteur droit vers OUT4']] },
    { nom: 'La commande', aide: 'Sans les cavaliers, l’Arduino règle la vitesse grâce au PWM.', fils: [
      { pose: 'cavA', texte: 'retire le cavalier ENA' }, { pose: 'cavB', texte: 'retire le cavalier ENB' },
      ['ena', 'd10', '#7b4fd0', 'ENA vers la broche 10'], ['in1', 'd9', '#2467d8', 'IN1 vers la broche 9'], ['in2', 'd8', '#2a9a45', 'IN2 vers la broche 8'],
      ['in3', 'd7', '#efb40c', 'IN3 vers la broche 7'], ['in4', 'd6', '#f07a24', 'IN4 vers la broche 6'], ['enb', 'd5', '#ffffff', 'ENB vers la broche 5']] },
    { nom: 'Le Bluetooth', aide: 'La broche RXD du HC-05 travaille en 3,3 V : les deux résistances abaissent les 5 V de l’Arduino.', fils: [
      ['a5v', 'bA1', '#e02b2b', '5V de l’Arduino vers la colonne 5V de la plaque'], ['hv', 'bA2', '#e02b2b', 'VCC du HC-05 vers la colonne 5V'],
      ['ag1', 'bB1', '#23282a', 'GND de l’Arduino vers la colonne GND de la plaque'], ['hg', 'bB2', '#23282a', 'GND du HC-05 vers la colonne GND'],
      ['htx', 'd2', '#2a9a45', 'TXD du HC-05 vers la broche 2'],
      { pose: 'r1', texte: 'pose la résistance de 1 kΩ sur la plaque' }, { pose: 'r2', texte: 'pose la résistance de 2 kΩ sur la plaque' },
      ['d3', 'bS1', '#2467d8', 'broche 3 vers la colonne D3 de la plaque'], ['hrx', 'bM2', '#2467d8', 'RXD du HC-05 vers la colonne RXD']] },
    { nom: 'L’alimentation', aide: 'Sans masse commune entre le pilote et l’Arduino, rien ne fonctionne.', fils: [
      ['p+', 's1', '#e02b2b', 'plus des piles vers l’interrupteur'], ['s2', 'l12', '#e02b2b', 'interrupteur vers la borne 12V du pilote'], ['l12', 'vin', '#e02b2b', 'borne 12V du pilote vers VIN de l’Arduino'],
      ['p-', 'lg', '#23282a', 'moins des piles vers GND du pilote'], ['lg', 'agnd', '#23282a', 'GND du pilote vers GND de l’Arduino']] }
  ],
  code: `// Robot piloté en Bluetooth avec un module HC-05
#include <SoftwareSerial.h>

SoftwareSerial bluetooth(2, 3);        // RX = broche 2, TX = broche 3

const int ENA = 10, IN1 = 9, IN2 = 8;  // moteur gauche
const int IN3 = 7, IN4 = 6, ENB = 5;   // moteur droit

const int VITESSE = 200;               // de 0 à 255
const int VIRAGE = 150;

void moteurs(int gauche, int droite) { // de -255 à 255
  digitalWrite(IN1, gauche > 0);
  digitalWrite(IN2, gauche < 0);
  analogWrite(ENA, abs(gauche));
  digitalWrite(IN3, droite > 0);
  digitalWrite(IN4, droite < 0);
  analogWrite(ENB, abs(droite));
}

void setup() {
  int broches[] = {ENA, IN1, IN2, IN3, IN4, ENB};
  for (int b : broches) pinMode(b, OUTPUT);
  moteurs(0, 0);
  bluetooth.begin(9600);
}

void loop() {
  if (bluetooth.available()) {
    char ordre = bluetooth.read();
    if (ordre == 'F') moteurs(VITESSE, VITESSE);    // avancer
    if (ordre == 'B') moteurs(-VITESSE, -VITESSE);  // reculer
    if (ordre == 'L') moteurs(-VIRAGE, VIRAGE);     // gauche
    if (ordre == 'R') moteurs(VIRAGE, -VIRAGE);     // droite
    if (ordre == 'S') moteurs(0, 0);                // stop
    bluetooth.println(ordre);          // réponse au téléphone
  }
}
`,
  conseils: ['Débranche le module HC-05 pendant le téléversement si l’envoi échoue, puis rebranche-le.', 'Fais le premier essai roues en l’air.', 'Le HC-05 fonctionne avec Android. Pour un iPhone, prends un module Bluetooth BLE (HM-10).', 'Code d’association du HC-05 : 1234, parfois 0000.']
}];

const Robots = (() => {
const $ = id => document.getElementById(id), { Fl, Erreur, nb, vrai, texte } = Moteur, R = ROBOTS[0];
const html = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`), fin = s => html(s.replace(/ ([:;?!»])/g, '\u00a0$1'));

// ---------- Bornes : id -> [x, y, nom complet, étiquette, direction du fil, trou simple ?] ----------
const P = {};
const borne = (id, x, y, nom, court, dx, dy, trou) => { P[id] = { id, x, y, nom, court, dx, dy, trou }; };
borne('mg+', 66, 44, 'le fil rouge du moteur gauche', '', 1, 0); borne('mg-', 66, 72, 'le fil noir du moteur gauche', '', 1, 0);
borne('md+', 334, 44, 'le fil rouge du moteur droit', '', -1, 0); borne('md-', 334, 72, 'le fil noir du moteur droit', '', -1, 0);
borne('o1', 101, 44, 'OUT1', 'OUT1', -1, 0); borne('o2', 101, 72, 'OUT2', 'OUT2', -1, 0); borne('o4', 299, 44, 'OUT4', 'OUT4', 1, 0); borne('o3', 299, 72, 'OUT3', 'OUT3', 1, 0);
[['l12', '12V'], ['lg', 'GND'], ['l5', '5V']].forEach(([i, n], k) => borne(i, 103 + k * 25, 128, n + ' du pilote', n, 0, 1));
['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB'].forEach((n, k) => borne(n.toLowerCase(), 181 + k * 23.5, 128, n + ' du pilote', n, 0, 1, true));
borne('agnd', 32, 222, 'GND de l’Arduino, en haut', 'GND', 0, -1, true);
for (let n = 13; n >= 0; n--) borne('d' + n, 32 + (14 - n) * 24, 222, 'la broche ' + n, String(n), 0, -1, true);
[['a3v', '3.3V', '3,3V de l’Arduino'], ['a5v', '5V', '5V de l’Arduino'], ['ag1', 'GND', 'GND de l’Arduino'], ['ag2', 'GND', 'GND de l’Arduino'], ['vin', 'VIN', 'VIN de l’Arduino'], ...[0, 1, 2, 3, 4, 5].map(n => ['a' + n, 'A' + n, 'la broche A' + n])].forEach(([i, c, n], k) => borne(i, 100 + k * 26.5, 366, n, c, 0, 1, true));
[['A', 'la colonne 5V de la plaque', '5V'], ['B', 'la colonne GND de la plaque', 'GND'], ['M', 'la colonne RXD de la plaque', 'RXD'], ['S', 'la colonne D3 de la plaque', 'D3']].forEach(([c, n, l], k) => { borne('b' + c + 1, 158 + k * 42, 440, n + ', trou du haut', l, 0, -1, true); borne('b' + c + 2, 158 + k * 42, 492, n + ', trou du bas', '', 0, 1, true); });
[['hst', 'STATE'], ['hrx', 'RXD'], ['htx', 'TXD'], ['hg', 'GND'], ['hv', 'VCC'], ['hen', 'EN']].forEach(([i, n], k) => borne(i, 152 + k * 27, 566, n + ' du HC-05', n, 0, -1, true));
borne('s2', 44, 416, 'l’interrupteur, côté pilote', '', 0, -1); borne('s1', 44, 470, 'l’interrupteur, côté piles', '', 0, 1);
borne('p+', 32, 510, 'le plus des piles', '+', 0, -1); borne('p-', 74, 510, 'le moins des piles', '−', 0, -1);
const POSES = { cavA: 'le cavalier ENA', cavB: 'le cavalier ENB', r1: 'la résistance de 1 kΩ', r2: 'la résistance de 2 kΩ' };

// ---------- État ----------
let fils = [], poses = { cavA: 0, cavB: 0, r1: 0, r2: 0 }, choix = null, guide = true, marche = false, historique = [];
let B = {}, course = null, image = 0, dernier = 0, lie = false, bt = null, robot, notes = new Set(), messages = '', sale = false;
const CLE = 'atelier-robotique-robot-' + R.id;
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify({ fils, poses })); } catch { } };
try { const m = JSON.parse(localStorage.getItem(CLE)); if (m) { fils = m.fils.filter(f => P[f[0]] && P[f[1]]); for (const k in poses) poses[k] = m.poses[k] ? 1 : 0; } } catch { }

// ---------- Électricité ----------
// Regroupe les bornes reliées entre elles et renvoie « même(a, b) »
function reseau(avecInter) {
  const pere = {}, r = x => { while (pere[x] !== undefined) x = pere[x]; return x; }, u = (a, b) => { a = r(a); b = r(b); if (a !== b) pere[a] = b; };
  u('agnd', 'ag1'); u('ag1', 'ag2'); for (const c of 'ABMS') u('b' + c + 1, 'b' + c + 2);
  fils.forEach(f => u(f[0], f[1])); if (avecInter) u('s1', 's2');
  const meme = (a, b) => r(a) === r(b); meme.groupe = a => Object.keys(P).filter(x => meme(a, x)); return meme;
}
const NUM = Array.from({ length: 14 }, (_, i) => 'd' + i), SORTIES = ['o1', 'o2', 'o3', 'o4'], ENTREES = ['ena', 'in1', 'in2', 'in3', 'in4', 'enb'];
const nomDe = i => P[i].nom;
// Erreurs qui abîmeraient le matériel : le robot refuse de s'allumer
function dangers() {
  const m = reseau(true), L = [], masses = ['p-', 'lg', 'agnd', 'hg'], relie = (a, T) => T.find(x => x !== a && m(a, x));
  let x = relie('p+', masses); if (x) L.push(m('p+', 'p-') ? 'Court-circuit : le plus et le moins des piles se touchent. Les piles chaufferaient très fort.' : `Le plus des piles arrive sur ${nomDe(x)} : l’alimentation est à l’envers.`);
  if (m('p-', 'l12') || m('p-', 'vin')) if (!x) L.push('Le moins des piles arrive sur une borne d’alimentation (12V ou VIN) : l’alimentation est à l’envers.');
  x = relie('p+', ['a5v', 'a3v', 'l5', ...NUM, 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', ...ENTREES, 'hst', 'hrx', 'htx', 'hv', 'hen', ...SORTIES]); if (x) L.push(`Les piles donnent environ 7,4 V : c’est trop pour ${nomDe(x)}. Retire ce fil.`);
  for (const s of ['a5v', 'l5']) { x = relie(s, masses); if (x) { L.push(`Court-circuit : ${nomDe(s)} touche ${nomDe(x)}.`); break; } }
  x = relie('a3v', [...masses, 'a5v', 'l5']); if (x) L.push(`${nomDe('a3v')} ne doit pas toucher ${nomDe(x)}.`);
  for (const o of SORTIES) { x = relie(o, [...SORTIES, ...NUM, ...masses, 'a5v', 'a3v', 'l5', ...ENTREES, 'hst', 'hrx', 'htx', 'hv', 'hen']); if (x) { L.push(`${o.replace('o', 'OUT')} est une sortie de puissance : elle ne doit aller que vers un moteur, pas vers ${nomDe(x)}.`); break; } }
  for (const d of NUM) { x = relie(d, [...masses, 'a5v', 'a3v', 'l5']); if (x) { L.push(`${nomDe(d)[0].toUpperCase() + nomDe(d).slice(1)} touche ${nomDe(x)} : une sortie de l’Arduino serait en court-circuit.`); break; } }
  return L;
}
function etatElec(inter) {
  const m = reseau(inter), pilote = m('p+', 'l12') && m('p-', 'lg'), commun = m('lg', 'agnd');
  const carte = m('p+', 'vin') && m('p-', 'agnd') || pilote && commun && m('l5', 'a5v'), hc = carte && m('hv', 'a5v') && m('hg', 'agnd');
  const num = i => NUM.findIndex(d => m(d, i));
  // Tension reçue par RXD : directe, à travers 1 kΩ, ou bien divisée
  const direct = num('hrx') >= 0 || m('hrx', 'a5v'), pont = poses.r1 && m('hrx', 'bM1') && NUM.findIndex(d => m(d, 'bS1')) >= 0, divise = pont && poses.r2 && m('bB1', 'agnd');
  return { m, pilote, commun, carte, hc, num, direct, pont, divise, tx: num('htx'), rx: direct ? num('hrx') : pont ? NUM.findIndex(d => m(d, 'bS1')) : -1 };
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
  ok(E.hc, 'Le HC-05 est alimenté', 'Le HC-05 n’a pas de courant', 'Relie VCC au 5V et GND à la masse, par la plaque.');
  ok(E.tx >= 0, 'L’Arduino reçoit les ordres', 'L’Arduino n’entend pas le HC-05', 'Relie TXD du HC-05 à la broche 2.');
  ok(E.divise && !E.direct, 'RXD est protégé en 3,3 V', 'RXD n’est pas protégé', E.direct ? 'RXD reçoit 5 V : passe par les deux résistances.' : 'Pose les résistances de 1 kΩ et 2 kΩ, puis relie D3 et RXD.');
  const M = (c, a, b, T, cav, n) => { const s = x => SORTIES.find(o => E.m(o, c + x)), p = s('+'), q = s('-'), pris = p && q && p !== q && [a, b].includes(p) && [a, b].includes(q); ok(pris && brochees(T.slice(1)) && (cav ? E.num(T[0]) >= 0 : true), `Le moteur ${n} est commandé`, `Le moteur ${n} ne répond pas`, !pris ? `Relie ses deux fils à ${a.replace('o', 'OUT')} et ${b.replace('o', 'OUT')}.` : `Relie ${T.map(x => x.toUpperCase()).join(', ')} à l’Arduino.`); if (pris && p !== (c === 'mg' ? 'o1' : 'o4')) ok(false, '', `Le moteur ${n} est inversé`, 'Il tournera à l’envers : échange ses deux fils.'); };
  M('mg', 'o1', 'o2', ['ena', 'in1', 'in2'], poses.cavA, 'gauche'); M('md', 'o3', 'o4', ['enb', 'in3', 'in4'], poses.cavB, 'droit');
  return L;
}

// ---------- Plan de câblage ----------
const estGeste = l => !Array.isArray(l), fait = (l, m) => estGeste(l) ? !!poses[l.pose] : m(l[0], l[1]);
const memeFil = (f, a, b) => f[0] === a && f[1] === b || f[0] === b && f[1] === a;
const plan = R.etapes.flatMap(e => e.fils);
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
  if (k.startsWith('r') || !fils.some(f => f.includes(k === 'cavA' ? 'ena' : 'enb'))) { eteindreAvant(); memoriser(); poses[k] = poses[k] ? 0 : 1; if (poses[k]) felicite(); else dire(`Tu as ${k[0] === 'r' ? 'retiré' : 'remis'} ${POSES[k]}.`); maj(); } else dire('Retire d’abord le fil de cette broche.', 'err');
}
function retirer(i) { eteindreAvant(); memoriser(); const [f] = fils.splice(i, 1); dire(`Fil retiré entre ${nomDe(f[0])} et ${nomDe(f[1])}.`); maj(); }
function cablerEtape(e) {
  eteindreAvant(); memoriser(); const du = new Set(e.fils.filter(l => !estGeste(l)).flatMap(l => [l[0], l[1]]));
  fils = fils.filter(f => plan.some(l => !estGeste(l) && memeFil(l, f[0], f[1])) || !du.has(f[0]) && !du.has(f[1]));
  e.fils.forEach(l => { if (estGeste(l)) poses[l.pose] = 1; else if (!fils.some(f => memeFil(f, l[0], l[1]))) fils.push([l[0], l[1], l[2]]); });
}

// ---------- Dessin de la table ----------
const txt = (x, y, t, s = 9, c = '#fff', a = 'middle', plus = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}" ${plus}>${t}</text>`;
const moteurSvg = (x, sens) => `<g transform="translate(${x} 0) scale(${sens} 1)"><rect x="-6" y="22" width="22" height="9" rx="2" fill="#eceff0"/><rect x="6" y="6" width="34" height="58" rx="5" fill="#f5a623"/><rect x="10" y="62" width="26" height="28" rx="4" fill="#b9c2c5"/><rect x="14" y="88" width="18" height="6" fill="#8b979b"/></g>`;
const resistance = (x1, x2, y, c, id) => `<g class="piece" data-pose="${id}" tabindex="0" role="button" aria-label="${POSES[id]}"><rect x="${Math.min(x1, x2) - 6}" y="${y - 14}" width="${Math.abs(x2 - x1) + 12}" height="28" fill="transparent"/><path d="M${x1} ${y}H${x2}" stroke="#7d888b" stroke-width="2"/><rect x="${(x1 + x2) / 2 - 12}" y="${y - 5}" width="24" height="10" rx="4" fill="#e6cf9c"/>${c.map((k, i) => `<rect x="${(x1 + x2) / 2 - 8 + i * 5}" y="${y - 5}" width="2.6" height="10" fill="${k}"/>`).join('')}</g>`;
function fond() {
  const vis = i => `<circle cx="${P[i].x}" cy="${P[i].y}" r="8.5" fill="#1b4fa8"/><circle cx="${P[i].x}" cy="${P[i].y}" r="5.5" fill="#c9d1d3"/><path d="M${P[i].x - 4} ${P[i].y}h8" stroke="#6b7679" stroke-width="1.6"/>`;
  const trou = i => `<rect x="${P[i].x - 6}" y="${P[i].y - 6}" width="12" height="12" rx="2" fill="#15191a"/><rect x="${P[i].x - 2.5}" y="${P[i].y - 2.5}" width="5" height="5" fill="#59666a"/>`;
  const cols = k => P['b' + k + 1].x;
  return `<rect width="400" height="650" rx="10" fill="#dfe7e6"/>
${moteurSvg(12, 1)}${moteurSvg(388, -1)}${txt(33, 108, 'Moteur gauche', 9, '#10292c', 'middle')}${txt(367, 108, 'Moteur droit', 9, '#10292c', 'middle')}
${['mg', 'md'].map(c => `<path d="M${c === 'mg' ? 48 : 352} 76Q${c === 'mg' ? 52 : 348} 44 ${P[c + '+'].x} 44" fill="none" stroke="#e02b2b" stroke-width="3"/><path d="M${c === 'mg' ? 48 : 352} 82Q${c === 'mg' ? 56 : 344} 74 ${P[c + '-'].x} 72" fill="none" stroke="#23282a" stroke-width="3"/><circle cx="${P[c + '+'].x}" cy="44" r="5.5" fill="#e02b2b" stroke="#fff" stroke-width="1.5"/><circle cx="${P[c + '-'].x}" cy="72" r="5.5" fill="#23282a" stroke="#fff" stroke-width="1.5"/>`).join('')}
<rect x="88" y="10" width="224" height="132" rx="7" fill="#c92a2a"/><rect x="156" y="14" width="88" height="46" rx="3" fill="#1b1f20"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${162 + i * 9.5} 16v42" stroke="#444c4f" stroke-width="3"/>`).join('')}${txt(200, 76, 'Pilote L298N', 11, '#fff', 'middle', 'font-weight="700"')}
${['l12', 'lg', 'l5', ...SORTIES].map(vis).join('')}${ENTREES.map(trou).join('')}
${['l12', 'lg', 'l5', ...ENTREES].map(i => txt(P[i].x, 113, P[i].court)).join('')}${txt(114, 47, 'OUT1', 9, '#fff', 'start')}${txt(114, 75, 'OUT2', 9, '#fff', 'start')}${txt(286, 47, 'OUT4', 9, '#fff', 'end')}${txt(286, 75, 'OUT3', 9, '#fff', 'end')}
<rect x="14" y="208" width="372" height="174" rx="9" fill="#00797f"/><rect x="4" y="262" width="44" height="38" rx="3" fill="#c3cbce"/><rect x="6" y="326" width="38" height="30" rx="3" fill="#1b1f20"/><rect x="170" y="296" width="150" height="28" rx="3" fill="#1b1f20"/>${txt(200, 281, 'ARDUINO UNO', 17, '#fff', 'middle', 'font-weight="700"')}${txt(245, 314, 'ATMEGA328P', 9, '#9fb0b3')}<circle id="rb-on" cx="346" cy="278" r="5" fill="#0b4f53"/>${txt(346, 295, 'ON', 8)}
${['agnd', ...NUM, 'a3v', 'a5v', 'ag1', 'ag2', 'vin', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5'].map(trou).join('')}${['agnd', ...NUM].map(i => txt(P[i].x, 242, P[i].court, i === 'agnd' ? 8.5 : 10)).join('')}${['a3v', 'a5v', 'ag1', 'ag2', 'vin', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5'].map(i => txt(P[i].x, 353, P[i].court, 9)).join('')}
<rect x="134" y="410" width="174" height="96" rx="6" fill="#fbfcfb" stroke="#bccac9"/>${'ABMS'.split('').map(k => `<rect x="${cols(k) - 9}" y="430" width="18" height="72" rx="4" fill="#e4eceb"/>${txt(cols(k) - 11, 443, P['b' + k + 1].court, 8.5, '#10292c', 'end')}${trou('b' + k + 1)}${trou('b' + k + 2)}`).join('')}
<rect x="138" y="554" width="162" height="88" rx="5" fill="#1c5fb5"/><rect x="170" y="594" width="98" height="42" rx="3" fill="#1f8a4c"/><path d="M180 630v-10h10v10h10v-10h10v10h10v-10h10" fill="none" stroke="#f1d26b" stroke-width="2"/>${txt(152, 616, 'HC-05', 10, '#fff', 'middle', 'transform="rotate(-90 152 616)" font-weight="700"')}<circle id="rb-hc" cx="285" cy="612" r="4.5" fill="#5b1d1d"/>${['hst', 'hrx', 'htx', 'hg', 'hv', 'hen'].map(i => trou(i) + txt(P[i].x, 587, P[i].court, 8.5)).join('')}
<rect x="26" y="426" width="36" height="34" rx="4" fill="#1b1f20"/><rect id="rb-int" x="32" y="430" width="24" height="26" rx="2" fill="#d62828"/>${txt(44, 447, 'O / I', 8)}${['s1', 's2'].map(i => `<circle cx="${P[i].x}" cy="${P[i].y}" r="5.5" fill="#c9d1d3" stroke="#59666a" stroke-width="1.5"/>`).join('')}${txt(65, 446, 'Interrupteur', 7.6, '#10292c', 'start')}
<rect x="12" y="520" width="84" height="122" rx="5" fill="#1b1f20"/><rect x="18" y="528" width="33" height="106" rx="6" fill="#2b62cf"/><rect x="57" y="528" width="33" height="106" rx="6" fill="#2b62cf"/>${txt(34.5, 585, '18650', 10, '#fff', 'middle', 'transform="rotate(-90 34.5 585)"')}${txt(73.5, 585, '18650', 10, '#fff', 'middle', 'transform="rotate(-90 73.5 585)"')}<circle cx="32" cy="510" r="6.5" fill="#e02b2b" stroke="#fff" stroke-width="1.5"/><circle cx="74" cy="510" r="6.5" fill="#23282a" stroke="#fff" stroke-width="1.5"/>${txt(32, 513.5, '+', 10)}${txt(74, 513.5, '−', 10)}`;
}
function chemin(a, b) {
  const p = P[a], q = P[b], d = Math.hypot(p.x - q.x, p.y - q.y), k = Math.min(90, 14 + d * .38);
  // Les fils qui font le tour des cartes passent sur les côtés
  const tour = { 'htx|d2': [[P.htx.x, 528, 392, 540, 392, 400], [392, 240, 380, 176, P.d2.x, 212]], 'd3|bS1': [[P.d3.x, 168, 396, 170, 396, 300], [396, 400, 300, 392, P.bS1.x, 434]], 's2|l12': [[44, 392, 6, 400, 6, 300], [6, 200, 14, 172, 56, 164], [92, 157, P.l12.x, 152, P.l12.x, 134]], 'l12|vin': [[P.l12.x, 176, 11, 160, 11, 280], [11, 430, 200, 410, P.vin.x, 372]], 'p-|lg': [[74, 474, 117, 480, 117, 400], [117, 330, 117, 260, 117, 205], [117, 176, P.lg.x, 172, P.lg.x, 134]] };
  for (const c in tour) { const [u, v] = c.split('|'); if (memeFil([u, v], a, b)) return `M${P[u].x} ${P[u].y}` + tour[c].map(t => 'C' + t.join(' ')).join('') + `L${P[v].x} ${P[v].y}`; }
  return `M${p.x} ${p.y}C${p.x + p.dx * k} ${p.y + p.dy * k} ${q.x + q.dx * k} ${q.y + q.dy * k} ${q.x} ${q.y}`;
}
function maj() {
  garder(); const m = reseau(false), cible = guide && prochain(m);
  $('rb-fils').innerHTML = fils.map((f, i) => { const d = chemin(f[0], f[1]); return `<g class="fil" data-fil="${i}"><path d="${d}" stroke="#0009" stroke-width="5.6"/><path d="${d}" stroke="${f[2]}" stroke-width="3.8"/><path d="${d}" stroke="transparent" stroke-width="13"/></g>`; }).join('');
  $('rb-pieces').innerHTML = (poses.r1 ? resistance(P.bM1.x, P.bS1.x, 458, ['#7a4a1c', '#111', '#c22'], 'r1') : resistance(322, 380, 446, ['#7a4a1c', '#111', '#c22'], 'r1') + txt(351, 434, '1 kΩ', 9, '#10292c')) + (poses.r2 ? resistance(P.bB1.x, P.bM1.x, 474, ['#c22', '#111', '#c22'], 'r2') : resistance(322, 380, 490, ['#c22', '#111', '#c22'], 'r2') + txt(351, 478, '2 kΩ', 9, '#10292c'))
    + ['cavA', 'cavB'].map(k => { const p = P[k === 'cavA' ? 'ena' : 'enb']; return poses[k] ? '' : `<g class="piece" data-pose="${k}" tabindex="0" role="button" aria-label="Retirer ${POSES[k]}"><rect x="${p.x - 12}" y="${p.y - 13}" width="24" height="26" fill="transparent"/><rect x="${p.x - 8}" y="${p.y - 9}" width="16" height="19" rx="2" fill="#15191a" stroke="#fff" stroke-width="1.4"/></g>`; }).join('');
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
  const pt = e => { const r = s.getBoundingClientRect(); return [(e.clientX - r.left) * 400 / r.width, (e.clientY - r.top) * 650 / r.height]; };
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
const parler = t => { messages = (messages + t).slice(-3000); sale = true; };
const noter = t => { if (notes.has(t)) return; notes.add(t); parler((messages && !messages.endsWith('\n') ? '\n' : '') + 'Simulateur : ' + t + '\n'); };
function env() {
  const t0 = performance.now();
  const br = p => { p = p instanceof Fl ? p.n : p; if (typeof p === 'number' && (p < 0 || p > 19)) throw new Erreur(`la broche ${p} n’existe pas sur cette carte`); return B[p] || (B[p] = { n: p, mode: '', v: 0 }); };
  const ecrire = (p, v) => { const b = br(p); if (b.mode !== 'OUTPUT') return noter(`la broche ${b.n} n’est pas réglée en sortie : ajoute pinMode(${b.n}, OUTPUT) dans setup().`); b.v = v; };
  const globales = { ...Simu.communsC(parler, () => performance.now() - t0), LED_BUILTIN: 13,
    pinMode: ([p, m]) => { br(p).mode = m === 'PULLUP' ? 'INPUT' : m; }, digitalWrite: ([p, v]) => ecrire(p, vrai(v) ? 1 : 0), digitalRead: ([p]) => { const b = br(p); return b.mode === 'OUTPUT' && b.v > 0 ? 1 : 0; }, analogRead: () => 300 + Math.floor(Math.random() * 60),
    analogWrite: ([p, v]) => { const b = br(p), x = Math.max(0, Math.min(255, nb(v))); if (!b.mode) b.mode = 'OUTPUT'; if (![3, 5, 6, 9, 10, 11].includes(b.n)) { noter(`la broche ${b.n} n’a pas de PWM : elle ne sait que s’allumer ou s’éteindre.`); ecrire(p, x > 127 ? 1 : 0); } else ecrire(p, x / 255); } };
  const classes = { SoftwareSerial: a => { const rx = nb(a[0] ?? -1), tx = nb(a[1] ?? -1), s = { rx, tx, bauds: 0, file: [] }; bt = s;
    const sortie = Simu.communsC(t => { const E = etatElec(true); if (!lie || !E.hc) return; if (E.rx === tx && s.bauds === 9600) recu(t); }, () => 0).Serial.m;
    return { m: { begin: ([v]) => { s.bauds = nb(v); if (s.bauds !== 9600) noter('le HC-05 parle à 9600 bauds : à une autre vitesse, les ordres sont illisibles.'); }, available: () => s.file.length, read: () => s.file.length ? s.file.shift() : -1, peek: () => s.file.length ? s.file[0] : -1, listen: () => 1, flush: () => null, print: sortie.print, println: sortie.println, write: ([v]) => sortie.print([typeof v === 'number' ? String.fromCharCode(v) : v]) } }; } };
  return { globales, classes, modules: {}, bits: 16 };
}
let reponse = '';
function recu(t) { reponse += t; const L = reponse.split('\n'); if (L.length > 1) { $('rb-recu').textContent = 'Réponse du robot : ' + L.at(-2).trim().slice(0, 40); reponse = L.at(-1); } }
const etat = (t, k = '') => { $('rb-etat').textContent = t; $('rb-etat').className = k; };
function allumer() {
  const D = dangers(); if (D.length) return etat('Le robot reste éteint. ' + D[0], 'err');
  marche = true; B = {}; bt = null; notes = new Set(); messages = ''; reponse = ''; sale = true; $('rb-ligne').hidden = true; $('rb-recu').textContent = '';
  const E = etatElec(true); boutons();
  if (!E.carte) { etat('L’interrupteur est sur marche, mais l’Arduino ne reçoit pas de courant. Regarde le contrôle du câblage.', 'err'); return animer(); }
  let moi; const fini = e => { if (course !== moi) return; course = null; Object.values(B).forEach(b => { if (e) b.v = 0; }); if (e) { const l = e.l || 0, z = $('rb-code').value.split('\n')[l - 1]; couper(); etat(l ? `Erreur ligne ${l} : ${e.message}.` : `Erreur : ${e.message}.`, 'err'); if (z && z.trim()) { $('rb-ligne').textContent = z; $('rb-ligne').hidden = false; } if (!(e instanceof Erreur)) console.error(e); } };
  moi = course = Moteur.lancer($('rb-code').value, 'cpp', env(), fini);
  const risque = E.hc && (E.direct || E.pont && !E.divise);
  etat(!E.hc ? 'Le robot est allumé, mais le module HC-05 ne reçoit pas de courant.' : risque ? 'Le robot est allumé, mais RXD reçoit 5 V : un vrai module peut s’abîmer.' : 'Le robot est allumé. Connecte ton téléphone.', E.hc && !risque ? 'ok' : 'err'); animer();
}
function couper() { const c = course; course = null; marche = false; lie = false; bt = null; B = {}; if (c) c.arreter(); robot.vg = robot.vd = 0; boutons(); etat('Le robot est éteint.'); }
function boutons() {
  $('rb-marche').textContent = marche ? 'Éteindre le robot' : 'Allumer le robot'; $('rb-marche').setAttribute('aria-pressed', marche);
  const E = marche && etatElec(true); $('rb-lier').disabled = !(E && E.hc); $('rb-lier').textContent = lie ? 'Déconnecter' : 'Se connecter au HC-05';
  $('rb-lien').textContent = lie ? 'Connecté à HC-05' : E && E.hc ? 'HC-05 trouvé' : 'Aucun module visible'; $('rb-lien').className = lie ? 'on' : ''; document.querySelectorAll('.croix button').forEach(b => b.disabled = !lie);
  if (!lie) $('rb-ordre').textContent = 'S';
}
function envoyer(o) {
  if (!lie) return; $('rb-ordre').textContent = o; const E = etatElec(true); if (!bt || !course) return;
  if (E.tx < 0) return etat('Ordre envoyé, mais l’Arduino n’entend rien : TXD n’est pas relié.', 'err');
  if (E.tx !== bt.rx) return etat(`TXD arrive sur la broche ${E.tx}, mais le code écoute la broche ${bt.rx}.`, 'err');
  if (bt.bauds !== 9600) etat(`Ordre illisible : le HC-05 parle à 9600 bauds, le code à ${bt.bauds}.`, 'err');
  if (bt.file.length < 60) bt.file.push(bt.bauds === 9600 ? o : '?');
  if (o !== 'S' && bt.bauds === 9600) setTimeout(() => { if (!marche || !lie || $('rb-ordre').textContent !== o) return; const g = Math.sign(tourne('mg')), d = Math.sign(tourne('md')); etat(!g && !d ? 'Ordre reçu, mais aucun moteur ne tourne. Regarde le contrôle du câblage.' : !g || !d ? `Seul le moteur ${g ? 'gauche' : 'droit'} tourne : vérifie l’autre.` : { F: g > 0 && d > 0, B: g < 0 && d < 0, L: g < 0 && d > 0, R: g > 0 && d < 0 }[o] ? 'Le robot obéit.' : 'Une roue tourne dans le mauvais sens : vérifie les fils des moteurs et de IN1 à IN4.', g && d && { F: g > 0 && d > 0, B: g < 0 && d < 0, L: g < 0 && d > 0, R: g > 0 && d < 0 }[o] ? 'ok' : 'err'); }, 250);
}
const tourne = c => { const f = marche ? moteur(etatElec(true), c) : 0; return Math.abs(f) < .25 ? 0 : f; };

// ---------- Piste (en cm) ----------
const LX = 200, LY = 150, RR = 10, OBST = [[70, 0, 16, 74], [118, 82, 16, 68]], GARE = [158, 104, 34, 34];
const libre = (x, y) => x > RR && y > RR && x < LX - RR && y < LY - RR && !OBST.some(([a, b, l, h]) => Math.hypot(x - Math.max(a, Math.min(x, a + l)), y - Math.max(b, Math.min(y, b + h))) < RR);
const replacer = () => { robot = { x: 26, y: 26, a: 0, vg: 0, vd: 0, rg: 0, rd: 0, chocs: 0, contact: false, gare: false, t: 0, bouge: false }; peindreRobot(); };
function bouger(dt) {
  const r = robot, k = Math.min(1, dt * 9), E = marche ? etatElec(true) : null, f = c => { const v = E ? moteur(E, c) : 0; return Math.abs(v) < .25 ? 0 : v * 34; };
  r.vg += (f('mg') - r.vg) * k; r.vd += (f('md') - r.vd) * k; const u = (r.vg + r.vd) / 2, x = r.x + Math.cos(r.a) * u * dt, y = r.y + Math.sin(r.a) * u * dt;
  r.a += (r.vg - r.vd) / 17 * dt; r.rg += r.vg * dt; r.rd += r.vd * dt; if (Math.abs(r.vg) + Math.abs(r.vd) > 2) r.bouge = true; if (r.bouge && !r.gare) r.t += dt;
  if (libre(x, y)) { r.x = x; r.y = y; if (Math.abs(u) > 1) r.contact = false; } else if (!r.contact) { r.contact = true; r.chocs++; }
  if (!r.gare && Math.abs(r.vg) + Math.abs(r.vd) < 2 && Math.abs(r.x - GARE[0] - 17) < 9 && Math.abs(r.y - GARE[1] - 17) < 9) r.gare = true;
}
function peindreRobot() {
  const r = robot, n = r.chocs ? `${r.chocs} choc${r.chocs > 1 ? 's' : ''}` : 'aucun choc'; $('rb-robot').setAttribute('transform', `translate(${r.x.toFixed(2)} ${r.y.toFixed(2)}) rotate(${(r.a * 180 / Math.PI).toFixed(1)})`);
  $('rb-rg').setAttribute('stroke-dashoffset', -r.rg % 3); $('rb-rd').setAttribute('stroke-dashoffset', -r.rd % 3);
  $('rb-mission').textContent = r.gare ? `Garé en ${r.t.toFixed(0)} s, ${n}. Bravo !` : r.bouge ? `Mission : gare le robot sur la case verte. ${r.t.toFixed(0)} s, ${n}.` : 'Mission : gare le robot sur la case verte sans toucher les murs.';
}
function animer() { if (!image) { dernier = performance.now(); image = requestAnimationFrame(cadre); } }
function cadre(t) {
  image = 0; const dt = Math.min(.05, (t - dernier) / 1000 || 0); dernier = t; bouger(dt); peindreRobot();
  const E = marche ? etatElec(true) : null; $('rb-on').setAttribute('fill', E && E.carte ? '#7dff9b' : '#0b4f53'); $('rb-hc').setAttribute('fill', E && E.hc && (lie ? t % 2000 < 200 : t % 400 < 200) ? '#ff5a4a' : '#5b1d1d'); $('rb-int').setAttribute('fill', marche ? '#ff5a4a' : '#a81f1f');
  if (sale) { sale = false; $('rb-msg').textContent = messages; $('rb-msg').hidden = !messages; }
  if (marche || Math.abs(robot.vg) + Math.abs(robot.vd) > .5) image = requestAnimationFrame(cadre);
}

// ---------- Page ----------
function init() {
  $('robots-page').innerHTML = `<section class="rb-un"><div class="rb-video"><video controls playsinline preload="none" poster="${R.affiche}" width="720" height="1280"><source src="${R.video}" type="video/mp4">Ton navigateur ne peut pas lire cette vidéo.</video></div>
<div><h2>1. Regarde le montage</h2><p>${fin(R.resume)} La vidéo montre chaque fil, étape par étape (${R.duree}).</p><h3>Le matériel</h3><ul class="rb-mat">${R.materiel.map(x => `<li>${fin(x)}</li>`).join('')}</ul><p class="btns"><a class="btn" href="#robots" data-vers="rb-cabler">Câbler ce robot</a><a class="btn alt" href="#robots" data-vers="rb-essai">Aller à l’essai</a></p></div></section>
<section id="rb-cabler"><h2>2. Câble ton robot</h2><p>Touche une borne, puis celle où va le fil. Avec une souris, tu peux aussi tirer le fil. Touche un fil pour le retirer.</p>
<div class="rb-cable"><div><div class="rb-tete"><p id="rb-consigne"></p><p id="rb-info" role="status"></p></div>
<svg id="rb-table" viewBox="0 0 400 650" role="group" aria-label="Table de câblage"><g>${fond()}</g><g id="rb-fils" fill="none" stroke-linecap="round"></g><g id="rb-bornes">${Object.values(P).map(p => `<g class="borne" data-b="${p.id}" tabindex="0" role="button" aria-label="${html(p.nom)}"><title>${html(p.nom)}</title><rect x="${p.x - 11.5}" y="${p.y - 12}" width="23" height="24" fill="transparent"/><circle cx="${p.x}" cy="${p.y}" r="10"/></g>`).join('')}</g><g id="rb-pieces"></g><path id="rb-tire" fill="none" stroke="#10292c" stroke-width="3" stroke-dasharray="6 4"/></svg></div>
<div class="rb-guide"><p class="rb-prog"><label for="rb-barre">Branchements faits</label><b id="rb-compte"></b></p><progress id="rb-barre" max="${plan.length}" value="0"></progress><label class="rb-coche"><input type="checkbox" id="rb-guide" checked>Montrer les bornes à relier</label><div id="rb-etapes"></div><p class="btns"><button type="button" class="btn alt" id="rb-annuler">Annuler</button><button type="button" class="btn alt" id="rb-tout">Tout câbler</button><button type="button" class="btn alt" id="rb-vider">Tout débrancher</button></p></div></div></section>
<section id="rb-essai"><h2>3. Allume et pilote</h2><p>Le robot suit tes fils et ton code. Un câblage faux donne le même résultat que sur le vrai robot.</p>
<div class="btns rb-cmd"><button type="button" class="btn" id="rb-marche" aria-pressed="false">Allumer le robot</button><p id="rb-etat" role="status">Le robot est éteint.</p></div>
<div class="atelier"><div><svg class="arene" viewBox="-3 -3 ${LX + 6} ${LY + 6}" role="img" aria-label="Piste vue de dessus avec le robot, deux murs et une case verte"><rect x="-3" y="-3" width="${LX + 6}" height="${LY + 6}" rx="3" fill="#10292c"/><rect width="${LX}" height="${LY}" fill="#f3f7f6"/><path d="M25 0V150M50 0V150M75 0V150M100 0V150M125 0V150M150 0V150M175 0V150M0 25H200M0 50H200M0 75H200M0 100H200M0 125H200" stroke="#d5e0df" stroke-width=".7"/><rect x="${GARE[0]}" y="${GARE[1]}" width="34" height="34" rx="2" fill="#35c46a" opacity=".3"/><rect x="${GARE[0]}" y="${GARE[1]}" width="34" height="34" rx="2" fill="none" stroke="#1f8a4c" stroke-width="1.5" stroke-dasharray="4 2"/><text x="175" y="125" font-size="12" font-weight="700" fill="#1f8a4c" text-anchor="middle">P</text>${OBST.map(([x, y, l, h]) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="#b83d0b"/><rect x="${x + 2}" y="${y}" width="${l - 4}" height="${h}" fill="#e06a35"/>`).join('')}
<g id="rb-robot"><rect x="-10" y="-7" width="20" height="14" rx="3" fill="#23282a"/><path id="rb-rg" d="M-7 -9H3" stroke="#22292b" stroke-width="4"/><path d="M-7 -9H3" stroke="#f5a623" stroke-width="1.2" stroke-dasharray="1 2"/><path id="rb-rd" d="M-7 9H3" stroke="#22292b" stroke-width="4"/><path d="M-7 9H3" stroke="#f5a623" stroke-width="1.2" stroke-dasharray="1 2"/><rect x="-9" y="-5" width="6" height="10" rx="1" fill="#2b62cf"/><rect x="-2" y="-5" width="5" height="10" rx="1" fill="#00868d"/><rect x="4" y="-5" width="4" height="10" rx="1" fill="#c92a2a"/><path d="M10 -3L14 0L10 3Z" fill="#ffc93c"/></g></svg><p id="rb-mission"></p><button type="button" class="lien" id="rb-replacer">Remettre le robot au départ</button>
<div class="rb-tel"><p><b>Mon robot</b><span id="rb-lien"></span></p><button type="button" class="btn" id="rb-lier"></button><div class="croix" role="group" aria-label="Manette">${[['F', '▲', 'Avancer'], ['L', '◀', 'Gauche'], ['R', '▶', 'Droite'], ['B', '▼', 'Reculer']].map(([o, s, n]) => `<button type="button" data-o="${o}" aria-label="${n}">${s}</button>`).join('')}<output id="rb-ordre" aria-label="Ordre envoyé">S</output></div><small id="rb-recu"></small></div></div>
<div class="ed"><details class="rb-ctl" open><summary id="rb-bilan"></summary><ul id="rb-controle"></ul></details><label for="rb-code">Code C++ du robot</label><textarea id="rb-code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea><pre id="rb-ligne" hidden></pre><pre id="rb-msg" hidden tabindex="0" aria-label="Messages du simulateur"></pre><p class="btns"><button type="button" class="btn alt" id="rb-copier">Copier le code</button><button type="button" class="btn alt" id="rb-origine">Remettre le code d’origine</button></p></div></div></section>
<section><h2>Avant de passer au vrai robot</h2><ul class="rb-mat">${R.conseils.map(x => `<li>${fin(x)}</li>`).join('')}</ul></section>`;
  $('rb-code').value = R.code; replacer(); brancherTable(); boutons(); maj();
  document.querySelectorAll('[data-vers]').forEach(a => a.onclick = e => { e.preventDefault(); $(a.dataset.vers).scrollIntoView({ block: 'start' }); });
  $('rb-guide').onchange = e => { guide = e.target.checked; maj(); };
  $('rb-etapes').onclick = e => { const b = e.target.closest('[data-etape]'); if (b) { cablerEtape(R.etapes[b.dataset.etape]); choix = null; felicite(); maj(); } };
  $('rb-annuler').onclick = () => { const h = historique.pop(); if (!h) return; eteindreAvant(); ({ fils, poses } = JSON.parse(h)); choix = null; dire('Dernier geste annulé.'); maj(); };
  $('rb-tout').onclick = () => { eteindreAvant(); memoriser(); const h = historique.length; fils = []; R.etapes.forEach(cablerEtape); historique.length = h; choix = null; felicite(); maj(); };
  $('rb-vider').onclick = () => { eteindreAvant(); memoriser(); fils = []; poses = { cavA: 0, cavB: 0, r1: 0, r2: 0 }; choix = null; dire('Tout est débranché. « Annuler » remet tes fils.'); maj(); };
  $('rb-marche').onclick = () => marche ? couper() : allumer();
  $('rb-lier').onclick = () => { lie = !lie; if (!lie && bt) { bt.file.push('S'); } boutons(); etat(lie ? 'Téléphone connecté. Garde une flèche appuyée pour avancer.' : 'Téléphone déconnecté.', lie ? 'ok' : ''); };
  $('rb-replacer').onclick = replacer; $('rb-origine').onclick = () => { $('rb-code').value = R.code; $('rb-ligne').hidden = true; if (marche) couper(); };
  $('rb-code').oninput = () => { if (marche) couper(); etat('Code modifié : allume le robot pour l’essayer.'); };
  $('rb-copier').onclick = async () => { try { await navigator.clipboard.writeText($('rb-code').value); $('rb-copier').textContent = 'Code copié'; } catch { $('rb-code').select(); $('rb-copier').textContent = 'Code sélectionné'; } setTimeout(() => { $('rb-copier').textContent = 'Copier le code'; }, 1800); };
  let tenu = null; const appui = o => { if (tenu === o) return; tenu = o; envoyer(o); }, lache = () => { if (tenu) { tenu = null; envoyer('S'); } };
  document.querySelectorAll('.croix button').forEach(b => { b.onpointerdown = e => { e.preventDefault(); b.focus({ preventScroll: true }); try { b.setPointerCapture(e.pointerId); } catch { } appui(b.dataset.o); }; b.onpointerup = b.onpointercancel = b.onblur = lache; b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); appui(b.dataset.o); } }; b.oncontextmenu = e => e.preventDefault(); });
  const croix = document.querySelector('.croix'), FL = { ArrowUp: 'F', ArrowDown: 'B', ArrowLeft: 'L', ArrowRight: 'R' }; croix.addEventListener('keydown', e => { if (FL[e.key]) { e.preventDefault(); appui(FL[e.key]); } }); croix.addEventListener('keyup', lache);
}
function quitter() { if (marche) couper(); const v = document.querySelector('.rb-video video'); if (v) v.pause(); }
return { init, quitter };
})();
