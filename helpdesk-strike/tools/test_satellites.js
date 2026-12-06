// El Director escort satellites: node tools/test_satellites.js <file.html> <captures folder>
// Checks 4 satellites orbit El Director (none on other planes), that they destroy enemy bullets they touch,
// that they protect the plane against a stream of shots, and the hangar / in-game drawing (iPhone 13 and SE).
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, outDir = '.'] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const out = [];
  for (const dev of ['iPhone 13', 'iPhone SE']) {
    const tag = dev.replace(/\s+/g, '').toLowerCase();
    const c = await b.newContext({ ...devices[dev] });
    const p = await c.newPage();
    const errors = [], checks = [];
    const check = (name, ok, info) => checks.push({ name, ok: !!ok, info: ok ? undefined : info });
    p.on('pageerror', e => errors.push('pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await p.addInitScript(() => { window.__hdsTest = true; window.__hdsScoreApi = '';  /* offline mode: no real server during tests */ window.__hdsFakeNow = '2026-12-05T10:00:00'; });
    await p.goto('file://' + path.resolve(file));
    await p.waitForTimeout(900);
    await p.fill('#nameInput', 'Testeur');
    await p.click('#menuButtons button');   // -> hangar
    await p.waitForTimeout(400);

    // other plane first: no satellites
    await p.evaluate(() => window.__hds.choosePlane('martino'));
    await p.click('#menuButtons button');   // « Décoller »
    await p.waitForTimeout(600);
    const none = await p.evaluate(() => window.__hds.satellites.length);
    check('Martino : pas de satellites', none === 0, none);
    // back to the hangar with El Director
    await p.evaluate(() => window.__hds.toTitle ? window.__hds.toTitle() : null);
    const st = await p.evaluate(() => window.__hds.state);
    if (st !== 'title') { await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(900); await p.fill('#nameInput', 'Testeur'); }
    await p.click('#menuButtons button'); await p.waitForTimeout(400);
    await p.evaluate(() => window.__hds.choosePlane('director'));
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${outDir}/${tag}-1-hangar-director.png` });
    await p.click('#menuButtons button');   // « Décoller »
    await p.waitForTimeout(600);
    await p.evaluate(() => { window.__hds.god(true); window.__hds.skipTo(6); });
    const H = await p.evaluate(() => window.HDS.api.H);
    const place = () => p.evaluate(H => { const pl = window.__hds.player; pl.x = 240; pl.y = H - 240; }, H);
    await place();

    // 1) 4 satellites around the plane, they move
    const s0 = await p.evaluate(() => ({ s: window.__hds.satellites, pl: { x: window.__hds.player.x, y: window.__hds.player.y } }));
    await p.waitForTimeout(250);
    const s1 = await p.evaluate(() => window.__hds.satellites);
    const dist = s0.s.map(q => Math.hypot(q.x - s0.pl.x, q.y - s0.pl.y));
    check('El Director : 4 satellites', s0.s.length === 4, s0);
    check('satellites en orbite autour de l\'avion', dist.every(d => d > 30 && d < 75), dist);
    check('les satellites tournent', Math.hypot(s1[0].x - s0.s[0].x, s1[0].y - s0.s[0].y) > 4, { s0: s0.s[0], s1: s1[0] });

    // 2) a bullet placed on a satellite is destroyed
    const n0 = await p.evaluate(() => window.__hds.satBlocked);
    await p.evaluate(() => {
      const api = window.HDS.api, q = window.__hds.satellites[0];
      window.__tb1 = api.eShot(q.x, q.y, Math.PI / 2, 5, '🐛', 22);
    });
    await p.waitForTimeout(150);
    const r1 = await p.evaluate(() => ({ dead: !!window.__tb1.dead, n: window.__hds.satBlocked }));
    check('tir touchant un satellite : détruit', r1.dead && r1.n > n0, { r1, n0 });

    // 3) a stream of shots aimed at the plane from all around: many are intercepted
    await place();
    const before = await p.evaluate(() => window.__hds.satBlocked);
    await p.evaluate(() => {
      const api = window.HDS.api, pl = api.player, list = [];
      for (let i = 0; i < 24; i++) {
        const a = -Math.PI / 2 + (i - 11.5) * 0.11, d = 230;
        const x = pl.x + Math.cos(a) * d, y = pl.y + Math.sin(a) * d;
        list.push(api.eShot(x, y, Math.atan2(pl.y - y, pl.x - x), 200, '📧', 22));
      }
      window.__tb2 = list;
    });
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${outDir}/${tag}-2-satellites-interceptent.png` });
    await p.waitForTimeout(900);
    const after = await p.evaluate(() => window.__hds.satBlocked);
    check('salve vers l\'avion : plusieurs tirs interceptés', after - before >= 4, { before, after });

    // 4) normal flight screenshot (enemies around)
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${outDir}/${tag}-3-vol.png` });
    check('aucune erreur JavaScript', errors.length === 0, errors);
    out.push({ dev, ok: checks.every(x => x.ok), checks: checks.filter(x => !x.ok), passed: checks.filter(x => x.ok).length, total: checks.length });
    await c.close();
  }
  await b.close();
  const ok = out.every(x => x.ok);
  console.log(JSON.stringify({ ok, out }, null, 1));
  process.exit(ok ? 0 : 1);
})();
