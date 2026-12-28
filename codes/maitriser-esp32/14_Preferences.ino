#include <Preferences.h>
Preferences memoire;

void setup() {
  Serial.begin(115200);
  memoire.begin("ecole", false);        // un « tiroir » nommé ecole
  int n = memoire.getInt("demarrages", 0);  // 0 la 1re fois
  n = n + 1;
  memoire.putInt("demarrages", n);      // on range la valeur
  memoire.end();
  Serial.printf("Demarrage numero %d\n", n);
}

void loop() {}
