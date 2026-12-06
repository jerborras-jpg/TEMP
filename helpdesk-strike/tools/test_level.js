// Banc de test d'un niveau : node tools/test_level.js <fichier.html> <index du niveau (0 = premier)> <dossier captures>
// Joue le niveau en accéléré (x4) avec le joueur invincible, prend des captures, bat le boss
// et vérifie l'écran de fin. Affiche un résumé JSON (erreurs, ennemis, projectiles…).
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, idxS, outDir = '.'] = process.argv.slice(2);
  const idx = +idxS;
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
  await p.waitForTimeout(800);
  const levels = await p.evaluate(() => window.__hds && window.__hds.levels);
  if (!levels || !levels[idx]) { console.log(JSON.stringify({ ok: false, errors, levels }, null, 1)); await b.close(); process.exit(1); }
  await p.screenshot({ path: `${outDir}/0-titre.png` });
  await p.evaluate(i => { window.__hds.startLevel(i); window.__hds.god(true); window.__hdsTimeScale = 4; }, idx);
  const sample = { maxEnemies: 0, maxBullets: 0, spawnedAny: false };
  const shots = [3, 8, 14, 19];  // secondes réelles (x4 = 12, 32, 56, 76 s de jeu)
  let t0 = Date.now(), k = 0;
  // petit pilote automatique : va-et-vient horizontal
  while (true) {
    const st = await p.evaluate(() => ({ s: window.__hds.state, t: window.__hds.time, e: window.__hds.enemies, b: window.__hds.bullets, boss: !!window.__hds.boss }));
    sample.maxEnemies = Math.max(sample.maxEnemies, st.e); sample.maxBullets = Math.max(sample.maxBullets, st.b);
    if (st.e > 0) sample.spawnedAny = true;
    await p.evaluate(() => { const pl = window.__hds.player; pl.x = 240 + Math.sin(Date.now() / 700) * 170; pl.inv = 1e9; });
    const el = (Date.now() - t0) / 1000;
    if (k < shots.length && el >= shots[k]) { await p.screenshot({ path: `${outDir}/${k + 1}-jeu-t${Math.round(st.t)}.png` }); k++; }
    if (st.boss) break;
    if (el > 60) { errors.push('timeout : le boss n\'est jamais apparu'); break; }
    await p.waitForTimeout(250);
  }
  await p.evaluate(() => { window.__hdsTimeScale = 1; });
  await p.waitForTimeout(4500);
  await p.screenshot({ path: `${outDir}/5-boss-phase1.png` });
  await p.evaluate(() => window.__hds.setBossHp(0.55)); await p.waitForTimeout(3500);
  await p.screenshot({ path: `${outDir}/6-boss-phase2.png` });
  await p.evaluate(() => window.__hds.setBossHp(0.25)); await p.waitForTimeout(3500);
  await p.screenshot({ path: `${outDir}/7-boss-phase3.png` });
  await p.evaluate(() => window.__hds.killBoss());
  await p.waitForTimeout(7000);
  const fin = await p.evaluate(() => ({ state: window.__hds.state, score: window.__hds.score }));
  await p.screenshot({ path: `${outDir}/8-fin.png` });
  console.log(JSON.stringify({ ok: errors.length === 0 && fin.state === 'clear', level: levels[idx], fin, sample, errors: errors.slice(0, 30) }, null, 1));
  await b.close();
})();
