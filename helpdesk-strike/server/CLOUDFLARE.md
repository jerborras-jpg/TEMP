# Classement en ligne sur Cloudflare (sans Google, sans stockage sur les appareils)

Les scores sont enregistrés dans une base de données **Cloudflare D1** et contrôlés par un petit
programme serveur (**Cloudflare Worker**) : `server/cloudflare-worker.js`.
Les règles anti-triche sont les mêmes que la version Google (`server/scores.gs`) et le jeu n'a besoin
que de l'adresse du serveur. Le compte gratuit suffit largement (100 000 requêtes par jour).

Dès que l'adresse du serveur est renseignée dans le jeu, **aucun score n'est gardé sur le PC ou l'iPhone** :
le record, les scores par niveau, le classement et les niveaux en attente d'envoi restent en mémoire.
L'appareil ne retient que le nom du joueur, sa clé (qui lui réserve son nom), l'avion choisi,
les niveaux débloqués et le réglage du son.

## Installation (10 minutes, sur un ordinateur)

1. Créer un compte gratuit sur <https://dash.cloudflare.com/sign-up> (adresse e-mail + mot de passe).
2. **Base de données** : menu *Storage & Databases* › *D1 SQL Database* › *Create database*.
   Nom : `hds-scores` › *Create*. (Les tables sont créées automatiquement au premier appel.)
3. **Serveur** : menu *Compute (Workers)* › *Workers & Pages* › *Create* › *Create Worker*.
   Nom : `hds-scores` › *Deploy*. Puis *Edit code* : tout effacer, coller le contenu de
   `server/cloudflare-worker.js` › *Deploy*.
4. **Relier la base** : dans le worker › *Settings* › *Bindings* › *Add* › *D1 database* :
   nom de la variable **`DB`**, base `hds-scores` › *Deploy*.
5. **Mot de passe administrateur** : *Settings* › *Variables and Secrets* › *Add* › type *Secret* :
   nom **`ADMIN_KEY`**, valeur = un long mot de passe (au moins 16 caractères) › *Deploy*.
6. Copier l'adresse du worker, du type `https://hds-scores.<votre-compte>.workers.dev`.
   Vérification : l'ouvrir dans un navigateur doit afficher `{"ok":true,"month":…}`.
7. Envoyer cette adresse à Claude (ou la mettre dans `SCORE_API`, `src/engine.html`, puis
   `python3 tools/build.py`) et publier le jeu.

## Administration (gagnants du mois, parties suspectes)

Ouvrir `server/admin.html` (en ligne : `https://jerborras-jpg.github.io/TEMP/helpdesk-strike/server/admin.html`),
saisir l'adresse du serveur et le mot de passe `ADMIN_KEY`. Rien n'est enregistré sur l'appareil.

- **🥇 Gagnants du mois** / **Mois précédent** : meilleure partie de chaque joueur, avec les alertes.
- **Toutes les parties du mois** : détail niveau par niveau (score, durée, ennemis, avion), bouton
  **Exclure** / **Réintégrer**, export CSV pour Excel.
- **Libérer un nom** : si un joueur change de téléphone, il pourra reprendre son nom.

## Mise à jour du serveur

Après une modification de `server/cloudflare-worker.js` : *Edit code* › coller la nouvelle version › *Deploy*.
L'adresse et les données ne changent pas.

## Tests

```
node --no-warnings tools/test_worker.js                       # règles du serveur et tentatives de triche
HDS_SERVER=worker node --no-warnings tools/test_online.js index.html /tmp/online   # jeu + serveur
node --no-warnings tools/test_admin.js /tmp/admin             # page d'administration
```
