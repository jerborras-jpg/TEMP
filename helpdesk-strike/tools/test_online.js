// Online scoreboard test (simulated server): node tools/test_online.js <file.html> <captures folder>
// The Apps Script server is emulated by Playwright (route) with the same rules as server/scores.gs.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, outDir = '.'] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const API = 'https://scores.test/macros/s/X/exec';
  const rows = [
    { id: 'a1', name: 'Martin', score: 180000, lv: 8, win: false, date: '01/12/2026' },
    { id: 'a2', name: 'Quentin', score: 265795, lv: 11, win: true, date: '05/12/2026' },
    { id: 'a3', name: 'Sophie', score: 22000, lv: 1, win: false, date: '03/12/2026' },
  ];
  let online = true, posts = [];
  const top = () => rows.slice().sort((a, b) => b.score - a.score).slice(0, 10);
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'] });
  const p = await c.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  await p.route('https://scores.test/**', async route => {
    if (!online) return route.abort();
    const req = route.request();
    if (req.method() === 'POST') {
      const data = JSON.parse(req.postData() || '{}'); posts.push(data);
      for (const r of data.runs || []) {
        const o = rows.find(x => x.id === r.id);
        if (o) { if (r.score >= o.score) Object.assign(o, r); else { o.lv = Math.max(o.lv, r.lv); o.win = o.win || r.win; } }
        else rows.push({ id: r.id, name: r.name, score: r.score, lv: r.lv, win: r.win, date: r.date });
      }
    }
    route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, top: top() }) });
  });
  await p.addInitScript(api => { window.__hdsFakeNow = '2026-12-05T10:00:00'; window.__hdsScoreApi = api; }, API);
  await p.goto('file://' + path.resolve(file));
  await p.waitForTimeout(1500);
  const t0 = await p.evaluate(() => ({ st: window.__hds.boardStatus, n: window.__hds.board.length, first: window.__hds.board[0] && window.__hds.board[0].name }));
  await p.screenshot({ path: `${outDir}/01-titre-en-ligne.png` });

  // a game: clear level 1
  await p.fill('#nameInput', 'Jérôme');
  await p.click('#menuButtons button');
  await p.waitForTimeout(500);
  await p.evaluate(() => { window.__hds.god(true); const L = window.HDS.api.level; window.__hds.skipTo((L.bossAt || 92) - 2); });
  for (let k = 0; k < 60 && !(await p.evaluate(() => !!window.__hds.boss)); k++) await p.waitForTimeout(200);
  await p.waitForTimeout(1500);
  await p.evaluate(() => window.__hds.killBoss());
  for (let k = 0; k < 60 && (await p.evaluate(() => window.__hds.state)) !== 'clear'; k++) await p.waitForTimeout(200);
  await p.waitForTimeout(1800);
  const t1 = await p.evaluate(() => ({ st: window.__hds.boardStatus, pending: window.__hds.pending.length, rank: window.__hds.lastRank, score: window.__hds.score }));
  await p.screenshot({ path: `${outDir}/02-fin-niveau.png` });

  // network down: abandon a second game -> waiting
  online = false;
  await p.click('#menuButtons button');   // next level
  await p.waitForTimeout(800);
  await p.evaluate(() => window.__hds.clear());
  await p.waitForTimeout(2500);
  const t2 = await p.evaluate(() => ({ st: window.__hds.boardStatus, pending: window.__hds.pending.length }));
  await p.evaluate(() => window.HDS && 0);
  await p.click('#menuButtons button:last-child');  // Menu
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${outDir}/03-hors-ligne.png` });

  // network back
  online = true;
  await p.evaluate(() => window.__hds.sync());
  await p.waitForTimeout(1200);
  const t3 = await p.evaluate(() => ({ st: window.__hds.boardStatus, pending: window.__hds.pending.length, board: window.__hds.board.map(x => `${x.name}:${x.score}:${x.lv}`) }));
  await p.screenshot({ path: `${outDir}/04-retour-en-ligne.png` });
  await p.evaluate(() => window.__hds.send());
  await p.waitForTimeout(200);
  const mail = decodeURIComponent((await p.evaluate(() => window.__hds.lastMail)) || '');
  const me = rows.find(r => r.name === 'Jérôme');
  const ok = t0.st === 'online' && t0.n === 3 && t0.first === 'Quentin' && t1.st === 'online' && t1.pending === 0 && t1.rank > 0
    && t2.st === 'offline' && t2.pending === 1 && t3.st === 'online' && t3.pending === 0 && !!me && me.lv === 2
    && /Tableau des scores \(en ligne\)/.test(mail) && errors.length === 0;
  console.log(JSON.stringify({ ok, t0, t1, t2, t3, server: rows, posts: posts.length, mailHasOnline: /en ligne/.test(mail), errors }, null, 1));
  await b.close();
})();
