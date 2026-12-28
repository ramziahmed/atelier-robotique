const int PIN_TOUCH = 4;   // T0
const int PIN_LED   = 2;   // LED bleue de la carte
const int SEUIL     = 40;  // à ajuster (voir 10.2)

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LED, OUTPUT);
}

void loop() {
  int v = touchRead(PIN_TOUCH);
  Serial.println(v);
  if (v < SEUIL) digitalWrite(PIN_LED, HIGH);  // doigt posé
  else           digitalWrite(PIN_LED, LOW);
  delay(100);
}
