# HELPDESK STRIKE

Shoot them up vertical en français : un technicien du support informatique face aux usagers, en 11 niveaux.
Un seul fichier HTML, jouable sur iPhone (Safari) et sur ordinateur.

- **Jouer** : [`helpdesk-strike/index.html`](helpdesk-strike/index.html) (en ligne via GitHub Pages : la page d'accueil du site redirige vers le jeu).
- **Moteur** : `helpdesk-strike/src/engine.html`
- **Niveaux** : `helpdesk-strike/src/levels/` (documentation : `helpdesk-strike/src/LEVEL_API.md`)
- **Assembler le jeu** : `python3 helpdesk-strike/tools/build.py`
- **Tests (Playwright)** : `helpdesk-strike/tools/test_level.js`, `test_flow.js`, `test_rules.js`
- **Tableau des scores en ligne** : `helpdesk-strike/server/scores.gs` (Google Apps Script + Google Sheets, mode d'installation en tête du fichier). L'URL du script se met dans `SCORE_API` (`src/engine.html`). Sans URL, le tableau reste sur l'appareil. Test : `tools/test_online.js`.
