# FABRICE, LA VENTE — contrat d'interfaces (à respecter à la lettre)

Jeu de plates-formes 2D vue latérale, original, hommage au genre « ramasser / empiler / lancer des objets » des
jeux d'action-plateforme PC des années 90. Aucun personnage, décor, musique ou niveau d'un jeu existant n'est repris.
Un seul fichier `index.html` (aucun serveur, aucune ressource externe, aucune police web, aucun CDN), jouable dans
Safari iPhone (paysage, boutons tactiles) et sur ordinateur (clavier). Tout le texte affiché est en français.

## Assemblage
`python3 fabrice-la-vente/tools/build.py` concatène, dans cet ordre, à l'intérieur d'un seul `<script>` de
`src/shell.html` (à la place du marqueur `/*__GAME_JS__*/`) :

| fichier | propriétaire | fournit |
|---|---|---|
| `src/00_base.js`   | intégrateur | `G` (espace de noms), constantes, utilitaires, `G.Input`, bus d'événements, `G.state` |
| `src/10_sprites.js`| agent SPRITES | `G.Sprites` (tout le pixel art, dessiné par code), `G.Font` (police bitmap) |
| `src/20_audio.js`  | agent AUDIO | `G.Audio` (musiques chiptune, bruitages, ambiances, voix off) |
| `src/30_levels.js` | agent NIVEAUX | `G.Levels`, `G.Dialogs` (les 5 niveaux, ~300 écrans, et tous les textes/dialogues) |
| `src/40_game.js`   | agent GAMEPLAY | `G.Game` (physique, héros, objets, ennemis, caméra, HUD) |
| `src/50_ui.js`     | agent UI | `G.Scenes` (titre, intro, dialogues, client, bilan, boutique, mot de passe, scores) |
| `src/90_main.js`   | intégrateur | démarrage, boucle principale |

Chaque fichier est un simple script (pas de modules ES, pas d'`import`), écrit en ES2019 compatible Safari iOS 14+,
qui ajoute ses objets à `window.G` (déjà créé par `00_base.js`). Aucun fichier ne doit exécuter de logique de jeu
au chargement : seulement définir des choses. Les appels croisés se font à l'exécution, jamais au chargement.
Chaque agent peut tester son fichier seul avec un petit harnais à lui (dans le bloc-notes), mais ne modifie QUE
son fichier.

## Écran, coordonnées
- Résolution logique : `G.W = 416`, `G.H = 224` (paysage). Tuile : `G.T = 16` px. Un « écran » = 26 tuiles de large,
  14 tuiles de haut. Le canvas logique est agrandi par CSS en `image-rendering: pixelated`.
- `ctx.imageSmoothingEnabled = false` partout. Tout le rendu se fait dans `G.ctx` (416×224).
- Coordonnées monde en pixels, y vers le bas. Caméra : `G.Game.camX`, `G.Game.camY` (le niveau fait 14 tuiles de
  haut donc `camY` vaut 0 ; le prévoir quand même).
- **Ancrage de tous les sprites d'entités : bas-centre** (x = centre horizontal, y = bas de la boîte de collision),
  en coordonnées ÉCRAN (déjà caméra soustraite, arrondies à l'entier).
- Temps : `dt` en secondes ; la boucle principale appelle `update(dt)` à pas fixe 1/60 s.

## `G` de base (00_base.js)
```
G.W, G.H, G.T, G.canvas, G.ctx
G.clamp(v,a,b), G.lerp(a,b,t), G.rnd(a,b) (Math.random), G.rng(seed) -> fonction() dans [0,1) déterministe
G.aabb(a,b) -> bool   (objets {x,y,w,h} : x,y = coin haut-gauche)
G.on(nom, fn), G.off(nom, fn), G.emit(nom, data)          // bus d'événements
G.Input.down(k) / G.Input.pressed(k) / G.Input.released(k) // k ∈ 'left','right','up','down','jump','throw','start','A','B','C'
G.Input.any()        // vrai si une touche/un bouton vient d'être pressé cette image
G.Input.endFrame()   // appelé par la boucle principale après update
G.Input.setMode(m)   // 'game' (pavé + SAUT + LANCER) | 'menu' (pavé + boutons A B C + OK) : change les boutons tactiles affichés
G.isTouch            // vrai sur écran tactile
G.fmtF(n)            // "1 250 000 F" (francs, espaces fines insécables)
G.state              // état de la partie (voir plus bas), recréé par G.newGame()
G.newGame()
G.save(), G.load()   // localStorage 'fabrice_vente_v1' (options + meilleurs scores)
G.store              // { muted:false, scores:[{name,total,cred,title,date}] } persistant
```
Clavier : flèches / ZQSD / WASD = directions ('up' = flèche haut, Z, W) ; **Espace ou K = SAUT** ;
**X, J ou Maj = LANCER/RAMASSER** ; Entrée = 'start' ; touches 1/2/3 = 'A'/'B'/'C' ; Échap ou P = pause (émet 'pause').
Tactile (mode 'game') : flèche gauche, flèche droite, flèche bas à gauche ; boutons « SAUT » et « LANCER » à droite ;
bouton pause en haut. Mode 'menu' : boutons A, B, C et OK (OK = 'start' ET 'jump').

### `G.state` (une partie)
```
{
  level: 0..4,            // index du niveau courant
  name: '',               // saisi en fin de partie
  money: 0,               // francs cumulés sur toute la partie (ventes signées + billets ramassés validés)
  levelMoney: 0,          // francs ramassés pendant le niveau en cours (remis à 0 au début de chaque niveau)
  clients: 0,             // clients signés au total
  levelClients: 0,
  meetingsAvoided: 0,     // réunions évitées au total
  levelMeetingsAvoided: 0,
  cred: 50,               // crédit de crédibilité 0..100 (0 = licencié = fin de partie)
  lives: 3,
  health: 3, maxHealth: 3,// « batterie » du PC portable, cœurs du HUD
  suit: 'navy',           // 'navy' (tenue de référence) | 'white' (costard ; la boutique peut changer)
  upgrades: { speed:0, ruse:0, bonus:0, armor:0 }, // achetés en boutique (voir UI)
  flags: {},              // drapeaux libres posés par les dialogues
  history: []             // par niveau : {level, sale, signed, quota, money, clients, meetings, cred}
}
```

## G.Sprites (10_sprites.js) — tout dessiné en code (canvas hors-écran mis en cache au `init()`)
```
G.Sprites.init()                                   // construit les caches ; appelé une fois au démarrage
G.Sprites.drawPlayer(ctx, x, y, o)                 // o = {anim, frame, facing:1|-1, suit:'white'|'navy', blink:bool}
     anim ∈ 'idle','ride','jump','fall','carry_idle','carry_ride','carry_jump','throw','hurt','dead','crouch','win'
     frame = compteur entier qui avance (~10 par seconde) ; le sprite gère le modulo.
G.Sprites.drawEnemy(ctx, kind, x, y, o)            // o = {frame, facing, state:'walk'|'attack'|'hurt'|'stun'|'dead'}
G.Sprites.drawItem(ctx, kind, x, y, o)             // objets portables 16×16 et ramassables, o = {frame}
G.Sprites.drawProjectile(ctx, kind, x, y, o)       // o = {frame, facing}
G.Sprites.drawNPC(ctx, kind, x, y, o)              // o = {frame, facing, state}
G.Sprites.drawTile(ctx, id, sx, sy, theme, tx, ty) // sx,sy = coin haut-gauche écran ; tx,ty = coordonnées tuile (variation)
G.Sprites.drawBackground(ctx, theme, camX, camY)   // remplit tout l'écran 416×224, parallaxe 2-3 plans
G.Sprites.drawFX(ctx, kind, x, y, o)               // effets : 'dust','stars','spark','smoke','confetti','explosion','splash','paperstorm','poof','fist'
                                                   //   o = {t: 0..1 progression, frame}
G.Sprites.drawProp(ctx, kind, x, y, o)             // décor animé non-collisionnel : 'door' (o.t = ouverture 0..1),
                                                   //   'slide_screen','meeting_table','ticket_pile' (o.t = hauteur 0..1),'coffee_machine','plant','watercooler'
G.Sprites.portrait(key) -> HTMLCanvasElement 48×48 // 'fabrice','fabrice_tired','fabrice_happy','fabrice_angry',
                                                   // 'client1'..'client5','manager','intern','director','narrator','colleague'
G.Sprites.drawIcon(ctx, name, x, y)                // 8×8 : 'heart','heart_empty','franc','contract','cred','life','meeting','clock'
G.Sprites.drawLogo(ctx, x, y, scale)               // logo titre « FABRICE, LA VENTE » centré en x
G.Font.draw(ctx, text, x, y, o)                    // police bitmap 5×7 avec accents français, ç, œ, €, F, ponctuation
     o = {color:'#fff', align:'left'|'center'|'right', scale:1|2|3, shadow:'#000'|null, maxWidth}
G.Font.measure(text, scale) -> largeur px
G.Font.wrap(text, maxWidth, scale) -> [lignes]
G.Font.lineHeight(scale) -> px (9*scale)
```
Thèmes (`theme`) : `'openspace'`, `'datacenter'`, `'firewall'`, `'cloud'`, `'board'`.

### Tuiles (identifiants dans `level.tiles`)
| id | nom | collision |
|---|---|---|
| 0 | vide | aucune |
| 1 | sol plein (dalle, faux plancher, béton…) | solide |
| 2 | bloc/mur (rack, bureau, brique de pare-feu…) | solide |
| 3 | plate-forme traversable (étagère, chemin de câbles) | solide seulement par le dessus |
| 4 | danger (câbles dénudés qui crépitent, braises de pare-feu, agrafes) | non solide, blesse au contact |
| 5 | fosse mortelle (marée de tickets Jira, flaque de cloud, broyeur) — seulement sur la rangée du bas | non solide, tue |
| 6 | décor de fond (fenêtre, affiche, voyant) | aucune |
| 7 | tremplin (ventilateur, pouf, trampoline à slides) | solide, propulse vers le haut |
| 8 | tapis roulant vers la gauche | solide, entraîne |
| 9 | tapis roulant vers la droite | solide, entraîne |

### Ennemis (`kind`), boîtes de collision (largeur × hauteur en px)
| kind | taille | comportement (géré par GAMEPLAY) |
|---|---|---|
| `bug` | 14×12 | insecte-bug à pattes, marche, fait demi-tour aux bords et murs |
| `popup` | 16×14 | fenêtre pop-up volante en sinusoïde, fonce sur le héros quand il est proche |
| `spammer` | 16×20 | boîte mail sur pattes, immobile, crache des `spam` toutes les 2 s |
| `cloud` | 24×14 | petit nuage qui survole le héros et lâche des `raindrop` |
| `cable` | 16×8 | câble-serpent qui rampe et bondit |
| `manager` | 14×28 | manager en cravate qui charge quand il voit le héros ; 2 coups |
| `intern` | 14×26 | stagiaire qui jette des `ticket` en cloche ; 1 coup (il s'enfuit en pleurant, pas de mort) |
| `firewall` | 28×32 | pare-feu géant (mur de briques à visage) qui avance lentement et bloque ; 4 coups |
| `printer` | 18×16 | imprimante enragée qui saute et crache des `paper` |
Projectiles : `spam` 8×6 (enveloppe), `raindrop` 3×6, `ticket` 8×8, `paper` 8×6, `thrown` (objet lancé : voir items).
Aucun sang, aucun gore : un ennemi vaincu fait « pouf », s'envole, s'aplatit en carton ou part en fumée.

### Objets portables (`item`, toujours 16×16, empilables, lançables)
`crate` (carton d'archives), `server` (lame de serveur, lourde : lancée plus bas), `printer_box` (imprimante éteinte),
`coffee_machine`, `chair` (chaise de bureau à roulettes, roule après lancer), `binder` (classeur), `tower` (unité
centrale). Rendu par `drawItem`.
### Ramassables (`pickup`)
`franc` 10×8 (billet de francs, +500 F), `franc_bundle` 12×10 (liasse, +5 000 F), `contract` 10×12 (contrat signé :
+1 client, +2 crédibilité), `coffee` 8×10 (café : +1 batterie), `life` 12×12 (trottinette dorée : +1 vie),
`badge` 10×10 (badge visiteur : +5 crédibilité). Rendu par `drawItem` (mêmes `kind`).
### PNJ (`npc`) : `client1`..`client5` (14×30, le client de fin de niveau assis à son bureau ou debout), `colleague`
(14×28), `director` (14×30), `intern_drowning` (pour la scène du stagiaire noyé dans les tickets),
`manager_slide` (manager devant son slide, peut exploser), `brawlers` (nuage de bagarre de réunion, 48×32).
### Divers : `checkpoint` (machine à café de point de contrôle, 12×24, o.state 'off'|'on') et `goal`
(porte du bureau du client, 24×40) — rendus par `drawProp(ctx,'checkpoint'|'goal',x,y,o)`.

## G.Audio (20_audio.js) — WebAudio uniquement, tout synthétisé, aucune ressource
Musique : compositions ORIGINALES chiptune « fiesta franchouillarde années 90 ». Ne PAS reproduire la mélodie d'une
chanson existante (droits d'auteur). Le joueur peut fournir son propre MP3 (ex. le thème qu'il aime) via
`G.Audio.setCustomTheme(url)` : il remplace alors les pistes 'title','fiesta','victory' et 'summary'.
```
G.Audio.setCustomTheme(url|null) // url = objet URL d'un fichier audio choisi par le joueur (<input type=file> géré par l'UI)
G.Audio.unlock()            // à appeler sur le premier geste (touchend/keydown) ; idempotent ; iOS : reprendre le contexte
G.Audio.playMusic(track)    // 'title','intro','level1'..'level5','client','summary','shop','gameover','victory','fiesta'
G.Audio.stopMusic()
G.Audio.sfx(name, o)        // voir liste ci-dessous ; o = {vol, pitch}
G.Audio.setAmbience(theme)  // boucle d'ambiance douce par thème ('openspace','datacenter','firewall','cloud','board', null)
G.Audio.speak(text, o)      // voix off grave française (speechSynthesis fr-FR, pitch bas) ; o = {onend, rate, pitch}
G.Audio.stopSpeak()
G.Audio.setMuted(b), G.Audio.muted
```
SFX : `jump`,`land`,`pickup`,`drop`,`throw`,`hit`,`enemy_die`,`hurt`,`death`,`franc`,`bundle`,`contract`,`coffee`,
`life`,`checkpoint`,`spam`,`door_slam`,`explosion`,`punch`,`brawl`,`splash`,`bounce`,`popup`,`rain`,`zap`,`fan`,
`printer`,`keyboard`,`phone`,`select`,`confirm`,`cancel`,`blip` (texte qui défile),`cash` (vente signée),
`refuse`,`powerup`,`buy`,`stamp`,`whoosh`,`crowd_laugh`,`scooter` (petit vrombissement, appelé quand on accélère).

## G.Levels / G.Dialogs (30_levels.js)
```
G.Levels.count === 5
G.Levels.get(i) -> niveau (construit une seule fois, mis en cache)
niveau = {
  index, theme, name:'Q1 — L'Open Space', subtitle, product:'Messagerie',   // produit vendu dans ce niveau
  quota: 300000,                 // objectif trimestriel en francs pour CE niveau
  password: 'TROTT',             // mot de passe façon années 90 (5-6 lettres majuscules) qui mène à CE niveau
  width, height:14,              // en tuiles ; width = 60 écrans × 26 = 1560
  screens: 60,
  tiles: Uint8Array(width*height), // tiles[ty*width + tx]
  spawn: {x, y},                 // pixels, bas-centre des pieds
  entities: [ ... ],             // voir ci-dessous
  music:'level1', ambience: theme,
  clientDialog: 'client_q1',     // dialogue de la confrontation finale
  introDialog: 'intro_q1',       // petit briefing du manager au début du niveau (facultatif)
  client: {name:'M. Gérard Plouc', company:'Plouc & Fils Transports', portrait:'client1', npc:'client1'},
  sfxSet: [...]                  // bruitages d'ambiance ponctuels joués au hasard par GAMEPLAY (ex. 'phone','keyboard')
}
entité = {type, kind, x, y, ...}  // x,y : bas-centre en pixels monde
  {type:'enemy', kind}            {type:'item', kind}          {type:'pickup', kind}
  {type:'npc', kind, dialog}      // parler = toucher le PNJ en appuyant sur 'up' (ou contact pour les gags)
  {type:'checkpoint'}             {type:'goal'}                 // goal = porte du bureau du client, dernier écran
  {type:'trigger', w, h, fx, dialog, once:true} // zone invisible (x,y bas-centre, w×h) : gag scripté
       fx ∈ 'door'(porte dans la figure), 'tickets'(stagiaire noyé), 'explode'(manager explose devant son slide),
            'brawl'(réunion qui tourne au pugilat), 'spamstorm'(averse de spam), 'rain'(le cloud pleut), 'popupwall'(mur de pop-ups),
            'meeting'(invitation à une réunion : l'éviter = +1 réunion évitée), null
```
Règles de conception des niveaux (le héros, réglé par GAMEPLAY, sait faire ça au minimum) : saut vertical ≥ 4 tuiles
(64 px), saut en longueur ≥ 6 tuiles à pleine vitesse ; il porte 1 objet au-dessus de la tête ; les objets posés
sont des blocs solides de 16×16 et s'empilent : un passage qui exige d'empiler doit fournir les objets juste avant.
Les fosses font au plus 5 tuiles. Le sol de départ de chaque écran doit être atteignable depuis l'écran précédent.
Rangée 13 = rangée du bas ; laisser les rangées 0-1 vides (HUD).

### Dialogues
```
G.Dialogs[id] = { start:'n1', nodes:{ n1:{ speaker:'Fabrice', portrait:'fabrice', text:'...',
   next:'n2' | null,                                  // si pas de choix
   choices:[ {key:'A', text:'...', next:'n3'|null, cond:{...}|undefined, effects:{...}|undefined}, B, C ] } } }
cond    : { minLevelMoneyRatio: 1.0 }   // levelMoney >= quota*ratio      { maxLevelMoneyRatio: 0.99 }
          { minCred: 40 }  { upgrade:'ruse' } (upgrades.ruse>0)  { flag:'nom' }  { notFlag:'nom' }
          Un choix dont la condition est fausse est affiché grisé « (verrouillé) » et ne peut pas être choisi.
effects : { money:+n, cred:+n, clients:+n, meetings:+n, health:-1, flag:'nom',
            sale: n | 'quota' | 'levelMoney*1.2',   // vente signée : montant ajouté (fin de niveau uniquement)
            refuse:true,                          // le client refuse (fin de niveau)
            sfx:'cash', fx:'door'|'explode'|... }  // fx : joué par l'UI dans l'encart du dialogue
```
Texte : phrases courtes (fenêtre de 3-4 lignes de ~44 caractères), humour franchouillard années 90, absurde IT,
trash assumé mais jamais gore, jamais vulgaire au-delà d'un « nom d'un chien de serveur ! ».
**Règle du quota** : à la fin du niveau, `vente = montant de l'effet sale` (multiplié par `1 + 0.1*upgrades.bonus`
par l'UI) ; quota atteint si `levelMoney + vente >= quota`. Les billets ramassés (`levelMoney`) sont « la prospection » :
un bon joueur en ramasse 50-70 % du quota ; la vente honnête (accessible si `minLevelMoneyRatio` ~0.5) comble le reste.
Le dialogue client DOIT proposer, quand le quota n'est pas atteint, au moins deux choix de ruse (bluff, remise
« exceptionnelle », invitation au golf, démo PowerPoint animée verrouillée par `upgrade:'ruse'`, etc.) qui peuvent
réussir ou échouer selon `minCred`, et aboutir à `sale` ou `refuse`.

## G.Game (40_game.js)
```
G.Game.load(levelIndex)    // (re)construit l'état du niveau depuis G.Levels.get(i) ; héros au spawn/au checkpoint
G.Game.update(dt)          // ne fait rien si G.Game.paused
G.Game.render(ctx)         // décor + tuiles + entités + FX + HUD
G.Game.paused = false
G.Game.camX, G.Game.camY
G.Game.applyEffects(effects) // effets d'un choix de dialogue pendant le jeu (money→levelMoney, cred, health, meetings...)
G.Game.playFX(fx, x, y)    // lance un effet visuel scripté
```
Événements émis (via `G.emit`) : `'dialog'` {id, then} (l'UI ouvre la fenêtre, met `G.Game.paused=true`, puis
la remet à false à la fin) ; `'goal'` {} (le héros entre chez le client : l'UI enchaîne sur la confrontation) ;
`'death'` {lives} (après l'animation de mort ; si lives===0 → l'UI affiche la fin de partie, sinon
`G.Game.respawn()`) ; `'fired'` {} (crédibilité tombée à 0).
HUD (dessiné par GAMEPLAY, rangées 0-1) : batterie (cœurs), vies, francs du niveau / quota (barre), crédibilité,
écran courant `n/60`.

## G.Scenes (50_ui.js)
```
G.Scenes.go(name, params)  // 'title','intro','levelcard','play','client','summary','shop','password','gameover','scores','ending'
G.Scenes.update(dt), G.Scenes.render(ctx)
G.Scenes.current
```
L'UI possède : écran titre (Nouvelle partie / Mot de passe / Scores / Son), intro cinématique, carte de niveau,
fenêtres de dialogue pixel avec choix A/B/C (par-dessus le jeu), confrontation client, bilan de fin de niveau (fond
bleu nuit), boutique, saisie de mot de passe, fin de partie (saisie du nom, tableau des scores), pause.
