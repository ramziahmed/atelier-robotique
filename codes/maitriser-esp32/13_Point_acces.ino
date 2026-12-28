#include <WiFi.h>
#include <WebServer.h>

WebServer serveur(80);

void page() {
  String html = "<html><head><meta charset='utf-8'>";
  html += "<meta name='viewport' content='width=device-width'></head>";
  html += "<body style='font-family:sans-serif;text-align:center'>";
  html += "<h1>Mon ESP32 à moi</h1>";
  html += "<p><a href='/on'><button>Allumer</button></a> ";
  html += "<a href='/off'><button>Éteindre</button></a></p>";
  html += "</body></html>";
  serveur.send(200, "text/html", html);
}

void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT);
  WiFi.softAP("ESP32-Classe", "arduino123");  // 8 caractères min.
  Serial.print("Adresse : http://");
  Serial.println(WiFi.softAPIP());            // 192.168.4.1
  serveur.on("/", page);
  serveur.on("/on",  []() { digitalWrite(2, HIGH); page(); });
  serveur.on("/off", []() { digitalWrite(2, LOW);  page(); });
  serveur.begin();
}

void loop() {
  serveur.handleClient();
}
