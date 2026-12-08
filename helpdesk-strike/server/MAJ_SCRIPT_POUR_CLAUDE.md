# Mission pour Claude (avec Claude in Chrome) : mettre à jour le script du classement HELPDESK STRIKE

Tu pilotes mon navigateur Chrome avec l'extension Claude in Chrome. Je suis connecté à mon compte Google.
Objectif : remplacer **tout le contenu** du script Apps Script de ma feuille « HELPDESK STRIKE - Scores »
par la nouvelle version ci-dessous, puis publier une **nouvelle version du même déploiement**
(l'adresse du script ne doit pas changer). Cette version ajoute les niveaux 22 à 31, retire la limitation horaire et tient compte de l'avion et de l'équipement acheté au magasin pour le score.
**Correctif (08/12/2026)** : le classement restait vide, car Google Sheets transformait le mois « 2026-12 » en date ; le mois est maintenant calculé à partir de la date de la partie. Contrôle supplémentaire à l'étape 3 : le script contient `function runMonth_`.

## Règles
- Travaille dans un **nouvel onglet**. Ne touche à rien d'autre dans mon Google Drive.
- Ne crée **pas** de nouveau déploiement : on modifie l'existant (« Nouvelle version »).
- Si Google demande une autorisation, **arrête-toi et demande-moi** de cliquer moi-même sur « Autoriser ».
- Si une étape ne ressemble pas à ce qui est décrit, décris-moi ce que tu vois avant de continuer.
  Interface en anglais : Déployer = Deploy, Gérer les déploiements = Manage deployments,
  Nouvelle version = New version, Modifier = Edit (icône crayon).

## Étapes
1. Ouvre **https://sheets.google.com** et ouvre la feuille **« HELPDESK STRIKE - Scores »**.
   S'il existe plusieurs feuilles de ce nom, prends celle dont le déploiement « Application Web » a l'URL
   indiquée à l'étape 5 (vérifie-le dans Déployer › Gérer les déploiements avant de modifier quoi que ce soit).
2. Menu **Extensions › Apps Script**. Un nouvel onglet s'ouvre sur le fichier `Code.gs`.
3. Dans `Code.gs`, **sélectionne tout (Ctrl+A) et supprime**, puis colle **exactement** le script de la section
   « Script à coller » plus bas, sans les lignes de trois accents graves qui l'encadrent.
   Contrôles : le fichier commence par `/**` ; il contient `const LEVEL_COUNT = 31;`, `const WORK_SLOTS = [];`, `const PLANE_MULT` et `function runMonth_`.
4. Enregistre (Ctrl+S). Aucune erreur rouge ne doit apparaître.
5. Clique **Déployer › Gérer les déploiements**. Sélectionne le déploiement « Application Web » existant,
   clique l'icône **crayon (Modifier)**, choisis **Version : Nouvelle version**, puis **Déployer**.
   L'URL de l'application Web doit rester :
   `https://script.google.com/macros/s/AKfycbytavn08FKElwqPFRpXDEuBJqSfPqDCCYhkWh2EmpBUtwZcUB1yYZinLOioIo-ZA6NTOg/exec`
6. Vérification : ouvre cette URL dans un nouvel onglet. La page doit afficher un texte qui commence par
   `{"ok":true,"month":`.

## À la fin, dis-moi
- si le script a bien été remplacé (LEVEL_COUNT = 31, WORK_SLOTS = []) ;
- le numéro de la nouvelle version du déploiement ;
- si l'URL est restée la même ;
- le résultat de la vérification de l'étape 6.

## Script à coller

```javascript
/**
 * HELPDESK STRIKE — classement en ligne mensuel, contrôlé par le serveur
 * (Google Apps Script + Google Sheets)
 *
 * INSTALLATION (5 minutes, sur un ordinateur) :
 *  1. Créer une feuille Google Sheets (par ex. « HELPDESK STRIKE - Scores »).
 *  2. Menu Extensions > Apps Script. Effacer le contenu de Code.gs et coller ce fichier.
 *  3. Enregistrer, puis Déployer > Nouveau déploiement > type « Application Web » :
 *       - Exécuter en tant que : Moi
 *       - Qui a accès : Tout le monde
 *     Déployer, autoriser l'accès (Paramètres avancés > Accéder au projet),
 *     puis copier l'URL de l'application Web (elle finit par /exec).
 *  4. Mettre cette URL dans SCORE_API (src/engine.html) et reconstruire le jeu.
 *  Après une modification de ce script : Déployer > Gérer les déploiements > modifier >
 *  Version : « Nouvelle version » (l'URL reste la même).
 *
 * ANTI-TRICHE (le score n'est jamais pris tel quel) :
 *  - Le serveur ouvre chaque partie et la chronomètre lui-même (plus de limitation horaire depuis le 07/12/2026).
 *  - Chaque niveau terminé est envoyé séparément et vérifié : ordre des niveaux, une seule fois,
 *    score du niveau plafonné, durée minimale du niveau, temps réel écoulé côté serveur
 *    cohérent avec le temps de jeu (impossible d'accélérer le jeu).
 *  - Score officiel = somme des niveaux terminés et validés (les niveaux perdus ne comptent pas).
 *  - Chaque nom de joueur est réservé à l'appareil qui l'a utilisé en premier (clé secrète).
 *  - Les scores inhabituellement hauts sont marqués « à vérifier » (colonne Alertes).
 *  - Les joueurs ne voient pas la feuille : seul son propriétaire peut la lire et la modifier.
 *  - Pour disqualifier une partie : écrire « exclu » dans la colonne Décision.
 *
 * GAGNANTS : menu « 🏆 HELPDESK STRIKE » de la feuille > « Gagnants du mois dernier »
 * (ou « du mois en cours ») : crée l'onglet « Gagnants » avec le classement détaillé.
 */
const TZ = 'Europe/Paris';
const RUNS = 'Parties', PLAYERS = 'Joueurs';
const RUN_HEADERS = ['Partie', 'Joueur', 'Mois', 'Début (serveur)', 'Niveau de départ', 'Niveaux terminés',
  'Score officiel', 'Détail des niveaux', 'Alertes', 'Dernière activité', 'Décision'];
const PLAYER_HEADERS = ['Nom', 'Nom normalisé', 'Empreinte de la clé', 'Créé le'];
const C = { id: 0, name: 1, month: 2, start: 3, from: 4, cleared: 5, score: 6, detail: 7, flags: 8, last: 9, decision: 10 };

// Paramètres des 31 niveaux. BOSS_AT : seconde d'arrivée du boss (durée minimale d'un niveau).
// CAP : score maximal accepté pour un niveau ; FLAG : au-delà, la partie est marquée « à vérifier ».
// (mesurés avec un joueur invincible, arme au maximum, qui balaie tout l'écran : tools/measure_caps.js)
const LEVEL_COUNT = 31;
const BOSS_AT = [92, 92, 90, 90, 90, 90, 90, 90, 92, 90, 98,
  94, 98, 94, 96, 96, 99, 96, 100, 97, 99,
  92, 93, 94, 94, 95, 95, 96, 96, 97, 98];
const CAP =  [70000, 70000, 80000, 75000, 75000, 75000, 70000, 70000, 76000, 60000, 110000,
  101000, 157000, 104000, 126000, 114000, 136000, 114000, 122000, 131000, 203000,
  96000, 102000, 112000, 104000, 106000, 106000, 106000, 110000, 110000, 125000];
const FLAG = [42000, 44000, 50000, 47000, 46000, 47000, 44000, 45000, 48000, 36000, 68000,
  63000, 98000, 65000, 79000, 71000, 85000, 71000, 76000, 82000, 127000,
  60000, 64000, 70000, 65000, 66000, 66000, 66000, 69000, 69000, 78000];
// Plus de limitation horaire (07/12/2026). Pour la remettre : [[8 * 60, 12 * 60], [13 * 60 + 30, 17 * 60 + 30]]
const WORK_SLOTS = [];
const RUN_MAX_HOURS = 6;
// Multiplicateur de points de chaque avion (le même que dans le jeu) : les avions faibles rapportent plus,
// les puissants moins ; l'équipement acheté au magasin l'abaisse encore (jusqu'à ×0,4, envoyé par le jeu). Les limites CAP / FLAG s'appliquent au score ramené à l'avion de référence (Martino, ×1).
const PLANE_MULT = { rooky: 1.5, wifly: 1.3, doudou: 1.25, dubs: 1.05, francisco: 1.05, martino: 1, rogerkool: 0.95, director: 0.6 };
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/* ---------- utilities ---------- */
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sheet_(name, headers) {
  let sh = ss_().getSheetByName(name);
  if (!sh) {
    sh = ss_().insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sh.getRange('A:C').setNumberFormat('@');
  }
  return sh;
}
function rows_(sh, width) {
  const last = sh.getLastRow();
  return last < 2 ? [] : sh.getRange(2, 1, last - 1, width).getValues();
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function fail_(code, error) { return { ok: false, code: code, error: error }; }
function norm_(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
function hash_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'hds:' + s)
    .map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}
function monthKey_(d) { return Utilities.formatDate(d, TZ, 'yyyy-MM'); }
// month of a game: from its start date (Google Sheets turns the text "2026-12" of the month column into a date)
function runMonth_(r) {
  const st = r[C.start] instanceof Date ? r[C.start] : new Date(r[C.start]);
  if (!isNaN(st)) return monthKey_(st);
  return r[C.month] instanceof Date ? monthKey_(r[C.month]) : String(r[C.month]);
}
function monthLabel_(key) { const p = key.split('-'); return MONTHS[Number(p[1]) - 1] + ' ' + p[0]; }
function prevMonthKey_(key) {
  const p = key.split('-').map(Number), y = p[1] === 1 ? p[0] - 1 : p[0], m = p[1] === 1 ? 12 : p[1] - 1;
  return y + '-' + ('0' + m).slice(-2);
}
function officeHours_(d) {
  const day = Number(Utilities.formatDate(d, TZ, 'u'));   // 1 = Monday … 7 = Sunday
  if (day >= 6) return null;
  const m = Number(Utilities.formatDate(d, TZ, 'H')) * 60 + Number(Utilities.formatDate(d, TZ, 'm'));
  for (const s of WORK_SLOTS) if (m >= s[0] && m < s[1]) return Math.floor(s[1] / 60) + 'h' + ('0' + s[1] % 60).slice(-2);
  return null;
}
function cleanName_(s) {
  return String(s || '').replace(/[\u0000-\u001f<>"]/g, '').replace(/^[=+\-@\s]+/, '').replace(/\s+/g, ' ').trim().slice(0, 24);
}

/* ---------- monthly ranking ---------- */
// Best official score per player for the month (excluded games and zero scores ignored).
function ranking_(month, n) {
  const best = {};
  rows_(sheet_(RUNS, RUN_HEADERS), RUN_HEADERS.length).forEach(r => {
    if (runMonth_(r) !== month || Number(r[C.score]) <= 0) return;
    if (/exclu/i.test(String(r[C.decision]))) return;
    const k = norm_(r[C.name]), sc = Number(r[C.score]);
    if (!best[k] || sc > best[k].score) {
      const start = r[C.start] instanceof Date ? r[C.start] : new Date(r[C.start]);
      best[k] = { name: String(r[C.name]), score: sc, lv: Number(r[C.cleared]) || 0,
        win: Number(r[C.from]) === 0 && Number(r[C.cleared]) >= LEVEL_COUNT,
        date: Utilities.formatDate(start, TZ, 'dd/MM/yyyy'), run: String(r[C.id]), flags: String(r[C.flags] || '') };
    }
  });
  return Object.keys(best).map(k => best[k]).sort((a, b) => b.score - a.score).slice(0, n);
}
function board_(n, playerName) {
  const now = new Date(), month = monthKey_(now), prev = prevMonthKey_(month);
  const all = ranking_(month, 1000);
  const pub = x => ({ name: x.name, score: x.score, lv: x.lv, win: x.win, date: x.date });
  const out = { ok: true, month: month, monthLabel: monthLabel_(month), top: all.slice(0, n).map(pub),
    prevLabel: monthLabel_(prev), prevTop: ranking_(prev, 3).map(pub) };
  if (playerName) {
    const i = all.findIndex(x => norm_(x.name) === norm_(playerName));
    out.rank = i >= 0 ? i + 1 : 0;
    out.best = i >= 0 ? all[i].score : 0;
  }
  return out;
}

/* ---------- players ---------- */
// Returns { key } (new key if the player is new) or an error if the name belongs to another device.
function player_(name, key) {
  const sh = sheet_(PLAYERS, PLAYER_HEADERS), nn = norm_(name);
  if (!nn) return fail_('bad_name', 'Nom invalide.');
  const rows = rows_(sh, 3);
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][1]) !== nn) continue;
    if (key && String(rows[i][2]) === hash_(key)) return { ok: true, key: key, name: String(rows[i][0]) };
    return fail_('name_taken', 'Ce nom est déjà utilisé par un autre joueur. Choisissez-en un autre (ou ajoutez l\'initiale de votre nom).');
  }
  const k = key && /^[\w-]{20,64}$/.test(key) ? key : Utilities.getUuid() + '-' + Utilities.getUuid().slice(0, 8);
  sh.appendRow([name, nn, hash_(k), new Date()]);
  return { ok: true, key: k, name: name, created: true };
}

function keyOk_(name, key) {
  if (!key) return false;
  const nn = norm_(name), h = hash_(key);
  return rows_(sheet_(PLAYERS, PLAYER_HEADERS), 3).some(r => String(r[1]) === nn && String(r[2]) === h);
}

/* ---------- actions ---------- */
function start_(d) {
  const now = new Date();
  const name = cleanName_(d.name);
  if (!name) return fail_('bad_name', 'Nom invalide.');
  const closed = officeHours_(now);
  if (closed) return fail_('office_hours', 'Heures de bureau (heure officielle) : le jeu rouvre à ' + closed + '.');
  const from = Math.round(Number(d.startLevel) || 0);
  if (!(from >= 0 && from < LEVEL_COUNT)) return fail_('bad_level', 'Niveau de départ invalide.');
  const p = player_(name, String(d.key || ''));
  if (!p.ok) return p;
  const run = Utilities.getUuid();
  sheet_(RUNS, RUN_HEADERS).appendRow([run, p.name, "'" + monthKey_(now), now, from, 0, 0, '[]', '', now, '']);
  const out = board_(10, p.name);
  out.run = run; out.key = p.key; out.name = p.name;
  return out;
}

function level_(d) {
  const now = new Date();
  const sh = sheet_(RUNS, RUN_HEADERS);
  const rows = rows_(sh, RUN_HEADERS.length);
  const i = rows.findIndex(r => String(r[C.id]) === String(d.run || ''));
  if (i < 0) return fail_('bad_run', 'Partie inconnue.');
  const r = rows[i], rowNum = i + 2;
  // the player's key
  if (!keyOk_(String(r[C.name]), String(d.key || ''))) return fail_('bad_run', 'Clé du joueur invalide.');
  const start = r[C.start] instanceof Date ? r[C.start] : new Date(r[C.start]);
  const elapsed = (now - start) / 1000;
  if (elapsed > RUN_MAX_HOURS * 3600) return fail_('rejected', 'Partie trop ancienne.');
  if (/exclu/i.test(String(r[C.decision]))) return fail_('rejected', 'Partie exclue.');
  const from = Number(r[C.from]), cleared = Number(r[C.cleared]);
  const detail = JSON.parse(String(r[C.detail] || '[]'));
  const lv = Math.round(Number(d.level));
  if (lv !== from + cleared || lv >= LEVEL_COUNT) return fail_('rejected', 'Niveau inattendu (ordre des niveaux non respecté).');
  const s = Math.round(Number(d.levelScore)), gt = Number(d.gameTime);
  // multiplier: the plane's, lowered by the gear bought in the shop (never above the plane's, never under 0.4)
  const plane = String(d.plane || '').replace(/[^\w-]/g, '').slice(0, 20), pm = PLANE_MULT[plane] || 1, dm = Number(d.mult);
  const mult = dm > 0 ? Math.min(pm, Math.max(0.4, dm)) : pm, sRef = s / mult;
  if (!(s > 0 && sRef <= CAP[lv])) return fail_('rejected', 'Score de niveau impossible.');
  if (!(gt >= BOSS_AT[lv] - 1 && gt < 3600)) return fail_('rejected', 'Niveau terminé trop vite.');
  const gameTotal = detail.reduce((a, x) => a + x.t, 0) + gt;
  if (elapsed < gameTotal * 0.97 - 6) return fail_('rejected', 'Le temps réel ne correspond pas au temps de jeu (jeu accéléré ?).');
  // alerts for the owner (the game still counts)
  const flags = String(r[C.flags] || '').split(' | ').filter(Boolean);
  if (sRef > FLAG[lv]) flags.push('niv. ' + (lv + 1) + ' : score très élevé, à vérifier');
  if (officeHours_(now)) flags.push('niv. ' + (lv + 1) + ' terminé pendant les heures de bureau');
  const kills = Math.round(Number(d.kills) || 0);
  if (kills < 5 && sRef > 26000) flags.push('niv. ' + (lv + 1) + ' : beaucoup de points pour peu d\'ennemis');
  detail.push({ n: lv + 1, s: s, t: Math.round(gt), k: kills, h: Math.round(Number(d.hits) || 0),
    b: Math.round(Number(d.bombs) || 0), at: Math.round(elapsed),
    p: plane, m: Math.round(mult * 100) / 100, g: String(d.gear || '').replace(/[^\w,]/g, '').slice(0, 120) });   // plane, multiplier and gear (for the owner's checks)
  const total = detail.reduce((a, x) => a + x.s, 0);
  sh.getRange(rowNum, C.cleared + 1, 1, 5).setValues([[detail.length, total, JSON.stringify(detail), flags.join(' | '), now]]);
  const out = board_(10, String(r[C.name]));
  out.official = total; out.cleared = detail.length;
  return out;
}

/* ---------- web entry points ---------- */
// GET ?n=10 (&name=…) -> monthly ranking
function doGet(e) {
  const q = (e && e.parameter) || {};
  const n = Math.min(50, Math.max(1, Number(q.n) || 10));
  return json_(board_(n, q.name ? cleanName_(q.name) : ''));
}
// POST {"action":"start"|"level", …}
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.action === 'start') return json_(start_(d));
    if (d.action === 'level') return json_(level_(d));
    return json_(fail_('bad_action', 'Action inconnue.'));
  } catch (err) {
    return json_(fail_('error', String(err)));
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ---------- menu for the sheet owner ---------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('🏆 HELPDESK STRIKE')
    .addItem('Gagnants du mois dernier', 'gagnantsMoisDernier')
    .addItem('Gagnants du mois en cours', 'gagnantsMoisEnCours')
    .addToUi();
}
function gagnantsMoisDernier() { gagnants_(prevMonthKey_(monthKey_(new Date()))); }
function gagnantsMoisEnCours() { gagnants_(monthKey_(new Date())); }
function gagnants_(month) {
  const list = ranking_(month, 20);
  let sh = ss_().getSheetByName('Gagnants');
  if (!sh) sh = ss_().insertSheet('Gagnants'); else sh.clear();
  sh.appendRow(['Classement de ' + monthLabel_(month) + ' (meilleure partie de chaque joueur, parties « exclu » ignorées)']);
  sh.appendRow(['Rang', 'Joueur', 'Score officiel', 'Niveaux terminés', 'Date', 'Alertes (à vérifier avant de remettre un lot)', 'Partie']);
  list.forEach((x, i) => sh.appendRow([i < 3 ? ['🥇', '🥈', '🥉'][i] + ' ' + (i + 1) : i + 1, x.name, x.score, x.lv, x.date, x.flags || 'aucune', x.run]));
  sh.getRange(1, 1, 2, 7).setFontWeight('bold');
  sh.autoResizeColumns(1, 7);
  ss_().setActiveSheet(sh);
}
```
