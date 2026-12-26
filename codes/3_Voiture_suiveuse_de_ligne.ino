// Voiture suiveuse de ligne (2 capteurs)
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
