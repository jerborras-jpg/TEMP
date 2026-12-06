# HELPDESK TOWER : contexte pour reprendre le projet dans une nouvelle session

Jeu **indépendant** de HELPDESK STRIKE : tout ce qu'il utilise est dans `helpdesk-climb/`.
**Ne pas modifier `helpdesk-strike/`** (projet initial) en travaillant sur ce jeu.

## Le jeu
- Plateformes à échelles façon arcade années 80, **original** (pas de reprise de personnages, niveaux ou graphismes
  d'un jeu existant), en français, un seul fichier HTML pour iPhone Safari et ordinateur.
- Le Bug Originel au sommet de la tour retient le serveur de prod. 4 étages en boucle, de plus en plus rapides :
  open space (toners en pente), service courrier (tapis roulants, colis), monte-charges (cabines qui montent ou
  descendent, agrafeuses et écrans cathodiques qui rebondissent), baie de brassage (8 câbles à débrancher).
- Intro animée (« Lundi, 9h02 », passable) avant l'étage 1, scène de fin de semaine après la baie de brassage.
  Ce code est dans la section « AJOUTS » en fin de script de `src/game.html` (le 4e étage y est inséré dans `STAGES`).
- 7 techniciens jouables avec leur photo (`src/faces/<id>.jpg`, accord confirmé par l'utilisateur) et un atout chacun.
- Classement des 10 meilleures parties sur l'appareil (localStorage), pas de serveur.

## Règles
- Répondre en français. Humour uniquement sur la vie de bureau et l'informatique (mêmes interdits que HELPDESK STRIKE :
  jamais sur le handicap, les personnes accompagnées, l'âge, l'apparence, le genre, l'origine ; Martin et El Director
  toujours positifs). Emoji Unicode 13 maximum. Pas de marques ni de logos.
- Utiliser des sous-agents pour les tâches longues (exploration, tests, grosses modifications) afin d'économiser les tokens.
- Pas de pull request sans demande, ne pas committer `.claude/`.

## Code et mise en ligne
- `src/game.html` (étages dans `STAGES`, personnages dans `HEROES`) → `python3 helpdesk-climb/tools/build.py` → `index.html`.
- Test : `node tools/test_game.js index.html <dossier>` depuis `helpdesk-climb/`. Version : `VERSION`, historique : `CHANGELOG.md`.
- Branche `claude/arcade-game-it-support-mm31i1` ; en ligne : https://jerborras-jpg.github.io/TEMP/helpdesk-climb/
