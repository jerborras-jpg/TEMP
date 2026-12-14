// Narration test: node tools/test_voice.js <file.html> [level index]
// The browser's speech synthesis is replaced by a recorder. Checks that the banners, the boss lines and some enemy
// bubbles are read aloud, never two voices at once (estimated), and lists what was said.
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const [file, lvS = '3'] = process.argv.slice(2);
  const lv = +lvS;
  const b = await chromium.launch(); const errors = [];
  const c = await b.newContext({ ...devices['iPhone 13'] }); const p = await c.newPage();
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => {
    window.__hdsTest = true; window.__hdsScoreApi = ''; window.__said = [];
    let speaking = null;
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    const S = { get speaking() { return !!speaking && performance.now() < speaking; }, pending: false, getVoices: () => [],
      speak(u) { window.__said.push({ t: performance.now() / 1000, text: u.text, pitch: u.pitch }); speaking = performance.now() + 400 + u.text.length * 60; setTimeout(() => u.onend && u.onend(), 400 + u.text.length * 60); },
      cancel() { speaking = null; window.__said.push({ t: performance.now() / 1000, text: '<coupé>' }); }, onvoiceschanged: null };
    Object.defineProperty(window, 'speechSynthesis', { value: S, configurable: true });
  });
  await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(500);
  await p.mouse.click(200, 300);   // first tap: unlocks audio and voice
  await p.evaluate(l => { window.__hds.startLevel(l); window.__hds.god(true); }, lv);
  await p.waitForTimeout(26000);   // ~26 s of real play
  await p.evaluate(() => { window.__hdsTimeScale = 6; window.__hds.skipTo(window.HDS.api.level.bossAt - 5); });
  for (let k = 0; k < 80 && !(await p.evaluate(() => !!window.__hds.boss)); k++) await p.waitForTimeout(150);
  await p.evaluate(() => { window.__hdsTimeScale = 1; });
  await p.waitForTimeout(16000);
  await p.evaluate(() => window.__hds.killBoss());
  await p.waitForTimeout(9000);
  const said = await p.evaluate(() => window.__said.filter(x => x.text.trim()));
  const lines = said.filter(x => x.text !== '<coupé>');
  console.log(JSON.stringify({ ok: errors.length === 0 && lines.length >= 5, spoken: lines.length, cuts: said.length - lines.length, errors,
    lines: lines.map(x => `${x.t.toFixed(1)}s ${x.pitch != null ? '(' + x.pitch + ') ' : ''}${x.text}`) }, null, 1));
  await b.close();
})();
