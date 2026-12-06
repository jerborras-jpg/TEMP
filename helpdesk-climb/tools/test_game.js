// Test HELPDESK TOWER : node tools/test_game.js index.html <dossier captures>
// iPhone 13 + ordinateur : aucune erreur, écrans titre/choix, intro animée (bouton Passer), 4 étages
// (dont les monte-charges, terminés par un pilote automatique), échelle, saut, chute mortelle,
// passage d'étage, câbles, scène de fin de semaine, fin de partie -> nom -> classement, musique par étage.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
// pilote automatique de l'étage des monte-charges (exécuté dans la page)
const LIFT_BOT = inv => {
  const T = window.__hdt, k = T.keys; window.__botEnd = null;
  const id = setInterval(() => {
    const G = T.G, P = T.P, S = T.S;
    if (G.mode !== 'play' || S.kind !== 'lift') { k.left = k.right = k.up = false; if (G.mode !== 'intro') { clearInterval(id); window.__botEnd = G.mode; } return; }
    if (inv) P.inv = 99;
    const A = S.lifts.filter(l => l.lift.dir < 0), B = S.lifts.filter(l => l.lift.dir > 0), on = S.plats[P.plat];
    k.left = k.right = k.up = false;
    if (P.state === 'ladder') { k.up = true; return; }
    if (P.state === 'air') { k.right = P.y > 400; return; }
    if (P.plat === 0) { if (P.x < 98) k.right = true; else if (A.some(l => l.y1 > 700 && l.y1 < 712)) { k.right = true; T.jump(); } return; }
    if (on.lift && on.lift.dir < 0) { if (P.x < 140) k.right = true; else if (on.y1 > 500 && on.y1 < 518) { k.right = true; T.jump(); } return; }
    if (P.plat === 1) { if (P.x < 238) k.right = true; else if (B.some(l => l.y1 > 510 && l.y1 < 520)) k.right = true; return; }
    if (on.lift) { k.right = true; return; }
    const lad = { 2: 450, 3: 360, 4: 330 }[P.plat];
    if (lad) { if (P.x < lad - 4) k.right = true; else if (P.x > lad + 4) k.left = true; else k.up = true; }
  }, 8);
};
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
    check(tag + ' musique : thème de l\'écran titre', await p.evaluate(() => __hdt.music) === 'titre');
    check(tag + ' pas de contrôles sur l\'accueil', !(await p.isVisible('#controls')));
    await p.click('#bPlay'); await p.waitForTimeout(300);
    check(tag + ' 7 personnages', (await p.$$('.card')).length === 7);
    await p.screenshot({ path: `${out}/${tag}-2-choix.png` });
    await p.click('.card >> nth=3'); check(tag + ' bouton Go visible sans défiler', await p.evaluate(() => { const r = document.getElementById('bGo').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; })); await p.click('#bGo'); await p.waitForTimeout(3000);
    // intro animée : elle se joue, puis on la passe
    check(tag + ' intro animée en cours', await p.evaluate(() => __hdt.G.mode === 'cine' && __hdt.cine.t > 2));
    check(tag + ' bouton Passer visible', await p.isVisible('#bSkip'));
    check(tag + ' musique : thème de l\'intro', await p.evaluate(() => __hdt.music) === 'intro');
    await p.screenshot({ path: `${out}/${tag}-2b-intro.png` });
    if (dev === 'iPhone 13') await p.tap('#bSkip'); else await p.click('#bSkip');
    await p.waitForTimeout(150);
    check(tag + ' Passer -> début de l\'étage 1', await p.evaluate(() => __hdt.G.mode === 'intro' && __hdt.G.stageIdx === 0 && !__hdt.cine) && !(await p.isVisible('#bSkip')));
    check(tag + ' musique : jingle d\'ouverture d\'étage', await p.evaluate(() => __hdt.music) === 'ouverture');
    await p.waitForTimeout(2800);
    check(tag + ' en jeu', await p.evaluate(() => __hdt.G.mode) === 'play');
    check(tag + ' musique : thème de l\'open space', await p.evaluate(() => __hdt.music) === 'roll');
    // musique : pause, son coupé, urgence (bonus < 1000)
    const mus = await p.evaluate(async () => {
      const w = () => new Promise(r => setTimeout(r, 60)), o = {};
      document.getElementById('bPause').click(); await w(); o.pause = __hdt.music;
      document.getElementById('bPause').click(); await w(); o.reprise = __hdt.music;
      document.getElementById('bSnd').click(); await w(); o.muet = __hdt.music;
      document.getElementById('bSnd').click(); await w(); o.son = __hdt.music;
      const r0 = __hdt.musicRate, b = __hdt.G.bonus; __hdt.G.bonus = 900; o.urgence = __hdt.musicRate > r0; __hdt.G.bonus = b;
      return o;
    });
    check(tag + ' musique : coupée en pause puis reprise', mus.pause === null && mus.reprise === 'roll', mus);
    check(tag + ' musique : coupée par le bouton son puis rétablie', mus.muet === null && mus.son === 'roll', mus);
    check(tag + ' musique : accélère quand le bonus passe sous 1000', mus.urgence, mus);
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
    check(tag + ' musique : thème du service courrier', await p.evaluate(() => __hdt.music) === 'belt');
    // étage 3 : les monte-charges, terminés par un pilote automatique (avec P.inv grand)
    await p.evaluate(() => { __hdt.G.lives = 9; __hdt.goStage(2); }); await p.waitForTimeout(3000);
    check(tag + ' étage 3 : monte-charges', await p.evaluate(() => __hdt.S.kind === 'lift' && __hdt.S.lifts.length === 8));
    check(tag + ' musique : thème des monte-charges', await p.evaluate(() => __hdt.music) === 'lift');
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}/${tag}-5-etage3.png` });
    await p.waitForFunction(() => __hdt.bouncers.length > 0, null, { timeout: 6000 }).catch(() => {});
    check(tag + ' étage 3 : le Bug lance agrafeuses et écrans', await p.evaluate(() => __hdt.bouncers.length) > 0);
    await p.evaluate(LIFT_BOT, true);
    await p.waitForFunction(() => window.__botEnd, null, { timeout: 60000 }).catch(() => {});
    check(tag + ' étage 3 terminé (serveur atteint)', await p.evaluate(() => window.__botEnd) === 'clear', await p.evaluate(() => ({ msg: __hdt.G.msg, x: __hdt.P.x, y: __hdt.P.y })));
    // étage 4 : ramasser tous les câbles en trichant -> écran de victoire
    await p.evaluate(() => __hdt.goStage(3)); await p.waitForTimeout(4000);
    await p.screenshot({ path: `${out}/${tag}-5b-etage4.png` });
    check(tag + ' étage 4 : 8 câbles', await p.evaluate(() => __hdt.plugs.length) === 8);
    check(tag + ' musique : thème de la baie de brassage', await p.evaluate(() => __hdt.music) === 'plugs');
    await p.evaluate(() => { __hdt.P.inv = 99; __hdt.plugs.slice(1).forEach(q => q.got = true); const q = __hdt.plugs[0]; const P = __hdt.P; P.x = q.x + 30; P.y = q.y; P.plat = 1; P.state = 'ground'; P.ladder = null; __hdt.keys.left = true; });
    await p.waitForFunction(() => __hdt.G.mode === 'clear', null, { timeout: 3000 }).catch(() => {});
    await p.evaluate(() => { __hdt.keys.left = false; });
    check(tag + ' câbles débranchés -> étage réussi', await p.evaluate(() => __hdt.G.mode) === 'clear');
    check(tag + ' musique : jingle « étage réussi »', await p.evaluate(() => __hdt.music) === 'reussi');
    await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/${tag}-6-victoire.png` });
    // scène de fin de semaine, puis Passer
    await p.waitForFunction(() => __hdt.G.mode === 'weekend', null, { timeout: 6000 }).catch(() => {});
    check(tag + ' scène de fin de semaine', await p.evaluate(() => __hdt.G.mode) === 'weekend');
    check(tag + ' musique : thème de la fin de semaine', await p.evaluate(() => __hdt.music) === 'weekend');
    await p.waitForTimeout(8500); await p.screenshot({ path: `${out}/${tag}-6b-fin-semaine.png` });
    await p.click('#bSkip');
    await p.waitForFunction(() => __hdt.G.mode === 'play', null, { timeout: 8000 });
    check(tag + ' semaine 2 (étage 5)', await p.evaluate(() => __hdt.G.loop === 1 && __hdt.G.stageIdx === 0));
    check(tag + ' musique : tempo plus rapide en semaine 2', await p.evaluate(() => __hdt.musicRate) > 1);
    // chute mortelle : sauter du bord d'un étage
    await p.evaluate(() => { const P = __hdt.P; P.x = 430; P.y = __hdt.S.plats[1].y2 - 0; P.plat = 1; P.state = 'ground'; P.inv = 0; __hdt.keys.right = true; });
    await p.waitForFunction(() => __hdt.G.mode === 'dying', null, { timeout: 3000 }).catch(() => {});
    await p.evaluate(() => { __hdt.keys.right = false; });
    check(tag + ' chute d\'un étage = vie perdue', await p.evaluate(() => __hdt.G.mode) === 'dying');
    check(tag + ' musique : jingle de mort', await p.evaluate(() => __hdt.music) === 'mort');
    // fin de partie
    await p.evaluate(() => { __hdt.G.lives = 1; }); await p.waitForTimeout(2600);
    check(tag + ' fin de partie -> saisie du nom', await p.isVisible('#ovName'));
    await p.fill('#nameInput', 'Testeur'); await p.click('#bSave');
    check(tag + ' classement', (await p.textContent('#tScores')).includes('Testeur'));
    await p.screenshot({ path: `${out}/${tag}-7-scores.png` });
    // saut : l'action de saut fonctionne
    await p.click('#bBack'); await p.click('#bPlay'); await p.click('#bGo'); await p.waitForTimeout(500);
    if (dev === 'iPhone 13') await p.tap('#cv'); else await p.keyboard.press('Enter'); // passer l'intro (tap / Entrée)
    await p.waitForTimeout(150);
    check(tag + ' intro passée (' + (dev === 'iPhone 13' ? 'tap' : 'Entrée') + ')', await p.evaluate(() => __hdt.G.mode === 'intro'));
    await p.waitForTimeout(2800);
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
