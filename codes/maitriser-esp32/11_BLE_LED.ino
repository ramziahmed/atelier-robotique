#include <BLEDevice.h>
#define SERVICE "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CARAC   "beb5483e-36e1-4688-b7f5-ea07361b26a8"

class Boite : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) {
    String m = c->getValue().c_str();      // message reçu
    if (m == "1") digitalWrite(2, HIGH);
    if (m == "0") digitalWrite(2, LOW);
  }
};

void setup() {
  pinMode(2, OUTPUT);
  BLEDevice::init("ESP32-Ecole");          // nom visible
  BLEServer *s = BLEDevice::createServer();
  BLEService *sv = s->createService(SERVICE);
  BLECharacteristic *c = sv->createCharacteristic(
      CARAC, BLECharacteristic::PROPERTY_WRITE);
  c->setCallbacks(new Boite());
  sv->start();
  BLEDevice::startAdvertising();
}

void loop() {}
