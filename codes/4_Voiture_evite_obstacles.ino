// Voiture qui évite les obstacles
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
