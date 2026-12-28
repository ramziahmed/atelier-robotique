{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const fr = (n, d = 2) => n.toLocaleString('fr-FR', { maximumFractionDigits: d });
// Espaces insécables devant : ; ? ! » dans les textes (jamais dans le code des leçons)
const insecable = o => { for (const k in o) if (k !== 'code') typeof o[k] === 'string' ? o[k] = o[k].replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : typeof o[k] === 'object' && insecable(o[k]); };
[PARCOURS, LECONS, PROJETS, CARTES, GLOSSAIRE, LIVRES, FICHES].forEach(insecable);
const nomP = id => PARCOURS.find(p => p.id === id).nom;

// ---------- Progression, gardée dans ce navigateur ----------
const CLE = 'atelier-robotique-lecons';
let faits = [];
try { faits = JSON.parse(localStorage.getItem(CLE)) || []; } catch { }
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(faits)); } catch { } };

// ---------- Coloration du code ----------
const MOTS = /^(const|int|float|long|unsigned|bool|void|if|else|while|for|return|true|false|String|char|from|import|def|not|is|None|True|sudo|HIGH|LOW|OUTPUT|INPUT|INPUT_PULLUP)$/;
function colorer(code, langue = 'cpp') {
  const com = langue === 'cpp' ? '\\/\\/[^\\n]*|^#\\w+' : '#[^\\n]*';
  const re = new RegExp(`(${com})|("""[\\s\\S]*?"""|"(?:\\\\.|[^"\\\\\\n])*"|'[^'\\n]*')|([A-Za-zÀ-ÿ_]\\w*)|(\\b\\d[\\w.]*)|([\\s\\S])`, 'gm');
  return code.replace(re, (t, k, str, mot, num) =>
    k ? `<i>${esc(t)}</i>` : str ? `<s>${esc(t)}</s>` : mot ? (MOTS.test(t) ? `<b>${t}</b>` : t) : num ? `<u>${t}</u>` : esc(t));
}

// ---------- Dessins des cartes ----------
const broches = (x, y, n, pas = 13) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * pas - 3}" y="${y - 3}" width="6" height="6" fill="#4a4f50"/>`).join('');
const uno = `<path d="M22 70H306l14 14V286l-14 14H22a10 10 0 0 1-10-10V80a10 10 0 0 1 10-10Z" fill="#003f44" opacity=".35" transform="translate(7 9)"/>
<path d="M22 70H306l14 14V286l-14 14H22a10 10 0 0 1-10-10V80a10 10 0 0 1 10-10Z" fill="#00868d"/><path d="M12 180H320V286l-14 14H22a10 10 0 0 1-10-10Z" fill="#00767d"/>
<path d="M60 130H140V160H190M90 240H150V210M230 130V170H300M250 262V235H300" fill="none" stroke="#2ba5ab" stroke-width="2"/>
<rect x="0" y="106" width="62" height="54" rx="3" fill="#c3cbcd"/><rect x="0" y="106" width="62" height="14" fill="#e4e9ea"/><rect x="6" y="126" width="36" height="22" fill="#98a3a6"/>
<rect x="4" y="226" width="62" height="46" rx="4" fill="#1b1f20"/><rect x="4" y="226" width="62" height="10" fill="#3a4142"/>
<rect x="88" y="79" width="106" height="18" fill="#1b1f20"/><rect x="198" y="79" width="107" height="18" fill="#1b1f20"/>${broches(96, 88, 8)}${broches(206, 88, 8)}
<rect x="114" y="273" width="94" height="18" fill="#1b1f20"/><rect x="218" y="273" width="82" height="18" fill="#1b1f20"/>${broches(122, 282, 7)}${broches(226, 282, 6)}
<rect x="150" y="212" width="142" height="36" rx="3" fill="#1b1f20"/><rect x="150" y="212" width="142" height="7" fill="#444b4c"/><path d="M156 208h130M156 252h130" stroke="#c3cbcd" stroke-width="7" stroke-dasharray="4 6"/><circle cx="160" cy="234" r="4" fill="#444b4c"/>
<rect x="24" y="82" width="22" height="18" rx="2" fill="#c3cbcd"/><circle cx="35" cy="91" r="6" fill="#d8432b"/>
<circle cx="96" cy="196" r="13" fill="#c3cbcd"/><path d="M96 183a13 13 0 0 1 0 26Z" fill="#7d888b"/><rect x="276" y="118" width="12" height="7" rx="1" fill="#b6ff9e"/>`;
const DESSINS = {
  arduino: `<svg viewBox="-4 62 336 252" aria-hidden="true">${uno}<text x="198" y="172" fill="#fff" font-family="Saira,sans-serif" font-weight="700" font-size="30">UNO</text></svg>`,
  esp32: `<svg viewBox="0 0 330 190" aria-hidden="true"><rect x="16" y="26" width="300" height="148" rx="9" fill="#000" opacity=".3"/><rect x="10" y="18" width="300" height="148" rx="9" fill="#17181c"/><path d="M10 92H310V157a9 9 0 0 1-9 9H19a9 9 0 0 1-9-9Z" fill="#0d0e11"/>
<g fill="#e3b84a">${Array.from({ length: 15 }, (_, i) => `<circle cx="${31 + i * 19}" cy="29" r="5"/><circle cx="${31 + i * 19}" cy="155" r="5"/>`).join('')}</g>
<rect x="24" y="48" width="138" height="88" rx="3" fill="#b9c1c4"/><rect x="24" y="48" width="138" height="24" fill="#dde2e4"/><text x="44" y="112" font-family="Saira,sans-serif" font-weight="700" font-size="28" fill="#30363a">ESP32</text>
<rect x="184" y="70" width="42" height="42" fill="#000" stroke="#555" stroke-width="2"/><rect x="284" y="68" width="38" height="48" rx="4" fill="#c3cbcd"/><rect x="284" y="68" width="38" height="12" fill="#e9eded"/><rect x="242" y="46" width="22" height="22" rx="3" fill="#8b9497"/><rect x="242" y="118" width="22" height="22" rx="3" fill="#8b9497"/><circle cx="253" cy="92" r="6" fill="#ff5a4d"/></svg>`,
  raspberry: `<svg viewBox="0 0 330 222" aria-hidden="true"><rect x="14" y="18" width="296" height="196" rx="12" fill="#000" opacity=".28"/><rect x="8" y="10" width="296" height="196" rx="12" fill="#1c8a4e"/><path d="M8 110H304V194a12 12 0 0 1-12 12H20a12 12 0 0 1-12-12Z" fill="#187a45"/>
<rect x="28" y="18" width="198" height="22" fill="#15181a"/><g fill="#e3b84a">${Array.from({ length: 20 }, (_, i) => `<rect x="${32 + i * 9.7}" y="21" width="5" height="6"/><rect x="${32 + i * 9.7}" y="31" width="5" height="6"/>`).join('')}</g>
<rect x="84" y="76" width="66" height="66" rx="4" fill="#c3cbcd"/><path d="M84 76H150L84 142Z" fill="#e2e7e8"/><rect x="170" y="80" width="46" height="56" fill="#15181a"/>
<g><rect x="246" y="22" width="76" height="50" rx="3" fill="#b9c1c4"/><rect x="246" y="84" width="76" height="50" rx="3" fill="#b9c1c4"/><rect x="246" y="146" width="76" height="50" rx="3" fill="#b9c1c4"/><path d="M314 28h8v38h-8zM314 90h8v38h-8z" fill="#2f6fd0"/><path d="M312 154h10v34h-10z" fill="#2c3335"/><path d="M246 22h76v10h-76zM246 84h76v10h-76zM246 146h76v10h-76z" fill="#e2e7e8"/></g>
<rect x="24" y="190" width="38" height="24" rx="4" fill="#c3cbcd"/><rect x="82" y="188" width="42" height="26" rx="3" fill="#c3cbcd"/><rect x="134" y="188" width="42" height="26" rx="3" fill="#c3cbcd"/><circle cx="24" cy="26" r="5" fill="#e3b84a"/><circle cx="24" cy="176" r="5" fill="#e3b84a"/></svg>`,
  robotique: `<svg viewBox="0 0 330 240" aria-hidden="true"><ellipse cx="165" cy="222" rx="140" ry="12" fill="#000" opacity=".28"/><path d="M165 52V20" stroke="#e4e9ea" stroke-width="6"/><circle cx="165" cy="16" r="10" fill="#ffc93c"/>
<rect x="88" y="48" width="154" height="78" rx="18" fill="#e4e9ea"/><path d="M88 92H242v16a18 18 0 0 1-18 18H106a18 18 0 0 1-18-18Z" fill="#c3cbcd"/>
<g><circle cx="130" cy="88" r="25" fill="#22292b"/><circle cx="200" cy="88" r="25" fill="#22292b"/><circle cx="130" cy="88" r="15" fill="#00868d"/><circle cx="200" cy="88" r="15" fill="#00868d"/><circle cx="124" cy="81" r="5" fill="#fff"/><circle cx="194" cy="81" r="5" fill="#fff"/></g>
<rect x="60" y="134" width="210" height="58" rx="10" fill="#ffc93c"/><path d="M60 164H270v18a10 10 0 0 1-10 10H70a10 10 0 0 1-10-10Z" fill="#e8ab16"/><rect x="118" y="126" width="94" height="10" fill="#22292b"/><rect x="128" y="146" width="74" height="30" rx="4" fill="#00727a"/><circle cx="142" cy="161" r="5" fill="#b6ff9e"/><path d="M156 161h36" stroke="#fff" stroke-width="4" stroke-dasharray="6 4"/>
<g><circle cx="66" cy="182" r="40" fill="#22292b"/><circle cx="264" cy="182" r="40" fill="#22292b"/><circle cx="66" cy="182" r="22" fill="#e4e9ea"/><circle cx="264" cy="182" r="22" fill="#e4e9ea"/><path d="M66 162v40M46 182h40M264 162v40M244 182h40" stroke="#8b9497" stroke-width="5"/></g></svg>`
};

// ---------- Simulateur de l'accueil ----------
const trous = (() => { let s = ''; for (const y of [54, 68, 110, 124, 138, 152, 166, 194, 208, 222, 236, 250, 292, 306]) for (let x = 364; x <= 616; x += 14) s += `<rect x="${x - 2}" y="${y - 2}" width="4" height="4"/>`; return s; })();
const fil = (d, k) => `<path d="${d}" fill="none" stroke="#0003" stroke-width="7" transform="translate(3 5)"/><path d="${d}" fill="none" stroke="${k}" stroke-width="6" stroke-linecap="round"/>`;
$('carte').innerHTML = `${uno}<text x="205" y="166" style="font-size:28px">UNO</text>
<rect x="357" y="45" width="280" height="285" rx="8" opacity=".2"/><rect x="350" y="36" width="280" height="285" rx="8" fill="#fbfbf9"/><path d="M350 176h280v8H350z" fill="#d9dcda"/><path d="M360 44h260M360 282h260" stroke="#d62828" stroke-width="2"/><path d="M360 78h260M360 316h260" stroke="#1f7ae0" stroke-width="2"/><g fill="#8a9292">${trous}</g>
<text x="169" y="110">9</text><text x="162" y="268">GND</text>
<g id="g-led"><path d="M406 138H462" stroke="#8b9497" stroke-width="3"/><rect x="416" y="130" width="36" height="16" rx="6" fill="#dcb98a"/><path d="M423 130v16M430 130v16" stroke="#d62828" stroke-width="4"/><path d="M437 130v16" stroke="#7a4a21" stroke-width="4"/><path d="M446 130v16" stroke="#c99a1d" stroke-width="3"/>
<circle id="halo" cx="469" cy="82" r="50" fill="#ff5a3c" opacity="0"/><path d="M462 124V98M476 124V98" stroke="#8b9497" stroke-width="3"/><path d="M451 100V78a18 18 0 0 1 36 0v22Z" fill="#8f1d14"/><path id="feu" d="M451 100V78a18 18 0 0 1 36 0v22Z" fill="#ff4a30" opacity="0"/><path d="M458 80a11 11 0 0 1 8-10" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><rect x="447" y="98" width="44" height="7" rx="2" fill="#701610"/>
${fil('M174 88C174 5 406 5 406 110', '#f2b705')}${fil('M174 282C174 400 476 400 476 166', '#22292b')}</g>
<g id="g-btn">${fil('M271 88C271 -20 546 -20 546 110', '#1f7ae0')}${fil('M187 282C187 420 574 420 574 250', '#22292b')}<text x="267" y="110">2</text><rect x="540" y="160" width="40" height="40" rx="4" fill="#2a3032"/><circle id="touche" cx="560" cy="180" r="13" fill="#e0457b"/></g>
<g id="g-servo">${fil('M174 88C174 0 400 0 424 150', '#f28c28')}${fil('M161 282C161 390 380 380 424 172', '#d62828')}${fil('M174 282C174 420 400 410 424 194', '#6b4423')}<text x="142" y="268">5V</text>
<rect x="426" y="122" width="180" height="104" rx="6" opacity=".25"/><rect x="404" y="138" width="200" height="66" rx="3" fill="#1f5fb8"/><rect x="420" y="116" width="168" height="104" rx="6" fill="#2f7de0"/><path d="M420 172h168v42a6 6 0 0 1-6 6H426a6 6 0 0 1-6-6Z" fill="#2768bf"/><circle cx="546" cy="168" r="30" fill="#5b9cf0"/>
<g id="corne"><rect x="462" y="157" width="96" height="22" rx="11" fill="#fff"/><circle cx="474" cy="168" r="3" fill="#8b9497"/><circle cx="492" cy="168" r="3" fill="#8b9497"/><circle cx="510" cy="168" r="3" fill="#8b9497"/></g><circle cx="546" cy="168" r="7" fill="#8b9497"/></g>`;
$('corne').style.transformOrigin = '546px 168px';

const PROGS = [
  { nom: 'Clignoter', min: 200, max: 2000, pas: 100, val: 500, lab: v => `Durée de chaque état : ${v} ms`, code: v => `void setup() {\n  pinMode(9, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(9, HIGH);\n  delay(${v});\n  digitalWrite(9, LOW);\n  delay(${v});\n}` },
  { nom: 'Varier', min: 0, max: 255, pas: 5, val: 130, lab: v => `Luminosité : ${v} sur 255`, code: v => `void setup() {\n  pinMode(9, OUTPUT);\n}\n\nvoid loop() {\n  analogWrite(9, ${v});  // ${Math.round(v / 2.55)} % du temps\n}` },
  { nom: 'Bouton', code: () => `void setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(9, OUTPUT);\n}\n\nvoid loop() {\n  bool appui = digitalRead(2) == LOW;\n  digitalWrite(9, appui);\n}` },
  { nom: 'Servo', min: 0, max: 180, pas: 5, val: 60, lab: v => `Angle demandé : ${v}°`, code: v => `#include <Servo.h>\nServo bras;\n\nvoid setup() {\n  bras.attach(9);\n}\n\nvoid loop() {\n  bras.write(${v});\n}` }
];
let prog = 0, minuteur, enPause = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lumiere = x => { $('feu').style.opacity = x; $('halo').style.opacity = x * .35; };
function battre(on) { clearTimeout(minuteur); if (prog || enPause) return; lumiere(on ? 1 : 0); minuteur = setTimeout(battre, +$('simval').value, !on); }
function majSim() {
  const P = PROGS[prog], v = +$('simval').value;
  if (P.lab) $('simlab').textContent = P.lab(v);
  $('simcode').innerHTML = colorer(P.code(v));
  if (prog === 1) lumiere(v ? .12 + v / 255 * .88 : 0);
  if (prog === 3) $('corne').style.transform = `rotate(${v}deg)`;
  $('pause').textContent = enPause ? 'Reprendre le clignotement' : 'Mettre en pause';
}
function choisir(i) {
  prog = i; const P = PROGS[i], s = $('simval');
  if (P.lab) { s.min = P.min; s.max = P.max; s.step = P.pas; s.value = P.val; }
  s.hidden = $('simlab').hidden = !P.lab; $('simbtn').hidden = i !== 2; $('pause').hidden = i !== 0;
  $('g-led').style.display = i === 3 ? 'none' : ''; $('g-btn').style.display = i === 2 ? '' : 'none'; $('g-servo').style.display = i === 3 ? '' : 'none';
  [...$('progs').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  clearTimeout(minuteur); lumiere(i === 0 && enPause ? 1 : 0); majSim(); battre(true);
}
$('progs').innerHTML = PROGS.map(p => `<button type="button">${p.nom}</button>`).join('');
[...$('progs').children].forEach((b, i) => b.onclick = () => choisir(i));
$('simval').oninput = () => { PROGS[prog].val = +$('simval').value; majSim(); };
$('pause').onclick = () => { enPause = !enPause; majSim(); battre(true); };
const appui = on => { if (prog !== 2) return; lumiere(on ? 1 : 0); $('touche').setAttribute('r', on ? 10 : 13); };
const sb = $('simbtn');
sb.onpointerdown = () => appui(true); sb.onpointerup = sb.onpointerleave = sb.onpointercancel = sb.onblur = () => appui(false);
sb.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') appui(true); }; sb.onkeyup = () => appui(false); sb.oncontextmenu = e => e.preventDefault();
choisir(0);

// ---------- Accueil ----------
$('bandes').innerHTML = PARCOURS.map(p => `<div class="par band" style="background:var(--${p.id})"><div><h2>${p.nom}</h2><p>${p.texte}</p><p>Niveau : ${p.niveau.toLowerCase()}</p></div>${DESSINS[p.id]}<ol>${LECONS.filter(l => l.p === p.id).map(l => `<li><a href="#${l.id}">${l.titre}<span>${l.duree} min</span></a></li>`).join('')}</ol></div>`).join('');

// ---------- Projets ----------
const NIV = ['', 'Facile', 'Moyen', 'Ambitieux'];
const carteProjet = p => `<article class="proj"><header style="background:var(--${p.p})"><h3>${p.nom}</h3><p>${nomP(p.p)} · ${NIV[p.niv]} · environ ${p.h} h</p></header><div><p>${p.texte}</p><details><summary>Matériel et étapes</summary><h3>Matériel</h3><ul>${p.pieces.map(x => `<li>${x}</li>`).join('')}</ul><h3>Étapes</h3><ol>${p.etapes.map(x => `<li>${x}</li>`).join('')}</ol></details><a href="#${p.lecon}">Leçon à suivre avant</a></div></article>`;
$('apercu').innerHTML = [0, 3, 5].map(i => carteProjet(PROJETS[i])).join('');
const F = [['', 'Tous'], ...PARCOURS.map(p => [p.id, p.nom])];
$('filtres').innerHTML = F.map(f => `<button type="button">${f[1]}</button>`).join('');
const filtrer = i => { [...$('filtres').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('projs').innerHTML = PROJETS.filter(p => !F[i][0] || p.p === F[i][0]).map(carteProjet).join(''); };
[...$('filtres').children].forEach((b, i) => b.onclick = () => filtrer(i)); filtrer(0);

// ---------- Cartes et glossaire ----------
$('boards').innerHTML = CARTES.map(b => `<article class="board"><div>${DESSINS[b.dessin].replace('>ESP32<', b.nom.includes('Pico') ? '>PICO W<' : '>ESP32<')}</div><div><h2>${b.nom}</h2><p>${b.role}</p><dl>${[['Processeur', b.puce], ['Mémoire vive', b.ram], ['Tension des broches', b.tension], ['Réseau', b.reseau], ['Langage', b.langage]].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl><p><b>Choisis-la</b> ${b.choisir}</p><p><b>Évite-la si</b> ${b.eviter}</p><p><a href="#sim-${b.sim}">Essayer cette carte dans le simulateur</a></p></div></article>`).join('');
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const majMots = () => { const q = plat($('mot').value.trim()); $('defs').innerHTML = GLOSSAIRE.filter(g => plat(g.join(' ')).includes(q)).map(g => `<div><dt>${g[0]}</dt><dd>${g[1]}</dd></div>`).join('') || '<div><dd>Aucun mot trouvé. Essaie un terme plus court.</dd></div>'; };
$('mot').oninput = majMots; majMots();

// ---------- Liste des cours ----------
function majCours() {
  const q = plat($('cherche').value.trim()), n = LECONS.filter(l => faits.includes(l.id)).length;
  $('bilan').textContent = n ? `${n} leçon${n > 1 ? 's' : ''} terminée${n > 1 ? 's' : ''} sur ${LECONS.length}. Ta progression reste dans ce navigateur.` : `${LECONS.length} leçons en quatre parcours. Marque-les comme terminées pour suivre ta progression dans ce navigateur.`;
  $('liste').innerHTML = PARCOURS.map(p => { const L = LECONS.filter(l => l.p === p.id && plat([l.titre, l.but, nomP(l.p), ...l.materiel].join(' ')).includes(q));
    return L.length ? `<div class="rang"><h2>${p.nom}</h2><ul>${L.map(l => `<li class="${faits.includes(l.id) ? 'fait' : ''}"><a href="#${l.id}"><span class="rond" role="img" aria-label="${faits.includes(l.id) ? 'Terminée' : 'À faire'}"></span>${l.titre}<small>${l.duree} min</small></a></li>`).join('')}</ul></div>` : ''; }).join('') || '<p>Aucune leçon ne correspond. Essaie « moteur » ou « LED ».</p>';
  const suite = LECONS.find(l => !faits.includes(l.id)) || LECONS[0];
  $('reprendre').href = '#' + suite.id; $('reprendre').textContent = n && n < LECONS.length ? `Continuer : ${suite.titre}` : 'Commencer la première leçon';
}
$('cherche').oninput = majCours;

// ---------- Page d'une leçon ----------
function montrerLecon(l) {
  const i = LECONS.indexOf(l), av = LECONS[i - 1], ap = LECONS[i + 1], z = $('lecon');
  z.innerHTML = `<div class="lt band" style="background:var(--${l.p})"><p><a href="#cours">Cours</a> · ${nomP(l.p)} · ${l.duree} min</p><h1 tabindex="-1">${l.titre}</h1><p>${l.but}</p></div>
<div class="band"><div class="lec"><div><section><h2>L’idée</h2>${l.idee.map(x => `<p>${x}</p>`).join('')}</section><section><h2>Matériel</h2><ul>${l.materiel.map(x => `<li>${x}</li>`).join('')}</ul></section><section><h2>${l.titreFils || 'Branchements'}</h2>${l.fils.map(f => `<div class="fil"><span>${f[0]}</span><i style="background:${f[2]}"></i><span>${f[1]}</span></div>`).join('')}</section></div>
<div><section><div class="codeh"><h2>${l.langue === 'bash' ? 'Commandes' : 'Code'}</h2><button class="lien" id="copier" type="button">Copier</button></div>${Simu.accepte(l.id) ? '<p><button class="btn" id="essai" type="button">Essayer dans le simulateur</button></p>' : ''}<pre tabindex="0">${colorer(l.code, l.langue)}</pre></section>
<div class="note"><h3>À surveiller</h3><p>${l.piege}</p></div><div class="note"><h3>Défi</h3><p>${l.defi}</p></div>
<section class="quiz"><h2>Vérifie que tu as compris</h2><p>${l.quiz.q}</p>${l.quiz.r.map(r => `<button type="button">${r}</button>`).join('')}<p id="verdict" role="status"></p></section></div></div>
<div class="suite"><button class="btn" id="fini" type="button"></button>${av ? `<a class="btn alt" href="#${av.id}">Leçon précédente</a>` : ''}${ap ? `<a class="btn alt" href="#${ap.id}">Suivante : ${ap.titre}</a>` : ''}</div></div>`;
  const etat = () => $('fini').textContent = faits.includes(l.id) ? 'Terminée, annuler' : 'Marquer comme terminée'; etat();
  $('fini').onclick = () => { faits = faits.includes(l.id) ? faits.filter(x => x !== l.id) : [...faits, l.id]; sauver(); etat(); majCours(); };
  if ($('essai')) $('essai').onclick = () => { location.hash = 'simulateurs'; Simu.pourLecon(l.id); };
  $('copier').onclick = async e => { const b = e.target; try { await navigator.clipboard.writeText(l.code); b.textContent = 'Copié'; } catch { b.textContent = 'Copie refusée : sélectionne le code'; } setTimeout(() => b.textContent = 'Copier', 2500); };
  const R = [...z.querySelectorAll('.quiz button')];
  R.forEach((b, k) => b.onclick = () => { const ok = k === l.quiz.bon; b.className = ok ? 'ok' : 'no'; $('verdict').textContent = ok ? 'Exact. ' + l.quiz.e : 'Pas encore. Relis « L’idée » et essaie une autre réponse.'; if (ok) R.forEach(x => x.disabled = true); });
}

// ---------- Calculateurs ----------
const val = id => parseFloat($(id).value), ohm = r => r >= 1e6 ? fr(r / 1e6) + ' MΩ' : r >= 1e3 ? fr(r / 1e3) + ' kΩ' : fr(r) + ' Ω';
const COUL = [['Noir', '#111'], ['Marron', '#7a4a21'], ['Rouge', '#d62828'], ['Orange', '#f28c28'], ['Jaune', '#f2d027'], ['Vert', '#2b9348'], ['Bleu', '#1f5fb8'], ['Violet', '#7b3fa0'], ['Gris', '#888'], ['Blanc', '#fff']];
for (const [id, d] of [['b1', 2], ['b2', 2], ['b3', 1]]) $(id).innerHTML = COUL.map((k, i) => id === 'b1' && !i ? '' : `<option value="${i}"${i === d ? ' selected' : ''}>${k[0]}, ${id === 'b3' ? '× ' + ohm(10 ** i).replace(' Ω', '').replace('Ω', '').trim() : i}</option>`).join('');
const sortie = (id, ok, gros, txt) => $(id).innerHTML = ok ? `<b>${gros}</b>${txt}` : 'Vérifie les valeurs saisies.';
function calculer() {
  const vs = val('o-vs'), vl = val('o-vl'), ma = val('o-ma'), r = (vs - vl) / ma * 1000;
  let e12 = 0; for (let d = 1; !e12 && d < 1e7; d *= 10) e12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82].map(x => x * d).find(x => x >= r - 1e-9) || 0;
  if (vs <= vl) $('r-led').textContent = 'L’alimentation doit dépasser la tension de la LED.';
  else sortie('r-led', r > 0 && isFinite(r) && e12, ohm(e12), `Valeur courante juste au-dessus de ${ohm(r)}. Puissance dissipée : ${fr((vs - vl) ** 2 / e12 * 1000, 0)} mW.`);
  const b = ['b1', 'b2', 'b3'].map(i => +$(i).value), t = $('b4').value, R = (b[0] * 10 + b[1]) * 10 ** b[2];
  sortie('r-coul', true, ohm(R), `Entre ${ohm(R * (1 - t / 100))} et ${ohm(R * (1 + t / 100))}.`);
  const an = [...b.map(i => COUL[i][1]), { 5: '#c99a1d', 10: '#b8bec0', 1: '#7a4a21' }[t]];
  $('resi').innerHTML = `<path d="M0 35H300" stroke="#8b9497" stroke-width="5"/><rect x="50" y="8" width="200" height="54" rx="20" fill="#dcb98a"/><path d="M50 40H250v2a20 20 0 0 1-20 20H70a20 20 0 0 1-20-20Z" fill="#c9a272"/>${an.map((k, i) => `<rect x="${[84, 114, 144, 204][i]}" y="8" width="14" height="54" fill="${k}"/>`).join('')}`;
  const v = val('d-v'), r1 = val('d-1'), r2 = val('d-2'), s = v * r2 / (r1 + r2);
  sortie('r-div', isFinite(s) && r1 >= 0 && r2 >= 0, fr(s) + ' V', s <= 3.35 ? 'Sans danger pour une entrée 3,3 V.' : 'Trop élevé pour une entrée 3,3 V (ESP32, Raspberry Pi).');
  const cap = val('a-c'), a = val('a-a'), so = val('a-s'), te = val('a-t'), moy = (a * te + so * (3600 - te)) / 3600, h = cap * .8 / moy;
  sortie('r-aut', h > 0 && isFinite(h) && te >= 0 && te <= 3600, h < 72 ? fr(h, 1) + ' h' : fr(h / 24, 0) + ' jours', `Courant moyen : ${fr(moy, 3)} mA, en comptant 80 % de la capacité.`);
  const ms = Math.PI * val('v-d') / 1000 * val('v-r') / 60;
  sortie('r-vit', ms >= 0, fr(ms) + ' m/s', `Soit ${fr(ms * 3.6, 1)} km/h au maximum, sans glissement ni charge.`);
}
document.querySelectorAll('.tools form').forEach(f => { f.oninput = calculer; f.onsubmit = e => e.preventDefault(); }); calculer();

// ---------- Livres ----------
const boutiques = b => (Array.isArray(b.acheter) ? b.acheter : [['Acheter', b.acheter]]).filter(x => sur(x[1]));
const sur = u => /^https:\/\//.test(u || '');
// Fiches gratuites
const apercuFiche = f => 'fiches/apercus/' + f.fichier.replace(/\.\w+$/, '.jpg');
const lienFiche = (n, texte, titre, c = '') => `<a class="btn ${c}" href="fiches/${esc(n)}" download aria-label="${esc(texte)} : ${esc(titre)}">${esc(texte)}</a>`;
$('liste-fiches').innerHTML = FICHES.map(g => `<section class="serie"><h2>${esc(g.titre)}</h2><p>${esc(g.intro)}</p><div class="grid">${g.liste.map(f => `<article class="fiche"><a class="vue" href="fiches/${esc(f.fichier)}" target="_blank" rel="noopener"><img src="${apercuFiche(f)}" alt="Agrandir la fiche ${esc(f.titre)}" loading="lazy"></a><h3>${esc(f.titre)}</h3><p>${esc(f.detail)}</p><p class="btns">${lienFiche(f.fichier, 'Télécharger', f.titre)}${f.solution ? lienFiche(f.solution, 'Solution', f.titre, 'alt') : ''}</p></article>`).join('')}</div></section>`).join('');
$('accueil-fiches').innerHTML = `<h2>Des fiches gratuites à télécharger</h2><div class="grid">${FICHES[0].liste.slice(0, 3).map(f => `<a class="vue" href="#fiches"><img src="${apercuFiche(f)}" alt="Fiche ${esc(f.titre)}" loading="lazy"></a>`).join('')}</div><p><a class="btn" href="#fiches">Voir toutes les fiches</a></p>`;
// Codes du livre ESP32
$('liste-codes').innerHTML = CODES_ESP32.map(c => `<section class="chap"><h2>${esc(c.titre)}</h2>${c.liste.map(p => `<details class="prog" data-f="${esc(p.fichier)}"><summary><b>${esc(p.titre)}</b>${p.wokwi ? '<i>Wokwi</i>' : ''}<small>${esc(p.fichier)}</small></summary>${p.extrait ? '<p>Extrait à insérer dans un programme : il ne fonctionne pas seul.</p>' : ''}${p.biblio ? `<p>Bibliothèque à installer : ${esc(p.biblio)}.</p>` : ''}<p class="btns"><button type="button" class="btn" data-copie>Copier le code</button><a class="btn alt" href="codes/maitriser-esp32/${esc(p.fichier)}" download>Télécharger</a></p><pre tabindex="0">${esc(p.code)}</pre>${p.wokwi ? `<details class="wk"><summary>Simuler sur Wokwi, câblage prêt</summary><ol><li>Ouvre <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">un nouveau projet ESP32 sur Wokwi</a>.</li><li>Colle le programme ci-dessus dans l’onglet <b>sketch.ino</b>.</li><li>Colle le câblage ci-dessous dans l’onglet <b>diagram.json</b>.</li>${p.biblio ? `<li>Dans l’onglet <b>Library Manager</b>, ajoute ${esc(p.biblio)}.</li>` : ''}<li>Clique sur le bouton vert de lecture.</li></ol><p class="btns"><button type="button" class="btn" data-copie>Copier le câblage</button><a class="btn alt" href="codes/maitriser-esp32/wokwi/${esc(p.fichier.replace('.ino', '.json'))}" download="diagram.json">Télécharger</a></p><pre tabindex="0">${esc(p.wokwi)}</pre></details>` : ''}</details>`).join('')}</section>`).join('');
$('liste-codes').onclick = async e => { const b = e.target.closest('[data-copie]'); if (!b || b.dataset.t) return; const pre = b.closest('details').querySelector('pre'); b.dataset.t = b.textContent; try { await navigator.clipboard.writeText(pre.textContent); b.textContent = 'Copié'; } catch { getSelection().selectAllChildren(pre); b.textContent = 'Texte sélectionné'; } setTimeout(() => { b.textContent = b.dataset.t; delete b.dataset.t; }, 2000); };
$('cherche-code').oninput = e => { const n = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), q = n(e.target.value.trim()); let k = 0; document.querySelectorAll('#liste-codes .chap').forEach(s => { let v = 0; const h = n(s.querySelector('h2').textContent); s.querySelectorAll('.prog').forEach(d => { d.hidden = !(h + ' ' + n(d.querySelector('summary').textContent + ' ' + d.querySelector('pre').textContent)).includes(q); v += !d.hidden; }); s.hidden = !v; k += v; }); $('codes-vide').hidden = k > 0; };
$('rayon').innerHTML = LIVRES.length ? LIVRES.map(b => `<article class="livre"><div class="couv" style="background:var(--${PARCOURS.some(p => p.id === b.parcours) ? b.parcours : 'arduino'})">${b.couverture ? `<img src="${esc(b.couverture)}" alt="Couverture de ${esc(b.titre)}">` : `<b>${esc(b.titre)}</b>${DESSINS[b.dessin || b.parcours] || DESSINS.robotique}`}</div><div><h2>${esc(b.titre)}</h2><p>${esc(b.description)}</p>${b.details ? `<p>${esc(b.details)}</p>` : ''}${b.prix ? `<p class="prix">${esc(b.prix)}</p>` : ''}<p class="btns">${boutiques(b).map(([n, u]) => `<a class="btn" href="${esc(u)}" rel="noopener">${esc(n)}</a>`).join('') || '<b>Lien d’achat à venir</b>'}${b.codes ? `<a class="btn alt" href="${esc(b.codes)}">Les codes du livre</a>` : ''}${sur(b.extrait) ? `<a class="btn alt" href="${esc(b.extrait)}" rel="noopener">Lire un extrait</a>` : ''}</p>${boutiques(b).length ? '<p><small>Le paiement se fait sur le site du vendeur.</small></p>' : ''}</div></article>`).join('')
  : `<div class="livre"><div class="couv" style="background:var(--robotique)"><b>Bientôt</b>${DESSINS.robotique}</div><div><h2>Les premiers livres arrivent bientôt</h2><p>En attendant, les ${LECONS.length} leçons du site sont gratuites.</p><p class="btns"><a class="btn" href="#cours">Voir les cours</a></p></div></div>`;

if (LIVRES.length) $('accueil-livres').innerHTML = `<h2>Les livres pour aller plus loin</h2><div class="grid">${LIVRES.map(b => `<div class="note mini">${b.couverture ? `<img src="${esc(b.couverture)}" alt="" loading="lazy">` : ''}<div><h3>${esc(b.titre)}</h3><p>${esc(b.details)}</p></div></div>`).join('')}</div><p><a class="btn" href="#livres">Voir les livres</a></p>`;
$('accueil-livres').hidden = !LIVRES.length;
Simu.init(DESSINS); Robots.init();

// ---------- Navigation ----------
function aller(debut) {
  const h = location.hash.slice(1), l = LECONS.find(x => x.id === h);
  if (h === 'main') return;
  const sim = h.startsWith('sim-') && Object.hasOwn(Simu.cartes, h.slice(4)); if (sim) Simu.choisir(h.slice(4));
  const rob = h.startsWith('robot-') && Robots.existe(h.slice(6)); if (rob) Robots.choisir(h.slice(6));
  const v = l ? 'lecon' : sim ? 'simulateurs' : rob ? 'robots' : document.querySelector(`main>[data-v="${CSS.escape(h)}"]`) && h !== 'lecon' ? h : 'accueil';
  if (v !== 'simulateurs') Simu.arreter();
  if (v !== 'robots') Robots.quitter();
  if (l) montrerLecon(l);
  const avant = document.querySelector('main>[data-v=robots]').hidden;
  document.querySelectorAll('main>[data-v]').forEach(s => s.hidden = s.dataset.v !== v);
  if (v === 'simulateurs') Simu.ouvrir();
  document.querySelectorAll('.top nav a').forEach(a => a.hash === '#' + (l ? 'cours' : v === 'codes-esp32' ? 'livres' : v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (debut !== true) { if (rob && !avant) $('robots-choix').scrollIntoView(); else scrollTo(0, 0); $('main').focus({ preventScroll: true }); }
}
addEventListener('hashchange', aller); majCours(); aller(true);
}
