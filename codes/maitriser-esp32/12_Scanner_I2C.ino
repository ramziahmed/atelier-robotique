#include <Wire.h>
void setup() {
  Serial.begin(115200);
  Wire.begin();                 // SDA = 21, SCL = 22
  for (byte a = 1; a < 127; a++) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() == 0)
      Serial.printf("Module trouve a l'adresse 0x%02X\n", a);
  }
}
void loop() {}
