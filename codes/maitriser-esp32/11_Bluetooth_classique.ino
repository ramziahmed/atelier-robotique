#include <BluetoothSerial.h>
BluetoothSerial SerialBT;

void setup() {
  Serial.begin(115200);
  SerialBT.begin("ESP32-Ecole");   // nom visible sur le téléphone
  pinMode(2, OUTPUT);
}

void loop() {
  if (SerialBT.available()) {
    char c = SerialBT.read();
    if (c == '1') digitalWrite(2, HIGH);
    if (c == '0') digitalWrite(2, LOW);
    Serial.print("Recu : ");
    Serial.println(c);
  }
}
