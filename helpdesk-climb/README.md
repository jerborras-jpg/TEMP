# HELPDESK TOWER

Jeu de plateformes à échelles (genre arcade des années 80), original, en français, dans l'univers de HELPDESK STRIKE.
Un seul fichier HTML, jouable sur iPhone (Safari, joystick + bouton SAUT) et sur ordinateur (flèches/ZQSD + Espace).

- **Jouer** : `helpdesk-climb/index.html` — en ligne : https://jerborras-jpg.github.io/TEMP/helpdesk-climb/
- **Source** : `src/game.html` (moteur, étages dans `STAGES`, personnages dans `HEROES`)
- **Assembler** : `python3 helpdesk-climb/tools/build.py` (intègre les photos de `helpdesk-strike/src/faces/`, la version et la date)
- **Test** : `node tools/test_game.js index.html <dossier>` (depuis `helpdesk-climb/`)
- **Historique** : `CHANGELOG.md`
