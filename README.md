# HELPDESK STRIKE

Shoot them up vertical en français : un technicien du support informatique face aux usagers, en 21 niveaux.
Un seul fichier HTML, jouable sur iPhone (Safari) et sur ordinateur.

- **Jouer** : [`helpdesk-strike/index.html`](helpdesk-strike/index.html) (en ligne via GitHub Pages : la page d'accueil du site redirige vers le jeu).
- **Version** : fichier `helpdesk-strike/VERSION` (affichée sur l'écran d'accueil), historique dans `helpdesk-strike/CHANGELOG.md`.
- **Moteur** : `helpdesk-strike/src/engine.html`
- **Niveaux** : `helpdesk-strike/src/levels/` (documentation : `helpdesk-strike/src/LEVEL_API.md`)
- **Assembler le jeu** : `python3 helpdesk-strike/tools/build.py`
- **Tests (Playwright)** : `helpdesk-strike/tools/test_level.js`, `test_flow.js`, `test_rules.js`
- **Classement mensuel en ligne, contrôlé par le serveur** : `helpdesk-strike/server/scores.gs` (Google Apps Script + Google Sheets ; installation et règles anti-triche en tête du fichier). L'URL du script se met dans `SCORE_API` (`src/engine.html`). Sans URL, le tableau reste sur l'appareil.
  - Chaque niveau terminé est validé par le serveur (ordre, durée minimale, plafond de score, temps réel cohérent avec le temps de jeu) ; score officiel = somme des niveaux validés ; nom réservé à un appareil ; heures de bureau vérifiées à l'heure de Paris ; alertes « à vérifier » ; colonne Décision « exclu » ; menu « Gagnants du mois ».
  - Tests : `node tools/test_server.js` (règles et tentatives de triche, script réel), `node tools/test_online.js index.html <dossier>` (jeu + script réel).


# HELPDESK TOWER

Deuxième jeu : plateformes à échelles façon arcade des années 80, dans le même univers. Voir [`helpdesk-climb/README.md`](helpdesk-climb/README.md) — en ligne : https://jerborras-jpg.github.io/TEMP/helpdesk-climb/
