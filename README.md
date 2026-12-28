# Arduino à l’école

Plateforme éducative en français pour apprendre Arduino, ESP32, Raspberry Pi et la robotique.

- 28 leçons : idée, matériel, branchements, code, défi et quiz
- 5 simulateurs où l'élève écrit son code : Arduino UNO, ESP32, Raspberry Pi, Pico W et un robot
- 5 voitures robots (télécommandée, Bluetooth, suiveuse de ligne, évite les obstacles, tout-en-un) et un robot bonus, à câbler à l'écran puis à essayer avec leur code
- 19 fiches gratuites à télécharger, plus les solutions des défis
- une page pour les livres payants
- 8 projets, un comparatif de cartes, 5 calculateurs et un glossaire

## Ouvrir le site

Ouvre `index.html` dans un navigateur. Il n'y a rien à installer ni à compiler.

## Mettre en ligne avec GitHub Pages

Dans le dépôt : **Settings > Pages**, source **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.

## Modifier le contenu

| Fichier | Contenu |
|---|---|
| `js/cours.js` | Leçons, projets, cartes et glossaire |
| `js/livres.js` | Livres payants : titre, prix et lien d'achat |
| `js/robots-donnees.js` | Robots à construire : vidéo, matériel, plan de câblage et programmes |
| `js/robots.js` | Table de câblage et essai des robots |
| `js/codes-esp32.js` | Programmes du livre « Maîtriser l’ESP32 » (fichiers dans `codes/maitriser-esp32/`) |
| `codes/` | Programmes `.ino` à télécharger, identiques à ceux affichés sur le site |
| `js/fiches.js` | Fiches à télécharger (fichiers dans `fiches/`) |
| `js/simulateur.js` | Cartes virtuelles, exemples et robot |
| `js/moteur.js` | Interpréteur C++ Arduino et Python des simulateurs |
| `js/app.js` | Accueil, navigation, quiz et calculateurs |
| `css/style.css` | Couleurs et mise en page |
| `index.html` | Structure des pages |

Pour ajouter une leçon, copie un bloc `{ ... }` dans `LECONS`, place-le dans son parcours et donne-lui un `id` unique (minuscules, chiffres et tirets).

## Après une modification

Dans `index.html`, augmente le numéro `?v=3` du fichier modifié (`?v=4`, etc.). Les visiteurs reçoivent ainsi la nouvelle version tout de suite, au lieu d'une copie gardée par leur navigateur.

## Ajouter une fiche

Suis les deux étapes notées en haut de `js/fiches.js`. Pense aussi à refaire `fiches-arduino-a-l-ecole.pdf` et `.zip`, qui regroupent toutes les fiches.

## Ajouter un livre payant

Remplis un bloc dans `js/livres.js` avec le lien de ta page de paiement. Ne dépose jamais le PDF d'un livre payant dans ce dépôt : il est public.

## État des codes

Les codes Arduino et ESP32 compilent (ESP32 : paquet Espressif 3.3.13). Pour Python, seule la syntaxe a été vérifiée. Les montages n'ont pas encore été testés sur du matériel réel.

Débranche l'alimentation avant de modifier un câblage et ne travaille jamais sur le 230 V.
