// reprend le programme du HC-SR04 (7.4)
  float d = duree * 0.0343 / 2;
  int pause = constrain(d * 10, 50, 1000);  // proche = rapide
  digitalWrite(2, HIGH); delay(50);
  digitalWrite(2, LOW);  delay(pause);
