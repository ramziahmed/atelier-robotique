const int PIN_DAC = 25;

void setup() {
  // rien à configurer
}

void loop() {
  dacWrite(PIN_DAC, 128); // 0 à 255 → 0 à 3,3 V
}
