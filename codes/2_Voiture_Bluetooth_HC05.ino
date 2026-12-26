// Voiture pilotée par Bluetooth (HC-05)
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
