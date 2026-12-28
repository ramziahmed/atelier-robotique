#include <WiFi.h>
#include <WebServer.h>

const char* ssid = "NomDeVotreReseau";
const char* motDePasse = "VotreMotDePasse";
const int PIN_LED = 2;
WebServer serveur(80);

void pageAccueil() {
  String html = "<html><head><meta charset='utf-8'></head>";
  html += "<body style='font-family:sans-serif;text-align:center'>";
  html += "<h1>Contrôle ESP32</h1>";
  html += "<p><a href='/allumer'><button>Allumer</button></a> ";
  html += "<a href='/eteindre'><button>Éteindre</button></a></p>";
  html += "</body></html>";
  serveur.send(200, "text/html", html);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LED, OUTPUT);
  WiFi.begin(ssid, motDePasse);
  while (WiFi.status() != WL_CONNECTED) delay(400);
  Serial.print("Serveur disponible sur : http://");
  Serial.println(WiFi.localIP());

  serveur.on("/", pageAccueil);
  serveur.on("/allumer", []() {
    digitalWrite(PIN_LED, HIGH);
    pageAccueil();
  });
  serveur.on("/eteindre", []() {
    digitalWrite(PIN_LED, LOW);
    pageAccueil();
  });
  serveur.begin();
}

void loop() {
  serveur.handleClient();
}
