#include <WiFi.h>

const char* ssid = "NomDeVotreReseau";
const char* motDePasse = "VotreMotDePasse";

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, motDePasse);
  Serial.print("Connexion au WiFi");
  unsigned long debut = millis();
  while (WiFi.status() != WL_CONNECTED
         && millis() - debut < 15000) {   // 15 s maximum
    delay(400);
    Serial.print(".");
  }
  Serial.println();
  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("Connecte ! Adresse IP : ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("Echec : verifie le nom et le mot de passe");
  }
}

void loop() {
}
