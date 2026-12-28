#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>

const char* ssid = "NomDeVotreReseau";
const char* motDePasse = "VotreMotDePasse";
const int PIN_PIR = 27, PIN_BUZZER = 18, PIN_LED = 2;

WebServer serveur(80);
Preferences memoire;
bool armee = false;
unsigned long nbAlertes = 0, finSirene = 0, derniere = 0;

void pageAlarme() {
  String html = "<html><head><meta charset='utf-8'>";
  html += "<meta http-equiv='refresh' content='3'>";
  html += "<meta name='viewport' content='width=device-width'></head>";
  html += "<body style='font-family:sans-serif;text-align:center'>";
  html += "<h1>Alarme connectée</h1>";
  html += "<p>État : <b>" + String(armee ? "ARMÉE" : "DÉSARMÉE") + "</b></p>";
  html += "<p>Détections : " + String(nbAlertes) + "</p>";
  html += "<p><a href='/armer'><button>Armer</button></a> ";
  html += "<a href='/desarmer'><button>Désarmer</button></a></p>";
  html += "</body></html>";
  serveur.send(200, "text/html", html);
}

void retourAccueil() {               // redirige vers la page /
  serveur.sendHeader("Location", "/");
  serveur.send(303);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_PIR, INPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_LED, OUTPUT);
  memoire.begin("alarme", false);
  nbAlertes = memoire.getULong("alertes", 0);
  WiFi.begin(ssid, motDePasse);
  while (WiFi.status() != WL_CONNECTED) delay(400);
  Serial.println(WiFi.localIP());
  serveur.on("/", pageAlarme);
  serveur.on("/armer", []() { armee = true; retourAccueil(); });
  serveur.on("/desarmer", []() {
    armee = false; finSirene = 0; retourAccueil();
  });
  serveur.begin();
}

void loop() {
  serveur.handleClient();
  bool mouvement = digitalRead(PIN_PIR) == HIGH;
  if (armee && mouvement && millis() - derniere > 5000) {
    derniere = millis();
    nbAlertes++;
    memoire.putULong("alertes", nbAlertes);   // gardé en mémoire
    finSirene = millis() + 3000;               // sirène 3 s
  }
  digitalWrite(PIN_BUZZER, millis() < finSirene ? HIGH : LOW);
  digitalWrite(PIN_LED, armee ? HIGH : LOW);
}
