const int PIN_CAPTEUR = 34; // ADC1, entrée seule

void setup() {
  Serial.begin(115200);
}

void loop() {
  int valeur = analogRead(PIN_CAPTEUR); // 0 à 4095
  float tension = valeur * (3.3 / 4095.0);
  Serial.printf("Valeur brute: %d - Tension: %.2f V\n",
                valeur, tension);
  delay(500);
}
