// Robot piloté en Bluetooth avec un module HC-05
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
