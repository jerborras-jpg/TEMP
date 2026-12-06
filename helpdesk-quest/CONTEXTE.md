# HELPDESK QUEST : contexte pour reprendre le projet dans une nouvelle session

Jeu **indépendant** : tout ce qu'il utilise est dans `helpdesk-quest/`.
**Ne jamais modifier `helpdesk-strike/`, `helpdesk-climb/` ni les fichiers à la racine du dépôt** en travaillant sur ce jeu.

## Le jeu
- Plateformes à défilement horizontal, **original** : seuls le genre et des mécaniques génériques sont repris (courir,
  sauter, écraser les ennemis, blocs à cogner par en dessous, objets qui donnent un pouvoir, fin de niveau, boss).
  Aucun personnage, objet, niveau, musique ou élément reconnaissable d'un jeu existant.
- Univers : le service support informatique de l'association. Méchant : le **Bug Originel** (scarabée violet/vert
  « 0x0 BAD ») et ses bugs « 404 ». Ennemis : bugs 404, souris sans fil, imprimantes qui crachent des feuilles,
  enveloppes de spam, câbles dénudés. Objets : post-it, café, câble RJ45, badge admin, tasse « +1 vie ».
  Fin de niveau : borne Wi-Fi. Sauvegarde : disquette.
- Armes (v1.1, bouton ACTION, ⇄ / touche C pour changer) : câble RJ45, agrafeuse, souris boomerang, clé USB antivirus,
  extincteur à mousse, « Mise à jour générale » (ultime, usage unique). Coup reçu = arme en main perdue.
  Dégâts sur le boss plafonnés par un « pare-feu » (`hitBossW`).
- Intro animée (v1.1) avant le niveau 1 à chaque partie : `renderCine` / `updateCine` (mode `cine`), passable.
- 5 niveaux : open space, parking, entrepôt, toit, salle serveur (boss).
- Palette de l'association : prune `#973A73`, rose `#CC3366`, jaune `#FBC303`.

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
- `HEROES` : personnages. `MAPS` : niveaux en tableaux de 15 chaînes (une tuile = 16 px ; légende juste au-dessus).
  `LEVELS` : nom, thème, temps, musique. `THEMES` : couleurs des tuiles par thème.
- Moteur : canvas 2D, hauteur logique 240 px, largeur logique 300 à 520 px selon l'écran (`fit()`), pas fixe de 1/120 s.
  Collisions par tuiles (`moveBody`), saut à hauteur variable, coyote time, tampon de saut.
  Décor statique pré-rendu en morceaux (`drawStatic`), blocs et objets dessinés à chaque image.
- Son : `sfx` (bruitages et jingles planifiés sur l'horloge audio) et `SONGS` (musiques originales nommées : une par
  niveau + boss qui accélère + badge admin + intro ; séquenceur WebAudio, bus musique plus bas que les bruitages, écho
  au parking). Voix de l'intro : `speechSynthesis` fr-FR, facultative.
- Armes : `WEAPONS` (munitions, dégâts boss), `G.arms` / `G.wsel`, `weaponStep`, `updateProjs` (champ `k` du projectile).
  Tickets d'armes dans les cartes : `Y` agrafeuse, `R` souris, `U` clé USB, `F` extincteur ; `u` mise à jour générale.
- Scores : `localStorage` (`hdq_scores`, `hdq_name`, `hdq_hero`, `hdq_snd`), toujours dans des try/catch.
- Hooks de test : `window.__hdq` (`state()`, `keys`, `goLevel(n)`, `skipIntro()`, `setGod()`, `setSpeed()`,
  `setPower()`, `HOOK.onStep` appelé à chaque pas de simulation ; v1.1 : `skipCine()`, `cineAt(t)`, `giveWeapon(k)`,
  `setWeapon(k)`, `spawn(type, dx)`, `theme()` ; `state()` donne aussi `theme`, `weapon`, `arms`).

## Commandes
- Assembler : `python3 helpdesk-quest/tools/build.py` → `helpdesk-quest/index.html` (photos en base64, version, date).
- Tester (Playwright déjà installé) : depuis `helpdesk-quest/`, `node tools/test_game.js index.html <dossier captures>`.
  iPhone 13 portrait et paysage + ordinateur ; un robot (invincible, il rebondit au fond des trous) finit chaque niveau
  et bat le boss.
- Version : `VERSION` ; historique : `CHANGELOG.md`.

## Mise en ligne
- URL prévue : https://jerborras-jpg.github.io/TEMP/helpdesk-quest/
