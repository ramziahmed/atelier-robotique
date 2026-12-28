bool led = false, avant = false;
void loop() {
  bool touche = touchRead(4) < 40;
  if (touche && !avant) {          // front : on vient de toucher
    led = !led;
    digitalWrite(2, led ? HIGH : LOW);
  }
  avant = touche;
  delay(50);
}
