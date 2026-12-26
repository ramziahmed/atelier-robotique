// Voiture télécommandée (infrarouge)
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
