#include <DHT.h>
#define PIN_DHT 4
#define TYPE_DHT DHT22
DHT dht(PIN_DHT, TYPE_DHT);

void setup() {
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  float humidite = dht.readHumidity();
  float temperature = dht.readTemperature();
  if (isnan(humidite) || isnan(temperature)) {
    Serial.println("Erreur de lecture du DHT22");
  } else {
    Serial.printf("Temperature: %.1f C  Humidite: %.1f %%\n",
                  temperature, humidite);
  }
  delay(2000);
}
