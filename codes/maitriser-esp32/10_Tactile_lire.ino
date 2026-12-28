void setup() {
  Serial.begin(115200);
}

void loop() {
  int v = touchRead(4);    // broche T0 = GPIO4
  Serial.println(v);
  delay(200);
}
