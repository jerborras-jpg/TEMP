# HELPDESK STRIKE : contexte pour reprendre le projet dans une nouvelle session

À lire en premier par toute nouvelle session Claude qui travaille sur ce dépôt.

## Le jeu
- Shoot 'em up vertical **original**, en français, sur la vie d'un service support informatique.
  21 niveaux, intro animée (« Lundi, 7h43 »), hangar de choix d'avion, mode panique, rush, GLPI.
- Un seul fichier HTML (`index.html`), pensé d'abord pour **iPhone Safari**, aussi jouable sur ordinateur.
- Palette de l'association : prune `#973A73`, rose `#CC3366`, jaune `#FBC303`.

## Règles à respecter
- Répondre à l'utilisateur **en français**.
- Humour uniquement sur la vie de bureau et l'informatique. Jamais sur le handicap, les personnes
  accompagnées par l'association, les travailleurs d'ESAT, les résidents, l'intelligence, l'apparence
  physique, l'âge, le genre ou l'origine. Martin (le chef) et l'avion Martino : toujours positifs.
- Emoji compatibles iOS (Unicode 13 maximum).
- Pas de marques ni de logos (exception demandée : la mobylette de Dub's, marquée « 103 », sans logo).
- Pas de nom réel en dehors des surnoms de l'équipe et des prénoms donnés par l'utilisateur.
- Utiliser des sous-agents pour les tâches longues (exploration, tests, grosses modifications) afin d'économiser les tokens (demande de l'utilisateur du 06/12/2026).
- Ne pas committer de dossier `.claude/`. Pas de pull request sans demande.
- Ne jamais transmettre l'adresse e-mail de l'utilisateur à un service extérieur sans son accord.

## L'équipe (intro)
Les visages sont de vraies photos (avec l'accord de chaque personne, confirmé par l'utilisateur le 06/12/2026),
recadrées en 96 px dans `src/faces/<id>.jpg`, collées sur des corps cartoon.

| id | Étiquette | Rôle dans l'intro |
|---|---|---|
| `vet` | DOUDOU « solide depuis Win 95 » | seul au poste à 7h43, casque, téléphone à cadran, café |
| `net` | ROGERKOOL « toujours serviable » | arrive juste après, pull crème, câbles autour de lui |
| `dev` | DUB'S « rapide comme l'éclair » | arrive en coup de vent à 7h44, canette |
| `stag` | STAGIAIRE « plein d'énergie » | arrive à 7h44, badge « GILLIN », procédure à l'envers |
| `chef` | MARTIN « chef d'équipe · café XXL » | arrive à 9h00, casque, appelle El Director |
| `fran` | FRANCISCO « jamais à court d'idées » | arrive à 9h00, brosse à dents dans un gobelet |
| `dir` | EL DIRECTOR (sans bureau) | entre à 9h01 : « Messieurs… que la Fibre soit avec vous ! » puis « Aujourd'hui, on ferme tous les tickets ! On abat des bugs. Tous au hangar ! » |

Les avions portent aussi les surnoms : Martino (avion historique), Dub's (mobylette volante), Doudou, RogerKool,
El Director (4 satellites en orbite).

## Organisation du code
- `src/engine.html` : moteur (canvas 2D, largeur logique 480). Intro : section « INTRO » (`INTRO_TECHS`,
  `playIntro`, `introTech`, horloge, bulles, voix de synthèse).
- `src/levels/NN-*.js` : un fichier par niveau (API : `src/LEVEL_API.md`).
- `src/faces/*.jpg` : photos de l'équipe, intégrées par le build.
- `tools/build.py` : assemble `index.html` (niveaux, photos, version du fichier `VERSION`, date).
- Tests Playwright (`node tools/test_<nom>.js index.html <dossier>`) : intro, flow, rules, panic, glpi, rush,
  planes, satellites, online ; `node tools/test_server.js` pour le script Google.
- `CHANGELOG.md` : historique des versions.

## Mise en ligne
- **GitHub Pages** : https://jerborras-jpg.github.io/TEMP/ (sert la branche `claude/arcade-game-it-support-mm31i1`).
  C'est le lien à donner aux joueurs.
- **Artefact claude.ai** : https://claude.ai/artifact/M4LRaKQniYnkR6gLPfYTTx (slug `a26df98b-bd3f-4acb-aafa-b9887fb83bfb`).
  claude.ai bloque les appels vers Google : le classement n'y fonctionne pas.
- **Classement en ligne** : feuille Google « HELPDESK STRIKE - Scores » + script `server/scores.gs` déployé en
  Application Web ; son URL est dans `SCORE_API` (`src/engine.html`). Avec un serveur branché, aucun score n'est gardé
  sur l'appareil. Après une modification du script : Déployer › Gérer les déploiements › modifier › Nouvelle version.
  Parties refusées pendant les heures de bureau (8h–12h, 13h30–17h30, heure de Paris).

## Deuxième jeu : HELPDESK TOWER (`helpdesk-climb/`)
- Plateformes à échelles façon arcade années 80, **original** (pas de reprise de personnages, niveaux ou graphismes
  d'un jeu existant). Le Bug Originel au sommet, 3 étages en boucle (open space / service courrier / baie de brassage),
  7 techniciens avec leur photo (`helpdesk-strike/src/faces`) et un atout chacun. Scores sur l'appareil uniquement.
- `helpdesk-climb/src/game.html` → `python3 helpdesk-climb/tools/build.py` → `helpdesk-climb/index.html` ;
  test : `node tools/test_game.js index.html <dossier>` depuis `helpdesk-climb/`. Version : `helpdesk-climb/VERSION`.
- En ligne : https://jerborras-jpg.github.io/TEMP/helpdesk-climb/

## En attente / idées
- Retour de l'utilisateur sur la difficulté des niveaux 17, 20 et 21 sur un vrai iPhone.
- Retour sur la synchronisation des voix de l'intro sur iPhone.
