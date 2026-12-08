# HELPDESK QUEST

Jeu de plateformes à défilement horizontal, **original**, en français, dans l'univers de HELPDESK STRIKE et HELPDESK TOWER.
L'équipe du support informatique fait la tournée des sites de l'association pour rallumer les bornes Wi-Fi,
jusqu'à la salle serveur où l'attend le Bug Originel.

Version 1.2 : 8 niveaux (dont l'ascenseur de service à défilement vertical), 2 mini-boss, carte de la tournée avec
sauvegarde (« Continuer »), zones secrètes, 12 trophées, modes Stagiaire / Expert et générique de fin.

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
| Utiliser son arme (câble, agrafeuse, souris, clé USB, extincteur…) | ⚡ ACTION | X ou Maj |
| Changer d'arme (si plusieurs) | ⇄ | C |
| Jetpack (s'il est équipé) : monter / planer | garder SAUT appuyé en l'air | garder Espace, ↑ ou Z en l'air |
| Passer l'intro | ⏭ Passer ou toucher l'écran | Entrée ou Espace |
| Passer le générique / quitter la carte | ⏭ Passer / ▶ En route ! | Entrée ou Espace |
| Pause / son | ⏸ / 🔊 | P (ou Échap) / 🔊 |
