// Cartes virtuelles. Le code de l'élève est exécuté par js/moteur.js.
const Simu = (() => {
const $ = id => document.getElementById(id), { Fl, Erreur, nb, vrai, texte } = Moteur;
const echap = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const lecon = id => LECONS.find(l => l.id === id).code;

// ---------- Exemples ----------
const EXPLORER = `const int ENA = 5, IN1 = 7,  IN2 = 8;    // gauche
const int ENB = 6, IN3 = 12, IN4 = 11;   // droite
const int TRIG = 3, ECHO = 4;

void moteurs(int gauche, int droite) {   // de -255 à 255
  digitalWrite(IN1, gauche > 0);
  digitalWrite(IN2, gauche < 0);
  analogWrite(ENA, abs(gauche));
  digitalWrite(IN3, droite > 0);
  digitalWrite(IN4, droite < 0);
  analogWrite(ENB, abs(droite));
}

float distanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long duree = pulseIn(ECHO, HIGH, 25000);
  if (duree == 0) return 400;
  return duree * 0.0343 / 2;
}

void setup() {
  Serial.begin(9600);
  int broches[] = {ENA, IN1, IN2, ENB, IN3, IN4, TRIG};
  for (int b : broches) pinMode(b, OUTPUT);
  pinMode(ECHO, INPUT);
}

void loop() {
  float d = distanceCm();
  if (d < 25) {                     // obstacle
    Serial.print("Obstacle à ");
    Serial.print(d);
    Serial.println(" cm");
    moteurs(-150, -150); delay(400);
    moteurs(150, -150);  delay(350);
  } else {
    moteurs(170, 170);
  }
  delay(50);
}`;
const CARTES_SIM = {
  uno: { nom: 'Arduino UNO', dessin: 'arduino', langue: 'cpp', bits: 16, comps: [['led', 'LED rouge', 9, '#ff4a30'], ['led', 'LED verte', 10, '#35c46a'], ['bouton', 'Bouton, relié à GND', 2], ['pot', 'Potentiomètre', 'A0'], ['servo', 'Servomoteur', 6]],
    ex: [['Clignoter', () => lecon('arduino-1'), 'La LED rouge clignote. Change 500 en 100 dans le code, puis exécute.'], ['Bouton', () => lecon('arduino-2'), 'Appuie sur le bouton : la LED rouge s’allume.'], ['Potentiomètre et variateur', () => `void setup() {
  Serial.begin(9600);
  pinMode(9, OUTPUT);
}

void loop() {
  int mesure = analogRead(A0);              // 0 à 1023
  int force = map(mesure, 0, 1023, 0, 255);
  analogWrite(9, force);
  Serial.println(mesure);
  delay(200);
}`, 'Déplace le potentiomètre : la LED rouge change de force.'], ['Servo', () => `#include <Servo.h>

Servo bras;

void setup() {
  bras.attach(6);
}

void loop() {
  int angle = map(analogRead(A0), 0, 1023, 0, 180);
  bras.write(angle);
  delay(15);
}`, 'Déplace le potentiomètre : le bras du servo suit.'], ['Deux tâches avec millis()', () => lecon('arduino-6'), 'La LED clignote. Garde le bouton appuyé : elle accélère.']] },
  esp32: { nom: 'ESP32', dessin: 'esp32', langue: 'cpp', bits: 32, comps: [['led', 'LED intégrée', 2, '#4aa3ff'], ['led', 'LED rouge', 23, '#ff4a30'], ['bouton', 'Bouton, relié à GND', 4], ['pot', 'Potentiomètre', 34], ['tel', 'Téléphone sur le même Wi-Fi', 'Wi-Fi']],
    ex: [['LED depuis un téléphone', () => lecon('esp32-3'), 'Attends deux secondes que la carte rejoigne le Wi-Fi, puis touche « Ouvrir /on » sur le téléphone : la LED rouge s’allume.'], ['Test de la carte', () => lecon('esp32-1'), 'La LED intégrée clignote et la carte se présente dans le moniteur série.'], ['Connexion Wi-Fi', () => lecon('esp32-2'), 'Regarde le moniteur série : la carte affiche son adresse après la connexion.'], ['Mesure sur 12 bits', () => `void setup() {
  Serial.begin(115200);
  pinMode(23, OUTPUT);
}

void loop() {
  int mesure = analogRead(34);         // 0 à 4095 sur l'ESP32
  float volts = mesure * 3.3 / 4095;
  analogWrite(23, mesure / 16);        // 0 à 255
  Serial.print(volts);
  Serial.println(" V");
  delay(250);
}`, 'Déplace le potentiomètre : la LED et la tension affichée changent.']] },
  pi: { nom: 'Raspberry Pi', dessin: 'raspberry', langue: 'python', comps: [['led', 'LED rouge', 17, '#ff4a30'], ['led', 'LED verte', 18, '#35c46a'], ['bouton', 'Bouton, relié à GND', 27], ['servo', 'Servomoteur', 12], ['temp', 'Température du processeur', 'interne']],
    ex: [['LED et bouton', () => lecon('raspberry-2'), 'Appuie sur le bouton : la LED rouge s’allume.'], ['Variateur doux', () => `from gpiozero import PWMLED
from time import sleep

led = PWMLED(18)

while True:
    for i in range(0, 101, 4):
        led.value = i / 100
        sleep(0.04)
    for i in range(100, -1, -4):
        led.value = i / 100
        sleep(0.04)`, 'La LED verte s’allume et s’éteint en douceur.'], ['Balayage du servo', () => `from gpiozero import AngularServo
from time import sleep

servo = AngularServo(12, min_angle=0, max_angle=180,
                     min_pulse_width=0.0005, max_pulse_width=0.0025)

while True:
    for angle in (0, 45, 90, 135, 180):
        servo.angle = angle
        print(f"Angle : {angle} degrés")
        sleep(0.7)`, 'Le servo passe par cinq positions.'], ['Alerte de surchauffe', () => `from gpiozero import CPUTemperature, LED
from time import sleep

cpu = CPUTemperature()
alerte = LED(17)

while True:
    t = cpu.temperature
    if t > 70:
        alerte.on()
        print(f"Trop chaud : {t:.1f} °C")
    else:
        alerte.off()
        print(f"Tout va bien : {t:.1f} °C")
    sleep(1)`, 'Monte la température au-dessus de 70 °C : la LED rouge s’allume.']] },
  pico: { nom: 'Raspberry Pi Pico W', dessin: 'esp32', langue: 'python', comps: [['led', 'LED intégrée', 'LED', '#35c46a'], ['led', 'LED rouge', 15, '#ff4a30'], ['bouton', 'Bouton, relié à GND', 16], ['pot', 'Potentiomètre', 26], ['servo', 'Servomoteur', 17]],
    ex: [['Clignoter', () => `from machine import Pin
import time

led = Pin("LED", Pin.OUT)

while True:
    led.toggle()
    time.sleep(0.5)`, 'La LED intégrée clignote. Change 0.5 en 0.1 dans le code, puis exécute.'], ['Bouton', () => `from machine import Pin
import time

led = Pin(15, Pin.OUT)
bouton = Pin(16, Pin.IN, Pin.PULL_UP)

while True:
    if bouton.value() == 0:      # 0 = appuyé
        led.on()
    else:
        led.off()
    time.sleep_ms(20)`, 'Appuie sur le bouton : la LED rouge s’allume.'], ['Variateur', () => `from machine import Pin, PWM, ADC
import time

led = PWM(Pin(15))
led.freq(1000)
potentiometre = ADC(Pin(26))

while True:
    mesure = potentiometre.read_u16()     # 0 à 65535
    led.duty_u16(mesure)
    print(round(mesure * 3.3 / 65535, 2), "V")
    time.sleep(0.2)`, 'Déplace le potentiomètre : la LED rouge change de force.'], ['Servo', () => `from machine import Pin, PWM, ADC
import time

servo = PWM(Pin(17))
servo.freq(50)                    # une impulsion toutes les 20 ms
potentiometre = ADC(26)

def placer(angle):
    duree = 0.5 + angle / 180 * 2           # de 0,5 à 2,5 ms
    servo.duty_u16(int(duree / 20 * 65535))

while True:
    placer(potentiometre.read_u16() / 65535 * 180)
    time.sleep_ms(30)`, 'Déplace le potentiomètre : le bras du servo suit.']] },
  robot: { nom: 'Robot', dessin: 'robotique', langue: 'cpp', bits: 16, comps: [],
    ex: [['Éviter les obstacles', () => EXPLORER, 'Le robot explore seul et recule devant les obstacles.'], ['Avancer et tourner', () => lecon('robotique-1'), 'Ce robot suit des ordres fixes, sans capteur : il finit par heurter quelque chose.']] }
};
const POUR_LECON = { 'arduino-1': 'uno', 'arduino-2': 'uno', 'arduino-3': 'uno', 'arduino-4': 'uno', 'arduino-6': 'uno', 'esp32-1': 'esp32', 'esp32-2': 'esp32', 'esp32-3': 'esp32', 'raspberry-2': 'pi', 'robotique-1': 'robot', 'robotique-3': 'robot' };

// ---------- État ----------
let DES, carte = 'uno', course = null, B = {}, moniteur = '', sale = false, image = 0, minuteurs = [];
const entrees = { bouton: false, pot: .5, temp: 48 };
let web = null, robot, dernier = 0;
const compDe = p => CARTES_SIM[carte].comps.find(c => String(c[2]) === String(p));
const dire = t => { moniteur = (moniteur + t).slice(-6000); sale = true; };
const note = t => { if (!B.notes) B.notes = new Set(); if (B.notes.has(t)) return; B.notes.add(t); dire((moniteur && !moniteur.endsWith('\n') ? '\n' : '') + 'Simulateur : ' + t + '\n'); };
const MOTEUR = { 5: 1, 6: 1, 7: 1, 8: 1, 11: 1, 12: 1, 3: 1, 4: 1 };
function broche(p) { if (p instanceof Fl) p = p.n; if (p >= 14 && p <= 19 && (carte === 'uno' || carte === 'robot')) p = 'A' + (p - 14); const max = { uno: 19, robot: 19, esp32: 39, pi: 27, pico: 28 }[carte];
  if (typeof p === 'number' && (p < 0 || p > max)) throw new Erreur(`la broche ${p} n’existe pas sur cette carte`);
  if (!B[p]) { B[p] = { n: p, mode: '', v: 0 }; if (!(carte === 'robot' ? MOTEUR[p] : compDe(p))) note(`rien n’est branché sur la broche ${p}.`); } return B[p]; }
const lireN = b => { const c = compDe(b.n); if (b.mode === 'OUTPUT') return b.v > 0 ? 1 : 0; if (c && c[0] === 'bouton') { if (b.pull) return entrees.bouton ? 0 : 1; note(`sans résistance de tirage (pull-up), l’entrée ${b.n} lit n’importe quoi quand le bouton est relâché.`); return entrees.bouton ? 0 : Math.random() > .5 ? 1 : 0; } if (c && c[0] === 'pot') return entrees.pot > .5 ? 1 : 0; return 0; };
const alea = (a, b) => a + Math.floor(Math.random() * Math.max(1, b - a));

// ---------- Fonctions disponibles : C++ ----------
// Constantes et fonctions identiques sur toutes les cartes C++ (utilisées aussi par js/robots.js)
function communsC(dire, ms) {
  const nombreTxt = (v, base) => base instanceof Fl || typeof base === 'number' ? (v instanceof Fl ? v.n.toFixed(nb(base)) : Math.trunc(nb(v)).toString(Math.min(36, Math.max(2, nb(base)))).toUpperCase()) : texte(v);
  const M1 = f => ([x]) => new Fl(f(nb(x)));
  return { HIGH: 1, LOW: 0, INPUT: 'INPUT', OUTPUT: 'OUTPUT', INPUT_PULLUP: 'PULLUP', A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, PI: new Fl(Math.PI), HEX: 16, DEC: 10, BIN: 2, OCT: 8,
    delay: ([t]) => ({ attendre: Math.max(0, nb(t)) }), delayMicroseconds: ([t]) => nb(t) > 2000 ? { attendre: nb(t) / 1000 } : null,
    millis: () => Math.floor(ms()), micros: () => Math.floor(ms() * 1000),
    map: ([x, a, b, c, d]) => { const [v, e, f, h, i] = [x, a, b, c, d].map(k => Math.trunc(nb(k))); if (e === f) throw new Erreur('map() : les deux premières limites sont égales'); return Math.trunc((v - e) * (i - h) / (f - e)) + h; },
    constrain: ([x, a, b]) => nb(x) < nb(a) ? a : nb(x) > nb(b) ? b : x, min: ([a, b]) => nb(a) < nb(b) ? a : b, max: ([a, b]) => nb(a) > nb(b) ? a : b,
    abs: ([x]) => x instanceof Fl ? new Fl(Math.abs(x.n)) : Math.abs(nb(x)), random: ([a, b]) => b === undefined ? alea(0, nb(a)) : alea(nb(a), nb(b)), randomSeed: () => null,
    sqrt: M1(Math.sqrt), sin: M1(Math.sin), cos: M1(Math.cos), tan: M1(Math.tan), floor: M1(Math.floor), ceil: M1(Math.ceil), round: ([x]) => Math.round(nb(x)), pow: ([a, b]) => new Fl(nb(a) ** nb(b)), atan2: ([a, b]) => new Fl(Math.atan2(nb(a), nb(b))), isnan: ([x]) => Number.isNaN(nb(x)),
    Serial: { m: { begin: () => null, flush: () => null, available: () => 0, print: ([v, b]) => dire(nombreTxt(v, b)), println: ([v, b]) => dire(v === undefined ? '\n' : nombreTxt(v, b) + '\n') } }
  };
}
function envC() {
  const debut = performance.now(), ms = () => performance.now() - debut, bits = CARTES_SIM[carte].bits, esp = carte === 'esp32';
  const sortie = (p, v) => { const b = broche(p); if (b.mode !== 'OUTPUT') { note(`la broche ${b.n} n’est pas réglée en sortie : ajoute pinMode(${b.n}, OUTPUT) dans setup().`); if (b.mode) return; b.mode = 'OUTPUT'; b.v = Math.min(v, .08); return; } b.v = v; };
  const servos = () => Object.values(B).some(b => b && b.servo);
  const g = {
    ...communsC(dire, ms), LED_BUILTIN: esp ? 2 : 13, ...(esp ? { A0: 36, A3: 39, A4: 32, A5: 33 } : {}),
    pinMode: ([p, m]) => { const b = broche(p); b.mode = m === 'PULLUP' ? 'INPUT' : m; b.pull = m === 'PULLUP'; },
    digitalWrite: ([p, v]) => { const b = broche(p); if (carte === 'robot' && nb(b.n) === 3) b.trig = true; sortie(p, vrai(v) ? 1 : 0); },
    digitalRead: ([p]) => lireN(broche(p)),
    analogRead: ([p]) => { const b = broche(p === 0 && !esp ? 'A0' : p), c = compDe(b.n), M = esp ? 4095 : 1023; if (typeof b.n === 'number' && !esp) { note(`la broche ${b.n} n’est pas une entrée analogique : utilise A0 à A5.`); return 0; } return c && c[0] === 'pot' ? Math.round(entrees.pot * M) : alea(M * .2, M * .5); },
    analogWrite: ([p, v]) => { const b = broche(p), x = Math.max(0, Math.min(255, nb(v))); if (!b.mode) b.mode = 'OUTPUT'; let ok = esp || [3, 5, 6, 9, 10, 11].includes(b.n); if (!ok) note(`la broche ${b.n} n’a pas de PWM : elle ne sait que s’allumer ou s’éteindre.`); if (!esp && servos() && (b.n === 9 || b.n === 10)) { ok = false; note('sur l’UNO, la bibliothèque Servo désactive le PWM des broches 9 et 10.'); } sortie(p, ok ? x / 255 : x > 127 ? 1 : 0); },
  };
  const classes = {};
  if (!esp) classes.Servo = () => { let b, a = 90; return { m: { attach: ([p]) => { b = broche(p); b.mode = 'OUTPUT'; b.servo = true; b.angle ??= 90; }, write: ([x]) => { a = Math.max(0, Math.min(180, Math.round(nb(x)))); if (b) b.angle = a; else note('le servo n’est pas attaché : ajoute attach(6) dans setup().'); }, read: () => a, detach: () => { if (b) b.servo = false; } } }; };
  if (carte === 'robot') g.pulseIn = () => { const t = broche(3).trig, d = t ? distance() : 400; return { next: (() => { let k = 0; return () => k++ ? { done: true, value: d > 300 ? 0 : Math.round(d * 2 / .0343) } : { done: false, value: Math.min(25, d * .0583) }; })(), [Symbol.iterator]() { return this; } }; };
  if (esp) {
    let pret = 0; const lie = () => pret && performance.now() > pret;
    Object.assign(g, { WL_CONNECTED: 3, WIFI_STA: 1, WIFI_AP: 2, WiFi: { m: { mode: () => null, begin: () => { pret = performance.now() + 1500; }, status: () => lie() ? 3 : 6, localIP: () => lie() ? '192.168.1.42' : '0.0.0.0', RSSI: () => -alea(52, 60), disconnect: () => { pret = 0; } } }, ESP: { m: { getCpuFreqMHz: () => 240, restart: () => { throw new Erreur('ESP.restart() : relance le programme avec Exécuter'); } } } });
    classes.WebServer = () => { const r = new Map(), s = { r, file: [], actif: false, lie, rendu: 'Page pas encore ouverte.' }; web = s; let arg = {};
      return { m: { on: ([u, f]) => { r.set(texte(u), f); majTel(); }, begin: () => { s.actif = true; majTel(); }, send: ([code, type, corps]) => { s.rendu = texte(corps ?? ''); s.code = nb(code); s.rep = true; majTel(); }, arg: ([n]) => arg[texte(n)] ?? '',
        handleClient: () => { if (!s.file.length) return null; const u = s.file.shift(), f = r.get(u); s.rep = false; s.url = u; if (!f) { s.rendu = 'Erreur 404 : aucune route pour ' + u; majTel(); return null; } return { appeler: f }; } } }; };
  }
  return { globales: g, classes, modules: {}, bits };
}

// ---------- Fonctions disponibles : Python ----------
function envPy() {
  const t0 = performance.now(), P = v => texte(v, true), lst = v => { if (!Array.isArray(v) && typeof v !== 'string') throw new Erreur('une liste est attendue'); return [...v]; };
  const F = v => new Fl(v);
  const g = {
    print: (a, kw) => dire(a.map(P).join(kw.sep !== undefined ? P(kw.sep) : ' ') + (kw.end !== undefined ? P(kw.end) : '\n')),
    range: a => { const [d, f, p] = a.length === 1 ? [0, nb(a[0]), 1] : [nb(a[0]), nb(a[1]), a[2] === undefined ? 1 : nb(a[2])]; if (a.some(x => x instanceof Fl)) throw new Erreur('range() n’accepte que des entiers'); if (!p) throw new Erreur('le pas de range() ne peut pas être 0'); const n = Math.max(0, Math.ceil((f - d) / p)); if (n > 20000) throw new Erreur('range() trop long pour le simulateur : 20 000 au maximum'); return Array.from({ length: n }, (_, i) => d + i * p); },
    len: ([x]) => lst(x).length, str: ([x]) => P(x ?? ''), int: ([x]) => { const n = Math.trunc(typeof x === 'string' ? Number(x) : nb(x)); if (Number.isNaN(n)) throw new Erreur(`« ${x} » n’est pas un entier`); return n; }, float: ([x]) => F(typeof x === 'string' ? Number(x) : nb(x)), bool: ([x]) => vrai(x), list: ([x]) => x === undefined ? [] : lst(x),
    abs: ([x]) => x instanceof Fl ? F(Math.abs(x.n)) : Math.abs(nb(x)), round: ([x, n]) => n === undefined ? Math.round(nb(x)) : F(Math.round(nb(x) * 10 ** nb(n)) / 10 ** nb(n)), min: a => { const L = a.length > 1 ? a : lst(a[0]); return L.reduce((x, y) => nb(y) < nb(x) ? y : x); }, max: a => { const L = a.length > 1 ? a : lst(a[0]); return L.reduce((x, y) => nb(y) > nb(x) ? y : x); }, sum: ([x]) => { const L = lst(x), s = L.reduce((a, b) => a + nb(b), 0); return L.some(v => v instanceof Fl) ? F(s) : s; }, enumerate: ([x]) => lst(x).map((v, i) => [i, v])
  };
  const dors = ([s]) => { if (nb(s) < 0) throw new Erreur('la durée ne peut pas être négative'); return { attendre: nb(s) * 1000 }; };
  const time = { sleep: dors, time: () => F(Date.now() / 1000), sleep_ms: ([m]) => ({ attendre: nb(m) }), ticks_ms: () => Math.floor(performance.now() - t0), ticks_diff: ([a, b]) => nb(a) - nb(b), strftime: () => new Date().toLocaleTimeString('fr-FR') };
  const random = { randint: ([a, b]) => alea(nb(a), nb(b) + 1), random: () => F(Math.random()), choice: ([x]) => { const L = lst(x); return L[alea(0, L.length)]; }, uniform: ([a, b]) => F(nb(a) + Math.random() * (nb(b) - nb(a))) };
  const math = { pi: F(Math.PI), sin: ([x]) => F(Math.sin(nb(x))), cos: ([x]) => F(Math.cos(nb(x))), sqrt: ([x]) => F(Math.sqrt(nb(x))), floor: ([x]) => Math.floor(nb(x)), ceil: ([x]) => Math.ceil(nb(x)) };
  if (carte === 'pico') {
    delete time.strftime;
    const Pin = Object.assign(([p, mode, pull]) => { if (p === undefined) throw new Erreur('indique le numéro de la broche, par exemple Pin(15, Pin.OUT)'); const b = broche(p); if (mode) b.mode = mode; if (pull) b.pull = true; const ecr = v => { if (b.mode !== 'OUTPUT') return note(`la broche ${b.n} n’est pas en sortie : ajoute Pin.OUT.`); b.v = v; };
      return { b, m: { value: ([v]) => { if (v === undefined) return lireN(b); ecr(vrai(v) ? 1 : 0); return null; }, on: () => ecr(1), off: () => ecr(0), high: () => ecr(1), low: () => ecr(0), toggle: () => ecr(b.v ? 0 : 1) } }; }, { m: { OUT: 'OUTPUT', IN: 'INPUT', PULL_UP: 'UP' } });
    const de = x => x && x.b ? x.b : broche(x);
    const PWM = ([x]) => { const b = de(x); if (b.n === 'LED') throw new Erreur('sur le Pico W, la LED intégrée n’a pas de PWM'); b.mode = 'OUTPUT'; let hz = 0, d = 0; const maj = () => { b.v = hz ? d / 65535 : 0; const im = d / 65535 * (hz ? 1000 / hz : 0); if (compDe(b.n)?.[0] === 'servo') { if (hz !== 50 && hz) note('un servo attend 50 Hz : ajoute .freq(50).'); else if (im >= .4 && im <= 2.6) b.angle = Math.max(0, Math.min(180, (im - .5) / 2 * 180)); } };
      return { m: { freq: ([f]) => { if (f === undefined) return hz; hz = nb(f); maj(); return null; }, duty_u16: ([v]) => { if (v === undefined) return d; if (v instanceof Fl) throw new Erreur('duty_u16() attend un entier : utilise int()'); d = Math.max(0, Math.min(65535, nb(v))); maj(); return null; }, deinit: () => { d = 0; maj(); } } }; };
    const ADC = ([x]) => { const b = de(x); if (![26, 27, 28].includes(b.n)) throw new Erreur('seules les broches 26, 27 et 28 mesurent une tension'); return { m: { read_u16: () => compDe(b.n) ? Math.round(entrees.pot * 65535) : alea(500, 9000) } }; };
    return { globales: g, modules: { time, utime: time, random, math, machine: { Pin, PWM, ADC } } };
  }
  const led = pwm => (a, kw) => { const p = a[0] ?? kw.pin; if (p === undefined) throw new Erreur('indique le numéro GPIO, par exemple LED(17)'); const b = broche(p); b.mode = 'OUTPUT'; let bl; const arr = () => clearInterval(bl), met = v => { arr(); b.v = v; };
    return { g: { is_lit: () => b.v > 0, value: () => pwm ? F(b.v) : b.v ? 1 : 0 }, s: { value: v => { const x = nb(v); if (x < 0 || x > 1) throw new Erreur('value va de 0 à 1'); met(pwm ? x : x ? 1 : 0); } },
      m: { on: () => met(1), off: () => met(0), toggle: () => met(b.v ? 0 : 1), blink: (a, kw) => { arr(); const on = nb(a[0] ?? kw.on_time ?? 1) * 1000, off = nb(a[1] ?? kw.off_time ?? 1) * 1000, d = performance.now(); b.v = 1; bl = setInterval(() => { b.v = (performance.now() - d) % (on + off) < on ? 1 : 0; }, 20); minuteurs.push(bl); } } }; };
  const Button = (a, kw) => { const b = broche(a[0] ?? kw.pin); b.mode = 'INPUT'; b.pull = kw.pull_up === undefined ? true : vrai(kw.pull_up); if (!b.pull) note('le bouton est relié à GND : garde pull_up=True.'); B.ev = B.ev || {}; const e = B.ev, w = v => ({ next: () => entrees.bouton === v ? { done: true, value: null } : { done: false, value: 15 }, [Symbol.iterator]() { return this; } });
    return { g: { is_pressed: () => b.pull && entrees.bouton, when_pressed: () => e.p ?? null, when_released: () => e.r ?? null }, s: { when_pressed: f => { e.p = f; }, when_released: f => { e.r = f; } }, m: { wait_for_press: () => w(true), wait_for_release: () => w(false) } }; };
  const AngularServo = (a, kw) => { const b = broche(a[0] ?? kw.pin), lo = nb(kw.min_angle ?? -90), hi = nb(kw.max_angle ?? 90), p0 = nb(kw.min_pulse_width ?? F(.001)), p1 = nb(kw.max_pulse_width ?? F(.002)); let x = null; b.mode = 'OUTPUT';
    const va = v => { if (v < Math.min(lo, hi) || v > Math.max(lo, hi)) throw new Erreur(`l’angle doit être entre ${lo} et ${hi}`); x = v; const im = (p0 + (v - lo) / (hi - lo) * (p1 - p0)) * 1000; b.angle = Math.max(0, Math.min(180, (im - .5) / 2 * 180)); };
    return { g: { angle: () => x === null ? null : F(x) }, s: { angle: v => va(nb(v)) }, m: { min: () => va(lo), max: () => va(hi), mid: () => va((lo + hi) / 2) } }; };
  const Servo = (a, kw) => { const s = AngularServo(a, { ...kw, min_angle: -1, max_angle: 1 }); return { g: { value: s.g.angle }, s: { value: s.s.angle }, m: s.m }; };
  const CPUTemperature = () => ({ g: { temperature: () => F(entrees.temp) } });
  const pause = () => ({ next: () => ({ done: false, value: 20 }), [Symbol.iterator]() { return this; } });
  return { globales: g, modules: { time, random, math, signal: { pause }, gpiozero: { LED: led(false), PWMLED: led(true), Button, AngularServo, Servo, CPUTemperature } } };
}

// ---------- Robot vu de dessus (en cm) ----------
const OBST = [[62, 28, 26, 26], [128, 74, 34, 22], [44, 100, 20, 30], [160, 18, 22, 22]], RX = 210, RY = 150, RR = 9;
const replacer = () => { robot = { x: 25, y: 75, a: 0, vg: 0, vd: 0, chocs: 0, contact: false, trace: ['25 75'] }; dessinerRobot(); };
const libre = (x, y, r) => x > r && y > r && x < RX - r && y < RY - r && !OBST.some(([a, b, l, h]) => Math.hypot(x - Math.max(a, Math.min(x, a + l)), y - Math.max(b, Math.min(y, b + h))) < r);
function distance() { let m = 400; for (const e of [-.2, 0, .2]) for (let d = RR; d < 260; d += 1) if (!libre(robot.x + Math.cos(robot.a + e) * d, robot.y + Math.sin(robot.a + e) * d, .1)) { m = Math.min(m, d - RR); break; } return Math.max(2, m + Math.random() * .6 - .3); }
function bougerRobot(dt) {
  const v = n => B[n] ? B[n].v : 0, roue = (en, a, b) => { const p = v(en) * (v(a) - v(b)); return Math.abs(p) < .22 ? 0 : p * 42; };
  const g = roue(5, 7, 8), d = roue(6, 12, 11), r = robot, k = Math.min(1, dt * 9); r.vg += (g - r.vg) * k; r.vd += (d - r.vd) * k;
  const u = (r.vg + r.vd) / 2, x = r.x + Math.cos(r.a) * u * dt, y = r.y + Math.sin(r.a) * u * dt; r.a += (r.vg - r.vd) / 13 * dt;
  if (libre(x, y, RR)) { r.x = x; r.y = y; if (Math.abs(u) > 1) r.contact = false; } else if (!r.contact) { r.contact = true; r.chocs++; }
  const [px, py] = r.trace.at(-1).split(' ').map(Number); if (Math.hypot(px - r.x, py - r.y) > 2) { r.trace.push(`${r.x.toFixed(1)} ${r.y.toFixed(1)}`); if (r.trace.length > 600) r.trace.shift(); }
}
function dessinerRobot() { const e = $('rob'); if (!e) return; e.setAttribute('transform', `translate(${robot.x} ${robot.y}) rotate(${robot.a * 180 / Math.PI})`); $('trace').setAttribute('points', robot.trace.join(' ')); $('chocs').textContent = robot.chocs ? `Chocs : ${robot.chocs}` : 'Aucun choc'; }

// ---------- Affichage ----------
const pied = p => typeof p === 'number' ? (carte === 'uno' ? `Broche ${p}` : `GPIO ${p}`) : p === 'LED' ? 'Pin("LED")' : p === 'interne' || p === 'Wi-Fi' ? '' : `Broche ${p}`;
const TUILE = {
  led: (c, i) => `<svg viewBox="0 0 80 70" aria-hidden="true"><circle id="h${i}" cx="40" cy="34" r="32" fill="${c[3]}" opacity="0"/><path d="M34 52v16M46 52v12" stroke="#8b9497" stroke-width="3"/><path d="M24 50V30a16 16 0 0 1 32 0v20Z" fill="${c[3]}" opacity=".35"/><path id="l${i}" d="M24 50V30a16 16 0 0 1 32 0v20Z" fill="${c[3]}" opacity="0"/><rect x="20" y="48" width="40" height="7" rx="2" fill="${c[3]}"/></svg><p id="t${i}">Éteinte</p>`,
  bouton: () => `<button type="button" class="poussoir" id="bp" aria-pressed="false"><span></span>Appuyer</button><button type="button" class="lien" id="bv">Garder appuyé</button>`,
  pot: () => `<label for="pot-sim" id="pott"></label><input type="range" id="pot-sim" min="0" max="100" value="${entrees.pot * 100}">`,
  temp: () => `<label for="temp-sim" id="tempt"></label><input type="range" id="temp-sim" min="30" max="90" value="${entrees.temp}">`,
  servo: (c, i) => `<svg viewBox="0 0 120 70" aria-hidden="true"><rect x="12" y="26" width="96" height="32" rx="2" fill="#1f5fb8"/><rect x="22" y="14" width="76" height="54" rx="4" fill="#2f7de0"/><circle cx="60" cy="40" r="17" fill="#5b9cf0"/><g id="s${i}" transform="rotate(90 60 40)"><rect x="18" y="34" width="50" height="12" rx="6" fill="#fff"/></g><circle cx="60" cy="40" r="4" fill="#8b9497"/></svg><p id="t${i}">90°</p>`,
  tel: () => `<div class="tel"><div id="telurl">Wi-Fi : en attente</div><div id="telpage"></div><div id="telbtn"></div></div>`
};
function majTel() {
  if (!$('telpage')) return; const ok = web && web.actif && web.lie() && course;
  $('telurl').textContent = ok ? '192.168.1.42' + (web.url || '/') : 'Aucun serveur joignable';
  const doc = new DOMParser().parseFromString(ok ? web.rendu.replace(/<\/(h\d|p|div|li)>|<br>/g, '$&\n') : 'Lance un programme qui ouvre un serveur web : il apparaîtra ici.', 'text/html'); doc.querySelectorAll('script,style').forEach(x => x.remove());
  $('telpage').textContent = doc.body.textContent.trim(); const z = $('telbtn'); z.textContent = '';
  if (ok) for (const u of web.r.keys()) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Ouvrir ' + u; b.onclick = () => { if (web.file.length < 5) web.file.push(u); }; z.append(b); }
}
function presser(v) { if (entrees.bouton === v) return; entrees.bouton = v; const b = $('bp'); b.setAttribute('aria-pressed', v); $('bv').textContent = v ? 'Relâcher' : 'Garder appuyé'; if (B.ev && course) course.evenement(v ? B.ev.p : B.ev.r); }
function banc() {
  const C = CARTES_SIM[carte]; entrees.bouton = false;
  if (carte === 'robot') {
    $('banc').innerHTML = `<svg class="arene" viewBox="-3 -3 216 156" role="img" aria-label="Pièce vue de dessus avec le robot et quatre obstacles"><rect x="-3" y="-3" width="216" height="156" rx="3" fill="#10292c"/><rect width="210" height="150" fill="#f3f7f6"/><path d="${Array.from({ length: 6 }, (_, i) => `M${(i + 1) * 30} 0V150`).join('')}${Array.from({ length: 4 }, (_, i) => `M0 ${(i + 1) * 30}H210`).join('')}" stroke="#d5e0df" stroke-width=".7"/>${OBST.map(([x, y, l, h]) => `<rect x="${x + 2}" y="${y + 3}" width="${l}" height="${h}" rx="2" opacity=".2"/><rect x="${x}" y="${y}" width="${l}" height="${h}" rx="2" fill="#b83d0b"/><rect x="${x + 2}" y="${y + 2}" width="${l - 4}" height="${h - 8}" rx="1.5" fill="#e06a35"/>`).join('')}<polyline id="trace" fill="none" stroke="#00868d" stroke-width="1.2" stroke-dasharray="3 2"/><g id="rob"><path d="M9 0L34 -8V8Z" fill="#00868d" opacity=".22"/><rect x="-6" y="-10.5" width="12" height="4" rx="1" fill="#22292b"/><rect x="-6" y="6.5" width="12" height="4" rx="1" fill="#22292b"/><circle r="8" fill="#ffc93c"/><rect x="3" y="-5" width="5" height="10" rx="1" fill="#00727a"/><circle cx="6" cy="-2.5" r="1.5" fill="#fff"/><circle cx="6" cy="2.5" r="1.5" fill="#fff"/></g></svg><div class="barre"><b id="chocs"></b><button class="btn alt" type="button" id="replace">Replacer le robot</button></div><p>Pièce de 2,1 m sur 1,5 m. Moteurs : broches 5, 7, 8 à gauche et 6, 12, 11 à droite. Capteur ultrason : TRIG 3, ECHO 4.</p>`;
    replacer(); $('replace').onclick = replacer; return;
  }
  $('banc').innerHTML = `<div class="photo">${DES[C.dessin].replace('>ESP32<', carte === 'pico' ? '>PICO W<' : '>ESP32<')}</div><div class="tuiles">${C.comps.map((c, i) => `<div class="tuile ${c[0]}"><h3>${c[1]}</h3>${pied(c[2]) ? `<small>${echap(pied(c[2]))}</small>` : ''}${TUILE[c[0]](c, i)}</div>`).join('')}</div>`;
  const b = $('bp'); if (b) { let garde = false; const haut = () => { if (!garde) presser(false); }; b.onpointerdown = () => { garde = false; presser(true); }; b.onpointerup = b.onpointerleave = b.onpointercancel = b.onblur = haut; b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { garde = false; presser(true); } }; b.onkeyup = haut; b.oncontextmenu = e => e.preventDefault(); $('bv').onclick = () => { garde = !entrees.bouton; presser(garde); }; }
  const pot = $('pot-sim'); if (pot) { const V = carte === 'uno' ? 5 : 3.3, m = () => { entrees.pot = pot.value / 100; $('pott').textContent = (entrees.pot * V).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' V'; }; pot.oninput = m; m(); }
  const tp = $('temp-sim'); if (tp) { const m = () => { entrees.temp = +tp.value; $('tempt').textContent = tp.value + ' °C'; }; tp.oninput = m; m(); }
  majTel();
}
function peindre(t) {
  image = 0; const dt = Math.min(.05, (t - dernier) / 1000 || 0); dernier = t;
  if (carte === 'robot') { if (course) bougerRobot(dt); dessinerRobot(); }
  else CARTES_SIM[carte].comps.forEach((c, i) => { const b = B[c[2]];
    if (c[0] === 'led') { const v = b && b.mode === 'OUTPUT' ? b.v : 0; $('l' + i).style.opacity = v ? .2 + v * .8 : 0; $('h' + i).style.opacity = v * .35; $('t' + i).textContent = v <= 0 ? 'Éteinte' : v >= .995 ? 'Allumée' : `Allumée à ${Math.round(v * 100)} %`; }
    if (c[0] === 'servo') { const a = Math.round(b && b.angle !== undefined ? b.angle : 90); $('s' + i).setAttribute('transform', `rotate(${a} 60 40)`); $('t' + i).textContent = a + '°'; } });
  if (web && $('telpage') && web.lie() !== web.vu) { web.vu = web.lie(); majTel(); }
  if (sale) { sale = false; const m = $('moniteur'), bas = m.scrollHeight - m.scrollTop - m.clientHeight < 40; m.textContent = moniteur || 'Les messages du programme s’affichent ici.'; if (bas) m.scrollTop = m.scrollHeight; }
  if (course) image = requestAnimationFrame(peindre);
}
const rafraichir = () => { if (!image) { dernier = performance.now(); image = requestAnimationFrame(peindre); } };
const cle = () => 'atelier-robotique-code-' + carte;
const etat = (t, k = '') => { $('etat').textContent = t; $('etat').className = k; };
function arreter() { if (course) course.arreter(); }
function executer() {
  arreter(); B = {}; web = null; moniteur = ''; sale = true; minuteurs = []; $('moniteur').scrollTop = 0; if (carte === 'robot') replacer();
  const src = $('code-sim').value, L = CARTES_SIM[carte].langue, env = L === 'python' ? envPy() : envC();
  let moi; const fini = e => {
    if (course !== moi) return; course = null; minuteurs.forEach(clearInterval); $('stop').disabled = true; majTel();
    if (e) { const l = e.l || 0; etat(l ? `Erreur ligne ${l} : ${e.message}.` : `Erreur : ${e.message}.`, 'err'); if (l) { const z = $('code-sim'), T = z.value.split('\n'); z.scrollTop = Math.max(0, (l - 4) * parseFloat(getComputedStyle(z).lineHeight)); $('ligne').textContent = T[l - 1] || ''; $('ligne').hidden = !(T[l - 1] || '').trim(); } if (!(e instanceof Erreur)) console.error(e); }
    else etat('Programme terminé ou arrêté.'); rafraichir();
  };
  $('ligne').hidden = true; $('stop').disabled = false; etat('Le programme tourne.', 'ok');
  moi = course = Moteur.lancer(src, L, env, fini);
  rafraichir();
}
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const conseil = t => { $('conseil').textContent = t ? 'À essayer : ' + t.replace(/ ([:;?!»])/g, '\u00a0$1') : ''; };
const visible = () => !document.querySelector('[data-v=simulateurs]').hidden;
// Le programme démarre tout seul à l'ouverture, sauf si le visiteur a demandé moins d'animations
function ouvrir() { if (!course && !calme) executer(); }
function choisir(id, code) {
  arreter(); carte = id; const C = CARTES_SIM[id]; B = {}; web = null; moniteur = ''; sale = true;
  [...$('sim-cartes').children].forEach((b, i) => b.setAttribute('aria-pressed', Object.keys(CARTES_SIM)[i] === id));
  $('exemple').innerHTML = (code ? '<option value="">Code de la leçon</option>' : '') + C.ex.map((e, i) => `<option value="${i}">${e[0]}</option>`).join('') + '<option value="moi">Mon code enregistré</option>';
  $('code-sim').value = code || C.ex[0][1](); $('langue').textContent = C.langue === 'python' ? 'Code Python' : 'Code C++ (Arduino)'; $('ligne').hidden = true;
  conseil(code ? 'modifie le code de la leçon, puis exécute-le.' : C.ex[0][2]); etat('Prêt : clique sur Exécuter.'); banc(); rafraichir(); if (visible()) ouvrir();
}
function init(dessins) {
  DES = dessins; $('sim-cartes').innerHTML = Object.values(CARTES_SIM).map(c => `<button type="button">${c.nom}</button>`).join('');
  [...$('sim-cartes').children].forEach((b, i) => b.onclick = () => choisir(Object.keys(CARTES_SIM)[i]));
$('exec').onclick = executer; $('exec2').onclick = () => { executer(); if (innerWidth <= 900) $('banc').scrollIntoView({ block: 'start' }); };
  $('stop').onclick = arreter;
  $('exemple').onchange = () => { const v = $('exemple').value; if (v === '') return; arreter(); $('ligne').hidden = true; let m = null; if (v === 'moi') { try { m = localStorage.getItem(cle()); } catch { } if (!m) { etat('Tu n’as pas encore enregistré de code pour cette carte.', 'err'); return; } } $('code-sim').value = m || CARTES_SIM[carte].ex[v][1](); conseil(v === 'moi' ? '' : CARTES_SIM[carte].ex[v][2]); executer(); };
  $('code-sim').oninput = () => etat('Code modifié : clique sur Exécuter pour l’essayer.');
  $('garder').onclick = () => { try { localStorage.setItem(cle(), $('code-sim').value); etat('Code enregistré dans ce navigateur, pour cette carte.', 'ok'); } catch { etat('Ce navigateur refuse l’enregistrement.', 'err'); } };
  $('code-sim').onkeydown = e => { if (e.key !== 'Enter' || e.isComposing) return; if (e.ctrlKey || e.metaKey) { e.preventDefault(); executer(); return; } const z = e.target, l = z.value.slice(0, z.selectionStart).split('\n').pop(), d = /^\s*/.exec(l)[0] + (/[{:]\s*$/.test(l) ? (CARTES_SIM[carte].langue === 'python' ? '    ' : '  ') : ''); if (!d) return; e.preventDefault(); z.setRangeText('\n' + d, z.selectionStart, z.selectionEnd, 'end'); };
  choisir('uno');
}
const pourLecon = id => { choisir(POUR_LECON[id], id === 'robotique-3' ? EXPLORER : lecon(id)); };
return { init, choisir, ouvrir, arreter, pourLecon, communsC, accepte: id => Object.hasOwn(POUR_LECON, id), cartes: CARTES_SIM };
})();
