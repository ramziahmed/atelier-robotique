#include <WiFi.h>
#include <HTTPClient.h>

void envoyerDonnees(float temperature) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin("http://exemple.local/api/donnees");
    http.addHeader("Content-Type", "application/json");
    String corps = "{\"temperature\":" + String(temperature) + "}";
    int code = http.POST(corps);
    Serial.printf("Reponse serveur : %d\n", code);
    http.end();
  }
}
