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
- v1.3 : **jetpack de dépannage** et décor animé + accessoires interactifs, dans la section « AJOUTS 1.3 » en fin de
  script (`JET`, `jetStep`, `DECOR`, `PROPS`, `drawDecor`, `extrasUpdate`). Règle d'équilibre : montée limitée à
  `JET.rise` (56 px) au-dessus du point d'envol, jamais d'étage gagné sans échelle ; pas de jetpack sur les monte-charges.
  Hooks de test : `__hdt.jet`, `giveJet()`, `props`, `propUse(i)`. Robot d'équilibrage : `tools/test_bot.js`.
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
