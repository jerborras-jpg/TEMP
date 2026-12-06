// Test HELPDESK TOWER : node tools/test_game.js index.html <dossier captures>
// iPhone 13 + ordinateur : aucune erreur, écrans titre/choix, 3 étages, échelle, saut, chute mortelle,
// passage d'étage, câbles, fin de partie -> nom -> classement.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, out = '.'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const res = [], errors = [];
  const check = (n, c, d) => res.push({ ok: !!c, n, d: c ? undefined : d });
  for (const dev of ['iPhone 13', 'Desktop Chrome']) {
    const tag = dev.replace(/\W+/g, '');
    const c = await b.newContext({ ...devices[dev] }); const p = await c.newPage();
    p.on('pageerror', e => errors.push(tag + ' ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(tag + ' ' + m.text()); });
    await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(500);
    await p.screenshot({ path: `${out}/${tag}-1-titre.png` });
    check(tag + ' pas de contrôles sur l\'accueil', !(await p.isVisible('#controls')));
    await p.click('#bPlay'); await p.waitForTimeout(300);
    check(tag + ' 7 personnages', (await p.$$('.card')).length === 7);
    await p.screenshot({ path: `${out}/${tag}-2-choix.png` });
    await p.click('.card >> nth=3'); check(tag + ' bouton Go visible sans défiler', await p.evaluate(() => { const r = document.getElementById('bGo').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; })); await p.click('#bGo'); await p.waitForTimeout(2900);
    check(tag + ' en jeu', await p.evaluate(() => __hdt.G.mode) === 'play');
    check(tag + ' contrôles tactiles en jeu = ' + (dev !== 'Desktop Chrome'), await p.isVisible('#controls') === (dev !== 'Desktop Chrome'));
    // marcher vers l'échelle x=400 puis monter
    await p.evaluate(() => { __hdt.keys.left = true; });
    await p.waitForFunction(() => __hdt.P.x <= 401, null, { timeout: 3000 });
    await p.evaluate(() => { __hdt.keys.left = false; __hdt.keys.up = true; });
    await p.waitForTimeout(2200);
    const st = await p.evaluate(() => ({ plat: __hdt.P.plat, mode: __hdt.G.mode }));
    await p.evaluate(() => { __hdt.keys.up = false; });
    check(tag + ' échelle montée jusqu\'au 2e niveau', st.plat === 1 || st.mode !== 'play', st);
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/${tag}-3-etage1.png` });
    check(tag + ' le Bug lance des cartouches', await p.evaluate(() => __hdt.hazards.length) > 0 || await p.evaluate(() => __hdt.G.mode) !== 'play');
    // passage forcé à l'étage 2
    await p.evaluate(() => __hdt.goStage(1)); await p.waitForTimeout(5500);
    await p.screenshot({ path: `${out}/${tag}-4-etage2.png` });
    check(tag + ' étage 2 : colis', await p.evaluate(() => __hdt.S.kind === 'belt' && __hdt.hazards.some(h => h.kind === 'box')));
    // étage 3 : ramasser tous les câbles en trichant -> écran de victoire
    await p.evaluate(() => __hdt.goStage(2)); await p.waitForTimeout(4000);
    await p.screenshot({ path: `${out}/${tag}-5-etage3.png` });
    check(tag + ' étage 3 : 8 câbles', await p.evaluate(() => __hdt.plugs.length) === 8);
    await p.evaluate(() => { __hdt.P.inv = 99; __hdt.plugs.slice(1).forEach(q => q.got = true); const q = __hdt.plugs[0]; const P = __hdt.P; P.x = q.x + 30; P.y = q.y; P.plat = 1; P.state = 'ground'; P.ladder = null; __hdt.keys.left = true; });
    await p.waitForFunction(() => __hdt.G.mode === 'clear', null, { timeout: 3000 }).catch(() => {});
    await p.evaluate(() => { __hdt.keys.left = false; });
    check(tag + ' câbles débranchés -> étage réussi', await p.evaluate(() => __hdt.G.mode) === 'clear');
    await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/${tag}-6-victoire.png` });
    await p.waitForFunction(() => __hdt.G.mode === 'play', null, { timeout: 8000 });
    check(tag + ' semaine 2 (étage 4)', await p.evaluate(() => __hdt.G.loop === 1 && __hdt.G.stageIdx === 0));
    // chute mortelle : sauter du bord d'un étage
    await p.evaluate(() => { const P = __hdt.P; P.x = 430; P.y = __hdt.S.plats[1].y2 - 0; P.plat = 1; P.state = 'ground'; P.inv = 0; __hdt.keys.right = true; });
    await p.waitForFunction(() => __hdt.G.mode === 'dying', null, { timeout: 3000 }).catch(() => {});
    await p.evaluate(() => { __hdt.keys.right = false; });
    check(tag + ' chute d\'un étage = vie perdue', await p.evaluate(() => __hdt.G.mode) === 'dying');
    // fin de partie
    await p.evaluate(() => { __hdt.G.lives = 1; }); await p.waitForTimeout(2600);
    check(tag + ' fin de partie -> saisie du nom', await p.isVisible('#ovName'));
    await p.fill('#nameInput', 'Testeur'); await p.click('#bSave');
    check(tag + ' classement', (await p.textContent('#tScores')).includes('Testeur'));
    await p.screenshot({ path: `${out}/${tag}-7-scores.png` });
    // saut : l'action de saut fonctionne
    await p.click('#bBack'); await p.click('#bPlay'); await p.click('#bGo'); await p.waitForTimeout(2800);
    const y0 = await p.evaluate(() => __hdt.P.y);
    if (dev === 'iPhone 13') await p.tap('#jump'); else await p.keyboard.press('Space');
    await p.waitForTimeout(150);
    check(tag + ' saut (' + (dev === 'iPhone 13' ? 'bouton' : 'Espace') + ')', await p.evaluate(() => __hdt.P.y) < y0 - 10);
    await c.close();
  }
  await b.close();
  res.forEach(r => console.log((r.ok ? 'OK   ' : 'ÉCHEC ') + r.n + (r.d ? ' ' + JSON.stringify(r.d) : '')));
  console.log(errors.length ? 'ERREURS :\n' + errors.join('\n') : 'Aucune erreur JavaScript');
  process.exit(res.every(r => r.ok) && !errors.length ? 0 : 1);
})();
