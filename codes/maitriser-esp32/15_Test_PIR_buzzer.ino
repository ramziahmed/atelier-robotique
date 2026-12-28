// Test du capteur PIR et du buzzer (chapitre 15)
const int PIN_PIR = 27, PIN_BUZZER = 18, PIN_LED = 2;

void setup() {
  pinMode(PIN_PIR, INPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_LED, OUTPUT);
}

void loop() {
  bool mouvement = digitalRead(PIN_PIR) == HIGH;
  digitalWrite(PIN_BUZZER, mouvement ? HIGH : LOW);
  digitalWrite(PIN_LED, mouvement ? HIGH : LOW);
  delay(100);
}
