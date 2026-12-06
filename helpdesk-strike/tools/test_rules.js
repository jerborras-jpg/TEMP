// Office hours + scoreboard test: node tools/test_rules.js <file.html> <captures folder>
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, outDir = '.'] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'] });
  const p = await c.newPage();
  const errors = [], checks = [];
  const check = (name, ok, info) => checks.push({ name, ok: !!ok, info });
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  await p.addInitScript(() => { window.__hdsTest = true; window.__hdsScoreApi = '';  /* offline mode: no real server during tests */ window.__hdsFakeNow = '2026-12-07T10:00:00'; localStorage.clear(); });  // Monday 10:00
  await p.goto('file://' + path.resolve(file));
  await p.waitForTimeout(900);
  const setNow = async t => { await p.evaluate(t => { window.__hdsTest = true; window.__hdsScoreApi = '';  /* offline mode: no real server during tests */ window.__hdsFakeNow = t; }, t); await p.waitForTimeout(700); };
  const st = () => p.evaluate(() => window.__hds.state);
  const lock = t => p.evaluate(t => { window.__hdsTest = true; window.__hdsScoreApi = '';  /* offline mode: no real server during tests */ window.__hdsFakeNow = t; return window.__hds.workLock(); }, t);

  // 1) office hours boundaries
  const cases = [['2026-12-07T07:59:00', false], ['2026-12-07T08:00:00', true], ['2026-12-07T11:59:00', true], ['2026-12-07T12:00:00', false],
    ['2026-12-07T13:29:00', false], ['2026-12-07T13:30:00', true], ['2026-12-07T17:29:00', true], ['2026-12-07T17:30:00', false],
    ['2026-12-11T16:00:00', true], ['2026-12-12T10:00:00', false], ['2026-12-13T15:00:00', false]];
  for (const [t, exp] of cases) { const r = await lock(t); check(`créneau ${t} bloqué=${exp}`, !!r === exp, r); }

  // 2) title screen during office hours: refused
  await setNow('2026-12-07T10:00:00');
  await p.fill('#nameInput', 'Quentin');
  const lbl = await p.evaluate(() => document.querySelector('#menuButtons button').textContent);
  check('bouton titre fermé', /Fermé jusqu'à 12h00/.test(lbl), lbl);
  await p.click('#menuButtons button'); await p.waitForTimeout(300);
  check('partie refusée en heures de bureau', (await st()) === 'title', await p.evaluate(() => document.getElementById('menuMsg').textContent));
  await p.screenshot({ path: `${outDir}/1-titre-ferme.png` });

  // 3) lunch break: allowed
  await setNow('2026-12-07T12:30:00');
  const lbl2 = await p.evaluate(() => document.querySelector('#menuButtons button').textContent);
  check('bouton titre rouvert à midi', /Nouvelle partie/.test(lbl2), lbl2);
  await p.click('#menuButtons button'); await p.waitForTimeout(500);
  check('hangar avant la partie', (await st()) === 'hangar');
  await p.click('#menuButtons button'); await p.waitForTimeout(500);   // hangar (plane choice): take off with the remembered plane
  check('partie lancée à 12h30', (await st()) === 'play');
  await p.evaluate(() => window.__hds.god(true));
  await p.waitForTimeout(1500);

  // 4) 13:30 arrives mid-game: automatic pause, resume refused
  await setNow('2026-12-07T13:30:00');
  check('pause auto à 13h30', (await st()) === 'pause');
  await p.screenshot({ path: `${outDir}/2-pause-travail.png` });
  await p.click('#menuButtons button'); await p.waitForTimeout(300);
  check('reprise refusée', (await st()) === 'pause');

  // 5) evening: resume, then finish the level -> scoreboard
  await setNow('2026-12-07T18:05:00');
  await p.click('#menuButtons button'); await p.waitForTimeout(300);
  check('reprise à 18h05', (await st()) === 'play');
  await p.evaluate(() => { window.__hdsTimeScale = 6; window.__hds.skipTo(85); });
  for (let k = 0; k < 60 && !(await p.evaluate(() => !!window.__hds.boss)); k++) await p.waitForTimeout(200);
  await p.evaluate(() => { window.__hdsTimeScale = 1; }); await p.waitForTimeout(2500);
  await p.evaluate(() => window.__hds.killBoss());
  for (let k = 0; k < 60 && (await st()) !== 'clear'; k++) await p.waitForTimeout(200);
  const bd = await p.evaluate(() => ({ board: window.__hds.board, rank: window.__hds.lastRank }));
  check('score inscrit au tableau', bd.board.length === 1 && bd.board[0].name === 'Quentin' && bd.board[0].lv === 1 && bd.rank === 1, bd);
  // second run with another name to check the ranking
  await p.evaluate(() => { window.__hds.setName('Jérôme'); });
  await p.waitForTimeout(1600);
  await p.screenshot({ path: `${outDir}/3-fin-niveau.png` });
  // menu "🏆 Tableau"
  const hasBoardBtn = await p.evaluate(() => [...document.querySelectorAll('#menuButtons button')].some(b => /Tableau/.test(b.textContent)));
  check('bouton Tableau sur la fin de niveau', hasBoardBtn);
  await p.evaluate(() => { const bt = [...document.querySelectorAll('#menuButtons button')].find(b => /Tableau/.test(b.textContent)); bt.click(); });
  await p.waitForTimeout(500);
  check('retour titre vue scores', (await st()) === 'title');
  await p.screenshot({ path: `${outDir}/4-tableau.png` });
  // inject a full board to check the display (10 rows, long names)
  await p.evaluate(() => {
    const names = ['Quentin', 'Jérôme', 'Martin', 'Ginette (32 ans de maison)', 'Le Stagiaire', 'Compta', 'Directeur1234', 'Sophie', 'Karim', 'Nathalie'];
    const b = window.__hds.board; b.length = 0;
    names.forEach((n, i) => b.push({ id: i + 1, name: n, score: 300000 - i * 27000, lv: 11 - i, win: i < 2, date: '07/12/2026' }));
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${outDir}/5-tableau-plein.png` });
  // mail contains the board
  await p.evaluate(() => window.__hds.send()); await p.waitForTimeout(200);
  const body = decodeURIComponent((await p.evaluate(() => window.__hds.lastMail)).split('&body=')[1] || '');
  check('e-mail contient le tableau', /Tableau des scores/.test(body) && /Ginette/.test(body), body.split('\n').slice(0, 18).join('\n'));
  // office hours on the title in scoreboard view
  await setNow('2026-12-08T09:15:00');
  await p.screenshot({ path: `${outDir}/6-titre-ferme-tableau.png` });

  console.log(JSON.stringify({ ok: errors.length === 0 && checks.every(x => x.ok), checks, errors: errors.slice(0, 20) }, null, 1));
  await b.close();
})();
