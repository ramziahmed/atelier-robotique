#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

Adafruit_SSD1306 ecran(128, 64, &Wire, -1);
DHT dht(4, DHT22);

void setup() {
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  ecran.setTextColor(SSD1306_WHITE);
  dht.begin();
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  ecran.clearDisplay();
  ecran.setTextSize(1);
  ecran.setCursor(0, 0);
  ecran.println("Station meteo");
  ecran.setTextSize(2);
  ecran.setCursor(0, 20);
  if (isnan(t)) ecran.println("Erreur");
  else {
    ecran.print(t, 1); ecran.println(" C");
    ecran.print(h, 0); ecran.println(" %");
  }
  ecran.display();
  delay(2000);
}
