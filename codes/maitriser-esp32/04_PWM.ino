// Cœur ESP32 Arduino 3.x
const int PIN_LED = 5;

void setup() {
  // broche, fréquence (Hz), résolution (bits)
  ledcAttach(PIN_LED, 5000, 8);
}

void loop() {
  for (int duty = 0; duty <= 255; duty++) {
    ledcWrite(PIN_LED, duty);
    delay(5);
  }
}
