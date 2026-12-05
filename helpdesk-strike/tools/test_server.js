// Tests the server rules (server/scores.gs) and cheating attempts: node tools/test_server.js
const { load } = require('./gas_mock');
const S = load('2026-12-05T10:00:00+01:00');   // Saturday
const res = [];
const check = (name, cond, info) => { res.push({ ok: !!cond, name, info: cond ? undefined : info }); };

// a legit game: level 1 then level 2
let a = S.post({ action: 'start', name: 'Quentin', startLevel: 0 });
check('ouverture de partie', a.ok && a.run && a.key, a);
const qKey = a.key, qRun = a.run;
S.clock.advance(118);
let r = S.post({ action: 'level', run: qRun, key: qKey, level: 0, levelScore: 30000, gameTime: 115, kills: 80, plane: 'martino<script>' });
check('niveau 1 validé', r.ok && r.official === 30000 && r.rank === 1, r);
check('avion enregistré (nettoyé)', /"p":"martinoscript"/.test(S.sheets.Parties.data.find(x => x[0] === qRun)[7]), S.sheets.Parties.data);
S.clock.advance(120);
r = S.post({ action: 'level', run: qRun, key: qKey, level: 1, levelScore: 31000, gameTime: 116, kills: 90 });
check('niveau 2 validé, score cumulé', r.ok && r.official === 61000, r);

// replay of the same level
r = S.post({ action: 'level', run: qRun, key: qKey, level: 1, levelScore: 31000, gameTime: 116, kills: 90 });
check('même niveau envoyé deux fois : refusé', !r.ok && r.code === 'rejected', r);
// skipped level
S.clock.advance(200);
r = S.post({ action: 'level', run: qRun, key: qKey, level: 5, levelScore: 30000, gameTime: 116 });
check('niveau sauté : refusé', !r.ok, r);
// impossible score
r = S.post({ action: 'level', run: qRun, key: qKey, level: 2, levelScore: 999999, gameTime: 116 });
check('score impossible : refusé', !r.ok, r);
// level too fast (game time)
r = S.post({ action: 'level', run: qRun, key: qKey, level: 2, levelScore: 20000, gameTime: 40 });
check('niveau trop court : refusé', !r.ok, r);
// wrong key
r = S.post({ action: 'level', run: qRun, key: 'pirate-0000000000000000000000', level: 2, levelScore: 20000, gameTime: 100 });
check('mauvaise clé : refusée', !r.ok && r.code === 'bad_run', r);
// unknown game
r = S.post({ action: 'level', run: 'nimporte-quoi', key: qKey, level: 0, levelScore: 20000, gameTime: 100 });
check('partie inventée : refusée', !r.ok, r);

// sped-up game (real time < game time)
let b = S.post({ action: 'start', name: 'Pressé', startLevel: 0 });
S.clock.advance(30);
r = S.post({ action: 'level', run: b.run, key: b.key, level: 0, levelScore: 20000, gameTime: 110 });
check('jeu accéléré : refusé', !r.ok && /temps réel/.test(r.error), r);

// stolen name (another device without the key)
r = S.post({ action: 'start', name: 'quentin', startLevel: 0 });
check('nom déjà pris (même en minuscules) : refusé', !r.ok && r.code === 'name_taken', r);
r = S.post({ action: 'start', name: 'Quentin', key: qKey, startLevel: 0 });
check('même joueur avec sa clé : accepté', r.ok, r);

// formula injection in the name
r = S.post({ action: 'start', name: '=IMPORTXML("x")', startLevel: 0 });
check('formule dans le nom neutralisée', r.ok && !String(r.name).startsWith('='), r);

// office hours (Paris time)
S.clock.set('2026-12-07T10:00:00+01:00');   // Monday 10:00
r = S.post({ action: 'start', name: 'Quentin', key: qKey, startLevel: 0 });
check('heures de bureau (heure du serveur) : refusé', !r.ok && r.code === 'office_hours', r);
S.clock.set('2026-12-07T12:30:00+01:00');
r = S.post({ action: 'start', name: 'Quentin', key: qKey, startLevel: 0 });
check('pause de midi : accepté', r.ok, r);

// high score -> alert
let m = S.post({ action: 'start', name: 'Martin', startLevel: 0 });
S.clock.set('2026-12-07T12:33:00+01:00');
r = S.post({ action: 'level', run: m.run, key: m.key, level: 0, levelScore: 65000, gameTime: 120, kills: 120 });
check('score très élevé : accepté mais signalé', r.ok && S.sheets.Parties.data.some(x => x[0] === m.run && /à vérifier/.test(x[8])), r);
check('classement : Martin 1er', r.top[0].name === 'Martin' && r.top[1].name === 'Quentin', r.top);

// exclusion by the owner
const row = S.sheets.Parties.data.find(x => x[0] === m.run); row[10] = 'exclu';
r = S.get({});
check('partie « exclu » retirée du classement', r.top.every(x => x.name !== 'Martin'), r.top);

// a single line per player (best game)
r = S.get({ name: 'Quentin' });
check('une ligne par joueur, meilleure partie', r.top.filter(x => x.name === 'Quentin').length === 1 && r.rank === 1 && r.best === 61000, r);

// new month: empty ranking, last month's winners
S.clock.set('2027-01-02T10:00:00+01:00');
r = S.get({});
check('nouveau mois : classement remis à zéro', r.ok && r.top.length === 0 && r.monthLabel === 'janvier 2027', r);
check('gagnants du mois précédent fournis', r.prevLabel === 'décembre 2026' && r.prevTop[0].name === 'Quentin', r);
const w = S.winners('2026-12');
check('onglet Gagnants (menu de la feuille)', w.length >= 3 && /Quentin/.test(w[2][1]) && /🥇/.test(w[2][0]), w);

// level 21 (last one) accepted, level 22 does not exist
let f = S.post({ action: 'start', name: 'Finaliste', startLevel: 20 });
S.clock.advance(110);
r = S.post({ action: 'level', run: f.run, key: f.key, level: 20, levelScore: 120000, gameTime: 105, kills: 200 });
check('niveau 21 (final) validé', r.ok && r.official === 120000, r);
S.clock.advance(110);
r = S.post({ action: 'level', run: f.run, key: f.key, level: 21, levelScore: 20000, gameTime: 105, kills: 50 });
check('niveau 22 inexistant : refusé', !r.ok, r);

// invalid JSON
r = S.post('pas du json');
check('requête invalide : erreur propre', !r.ok, r);

const ok = res.every(x => x.ok);
console.log(JSON.stringify({ ok, passed: res.filter(x => x.ok).length, total: res.length, failed: res.filter(x => !x.ok) }, null, 1));
process.exit(ok ? 0 : 1);
