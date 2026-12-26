// Étape 1 : découvrir les codes de TA télécommande
#include <IRremote.hpp>

void setup() {
  Serial.begin(9600);
  IrReceiver.begin(5);   // récepteur IR sur D5
  Serial.println("Appuie sur une touche...");
}

void loop() {
  if (IrReceiver.decode()) {
    int code = IrReceiver.decodedIRData.command;
    Serial.print("Code de la touche : 0x");
    Serial.println(code, HEX);
    IrReceiver.resume();  // prêt pour la suivante
  }
}
