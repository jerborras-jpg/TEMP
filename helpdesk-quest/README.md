# HELPDESK QUEST

Jeu de plateformes à défilement horizontal, **original**, en français, dans l'univers de HELPDESK STRIKE et HELPDESK TOWER.
L'équipe du support informatique fait la tournée des sites de l'association pour rallumer les bornes Wi-Fi,
jusqu'à la salle serveur où l'attend le Bug Originel.

Un seul fichier HTML (aucune ressource externe), jouable sur iPhone (Safari, portrait ou paysage) et sur ordinateur.

- **Jouer** : `helpdesk-quest/index.html` — en ligne (prévu) : https://jerborras-jpg.github.io/TEMP/helpdesk-quest/
- **Source** : `src/game.html` (moteur, niveaux dans `MAPS` / `LEVELS`, personnages dans `HEROES`)
- **Assembler** : `python3 helpdesk-quest/tools/build.py` (intègre les photos de `src/faces/`, la version et la date)
- **Tester** : `node tools/test_game.js index.html <dossier captures>` (depuis `helpdesk-quest/`)
- **Historique** : `CHANGELOG.md` — **contexte pour une nouvelle session** : `CONTEXTE.md`

## Commandes
| | iPhone | Ordinateur |
|---|---|---|
| Courir | ◀ ▶ | flèches ou Q / D (ZQSD) |
| Sauter (plus haut si on garde appuyé) | SAUT | Espace, ↑ ou Z |
| Lancer un câble RJ45 | ⚡ ACTION | X ou Maj |
| Pause / son | ⏸ / 🔊 | P (ou Échap) / 🔊 |
