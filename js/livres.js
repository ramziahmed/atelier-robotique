// Tes livres payants. Ajoute un bloc par livre dans la liste ci-dessous, sur ce modèle :
//
//  { titre: 'Titre du livre',
//    description: 'Deux phrases sur ce que le lecteur saura faire.',
//    prix: '15 €',                          // facultatif : sur Amazon, il peut changer
//    details: 'PDF, 120 pages',             // facultatif
//    couverture: 'images/mon-livre.jpg',    // facultatif : sans image, une couverture est dessinée
//    parcours: 'arduino',                   // arduino, esp32, raspberry ou robotique : choisit la couleur
//    dessin: 'arduino',                     // facultatif : autre dessin pour la couverture
//    extrait: 'https://...',                // facultatif : lien vers quelques pages gratuites
//    codes: '#codes-esp32',                 // facultatif : page du site qui donne les programmes du livre
//    acheter: 'https://...' },              // page de vente du livre
//
// Plusieurs boutiques : acheter: [['Amazon France', 'https://...'], ['Amazon Canada', 'https://...']]
//
// IMPORTANT : ne mets jamais le PDF d'un livre payant dans ce dépôt. Il est public,
// tout le monde pourrait le télécharger. Dépose-le chez ton service de vente.
const LIVRES = [
  { titre: 'Voitures robots : Arduino, mBlock et C++',
    description: '5 robots à construire et à programmer pas à pas : télécommandé, Bluetooth, suiveur de ligne, évite-obstacles et tout-en-un. Avec le câblage dessiné broche par broche, le code C++ expliqué ligne par ligne, le même programme en blocs mBlock, des défis et un quiz.',
    details: 'Par Ramzi Ahmed. Collection « Arduino à l’école », édition complète. Pour débutants. Livre Kindle en français.',
    couverture: 'images/voitures-robots.jpg',
    parcours: 'robotique',
    acheter: [['Amazon France', 'https://www.amazon.fr/dp/B0HY11R91S'], ['Amazon Canada', 'https://www.amazon.ca/dp/B0HY11R91S']] },
  { titre: 'Arduino à l’école : niveau intermédiaire',
    description: 'Projets connectés et multitâche : millis(), interruptions, I2C, Bluetooth, RFID et NeoPixel, puis 3 grands projets : suiveur de ligne, station météo et voiture Bluetooth. Avec schémas en couleur, défis à 3 niveaux et quiz corrigés.',
    details: 'Par Ramzi Ahmed. Collection « Arduino à l’école », tome 2. Dès 12 ans. Livre Kindle en français.',
    couverture: 'images/niveau-intermediaire.jpg',
    parcours: 'arduino',
    acheter: [['Amazon France', 'https://www.amazon.fr/dp/B0HTSLYYGZ'], ['Amazon Canada', 'https://www.amazon.ca/dp/B0HTSLYYGZ']] },
  { titre: '101 capteurs pour Arduino',
    description: 'Le guide illustré, étape par étape, pour brancher, coder et comprendre. Chacun des 101 capteurs, du plus simple au plus avancé, a sa fiche de 2 pages : explication simple, câblage en image, code C++ commenté, le même programme en blocs et un défi.',
    details: 'Par Ramzi Ahmed. Collection « Arduino à l’école », tome 5. Livre Kindle en français.',
    couverture: 'images/101-capteurs.jpg',
    parcours: 'arduino',
    acheter: [['Amazon France', 'https://www.amazon.fr/dp/B0HX48ZYHL'], ['Amazon Canada', 'https://www.amazon.ca/dp/B0HX48ZYHL']] },
  { titre: '51 actionneurs pour Arduino',
    description: 'Le guide illustré pour éclairer, afficher, sonner et faire bouger tes montages. Chacun des 51 actionneurs a sa fiche de 2 pages : explication simple, câblage en image, code C++ commenté, le même programme en blocs et un défi.',
    details: 'Par Ramzi Ahmed. Collection « Arduino à l’école », tome 6. Livre Kindle en français.',
    couverture: 'images/51-actionneurs.jpg',
    parcours: 'robotique',
    acheter: [['Amazon France', 'https://www.amazon.fr/dp/B0HX2DHDZ3'], ['Amazon Canada', 'https://www.amazon.ca/dp/B0HX2DHDZ3']] },
  { titre: 'Maîtriser l’ESP32',
    description: 'De l’Arduino UNO à tes premiers objets connectés : Wi-Fi, serveur web, Bluetooth et BLE, capteurs, écran OLED, broches tactiles et sommeil profond. Avec 3 projets complets (station météo, interrupteur et alarme connectés), le câblage dessiné, le code C++ expliqué, les programmes en blocs et des défis corrigés.',
    details: 'Par Ramzi Ahmed. Collection « Arduino à l’école », niveau intermédiaire. 89 pages.',
    couverture: 'images/maitriser-esp32.jpg',
    parcours: 'esp32',
    codes: '#codes-esp32',
    acheter: '' }
];
