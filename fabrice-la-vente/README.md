# FABRICE, LA VENTE

Jeu de plates-formes 2D comique en vue latérale, en français : Fabrice, 58 ans, commercial IT à trottinette, doit
doubler son chiffre en cinq trimestres (cinq niveaux de 60 écrans, soit 300 écrans). Il ramasse, empile et lance des
objets sur les bugs, les pop-ups, les pare-feu géants et les managers, puis affronte le client en fin de niveau.

- **Jouer** : `index.html` (un seul fichier, aucun serveur). iPhone en paysage : flèches à gauche, **SAUT** et
  **LANCER** à droite ; pause et son en haut à gauche. Ordinateur : flèches/ZQSD, Espace = saut, X = lancer/ramasser,
  ▼ + X = poser un objet (pour empiler), ▲ + X = lancer vers le haut, Entrée = valider, 1/2/3 = choix A/B/C, P = pause, M = son.
- **Mots de passe** des trimestres : affichés dans chaque bilan de fin de niveau.
- **Musique perso** : écran titre → « Musique perso (MP3) » pour jouer son propre morceau à la place du thème.
- **Assembler** : `python3 fabrice-la-vente/tools/build.py` (concatène `src/*.js` dans `src/shell.html`).
- **Architecture** : voir `CONTRACT.md` (base, sprites, audio, niveaux, gameplay, interface).
