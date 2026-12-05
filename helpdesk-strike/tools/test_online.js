// Online ranking test, game + real server script (server/scores.gs run by tools/gas_mock.js):
// node tools/test_online.js <file.html> <captures folder>
// HDS_SERVER=worker node tools/test_online.js …  -> same test against server/cloudflare-worker.js
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const WORKER = process.env.HDS_SERVER === 'worker';
const { load } = require(WORKER ? './worker_mock' : './gas_mock');
(async () => {
  const [file, outDir = '.'] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const API = 'https://script.test/macros/s/X/exec';
  const S = await load('2026-12-05T10:00:00+01:00');
  // other players already ranked
  for (const [name, sc] of [['Sophie', 26000], ['Quentin', 61000]]) {
    const a = await S.post({ action: 'start', name, startLevel: 0 }); S.clock.advance(120);
    await S.post({ action: 'level', run: a.run, key: a.key, level: 0, levelScore: sc, gameTime: 115, kills: 90 });
  }
  let online = true;
  const b = await chromium.launch();
  const errors = [];
  const page = async () => {
    const c = await b.newContext({ ...devices['iPhone 13'] });
    const p = await c.newPage();
    p.on('pageerror', e => errors.push('pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errors.push(m.text()); });
    await c.route('https://script.test/**', async route => {
      if (!online) return route.abort();
      const req = route.request(), u = new URL(req.url());
      const out = await (req.method() === 'POST' ? S.post(req.postData() || '') : S.get(Object.fromEntries(u.searchParams)));
      route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(out) });
    });
    await p.addInitScript(api => { window.__hdsTest = true; window.__hdsFakeNow = '2026-12-05T10:00:00'; window.__hdsScoreApi = api; }, API);
    await p.goto('file://' + path.resolve(file));
    await p.waitForTimeout(1500);
    return p;
  };
  const clearLevel = async (p, serverSecs) => {
    await p.evaluate(() => { window.__hds.god(true); const L = window.HDS.api.level; window.__hds.skipTo((L.bossAt || 92) - 1); });
    for (let k = 0; k < 60 && !(await p.evaluate(() => !!window.__hds.boss)); k++) await p.waitForTimeout(200);
    await p.waitForTimeout(1200);
    S.clock.advance(serverSecs);
    await p.evaluate(() => window.__hds.killBoss());
    for (let k = 0; k < 60 && (await p.evaluate(() => window.__hds.state)) !== 'clear'; k++) await p.waitForTimeout(200);
    await p.waitForTimeout(1800);
    return p.evaluate(() => ({ state: window.__hds.state, line: window.__hds.rankLine(), rank: window.__hds.lastRank, st: window.__hds.boardStatus, retry: window.__hds.retry.length }));
  };
  const res = [];
  const check = (name, cond, info) => res.push({ ok: !!cond, name, info: cond ? undefined : info });

  // 1) title: monthly ranking of all players
  const p = await page();
  const t0 = await p.evaluate(() => ({ st: window.__hds.boardStatus, names: window.__hds.board.map(x => x.name) }));
  check('titre : classement en ligne du mois', t0.st === 'online' && t0.names.join() === 'Quentin,Sophie', t0);
  await p.screenshot({ path: `${outDir}/01-titre-classement.png` });

  // 2) a legit game: level 1 validated
  await p.fill('#nameInput', 'Jérôme');
  await p.click('#menuButtons button'); await p.waitForTimeout(500);
  await p.click('#menuButtons button');   // hangar (plane choice): take off with the remembered plane
  await p.waitForTimeout(800);
  const l1 = await clearLevel(p, 120);
  check('niveau 1 validé par le serveur', /Score officiel/.test(l1.line) && l1.rank >= 1, l1);
  await p.screenshot({ path: `${outDir}/02-niveau-valide.png` });

  // 3) level 2 with the network down, then resend
  await p.click('#menuButtons button'); await p.waitForTimeout(800);
  online = false;
  const l2 = await clearLevel(p, 125);
  check('réseau coupé : niveau gardé en attente', l2.retry === 1 && /Envoi/.test(l2.line), l2);
  online = true;
  S.clock.advance(60);
  await p.evaluate(() => window.__hds.sync()); await p.waitForTimeout(1500);
  const l2b = await p.evaluate(() => ({ line: window.__hds.rankLine(), retry: window.__hds.retry.length, official: window.__hds.srv.official }));
  check('retour du réseau : niveau 2 validé', l2b.retry === 0 && l2b.official > 0 && /Score officiel/.test(l2b.line), l2b);
  await p.screenshot({ path: `${outDir}/03-apres-reseau.png` });

  // 4) sped-up game: the server refuses
  await p.click('#menuButtons button:last-child'); await p.waitForTimeout(800);   // Menu
  await p.click('#menuButtons button'); await p.waitForTimeout(500);              // New game
  await p.click('#menuButtons button'); await p.waitForTimeout(800);              // hangar (plane choice): take off with the remembered plane
  const l3 = await clearLevel(p, 20);   // only 20 s of real time
  check('jeu accéléré : partie non classée', /non classée/.test(l3.line), l3);
  await p.screenshot({ path: `${outDir}/04-jeu-accelere.png` });

  // 5) another device takes the name "Quentin"
  const p2 = await page();
  await p2.fill('#nameInput', 'Quentin');
  await p2.click('#menuButtons button'); await p2.waitForTimeout(500);
  await p2.click('#menuButtons button'); await p2.waitForTimeout(1500);   // hangar (plane choice): take off with the remembered plane
  const n2 = await p2.evaluate(() => ({ line: window.__hds.rankLine(), msg: document.getElementById('menuMsg').textContent }));
  const n2s = await p2.evaluate(() => window.__hds.state);
  check('nom déjà pris sur un autre appareil : retour au titre avec message', /déjà utilisé/.test(n2.msg) && n2s === 'title', { n2, n2s });
  await p2.screenshot({ path: `${outDir}/05-nom-pris.png` });

  // 5b) no score kept on the device (only name, key, plane, unlocked levels)
  const ls = await p.evaluate(() => Object.keys(localStorage));
  check('aucun score stocké sur l\'appareil', !ls.some(k => ['hds_hi', 'hds_best', 'hds_board', 'hds_retry'].includes(k)) && ls.includes('hds_key'), ls);

  // 6) test hooks absent outside test mode
  const c3 = await b.newContext({ ...devices['iPhone 13'] }); const p3 = await c3.newPage();
  await p3.goto('file://' + path.resolve(file)); await p3.waitForTimeout(1000);
  const hooks = await p3.evaluate(() => ({ hds: typeof window.__hds, HDS: typeof window.HDS }));
  check('hors test : aucun accès console au jeu', hooks.hds === 'undefined' && hooks.HDS === 'undefined', hooks);

  // final title + sheet
  await p.click('#menuButtons button:last-child').catch(() => {}); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${outDir}/06-titre-final.png` });
  const board = (await S.get({})).top.map(x => `${x.name}:${x.score}:${x.lv}`);
  check('classement final', board[0].startsWith('Quentin') && board.some(x => x.startsWith('Jérôme')), board);
  check('aucune erreur JavaScript', errors.length === 0, errors);
  const ok = res.every(x => x.ok);
  console.log(JSON.stringify({ ok, passed: res.filter(x => x.ok).length, total: res.length, failed: res.filter(x => !x.ok), board,
    server: WORKER ? 'cloudflare-worker' : 'scores.gs', sheet: S.sheets ? S.sheets.Parties.data.map(r => r.slice(0, 9).map(String)) : S.runs().map(r => [r.name, r.cleared, r.score, r.flags]) }, null, 1));
  await b.close();
  process.exit(ok ? 0 : 1);
})();
