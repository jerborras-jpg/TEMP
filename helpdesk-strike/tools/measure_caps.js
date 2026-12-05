// Measures a "best case" score per level to set the server's anti-cheat limits (CAP / FLAG in server/scores.gs):
// invincible player, weapon at max, sweeping the whole screen, boss fought for real (killed after 40 s of game time at most).
// node tools/measure_caps.js <file.html> [first index] [last index]
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const [file, a = '0', z] = process.argv.slice(2);
  const b = await chromium.launch();
  const out = [];
  const c = await b.newContext({ ...devices['iPhone 13'] });
  const p = await c.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => { window.__hdsTest = true; window.__hdsFakeNow = '2026-12-05T10:00:00'; window.__hdsTimeScale = 4; });
  await p.goto('file://' + path.resolve(file));
  await p.waitForTimeout(800);
  const n = await p.evaluate(() => window.__hds.levels.length);
  const last = z === undefined ? n - 1 : +z;
  for (let i = +a; i <= last; i++) {
    await p.evaluate(i => { window.__hds.startLevel(i); window.__hds.god(true); window.__hds.player.weapon = 4; }, i);
    const r = await p.evaluate(() => new Promise(res => {
      const H = window.HDS.api.H; let bossT = -1;
      const iv = setInterval(() => {
        const h = window.__hds, pl = h.player;
        if (!pl) return;
        pl.weapon = 4; pl.inv = 1e9;
        const t = h.time;
        pl.x = 240 + Math.sin(t * 1.7) * 200; pl.y = H - 170 + Math.sin(t * 0.9) * 60;
        if (h.boss && bossT < 0) bossT = t;
        if (h.boss && bossT >= 0 && t - bossT > 40) h.killBoss();
        if (h.state === 'clear' || h.state === 'victory') { clearInterval(iv); res({ score: h.score, bossAt: Math.round(bossT), bossTime: Math.round(t - bossT) }); }
      }, 50);
    }));
    out.push({ level: i + 1, name: (await p.evaluate(() => window.HDS.api.level.name)), ...r });
    console.error(JSON.stringify(out[out.length - 1]));
  }
  console.log(JSON.stringify({ ok: errors.length === 0, out, errors: errors.slice(0, 5) }, null, 1));
  await b.close();
})();
