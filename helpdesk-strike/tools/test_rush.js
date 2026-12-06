// Boss rush test (scroll acceleration + louder sound before the boss): node tools/test_rush.js <file.html> <captures folder> [level numbers…]
// Measures the scroll speed (d scroll / d game time) before the panic, at the peak and after the boss arrival,
// checks there is no jump, the master volume boost, and that mute / pause are respected.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, outDir = '.', ...lv] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const levels = lv.length ? lv.map(Number) : [1, 11];
  const b = await chromium.launch();
  const out = [];
  for (const n of levels) {
    for (const dev of ['iPhone 13', 'iPhone SE']) {
      const tag = `niv${String(n).padStart(2, '0')}-${dev.replace(/\s+/g, '').toLowerCase()}`;
      const c = await b.newContext({ ...devices[dev] });
      const p = await c.newPage();
      const errors = [], checks = [];
      const check = (name, ok, info) => checks.push({ name, ok: !!ok, info });
      p.on('pageerror', e => errors.push('pageerror: ' + e.message));
      p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
      await p.addInitScript(() => { window.__hdsTest = true; window.__hdsScoreApi = '';  /* offline mode: no real server during tests */ window.__hdsFakeNow = '2026-12-05T10:00:00'; });
      await p.goto('file://' + path.resolve(file));
      await p.waitForTimeout(900);
      await p.fill('#nameInput', 'Testeur');
      await p.click('#menuButtons button');   // unlocks audio -> hangar
      await p.waitForTimeout(300);
      await p.click('#menuButtons button');   // « Décoller »
      await p.waitForTimeout(400);
      await p.evaluate(i => { window.__hds.god(true); if (i > 0) { window.__hds.startLevel(i); window.__hds.god(true); } }, n - 1);
      const lv = await p.evaluate(() => { const L = window.HDS.api.level; return { bt: L.bossAt || 92, speed: L.scrollSpeed || 55, lead: (L.panic && L.panic.lead) || 14 }; });
      const t0 = lv.bt - lv.lead;

      // 1) record every frame from bossAt-20 to bossAt+4
      await p.evaluate(t => {
        window.__hds.skipTo(t); window.__hdsTimeScale = 3; window.__rec = []; window.__recOn = true;
        const loop = () => {
          const h = window.__hds, a = h.audio;
          window.__rec.push({ lt: h.time, sc: h.scroll, rush: h.rush, boost: a.boost, gain: a.gain, ac: a.ctx, st: h.state });
          if (window.__recOn) requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }, lv.bt - 20);
      for (let k = 0; k < 100 && (await p.evaluate(() => window.__hds.time)) < lv.bt + 4; k++) await p.waitForTimeout(200);
      const rec = await p.evaluate(() => { window.__recOn = false; window.__hdsTimeScale = 1; return window.__rec; });
      const sp = [];
      for (let i = 1; i < rec.length; i++) {
        const a = rec[i - 1], z = rec[i], dl = z.lt - a.lt;
        if (dl > 1e-4 && a.st === 'play' && z.st === 'play') sp.push({ lt: z.lt, ratio: (z.sc - a.sc) / dl / lv.speed, boost: z.boost, gain: z.gain });
      }
      const before = sp.filter(s => s.lt > lv.bt - 19 && s.lt < t0 - 0.3);
      const peak = sp.reduce((m, s) => (s.ratio > m.ratio ? s : m), { ratio: 0 });
      const after = sp.filter(s => s.lt > lv.bt + 2.2);
      let jump = 0;
      for (let i = 1; i < sp.length; i++) jump = Math.max(jump, Math.abs(sp[i].ratio - sp[i - 1].ratio));
      const mono = rec.every((r, i) => !i || r.sc >= rec[i - 1].sc);
      const avg = a => a.reduce((s, x) => s + x.ratio, 0) / Math.max(1, a.length);
      check('vitesse normale avant la panique', before.length > 5 && before.every(s => Math.abs(s.ratio - 1) < 0.03), { n: before.length, avg: avg(before) });
      check('pic ×2.5–3 juste avant le boss', peak.ratio > 2.5 && peak.ratio < 3.05 && peak.lt > lv.bt - 1.5 && peak.lt < lv.bt + 0.6, peak);
      check('retour à la normale 2 s après le boss', after.length > 5 && after.every(s => Math.abs(s.ratio - 1) < 0.03), { n: after.length, avg: avg(after) });
      check('pas de saut de vitesse', jump < 0.12, jump);
      check('défilement continu', mono);
      const mid = sp.filter(s => s.lt > t0 + 0.3 && s.lt < lv.bt - 0.3);
      check('accélération progressive', mid.length > 10 && mid.every((s, i) => !i || s.ratio >= mid[i - 1].ratio - 0.02), mid.length);
      const bBefore = Math.max(...before.map(s => s.boost)), bPeak = Math.max(...sp.map(s => s.boost)), bAfter = after.length ? after[after.length - 1].boost : 0;
      check('volume +40 % au pic', Math.abs(bBefore - 1) < 1e-6 && bPeak > 1.37 && bPeak <= 1.4001, { bBefore, bPeak });
      check('volume légèrement plus fort pendant le boss', bAfter > 1.01 && bAfter < 1.15, bAfter);
      const running = rec.some(r => r.ac === 'running');
      if (running) {
        const gB = before.length ? before[before.length - 1].gain : 0, gP = Math.max(...sp.map(s => s.gain || 0));
        check('gain maître suit le boost', Math.abs(gB - 0.75) < 0.03 && gP > 0.97 && gP < 1.08, { gB, gP });
      }

      // 2) screenshot in the middle of the rush (speed lines), then mute / pause respected near the peak
      await p.evaluate(() => { window.__hds.startLevel(window.__hds.levelIndex); window.__hds.god(true); });
      await p.evaluate(t => window.__hds.skipTo(t), lv.bt - 5.5);
      await p.waitForTimeout(700);
      await p.screenshot({ path: `${outDir}/${tag}-rush.png` });
      const r1 = await p.evaluate(() => ({ rush: window.__hds.rush, a: window.__hds.audio }));
      check('rush en cours à boss-5 s', r1.rush > 0.6, r1.rush);
      if (running) {
        await p.keyboard.press('m'); await p.waitForTimeout(100); await p.keyboard.press('m'); await p.waitForTimeout(500);
        const m = await p.evaluate(() => window.__hds.audio);
        check('muet respecté pendant le rush', m.mode === 2 && m.gain < 0.02, m);
        await p.keyboard.press('m'); await p.waitForTimeout(500);
        const m2 = await p.evaluate(() => window.__hds.audio);
        check('son rétabli', m2.mode === 0 && m2.gain > 0.9, m2);
        await p.keyboard.press('p'); await p.waitForTimeout(500);
        const ps = await p.evaluate(() => ({ s: window.__hds.state, a: window.__hds.audio }));
        check('pause : volume normal', ps.s === 'pause' && ps.a.boost === 1 && Math.abs(ps.a.gain - 0.75) < 0.03, ps);
      }
      out.push({ level: n, device: dev, ok: checks.every(x => x.ok) && errors.length === 0, peak: +peak.ratio.toFixed(2), audioTested: running, checks: checks.filter(x => !x.ok), errors });
      await c.close();
    }
  }
  const ok = out.every(x => x.ok);
  console.log(JSON.stringify({ ok, out }, null, 1));
  await b.close();
})();
