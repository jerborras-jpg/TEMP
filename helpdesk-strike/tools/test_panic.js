// Pre-boss panic test (phones + voices): node tools/test_panic.js <file.html> <captures folder> [level numbers…]
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, outDir = '.', ...lv] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const levels = lv.length ? lv.map(Number) : [1, 4, 5, 10, 11];
  const b = await chromium.launch();
  const out = [];
  for (const n of levels) {
    const c = await b.newContext({ ...devices['iPhone 13'] });
    const p = await c.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    // record the sentences spoken by the speech synthesis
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
    await p.click('#menuButtons button');   // the tap unlocks audio and voices
    await p.waitForTimeout(400);
    await p.click('#menuButtons button');   // hangar (plane choice): take off with the remembered plane
    await p.waitForTimeout(400);
    await p.evaluate(i => { window.__hds.god(true); if (i > 0) { window.__hds.startLevel(i); window.__hds.god(true); } }, n - 1);
    const bossAt = await p.evaluate(() => window.HDS.api.level.bossAt || 92);
    await p.evaluate(t => window.__hds.skipTo(t), bossAt - 15);
    const shots = [];
    for (const [k, at] of [[1, 4500], [2, 4500], [3, 3000]]) {
      await p.waitForTimeout(at);
      const f = `${outDir}/niv${String(n).padStart(2, '0')}-${k}.png`; await p.screenshot({ path: f }); shots.push(f);
    }
    await p.waitForTimeout(4500);
    const st = await p.evaluate(() => ({ boss: !!window.__hds.boss, waiting: window.__hds.panic && window.__hds.panic.waiting, said: window.__said }));
    out.push({ level: n, boss: st.boss, waiting: st.waiting, spoken: st.said.length, lines: st.said.map(x => x.t), pitches: [...new Set(st.said.map(x => x.pitch))].length, errors });
    await c.close();
  }
  const ok = out.every(x => x.boss && x.waiting > 5 && x.spoken >= 3 && x.errors.length === 0);
  console.log(JSON.stringify({ ok, out }, null, 1));
  await b.close();
})();
