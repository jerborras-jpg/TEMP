// « Sauvegarde automatique » super weapon (2 clones, 10 s): node tools/test_clones.js <file.html> <captures folder>
// Checks: the bonus gives 10 s, two clones appear on each side, each main-weapon shot is copied 3 times
// (plane + 2 clones), the clones vanish after 10 s with the message, the super weapons alternate each level.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, outDir = '.'] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const res = [];
  for (const dev of ['iPhone 13', 'Desktop Chrome']) {
    const tag = dev.replace(/\s+/g, '').toLowerCase();
    const c = await b.newContext({ ...devices[dev] }); const p = await c.newPage();
    const errors = [], check = (name, ok, info) => res.push({ dev, name, ok: !!ok, info: ok ? undefined : info });
    p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await p.addInitScript(() => { window.__hdsTest = true; window.__hdsScoreApi = ''; window.__hdsFakeNow = '2026-12-05T10:00:00'; });
    await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(900);
    await p.evaluate(() => { window.__hds.setName('Testeur'); window.__hds.startLevel(0); window.__hds.god(); });
    await p.waitForTimeout(500);
    await p.evaluate(() => window.__hds.give('clone'));
    const t0 = await p.evaluate(() => window.__hds.player.clone);
    check('bonus : 10 s de clones', t0 > 9.5 && t0 <= 10, t0);
    await p.waitForTimeout(700);
    const cl = await p.evaluate(() => ({ c: window.__hds.clones, x: window.__hds.player.x, y: window.__hds.player.y }));
    check('2 clones, un de chaque côté', cl.c.length === 2 && cl.c[0].x < cl.x - 40 && cl.c[1].x > cl.x + 40, cl);
    if (dev === 'Desktop Chrome') await p.keyboard.down('Space');
    await p.waitForTimeout(600);
    const sh = await p.evaluate(() => window.__hds.shots);
    const n = sh.filter(s => !s.clone).length, k = sh.filter(s => s.clone).length;
    check('les clones copient chaque tir (×2 en plus)', n > 0 && k >= 1.5 * n, { avion: n, clones: k });
    await p.screenshot({ path: `${outDir}/${tag}-clones.png` });
    await p.waitForTimeout(10000);
    const end = await p.evaluate(() => ({ t: window.__hds.player.clone, c: window.__hds.clones.length }));
    check('fin après 10 s : plus de clones', end.t === 0 && end.c === 0, end);
    await p.waitForTimeout(500);
    const sh2 = await p.evaluate(() => window.__hds.shots.filter(s => s.clone).length);
    check('plus aucun tir de clone ensuite', sh2 === 0, sh2);
    if (dev === 'Desktop Chrome') await p.keyboard.up('Space');
    // guaranteed super weapon per level: fibre, missile, clone in turn
    const kinds = [];
    for (const i of [0, 1, 2]) {
      await p.evaluate(i => { window.__hds.startLevel(i); window.__hds.god(); window.__hds.skipTo(26); }, i);   // drop at 30 % of the boss time (~27 s)
      await p.waitForTimeout(2200);
      kinds.push(await p.evaluate(() => window.__hds.pickups.map(q => q.type).filter(t => ['fibre', 'missile', 'clone'].includes(t)).join('+')));
    }
    check('super-arme garantie : fibre, missiles, clones à tour de rôle', kinds.join(',') === 'fibre,missile,clone', kinds);
    check('aucune erreur JavaScript', errors.length === 0, errors);
    await c.close();
  }
  await b.close();
  const failed = res.filter(r => !r.ok);
  console.log(JSON.stringify({ total: res.length, failed }, null, 1));
  process.exit(failed.length ? 1 : 0);
})();
