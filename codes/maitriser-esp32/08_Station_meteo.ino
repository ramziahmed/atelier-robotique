#include <WiFi.h>
#include <WebServer.h>
#include <DHT.h>

const char* ssid = "NomDeVotreReseau";
const char* motDePasse = "VotreMotDePasse";
#define PIN_DHT 4
DHT dht(PIN_DHT, DHT22);
WebServer serveur(80);

void pageMeteo() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) {             // capteur mal branché ?
    serveur.send(200, "text/plain", "Erreur de lecture du DHT22");
    return;
  }
  String html = "<html><head><meta charset='utf-8'>";
  html += "<meta http-equiv='refresh' content='5'>";
  html += "<style>body{font-family:sans-serif;text-align:center;margin-top:60px}";
  html += "h1{color:#0F5C5C}.valeur{font-size:48px;color:#C77B3A}</style>";
  html += "</head><body><h1>Station météo ESP32</h1>";
  html += "<p>Température</p><p class='valeur'>" + String(t, 1) + " &deg;C</p>";
  html += "<p>Humidité</p><p class='valeur'>" + String(h, 1) + " %</p>";
  html += "</body></html>";
  serveur.send(200, "text/html", html);
}

void setup() {
  Serial.begin(115200);
  dht.begin();
  WiFi.begin(ssid, motDePasse);
  while (WiFi.status() != WL_CONNECTED) delay(400);
  Serial.print("Station disponible sur : http://");
  Serial.println(WiFi.localIP());
  serveur.on("/", pageMeteo);
  serveur.begin();
}

void loop() {
  serveur.handleClient();
}
