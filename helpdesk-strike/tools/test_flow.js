// Full game flow test: node tools/test_flow.js <file.html> <captures folder>
// Checks the required name, the chaining of every level, the victory screen and the content of the score email.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, outDir = '.'] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'] });
  const p = await c.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  // fixed time outside office hours (Saturday) so tests don't depend on the real time
  await p.addInitScript(() => { window.__hdsTest = true; window.__hdsScoreApi = '';  /* offline mode: no real server during tests */ window.__hdsFakeNow = '2026-12-05T10:00:00'; });
  await p.goto('file://' + path.resolve(file));
  await p.waitForTimeout(900);
  const levels = await p.evaluate(() => window.__hds.levels);
  await p.screenshot({ path: `${outDir}/00-titre.png` });
  // 1) without a name: refused
  await p.fill('#nameInput', '');
  await p.click('#menuButtons button');
  await p.waitForTimeout(300);
  const refused = await p.evaluate(() => ({ s: window.__hds.state, msg: document.getElementById('menuMsg').textContent }));
  await p.screenshot({ path: `${outDir}/01-nom-requis.png` });
  // 2) with a name
  await p.fill('#nameInput', 'Quentin');
  await p.click('#menuButtons button');
  await p.waitForTimeout(500);
  const hangar = await p.evaluate(() => window.__hds.state);
  await p.screenshot({ path: `${outDir}/01b-hangar.png` });
  await p.click('#menuButtons button');   // hangar (plane choice): take off with the remembered plane
  await p.waitForTimeout(500);
  const started = await p.evaluate(() => ({ s: window.__hds.state, i: window.__hds.levelIndex }));
  const per = [];
  for (let i = 0; i < levels.length; i++) {
    const t0 = Date.now();
    await p.evaluate(() => { window.__hds.god(true); window.__hdsTimeScale = 6; });
    // speed through: play 6 s of waves then jump close to the boss
    await p.waitForTimeout(1500);
    const bt = await p.evaluate(() => (window.__hds.boss ? 0 : 1));
    if (bt) await p.evaluate(() => { const L = window.HDS.api.level; window.__hds.skipTo((L.bossAt || 92) - 5); });
    let ok = false;
    for (let k = 0; k < 80; k++) { if (await p.evaluate(() => !!window.__hds.boss)) { ok = true; break; } await p.waitForTimeout(200); }
    await p.evaluate(() => { window.__hdsTimeScale = 1; });
    await p.waitForTimeout(2500);
    await p.evaluate(() => window.__hds.killBoss());
    let st = '';
    for (let k = 0; k < 60; k++) { st = await p.evaluate(() => window.__hds.state); if (st === 'clear') break; await p.waitForTimeout(200); }
    await p.waitForTimeout(1600);
    await p.screenshot({ path: `${outDir}/${String(i + 2).padStart(2, '0')}-fin-niveau-${i + 1}.png` });
    const btn = await p.evaluate(() => document.querySelector('#menuButtons button') && document.querySelector('#menuButtons button').textContent);
    per.push({ level: i + 1, name: levels[i], boss: ok, state: st, next: btn, secs: Math.round((Date.now() - t0) / 1000) });
    await p.click('#menuButtons button');
    await p.waitForTimeout(700);
  }
  await p.waitForTimeout(1500);
  const fin = await p.evaluate(() => ({ s: window.__hds.state, score: window.__hds.score }));
  await p.screenshot({ path: `${outDir}/99-victoire.png` });
  await p.evaluate(() => window.__hds.send());
  await p.waitForTimeout(300);
  const mail = await p.evaluate(() => window.__hds.lastMail);
  const m = /^mailto:([^?]+)\?subject=([^&]*)&body=(.*)$/.exec(mail || '');
  const out = { ok: errors.length === 0 && refused.s === 'title' && hangar === 'hangar' && started.s === 'play' && fin.s === 'victory' && !!m && per.every(x => x.state === 'clear'),
    levels: levels.length, refused, hangar, started, per, fin,
    mail: m ? { to: m[1], subject: decodeURIComponent(m[2]), body: decodeURIComponent(m[3]) } : mail, errors: errors.slice(0, 30) };
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
