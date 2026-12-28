const int PIN_TRIG = 5;
const int PIN_ECHO = 18; // via pont diviseur

void setup() {
  Serial.begin(115200);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
}

void loop() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  long duree = pulseIn(PIN_ECHO, HIGH);
  float distanceCm = duree * 0.0343 / 2;
  Serial.printf("Distance : %.1f cm\n", distanceCm);
  delay(300);
}
