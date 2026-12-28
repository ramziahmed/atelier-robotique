#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 ecran(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  if (!ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("Ecran OLED introuvable");
    while (true);                       // on s'arrête ici
  }
  ecran.clearDisplay();
  ecran.setTextColor(SSD1306_WHITE);
  ecran.setTextSize(1);
  ecran.setCursor(0, 0);
  ecran.println("Arduino a l'ecole");
  ecran.setTextSize(2);
  ecran.setCursor(0, 24);
  ecran.println("ESP32 !");
  ecran.display();                      // envoie l'image
}

void loop() {}
