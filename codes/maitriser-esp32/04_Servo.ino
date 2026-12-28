const int PIN_SERVO = 13;

void angle(int a) {                         // a : de 0 à 180°
  int us = map(a, 0, 180, 500, 2400);       // impulsion en µs
  ledcWrite(PIN_SERVO, us * 4095L / 20000); // 12 bits sur 20 ms
}

void setup() {
  ledcAttach(PIN_SERVO, 50, 12);            // 50 Hz, 12 bits
}

void loop() {
  angle(0);   delay(1000);
  angle(90);  delay(1000);
  angle(180); delay(1000);
}
