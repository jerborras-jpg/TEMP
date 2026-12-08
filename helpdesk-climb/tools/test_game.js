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

    // ---- 1.3 : jetpack de dépannage (dangers retirés à chaque pas, sauf pour le test du coup reçu) ----
    const jet = await p.evaluate(async () => {
      const H = __hdt, K = H.keys, o = {}, fr = () => new Promise(r => requestAnimationFrame(r));
      const wait = async (c, max = 8) => { const t0 = H.G.t; while (!c() && H.G.t - t0 < max) await fr(); return c(); };
      const yA = (pi, x) => { const p = H.S.plats[pi]; return p.y1 + (p.y2 - p.y1) * (x - p.x1) / (p.x2 - p.x1); };
      const put = (pi, x) => Object.assign(H.P, { x, y: yA(pi, x), plat: pi, state: 'ground', ladder: null, vx: 0, vy: 0, inv: 99, ext: 0 });
      H.G.lives = 9; H.goStage(0); await wait(() => H.G.mode === 'play', 5);
      H.hook.tick = () => { H.hazards.length = 0; H.critters.length = 0; H.sparks.length = 0; H.P.inv = 99; };
      // ramassage : posé sur le 2e niveau de l'open space
      const it = H.items.find(i => i.type === 'jet'); o.item = !!it;
      const s0 = H.G.score; put(1, it.x - 30); K.right = true; o.got = await wait(() => !!H.jet, 2); K.right = false;
      o.pts = H.G.score - s0; o.fuel0 = H.jet && H.jet.fuel;
      // saut simple (SAUT relâché) puis saut avec SAUT maintenu 1,5 s
      const jumpTest = async (hold, holdT) => {
        await wait(() => H.P.state === 'ground', 2); const pl = H.P.plat, y0 = H.P.y, f0 = H.jet ? H.jet.fuel : 0; let minY = y0, parts = 0;
        K.jump = hold; H.jump(); const t0 = H.G.t; await fr();
        while (H.P.state !== 'ground' && H.G.t - t0 < 8 && H.G.mode === 'play') { minY = Math.min(minY, H.P.y); parts = Math.max(parts, H.jetParts.length); if (H.G.t - t0 > holdT) K.jump = false; await fr(); }
        K.jump = false;
        return { rise: Math.round(y0 - minY), air: +(H.G.t - t0).toFixed(2), used: +(f0 - (H.jet ? H.jet.fuel : 0)).toFixed(2), samePlat: H.P.plat === pl, mode: H.G.mode, parts };
      };
      o.tap = await jumpTest(false, 0);
      o.hold = await jumpTest(true, 1.5);
      // freinage : sortir du bout du 2e niveau (chute d'un étage, mortelle sans jetpack) en gardant SAUT
      H.giveJet(); put(1, 425); let vmax = 0; K.right = true; K.jump = true;
      await wait(() => H.P.state === 'air', 2); K.right = false;
      const t1 = H.G.t; while (H.P.state === 'air' && H.G.t - t1 < 6 && H.G.mode === 'play') { vmax = Math.max(vmax, H.P.vy); await fr(); }
      K.jump = false; o.brake = { mode: H.G.mode, plat: H.P.plat, vmax: Math.round(vmax) };
      // montée limitée : SAUT gardé jusqu'à la panne sèche, à plusieurs endroits du rez-de-chaussée
      o.limit = [];
      for (const x of [60, 200, 330, 460]) { H.giveJet(); put(0, x); const r = await jumpTest(true, 99); o.limit.push({ x, rise: r.rise, plat: H.P.plat, mode: r.mode, air: r.air }); }
      o.empty = { jet: !!H.jet, pop: H.pops.some(q => q.txt === 'BONBONNE VIDE !') };
      // perdu au premier coup (le bouclier encaisse : la partie continue)
      H.hook.tick = null; H.giveJet(); put(0, 250); H.P.inv = 0; H.P.shield = 1;
      H.hazards.push({ x: 250, y: yA(0, 250), vx: 0, vy: 0, kind: 'toner', state: 'roll', plat: 0, dir: 1, rot: 0, scored: false, ladDone: new Set() });
      await wait(() => !H.jet, 1); o.hit = { jet: !!H.jet, mode: H.G.mode, shield: H.P.shield };
      // disparaît à l'étage suivant ; jamais sur les monte-charges
      H.hazards.length = 0; H.giveJet(); o.before = !!H.jet; H.goStage(1); await wait(() => H.G.mode === 'play', 5); o.next = !!H.jet;
      H.goStage(2); await wait(() => H.G.mode === 'play', 5); H.giveJet(); o.lift = { jet: !!H.jet, item: H.items.some(i => i.type === 'jet') };
      return o;
    });
    check(tag + ' jetpack : posé sur l\'étage et ramassé (+500)', jet.item && jet.got && jet.pts === 500 && jet.fuel0 === 5, jet);
    check(tag + ' jetpack : saut simple inchangé (SAUT relâché, pas de carburant utilisé)', jet.tap.rise < 46 && jet.tap.air < 0.8 && jet.tap.used === 0, jet.tap);
    check(tag + ' jetpack : SAUT maintenu = vol plané (plus haut, plus long) et jauge qui descend', jet.hold.rise > jet.tap.rise + 8 && jet.hold.air > 1.4 && jet.hold.used > 1.2 && jet.hold.used < 1.8 && jet.hold.samePlat && jet.hold.parts > 0, jet.hold);
    check(tag + ' jetpack : freine une chute d\'un étage (atterrissage sans danger)', jet.brake.mode === 'play' && jet.brake.plat === 0 && jet.brake.vmax < 300, jet.brake);
    check(tag + ' jetpack : montée limitée (jamais l\'étage du dessus, même en vidant la bonbonne)', jet.limit.every(r => r.plat === 0 && r.mode === 'play' && r.rise <= 60 && r.air > 4.5), jet.limit);
    check(tag + ' jetpack : bonbonne vide = rendu (« BONBONNE VIDE ! »)', !jet.empty.jet && jet.empty.pop, jet.empty);
    check(tag + ' jetpack : perdu au premier coup reçu', !jet.hit.jet && jet.hit.mode === 'play' && jet.hit.shield === 0, jet.hit);
    check(tag + ' jetpack : disparaît à l\'étage suivant, absent des monte-charges', jet.before && !jet.next && !jet.lift.jet && !jet.lift.item, jet);
    // capture en vol
    await p.evaluate(async () => { const H = __hdt; H.G.lives = 9; H.goStage(0); while (H.G.mode !== 'play') await new Promise(r => setTimeout(r, 50)); H.hook.tick = () => { H.hazards.length = 0; H.critters.length = 0; H.P.inv = 0; }; H.giveJet(); H.keys.jump = true; H.jump(); });
    await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${tag}-8-jetpack.png` });
    await p.evaluate(() => { __hdt.keys.jump = false; __hdt.hook.tick = null; });

    // ---- 1.3 : un accessoire interactif par étage (au moins), déclenché en vrai (saut ou passage) ----
    const props = await p.evaluate(async () => {
      const H = __hdt, fr = () => new Promise(r => requestAnimationFrame(r)), res = [];
      const wait = async (c, max = 8) => { const t0 = H.G.t; while (!c() && H.G.t - t0 < max) await fr(); return c(); };
      for (let i = 0; i < 4; i++) {
        H.goStage(i); await wait(() => H.G.mode === 'play', 5);
        H.hook.tick = () => { H.hazards.length = 0; H.critters.length = 0; H.sparks.length = 0; H.P.inv = 99; };
        const r = { stage: H.S.kind, decor: (H.DECOR[H.S.kind] || []).length, props: [] };
        for (const pr of H.props) {
          const p = H.S.plats[pr.pl], s0 = H.G.score;
          Object.assign(H.P, { x: pr.x, y: p.y1 + (p.y2 - p.y1) * (pr.x - p.x1) / (p.x2 - p.x1), plat: pr.pl, state: 'ground', ladder: null, vx: 0, vy: 0 });
          if (pr.mode === 'knock') { await fr(); H.jump(); await fr(); await wait(() => H.P.state === 'ground', 2); } else { await fr(); await fr(); }
          const q = { k: pr.k, used: pr.used, pts: H.G.score - s0 };
          if (pr.k === 'snack' || pr.k === 'stamp') { // le bonus tombe : on le ramasse
            await wait(() => H.items.some(t => t.type === pr.k && t.vy === 0), 2);
            const b = H.items.find(t => t.type === pr.k); const s1 = H.G.score;
            if (b) { H.P.x = b.x; H.P.y = b.y; await fr(); await fr(); q.bonus = b.got ? H.G.score - s1 : 0; }
          }
          r.props.push(q);
          H.P.x = 240; await fr(); // on s'éloigne (fin du contact)
        }
        H.hook.tick = null; res.push(r);
      }
      return res;
    });
    for (const r of props) check(`${tag} étage « ${r.stage} » : décor (${r.decor} détails) et accessoire interactif déclenché`, r.decor >= 5 && r.props.length >= 1 && r.props.some(q => q.used > 0) && r.props.every(q => q.used > 0) && r.props.every(q => q.bonus === undefined || q.bonus === 200), r);
    await c.close();
  }
  await b.close();
  res.forEach(r => console.log((r.ok ? 'OK   ' : 'ÉCHEC ') + r.n + (r.d ? ' ' + JSON.stringify(r.d) : '')));
  console.log(errors.length ? 'ERREURS :\n' + errors.join('\n') : 'Aucune erreur JavaScript');
  process.exit(res.every(r => r.ok) && !errors.length ? 0 : 1);
})();
