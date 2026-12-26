// Les robots à construire : vidéo, matériel, plan de câblage et programmes.
// Les programmes sont la copie exacte des fichiers du dossier codes/.
// Un fil : [borne, borne, couleur, consigne]. Un geste : { pose, texte }.
const FILS_MOTEURS = { nom: 'Les moteurs', aide: 'Chaque moteur a deux fils. Si une roue tourne à l’envers, il suffit de les échanger.', fils: [
  ['mg+', 'o1', '#e02b2b', 'fil rouge du moteur gauche vers OUT1'], ['mg-', 'o2', '#23282a', 'fil noir du moteur gauche vers OUT2'],
  ['md-', 'o3', '#23282a', 'fil noir du moteur droit vers OUT3'], ['md+', 'o4', '#e02b2b', 'fil rouge du moteur droit vers OUT4']] };
const FILS_COMMANDE = { nom: 'La commande', aide: 'Laisse les cavaliers ENA et ENB en place : les moteurs tournent à pleine vitesse.', fils: [
  ['in1', 'd7', '#f07a24', 'IN1 vers la broche 7'], ['in2', 'd8', '#16a3a0', 'IN2 vers la broche 8'], ['in3', 'd9', '#a24fd0', 'IN3 vers la broche 9'], ['in4', 'd10', '#2a9a45', 'IN4 vers la broche 10']] };
const FILS_PILES = { nom: 'L’alimentation', aide: 'Sans masse commune entre le pilote et l’Arduino, rien ne fonctionne.', fils: [
  ['p+', 's1', '#e02b2b', 'plus des piles vers l’interrupteur'], ['s2', 'l12', '#e02b2b', 'interrupteur vers la borne 12V du pilote'], ['l12', 'vin', '#e02b2b', 'borne 12V du pilote vers VIN de l’Arduino'],
  ['p-', 'lg', '#23282a', 'moins des piles vers GND du pilote'], ['lg', 'agnd', '#23282a', 'GND du pilote vers GND de l’Arduino']] };
const FILS_5V = [['a5v', 'bA1', '#e02b2b', '5V de l’Arduino vers une colonne 5V de la plaque'], ['ag1', 'bB1', '#23282a', 'GND de l’Arduino vers une colonne GND de la plaque']];
const FILS_HC05 = { nom: 'Le Bluetooth', aide: 'La broche RXD du HC-05 travaille en 3,3 V : les deux résistances abaissent les 5 V de l’Arduino.', fils: [
  ['a5v', 'bA1', '#e02b2b', '5V de l’Arduino vers la colonne 5V de la plaque'], ['hv', 'bA2', '#e02b2b', 'VCC du HC-05 vers la colonne 5V'],
  ['ag1', 'bB1', '#23282a', 'GND de l’Arduino vers la colonne GND de la plaque'], ['hg', 'bB2', '#23282a', 'GND du HC-05 vers la colonne GND'],
  ['htx', 'd2', '#2a9a45', 'TXD du HC-05 vers la broche 2'],
  { pose: 'r1', texte: 'pose la résistance de 1 kΩ sur la plaque' }, { pose: 'r2', texte: 'pose la résistance de 2 kΩ sur la plaque' },
  ['d3', 'bS1', '#2467d8', 'broche 3 vers la colonne D3 de la plaque'], ['hrx', 'bM2', '#2467d8', 'RXD du HC-05 vers la colonne RXD']] };
const BASE_MATERIEL = ['Châssis, 2 roues et roue folle', '2 motoréducteurs jaunes', 'Arduino UNO', 'Pont en H L298N'], FIN_MATERIEL = ['Mini plaque d’essai et fils', '2 piles 18650 (7,4 V)', 'Interrupteur'];
const ESSAIS = ['Fais le premier essai roues en l’air.', 'Si une roue tourne à l’envers, échange les deux fils de ce moteur.', 'Éteins l’interrupteur avant de toucher à un fil.'];
const PROG_BASE = { nom: 'Les 5 mouvements de base', fichier: '0_Base_5_mouvements.ino', sans: true, essai: 'Le robot répète un petit parcours tout seul : avancer, tourner, reculer. Parfait pour vérifier les moteurs.', code: `// Voiture robot : les 5 mouvements de base
const int IN1 = 7;   // moteur gauche
const int IN2 = 8;
const int IN3 = 9;   // moteur droit
const int IN4 = 10;

void moteurs(int a, int b, int c, int d) {
  digitalWrite(IN1, a);
  digitalWrite(IN2, b);
  digitalWrite(IN3, c);
  digitalWrite(IN4, d);
}
void avancer()       { moteurs(HIGH, LOW, HIGH, LOW); }
void reculer()       { moteurs(LOW, HIGH, LOW, HIGH); }
void tournerDroite() { moteurs(HIGH, LOW, LOW, HIGH); }
void tournerGauche() { moteurs(LOW, HIGH, HIGH, LOW); }
void arreter()       { moteurs(LOW, LOW, LOW, LOW); }

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
}

void loop() {   // un parcours qui se répète
  avancer();       delay(1000);
  arreter();       delay(500);
  tournerDroite(); delay(500);
  arreter();       delay(500);
  reculer();       delay(1000);
  arreter();       delay(500);
  tournerGauche(); delay(500);
  arreter();       delay(1000);
}
` };

const ROBOTS = [
{ id: 'telecommandee', nom: 'Télécommandée', titre: 'La voiture télécommandée', resume: 'Pilote-la avec la lumière invisible d’une télécommande.', niveau: 1, temps: '1 h', module: 'ir', piste: 'gare', vitesse: 22,
  video: 'videos/voiture-telecommandee.mp4', affiche: 'videos/voiture-telecommandee.jpg', duree: '1 min 08', image: 'images/voiture-telecommandee.jpg',
  materiel: [...BASE_MATERIEL, 'Récepteur infrarouge et sa télécommande', ...FIN_MATERIEL],
  etapes: [FILS_MOTEURS, FILS_COMMANDE, { nom: 'Le récepteur infrarouge', aide: 'Lis bien les noms imprimés sur ton module : l’ordre des broches change d’un modèle à l’autre.', fils: [...FILS_5V, ['irv', 'bA2', '#e02b2b', 'VCC du récepteur vers une colonne 5V'], ['irg', 'bB2', '#23282a', 'GND du récepteur vers une colonne GND'], ['iro', 'd5', '#d0408f', 'OUT du récepteur vers la broche 5']] }, FILS_PILES],
  codes: [{ nom: 'Voiture télécommandée', fichier: '1_Voiture_telecommandee_IR.ino', essai: 'Appuie une fois sur une flèche : le robot continue jusqu’à OK.', code: `// Voiture télécommandée (infrarouge)
#include <IRremote.hpp>
const int IN1 = 7;   // moteur gauche
const int IN2 = 8;
const int IN3 = 9;   // moteur droit
const int IN4 = 10;
const int RECEPTEUR = 5;

// --- Les 6 fonctions de mouvement (chapitre 2) ---
void moteurs(int a, int b, int c, int d) {
  digitalWrite(IN1, a);
  digitalWrite(IN2, b);
  digitalWrite(IN3, c);
  digitalWrite(IN4, d);
}
void avancer()       { moteurs(HIGH, LOW, HIGH, LOW); }
void reculer()       { moteurs(LOW, HIGH, LOW, HIGH); }
void tournerDroite() { moteurs(HIGH, LOW, LOW, HIGH); }
void tournerGauche() { moteurs(LOW, HIGH, HIGH, LOW); }
void arreter()       { moteurs(LOW, LOW, LOW, LOW); }

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  IrReceiver.begin(RECEPTEUR);
}

void loop() {
  if (IrReceiver.decode()) {
    int touche = IrReceiver.decodedIRData.command;
    if (touche == 0x18)      avancer();        // ▲
    else if (touche == 0x52) reculer();        // ▼
    else if (touche == 0x08) tournerGauche();  // ◀
    else if (touche == 0x5A) tournerDroite();  // ▶
    else if (touche == 0x1C) arreter();        // OK
    IrReceiver.resume();
  }
}
` }, { nom: 'Lire les codes de la télécommande', fichier: '1a_Lire_codes_telecommande.ino', lecture: true, essai: 'Appuie sur les touches : leur code s’affiche dans le moniteur série, sous le code.', code: `// Étape 1 : découvrir les codes de TA télécommande
#include <IRremote.hpp>

void setup() {
  Serial.begin(9600);
  IrReceiver.begin(5);   // récepteur IR sur D5
  Serial.println("Appuie sur une touche...");
}

void loop() {
  if (IrReceiver.decode()) {
    int code = IrReceiver.decodedIRData.command;
    Serial.print("Code de la touche : 0x");
    Serial.println(code, HEX);
    IrReceiver.resume();  // prêt pour la suivante
  }
}
` }, PROG_BASE],
  conseils: ['Installe la bibliothèque IRremote, version 4 ou plus récente.', 'Lis d’abord les codes de ta télécommande avec le deuxième programme : ils peuvent être différents.', ...ESSAIS] },
{ id: 'bluetooth', nom: 'Bluetooth', titre: 'La voiture Bluetooth', resume: 'Pilote-la depuis ton téléphone, sans fil.', niveau: 2, temps: '1 h', module: 'hc', piste: 'gare', vitesse: 22, lettres: { F: 'a', B: 'r', L: 'g', R: 'd', S: 's' },
  video: 'videos/voiture-bluetooth.mp4', affiche: 'videos/voiture-bluetooth.jpg', duree: '1 min 10', image: 'images/voiture-bluetooth.jpg', avis: 'La vidéo relie RXD directement à la broche 3. Ici, le plan ajoute deux résistances pour protéger le module.',
  materiel: [...BASE_MATERIEL, 'Module Bluetooth HC-05', 'Résistances de 1 kΩ et 2 kΩ', ...FIN_MATERIEL],
  etapes: [FILS_MOTEURS, FILS_COMMANDE, FILS_HC05, FILS_PILES],
  codes: [{ nom: 'Voiture Bluetooth', fichier: '2_Voiture_Bluetooth_HC05.ino', essai: 'Appuie une fois sur une flèche : le robot continue jusqu’au bouton stop.', code: `// Voiture pilotée par Bluetooth (HC-05)
#include <SoftwareSerial.h>
const int IN1 = 7;   // moteur gauche
const int IN2 = 8;
const int IN3 = 9;   // moteur droit
const int IN4 = 10;
SoftwareSerial bluetooth(2, 3);  // RX = D2, TX = D3

// --- Les 6 fonctions de mouvement (chapitre 2) ---
void moteurs(int a, int b, int c, int d) {
  digitalWrite(IN1, a);
  digitalWrite(IN2, b);
  digitalWrite(IN3, c);
  digitalWrite(IN4, d);
}
void avancer()       { moteurs(HIGH, LOW, HIGH, LOW); }
void reculer()       { moteurs(LOW, HIGH, LOW, HIGH); }
void tournerDroite() { moteurs(HIGH, LOW, LOW, HIGH); }
void tournerGauche() { moteurs(LOW, HIGH, HIGH, LOW); }
void arreter()       { moteurs(LOW, LOW, LOW, LOW); }

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  bluetooth.begin(9600);
}

void loop() {
  if (bluetooth.available()) {
    char lettre = bluetooth.read();
    if (lettre == 'a')      avancer();
    else if (lettre == 'r') reculer();
    else if (lettre == 'g') tournerGauche();
    else if (lettre == 'd') tournerDroite();
    else if (lettre == 's') arreter();
  }
}
` }, PROG_BASE],
  conseils: ['L’application doit envoyer les lettres a, r, g, d et s.', 'Le HC-05 fonctionne avec Android. Pour un iPhone, prends un module Bluetooth BLE (HM-10).', 'Code d’association du HC-05 : 1234, parfois 0000.', ...ESSAIS] },
{ id: 'suiveuse', nom: 'Suiveuse de ligne', titre: 'La voiture suiveuse de ligne', resume: 'Elle suit toute seule une piste noire.', niveau: 2, temps: '1 h 30', module: 'ligne', piste: 'ligne', vitesse: 20,
  video: 'videos/voiture-suiveuse.mp4', affiche: 'videos/voiture-suiveuse.jpg', duree: '1 min 08', image: 'images/voiture-suiveuse.jpg',
  materiel: [...BASE_MATERIEL, '2 capteurs TCRT5000', 'Ruban noir pour la piste', ...FIN_MATERIEL],
  etapes: [FILS_MOTEURS, FILS_COMMANDE, { nom: 'Les deux capteurs', aide: 'La sortie AO donne une valeur de 0 à 1023. Le programme décide : au-dessus de 500, c’est noir.', fils: [...FILS_5V, ['cgv', 'bA2', '#e02b2b', 'VCC du capteur gauche vers une colonne 5V'], ['cgg', 'bB2', '#23282a', 'GND du capteur gauche vers une colonne GND'], ['cga', 'a0', '#16a3a0', 'AO du capteur gauche vers A0'], ['cdv', 'bA4', '#e02b2b', 'VCC du capteur droit vers une colonne 5V'], ['cdg', 'bB4', '#23282a', 'GND du capteur droit vers une colonne GND'], ['cda', 'a1', '#a24fd0', 'AO du capteur droit vers A1']] }, FILS_PILES],
  codes: [{ nom: 'Voiture suiveuse de ligne', fichier: '3_Voiture_suiveuse_de_ligne.ino', essai: 'Regarde : il suit la ligne jusqu’à la barre d’arrivée.', code: `// Voiture suiveuse de ligne (2 capteurs)
const int IN1 = 7;   // moteur gauche
const int IN2 = 8;
const int IN3 = 9;   // moteur droit
const int IN4 = 10;
const int CAPTEUR_G = A0;   // capteur gauche
const int CAPTEUR_D = A1;   // capteur droit
const int SEUIL = 500;      // au-dessus : noir

// --- Les 6 fonctions de mouvement (chapitre 2) ---
void moteurs(int a, int b, int c, int d) {
  digitalWrite(IN1, a);
  digitalWrite(IN2, b);
  digitalWrite(IN3, c);
  digitalWrite(IN4, d);
}
void avancer()       { moteurs(HIGH, LOW, HIGH, LOW); }
void reculer()       { moteurs(LOW, HIGH, LOW, HIGH); }
void tournerDroite() { moteurs(HIGH, LOW, LOW, HIGH); }
void tournerGauche() { moteurs(LOW, HIGH, HIGH, LOW); }
void arreter()       { moteurs(LOW, LOW, LOW, LOW); }

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
}

void loop() {
  bool noirG = analogRead(CAPTEUR_G) > SEUIL;
  bool noirD = analogRead(CAPTEUR_D) > SEUIL;

  if (!noirG && !noirD)     avancer();      // milieu
  else if (noirG && !noirD) tournerGauche();
  else if (!noirG && noirD) tournerDroite();
  else                      arreter();      // arrivée
  delay(10);
}
` }, PROG_BASE],
  conseils: ['Place les capteurs de chaque côté de la ligne, à environ 1 cm du sol.', 'Mesure le noir et le blanc de ta piste, puis choisis un SEUIL entre les deux valeurs.', ...ESSAIS] },
{ id: 'obstacles', nom: 'Évite les obstacles', titre: 'La voiture qui évite les obstacles', resume: 'Elle regarde, réfléchit et choisit son chemin.', niveau: 3, temps: '1 h 30', module: 'sonar', piste: 'explore', vitesse: 26,
  video: 'videos/voiture-obstacles.mp4', affiche: 'videos/voiture-obstacles.jpg', duree: '1 min 15', image: 'images/voiture-obstacles.jpg', avis: 'La vidéo montre une version plus simple, sans servomoteur et avec d’autres broches. Pour ce programme, suis le plan de câblage de cette page.',
  materiel: [...BASE_MATERIEL, 'Capteur à ultrasons HC-SR04', 'Servomoteur SG90', ...FIN_MATERIEL],
  etapes: [FILS_MOTEURS, FILS_COMMANDE, { nom: 'La tête : capteur et servo', aide: 'Le servo tourne le capteur à droite puis à gauche. Le robot part du côté le plus libre.', fils: [...FILS_5V, ['srv', 'bA2', '#e02b2b', 'VCC du HC-SR04 vers une colonne 5V'], ['srg', 'bB2', '#23282a', 'GND du HC-SR04 vers une colonne GND'], ['srt', 'd13', '#16a3a0', 'Trig vers la broche 13'], ['sre', 'd12', '#f07a24', 'Echo vers la broche 12'], ['sev', 'bA4', '#e02b2b', 'fil rouge du servo vers une colonne 5V'], ['seg', 'bB4', '#6b4423', 'fil marron du servo vers une colonne GND'], ['ses', 'd4', '#efb40c', 'fil orange du servo vers la broche 4']] }, FILS_PILES],
  codes: [{ nom: 'Voiture qui évite les obstacles', fichier: '4_Voiture_evite_obstacles.ino', essai: 'Regarde : devant un obstacle, il recule, tourne la tête et repart.', code: `// Voiture qui évite les obstacles
#include <Servo.h>
const int IN1 = 7;   // moteur gauche
const int IN2 = 8;
const int IN3 = 9;   // moteur droit
const int IN4 = 10;
const int TRIG = 13, ECHO = 12, PIN_SERVO = 4;
const int DISTANCE_MIN = 25;  // en cm
Servo tete;

// --- Les 6 fonctions de mouvement (chapitre 2) ---
void moteurs(int a, int b, int c, int d) {
  digitalWrite(IN1, a);
  digitalWrite(IN2, b);
  digitalWrite(IN3, c);
  digitalWrite(IN4, d);
}
void avancer()       { moteurs(HIGH, LOW, HIGH, LOW); }
void reculer()       { moteurs(LOW, HIGH, LOW, HIGH); }
void tournerDroite() { moteurs(HIGH, LOW, LOW, HIGH); }
void tournerGauche() { moteurs(LOW, HIGH, HIGH, LOW); }
void arreter()       { moteurs(LOW, LOW, LOW, LOW); }

long distance() {            // mesure en cm
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long duree = pulseIn(ECHO, HIGH, 30000);
  if (duree == 0) return 400;  // rien devant
  return duree / 58;
}

long regarder(int angle) {   // tourne la tête, mesure
  tete.write(angle);
  delay(400);
  return distance();
}

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  tete.attach(PIN_SERVO);
  tete.write(90);              // regarde devant
  delay(500);
}

void loop() {
  if (distance() > DISTANCE_MIN) {
    avancer();
    delay(50);
    return;                    // la voie est libre
  }
  arreter();  delay(200);      // obstacle !
  reculer();  delay(300);
  arreter();
  long droite = regarder(20);
  long gauche = regarder(160);
  tete.write(90);
  delay(300);
  if (gauche > droite) tournerGauche();
  else                 tournerDroite();
  delay(400);
  arreter();
}
` }, PROG_BASE],
  conseils: ['Règle la tête droit devant quand le servo est à 90°.', 'Change DISTANCE_MIN si le robot freine trop tard.', ...ESSAIS] },
{ id: 'bluetooth-vitesse', nom: 'Bonus : vitesse réglable', titre: 'Le robot Bluetooth à vitesse réglable', resume: 'La même idée en plus avancé : le PWM règle la vitesse des roues.', niveau: 3, temps: '', module: 'hc', piste: 'gare', vitesse: 34, lettres: { F: 'F', B: 'B', L: 'L', R: 'R', S: 'S' }, tenir: true,
  video: 'videos/robot-bluetooth.mp4', affiche: 'videos/robot-bluetooth.jpg', duree: '2 min 33',
  materiel: [...BASE_MATERIEL, 'Module Bluetooth HC-05', 'Résistances de 1 kΩ et 2 kΩ', ...FIN_MATERIEL],
  etapes: [FILS_MOTEURS, { nom: 'La commande', aide: 'Sans les cavaliers, l’Arduino règle la vitesse grâce au PWM.', fils: [
      { pose: 'cavA', texte: 'retire le cavalier ENA' }, { pose: 'cavB', texte: 'retire le cavalier ENB' },
      ['ena', 'd10', '#7b4fd0', 'ENA vers la broche 10'], ['in1', 'd9', '#2467d8', 'IN1 vers la broche 9'], ['in2', 'd8', '#2a9a45', 'IN2 vers la broche 8'],
      ['in3', 'd7', '#efb40c', 'IN3 vers la broche 7'], ['in4', 'd6', '#f07a24', 'IN4 vers la broche 6'], ['enb', 'd5', '#ffffff', 'ENB vers la broche 5']] }, FILS_HC05, FILS_PILES],
  codes: [{ nom: 'Robot Bluetooth à vitesse réglable', fichier: '5_Bluetooth_vitesse_reglable.ino', essai: 'Garde une flèche appuyée : le robot s’arrête quand tu la lâches.', code: `// Robot piloté en Bluetooth avec un module HC-05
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
` }],
  conseils: ['L’application doit envoyer les lettres F, B, L, R et S.', 'Le HC-05 fonctionne avec Android. Pour un iPhone, prends un module Bluetooth BLE (HM-10).', 'Code d’association du HC-05 : 1234, parfois 0000.', ...ESSAIS] }
];
