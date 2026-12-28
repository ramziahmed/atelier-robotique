#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
int x = 10, dx = 3;                      // position et vitesse

void setup() {
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

void loop() {
  ecran.clearDisplay();
  ecran.drawRect(0, 0, 128, 64, SSD1306_WHITE);   // cadre
  ecran.drawLine(0, 63, 127, 63, SSD1306_WHITE);  // sol
  ecran.fillCircle(x, 40, 8, SSD1306_WHITE);      // la balle
  ecran.display();
  x = x + dx;
  if (x > 118 || x < 10) dx = -dx;               // rebond
  delay(20);
}
