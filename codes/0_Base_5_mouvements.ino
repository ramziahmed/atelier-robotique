// Voiture robot : les 5 mouvements de base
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
