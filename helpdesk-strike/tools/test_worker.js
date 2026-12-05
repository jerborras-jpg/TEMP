// Tests the Cloudflare Worker version of the server (server/cloudflare-worker.js) and cheating attempts:
// node tools/test_worker.js   (same rules as tools/test_server.js for the Google version, plus the owner page API)
const { load } = require('./worker_mock');
const fs = require('fs'), path = require('path');
(async () => {
  const ADMIN = 'cle-admin-de-test-1234567890';
  const S = await load('2026-12-05T10:00:00+01:00', { adminKey: ADMIN });   // Saturday
  const res = [];
  const check = (name, cond, info) => { res.push({ ok: !!cond, name, info: cond ? undefined : info }); };
  const adm = (op, extra) => S.post(Object.assign({ action: 'admin', admin: ADMIN, op }, extra || {}));

  // same level parameters as the Google version
  const gs = fs.readFileSync(path.join(__dirname, '..', 'server', 'scores.gs'), 'utf8');
  const wk = fs.readFileSync(path.join(__dirname, '..', 'server', 'cloudflare-worker.js'), 'utf8');
  const arr = (src, n) => (src.match(new RegExp('const ' + n + '\\s*=\\s*(\\[[^\\]]*\\])')) || [])[1].replace(/\s+/g, '');
  check('mêmes paramètres de niveaux que scores.gs', ['BOSS_AT', 'CAP', 'FLAG'].every(n => arr(gs, n) === arr(wk, n)), {});

  let a = await S.post({ action: 'start', name: 'Quentin', startLevel: 0 });
  check('ouverture de partie', a.ok && a.run && a.key, a);
  const qKey = a.key, qRun = a.run;
  S.clock.advance(118);
  let r = await S.post({ action: 'level', run: qRun, key: qKey, level: 0, levelScore: 30000, gameTime: 115, kills: 80, plane: 'martino<script>' });
  check('niveau 1 validé', r.ok && r.official === 30000 && r.rank === 1, r);
  check('avion enregistré (nettoyé)', /"p":"martinoscript"/.test(S.runs().find(x => x.id === qRun).detail), S.runs());
  check('clé stockée hachée (jamais en clair)', !JSON.stringify(S.sqlite.prepare('SELECT * FROM players').all()).includes(qKey), {});
  S.clock.advance(120);
  r = await S.post({ action: 'level', run: qRun, key: qKey, level: 1, levelScore: 31000, gameTime: 116, kills: 90 });
  check('niveau 2 validé, score cumulé', r.ok && r.official === 61000, r);
  r = await S.post({ action: 'level', run: qRun, key: qKey, level: 1, levelScore: 31000, gameTime: 116, kills: 90 });
  check('même niveau envoyé deux fois : refusé', !r.ok && r.code === 'rejected', r);
  S.clock.advance(200);
  r = await S.post({ action: 'level', run: qRun, key: qKey, level: 5, levelScore: 30000, gameTime: 116 });
  check('niveau sauté : refusé', !r.ok, r);
  r = await S.post({ action: 'level', run: qRun, key: qKey, level: 2, levelScore: 999999, gameTime: 116 });
  check('score impossible : refusé', !r.ok, r);
  r = await S.post({ action: 'level', run: qRun, key: qKey, level: 2, levelScore: 20000, gameTime: 40 });
  check('niveau trop court : refusé', !r.ok, r);
  r = await S.post({ action: 'level', run: qRun, key: 'pirate-0000000000000000000000', level: 2, levelScore: 20000, gameTime: 100 });
  check('mauvaise clé : refusée', !r.ok && r.code === 'bad_run', r);
  r = await S.post({ action: 'level', run: 'nimporte-quoi', key: qKey, level: 0, levelScore: 20000, gameTime: 100 });
  check('partie inventée : refusée', !r.ok, r);

  const b = await S.post({ action: 'start', name: 'Pressé', startLevel: 0 });
  S.clock.advance(30);
  r = await S.post({ action: 'level', run: b.run, key: b.key, level: 0, levelScore: 20000, gameTime: 110 });
  check('jeu accéléré : refusé', !r.ok && /temps réel/.test(r.error), r);

  r = await S.post({ action: 'start', name: 'quentin', startLevel: 0 });
  check('nom déjà pris (même en minuscules) : refusé', !r.ok && r.code === 'name_taken', r);
  r = await S.post({ action: 'start', name: 'Quentin', key: qKey, startLevel: 0 });
  check('même joueur avec sa clé : accepté', r.ok, r);
  r = await S.post({ action: 'start', name: '=IMPORTXML("x")', startLevel: 0 });
  check('formule dans le nom neutralisée', r.ok && !String(r.name).startsWith('='), r);
  r = await S.post({ action: 'start', name: "Robert'); DROP TABLE runs;--", startLevel: 0 });
  check('injection SQL dans le nom sans effet', r.ok && S.runs().length > 3, r);

  S.clock.set('2026-12-07T10:00:00+01:00');   // Monday 10:00
  r = await S.post({ action: 'start', name: 'Quentin', key: qKey, startLevel: 0 });
  check('heures de bureau (heure du serveur) : refusé', !r.ok && r.code === 'office_hours', r);
  S.clock.set('2026-12-07T12:30:00+01:00');
  r = await S.post({ action: 'start', name: 'Quentin', key: qKey, startLevel: 0 });
  check('pause de midi : accepté', r.ok, r);

  const m = await S.post({ action: 'start', name: 'Martin', startLevel: 0 });
  S.clock.set('2026-12-07T12:33:00+01:00');
  r = await S.post({ action: 'level', run: m.run, key: m.key, level: 0, levelScore: 65000, gameTime: 120, kills: 120 });
  check('score très élevé : accepté mais signalé', r.ok && /à vérifier/.test(S.runs().find(x => x.id === m.run).flags), r);
  check('classement : Martin 1er', r.top[0].name === 'Martin' && r.top[1].name === 'Quentin', r.top);

  // owner page API
  r = await S.post({ action: 'admin', admin: 'mauvais-mot-de-passe-123', op: 'runs' });
  check('admin : mauvais mot de passe refusé', !r.ok && r.code === 'forbidden', r);
  r = await adm('runs');
  check('admin : liste des parties du mois avec alertes', r.ok && r.runs.some(x => x.run === m.run && /à vérifier/.test(x.flags)), r);
  r = await adm('exclude', { run: m.run });
  check('admin : exclure une partie', r.ok, r);
  r = await S.get({});
  check('partie « exclu » retirée du classement', r.top.every(x => x.name !== 'Martin'), r.top);
  r = await S.get({ name: 'Quentin' });
  check('une ligne par joueur, meilleure partie', r.top.filter(x => x.name === 'Quentin').length === 1 && r.rank === 1 && r.best === 61000, r);

  // level 21 accepted, level 22 refused
  const f = await S.post({ action: 'start', name: 'Finaliste', startLevel: 20 });
  S.clock.advance(110);
  r = await S.post({ action: 'level', run: f.run, key: f.key, level: 20, levelScore: 120000, gameTime: 105, kills: 200 });
  check('niveau 21 (final) validé', r.ok && r.official === 120000, r);
  S.clock.advance(110);
  r = await S.post({ action: 'level', run: f.run, key: f.key, level: 21, levelScore: 20000, gameTime: 105, kills: 50 });
  check('niveau 22 inexistant : refusé', !r.ok, r);

  // freeing a name (player who lost their phone)
  r = await adm('freeName', { name: 'quentin' });
  const q2 = await S.post({ action: 'start', name: 'Quentin', startLevel: 0 });
  check('admin : libérer un nom', r.ok && q2.ok && q2.key !== qKey, { r, q2 });

  // new month
  S.clock.set('2027-01-02T10:00:00+01:00');
  r = await S.get({});
  check('nouveau mois : classement remis à zéro', r.ok && r.top.length === 0 && r.monthLabel === 'janvier 2027', r);
  check('gagnants du mois précédent fournis', r.prevLabel === 'décembre 2026' && r.prevTop[0].name === 'Finaliste' && r.prevTop[1].name === 'Quentin', r);
  r = await adm('winners', { month: '2026-12' });
  check('admin : gagnants de décembre (avec alertes)', r.ok && r.winners.length === 2 && r.winners[0].name === 'Finaliste' && r.monthLabel === 'décembre 2026', r);

  r = await S.post('pas du json');
  check('requête invalide : erreur propre', !r.ok, r);
  const opt = await S.raw(new Request('https://hds.test/', { method: 'OPTIONS' }));
  check('CORS : le jeu (autre site) peut appeler le serveur', opt.status === 204 && opt.headers.get('Access-Control-Allow-Origin') === '*', opt.status);
  const noDb = await (await (await import('data:text/javascript;base64,' + Buffer.from(wk + '\n//x').toString('base64'))).default.fetch(new Request('https://hds.test/'), {})).json();
  check('base non reliée : message clair', !noDb.ok && /D1/.test(noDb.error), noDb);

  const ok = res.every(x => x.ok);
  console.log(JSON.stringify({ ok, passed: res.filter(x => x.ok).length, total: res.length, failed: res.filter(x => !x.ok) }, null, 1));
  process.exit(ok ? 0 : 1);
})();
