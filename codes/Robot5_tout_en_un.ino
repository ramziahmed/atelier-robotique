// Robot 5 : la voiture tout-en-un (4 modes)
// Arduino à l'école · Ramzi Ahmed
#include <IRremote.hpp>
#include <SoftwareSerial.h>
#include <Servo.h>

const int IN1 = 7, IN2 = 8, IN3 = 9, IN4 = 10;  // L298N
const int RECEPTEUR = 5;                        // récepteur IR
const int TRIG = 13, ECHO = 12, PIN_SERVO = 4;  // ultrasons + tête
const int CAPTEUR_G = A0, CAPTEUR_D = A1;       // capteurs de ligne
const int SEUIL = 500;                          // ligne : au-dessus = noir
const int DISTANCE_MIN = 25;                    // obstacles : en cm

SoftwareSerial bluetooth(2, 3);   // RX = D2, TX = D3
Servo tete;
int mode = 1;   // 1 télécommande · 2 Bluetooth · 3 ligne · 4 obstacles

// ---------- les moteurs (chapitre 2) ----------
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

// ---------- les ultrasons (chapitre 6) ----------
long distance() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long duree = pulseIn(ECHO, HIGH, 30000);
  if (duree == 0) return 400;   // rien devant
  return duree / 58;
}

long regarder(int angle) {
  tete.write(angle);
  delay(400);
  return distance();
}

// ---------- les modes ----------
void annoncerMode() {   // la tête fait « non » autant de fois que le numéro du mode
  arreter();
  for (int i = 0; i < mode; i++) {
    tete.write(60);  delay(200);
    tete.write(120); delay(200);
  }
  tete.write(90);
  Serial.print("Mode ");
  Serial.println(mode);
}

void changerMode(int nouveau) {
  if (nouveau >= 1 && nouveau <= 4 && nouveau != mode) {
    mode = nouveau;
    annoncerMode();
  }
}

void ordre(char c) {    // pilotage manuel (modes 1 et 2)
  if (c == 'a')      avancer();
  else if (c == 'r') reculer();
  else if (c == 'g') tournerGauche();
  else if (c == 'd') tournerDroite();
  else if (c == 's') arreter();
}

// ---------- les « oreilles » du robot ----------
void lireTelecommande() {
  if (!IrReceiver.decode()) return;     // aucune touche
  int touche = IrReceiver.decodedIRData.command;
  IrReceiver.resume();
  if (touche == 0x45)      changerMode(1);   // touche 1
  else if (touche == 0x46) changerMode(2);   // touche 2
  else if (touche == 0x47) changerMode(3);   // touche 3
  else if (touche == 0x44) changerMode(4);   // touche 4
  else if (mode == 1) {
    if (touche == 0x18)      ordre('a');     // ▲
    else if (touche == 0x52) ordre('r');     // ▼
    else if (touche == 0x08) ordre('g');     // ◀
    else if (touche == 0x5A) ordre('d');     // ▶
    else if (touche == 0x1C) ordre('s');     // OK
  }
}

void lireBluetooth() {
  if (!bluetooth.available()) return;   // aucune lettre
  char c = bluetooth.read();
  if (c >= '1' && c <= '4') changerMode(c - '0');   // '3' devient 3
  else if (mode == 2) ordre(c);
}

// ---------- les modes automatiques ----------
void suivreLigne() {
  bool noirG = analogRead(CAPTEUR_G) > SEUIL;
  bool noirD = analogRead(CAPTEUR_D) > SEUIL;
  if (!noirG && !noirD)     avancer();
  else if (noirG && !noirD) tournerGauche();
  else if (!noirG && noirD) tournerDroite();
  else                      arreter();      // ligne d'arrivée
}

void eviterObstacles() {
  if (distance() > DISTANCE_MIN) {
    avancer();
    return;
  }
  arreter();  delay(200);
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

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(9600);
  bluetooth.begin(9600);
  IrReceiver.begin(RECEPTEUR);
  tete.attach(PIN_SERVO);
  annoncerMode();
}

void loop() {
  lireTelecommande();               // on écoute toujours
  lireBluetooth();
  if (mode == 3)      suivreLigne();
  else if (mode == 4) eviterObstacles();
  delay(10);
}
