RTC_DATA_ATTR int reveils = 0;  // survit au sommeil profond

void setup() {
  Serial.begin(115200);
  reveils++;
  Serial.printf("Reveil numero %d\n", reveils);

  if (esp_sleep_get_wakeup_cause() == ESP_SLEEP_WAKEUP_TOUCHPAD)
    Serial.println("Reveille par un doigt !");

  // deux façons de se réveiller :
  esp_sleep_enable_timer_wakeup(10 * 1000000ULL); // dans 10 s
  touchSleepWakeUpEnable(T0, 40);                 // ou au toucher

  Serial.println("Bonne nuit...");
  Serial.flush();
  esp_deep_sleep_start();          // la suite n'est jamais lue
}

void loop() {}
