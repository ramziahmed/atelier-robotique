unsigned long debutAllumage = 0;
// dans la route /bascule, quand on allume :
  if (etatAllume) debutAllumage = millis();
// dans loop() :
  if (etatAllume && millis() - debutAllumage > 600000UL) {
    etatAllume = false;                  // 10 min écoulées
    digitalWrite(PIN_RELAIS, LOW);
  }
