// Programmes du livre « Maîtriser l’ESP32 ». Copie exacte des fichiers de codes/maitriser-esp32/.
// extrait : 1 signale un morceau de code à insérer dans un autre programme. biblio : bibliothèques à installer.
// wokwi : câblage diagram.json du simulateur Wokwi (copie de codes/maitriser-esp32/wokwi/).
const CODES_ESP32 = [
  { titre: "Chapitre 2 · Installer l’environnement", liste: [
    { titre: "Premier test : faire clignoter une LED", fichier: "02_Test_LED.ino",
      code: `void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT); // LED intégrée
}

void loop() {
  digitalWrite(2, HIGH);
  Serial.println("ESP32 pret !");
  delay(500);
  digitalWrite(2, LOW);
  delay(500);
}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    },
    {
      "type": "wokwi-resistor",
      "id": "r1",
      "top": 120,
      "left": 170,
      "attrs": {
        "value": "220"
      }
    },
    {
      "type": "wokwi-led",
      "id": "led1",
      "top": 40,
      "left": 260,
      "attrs": {
        "color": "red"
      }
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ],
    [
      "esp:2",
      "r1:1",
      "green",
      []
    ],
    [
      "r1:2",
      "led1:A",
      "green",
      []
    ],
    [
      "led1:C",
      "esp:GND.1",
      "black",
      []
    ]
  ],
  "dependencies": {}
}` } ] },
  { titre: "Chapitre 4 · GPIO, PWM, ADC et DAC", liste: [
    { titre: "Le variateur de lumière (PWM)", fichier: "04_PWM.ino",
      code: `// Cœur ESP32 Arduino 3.x
const int PIN_LED = 5;

void setup() {
  // broche, fréquence (Hz), résolution (bits)
  ledcAttach(PIN_LED, 5000, 8);
}

void loop() {
  for (int duty = 0; duty <= 255; duty++) {
    ledcWrite(PIN_LED, duty);
    delay(5);
  }
}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    },
    {
      "type": "wokwi-resistor",
      "id": "r1",
      "top": 120,
      "left": 170,
      "attrs": {
        "value": "220"
      }
    },
    {
      "type": "wokwi-led",
      "id": "led1",
      "top": 40,
      "left": 260,
      "attrs": {
        "color": "green"
      }
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ],
    [
      "esp:5",
      "r1:1",
      "green",
      []
    ],
    [
      "r1:2",
      "led1:A",
      "green",
      []
    ],
    [
      "led1:C",
      "esp:GND.1",
      "black",
      []
    ]
  ],
  "dependencies": {}
}` },
    { titre: "Lire une tension (ADC)", fichier: "04_ADC.ino",
      code: `const int PIN_CAPTEUR = 34; // ADC1, entrée seule

void setup() {
  Serial.begin(115200);
}

void loop() {
  int valeur = analogRead(PIN_CAPTEUR); // 0 à 4095
  float tension = valeur * (3.3 / 4095.0);
  Serial.printf("Valeur brute: %d - Tension: %.2f V\\n",
                valeur, tension);
  delay(500);
}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    },
    {
      "type": "wokwi-potentiometer",
      "id": "pot1",
      "top": 40,
      "left": 220,
      "attrs": {}
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ],
    [
      "pot1:VCC",
      "esp:3V3",
      "red",
      []
    ],
    [
      "pot1:SIG",
      "esp:34",
      "green",
      []
    ],
    [
      "pot1:GND",
      "esp:GND.1",
      "black",
      []
    ]
  ],
  "dependencies": {}
}` },
    { titre: "Une vraie sortie analogique (DAC)", fichier: "04_DAC.ino",
      code: `const int PIN_DAC = 25;

void setup() {
  // rien à configurer
}

void loop() {
  dacWrite(PIN_DAC, 128); // 0 à 255 → 0 à 3,3 V
}` },
    { titre: "Piloter un servomoteur", fichier: "04_Servo.ino",
      code: `const int PIN_SERVO = 13;

void angle(int a) {                         // a : de 0 à 180°
  int us = map(a, 0, 180, 500, 2400);       // impulsion en µs
  ledcWrite(PIN_SERVO, us * 4095L / 20000); // 12 bits sur 20 ms
}

void setup() {
  ledcAttach(PIN_SERVO, 50, 12);            // 50 Hz, 12 bits
}

void loop() {
  angle(0);   delay(1000);
  angle(90);  delay(1000);
  angle(180); delay(1000);
}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    },
    {
      "type": "wokwi-servo",
      "id": "servo1",
      "top": 0,
      "left": 220,
      "attrs": {}
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ],
    [
      "servo1:PWM",
      "esp:13",
      "orange",
      []
    ],
    [
      "servo1:V+",
      "esp:5V",
      "red",
      []
    ],
    [
      "servo1:GND",
      "esp:GND.1",
      "black",
      []
    ]
  ],
  "dependencies": {}
}` } ] },
  { titre: "Chapitre 5 · Se connecter au Wi-Fi", liste: [
    { titre: "La connexion de base", fichier: "05_WiFi.ino",
      code: `#include <WiFi.h>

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
}` },
    { titre: "La connexion de base, version simulateur (Wokwi-GUEST)", fichier: "05_WiFi_Wokwi.ino",
      code: `#include <WiFi.h>

const char* ssid = "Wokwi-GUEST";
const char* motDePasse = "";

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
}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ]
  ],
  "dependencies": {}
}` },
    { titre: "Le fichier secrets.h", fichier: "secrets.h",
      code: `// secrets.h (à ne jamais publier)
#define WIFI_SSID "NomDeVotreReseau"
#define WIFI_MDP  "VotreMotDePasse"

// Range ce fichier dans le même dossier que ton programme, puis écris dans le programme :
//   #include "secrets.h"              tout en haut
//   WiFi.begin(WIFI_SSID, WIFI_MDP);  dans setup()` },
    { titre: "Envoyer des données (requête HTTP)", fichier: "05_HTTP.ino", extrait: 1,
      code: `#include <WiFi.h>
#include <HTTPClient.h>

void envoyerDonnees(float temperature) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin("http://exemple.local/api/donnees");
    http.addHeader("Content-Type", "application/json");
    String corps = "{\\"temperature\\":" + String(temperature) + "}";
    int code = http.POST(corps);
    Serial.printf("Reponse serveur : %d\\n", code);
    http.end();
  }
}` } ] },
  { titre: "Chapitre 6 · Serveur web embarqué", liste: [
    { titre: "Piloter une LED depuis un téléphone", fichier: "06_Serveur_web.ino",
      code: `#include <WiFi.h>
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
}` } ] },
  { titre: "Chapitre 7 · Capteurs courants", liste: [
    { titre: "Température et humidité (DHT22)", fichier: "07_DHT22.ino", biblio: "DHT sensor library",
      code: `#include <DHT.h>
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
    Serial.printf("Temperature: %.1f C  Humidite: %.1f %%\\n",
                  temperature, humidite);
  }
  delay(2000);
}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    },
    {
      "type": "wokwi-dht22",
      "id": "dht1",
      "top": -60,
      "left": 200,
      "attrs": {}
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ],
    [
      "dht1:VCC",
      "esp:3V3",
      "red",
      []
    ],
    [
      "dht1:SDA",
      "esp:4",
      "green",
      []
    ],
    [
      "dht1:GND",
      "esp:GND.1",
      "black",
      []
    ]
  ],
  "dependencies": {}
}` },
    { titre: "Distance (HC-SR04)", fichier: "07_HC_SR04.ino",
      code: `const int PIN_TRIG = 5;
const int PIN_ECHO = 18; // via pont diviseur

void setup() {
  Serial.begin(115200);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
}

void loop() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  long duree = pulseIn(PIN_ECHO, HIGH);
  float distanceCm = duree * 0.0343 / 2;
  Serial.printf("Distance : %.1f cm\\n", distanceCm);
  delay(300);
}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    },
    {
      "type": "wokwi-hc-sr04",
      "id": "ultra1",
      "top": -80,
      "left": 200,
      "attrs": {}
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ],
    [
      "ultra1:VCC",
      "esp:5V",
      "red",
      []
    ],
    [
      "ultra1:TRIG",
      "esp:5",
      "orange",
      []
    ],
    [
      "ultra1:ECHO",
      "esp:18",
      "blue",
      []
    ],
    [
      "ultra1:GND",
      "esp:GND.1",
      "black",
      []
    ]
  ],
  "dependencies": {}
}` } ] },
  { titre: "Chapitre 8 · Projet : station météo Wi-Fi", liste: [
    { titre: "La station météo complète", fichier: "08_Station_meteo.ino", biblio: "DHT sensor library",
      code: `#include <WiFi.h>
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
}` } ] },
  { titre: "Chapitre 9 · Projet : interrupteur connecté", liste: [
    { titre: "L’interrupteur connecté", fichier: "09_Interrupteur.ino",
      code: `#include <WiFi.h>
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
}` } ] },
  { titre: "Chapitre 10 · Les broches tactiles", liste: [
    { titre: "Lire la valeur tactile", fichier: "10_Tactile_lire.ino",
      code: `void setup() {
  Serial.begin(115200);
}

void loop() {
  int v = touchRead(4);    // broche T0 = GPIO4
  Serial.println(v);
  delay(200);
}` },
    { titre: "Allumer la LED au toucher", fichier: "10_Tactile_LED.ino",
      code: `const int PIN_TOUCH = 4;   // T0
const int PIN_LED   = 2;   // LED bleue de la carte
const int SEUIL     = 40;  // à ajuster (voir 10.2)

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LED, OUTPUT);
}

void loop() {
  int v = touchRead(PIN_TOUCH);
  Serial.println(v);
  if (v < SEUIL) digitalWrite(PIN_LED, HIGH);  // doigt posé
  else           digitalWrite(PIN_LED, LOW);
  delay(100);
}` } ] },
  { titre: "Chapitre 11 · Bluetooth classique et BLE", liste: [
    { titre: "Bluetooth classique (Android)", fichier: "11_Bluetooth_classique.ino",
      code: `#include <BluetoothSerial.h>
BluetoothSerial SerialBT;

void setup() {
  Serial.begin(115200);
  SerialBT.begin("ESP32-Ecole");   // nom visible sur le téléphone
  pinMode(2, OUTPUT);
}

void loop() {
  if (SerialBT.available()) {
    char c = SerialBT.read();
    if (c == '1') digitalWrite(2, HIGH);
    if (c == '0') digitalWrite(2, LOW);
    Serial.print("Recu : ");
    Serial.println(c);
  }
}` },
    { titre: "BLE (iPhone et Android)", fichier: "11_BLE_LED.ino",
      code: `#include <BLEDevice.h>
#define SERVICE "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CARAC   "beb5483e-36e1-4688-b7f5-ea07361b26a8"

class Boite : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) {
    String m = c->getValue().c_str();      // message reçu
    if (m == "1") digitalWrite(2, HIGH);
    if (m == "0") digitalWrite(2, LOW);
  }
};

void setup() {
  pinMode(2, OUTPUT);
  BLEDevice::init("ESP32-Ecole");          // nom visible
  BLEServer *s = BLEDevice::createServer();
  BLEService *sv = s->createService(SERVICE);
  BLECharacteristic *c = sv->createCharacteristic(
      CARAC, BLECharacteristic::PROPERTY_WRITE);
  c->setCallbacks(new Boite());
  sv->start();
  BLEDevice::startAdvertising();
}

void loop() {}` } ] },
  { titre: "Chapitre 12 · Écran OLED I2C", liste: [
    { titre: "Premier affichage", fichier: "12_OLED_bonjour.ino", biblio: "Adafruit SSD1306 et Adafruit GFX Library",
      code: `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 ecran(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  if (!ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("Ecran OLED introuvable");
    while (true);                       // on s'arrête ici
  }
  ecran.clearDisplay();
  ecran.setTextColor(SSD1306_WHITE);
  ecran.setTextSize(1);
  ecran.setCursor(0, 0);
  ecran.println("Arduino a l'ecole");
  ecran.setTextSize(2);
  ecran.setCursor(0, 24);
  ecran.println("ESP32 !");
  ecran.display();                      // envoie l'image
}

void loop() {}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    },
    {
      "type": "board-ssd1306",
      "id": "oled1",
      "top": 60,
      "left": 220,
      "attrs": {
        "i2cAddress": "0x3c"
      }
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ],
    [
      "esp:21",
      "oled1:SDA",
      "blue",
      []
    ],
    [
      "esp:22",
      "oled1:SCL",
      "orange",
      []
    ],
    [
      "oled1:VCC",
      "esp:3V3",
      "red",
      []
    ],
    [
      "oled1:GND",
      "esp:GND.1",
      "black",
      []
    ]
  ],
  "dependencies": {}
}` },
    { titre: "Afficher une mesure", fichier: "12_OLED_DHT22.ino", biblio: "DHT sensor library, Adafruit SSD1306 et Adafruit GFX Library",
      code: `#include <Wire.h>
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
}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    },
    {
      "type": "board-ssd1306",
      "id": "oled1",
      "top": 60,
      "left": 220,
      "attrs": {
        "i2cAddress": "0x3c"
      }
    },
    {
      "type": "wokwi-dht22",
      "id": "dht1",
      "top": -60,
      "left": 200,
      "attrs": {}
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ],
    [
      "esp:21",
      "oled1:SDA",
      "blue",
      []
    ],
    [
      "esp:22",
      "oled1:SCL",
      "orange",
      []
    ],
    [
      "oled1:VCC",
      "esp:3V3",
      "red",
      []
    ],
    [
      "oled1:GND",
      "esp:GND.1",
      "black",
      []
    ],
    [
      "dht1:VCC",
      "esp:3V3",
      "red",
      []
    ],
    [
      "dht1:SDA",
      "esp:4",
      "green",
      []
    ],
    [
      "dht1:GND",
      "esp:GND.1",
      "black",
      []
    ]
  ],
  "dependencies": {}
}` },
    { titre: "Le scanner I2C", fichier: "12_Scanner_I2C.ino",
      code: `#include <Wire.h>
void setup() {
  Serial.begin(115200);
  Wire.begin();                 // SDA = 21, SCL = 22
  for (byte a = 1; a < 127; a++) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() == 0)
      Serial.printf("Module trouve a l'adresse 0x%02X\\n", a);
  }
}
void loop() {}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    },
    {
      "type": "board-ssd1306",
      "id": "oled1",
      "top": 60,
      "left": 220,
      "attrs": {
        "i2cAddress": "0x3c"
      }
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ],
    [
      "esp:21",
      "oled1:SDA",
      "blue",
      []
    ],
    [
      "esp:22",
      "oled1:SCL",
      "orange",
      []
    ],
    [
      "oled1:VCC",
      "esp:3V3",
      "red",
      []
    ],
    [
      "oled1:GND",
      "esp:GND.1",
      "black",
      []
    ]
  ],
  "dependencies": {}
}` },
    { titre: "Dessiner et animer", fichier: "12_OLED_animation.ino", biblio: "Adafruit SSD1306 et Adafruit GFX Library",
      code: `#include <Wire.h>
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
}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    },
    {
      "type": "board-ssd1306",
      "id": "oled1",
      "top": 60,
      "left": 220,
      "attrs": {
        "i2cAddress": "0x3c"
      }
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ],
    [
      "esp:21",
      "oled1:SDA",
      "blue",
      []
    ],
    [
      "esp:22",
      "oled1:SCL",
      "orange",
      []
    ],
    [
      "oled1:VCC",
      "esp:3V3",
      "red",
      []
    ],
    [
      "oled1:GND",
      "esp:GND.1",
      "black",
      []
    ]
  ],
  "dependencies": {}
}` } ] },
  { titre: "Chapitre 13 · Le point d’accès Wi-Fi", liste: [
    { titre: "L’ESP32 crée son propre Wi-Fi", fichier: "13_Point_acces.ino",
      code: `#include <WiFi.h>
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
}` } ] },
  { titre: "Chapitre 14 · Mémoire et sommeil profond", liste: [
    { titre: "Compter les démarrages (Preferences)", fichier: "14_Preferences.ino",
      code: `#include <Preferences.h>
Preferences memoire;

void setup() {
  Serial.begin(115200);
  memoire.begin("ecole", false);        // un « tiroir » nommé ecole
  int n = memoire.getInt("demarrages", 0);  // 0 la 1re fois
  n = n + 1;
  memoire.putInt("demarrages", n);      // on range la valeur
  memoire.end();
  Serial.printf("Demarrage numero %d\\n", n);
}

void loop() {}` },
    { titre: "Le sommeil profond", fichier: "14_Sommeil_profond.ino",
      code: `RTC_DATA_ATTR int reveils = 0;  // survit au sommeil profond

void setup() {
  Serial.begin(115200);
  reveils++;
  Serial.printf("Reveil numero %d\\n", reveils);

  if (esp_sleep_get_wakeup_cause() == ESP_SLEEP_WAKEUP_TOUCHPAD)
    Serial.println("Reveille par un doigt !");

  // deux façons de se réveiller :
  esp_sleep_enable_timer_wakeup(10 * 1000000ULL); // dans 10 s
  touchSleepWakeUpEnable(T0, 40);                 // ou au toucher

  Serial.println("Bonne nuit...");
  Serial.flush();
  esp_deep_sleep_start();          // la suite n'est jamais lue
}

void loop() {}` } ] },
  { titre: "Chapitre 15 · Projet : alarme connectée", liste: [
    { titre: "Tester le capteur PIR et le buzzer", fichier: "15_Test_PIR_buzzer.ino",
      code: `// Test du capteur PIR et du buzzer (chapitre 15)
const int PIN_PIR = 27, PIN_BUZZER = 18, PIN_LED = 2;

void setup() {
  pinMode(PIN_PIR, INPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_LED, OUTPUT);
}

void loop() {
  bool mouvement = digitalRead(PIN_PIR) == HIGH;
  digitalWrite(PIN_BUZZER, mouvement ? HIGH : LOW);
  digitalWrite(PIN_LED, mouvement ? HIGH : LOW);
  delay(100);
}`,
      wokwi: `{
  "version": 1,
  "author": "Ramzi Ahmed - Arduino a l'ecole",
  "editor": "wokwi",
  "parts": [
    {
      "type": "board-esp32-devkit-c-v4",
      "id": "esp",
      "top": 0,
      "left": 0,
      "attrs": {}
    },
    {
      "type": "wokwi-pir-motion-sensor",
      "id": "pir1",
      "top": -60,
      "left": 220,
      "attrs": {}
    },
    {
      "type": "wokwi-buzzer",
      "id": "bz1",
      "top": 100,
      "left": 240,
      "attrs": {}
    }
  ],
  "connections": [
    [
      "esp:TX",
      "$serialMonitor:RX",
      "",
      []
    ],
    [
      "esp:RX",
      "$serialMonitor:TX",
      "",
      []
    ],
    [
      "pir1:VCC",
      "esp:5V",
      "red",
      []
    ],
    [
      "pir1:OUT",
      "esp:27",
      "orange",
      []
    ],
    [
      "pir1:GND",
      "esp:GND.1",
      "black",
      []
    ],
    [
      "bz1:2",
      "esp:18",
      "blue",
      []
    ],
    [
      "bz1:1",
      "esp:GND.2",
      "black",
      []
    ]
  ],
  "dependencies": {}
}` },
    { titre: "L’alarme connectée complète", fichier: "15_Alarme_connectee.ino",
      code: `#include <WiFi.h>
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
}` } ] },
  { titre: "Annexe · Solutions de défis", liste: [
    { titre: "Chapitre 2 · Le SOS en morse", fichier: "A_SOS_morse.ino",
      code: `void point(int d) {            // un signal de durée d
  digitalWrite(2, HIGH); delay(d);
  digitalWrite(2, LOW);  delay(200);
}
void setup() { pinMode(2, OUTPUT); }
void loop() {
  for (int i = 0; i < 3; i++) point(200);   // S : 3 courts
  for (int i = 0; i < 3; i++) point(600);   // O : 3 longs
  for (int i = 0; i < 3; i++) point(200);   // S : 3 courts
  delay(2000);
}` },
    { titre: "Chapitre 4 · La LED qui respire", fichier: "A_LED_respire.ino",
      code: `const int PIN_LED = 5;
void setup() { ledcAttach(PIN_LED, 5000, 8); }
void loop() {
  for (int d = 0; d <= 255; d++)  { ledcWrite(PIN_LED, d); delay(5); }
  for (int d = 255; d >= 0; d--)  { ledcWrite(PIN_LED, d); delay(5); }
}` },
    { titre: "Chapitre 7 · Radar de recul (extrait)", fichier: "A_Radar_recul.ino", extrait: 1,
      code: `// reprend le programme du HC-SR04 (7.4)
  float d = duree * 0.0343 / 2;
  int pause = constrain(d * 10, 50, 1000);  // proche = rapide
  digitalWrite(2, HIGH); delay(50);
  digitalWrite(2, LOW);  delay(pause);` },
    { titre: "Chapitre 8 · Minimum et maximum (extrait)", fichier: "A_Min_max.ino", extrait: 1,
      code: `float tMin = 100, tMax = -100;   // variables globales
// dans pageMeteo(), après la lecture de t :
  if (t < tMin) tMin = t;
  if (t > tMax) tMax = t;
  html += "<p>Min : " + String(tMin, 1) + " &deg;C";
  html += " · Max : " + String(tMax, 1) + " &deg;C</p>";` },
    { titre: "Chapitre 9 · Minuterie de 10 minutes (extrait)", fichier: "A_Minuterie.ino", extrait: 1,
      code: `unsigned long debutAllumage = 0;
// dans la route /bascule, quand on allume :
  if (etatAllume) debutAllumage = millis();
// dans loop() :
  if (etatAllume && millis() - debutAllumage > 600000UL) {
    etatAllume = false;                  // 10 min écoulées
    digitalWrite(PIN_RELAIS, LOW);
  }` },
    { titre: "Chapitre 10 · Interrupteur tactile (extrait)", fichier: "A_Interrupteur_tactile.ino", extrait: 1,
      code: `bool led = false, avant = false;
void loop() {
  bool touche = touchRead(4) < 40;
  if (touche && !avant) {          // front : on vient de toucher
    led = !led;
    digitalWrite(2, led ? HIGH : LOW);
  }
  avant = touche;
  delay(50);
}` } ] }
];
