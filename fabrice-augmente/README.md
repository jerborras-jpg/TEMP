# Fabrice — Le commercial augmenté

**Version 0.1 — Arcade Edition** · Jeu 2D · Pixel art · Style années 90

*L'homme qui valait trois milliards de contrats.*

Prototype jouable en HTML5, autonome : un seul fichier, sans installation ni serveur.

- **Jouer** : `index.html` — en ligne : https://jerborras-jpg.github.io/TEMP/fabrice-augmente/
- **Télécharger** : enregistrer `index.html` (il fonctionne hors ligne et peut être hébergé tel quel, par exemple sur Cloudflare Pages).

## Fonctionnalités
- Générique d'introduction présentant les augmentations bioniques (œil, bras, jambes, oreille), avec voix off.
- Fabrice dessiné d'après la planche de sprites (costume bleu marine, trottinette électrique noire et rouge).
- Déplacements en trottinette électrique, avec accélération et freinage.
- Décor urbain avec défilement en parallaxe (jour, coucher de soleil, nuit).
- Trois missions commerciales, chacune conclue par un rendez-vous client.
- Collecte de contrats (4 par mission), de billets et de cafés ; points d'expérience et niveau bionique.
- Obstacles à sauter (cônes, poubelles, nids-de-poule, barrières, portières, palettes) et ennemis volants (bugs, pop-ups) sous lesquels passer ; système de vies.
- Bruitages électroniques rétro et musiques chiptune originales.
- Cinématique finale humoristique.
- Commandes clavier et tactiles.

## Comment jouer
| Commande | Action |
|---|---|
| Flèche droite → | Accélérer |
| Flèche gauche ← | Freiner |
| Barre d'espace | Sauter (appui long = saut plus haut) |
| Boutons tactiles GAZ / FREIN / SAUT | Jouer sur smartphone (en paysage) |
| P / M | Pause / son |

Récupère quatre contrats par mission tout en évitant les obstacles, puis entre dans l'immeuble du client.

## Évolutions prévues (version 0.2)
Animations de Fabrice, nouveaux environnements, rendez-vous clients, négociations commerciales et pouvoirs bioniques.

## Technique
- Assembler : `python3 fabrice-augmente/tools/build.py` (code du jeu : `src/game.js`).
- Réutilise la base, les sprites, la police et l'audio de `fabrice-la-vente/src/`.
