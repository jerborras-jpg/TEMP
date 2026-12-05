# HELPDESK STRIKE: writing a level

A level is **one JavaScript file**, `src/levels/NN-slug.js` (NN = two digits, 02…11), containing a single
`HDS.registerLevel({...})` call. `tools/build.py` inlines it into the single HTML file, wrapped in its own `<script>` + IIFE + `'use strict'`.
**Reference model:** `src/levels/01-lundi-open-space.js` (read it first).

Strict rules:
- Never write `</script` anywhere in the file (strings included).
- No `import`, no network, no external images: only emoji, canvas and Web Audio.
- Plain ES2019 (Safari iOS 14+): no `?.=`, no `#private`, no top-level `await`.
- All on-screen text is in **French**, with proper accents.
- The engine handles: player, shots, shield, bombs, bonuses, HUD, menus, scores, boss warning, end-of-level report. **Never modify `src/engine.html`.**

## Structure of the definition

```js
HDS.registerLevel({
  id: 2,                                  // = the number in the file name
  name: "Titre affiché",                  // short (≤ 45 characters), shown on the report and in the score email
  clock: { day: 'LUN', from: 13*60+30, to: 17*60 },   // HUD clock (minutes), advances until the boss
  bossAt: 92,                             // game second when the boss arrives (85–100). Alert at bossAt-4.
  scrollSpeed: 55,                        // optional (background scroll speed, 40–80)
  bg: { ... },                            // background, see below
  music: 'level' | 'boss' | 'title' | {track},   bossMusic: same,
  enemies: { key: {...} },                // optional: enemy types specific to the level (added to the base types)
  attacks: { name(e, api) {...} },        // optional: custom enemy attacks
  patterns: { name(e, dt, api) {...} },   // optional: custom trajectories
  killLines: ['...'],                     // optional: floating phrases when an enemy dies (level flavor)
  script(api) { ... },                    // the timeline (required)
  onUpdate(dt, api) { ... },              // optional, called every frame during play
  warning: ['⚠ TITRE ⚠', 'sous-titre'],   // banner 4 s before the boss
  boss: { ... },                          // required, see below
  report: { headline, rows: [[label, valeur] ×3], stars: 1-5, quote },   // end-of-level report
});
```

## Panic before the boss: `panic` (optional)

About 14 s before the boss (until the alert at `bossAt-4`), phones ring all over the screen and users shout
(bubble + speech synthesis voice in French, a different pitch per user). The engine handles everything; the level only provides its lines:

```js
panic: {
  lines: ["C'est pour le 4 !", 'Le micro ne marche pas !'],   // level-specific lines (mixed with "Ça marche pas !", "Vite !"…)
  rings: ['bell', 'desk', 'mobile', 'dtmf', 'busy', 'fax', 'notif', 'vibrate', 'hold'],  // available sounds
  lead: 14,          // optional: duration of the panic before the boss (seconds)
  people: ['👩‍💼'],  // optional: emojis of the people shouting
},
// panic: false  -> no panic in this level
```
Short lines (under 45 characters), no emoji in the text (it is read aloud). Same content rules as everywhere else.

**Boss rush** (automatic): from the start of the panic window until `bossAt`, the background scroll (and the falling
sheets) accelerates up to ×2.7 `scrollSpeed` with speed lines at the edges, and the master volume rises up to +40 %;
both ease back to normal within 2 s after the boss arrives. With `panic: false` the rush still starts 14 s before the boss.

## Timeline: `script(api)`

Called once at level start. Schedule everything with `at(seconds, fn)`; the boss arrives on its own at `bossAt`.
Make waves from 0.3 s to ~85 s, about **one event every 2–4 s**, with an increasing difficulty curve,
3–4 humorous `banner()` calls spaced out (time of day + a funny situation), and a few guaranteed bonuses through `drop`.

| function | effect |
|---|---|
| `at(t, fn)` | runs `fn` at game second `t` |
| `after(dt, fn)` | runs `fn` `dt` seconds from now |
| `banner(title, sub, col?, dur?)` | big central banner (title in Anton, subtitle in Fuzzy Bubbles); ≤ 34 characters per line, otherwise it's cut |
| `spawn(type, x, y, pattern, opts)` | one enemy. `x` 0–480, `y` negative = above the screen. Returns the enemy |
| `line(type, n, pattern, opts)` | n enemies spread across the width |
| `vform(type, n, pattern, opts)` | V formation |
| `stream(type, n, side, y, gap, pattern, opts)` | n enemies one after another; `side` = 'L', 'R' (enter from the side at height y) or 'T' (top, random x) |
| `loopWave(type, n, side)` | n enemies doing a loop |

**Base trajectories (pattern):** `down`, `sine`, `swoop` (horizontal crossing, for stream L/R), `dive` (comes down to `ty`, pauses, then charges the player),
`hover` (comes down to `ty`, sways for `stay` s, then leaves), `kamikaze` (homes in on the player), `loop`.
**Useful opts:** `vy` (vertical speed, default 110), `ty` (stop height, e.g. 140–220), `stay`, `drop` (guaranteed bonus:
`'weapon'` 🔧, `'coffee'` ☕, `'battery'` 🔋, `'bomb'` 💣, `'life'` 🍕, `'glpi'` 🗃️ front barrier that closes enemy bullets as tickets for 10 s;
the engine already drops one GLPI around the middle of every level), `say` (forced speech bubble), `dir`, `stagger`.
Recommended: 2–3 `drop: 'weapon'` and at least one `'life'` per level.

**Base enemy types** (usable as-is): `stagiaire` (2 HP, emails), `compta` (3 HP, tickets), `manager` (7 HP, calls),
`accueil` (16 HP, sturdy, print storm), `urgent` (1 HP, no shot, use with kamikaze), `commercial` (4 HP, homing USB keys).

## Level-specific enemies: `enemies`

```js
enemies: {
  formateur: { name: 'Le Formateur', em: '🧑‍🏫', hp: 5, size: 44, score: 250, col: '#CC3366',
    atk: 'slides',          // name from L.attacks or a base attack ('email','ticket','phone','printer','usb'), or a function(e, api), or null
    cd: [1.8, 2.6],         // random delay between two shots (s)
    say: ['« Vous voyez mon écran ? »', '...'],   // random bubbles (30% chance on appearance; sayChance to change it)
    kill: ['Formation validée ✔'],  // phrases when it dies (otherwise generic phrases)
    prop: '📽️',             // optional: small emoji held at its side
    tough: true,            // optional: resists the shield
    noChair: false,         // true = no flying office chair
    spin: 0,                // emoji rotation speed
    voice: 1,               // pitch of the "blabla" (0.6 low … 1.5 high)
    onDeath(e, api) {},     // optional
    draw(ctx, e, api) {},   // optional: replaces the drawing completely (ctx in logical pixels, centered on e.x,e.y if you translate)
  },
}
```
`hp`: 1–3 for small ones, 4–8 for medium, 12–20 for "tanks". `size`: 34–56. `score` ≈ 50 × hp + 50.
**Each level must have 3 to 5 of its own enemy types** (it can mix in 1–2 base types if it fits the story).

## Custom attacks: `attacks`

```js
attacks: {
  slides(e, api) {   // e = the enemy that shoots
    api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.5, 170, '📊', 22);
    api.SFX.mail();
  },
}
```
Tools: `eShot(x, y, angle, speed, emoji, size=22, {spin, homing})` (one projectile, returns it),
`fan(x, y, centerAngle, n, spread, speed, emoji, size, opts)`, `aim(x, y)` = angle towards the player, `Math.PI/2` = straight down.
Speeds: 110 (slow) to 260 (fast). Keep projectiles **readable** (emoji 18–24 px), no more than 9 per volley for regular enemies.
**Every enemy projectile is blocked by the SentinelOne shield**: thematically they are tickets, calls, emails, requests…

## Background: `bg`

The background is a 1440 px tall canvas that loops: 6 rows × 240 px, 2 blocks per row (left x=12, right x=292, each block ~176 × 220).
A central 80 px corridor (x 200–280) unless `corridor: false`.

```js
bg: {
  floor: '#FAF5F7', floorAlt: '#F3E5EE',   // checkerboard floor (48 px), keep it light and pale!
  corridor: '#FFF4CF', line: '#FBC303',    // or corridor: false
  plan: [['salle','i'], ['_','projo'], ...],   // 6 rows of 2 keys
  props: {                                  // custom blocks: function (g, x, y, h)
    salle(g, x, y, h) {                     // g = 2D context, (x,y) = top-left corner of the 176×220 block
      g.fillStyle = '#fff'; h.rr(x, y + 10, 176, 200, 10); g.fill();
      h.em('📽️', x + 88, y + 100, 30);    // emoji
      h.label('SALLE DE FORMATION', x + 88, y + 26, h.C.prune, 10);   // small UI text
      for (let i = 0; i < 3; i++) h.desk(x + 4 + i * 30, y + 120, false);   // h.R() = seeded random 0..1
    },
  },
  signs: [['TEXTE', y, couleur?], ...],     // labels in the central corridor (y 0–1440)
}
```
Built-in keys: `i` office island, `m` meeting room, `s` server room, `c` coffee machine, `p` printer, `_` empty.
Helpers `h`: `g, R, C, TAU, em(ch,x,y,size), label(s,x,y,col,size), desk(x,y,flip)` (78×48 desk with chair), `island, meeting, serverRoom, coffee, printer` (x,y), `rr(x,y,w,h,r)`, fonts `F_UI, F_TITLE, F_FUN`.
**Each level must have at least 3 custom props** that tell its place (training room, workshop, laundry, plenary hall…).
Stay in the art direction: white / very pale backgrounds, prune/pink/yellow accents, 2–3 px outlines, soft shadows `rgba(51,51,51,.1)`.

## Boss: `boss`

```js
boss: {
  name: 'NOM EN MAJUSCULES',          // shown above the health bar
  quote: '« réplique culte »',        // optional
  intro: ['NOM', 'sous-titre drôle'], // banner on arrival
  firstSay: 'Première réplique…',
  hp: 420,                            // the engine scales it with the level index; aim for 380–600
  y: 140,                             // optional: cruising height
  look: {                             // customization of the default drawing (office-ship 264 px wide)
    body: '#6E2754', trim: '#FBC303', seat: '#CC3366', seatLine: '#973A73',
    turret: '🖨️', turretBg: '#CC3366',  props: ['☎️', '🏆'],  tie: '#FBC303' | null,
    heads: ['😤','😡','🤯'],          // head for phases 1, 2, 3
    dead: '😵',
    screen: ['texte p1', 'texte p2', 'texte p3'],   // little screen under the boss (≤ 18 characters)
    screenBg: ['#fff','#fff','#2F6FE0'], screenFg: ['#CC3366','#CC3366','#fff'],
  },
  draw(ctx, b, api) {},               // OPTIONAL: full custom drawing (ctx already translated to the boss center). Then also set hit.
  hit: { w: 125, top: 55, bottom: 75 },   // hitbox (half-width, top, bottom) if the drawing differs
                                       // the engine keeps the boss on screen: x stays in [0.9·w, 480 − 0.9·w] (also during the beam)
  turrets: [[-100, 16], [100, 16]],    // shot origins for from:'turrets' / 'aimed'
  mouthY: 50,
  move(b, dt, api) {},                 // optional: custom movement (otherwise sway)
  says: ['réplique', ...],              // 6–8 lines, said at random every 6–9 s
  phaseLines: [null, ['PHASE 2', 'sous-titre', 'réplique'], ['PHASE 3', 'sous-titre', 'réplique']],
  phases: [ [attack, ...], [attack, ...], [attack, ...] ],   // phase 1 (100–66 %), 2 (66–33 %), 3 (< 33 %)
  summon: { type: 'stagiaire', from: 2, every: [7, 5], pattern: ['down', 'kamikaze'], offsets: [-100, 100] },
  deathSay: 'Réplique de défaite',
  clear: ['INCIDENT CLOS ✔', 'sous-titre drôle'],
  bonus: 20000,
}
```
**Boss attacks** (objects, played in a loop within each phase; `cd` = delay before the next one):
- `{ type:'fan', em, n:7, spread:1.0, speed:170, size, aimed:true, spin, homing, cd, sfx, say }`
- `{ type:'burst', em, n:4, gap:0.13, speed:260, cd }`: aimed volley
- `{ type:'spiral', em, dur:1.6, rate:0.07, step:0.33, arms:2, speed:150, cd }`
- `{ type:'ring', em, n:16, speed:130, from:'turrets'|undefined, cd }`
- `{ type:'rain', em, n:10, speed:160, cd }`: rain from the top of the screen
- `{ type:'aimed', em, speed:200, cd }`: one shot from each turret
- `{ type:'summon', enemy, pattern, offsets, cd }`
- `{ type:'beam', label:'TEXTE DU RAYON', em, say, warn:1.1, fire:1.3, cd }`: vertical beam that follows the player (the signature attack)
- `{ type:'custom', fn(b, api) { ...; return cdSeconds; } }`
`sfx` = name of an `api.SFX` sound: `mail, ticket, ring, printer, usb, boom, alarm, whoosh, blocked, coin, grumble`.
Progression: phase 1 easy (2–3 attacks), phase 2 denser, phase 3 frantic with the signature attack. Each boss must have
**its own personality and at least one original attack** (custom, a themed beam, a pattern specific to its story).

## Music (optional)

`music` / `bossMusic` take `'level'`, `'boss'`, `'title'` or a custom track:
```js
music: { bpm: 140, swing: 0,
  lead: api.N(`E5 . G5 . ...`),          // ⚠ in the definition, use HDS.api.N (api is not defined outside script)
  bass: HDS.api.N(`A2 . A3 . ...`),
  arp: HDS.api.riff(['A4','F4','C5','G4'], [0,7,12,7]).map((n,i) => i % 4 === 2 ? n : null),   // or null
  drums: HDS.api.Dr(`k . h . s . h k k . h . s . h h`),   // k kick, s snare, h hat, '.' rest, combinable 'kh'
  leadType: 'square', leadVol: 0.07, bassType: 'triangle', bassVol: 0.3, arpType: 'square', arpVol: 0.035 }
```
16 steps per bar; `lead`, `bass`, `arp`, `drums` must have lengths that are multiples of 16 (lead = reference loop length, typically 64 steps = 4 bars).
Notes like `C5`, `F#4`, `Bb3`; `.` = rest. Keep the volumes of the example (otherwise it saturates). Optional but appreciated: a level theme.

## Full `api`

`W` (480), `H` (640–1040, depends on the phone), `C` (colors: jaune, rose, prune, pale, texte, prune2), `TAU`, `rand(a,b)`, `pick(arr)`, `clamp`,
`hexA(hex, alpha)`, `player` ({x,y,lives,weapon,shield,bombs…}), `boss`, `time` (level time), `enemies`, `bullets`,
`at, after, banner, spawn, line, vform, stream, loopWave, eShot, fan, aim, explosion(x,y,n,col), sparkle(x,y,col,n), floater(x,y,text,col,size),
dropPickup(x,y,type), damageEnemy(e,n), hurtPlayer(), bossSay(s), say(enemy, text, dur), addScore(n), shake(v)`,
`SFX` (sounds), `emoji(ch,x,y,size,rot)` and `txt(s,x,y,size,col,{align,stroke})` to draw on the main ctx, `rr(x,y,w,h,r)`, `drawBubble`.

## Humor and content

- Gentle, warm humor about **office life and IT** (users who never restart, "it doesn't work",
  sticky-note passwords, Reply All, printers, impossible deadlines…). The support tech is the hero; users are lovable, never stupid.
- **Forbidden**: any joke about disability, the people supported by the association, ESAT workers, residents,
  intelligence, illness, physical appearance, politics, religion. No real names except **Martin** (support colleague,
  always shown as friendly and competent, even when overwhelmed). No real brands other than NinjaOne / Defender / SentinelOne (already in the engine),
  Windows/Teams/Excel/Outlook/Wi-Fi as generic subjects.
- Speech bubbles ≤ 50 characters, banners ≤ 34 characters per line.
- Emoji: stick to **Unicode ≤ 13** (well supported on iOS 14+): no 🫠 🫡 🪫 🫥 🧌 etc. ZWJ sequences like 🧑‍🏫, 🧑‍💻 are OK.

## Testing

```bash
python3 tools/build.py --only N --out /tmp/claude-0/s/203253358420/scratchpad/lvlN/game.html
node tools/test_level.js /tmp/claude-0/s/203253358420/scratchpad/lvlN/game.html 0 /tmp/claude-0/s/203253358420/scratchpad/lvlN/shots
```
The test plays the level at ×4 speed (invincible player), captures 0-titre, 1..4-jeu, 5..7-boss-phase, 8-fin, kills the boss, and
prints a JSON `{ ok, fin, sample:{maxEnemies,maxBullets}, errors }`. **Expected: `ok: true`, `errors: []`.**
Look at the screenshots (Read tool on the PNGs): background readable and themed, enemies visible, banners not cut off, boss well drawn
and not overflowing the screen in width (480 px), 3 different phases, clean report screen.
Targets: `maxEnemies` 8–25, `maxBullets` < 120 in the waves.
