// Fiches gratuites à télécharger. Pour en ajouter une :
// 1. dépose l'image dans fiches/ et une version réduite (720 px) du même nom, en .jpg, dans fiches/apercus/
// 2. ajoute une ligne ci-dessous : fichier (avec son extension), titre, détail, et solution si c'est un défi
const FICHES = [
  { titre: 'Projets Arduino', intro: 'Câblage, schéma, code C++, programme en blocs et explication sur une seule page.', liste: [
    { fichier: 'projet-01-capteur-ultrasons.png', titre: '1. Détecter un obstacle', detail: 'Capteur à ultrasons HC-SR04 et LED. Débutant.' },
    { fichier: 'projet-02-temperature-alerte.png', titre: '2. Mesurer la température', detail: 'Capteur LM35 et LED d’alerte. Débutant.' },
    { fichier: 'projet-02b-temperature-moniteur.png', titre: '2 bis. Lire la température', detail: 'Capteur LM35 et moniteur série. Débutant.' },
    { fichier: 'projet-03-humidite-du-sol.png', titre: '3. Lire l’humidité du sol', detail: 'Sonde, module et moniteur série. Débutant.' },
    { fichier: 'projet-04-moteur-l298n.png', titre: '4. Piloter un moteur', detail: 'Module L298N, sens et vitesse. Intermédiaire.' },
    { fichier: 'projet-05-serrure-a-code.png', titre: '5. Serrure à code', detail: 'Clavier 4×4 et servomoteur. Intermédiaire.' },
    { fichier: 'projet-06-harpe-laser.png', titre: '6. Harpe laser', detail: 'Lasers, photorésistances et buzzer. Intermédiaire.' },
    { fichier: 'projet-07-afficheur-7-segments.png', titre: '7. Compter de 0 à 9', detail: 'Afficheur 7 segments. Débutant.' },
    { fichier: 'projet-08-capteur-de-son.png', titre: '8. Allumer une LED d’un clap', detail: 'Capteur de son et LED. Débutant.' },
    { fichier: 'projet-09-sapin-musical.png', titre: '9. Sapin de Noël musical', detail: 'Trois LED et un buzzer. Débutant.' }
  ] },
  { titre: 'Méthode', intro: 'Les bonnes habitudes pour programmer sans se perdre.', liste: [
    { fichier: 'methode-10-organiser-son-code.png', titre: '10. Bien organiser son code', detail: 'Les 6 zones d’un programme, en C++ et en blocs.' },
    { fichier: 'methode-11-bibliotheques.png', titre: '11. Les bibliothèques sans stress', detail: 'Installer, choisir et corriger les erreurs fréquentes.' }
  ] },
  { titre: 'Défis « Trouve l’erreur »', intro: 'Cherche d’abord, télécharge la solution ensuite.', liste: [
    { fichier: 'defi-02.jpg', titre: 'Défi 2', detail: 'La LED de la carte reste éteinte. Débutant.', solution: 'defi-02-solution.jpg' },
    { fichier: 'defi-03.jpg', titre: 'Défi 3', detail: 'Le code est correct, mais la LED ne s’allume jamais. Débutant.', solution: 'defi-03-solution.jpg' },
    { fichier: 'defi-04.jpg', titre: 'Défi 4', detail: 'Le bouton ne change rien. Intermédiaire.', solution: 'defi-04-solution.jpg' },
    { fichier: 'defi-05.jpg', titre: 'Défi 5', detail: 'Le moniteur n’affiche que des 0 et des 1. Intermédiaire.', solution: 'defi-05-solution.jpg' }
  ] },
  { titre: 'Drones', intro: 'Deux fiches de la série « Drones de A à Z ».', liste: [
    { fichier: 'drone-01-anatomie.png', titre: 'Drone 1. L’anatomie d’un drone', detail: 'Les pièces, les commandes et le principe du vol. Découverte.' },
    { fichier: 'drone-12-assemblage.png', titre: 'Drone 12. Assembler son premier drone', detail: 'Câblage, réglages et sécurité. Avancé.' }
  ] },
  { titre: 'In English', intro: 'La fiche 1 en anglais.', liste: [
    { fichier: 'sheet-01-ultrasonic-sensor-english.png', titre: '1. Detect an obstacle', detail: 'HC-SR04 ultrasonic sensor and LED. Beginner.' }
  ] }
];
