# Atelier Robotique

Plateforme éducative en français pour apprendre Arduino, ESP32, Raspberry Pi et la robotique.

- 28 leçons : idée, matériel, branchements, code, défi et quiz
- un simulateur Arduino sur la page d'accueil
- 8 projets, un comparatif de cartes, 5 calculateurs et un glossaire

## Ouvrir le site

Ouvre `index.html` dans un navigateur. Il n'y a rien à installer ni à compiler.

## Mettre en ligne avec GitHub Pages

Dans le dépôt : **Settings > Pages**, source **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.

## Modifier le contenu

| Fichier | Contenu |
|---|---|
| `js/cours.js` | Leçons, projets, cartes et glossaire |
| `js/app.js` | Simulateur, navigation, quiz et calculateurs |
| `css/style.css` | Couleurs et mise en page |
| `index.html` | Structure des pages |

Pour ajouter une leçon, copie un bloc `{ ... }` dans `LECONS`, place-le dans son parcours et donne-lui un `id` unique (minuscules, chiffres et tirets).

## État des codes

Les codes Arduino et ESP32 compilent (ESP32 : paquet Espressif 3.3.13). Pour Python, seule la syntaxe a été vérifiée. Les montages n'ont pas encore été testés sur du matériel réel.

Débranche l'alimentation avant de modifier un câblage et ne travaille jamais sur le 230 V.
