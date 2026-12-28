// secrets.h (à ne jamais publier)
#define WIFI_SSID "NomDeVotreReseau"
#define WIFI_MDP  "VotreMotDePasse"

// Range ce fichier dans le même dossier que ton programme, puis écris dans le programme :
//   #include "secrets.h"              tout en haut
//   WiFi.begin(WIFI_SSID, WIFI_MDP);  dans setup()
