// Test HELPDESK QUEST : node tools/test_game.js index.html <dossier captures>   (depuis helpdesk-quest/)
// iPhone 13 portrait + paysage et ordinateur : aucune erreur JS, titre -> choix -> intro animée (passée au doigt,
// avec le bouton « Passer » ou la touche Entrée ; jouée en entier sur la 2e partie) -> jeu, saut, ticket cogné,
// objet ramassé, ennemi écrasé, mort, chaque arme (v1.1) donnée par hook et efficace contre un ennemi, changement
// d'arme (⇄ / C), perte de l'arme au coup, thème musical propre à chaque niveau, fin de CHAQUE niveau atteinte par
// un robot (invincibilité via hook), boss battu (Mise à jour générale plafonnée à 1 PV), fin de partie -> classement.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');

// Robot installé dans la page : il ne fait que presser les touches (droite / saut / action).
const BOT = () => {
  const H = window.__hdq, k = H.keys, T = 16;
  const bot = { best: 0, stuck: 0, hold: 0, cool: 0, fire: 0 };
  H.HOOK.onStep = (dt) => {
    const P = H.P, L = H.L, b = L.boss;
    bot.cool -= dt; bot.fire -= dt;
    if (b && L.arena && L.arena.locked && b.state !== 'dying') {
      // combat : rester à distance, faire face au Bug et lancer des câbles, sauter s'il approche
      const d = b.x - P.x;
      k.right = d > 95; k.left = d < 60 && d > -400;
      if (d < 0) { k.left = false; k.right = false; k.left = true; }
      if (Math.abs(d) < 60 && P.ground && bot.cool <= 0) { H.G.jq = true; k.jump = true; bot.hold = 0.3; bot.cool = 0.6; }
      if (bot.hold > 0) { bot.hold -= dt; k.jump = true; } else k.jump = false;
      if (bot.fire <= 0 && Math.sign(d) === P.dir) { H.G.aq = true; bot.fire = 0.25; }
      if (bot.fire <= 0 && Math.sign(d) !== P.dir) { if (d > 0) k.right = true; else k.left = true; }
      return;
    }
    k.left = false; k.right = true;
    if (P.x > bot.best + 1) { bot.best = P.x; bot.stuck = 0; } else bot.stuck += dt;
    const tx = Math.floor((P.x + P.w / 2 + 7) / T), r0 = Math.floor((P.y - P.h + 1) / T), r1 = Math.floor((P.y - 1) / T);
    let wall = false; for (let r = r0; r <= r1; r++) if (H.solid(tx, r)) wall = true;
    const below = x => { const c = Math.floor(x / T); for (let r = Math.floor(P.y / T); r < 15; r++) if (H.solid(c, r) || H.tile(c, r) === '-') return true; return false; };
    const pit = !below(P.x + 12) || !below(P.x + 24);
    const foe = L.ents.some(e => !e.dead && e.active && e.x > P.x && e.x - P.x < 34 && Math.abs(e.y - P.y) < 20);
    if (bot.hold > 0) { bot.hold -= dt; k.jump = true; } else k.jump = false;
    if (P.ground && bot.cool <= 0 && (wall || pit || foe || bot.stuck > 0.35)) { H.G.jq = true; k.jump = true; bot.hold = 0.4; bot.cool = 0.15; bot.stuck = 0; }
    if (P.power === 2 && bot.fire <= 0) { H.G.aq = true; bot.fire = 0.5; }
  };
};

(async () => {
  const [file, out = '.'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const res = [], errors = [], info = [];
  const check = (n, c, d) => { res.push({ ok: !!c, n, d: c ? undefined : d }); };
  const configs = [
    ['iPhone13', { ...devices['iPhone 13'] }, true],
    ['iPhone13paysage', { ...devices['iPhone 13 landscape'] }, true],
    ['Ordinateur', { ...devices['Desktop Chrome'] }, false],
  ];
  for (const [tag, dev, touch] of configs) {
    const c = await b.newContext(dev); const p = await c.newPage();
    p.on('pageerror', e => errors.push(tag + ' ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(tag + ' ' + m.text()); });
    await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(600);
    const shot = n => p.screenshot({ path: `${out}/${tag}-${n}.png` });
    const st = () => p.evaluate(() => __hdq.state());
    const waitMode = (m, ms) => p.waitForFunction(m => [].concat(m).includes(__hdq.G.mode), m, { timeout: ms }).then(() => true).catch(() => false);
    await shot('01-titre');
    check(tag + ' titre affiché avec version', (await p.textContent('#ovTitle')).includes('version 1.1'));
    check(tag + ' pas de contrôles sur l\'accueil', !(await p.isVisible('#controls')));
    check(tag + ' pas de défilement horizontal', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.click('#bPlay'); await p.waitForTimeout(300);
    check(tag + ' 7 personnages', (await p.$$('.card')).length === 7);
    await shot('02-choix');
    await p.click('.card >> nth=' + (tag === 'Ordinateur' ? 4 : tag === 'iPhone13' ? 0 : 2));
    check(tag + ' bouton « C\'est parti » visible', await p.evaluate(() => { const r = document.getElementById('bGo').getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= 0; }));
    await p.click('#bGo');
    // intro animée
    check(tag + ' intro animée lancée', await waitMode('cine', 2000));
    check(tag + ' bouton « Passer » visible', await p.isVisible('#bSkip') && (await p.textContent('#bSkip')).includes('Passer'));
    check(tag + ' thème musical de l\'intro', (await st()).theme === 'intro');
    for (const [i, t] of [[1, 1.5], [2, 5.6], [3, 8.4], [4, 12.4], [5, 15.4], [6, 17.4]]) {
      await p.evaluate(t => __hdq.cineAt(t), t); await p.waitForTimeout(140); await shot(`02b-intro${i}`);
    }
    if (tag === 'iPhone13') { const r = await p.$eval('#cv', e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }); await p.touchscreen.tap(r.x, r.y); }
    else if (touch) { const r = await p.$eval('#bSkip', e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }); await p.touchscreen.tap(r.x, r.y); }
    else await p.keyboard.press('Enter');
    check(tag + ' intro passée (' + (tag === 'iPhone13' ? 'tap écran' : touch ? 'bouton Passer' : 'touche Entrée') + ')', await waitMode('intro', 1500));
    check(tag + ' bouton « Passer » caché après l\'intro', !(await p.isVisible('#bSkip')));
    check(tag + ' bannière de niveau', await waitMode('intro', 2000));
    await p.waitForTimeout(400); await shot('03-intro');
    check(tag + ' passe en jeu', await waitMode('play', 4000));
    check(tag + ' contrôles tactiles = ' + touch, await p.isVisible('#controls') === touch);
    check(tag + ' thème musical « open space » au niveau 1', (await st()).theme === 'open space', await st());
    // canvas entièrement visible et pas recouvert par la zone des boutons en portrait
    check(tag + ' canvas dans l\'écran', await p.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1 && r.width > 250; }));
    // saut (via le vrai bouton tactile ou la touche Espace)
    let y0 = (await st()).y;
    if (touch) { const r = await p.$eval('#tJ', e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }); await p.touchscreen.tap(r.x, r.y); }
    else { await p.keyboard.down('Space'); await p.waitForTimeout(250); await p.keyboard.up('Space'); }
    await p.waitForTimeout(120);
    let s1 = await st();
    check(tag + ' saut', s1.y < y0 - 12, { y0, y: s1.y });
    await p.waitForTimeout(700);
    // cogner le ticket « ? » (colonne 10, ligne 9) par en dessous
    await p.evaluate(() => { __hdq.P.inv = 60; __hdq.keys.right = true; });
    await p.waitForFunction(() => __hdq.P.x >= 164, null, { timeout: 4000 }).catch(() => {});
    await p.evaluate(() => { __hdq.keys.right = false; __hdq.P.vx = 0; __hdq.P.x = 168; __hdq.press('jump', 350); });
    await p.waitForTimeout(600);
    s1 = await st();
    check(tag + ' ticket cogné -> post-it', await p.evaluate(() => __hdq.tile(10, 9)) === 'X' && s1.postits > 0, s1);
    // ticket café (colonne 17) puis rattraper le café
    await p.evaluate(() => { __hdq.P.x = 280; __hdq.P.vx = 0; __hdq.press('jump', 350); });
    await p.waitForTimeout(900);
    check(tag + ' objet sorti du ticket', await p.evaluate(() => __hdq.L.items.some(i => i.k === 'cafe' || i.k === 'rj45') || __hdq.P.power > 0));
    await p.evaluate(() => { __hdq.HOOK.onStep = () => { const it = __hdq.L.items.find(i => i.k === 'cafe' || i.k === 'rj45'); if (!it) { __hdq.keys.left = __hdq.keys.right = false; return; } __hdq.keys.right = it.x > __hdq.P.x + 2; __hdq.keys.left = it.x < __hdq.P.x - 2; }; });
    await p.waitForFunction(() => __hdq.P.power > 0, null, { timeout: 6000 }).catch(() => {});
    await p.evaluate(() => { __hdq.HOOK.onStep = null; __hdq.keys.left = __hdq.keys.right = false; });
    s1 = await st();
    check(tag + ' café ramassé (grandit)', s1.power > 0, s1);
    await p.waitForTimeout(200); await shot('04-niveau1');
    // écraser un bug 404 en lui sautant dessus
    const sc0 = (await st()).score;
    const ok = await p.evaluate(() => { const free = e => { const c = Math.floor(e.x / 16); for (let r = 0; r < 12; r++) for (const d of [-1, 0, 1]) if (__hdq.solid(c + d, r)) return false; return true; };
      const e = __hdq.L.ents.find(e => e.type === 'E' && !e.dead && free(e)); if (!e) return false; e.active = true; __hdq.P.x = e.x; __hdq.P.y = e.y - 50; __hdq.P.vy = 60; __hdq.P.vx = 0; __hdq.P.plat = null; e.dir = 0; __hdq.P.inv = 0; window.__foe = e; return true; });
    await p.waitForTimeout(500);
    check(tag + ' bug 404 écrasé', ok && await p.evaluate(() => window.__foe.dead === 'stomp' || !__hdq.L.ents.includes(window.__foe)) && (await st()).score > sc0);
    // mort : chute dans un trou
    const lives0 = (await st()).lives;
    await p.evaluate(() => { const P = __hdq.P; P.inv = 0; P.x = 45 * 16 + 8; P.y = 220; P.vy = 100; P.plat = null; });
    check(tag + ' chute = mort', await waitMode('dying', 3000));
    await p.waitForTimeout(900); await shot('05-mort');
    check(tag + ' réapparition, une vie en moins', await waitMode('intro', 4000) && (await st()).lives === lives0 - 1);
    // ===== armes (v1.1) : chacune donnée par hook puis utilisée contre un ennemi posé devant =====
    await p.evaluate(() => { __hdq.goLevel(0); __hdq.skipIntro(); });
    await waitMode('play', 3000); await p.waitForTimeout(300);
    const prep = () => p.evaluate(() => { const H = __hdq; H.L.ents.forEach(e => { e.gone = true; }); H.L.ents.length = 0; H.L.projs.length = 0; H.L.eprojs.length = 0;
      H.P.x = 64; H.P.vx = 0; H.P.dir = 1; H.P.inv = 30; for (const k in H.keys) H.keys[k] = false; });
    for (const [k, dx, hold] of [['rj45', 112, 120], ['agraf', 50, 300], ['souris', 55, 120], ['usb', 88, 120], ['mousse', 34, 700]]) {
      await prep(); await p.waitForTimeout(150);
      await p.evaluate(([k, dx]) => { __hdq.setWeapon(k); __hdq.P.dir = 1; window.__foe = __hdq.L.ents[__hdq.spawn('E', dx)]; }, [k, dx]);
      const w0 = await st();
      await p.evaluate(h => __hdq.press('action', h), hold);
      await p.waitForTimeout(hold + 700);
      const ok = await p.evaluate(k => !!window.__foe.dead || (k === 'mousse' && window.__foe.frozen > 0), k);
      check(`${tag} arme ${k} : ramassée (${w0.weapon}, ${w0.arms}) et efficace contre un bug`, w0.weapon === k && ok, await st());
      if (k === 'mousse') {   // le bug gelé est repoussé d'un coup d'épaule, sans blesser
        await p.waitForTimeout(100); await shot('06a-mousse');
        await p.evaluate(() => { __hdq.P.inv = 0; __hdq.keys.right = true; });
        await p.waitForFunction(() => !!window.__foe.dead, null, { timeout: 2000 }).catch(() => {}); await p.evaluate(() => { __hdq.keys.right = false; });
        check(`${tag} bug gelé repoussé sans dégât`, await p.evaluate(() => !!window.__foe.dead) && (await st()).power === 2, await p.evaluate(() => { const e = window.__foe; return { x: e.x, y: e.y, fr: e.frozen, px: __hdq.P.x }; }));
      }
    }
    // Mise à jour générale : tous les ennemis à l'écran disparaissent, usage unique
    await prep(); await p.waitForTimeout(150);
    await p.evaluate(() => { __hdq.setWeapon('maj'); window.__foes = [60, 110, 160].map(dx => __hdq.L.ents[__hdq.spawn('E', dx)]); });
    await p.evaluate(() => __hdq.press('action', 120)); await p.waitForTimeout(150); await shot('06b-maj');
    await p.waitForTimeout(250);
    check(`${tag} Mise à jour générale : écran nettoyé, arme consommée`, await p.evaluate(() => window.__foes.every(e => e.dead)) && (await st()).weapon !== 'maj', await st());
    // changement d'arme
    await prep();
    await p.evaluate(() => { __hdq.setWeapon('agraf'); __hdq.giveWeapon('usb'); });
    let ws = await st();
    check(`${tag} deux armes en réserve (${ws.arms})`, ws.arms.length === 2 && ws.weapon === 'usb', ws);
    await p.waitForTimeout(150); await shot('06c-hud-armes');
    if (touch) {
      check(tag + ' bouton ⇄ visible avec 2 armes', await p.isVisible('#tW'));
      const r = await p.$eval('#tW', e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
      await p.touchscreen.tap(r.x, r.y);
    } else await p.keyboard.press('KeyC');
    await p.waitForTimeout(150);
    check(`${tag} changement d'arme (${touch ? 'bouton ⇄' : 'touche C'})`, (await st()).weapon === 'agraf', await st());
    // perte de l'arme en main quand on prend un coup
    await p.evaluate(() => { __hdq.P.inv = 0; __hdq.spawn('E', 0); });
    await p.waitForTimeout(250);
    ws = await st();
    check(`${tag} coup reçu : arme en main perdue, l'autre gardée`, ws.arms.length === 1 && ws.weapon === 'usb' && ws.power === 2, ws);
    await prep(); await p.evaluate(() => { __hdq.P.inv = 0; __hdq.spawn('E', 0); }); await p.waitForTimeout(250);
    ws = await st();
    check(`${tag} coup reçu avec une seule arme : plus d'arme, toujours grand`, ws.arms.length === 0 && ws.power === 1, ws);
    if (!touch) check(tag + ' pas de bouton ⇄ sur ordinateur', !(await p.isVisible('#tW')));
    await prep();
    // chaque niveau traversé par le robot (invincible)
    await p.evaluate(BOT);
    await p.evaluate(() => { __hdq.setGod(true); __hdq.setSpeed(4); });
    for (let n = 0; n < 5; n++) {
      await p.evaluate(n => { __hdq.goLevel(n); __hdq.skipIntro(); }, n);
      await waitMode('play', 3000);
      const th = (await st()).theme;
      check(`${tag} niveau ${n + 1} : thème musical « ${th} »`, th === ['open space', 'parking', 'entrepôt', 'toit', 'salle serveur'][n], th);
      await p.evaluate(() => { __hdq.setSpeed(1); }); await p.waitForTimeout(150);
      await p.evaluate(() => { __hdq.setSpeed(4); });
      await p.waitForFunction(() => __hdq.P.x > 900, null, { timeout: 30000 }).catch(() => {});
      await p.evaluate(() => { __hdq.setSpeed(1); }); await p.waitForTimeout(100); await shot(`06-niv${n + 1}`); await p.evaluate(() => { __hdq.setSpeed(4); });
      if (n < 4) {
        const done = await p.waitForFunction(() => __hdq.G.mode === 'clear', null, { timeout: 90000 }).then(() => true).catch(() => false);
        const s = await st();
        info.push(`${tag} niveau ${n + 1} : fin=${done} x=${Math.round(s.x)} temps restant=${Math.round(s.time)} sauvetages=${s.rescues}`);
        check(`${tag} niveau ${n + 1} terminé par le robot (borne Wi-Fi)`, done, s);
        await p.evaluate(() => { __hdq.setSpeed(1); }); await p.waitForTimeout(300); if (n === 0) await shot('07-wifi');
      } else {
        const arena = await p.waitForFunction(() => __hdq.state().arena, null, { timeout: 60000 }).then(() => true).catch(() => false);
        check(`${tag} niveau 5 : arène du boss atteinte`, arena, await st());
        await p.evaluate(() => { __hdq.setSpeed(1); }); await p.waitForTimeout(1500); await shot('08-boss');
        check(`${tag} thème du boss dans l'arène`, (await st()).theme === 'boss', await st());
        // Mise à jour générale contre le boss : dégâts plafonnés à 1 PV
        const hpa = (await st()).boss.hp;
        await p.evaluate(() => { __hdq.setWeapon('maj'); __hdq.press('action', 100); }); await p.waitForTimeout(250);
        const hpb = (await st()).boss.hp;
        check(`${tag} Mise à jour générale sur le boss : -1 PV seulement (${hpa} -> ${hpb})`, Math.abs(hpa - hpb - 1) < 0.01);
        await p.evaluate(() => { __hdq.setWeapon('rj45'); __hdq.setSpeed(3); });
        const hp0 = (await st()).boss.hp;
        await p.waitForFunction(() => __hdq.state().boss.hp < __hdq.L.boss.max - 2, null, { timeout: 30000 }).catch(() => {});
        await p.evaluate(() => { __hdq.setSpeed(1); }); await p.waitForTimeout(200); await shot('09-boss-combat'); await p.evaluate(() => { __hdq.setSpeed(3); });
        const won = await p.waitForFunction(() => __hdq.G.mode === 'win', null, { timeout: 90000 }).then(() => true).catch(() => false);
        const s = await st();
        info.push(`${tag} boss : victoire=${won} pv=${s.boss && s.boss.hp.toFixed(2)} sauvetages=${s.rescues}`);
        check(`${tag} Bug Originel battu (pv ${hp0} -> 0)`, won, s);
        await p.evaluate(() => { __hdq.setSpeed(1); }); await p.waitForTimeout(1200); await shot('10-victoire');
      }
    }
    await p.evaluate(() => { __hdq.HOOK.onStep = null; for (const k in __hdq.keys) __hdq.keys[k] = false; __hdq.setGod(false); __hdq.setSpeed(2); });
    check(tag + ' fin de partie -> saisie du nom', await p.waitForSelector('#ovName.show', { timeout: 10000 }).then(() => true).catch(() => false));
    await shot('11-nom');
    await p.fill('#nameInput', 'Robot ' + tag.slice(0, 5)); await p.click('#bSave');
    check(tag + ' classement', (await p.textContent('#tScores')).includes('Robot ' + tag.slice(0, 5)));
    await shot('12-scores');
    // partie perdue : plus de vies -> fin de journée -> nom
    await p.click('#bBack'); await p.click('#bPlay'); await p.click('#bGo');
    check(tag + ' 2e partie : intro rejouée', await waitMode('cine', 2000));
    await p.evaluate(() => { __hdq.setSpeed(8); });
    check(tag + ' intro jouée jusqu\'au bout (fin naturelle)', await waitMode(['intro', 'play'], 6000));
    await p.evaluate(() => { __hdq.setSpeed(2); });
    await waitMode('play', 4000);
    await p.evaluate(() => { __hdq.G.lives = 1; __hdq.P.inv = 0; __hdq.P.y = 300; });
    check(tag + ' plus de vie -> fin de journée', await waitMode('over', 5000));
    await p.waitForTimeout(500); await shot('13-gameover');
    check(tag + ' fin de journée -> saisie du nom', await p.waitForSelector('#ovName.show', { timeout: 6000 }).then(() => true).catch(() => false));
    // pause
    await c.close();
  }
  await b.close();
  info.forEach(l => console.log('  · ' + l));
  res.forEach(r => console.log((r.ok ? 'OK  ' : 'ÉCHEC ') + r.n + (r.d ? ' ' + JSON.stringify(r.d) : '')));
  if (errors.length) console.log('ERREURS JS :\n' + errors.join('\n'));
  const bad = res.filter(r => !r.ok).length + errors.length;
  console.log(bad ? `${bad} problème(s)` : `Tout est OK (${res.length} vérifications)`);
  process.exit(bad ? 1 : 0);
})();
