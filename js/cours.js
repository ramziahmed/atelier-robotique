// Contenu pédagogique. Pour ajouter une leçon : copier un bloc { ... } et changer son id.
// id : lettres minuscules, chiffres et tirets seulement (il sert d'adresse : #arduino-1).
// fils : [départ, arrivée, couleur du fil]. quiz.bon : position de la bonne réponse (0, 1 ou 2).
const c = String.raw;

const PARCOURS = [
  { id: 'arduino', nom: 'Arduino', niveau: 'Débutant', texte: 'Les bases : allumer, lire, mesurer. Commence ici si tu n’as jamais programmé de carte.' },
  { id: 'esp32', nom: 'ESP32', niveau: 'Intermédiaire', texte: 'Le Wi-Fi sur une puce : pages web, objets connectés, piles qui durent des mois.' },
  { id: 'raspberry', nom: 'Raspberry Pi', niveau: 'Intermédiaire', texte: 'Un vrai ordinateur Linux avec des broches : Python, serveur web, caméra.' },
  { id: 'robotique', nom: 'Robotique', niveau: 'Avancé', texte: 'Moteurs, capteurs et décisions : construis un robot qui se déplace seul.' }
];

const LECONS = [
{ id: 'arduino-1', p: 'arduino', titre: 'Faire clignoter une LED', duree: 20,
  but: 'Câbler une LED et comprendre la structure de tout programme Arduino.',
  materiel: ['Arduino UNO', 'LED', 'Résistance 220 Ω', 'Plaque d’essai', '2 fils'],
  idee: ['Un programme Arduino a deux parties. <b>setup()</b> s’exécute une fois au démarrage : on y prépare les broches. <b>loop()</b> se répète ensuite sans fin.', 'Une broche numérique a deux états : HIGH (5 V) ou LOW (0 V). La résistance limite le courant ; sans elle, la LED et la broche peuvent griller.'],
  fils: [['Broche 9', 'Résistance 220 Ω', '#f2b705'], ['Résistance 220 Ω', 'LED, patte longue (+)', '#f2b705'], ['LED, patte courte (−)', 'GND', '#333']],
  code: c`const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);     // la broche 9 envoie du courant
}

void loop() {
  digitalWrite(LED, HIGH);  // allumer
  delay(500);               // attendre 500 ms
  digitalWrite(LED, LOW);   // éteindre
  delay(500);
}`,
  piege: 'La LED ne s’allume pas ? Retourne-la : elle ne laisse passer le courant que dans un sens.',
  defi: 'Fais clignoter la LED en SOS : trois éclats courts, trois longs, trois courts.',
  quiz: { q: 'Combien de fois setup() s’exécute-t-elle ?', r: ['Une fois par seconde', 'Une seule fois, au démarrage', 'Après chaque loop()'], bon: 1, e: 'setup() s’exécute une fois à la mise sous tension ou après un reset.' } },

{ id: 'arduino-2', p: 'arduino', titre: 'Lire un bouton', duree: 25,
  but: 'Faire réagir le programme à une action humaine.',
  materiel: ['Arduino UNO', 'Bouton poussoir', 'LED', 'Résistance 220 Ω', 'Fils'],
  idee: ['Une entrée non reliée « flotte » : elle lit n’importe quoi. <b>INPUT_PULLUP</b> active une résistance interne qui la maintient à HIGH.', 'Le bouton relie la broche à GND. La logique est donc inversée : appuyé = LOW, relâché = HIGH.'],
  fils: [['Broche 2', 'Bouton, côté gauche', '#1f7ae0'], ['Bouton, côté droit', 'GND', '#333'], ['Broche 9', 'Résistance 220 Ω, puis LED (+)', '#f2b705'], ['LED (−)', 'GND', '#333']],
  code: c`const int BOUTON = 2;
const int LED = 9;

void setup() {
  pinMode(BOUTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(BOUTON) == LOW) {   // LOW = appuyé
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}`,
  piege: 'Un bouton a quatre pattes reliées deux par deux. Pose-le à cheval sur la rainure centrale de la plaque.',
  defi: 'Un appui allume la LED, l’appui suivant l’éteint. Il te faudra mémoriser l’état dans une variable.',
  quiz: { q: 'Avec INPUT_PULLUP, que lit-on quand le bouton est appuyé ?', r: ['LOW', 'HIGH', 'Une valeur de 0 à 1023'], bon: 0, e: 'Le bouton relie la broche à GND, donc 0 V, donc LOW.' } },

{ id: 'arduino-3', p: 'arduino', titre: 'Mesurer avec une entrée analogique', duree: 25,
  but: 'Lire un potentiomètre et afficher la mesure sur l’ordinateur.',
  materiel: ['Arduino UNO', 'Potentiomètre 10 kΩ', '3 fils'],
  idee: ['Les broches A0 à A5 mesurent une tension entre 0 et 5 V et la convertissent en nombre de <b>0 à 1023</b> (10 bits).', 'Le moniteur série affiche ce que la carte envoie par USB. C’est ton meilleur outil pour comprendre ce qui se passe.'],
  fils: [['5V', 'Potentiomètre, patte gauche', '#d62828'], ['A0', 'Potentiomètre, patte centrale', '#1f7ae0'], ['GND', 'Potentiomètre, patte droite', '#333']],
  code: c`void setup() {
  Serial.begin(9600);          // ouvre la liaison avec le PC
}

void loop() {
  int mesure = analogRead(A0);            // 0 à 1023
  float volts = mesure * 5.0 / 1023.0;

  Serial.print(mesure);
  Serial.print("  ->  ");
  Serial.print(volts);
  Serial.println(" V");
  delay(200);
}`,
  piege: 'Caractères illisibles dans le moniteur ? Sa vitesse doit être la même que dans Serial.begin(), ici 9600.',
  defi: 'Ouvre le traceur série de l’IDE et regarde la courbe bouger quand tu tournes le bouton.',
  quiz: { q: 'analogRead(A0) renvoie 512. Quelle est la tension environ ?', r: ['5 V', '0,5 V', '2,5 V'], bon: 2, e: '512 est la moitié de 1023, donc la moitié de 5 V.' } },

{ id: 'arduino-4', p: 'arduino', titre: 'Varier la luminosité avec le PWM', duree: 25,
  but: 'Produire des niveaux intermédiaires avec une broche qui ne connaît que 0 et 5 V.',
  materiel: ['Arduino UNO', 'LED', 'Résistance 220 Ω', 'Fils'],
  idee: ['Le <b>PWM</b> allume et éteint la broche des centaines de fois par seconde. L’œil ne voit que la moyenne : 25 % du temps allumé donne une LED faible.', 'analogWrite() prend une valeur de 0 à 255. Sur l’UNO, seules les broches marquées ~ (3, 5, 6, 9, 10, 11) le permettent. Le même principe règle la vitesse d’un moteur.'],
  fils: [['Broche 9 (~)', 'Résistance 220 Ω, puis LED (+)', '#f2b705'], ['LED (−)', 'GND', '#333']],
  code: c`const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int v = 0; v <= 255; v++) {   // monter doucement
    analogWrite(LED, v);
    delay(6);
  }
  for (int v = 255; v >= 0; v--) {   // redescendre
    analogWrite(LED, v);
    delay(6);
  }
}`,
  piege: 'Sur une broche sans ~, la LED saute d’éteinte à allumée au lieu de varier.',
  defi: 'Règle la luminosité avec le potentiomètre de la leçon précédente. Indice : map(mesure, 0, 1023, 0, 255).',
  quiz: { q: 'analogWrite(9, 64) allume la LED environ…', r: ['25 % du temps', '64 % du temps', '50 % du temps'], bon: 0, e: '64 ÷ 255 ≈ 0,25.' } },

{ id: 'arduino-5', p: 'arduino', titre: 'Température et humidité avec un DHT11', duree: 30,
  but: 'Installer une bibliothèque et lire un capteur numérique.',
  materiel: ['Arduino UNO', 'Module DHT11 (3 broches)', '3 fils'],
  idee: ['Le DHT11 envoie ses mesures sous forme d’impulsions très précises. Une <b>bibliothèque</b> s’occupe de ce dialogue à ta place.', 'Dans l’IDE : Outils, Gérer les bibliothèques, cherche « DHT sensor library » d’Adafruit et accepte ses dépendances.'],
  fils: [['5V', 'DHT11, VCC (+)', '#d62828'], ['Broche 4', 'DHT11, DATA (S)', '#1f7ae0'], ['GND', 'DHT11, GND (−)', '#333']],
  code: c`#include <DHT.h>

DHT capteur(4, DHT11);

void setup() {
  Serial.begin(9600);
  capteur.begin();
}

void loop() {
  delay(2000);                        // le DHT11 est lent
  float t = capteur.readTemperature();
  float h = capteur.readHumidity();

  if (isnan(t) || isnan(h)) {
    Serial.println("Lecture impossible : vérifie les fils");
    return;
  }
  Serial.print(t); Serial.print(" °C   ");
  Serial.print(h); Serial.println(" %");
}`,
  piege: 'L’ordre des broches change selon le fabricant du module. Lis les inscriptions, pas seulement un schéma trouvé en ligne.',
  defi: 'Allume une LED quand la température dépasse 28 °C.',
  quiz: { q: 'À quoi sert le test isnan() ?', r: ['À arrondir la mesure', 'À détecter une lecture ratée', 'À convertir en Fahrenheit'], bon: 1, e: 'En cas d’échec, la bibliothèque renvoie NaN, « pas un nombre ».' } },

{ id: 'arduino-6', p: 'arduino', titre: 'Faire deux choses à la fois avec millis()', duree: 30,
  but: 'Se passer de delay(), indispensable avant de construire un robot.',
  materiel: ['Arduino UNO', 'LED', 'Bouton', 'Résistance 220 Ω', 'Fils'],
  idee: ['Pendant un <b>delay()</b>, la carte ne lit plus rien : un robot foncerait dans le mur sans voir l’obstacle.', '<b>millis()</b> donne le temps écoulé depuis le démarrage. On compare avec le dernier changement, comme on regarde sa montre au lieu de dormir.'],
  fils: [['Broche 9', 'Résistance 220 Ω, puis LED (+)', '#f2b705'], ['Broche 2', 'Bouton, puis GND', '#1f7ae0'], ['LED (−)', 'GND', '#333']],
  code: c`const int LED = 9, BOUTON = 2;
unsigned long dernier = 0;
unsigned long periode = 500;
bool allumee = false;

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(BOUTON, INPUT_PULLUP);
}

void loop() {
  // Tâche 1 : clignoter, sans jamais bloquer
  if (millis() - dernier >= periode) {
    dernier = millis();
    allumee = !allumee;
    digitalWrite(LED, allumee);
  }
  // Tâche 2 : le bouton répond immédiatement
  periode = (digitalRead(BOUTON) == LOW) ? 100 : 500;
}`,
  piege: 'Utilise unsigned long pour le temps. Un int de l’UNO déborde après 32 secondes environ.',
  defi: 'Ajoute une seconde LED qui clignote à un autre rythme, indépendamment.',
  quiz: { q: 'Quel est le défaut de delay() ?', r: ['Il use la carte', 'Il est imprécis à une seconde près', 'Il bloque tout le reste du programme'], bon: 2, e: 'Aucune ligne de loop() ne s’exécute pendant l’attente.' } },

{ id: 'arduino-7', p: 'arduino', titre: 'Jouer une mélodie avec un buzzer', duree: 25,
  but: 'Produire des sons et ranger des données dans des tableaux.',
  materiel: ['Arduino UNO', 'Buzzer passif', 'Résistance 100 Ω', '2 fils'],
  idee: ['Un son est une vibration. <b>tone()</b> fait basculer une broche à la fréquence voulue : 440 fois par seconde donne un la.', 'Une mélodie est une suite de notes et de durées. Deux <b>tableaux</b> les stockent, et une seule boucle les joue, qu’il y ait 8 notes ou 200.'],
  fils: [['Broche 8', 'Résistance 100 Ω, puis buzzer (+)', '#f2b705'], ['Buzzer (−)', 'GND', '#333']],
  code: c`const int BUZZER = 8;

// Fréquences en hertz : do ré mi fa sol la si do
const int notes[]  = {262, 294, 330, 349, 392, 440, 494, 523};
const int durees[] = {250, 250, 250, 250, 250, 250, 250, 500};
const int NB = sizeof(notes) / sizeof(notes[0]);

void setup() {
  for (int i = 0; i < NB; i++) {
    tone(BUZZER, notes[i], durees[i]);
    delay(durees[i] * 1.3);     // petit silence entre les notes
  }
}

void loop() {}                  // la gamme n'est jouée qu'une fois`,
  piege: 'Un buzzer actif n’émet qu’un seul son, quelle que soit la fréquence : il faut un modèle passif. Pendant tone(), le PWM des broches 3 et 11 est perturbé.',
  defi: 'Écris les premières notes d’une chanson que tu connais, puis déclenche-la avec un bouton.',
  quiz: { q: 'Que calcule sizeof(notes) / sizeof(notes[0]) ?', r: ['La durée de la mélodie', 'La note la plus aiguë', 'Le nombre de notes du tableau'], bon: 2, e: 'On divise la taille totale par celle d’une case.' } },

{ id: 'arduino-8', p: 'arduino', titre: 'Afficher sur un écran OLED en I2C', duree: 35,
  but: 'Relier un écran avec deux fils de données et y écrire du texte.',
  materiel: ['Arduino UNO', 'Écran OLED SSD1306 128 × 64 I2C', '4 fils'],
  idee: ['Le bus <b>I2C</b> relie plusieurs modules sur les deux mêmes fils : SDA pour les données, SCL pour l’horloge. Chaque module a une adresse, souvent 0x3C pour cet écran.', 'On dessine d’abord dans la mémoire de l’Arduino, puis <b>display()</b> envoie toute l’image. Installe la bibliothèque « Adafruit SSD1306 » et ses dépendances.'],
  fils: [['5V', 'Écran, VCC', '#d62828'], ['GND', 'Écran, GND', '#333'], ['A4', 'Écran, SDA', '#1f7ae0'], ['A5', 'Écran, SCL', '#f2b705']],
  code: c`#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 ecran(128, 64, &Wire, -1);

void setup() {
  Serial.begin(9600);
  if (!ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("Écran introuvable : vérifie les fils et l'adresse");
    while (true) {}
  }
  ecran.setTextColor(SSD1306_WHITE);
}

void loop() {
  int mesure = analogRead(A0);
  ecran.clearDisplay();
  ecran.setTextSize(1);
  ecran.setCursor(0, 0);
  ecran.print("Mesure A0");
  ecran.setTextSize(3);
  ecran.setCursor(0, 20);
  ecran.print(mesure);
  ecran.fillRect(0, 56, map(mesure, 0, 1023, 0, 128), 8, SSD1306_WHITE);
  ecran.display();              // rien ne s'affiche sans cette ligne
  delay(100);
}`,
  piege: 'Vérifie que ton module accepte le 5 V, sinon utilise 3.3V. L’image occupe 1 Ko, la moitié de la mémoire de l’UNO : un programme trop chargé plante sans explication.',
  defi: 'Affiche la température du DHT11 à la place de la mesure.',
  quiz: { q: 'Comment deux modules I2C partagent-ils les mêmes fils ?', r: ['Chacun a sa propre adresse', 'Ils parlent en même temps', 'Il faut un Arduino par module'], bon: 0, e: 'La carte appelle une adresse et seul le module concerné répond.' } },

{ id: 'esp32-1', p: 'esp32', titre: 'Installer et tester l’ESP32', duree: 25,
  but: 'Programmer l’ESP32 avec l’IDE Arduino que tu connais déjà.',
  materiel: ['Carte ESP32 DevKit', 'Câble USB de données'],
  idee: ['Dans l’IDE Arduino : Outils, Type de carte, Gestionnaire de cartes, installe <b>esp32 par Espressif Systems</b>. Choisis ensuite « ESP32 Dev Module » et le port.', 'L’ESP32 fonctionne en <b>3,3 V</b>. Envoyer 5 V sur une de ses broches peut la détruire. C’est la grande différence avec l’UNO.'],
  fils: [['Port USB du PC', 'Port USB de l’ESP32', '#555']],
  code: c`const int LED = 2;     // LED intégrée sur beaucoup de DevKit

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  Serial.println("ESP32 prêt !");
  Serial.print("Fréquence : ");
  Serial.print(ESP.getCpuFreqMHz());
  Serial.println(" MHz");
}

void loop() {
  digitalWrite(LED, !digitalRead(LED));
  delay(500);
}`,
  piege: 'Bloqué sur « Connecting… » ? Maintiens le bouton BOOT de la carte pendant le début du téléversement. Vérifie aussi que le câble transmet les données, pas seulement la charge.',
  defi: 'Branche une LED externe sur GPIO 23 et fais-la alterner avec la LED intégrée.',
  quiz: { q: 'Quelle tension maximale appliquer à une broche de l’ESP32 ?', r: ['5 V', '3,3 V', '12 V'], bon: 1, e: 'Les broches de l’ESP32 ne sont pas prévues pour 5 V.' } },

{ id: 'esp32-2', p: 'esp32', titre: 'Se connecter au Wi-Fi', duree: 20,
  but: 'Relier la carte au réseau et obtenir son adresse IP.',
  materiel: ['Carte ESP32 DevKit', 'Réseau Wi-Fi 2,4 GHz'],
  idee: ['L’ESP32 rejoint ton réseau comme un téléphone. La box lui attribue une <b>adresse IP</b>, par exemple 192.168.1.42, qui permet de lui parler.', 'La connexion prend quelques secondes : le programme attend, avec une limite de temps pour ne pas rester bloqué.'],
  fils: [['Port USB du PC', 'Port USB de l’ESP32', '#555']],
  code: c`#include <WiFi.h>

const char* RESEAU = "nom-du-wifi";
const char* MOT_DE_PASSE = "mot-de-passe";

void setup() {
  Serial.begin(115200);
  WiFi.begin(RESEAU, MOT_DE_PASSE);

  unsigned long debut = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - debut < 15000) {
    delay(300);
    Serial.print(".");
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("\nConnecté, adresse : ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nÉchec : vérifie le nom et le mot de passe");
  }
}

void loop() {}`,
  piege: 'L’ESP32 classique ne voit pas les réseaux 5 GHz. Et ne publie jamais un code qui contient ton mot de passe.',
  defi: 'Affiche la force du signal avec WiFi.RSSI() et cherche où elle est la meilleure chez toi.',
  quiz: { q: 'Quelle bande Wi-Fi l’ESP32 classique utilise-t-il ?', r: ['2,4 GHz', '5 GHz', 'Les deux'], bon: 0, e: 'Il est limité au 2,4 GHz.' } },

{ id: 'esp32-3', p: 'esp32', titre: 'Commander une LED depuis son téléphone', duree: 40,
  but: 'Héberger une page web directement sur la carte.',
  materiel: ['Carte ESP32 DevKit', 'LED', 'Résistance 220 Ω', 'Fils'],
  idee: ['L’ESP32 devient un <b>serveur web</b>. Quand ton téléphone ouvre son adresse IP, il renvoie une page avec deux liens.', 'Chaque lien correspond à une <b>route</b>. Ouvrir /on exécute une fonction qui allume la LED, puis renvoie la page.'],
  fils: [['GPIO 23', 'Résistance 220 Ω, puis LED (+)', '#f2b705'], ['LED (−)', 'GND', '#333']],
  code: c`#include <WiFi.h>
#include <WebServer.h>

WebServer serveur(80);
const int LED = 23;

void page() {
  String etat = digitalRead(LED) ? "allumée" : "éteinte";
  serveur.send(200, "text/html; charset=utf-8",
    "<meta name=viewport content='width=device-width'>"
    "<h1>LED " + etat + "</h1>"
    "<p><a href='/on'>Allumer</a> | <a href='/off'>Éteindre</a></p>");
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  WiFi.begin("nom-du-wifi", "mot-de-passe");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.println(WiFi.localIP());      // à ouvrir sur le téléphone

  serveur.on("/", page);
  serveur.on("/on",  []() { digitalWrite(LED, HIGH); page(); });
  serveur.on("/off", []() { digitalWrite(LED, LOW);  page(); });
  serveur.begin();
}

void loop() {
  serveur.handleClient();
}`,
  piege: 'Le téléphone doit être sur le même réseau Wi-Fi que l’ESP32, pas en 4G ou 5G.',
  defi: 'Ajoute une route /temp qui affiche la mesure d’un capteur.',
  quiz: { q: 'Que fait serveur.handleClient() ?', r: ['Il reconnecte le Wi-Fi', 'Il efface la page', 'Il traite les demandes des visiteurs'], bon: 2, e: 'Il doit être appelé sans arrêt, donc évite les longs delay() dans loop().' } },

{ id: 'esp32-4', p: 'esp32', titre: 'Dormir pour économiser la batterie', duree: 30,
  but: 'Réveiller la carte seulement quand il faut mesurer.',
  materiel: ['Carte ESP32 DevKit', 'Batterie (facultatif)'],
  idee: ['Avec le Wi-Fi actif, l’ESP32 consomme de l’ordre de 100 mA. En <b>sommeil profond</b>, la puce seule descend vers 10 µA ; la carte complète consomme souvent davantage à cause de ses autres composants.', 'Au réveil, le programme repart de setup() et les variables sont perdues, sauf celles marquées <b>RTC_DATA_ATTR</b>.'],
  fils: [['Port USB du PC', 'Port USB de l’ESP32', '#555']],
  code: c`RTC_DATA_ATTR int reveils = 0;        // survit au sommeil

void setup() {
  Serial.begin(115200);
  delay(500);
  reveils++;
  Serial.print("Réveil numéro ");
  Serial.println(reveils);

  // ... lire le capteur et envoyer la mesure ici ...

  esp_sleep_enable_timer_wakeup(30ULL * 1000000ULL);  // 30 s, en µs
  Serial.println("Bonne nuit");
  Serial.flush();
  esp_deep_sleep_start();
}

void loop() {}                        // jamais atteint`,
  piege: 'La durée s’exprime en microsecondes. Garde le suffixe ULL, sinon les longues durées débordent.',
  defi: 'Avec le calcul d’autonomie de la page Outils, compare une carte toujours éveillée et une carte réveillée 5 s par heure.',
  quiz: { q: 'Après un sommeil profond, où reprend le programme ?', r: ['Au début de setup()', 'À la ligne suivante', 'Au début de loop()'], bon: 0, e: 'Le réveil ressemble à un redémarrage.' } },

{ id: 'esp32-5', p: 'esp32', titre: 'Publier ses mesures avec MQTT', duree: 45,
  but: 'Faire communiquer des objets sans qu’ils se connaissent.',
  materiel: ['Carte ESP32 DevKit', 'Potentiomètre 10 kΩ', 'Réseau Wi-Fi 2,4 GHz'],
  idee: ['Un <b>courtier</b> MQTT reçoit les messages et les redistribue. Un objet publie sur un <b>sujet</b>, par exemple atelier/salon/mesure ; tous ceux qui y sont abonnés le reçoivent.', 'Installe la bibliothèque « PubSubClient ». Le courtier public test.mosquitto.org convient pour un essai ; chez toi, installe Mosquitto sur un Raspberry Pi.'],
  fils: [['3V3', 'Potentiomètre, patte gauche', '#d62828'], ['GPIO 34', 'Potentiomètre, patte centrale', '#1f7ae0'], ['GND', 'Potentiomètre, patte droite', '#333']],
  code: c`#include <WiFi.h>
#include <PubSubClient.h>

const char* SUJET = "atelier-CHANGE-MOI/mesure";   // choisis un nom unique
WiFiClient reseau;
PubSubClient mqtt(reseau);
unsigned long dernier = 0;

void connecter() {
  while (!mqtt.connected()) {
    String nom = "esp32-" + String(random(0xFFFF), HEX);
    if (!mqtt.connect(nom.c_str())) delay(2000);   // réessayer
  }
}

void setup() {
  Serial.begin(115200);
  WiFi.begin("nom-du-wifi", "mot-de-passe");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  mqtt.setServer("test.mosquitto.org", 1883);
}

void loop() {
  connecter();
  mqtt.loop();                       // entretient la connexion
  if (millis() - dernier > 5000) {
    dernier = millis();
    String valeur = String(analogRead(34));   // 0 à 4095
    mqtt.publish(SUJET, valeur.c_str());
    Serial.println("Envoyé : " + valeur);
  }
}`,
  piege: 'Sur un courtier public, tout le monde peut lire tes messages : n’y envoie rien de personnel. Avec le Wi-Fi actif, lis les tensions sur GPIO 32 à 39 seulement.',
  defi: 'Avec une seconde carte, abonne-toi au sujet et allume une LED quand la valeur dépasse 2000. Cherche mqtt.subscribe() et setCallback().',
  quiz: { q: 'Quel est le rôle du courtier MQTT ?', r: ['Mesurer la tension', 'Redistribuer les messages aux abonnés', 'Fournir le Wi-Fi'], bon: 1, e: 'Les objets ne s’adressent jamais directement l’un à l’autre.' } },

{ id: 'esp32-6', p: 'esp32', titre: 'Relier deux ESP32 sans box avec ESP-NOW', duree: 40,
  but: 'Envoyer un ordre d’une carte à l’autre, base d’une télécommande.',
  materiel: ['2 cartes ESP32 DevKit', '2 boutons', '2 LED', '2 résistances 220 Ω'],
  idee: ['<b>ESP-NOW</b> envoie de petits messages (250 octets au maximum) directement entre cartes, sans box ni mot de passe Wi-Fi, en quelques millisecondes.', 'Ici, on émet vers l’adresse FF:FF:FF:FF:FF:FF, qui veut dire « tout le monde ». Le <b>même programme</b> va donc dans les deux cartes : appuyer sur l’une allume l’autre.'],
  fils: [['GPIO 4 (sur chaque carte)', 'Bouton, puis GND', '#1f7ae0'], ['GPIO 23 (sur chaque carte)', 'Résistance 220 Ω, puis LED (+)', '#f2b705'], ['LED (−)', 'GND', '#333']],
  code: c`// Nécessite la version 3 du paquet esp32 d'Espressif
#include <WiFi.h>
#include <esp_now.h>

const int BOUTON = 4, LED = 23;
uint8_t TOUS[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

struct Message { bool allumer; };

void recu(const esp_now_recv_info_t* info, const uint8_t* donnees, int taille) {
  if (taille != sizeof(Message)) return;
  Message m;
  memcpy(&m, donnees, sizeof(m));
  digitalWrite(LED, m.allumer);
}

void setup() {
  Serial.begin(115200);
  pinMode(BOUTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  WiFi.mode(WIFI_STA);
  if (esp_now_init() != ESP_OK) {
    Serial.println("ESP-NOW indisponible");
    return;
  }
  esp_now_register_recv_cb(recu);
  esp_now_peer_info_t voisin = {};
  memcpy(voisin.peer_addr, TOUS, 6);
  esp_now_add_peer(&voisin);
}

void loop() {
  Message m = { digitalRead(BOUTON) == LOW };
  esp_now_send(TOUS, (uint8_t*)&m, sizeof(m));
  delay(50);
}`,
  piege: 'Une erreur sur la fonction recu() signale une ancienne version du paquet esp32 : mets-le à jour. Et comme le message va à tout le monde, tes voisins de classe le reçoivent aussi.',
  defi: 'Ajoute un numéro d’équipe dans Message et ignore les messages des autres équipes.',
  quiz: { q: 'De quoi ESP-NOW a-t-il besoin ?', r: ['D’une box Internet', 'D’un câble entre les cartes', 'De deux ESP32 à portée radio'], bon: 2, e: 'Les cartes se parlent directement par radio.' } },

{ id: 'raspberry-1', p: 'raspberry', titre: 'Préparer son Raspberry Pi', duree: 40,
  but: 'Installer le système et prendre la main à distance.',
  materiel: ['Raspberry Pi 3, 4, 5 ou Zero 2 W', 'Carte microSD 16 Go ou plus', 'Alimentation adaptée'],
  idee: ['Le Raspberry Pi est un ordinateur : il lui faut un système. <b>Raspberry Pi Imager</b>, à installer sur ton PC, l’écrit sur la carte microSD.', 'Dans les réglages d’Imager, indique le nom de la machine, l’utilisateur, le Wi-Fi, et active <b>SSH</b>. Tu n’auras besoin ni d’écran ni de clavier.'],
  fils: [['Carte microSD', 'Lecteur du Raspberry Pi', '#555'], ['Alimentation', 'Port USB-C ou micro-USB', '#d62828']],
  code: c`# Depuis ton PC (remplace "eleve" et "monpi" par tes réglages)
ssh eleve@monpi.local

# Sur le Raspberry Pi : mettre à jour
sudo apt update
sudo apt full-upgrade -y

# Vérifier la température et le modèle
vcgencmd measure_temp
cat /proc/device-tree/model

# Toujours éteindre proprement
sudo shutdown -h now`, langue: 'bash',
  piege: 'Débrancher sans éteindre peut corrompre la carte microSD. Un éclair à l’écran signale une alimentation trop faible.',
  defi: 'Crée un dossier « projets » et un premier fichier Python avec l’éditeur nano.',
  quiz: { q: 'À quoi sert SSH ?', r: ['À accélérer le processeur', 'À commander le Pi depuis un autre ordinateur', 'À formater la carte SD'], bon: 1, e: 'SSH ouvre un terminal à distance, de façon chiffrée.' } },

{ id: 'raspberry-2', p: 'raspberry', titre: 'LED et bouton en Python', duree: 25,
  but: 'Piloter les broches GPIO avec gpiozero.',
  materiel: ['Raspberry Pi', 'LED', 'Résistance 330 Ω', 'Bouton', 'Fils'],
  idee: ['Le connecteur de 40 broches porte les <b>GPIO</b>. gpiozero utilise la numérotation BCM : GPIO 17 se trouve sur la broche physique 11.', 'On décrit <b>ce qui doit arriver</b> : quand le bouton est pressé, allumer la LED. Pas besoin de boucle.'],
  fils: [['GPIO 17 (broche 11)', 'Résistance 330 Ω, puis LED (+)', '#f2b705'], ['LED (−)', 'GND (broche 9)', '#333'], ['GPIO 27 (broche 13)', 'Bouton, puis GND', '#1f7ae0']],
  code: c`from gpiozero import LED, Button
from signal import pause

led = LED(17)
bouton = Button(27)          # résistance interne déjà activée

bouton.when_pressed = led.on
bouton.when_released = led.off

print("Appuie sur le bouton, Ctrl+C pour quitter")
pause()                      # garde le programme en vie`, langue: 'python',
  piege: 'Les GPIO du Raspberry Pi acceptent 3,3 V au maximum. Câble toujours carte éteinte.',
  defi: 'Remplace led.on par led.blink et observe la différence.',
  quiz: { q: 'Dans LED(17), que désigne 17 ?', r: ['La 17e broche du connecteur', 'La luminosité', 'Le numéro GPIO (BCM)'], bon: 2, e: 'GPIO 17 est la broche physique 11. La commande pinout affiche le plan.' } },

{ id: 'raspberry-3', p: 'raspberry', titre: 'Un tableau de bord web avec Flask', duree: 40,
  but: 'Commander une LED depuis le navigateur, en Python.',
  materiel: ['Raspberry Pi sur le réseau', 'LED sur GPIO 17', 'Résistance 330 Ω'],
  idee: ['<b>Flask</b> associe une adresse à une fonction Python. C’est la même idée que le serveur de l’ESP32, avec toute la puissance de Linux derrière.', 'Installe-le avec : sudo apt install python3-flask'],
  fils: [['GPIO 17 (broche 11)', 'Résistance 330 Ω, puis LED (+)', '#f2b705'], ['LED (−)', 'GND (broche 9)', '#333']],
  code: c`from flask import Flask, redirect
from gpiozero import LED

app = Flask(__name__)
led = LED(17)

@app.get("/")
def accueil():
    etat = "allumée" if led.is_lit else "éteinte"
    return f"""
      <h1>LED {etat}</h1>
      <form method="post" action="/basculer">
        <button>Changer</button>
      </form>"""

@app.post("/basculer")
def basculer():
    led.toggle()
    return redirect("/")

app.run(host="0.0.0.0", port=5000)`, langue: 'python',
  piege: 'Ouvre http://monpi.local:5000 sans oublier le port. Ce serveur de test est fait pour ton réseau local, pas pour Internet.',
  defi: 'Affiche aussi la température du processeur avec CPUTemperature de gpiozero.',
  quiz: { q: 'Pourquoi host="0.0.0.0" ?', r: ['Pour accepter les autres appareils du réseau', 'Pour accélérer la page', 'Pour chiffrer la connexion'], bon: 0, e: 'Par défaut, Flask ne répond qu’au Raspberry Pi lui-même.' } },

{ id: 'raspberry-4', p: 'raspberry', titre: 'Détecter un mouvement avec la caméra', duree: 45,
  but: 'Premiers pas en vision par ordinateur.',
  materiel: ['Raspberry Pi 4 ou 5', 'Module caméra officiel'],
  idee: ['Une image est un tableau de nombres. Si l’on <b>soustrait deux images</b> successives, tout ce qui n’a pas bougé donne zéro.', 'On compte les pixels qui ont changé : au-delà d’un seuil, il y a mouvement. Installe les outils avec : sudo apt install python3-picamera2 python3-opencv'],
  fils: [['Nappe de la caméra', 'Connecteur CAM / CSI', '#555']],
  code: c`import time
import cv2
from picamera2 import Picamera2

cam = Picamera2()
cam.configure(cam.create_video_configuration(
    main={"size": (640, 480), "format": "RGB888"}))
cam.start()
time.sleep(1)                      # la caméra règle sa lumière

avant = None
while True:
    image = cam.capture_array()
    gris = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    gris = cv2.GaussianBlur(gris, (21, 21), 0)

    if avant is not None:
        ecart = cv2.absdiff(avant, gris)
        _, masque = cv2.threshold(ecart, 25, 255, cv2.THRESH_BINARY)
        if cv2.countNonZero(masque) > 5000:
            print("Mouvement !", time.strftime("%H:%M:%S"))
    avant = gris
    time.sleep(0.1)`, langue: 'python',
  piege: 'La nappe se branche carte éteinte, et le Pi 5 demande une nappe plus étroite que le Pi 4. Préviens les personnes filmées.',
  defi: 'Enregistre une photo à chaque détection avec cv2.imwrite().',
  quiz: { q: 'Pourquoi flouter l’image avant de comparer ?', r: ['Pour la rendre plus jolie', 'Pour ignorer le bruit du capteur', 'Pour gagner de la place'], bon: 1, e: 'Le flou efface les petites variations qui ne sont pas du mouvement.' } },

{ id: 'raspberry-5', p: 'raspberry', titre: 'Enregistrer des mesures et démarrer tout seul', duree: 35,
  but: 'Transformer un essai en appareil qui tourne sans surveillance.',
  materiel: ['Raspberry Pi'],
  idee: ['Un fichier <b>CSV</b> est un tableau en texte simple, une mesure par ligne. Un tableur l’ouvre directement pour tracer une courbe.', 'Pour lancer le programme à chaque démarrage, ouvre <b>crontab -e</b> et ajoute à la fin : @reboot python3 /home/eleve/journal.py &'],
  fils: [['Alimentation', 'Port USB-C ou micro-USB', '#d62828']],
  code: c`import csv
import time
from datetime import datetime
from pathlib import Path

from gpiozero import CPUTemperature

fichier = Path.home() / "mesures.csv"
capteur = CPUTemperature()

if not fichier.exists():
    with fichier.open("w", newline="") as f:
        csv.writer(f).writerow(["date", "temperature"])

while True:
    ligne = [datetime.now().isoformat(timespec="seconds"),
             round(capteur.temperature, 1)]
    with fichier.open("a", newline="") as f:   # "a" : ajouter à la fin
        csv.writer(f).writerow(ligne)
    print(ligne)
    time.sleep(60)`, langue: 'python',
  piege: 'Le mode "w" efface le fichier à chaque ouverture, "a" ajoute à la fin. Évite aussi d’écrire plusieurs fois par seconde : la carte microSD s’use.',
  defi: 'Affiche les 20 dernières mesures dans la page Flask de la leçon « Un tableau de bord web avec Flask ».',
  quiz: { q: 'Quel mode d’ouverture conserve les anciennes mesures ?', r: ['"a"', '"w"', '"r"'], bon: 0, e: '"a" vient de append, ajouter. "r" ne permet que de lire.' } },

{ id: 'raspberry-6', p: 'raspberry', titre: 'Repérer un visage dans l’image', duree: 50,
  but: 'Donner à une machine la position de ce qu’elle voit.',
  materiel: ['Raspberry Pi 4 ou 5', 'Module caméra officiel'],
  idee: ['Un <b>détecteur entraîné</b> a appris, sur de nombreux exemples, les contrastes typiques d’un visage. Il parcourt l’image et renvoie des rectangles.', 'Il dit <b>où</b> se trouve un visage, pas <b>qui</b> c’est. Le décalage entre le visage et le centre de l’image suffit pour orienter une tête de robot. Installe : sudo apt install python3-picamera2 python3-opencv opencv-data'],
  fils: [['Nappe de la caméra', 'Connecteur CAM / CSI', '#555']],
  code: c`import cv2
from picamera2 import Picamera2

MODELE = "/usr/share/opencv4/haarcascades/haarcascade_frontalface_default.xml"
detecteur = cv2.CascadeClassifier(MODELE)
if detecteur.empty():
    raise SystemExit("Modèle introuvable : installe opencv-data")

LARGEUR = 640
cam = Picamera2()
cam.configure(cam.create_video_configuration(
    main={"size": (LARGEUR, 480), "format": "RGB888"}))
cam.start()

while True:
    gris = cv2.cvtColor(cam.capture_array(), cv2.COLOR_BGR2GRAY)
    visages = detecteur.detectMultiScale(gris, 1.2, 5, minSize=(60, 60))
    if len(visages) == 0:
        continue
    # Garder le plus grand, donc sans doute le plus proche
    x, y, l, h = max(visages, key=lambda v: v[2] * v[3])
    ecart = x + l / 2 - LARGEUR / 2
    if abs(ecart) < 60:
        print("Au centre")
    else:
        print("À droite" if ecart > 0 else "À gauche")`, langue: 'python',
  piege: 'Ce détecteur rate les visages de profil ou mal éclairés et en voit parfois là où il n’y en a pas. Demande l’accord des personnes filmées.',
  defi: 'Oriente un servo vers le visage : ajoute ou retire un degré selon le signe de l’écart.',
  quiz: { q: 'Que renvoie ce détecteur ?', r: ['Le nom de la personne', 'La position et la taille des visages', 'La distance en centimètres'], bon: 1, e: 'Chaque visage est un rectangle : x, y, largeur, hauteur.' } },

{ id: 'robotique-1', p: 'robotique', titre: 'Piloter deux moteurs', duree: 45,
  but: 'Faire avancer, reculer et tourner un châssis à deux roues.',
  materiel: ['Arduino UNO', 'Module L298N', '2 motoréducteurs', 'Châssis', 'Bloc de piles 7 à 9 V'],
  idee: ['Une broche fournit environ 20 mA ; un moteur en demande dix fois plus ou davantage. Le <b>pont en H</b> L298N fait l’intermédiaire et permet d’inverser le sens.', 'IN1 et IN2 choisissent le sens, ENA règle la vitesse par PWM. Pour tourner, on fait simplement rouler les roues différemment.'],
  fils: [['Broches 5, 7, 8', 'ENA, IN1, IN2 (moteur gauche)', '#1f7ae0'], ['Broches 6, 12, 11', 'ENB, IN3, IN4 (moteur droit)', '#f2b705'], ['Piles (+)', 'L298N, +12V', '#d62828'], ['Piles (−) et GND Arduino', 'L298N, GND', '#333']],
  code: c`const int ENA = 5, IN1 = 7,  IN2 = 8;    // gauche
const int ENB = 6, IN3 = 12, IN4 = 11;   // droite

void moteurs(int gauche, int droite) {   // de -255 à 255
  digitalWrite(IN1, gauche > 0);
  digitalWrite(IN2, gauche < 0);
  analogWrite(ENA, abs(gauche));
  digitalWrite(IN3, droite > 0);
  digitalWrite(IN4, droite < 0);
  analogWrite(ENB, abs(droite));
}

void setup() {
  int broches[] = {ENA, IN1, IN2, ENB, IN3, IN4};
  for (int b : broches) pinMode(b, OUTPUT);
}

void loop() {
  moteurs(180, 180);   delay(1500);   // avancer
  moteurs(150, -150);  delay(500);    // pivoter à droite
  moteurs(-180, -180); delay(1000);   // reculer
  moteurs(0, 0);       delay(1000);   // stop
}`,
  piege: 'Relie toujours le GND de l’Arduino à celui du L298N. Retire les cavaliers ENA et ENB, sinon la vitesse ne se règle pas. Teste d’abord roues en l’air.',
  defi: 'Fais décrire un carré au robot en ajustant les durées.',
  quiz: { q: 'Pourquoi ne pas brancher un moteur directement sur une broche ?', r: ['La broche ne fournit pas assez de courant', 'Le moteur tournerait trop vite', 'Le code serait trop long'], bon: 0, e: 'Le courant demandé détruirait la broche.' } },

{ id: 'robotique-2', p: 'robotique', titre: 'Orienter un servomoteur', duree: 25,
  but: 'Placer un bras ou une tête à un angle précis.',
  materiel: ['Arduino UNO', 'Servo SG90', 'Potentiomètre 10 kΩ', 'Fils'],
  idee: ['Un servo contient un moteur, des engrenages et un capteur de position. On lui donne un <b>angle</b> de 0 à 180°, il s’y place et s’y maintient.', 'La consigne passe par la largeur d’une impulsion envoyée 50 fois par seconde. La bibliothèque Servo s’en charge.'],
  fils: [['Broche 9', 'Servo, fil orange (signal)', '#f28c28'], ['5V', 'Servo, fil rouge', '#d62828'], ['GND', 'Servo, fil marron', '#6b4423'], ['A0', 'Potentiomètre, patte centrale', '#1f7ae0']],
  code: c`#include <Servo.h>

Servo bras;

void setup() {
  bras.attach(9);
}

void loop() {
  int mesure = analogRead(A0);
  int angle = map(mesure, 0, 1023, 0, 180);
  bras.write(angle);
  delay(15);              // laisse le temps de bouger
}`,
  piege: 'La carte redémarre quand le servo force ? Alimente les servos par une source 5 V séparée, avec les GND reliés.',
  defi: 'Fais balayer lentement le servo de gauche à droite, sans potentiomètre.',
  quiz: { q: 'Quelle consigne donne-t-on à un servo classique ?', r: ['Une vitesse en tours par minute', 'Une tension', 'Un angle'], bon: 2, e: 'Le servo compare sa position à l’angle demandé et se corrige seul.' } },

{ id: 'robotique-3', p: 'robotique', titre: 'Éviter les obstacles', duree: 50,
  but: 'Mesurer une distance et décider quoi faire.',
  materiel: ['Robot de la leçon « Piloter deux moteurs »', 'Capteur ultrason HC-SR04', '4 fils'],
  idee: ['Le HC-SR04 émet un ultrason et chronomètre l’écho. Le son parcourt 0,0343 cm par µs, aller et retour : <b>distance = durée × 0,0343 ÷ 2</b>.', 'Tout robot autonome suit la même boucle : <b>percevoir, décider, agir</b>.'],
  fils: [['5V', 'HC-SR04, VCC', '#d62828'], ['Broche 3', 'HC-SR04, TRIG', '#1f7ae0'], ['Broche 4', 'HC-SR04, ECHO', '#f2b705'], ['GND', 'HC-SR04, GND', '#333']],
  code: c`// Ajoute ce code à celui des moteurs : garde la fonction moteurs()
// et les pinMode des moteurs, puis remplace loop().
const int TRIG = 3, ECHO = 4;

// Dans setup() :
//   pinMode(TRIG, OUTPUT);
//   pinMode(ECHO, INPUT);

float distanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long duree = pulseIn(ECHO, HIGH, 25000);   // abandon après 25 ms
  if (duree == 0) return 400;                // pas d'écho : voie libre
  return duree * 0.0343 / 2;
}

void loop() {
  if (distanceCm() < 20) {          // percevoir et décider
    moteurs(0, 0);       delay(200);
    moteurs(-150, -150); delay(400);
    moteurs(150, -150);  delay(450);
  } else {
    moteurs(170, 170);              // agir
  }
  delay(50);
}`,
  piege: 'Sur ESP32 ou Raspberry Pi, la broche ECHO sort 5 V : ajoute un pont diviseur. Les tissus et surfaces inclinées renvoient mal l’écho.',
  defi: 'Monte le capteur sur un servo : regarde à gauche et à droite, puis choisis le côté le plus dégagé.',
  quiz: { q: 'L’écho revient après 1000 µs. À quelle distance est l’obstacle ?', r: ['34 cm', '17 cm', '100 cm'], bon: 1, e: '1000 × 0,0343 ÷ 2 ≈ 17 cm.' } },

{ id: 'robotique-4', p: 'robotique', titre: 'Suivre une ligne avec un correcteur PID', duree: 60,
  but: 'Obtenir une trajectoire fluide au lieu de zigzags.',
  materiel: ['Robot à deux moteurs', '3 capteurs infrarouges analogiques', 'Ruban noir sur sol clair'],
  idee: ['On calcule une <b>erreur</b> : de combien le robot est-il décalé par rapport à la ligne ? Puis on corrige la vitesse des roues.', '<b>P</b> réagit à l’erreur présente, <b>D</b> freine quand elle change vite, <b>I</b> compense un défaut qui dure. Pour une ligne, P et D suffisent souvent.'],
  fils: [['A0', 'Capteur gauche, sortie AO', '#1f7ae0'], ['A1', 'Capteur central, sortie AO', '#f2b705'], ['A2', 'Capteur droit, sortie AO', '#2f9e8f'], ['5V et GND', 'VCC et GND des 3 capteurs', '#d62828']],
  code: c`// À ajouter au code des moteurs : garde la fonction moteurs() et setup().
float Kp = 60, Ki = 0, Kd = 35;
float erreurAvant = 0, somme = 0;
const int VITESSE = 140;

void loop() {
  // Hypothèse : valeur élevée = noir. Sinon, utilise 1023 - analogRead()
  float g = analogRead(A0), m = analogRead(A1), d = analogRead(A2);
  float total = g + m + d;
  if (total < 1) total = 1;

  float erreur = (d - g) / total * 2;    // négatif : ligne à gauche
  somme = constrain(somme + erreur, -50, 50);
  float correction = Kp * erreur + Ki * somme
                   + Kd * (erreur - erreurAvant);
  erreurAvant = erreur;

  int gauche = constrain(VITESSE + correction, -255, 255);
  int droite = constrain(VITESSE - correction, -255, 255);
  moteurs(gauche, droite);
  delay(10);
}`,
  piege: 'Règle dans l’ordre : monte Kp jusqu’à de légères oscillations, puis Kd pour les calmer. Ne touche à Ki qu’en dernier.',
  defi: 'Envoie l’erreur au traceur série et compare la courbe avec Kd = 0 puis Kd = 35.',
  quiz: { q: 'Le robot suit la ligne mais oscille beaucoup. Que faire ?', r: ['Augmenter Kp', 'Augmenter la vitesse', 'Baisser Kp ou augmenter Kd'], bon: 2, e: 'Trop de P fait dépasser la ligne ; D amortit le mouvement.' } },

{ id: 'robotique-5', p: 'robotique', titre: 'Rouler droit avec des encodeurs', duree: 50,
  but: 'Mesurer la rotation des roues et corriger leur différence.',
  materiel: ['Robot à deux moteurs', '2 capteurs à fourche (type LM393)', '2 disques à 20 fentes'],
  idee: ['Deux moteurs identiques ne tournent jamais exactement à la même vitesse : le robot dévie. Un <b>encodeur</b> compte les fentes du disque et révèle l’écart.', 'Les fentes passent vite. Une <b>interruption</b> suspend le programme à chaque impulsion pour n’en manquer aucune. Avec 20 fentes et une roue de 65 mm, une impulsion vaut environ 1 cm.'],
  fils: [['Broche 2', 'Encodeur gauche, D0', '#1f7ae0'], ['Broche 3', 'Encodeur droit, D0', '#f2b705'], ['5V et GND', 'VCC et GND des 2 encodeurs', '#d62828']],
  code: c`// À ajouter au code des moteurs : garde la fonction moteurs()
// et les pinMode des moteurs, puis remplace loop().
volatile long ticsG = 0, ticsD = 0;
void ticG() { ticsG++; }
void ticD() { ticsD++; }

// Dans setup() :
//   attachInterrupt(digitalPinToInterrupt(2), ticG, RISING);
//   attachInterrupt(digitalPinToInterrupt(3), ticD, RISING);

const int VITESSE = 150;
const int K = 8;                    // force de la correction
const long OBJECTIF = 100;          // environ 1 mètre

void loop() {
  noInterrupts();                   // lire les deux sans être coupé
  long g = ticsG, d = ticsD;
  interrupts();

  if ((g + d) / 2 >= OBJECTIF) {
    moteurs(0, 0);
    return;
  }
  int correction = constrain((g - d) * K, -80, 80);
  moteurs(VITESSE - correction, VITESSE + correction);
  delay(20);
}`,
  piege: 'Sur l’UNO, seules les broches 2 et 3 acceptent attachInterrupt(). Si ton HC-SR04 occupe la broche 3, déplace TRIG sur la 10. Le mot volatile est obligatoire pour une variable modifiée par une interruption.',
  defi: 'Fais un carré de 50 cm de côté en comptant les impulsions au lieu du temps.',
  quiz: { q: 'La roue gauche a compté plus d’impulsions que la droite. Que fait le programme ?', r: ['Il ralentit la gauche et accélère la droite', 'Il arrête le robot', 'Il accélère la gauche'], bon: 0, e: 'La correction est positive : retirée à gauche, ajoutée à droite.' } },

{ id: 'robotique-6', p: 'robotique', titre: 'Mesurer l’inclinaison avec un MPU6050', duree: 50,
  but: 'Combiner deux capteurs imparfaits en une mesure fiable.',
  materiel: ['Arduino UNO', 'Module GY-521 (MPU6050)', '4 fils'],
  idee: ['L’<b>accéléromètre</b> trouve la verticale grâce à la gravité, mais chaque vibration le trompe. Le <b>gyroscope</b> suit bien les mouvements rapides, mais son erreur s’accumule.', 'Le <b>filtre complémentaire</b> garde le meilleur des deux : 98 % de gyroscope, 2 % d’accéléromètre pour corriger la dérive. C’est la base d’un robot qui tient en équilibre.'],
  fils: [['5V', 'GY-521, VCC', '#d62828'], ['GND', 'GY-521, GND', '#333'], ['A4', 'GY-521, SDA', '#1f7ae0'], ['A5', 'GY-521, SCL', '#f2b705']],
  code: c`#include <Wire.h>

const int MPU = 0x68;
float angle = 0, decalage = 0;
unsigned long avant;
int16_t ay, az, gx;

int16_t lire16() {                    // deux octets forment un nombre
  int16_t haut = Wire.read();
  return (haut << 8) | Wire.read();
}

void lireCapteur() {
  Wire.beginTransmission(MPU);
  Wire.write(0x3B);                   // première mesure
  Wire.endTransmission(false);
  Wire.requestFrom(MPU, 14);
  lire16();                           // accélération X, inutile ici
  ay = lire16();
  az = lire16();
  lire16();                           // température, inutile ici
  gx = lire16();
  lire16(); lire16();                 // rotations Y et Z
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  Wire.beginTransmission(MPU);
  Wire.write(0x6B); Wire.write(0);    // réveiller le capteur
  Wire.endTransmission();
  delay(100);
  for (int i = 0; i < 500; i++) {     // ne pas bouger pendant ce temps
    lireCapteur();
    decalage += gx / 500.0;
    delay(2);
  }
  avant = micros();
}

void loop() {
  lireCapteur();
  unsigned long t = micros();
  float dt = (t - avant) / 1000000.0;
  avant = t;

  float parGravite = atan2(ay, az) * 180 / PI;
  float vitesse = (gx - decalage) / 131.0;       // degrés par seconde
  angle = 0.98 * (angle + vitesse * dt) + 0.02 * parGravite;

  Serial.println(angle);
  delay(5);
}`,
  piege: 'Règle le moniteur série sur 115200. Si l’angle dérive, le capteur a bougé pendant le calibrage : repose-le et redémarre.',
  defi: 'Affiche parGravite et angle dans le traceur série, tapote la table et compare les deux courbes.',
  quiz: { q: 'Pourquoi ne pas utiliser le gyroscope seul ?', r: ['Il est trop lent', 'Il ne marche qu’à l’horizontale', 'Ses petites erreurs s’additionnent avec le temps'], bon: 2, e: 'On additionne des vitesses : chaque erreur s’ajoute aux précédentes.' } },

{ id: 'robotique-7', p: 'robotique', titre: 'Piloter le robot depuis son téléphone', duree: 60,
  but: 'Transformer une page web en manette, avec arrêt de sécurité.',
  materiel: ['Carte ESP32 DevKit', 'Châssis à 2 moteurs', 'Module L298N', 'Bloc de piles'],
  idee: ['L’ESP32 crée ici <b>son propre réseau Wi-Fi</b>. Le téléphone s’y connecte et ouvre 192.168.4.1 : le robot marche partout, même dehors.', 'Tant qu’on touche un bouton, la page répète l’ordre. Si plus rien n’arrive pendant 0,6 s, le robot <b>s’arrête de lui-même</b>. Tout robot commandé à distance doit avoir cette sécurité.'],
  fils: [['GPIO 25, 26, 27', 'ENA, IN1, IN2 (moteur gauche)', '#1f7ae0'], ['GPIO 13, 32, 33', 'ENB, IN3, IN4 (moteur droit)', '#f2b705'], ['Piles (+)', 'L298N, +12V', '#d62828'], ['Piles (−) et GND ESP32', 'L298N, GND', '#333']],
  code: c`#include <WiFi.h>
#include <WebServer.h>

const int ENA = 25, IN1 = 26, IN2 = 27;
const int ENB = 13, IN3 = 32, IN4 = 33;
WebServer serveur(80);
unsigned long dernierOrdre = 0;

const char PAGE[] = R"HTML(<!DOCTYPE html><meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<style>body{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
button{height:90px;font-size:18px;touch-action:none;user-select:none}</style>
<i></i><button data-o="g=200&d=200">Avant</button><i></i>
<button data-o="g=-150&d=150">Gauche</button><i></i>
<button data-o="g=150&d=-150">Droite</button>
<i></i><button data-o="g=-200&d=-200">Arrière</button>
<script>
let t;
const envoyer = o => fetch('/m?' + o).catch(() => {});
const stop = () => { clearInterval(t); envoyer('g=0&d=0'); };
document.querySelectorAll('button').forEach(b => {
  b.onpointerdown = () => {
    clearInterval(t); envoyer(b.dataset.o);
    t = setInterval(envoyer, 200, b.dataset.o);
  };
  b.onpointerup = b.onpointercancel = b.onpointerleave = stop;
});
</script>)HTML";

void moteurs(int gauche, int droite) {
  digitalWrite(IN1, gauche > 0);
  digitalWrite(IN2, gauche < 0);
  analogWrite(ENA, abs(gauche));
  digitalWrite(IN3, droite > 0);
  digitalWrite(IN4, droite < 0);
  analogWrite(ENB, abs(droite));
}

void ordre() {
  int g = constrain(serveur.arg("g").toInt(), -255, 255);
  int d = constrain(serveur.arg("d").toInt(), -255, 255);
  moteurs(g, d);
  dernierOrdre = millis();
  serveur.send(204);
}

void setup() {
  for (int b : {ENA, IN1, IN2, ENB, IN3, IN4}) pinMode(b, OUTPUT);
  moteurs(0, 0);
  WiFi.softAP("robot", "change-moi-8");     // 8 caractères au minimum
  serveur.on("/", []() { serveur.send(200, "text/html", PAGE); });
  serveur.on("/m", ordre);
  serveur.begin();
}

void loop() {
  serveur.handleClient();
  if (millis() - dernierOrdre > 600) moteurs(0, 0);   // sécurité
}`,
  piege: 'Le téléphone peut prévenir que ce réseau n’a pas Internet : reste connecté et coupe les données mobiles si la page ne s’ouvre pas. Premier essai roues en l’air.',
  defi: 'Ajoute un curseur de vitesse à la page.',
  quiz: { q: 'Pourquoi arrêter le robot sans ordre depuis 0,6 s ?', r: ['Pour économiser la mémoire', 'Pour qu’il ne parte pas seul si la liaison est coupée', 'Pour refroidir l’ESP32'], bon: 1, e: 'Sans cette sécurité, il continuerait sur le dernier ordre reçu.' } },

{ id: 'robotique-8', p: 'robotique', titre: 'Premiers pas avec ROS 2', duree: 60,
  but: 'Découvrir l’outil des laboratoires avec un robot simulé.',
  materiel: ['PC ou Raspberry Pi sous Ubuntu 24.04', 'ROS 2 Jazzy et turtlesim installés'],
  idee: ['Avec ROS 2, le logiciel du robot se découpe en <b>nœuds</b> : un pour la caméra, un pour les moteurs, un pour les décisions. Ils échangent des messages sur des <b>sujets</b>, comme avec MQTT.', 'Ton nœud publie ici des vitesses. Une tortue simulée les suit, mais un vrai robot à roues comprend le même message <b>Twist</b>. Dans un premier terminal : source /opt/ros/jazzy/setup.bash, puis ros2 run turtlesim turtlesim_node'],
  titreFils: 'Qui parle à qui',
  fils: [['Ton nœud « cercle »', 'Sujet /turtle1/cmd_vel', '#1f7ae0'], ['Sujet /turtle1/cmd_vel', 'Nœud turtlesim', '#f2b705']],
  code: c`# Second terminal :
#   source /opt/ros/jazzy/setup.bash
#   python3 cercle.py
import rclpy
from geometry_msgs.msg import Twist
from rclpy.node import Node


class Cercle(Node):
    def __init__(self):
        super().__init__("cercle")
        self.sortie = self.create_publisher(Twist, "/turtle1/cmd_vel", 10)
        self.create_timer(0.1, self.avancer)     # 10 fois par seconde

    def avancer(self):
        ordre = Twist()
        ordre.linear.x = 2.0       # avancer
        ordre.angular.z = 1.0      # tourner à gauche, en rad/s
        self.sortie.publish(ordre)


rclpy.init()
noeud = Cercle()
try:
    rclpy.spin(noeud)
except KeyboardInterrupt:
    pass
finally:
    noeud.destroy_node()
    rclpy.try_shutdown()`, langue: 'python',
  piege: '« ros2 : commande introuvable » ? La commande source doit être relancée dans chaque nouveau terminal. Les vitesses doivent être des nombres à virgule : 2.0, pas 2.',
  defi: 'Fais dessiner un carré à la tortue, puis observe les messages avec ros2 topic echo /turtle1/cmd_vel.',
  quiz: { q: 'Quel est l’intérêt de séparer un robot en nœuds ?', r: ['On remplace une partie sans toucher aux autres', 'Le robot devient plus léger', 'Il n’y a plus besoin de capteurs'], bon: 0, e: 'La simulation et le vrai robot peuvent recevoir exactement les mêmes messages.' } }
];

const PROJETS = [
  { nom: 'Feu de carrefour', p: 'arduino', niv: 1, h: 1, lecon: 'arduino-1', texte: 'Trois LED qui reproduisent le cycle d’un feu tricolore, avec un bouton piéton.', pieces: ['Arduino UNO', '3 LED (rouge, jaune, verte)', '3 résistances 220 Ω', 'Bouton'], etapes: ['Câble chaque LED sur sa broche (9, 10, 11) avec sa résistance.', 'Programme le cycle : vert 5 s, jaune 2 s, rouge 5 s.', 'Ajoute le bouton : il raccourcit le vert.', 'Remplace delay() par millis() pour que le bouton réponde toujours.'] },
  { nom: 'Station météo de bureau', p: 'arduino', niv: 2, h: 3, lecon: 'arduino-8', texte: 'Température et humidité affichées sur un écran OLED.', pieces: ['Arduino UNO', 'DHT11 ou DHT22', 'Écran OLED SSD1306 I2C'], etapes: ['Fais fonctionner le DHT11 seul, avec le moniteur série.', 'Relie l’écran : SDA sur A4, SCL sur A5.', 'Installe Adafruit SSD1306 et lance son exemple.', 'Réunis les deux programmes et mémorise le minimum et le maximum.'] },
  { nom: 'Arrosage automatique', p: 'esp32', niv: 2, h: 4, lecon: 'esp32-4', texte: 'Une plante arrosée seulement quand la terre est sèche.', pieces: ['ESP32', 'Capteur d’humidité capacitif', 'Module MOSFET', 'Petite pompe 5 V et son alimentation'], etapes: ['Note la valeur du capteur dans l’air, puis dans un verre d’eau.', 'Commande la pompe par le module MOSFET, jamais directement.', 'Arrose 2 s, attends, mesure à nouveau.', 'Limite le nombre d’arrosages par jour en cas de capteur défectueux.', 'Éloigne l’électronique de l’eau et place la carte plus haut que le réservoir.'] },
  { nom: 'Lampe connectée', p: 'esp32', niv: 2, h: 3, lecon: 'esp32-3', texte: 'Un ruban de LED dont la couleur se choisit depuis le téléphone.', pieces: ['ESP32', 'Ruban WS2812B (8 à 16 LED)', 'Alimentation 5 V', 'Résistance 330 Ω'], etapes: ['Allume le ruban avec un exemple de la bibliothèque FastLED.', 'Reprends le serveur web de la leçon.', 'Ajoute un sélecteur de couleur HTML à la page.', 'Convertis la couleur reçue et envoie-la au ruban.'] },
  { nom: 'Caméra d’observation d’oiseaux', p: 'raspberry', niv: 3, h: 6, lecon: 'raspberry-4', texte: 'Une mangeoire qui photographie ses visiteurs.', pieces: ['Raspberry Pi 4 ou 5', 'Module caméra', 'Boîtier étanche', 'Alimentation'], etapes: ['Fais fonctionner la détection de mouvement en intérieur.', 'Enregistre une photo datée à chaque détection.', 'Attends au moins 10 s entre deux photos.', 'Affiche la galerie avec Flask.', 'Installe le boîtier à l’abri, sans filmer le voisinage.'] },
  { nom: 'Robot explorateur', p: 'robotique', niv: 3, h: 8, lecon: 'robotique-3', texte: 'Un châssis à deux roues qui parcourt une pièce sans rien heurter.', pieces: ['Arduino UNO', 'Châssis 2 roues', 'L298N', 'HC-SR04', 'Servo SG90', 'Piles'], etapes: ['Assemble le châssis et vérifie chaque moteur séparément.', 'Écris et teste avancer, reculer, pivoter.', 'Ajoute le capteur et affiche les distances.', 'Monte le capteur sur le servo pour regarder autour.', 'Réunis le tout avec la boucle percevoir, décider, agir.'] },
  { nom: 'Bras robotisé à 4 axes', p: 'robotique', niv: 3, h: 10, lecon: 'robotique-2', texte: 'Un bras qui saisit un objet et rejoue les gestes enregistrés.', pieces: ['Arduino UNO', '4 servos MG90S', 'Structure imprimée ou en bois', 'Alimentation 5 V, 3 A', '4 potentiomètres'], etapes: ['Alimente les servos séparément, avec les GND reliés.', 'Commande un seul axe, puis les quatre.', 'Limite les angles dans le code pour protéger la structure.', 'Enregistre des positions dans un tableau.', 'Rejoue-les avec des mouvements progressifs.'] },
  { nom: 'Robot piloté par téléphone', p: 'robotique', niv: 3, h: 6, lecon: 'robotique-7', texte: 'La page web de l’ESP32 devient une manette.', pieces: ['ESP32', 'Châssis 2 roues', 'L298N', 'Piles'], etapes: ['Adapte la fonction moteurs() aux broches de l’ESP32.', 'Crée les routes avancer, gauche, droite, reculer et stop.', 'Dessine cinq gros boutons dans la page.', 'Arrête les moteurs si aucun ordre n’arrive pendant 1 s.'] }
];

const CARTES = [
  { nom: 'Arduino UNO R3', sim: 'uno', dessin: 'arduino', role: 'Apprendre et piloter des composants', puce: 'ATmega328P, 16 MHz', ram: '2 Ko', tension: '5 V', reseau: 'Aucun', langage: 'C++ (Arduino)', choisir: 'pour débuter, ou pour un montage simple et robuste.', eviter: 'il te faut du Wi-Fi, du son ou des images.' },
  { nom: 'ESP32 DevKit', sim: 'esp32', dessin: 'esp32', role: 'Objets connectés', puce: 'Xtensa double cœur, 240 MHz', ram: '520 Ko', tension: '3,3 V', reseau: 'Wi-Fi 2,4 GHz, Bluetooth', langage: 'C++ ou MicroPython', choisir: 'pour le Wi-Fi, le Bluetooth ou un projet sur batterie.', eviter: 'tes modules envoient du 5 V et tu n’as pas d’adaptateur.' },
  { nom: 'Raspberry Pi 5', sim: 'pi', dessin: 'raspberry', role: 'Ordinateur complet', puce: 'Cortex-A76 quatre cœurs, 2,4 GHz', ram: '1 à 16 Go selon version', tension: '3,3 V', reseau: 'Wi-Fi, Bluetooth, Ethernet', langage: 'Python et tout Linux', choisir: 'pour la caméra, l’IA, un serveur ou un écran.', eviter: 'le projet vit sur piles ou exige un temps réel strict.' },
  { nom: 'Raspberry Pi Pico W', sim: 'pico', dessin: 'esp32', role: 'Microcontrôleur en Python', puce: 'RP2040 double cœur, 133 MHz', ram: '264 Ko', tension: '3,3 V', reseau: 'Wi-Fi 2,4 GHz, Bluetooth', langage: 'MicroPython ou C++', choisir: 'pour programmer une petite carte en Python.', eviter: 'tu veux Linux : malgré son nom, ce n’est pas un ordinateur.' }
];

const GLOSSAIRE = [
  ['Actionneur', 'Composant qui agit sur le monde : moteur, servo, pompe, haut-parleur.'],
  ['ADC', 'Convertisseur analogique-numérique : il transforme une tension en nombre.'],
  ['Baud', 'Vitesse d’une liaison série. Les deux appareils doivent utiliser la même.'],
  ['Bibliothèque', 'Code déjà écrit qu’on ajoute à son programme pour utiliser un composant.'],
  ['Capteur', 'Composant qui mesure : lumière, distance, température, accélération.'],
  ['Encodeur', 'Capteur monté sur une roue ou un moteur, qui compte la rotation.'],
  ['GND', 'La masse, référence 0 V. Tous les modules d’un montage doivent la partager.'],
  ['GPIO', 'Broche d’usage général, configurable en entrée ou en sortie.'],
  ['I2C', 'Bus à deux fils (SDA, SCL) pour relier plusieurs modules, chacun avec son adresse.'],
  ['IMU', 'Centrale inertielle : accéléromètre et gyroscope, pour connaître l’inclinaison et la rotation.'],
  ['Interruption', 'Signal qui suspend le programme pour réagir immédiatement à un événement.'],
  ['LiDAR', 'Télémètre laser qui balaie l’espace pour dresser un plan des distances.'],
  ['Microcontrôleur', 'Puce qui réunit processeur, mémoire et broches, et exécute un seul programme.'],
  ['MOSFET', 'Transistor utilisé comme interrupteur pour commander une charge puissante.'],
  ['MQTT', 'Protocole léger où des objets publient des messages et s’abonnent à des sujets.'],
  ['PID', 'Correcteur qui combine l’erreur présente, passée et sa tendance.'],
  ['Pont en H', 'Circuit de quatre interrupteurs qui permet d’inverser le sens d’un moteur.'],
  ['Pull-up', 'Résistance qui maintient une entrée à l’état haut quand rien ne la commande.'],
  ['PWM', 'Signal allumé et éteint très vite, dont la proportion règle une puissance moyenne.'],
  ['ROS 2', 'Ensemble d’outils pour organiser le logiciel d’un robot en modules qui communiquent.'],
  ['SLAM', 'Technique par laquelle un robot dresse une carte tout en s’y localisant.'],
  ['SPI', 'Bus rapide à quatre fils, courant pour les écrans et les cartes SD.'],
  ['Téléverser', 'Envoyer le programme compilé de l’ordinateur vers la carte.'],
  ['UART', 'Liaison série à deux fils (TX, RX) entre deux appareils.']
];
