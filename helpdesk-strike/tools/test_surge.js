// « Onduleur en surtension » super weapon (electric field, 10 s): node tools/test_surge.js <file.html> <captures folder>
// Checks: 10 s bonus, enemy projectiles that touch the field are destroyed (no patience lost), arcs hit nearby
// enemies and damage them, the field stops after 10 s, level 4 gets it as its guaranteed super weapon.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, outDir = '.'] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const res = [];
  for (const dev of ['iPhone 13', 'iPhone SE', 'Desktop Chrome']) {
    const tag = dev.replace(/\s+/g, '').toLowerCase();
    const c = await b.newContext({ ...devices[dev] }); const p = await c.newPage();
    const errors = [], check = (name, ok, info) => res.push({ dev, name, ok: !!ok, info: ok ? undefined : info });
    p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await p.addInitScript(() => { window.__hdsTest = true; window.__hdsScoreApi = ''; window.__hdsFakeNow = '2026-12-05T10:00:00'; });
    await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(900);
    await p.evaluate(() => { window.__hds.setName('Testeur'); window.__hds.startLevel(0); window.__hds.god(); });
    await p.waitForTimeout(2500);
    await p.evaluate(() => { window.__hds.god(false); window.__hds.player.inv = 0; window.__hds.give('surge'); });
    const t0 = await p.evaluate(() => window.__hds.player.surge);
    check('bonus : 10 s de champ électrique', t0 > 9.5 && t0 <= 10, t0);
    // a stream of enemy shots aimed straight at the plane
    const lives0 = await p.evaluate(() => window.__hds.player.lives);
    for (let i = 0; i < 6; i++) {
      await p.evaluate(() => { const q = window.__hds.player; for (const dx of [-30, 0, 30]) window.__hds.shoot(q.x + dx, q.y - 160, Math.PI / 2, 260, '📧', 22); });
      await p.waitForTimeout(250);
    }
    await p.waitForTimeout(900);
    const lives1 = await p.evaluate(() => window.__hds.player.lives);
    check('les projectiles qui touchent le champ sont détruits (aucune patience perdue)', lives1 === lives0, { lives0, lives1 });
    // enemies nearby: arcs
    await p.evaluate(() => window.__hds.skipTo(8));
    let arcs = 0;
    for (let i = 0; i < 20 && !arcs; i++) { await p.waitForTimeout(150); arcs = await p.evaluate(() => window.__hds.arcs); }
    check('des arcs électriques frappent les ennemis proches', arcs > 0, arcs);
    await p.screenshot({ path: `${outDir}/${tag}-champ.png` });
    await p.evaluate(() => window.__hds.god());
    await p.waitForTimeout(9000);
    const end = await p.evaluate(() => window.__hds.player.surge);
    check('fin après 10 s', end === 0, end);
    if (dev === 'Desktop Chrome') {   // level 4: guaranteed super weapon is the field
      await p.evaluate(() => { window.__hds.startLevel(3); window.__hds.god(); window.__hds.skipTo(26); });
      await p.waitForTimeout(2200);
      const k = await p.evaluate(() => window.__hds.pickups.map(q => q.type).filter(t => ['fibre', 'missile', 'clone', 'surge'].includes(t)).join('+'));
      check('niveau 4 : super-arme garantie = champ électrique', k === 'surge', k);
    }
    check('aucune erreur JavaScript', errors.length === 0, errors);
    await c.close();
  }
  await b.close();
  const failed = res.filter(r => !r.ok);
  console.log(JSON.stringify({ total: res.length, failed }, null, 1));
  process.exit(failed.length ? 1 : 0);
})();
