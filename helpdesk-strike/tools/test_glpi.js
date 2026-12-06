// GLPI barrier test (front-only shield): node tools/test_glpi.js <file.html> <captures folder>
// Checks the voice line, bullets blocked from the front only, refresh, expiry, the guaranteed drop, on iPhone 13 and iPhone SE.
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
    const check = (name, ok, info) => checks.push({ name, ok: !!ok, info });
    p.on('pageerror', e => errors.push('pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
    await p.addInitScript(() => {
      window.__hdsTest = true; window.__hdsScoreApi = '';  /* offline mode: no real server during tests */ window.__hdsFakeNow = '2026-12-05T10:00:00'; window.__said = [];
      if (window.speechSynthesis) {
        const orig = speechSynthesis.speak.bind(speechSynthesis);
        speechSynthesis.speak = u => { if (u.text.trim()) window.__said.push({ t: u.text, pitch: u.pitch, rate: u.rate, lang: u.lang }); try { orig(u); } catch (_) {} };
      }
    });
    await p.goto('file://' + path.resolve(file));
    await p.waitForTimeout(900);
    await p.fill('#nameInput', 'Testeur');
    await p.click('#menuButtons button');   // the tap unlocks audio and voices -> hangar
    await p.waitForTimeout(300);
    await p.click('#menuButtons button');   // « Décoller »
    await p.waitForTimeout(400);
    await p.evaluate(() => { window.__hds.god(true); window.__hds.skipTo(6); });
    const H = await p.evaluate(() => window.HDS.api.H);
    // player in the middle, a bit low
    const place = () => p.evaluate(H => { const pl = window.__hds.player; pl.x = 240; pl.y = H - 220; }, H);
    await place();

    // 1) pick it up
    await p.evaluate(() => window.__hds.give('glpi'));
    await p.waitForTimeout(150);
    const g0 = await p.evaluate(() => { const g = window.__hds.glpi; return g && { t: g.t, n: g.n, spoke: g.spoke }; });
    check('GLPI actif après ramassage', g0 && g0.t > 9.5, g0);
    const said = await p.evaluate(() => window.__said.filter(x => /ticket/i.test(x.t)));
    check('voix « Ouvrez un ticket »', said.length === 1 && /Ouvrez un ticket, s'il vous plaît/.test(said[0].t) && Math.abs(said[0].pitch - 0.8) < 0.01 && Math.abs(said[0].rate - 1) < 0.01, said);

    // 2) bullets: front ones must be closed, side / behind ones must not
    await place();
    await p.evaluate(() => {
      const api = window.HDS.api, pl = api.player, sh = [];
      const at = (x, y) => Math.atan2(pl.y - y, pl.x - x);
      const front = [[0, -260], [-90, -250], [90, -250], [-170, -170], [170, -170]].map(([dx, dy]) => api.eShot(pl.x + dx, pl.y + dy, at(pl.x + dx, pl.y + dy), 260, '🎫', 22));
      const other = [
        api.eShot(pl.x - 230, pl.y, 0, 260, '📧', 22),                     // from the left side, horizontal
        api.eShot(pl.x + 230, pl.y - 10, Math.PI, 260, '📧', 22),          // from the right side
        api.eShot(pl.x + 22, pl.y + 220, -Math.PI / 2, 260, '📧', 22),     // from behind, passes next to the plane and through the arc
        api.eShot(pl.x - 200, pl.y + 200, at(pl.x - 200, pl.y + 200), 260, '📧', 22),  // diagonal from behind
      ];
      window.__tb = { front, other };
    });
    await p.waitForTimeout(620);
    await p.screenshot({ path: `${outDir}/${tag}-1-glpi-tirs.png` });
    await p.waitForTimeout(1400);
    const res = await p.evaluate(() => ({
      front: window.__tb.front.map(b => ({ closed: !!b.closed, dead: !!b.dead })),
      other: window.__tb.other.map(b => ({ closed: !!b.closed, dead: !!b.dead, y: Math.round(b.y), x: Math.round(b.x) })),
      n: window.__hds.glpi && window.__hds.glpi.n,
    }));
    check('tirs de face bloqués par l\'arc', res.front.every(x => x.closed), res.front);
    check('tirs de côté / de derrière non bloqués', res.other.every(x => !x.closed), res.other);
    check('compteur de tickets clos', res.n >= 5, res.n);

    // 3) refresh while active
    const before = await p.evaluate(() => window.__hds.glpi.t);
    await p.evaluate(() => window.__hds.give('glpi'));
    await p.waitForTimeout(100);
    const after = await p.evaluate(() => ({ t: window.__hds.glpi.t, n: window.__hds.glpi.n }));
    check('rafraîchi en le reprenant', before < 8.5 && after.t > 9.5 && after.n === res.n, { before, after });
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${outDir}/${tag}-2-glpi-bulle.png` });

    // 4) expiry (10 s)
    await p.evaluate(() => { window.__hdsTimeScale = 5; });
    let gone = false;
    for (let k = 0; k < 40 && !gone; k++) { await p.waitForTimeout(200); gone = await p.evaluate(() => !window.__hds.glpi); }
    await p.evaluate(() => { window.__hdsTimeScale = 1; });
    check('GLPI expire après 10 s', gone);
    // after expiry, a front bullet is not blocked any more
    await place();
    await p.evaluate(() => { const api = window.HDS.api, pl = api.player; window.__tb2 = api.eShot(pl.x, pl.y - 250, Math.PI / 2, 260, '🎫', 22); });
    await p.waitForTimeout(1400);
    check('plus de blocage après expiration', await p.evaluate(() => !window.__tb2.closed));

    // 5) guaranteed drop in the middle of the level, then collected
    const bt = await p.evaluate(() => window.HDS.api.level.bossAt || 92);
    await p.evaluate(t => window.__hds.skipTo(t), Math.round(bt * 0.48) - 0.5);
    let pk = null;
    for (let k = 0; k < 20 && !pk; k++) { await p.waitForTimeout(150); pk = await p.evaluate(() => { const k = window.__hds.pickups.find(k => k.type === 'glpi'); return k && { x: k.x, y: k.y }; }); }
    check('bonus GLPI garanti en milieu de niveau', !!pk, pk);
    if (pk) {
      await p.evaluate(() => { const k = window.__hds.pickups.find(k => k.type === 'glpi'); k.y = 300; });
      await p.waitForTimeout(250);
      await p.screenshot({ path: `${outDir}/${tag}-3-bonus-glpi.png` });
      await p.evaluate(() => { const k = window.__hds.pickups.find(k => k.type === 'glpi'); const pl = window.__hds.player; pl.x = k.x; pl.y = k.y + 10; });
      await p.waitForTimeout(250);
      check('bonus ramassé -> GLPI actif', await p.evaluate(() => !!window.__hds.glpi && window.__hds.glpi.t > 9));
    }

    // 6) during the boss fight (HUD placement), then screenshot
    await p.evaluate(t => { window.__hdsTimeScale = 4; window.__hds.skipTo(t); }, bt - 1);
    for (let k = 0; k < 40 && !(await p.evaluate(() => window.__hds.boss && !window.__hds.boss.entering)); k++) await p.waitForTimeout(200);
    await p.evaluate(() => { window.__hdsTimeScale = 1; window.__hds.give('glpi'); });
    await place();
    await p.waitForTimeout(3600);
    await p.screenshot({ path: `${outDir}/${tag}-4-glpi-boss.png` });
    check('boss présent', await p.evaluate(() => !!window.__hds.boss));

    out.push({ device: dev, ok: checks.every(x => x.ok) && errors.length === 0, checks: checks.filter(x => !x.ok).length ? checks : checks.map(x => x.name), errors });
    await c.close();
  }
  const ok = out.every(x => x.ok);
  console.log(JSON.stringify({ ok, out }, null, 1));
  await b.close();
})();
