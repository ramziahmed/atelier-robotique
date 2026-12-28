#include <WiFi.h>
#include <WebServer.h>

const char* ssid = "NomDeVotreReseau";
const char* motDePasse = "VotreMotDePasse";
const int PIN_RELAIS = 26;
WebServer serveur(80);
bool etatAllume = false;

void pageControle() {
  String html = "<html><head><meta charset='utf-8'></head>";
  html += "<body style='font-family:sans-serif;text-align:center'>";
  html += "<h1>Interrupteur connecté</h1>";
  html += "<p>État actuel : <b>" + String(etatAllume ? "ALLUMÉ" : "ÉTEINT") + "</b></p>";
  html += "<p><a href='/bascule'><button style='font-size:20px;padding:10px 20px'>";
  html += "Basculer</button></a></p>";
  html += "</body></html>";
  serveur.send(200, "text/html", html);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_RELAIS, OUTPUT);
  digitalWrite(PIN_RELAIS, LOW);
  WiFi.begin(ssid, motDePasse);
  while (WiFi.status() != WL_CONNECTED) delay(400);
  Serial.print("Interrupteur disponible sur : http://");
  Serial.println(WiFi.localIP());

  serveur.on("/", pageControle);
  serveur.on("/bascule", []() {
    etatAllume = !etatAllume;
    digitalWrite(PIN_RELAIS, etatAllume ? HIGH : LOW);
    pageControle();
  });
  serveur.begin();
}

void loop() {
  serveur.handleClient();
}
