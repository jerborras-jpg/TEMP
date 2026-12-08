# HELPDESK TOWER

Jeu de plateformes à échelles (genre arcade des années 80), original, en français, dans l'univers de HELPDESK STRIKE.
Un seul fichier HTML, jouable sur iPhone (Safari, joystick + bouton SAUT) et sur ordinateur (flèches/ZQSD + Espace).

## Commandes
- **iPhone** : joystick à gauche (marcher, monter/descendre les échelles), bouton jaune **SAUT**, pause et son entre les deux.
- **Ordinateur** : flèches ou ZQSD, **Espace** (ou Entrée) pour sauter, **P** pour la pause.
- **Jetpack de dépannage** (bonus posé sur l'open space, le service courrier et la baie de brassage) : après un saut,
  **garder SAUT (ou Espace) appuyé** en l'air pour planer et monter un peu (pas jusqu'à l'étage du dessus) ; en tombant
  d'un bord, le garder appuyé freine la chute. 5 s de poussée (jauge « JET » dans le bandeau), perdu au premier coup.
- **Décor interactif** : sauter contre un distributeur (snacks, machine à affranchir, écran de supervision) le cogne ;
  passer devant une lampe, une sonnette, un interrupteur, un bouton d'appel ou la clim l'actionne.

- **Jouer** : `helpdesk-climb/index.html` — en ligne : https://jerborras-jpg.github.io/TEMP/helpdesk-climb/
- **Source** : `src/game.html` (moteur, étages dans `STAGES`, personnages dans `HEROES`)
- **Assembler** : `python3 helpdesk-climb/tools/build.py` (intègre les photos de `src/faces/`, la version et la date)
- **Test** : `node tools/test_game.js index.html <dossier>` (depuis `helpdesk-climb/`) ; robot d'équilibrage : `node tools/test_bot.js index.html <dossier>` (`ONLY=d` pour la seule mise en page iPhone)
- **Historique** : `CHANGELOG.md`
