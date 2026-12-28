void point(int d) {            // un signal de durée d
  digitalWrite(2, HIGH); delay(d);
  digitalWrite(2, LOW);  delay(200);
}
void setup() { pinMode(2, OUTPUT); }
void loop() {
  for (int i = 0; i < 3; i++) point(200);   // S : 3 courts
  for (int i = 0; i < 3; i++) point(600);   // O : 3 longs
  for (int i = 0; i < 3; i++) point(200);   // S : 3 courts
  delay(2000);
}
