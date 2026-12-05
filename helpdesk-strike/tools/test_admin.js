// Owner page (server/admin.html) against the Cloudflare Worker server: node tools/test_admin.js <captures folder>
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const { load } = require('./worker_mock');
(async () => {
  const [outDir = '.'] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const ADMIN = 'cle-admin-de-test-1234567890';
  const S = await load('2026-12-05T10:00:00+01:00', { adminKey: ADMIN });
  for (const [name, sc, k] of [['Sophie', 26000, 90], ['Quentin', 61000, 120], ['Tricheur', 30000, 2]]) {
    const a = await S.post({ action: 'start', name, startLevel: 0 }); S.clock.advance(120);
    await S.post({ action: 'level', run: a.run, key: a.key, level: 0, levelScore: sc, gameTime: 115, kills: k, plane: 'director' });
  }
  const b = await chromium.launch();
  const res = [], errors = [];
  const check = (name, cond, info) => res.push({ ok: !!cond, name, info: cond ? undefined : info });
  for (const dev of ['Desktop Chrome', 'iPhone 13']) {
    const c = await b.newContext({ ...devices[dev] });
    const p = await c.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await c.route('https://hds-scores.test/**', async route => {
      const req = route.request();
      const out = await S.post(req.postData() || '');
      route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(out) });
    });
    await p.goto('file://' + path.resolve(__dirname, '..', 'server', 'admin.html'));
    await p.fill('#api', 'https://hds-scores.test/');
    await p.fill('#key', 'faux-mot-de-passe-xxxxxxx');
    await p.fill('#month', '2026-12');
    await p.click('#bWin'); await p.waitForTimeout(300);
    check(`${dev} : mauvais mot de passe signalé`, /incorrect/.test(await p.textContent('#msg')), await p.textContent('#msg'));
    await p.fill('#key', ADMIN);
    await p.click('#bWin'); await p.waitForTimeout(300);
    const w = await p.textContent('#winTable');
    check(`${dev} : gagnants affichés dans l'ordre`, /Quentin[\s\S]*Tricheur[\s\S]*Sophie/.test(w) && /🥇/.test(w), w);
    check(`${dev} : alerte visible`, /beaucoup de points/.test(w) || /à vérifier/.test(w), w);
    await p.screenshot({ path: `${outDir}/${dev.replace(/\s+/g, '')}-1-gagnants.png`, fullPage: true });
    await p.click('#bRuns'); await p.waitForTimeout(300);
    p.once('dialog', d => d.accept());
    await p.click('#runTable tr:nth-child(3) button[data-op="exclude"]').catch(() => {});
    await p.waitForTimeout(400);
    const excl = await p.$$eval('#runTable tr.excl', t => t.length);
    check(`${dev} : exclure une partie`, excl >= 1, excl);
    await p.screenshot({ path: `${outDir}/${dev.replace(/\s+/g, '')}-2-parties.png`, fullPage: true });
    // put it back
    const back = await p.$('#runTable tr.excl button');
    if (back) { await back.click(); await p.waitForTimeout(400); }
    check(`${dev} : réintégrer`, (await p.$$eval('#runTable tr.excl', t => t.length)) === 0, '');
    await c.close();
  }
  check('aucune erreur JavaScript', errors.length === 0, errors);
  const ok = res.every(x => x.ok);
  console.log(JSON.stringify({ ok, passed: res.filter(x => x.ok).length, total: res.length, failed: res.filter(x => !x.ok) }, null, 1));
  await b.close();
  process.exit(ok ? 0 : 1);
})();
