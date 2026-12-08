# HELPDESK QUEST : contexte pour reprendre le projet dans une nouvelle session

Jeu **indépendant** : tout ce qu'il utilise est dans `helpdesk-quest/`.
**Ne jamais modifier `helpdesk-strike/`, `helpdesk-climb/` ni les fichiers à la racine du dépôt** en travaillant sur ce jeu.

## Le jeu
- Plateformes à défilement horizontal, **original** : seuls le genre et des mécaniques génériques sont repris (courir,
  sauter, écraser les ennemis, blocs à cogner par en dessous, objets qui donnent un pouvoir, fin de niveau, boss).
  Aucun personnage, objet, niveau, musique ou élément reconnaissable d'un jeu existant.
- Univers : le service support informatique de l'association. Méchant : le **Bug Originel** (scarabée violet/vert
  « 0x0 BAD ») et ses bugs « 404 ». Ennemis : bugs 404, souris sans fil, imprimantes qui crachent des feuilles,
  enveloppes de spam, câbles dénudés ; v1.2 : virus qui se dédouble, pop-up (sol / murs), rouleaux de câble, machines à
  café qui débordent, vidéoprojecteurs qui éblouissent, chaises à roulettes. Mini-boss (v1.2) : **Imprimante Géante**
  (fin de l'entrepôt) et **Spam-o-Tron** (fin de la salle de réunion). Objets : post-it, café, câble RJ45, badge admin, tasse « +1 vie ».
  Fin de niveau : borne Wi-Fi. Sauvegarde : disquette.
- Armes (v1.1, bouton ACTION, ⇄ / touche C pour changer) : câble RJ45, agrafeuse, souris boomerang, clé USB antivirus,
  extincteur à mousse, « Mise à jour générale » (ultime, usage unique). Coup reçu = arme en main perdue.
  Dégâts sur le boss plafonnés par un « pare-feu » (`hitBossW`).
- Intro animée (v1.1) avant le niveau 1 à chaque partie : `renderCine` / `updateCine` (mode `cine`), passable.
- 8 niveaux (v1.2) : open space, parking, entrepôt (+ Imprimante Géante), cafétéria (sol glissant), ascenseur de service
  (**défilement vertical**, la caméra ne fait que monter), salle de réunion (+ Spam-o-Tron), toit, salle serveur (boss).
- Entre deux niveaux : **carte de la tournée** (overlay `#ovMap`, SVG généré par `mapSvg()`, positions `MAPN`).
  Progression sauvegardée à chaque début de niveau et sur la carte (`hdq_prog`) ; « Continuer » sur l'écran titre.
- Zones secrètes (faux plafonds, gaines techniques), 12 trophées (`TROPHIES`, `unlock(id)`, notification `#toast`,
  page `#ovTrophies`), modes **Stagiaire** (5 vies, ennemis ×0,75 via `G.esp`) / **Expert** (3 vies), générique de fin
  (`renderCredits`, `CREW` : photos, surnoms, devises ; Martin et El Director en tête) puis score final.
- Palette de l'association : prune `#973A73`, rose `#CC3366`, jaune `#FBC303`.

- v1.3 : **jetpack de dépannage** (`JET`, `giveJet`, `dropJet`, `jetStep`, `drawJetpack` ; tuiles `j` jetpack posé,
  `h` ticket « ? » qui le cache ; coupé en arène via `jetBlocked()`), trophée `vol` ; décors de fond et éléments
  interactifs par niveau (affiches, post-its, PNJ, distributeurs, lampes…), sans effet sur la difficulté.

## L'équipe jouable
Vraies photos (accord confirmé par l'utilisateur), dans `src/faces/<id>.jpg`, collées en cercle sur un corps cartoon.

| id | Nom | Étiquette | Atout |
|---|---|---|---|
| `vet` | DOUDOU | solide depuis Win 95 | +1 vie au départ |
| `net` | ROGERKOOL | toujours serviable | commence (et repart) avec un café |
| `dev` | DUB'S | rapide comme l'éclair | court plus vite |
| `stag` | STAGIAIRE | plein d'énergie | saute plus haut |
| `chef` | MARTIN | chef d'équipe · café XXL | un café donne directement le câble RJ45 |
| `fran` | FRANCISCO | jamais à court d'idées | les post-it comptent double |
| `dir` | EL DIRECTOR | que la Fibre soit avec lui | câbles en fibre : traversent les ennemis |

## Règles à respecter
- Tout en français (jeu, documents, réponses à l'utilisateur).
- Humour uniquement sur la vie de bureau et l'informatique. Jamais sur le handicap, les personnes accompagnées par
  l'association, les travailleurs d'ESAT, les résidents, l'intelligence, l'apparence physique, l'âge, le genre ou l'origine.
- Martin (le chef) et El Director : toujours présentés positivement.
- Emoji Unicode 13 maximum (compatibilité iOS). Pas de marques ni de logos.
- Pas de nom réel en dehors des surnoms de l'équipe.
- Ne jamais modifier les autres projets (`helpdesk-strike/`, `helpdesk-climb/`) ni la racine du dépôt.
- Pas de pull request sans demande ; ne pas committer `.claude/`.
- Utiliser des sous-agents pour les tâches longues (exploration, tests, grosses modifications) afin d'économiser les tokens.

## Organisation du code (`src/game.html`)
- `HEROES` : personnages. `MAPS` : niveaux en tableaux de chaînes (15 lignes, plus pour un niveau vertical ; une tuile
  = 16 px ; **légende complète juste au-dessus**, entre `// MAPS-BEGIN` et `// MAPS-END`, éditable à la main).
  `LEVELS` : nom, nom court (carte), thème, temps, musique. `THEMES` : couleurs des tuiles par thème.
  Niveau : `L.w`, `L.h`, `L.H` (hauteur en px), `L.vert` ; caméra `camX` / `camY`. Tuiles spéciales : `ONEWAY`
  (traversables par dessous), `FAKE` (factices des zones secrètes), `SLIPPERY`, objets posés `ITEMS`.
- Boss : `mkBoss(kind)` avec `kind` = `bug` / `printer` / `spam` ; IA `aiPrinter`, `aiSpam` (le Bug dans `updateBoss`) ;
  un mini-boss battu appelle `levelClear(kind)`, le Bug Originel `victory()` puis le générique.
- Moteur : canvas 2D, hauteur logique 240 px, largeur logique 300 à 520 px selon l'écran (`fit()`), pas fixe de 1/120 s.
  Collisions par tuiles (`moveBody`), saut à hauteur variable, coyote time, tampon de saut.
  Décor statique pré-rendu en morceaux (`drawStatic`), blocs et objets dessinés à chaque image.
- Son : `sfx` (bruitages et jingles planifiés sur l'horloge audio) et `SONGS` (musiques originales nommées : une par
  niveau + boss qui accélère + badge admin + intro ; séquenceur WebAudio, bus musique plus bas que les bruitages, écho
  au parking). Voix de l'intro : `speechSynthesis` fr-FR, facultative.
- Armes : `WEAPONS` (munitions, dégâts boss), `G.arms` / `G.wsel`, `weaponStep`, `updateProjs` (champ `k` du projectile).
  Tickets d'armes dans les cartes : `Y` agrafeuse, `R` souris, `U` clé USB, `F` extincteur ; `u` mise à jour générale.
- Scores : `localStorage` (`hdq_scores` avec le mode, `hdq_name`, `hdq_hero`, `hdq_snd` ; v1.2 : `hdq_prog`,
  `hdq_trophies`, `hdq_secrets`, `hdq_diff`), toujours via `store()` (try/catch).
- Hooks de test : `window.__hdq` (`state()`, `keys`, `goLevel(n)`, `skipIntro()`, `setGod()`, `setSpeed()`,
  `setPower()`, `HOOK.onStep` appelé à chaque pas de simulation ; v1.1 : `skipCine()`, `cineAt(t)`, `giveWeapon(k)`,
  `setWeapon(k)`, `spawn(type, dx)`, `theme()` ; `state()` donne aussi `theme`, `weapon`, `arms` ; v1.2 : `moveBody`,
  `heroStats`, `platPos` (pour simuler les sauts), `zones()`, `spawnAt(type, x, y, props)`, `TRO`, `unlock(id)`,
  `setDiff(d)`, `showMap(from)`, `leaveMap()` ; `state()` donne `diff`, `secrets`, `dazzle`, `vert`, `camY`, `trophies`).

## Commandes
- Assembler : `python3 helpdesk-quest/tools/build.py` → `helpdesk-quest/index.html` (photos en base64, version, date).
- Tester (Playwright déjà installé) : depuis `helpdesk-quest/`, `node tools/test_game.js index.html <dossier captures>`.
  iPhone 13 portrait et paysage + ordinateur (`ONLY=Ordinateur` pour une seule config) ; un robot (invincible, il
  rebondit au fond des trous, il grimpe dans l'ascenseur) finit les 8 niveaux et bat les 3 boss ; un 2e robot traverse
  le parking SANS invincibilité en simulant ses sauts (nacelles mobiles) ; carte, sauvegarde, trophées, générique.
- Version : `VERSION` ; historique : `CHANGELOG.md`.

## Mise en ligne
- URL prévue : https://jerborras-jpg.github.io/TEMP/helpdesk-quest/
