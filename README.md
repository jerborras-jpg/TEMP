# HELPDESK STRIKE

Shoot them up vertical en français : un technicien du support informatique face aux usagers, en 31 niveaux.
Un seul fichier HTML, jouable sur iPhone (Safari) et sur ordinateur.

- **Jouer** : [`helpdesk-strike/index.html`](helpdesk-strike/index.html) (en ligne via GitHub Pages : la page d'accueil du site redirige vers le jeu).
- **Version** : fichier `helpdesk-strike/VERSION` (affichée sur l'écran d'accueil), historique dans `helpdesk-strike/CHANGELOG.md`.
- **Moteur** : `helpdesk-strike/src/engine.html`
- **Niveaux** : `helpdesk-strike/src/levels/` (documentation : `helpdesk-strike/src/LEVEL_API.md`)
- **Assembler le jeu** : `python3 helpdesk-strike/tools/build.py`
- **Tests (Playwright)** : `helpdesk-strike/tools/test_level.js`, `test_flow.js`, `test_rules.js`
- **Classement mensuel en ligne, contrôlé par le serveur** : `helpdesk-strike/server/scores.gs` (Google Apps Script + Google Sheets ; installation et règles anti-triche en tête du fichier). L'URL du script se met dans `SCORE_API` (`src/engine.html`). Sans URL, le tableau reste sur l'appareil.
  - Chaque niveau terminé est validé par le serveur (ordre, durée minimale, plafond de score, temps réel cohérent avec le temps de jeu) ; score officiel = somme des niveaux validés ; nom réservé à un appareil ; alertes « à vérifier » ; colonne Décision « exclu » ; menu « Gagnants du mois ».
  - Tests : `node tools/test_server.js` (règles et tentatives de triche, script réel), `node tools/test_online.js index.html <dossier>` (jeu + script réel).

# FABRICE, LA VENTE

Plates-formes 2D comique : Fabrice, commercial IT à trottinette, doit doubler son chiffre en 5 trimestres (300 écrans).
- **Jouer** : [`fabrice-la-vente/index.html`](fabrice-la-vente/index.html) — en ligne : https://jerborras-jpg.github.io/TEMP/fabrice-la-vente/
- Détails : `fabrice-la-vente/README.md`

# Fabrice — Le commercial augmenté (v0.1 Arcade Edition)

Course arcade à trottinette : 3 missions, 4 contrats par mission, Fabrice version bionique.
- **Jouer** : [`fabrice-augmente/index.html`](fabrice-augmente/index.html) — en ligne : https://jerborras-jpg.github.io/TEMP/fabrice-augmente/
