const int PIN_LED = 5;
void setup() { ledcAttach(PIN_LED, 5000, 8); }
void loop() {
  for (int d = 0; d <= 255; d++)  { ledcWrite(PIN_LED, d); delay(5); }
  for (int d = 255; d >= 0; d--)  { ledcWrite(PIN_LED, d); delay(5); }
}
