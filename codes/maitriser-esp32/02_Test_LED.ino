void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT); // LED intégrée
}

void loop() {
  digitalWrite(2, HIGH);
  Serial.println("ESP32 pret !");
  delay(500);
  digitalWrite(2, LOW);
  delay(500);
}
