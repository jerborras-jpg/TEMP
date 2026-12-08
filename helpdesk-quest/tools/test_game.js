// Test HELPDESK QUEST : node tools/test_game.js index.html <dossier captures>   (depuis helpdesk-quest/)
// iPhone 13 portrait + paysage et ordinateur : aucune erreur JS, titre -> choix du technicien et du mode (Stagiaire /
// Expert) -> intro animée (passée au doigt, avec « Passer » ou Entrée ; jouée en entier sur la 2e partie) -> jeu :
// saut, ticket cogné, objet ramassé, ennemi écrasé, mort, chaque arme (v1.1) efficace, changement / perte d'arme,
// ennemis v1.2 (virus qui se dédouble, pop-up, rouleau de câble, machine à café, vidéoprojecteur, chaise à roulettes),
// zone secrète atteinte par un vrai saut, trophée avec notification, parking traversé SANS invincibilité par un robot
// qui calcule ses sauts (nacelles mobiles comprises, aucune chute), puis un robot (invincible) finit les 8 niveaux :
// carte de la tournée après le niveau 1, ascenseur vertical, mini-boss (Imprimante Géante, Spam-o-Tron), Bug Originel,
// générique de fin, classement avec le mode, page Trophées, sauvegarde de la progression et bouton « Continuer ».
// v1.3 : jetpack (ticket « ? » rare, vol en gardant SAUT au doigt ou au clavier, jauge, plafond, trophée, recharge, panne
// sèche, perte au coup, coupé en arène, ascenseur vertical) et un détail de décor interactif déclenché dans chaque niveau.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');

// Robot installé dans la page : il ne fait que presser les touches (droite / saut / action).
const BOT = () => {
  const H = window.__hdq, k = H.keys, T = 16;
  const bot = { best: 0, stuck: 0, hold: 0, cool: 0, fire: 0, tx: null, top: 1e9 };
  const ground = (x, y) => { const c = Math.floor(x / T), r = Math.floor(y / T); return H.solid(c, r) || H.ONEWAY.has(H.tile(c, r)); };
  const jump = (h = 0.45) => { H.G.jq = true; k.jump = true; bot.hold = h; bot.cool = 0.3; };
  // niveau vertical (ascenseur) : viser la plate-forme accessible la plus proche au-dessus
  const climb = (dt) => {
    const P = H.P, L = H.L;
    k.left = k.right = false;
    if (bot.hold > 0) { bot.hold -= dt; k.jump = true; } else k.jump = false;
    if (P.y < bot.top - 4) { bot.top = P.y; bot.stuck = 0; } else bot.stuck += dt;
    const g = L.goal;
    if (g && Math.abs(g.y - P.y) < 20) { if (g.x > P.x + 2) k.right = true; else if (g.x < P.x - 2) k.left = true; return; }
    if (!P.ground) { if (bot.tx !== null) { if (bot.tx > P.x + 3) k.right = true; else if (bot.tx < P.x - 3) k.left = true; } return; }
    let best = null;
    for (let r = Math.floor((P.y - 78) / T); r <= Math.floor((P.y - 12) / T); r++) {
      if (r < 1) continue;
      for (let c = 0; c < L.w; c++) {
        const one = H.ONEWAY.has(H.tile(c, r)), sol = H.solid(c, r);
        if (!(one || sol) || H.solid(c, r - 1) || H.solid(c, r - 2)) continue;
        const x = c * T + 8, score = Math.abs(x - P.x) - (P.y - r * T) * 0.5;
        if (!best || score < best.score) best = { x, c, r, sol, score };
      }
    }
    for (const p of L.plats) { const rise = P.y - p.y; if (rise > 12 && rise <= 78 && p !== P.plat) { const score = Math.abs(p.x - P.x) - rise * 0.5 - 10; if (!best || score < best.score) best = { x: p.x, plat: p, score }; } }
    if (!best) { if (bot.stuck > 2.5 && bot.cool <= 0) { jump(); bot.tx = P.x + (Math.random() < 0.5 ? -60 : 60); bot.stuck = 1.5; } return; }
    let tx = best.x;
    if (best.sol) {   // plate-forme pleine : on ne la traverse pas par dessous, on passe par le côté
      let a = best.c, b = best.c;
      while (H.solid(a - 1, best.r) && !H.solid(a - 1, best.r - 1)) a--;
      while (H.solid(b + 1, best.r) && !H.solid(b + 1, best.r - 1)) b++;
      const L0 = a * T, R0 = (b + 1) * T;
      if (P.x + P.w / 2 > L0 - 2 && P.x - P.w / 2 < R0 + 2) { const out = P.x - L0 < R0 - P.x && !H.solid(a - 1, Math.floor((P.y - 1) / T)) ? L0 - 10 : R0 + 10; if (out > P.x) k.right = true; else k.left = true; bot.tx = null; return; }
      tx = clamp(P.x, L0 + 8, R0 - 8);
    }
    bot.tx = tx;
    const dx = tx - P.x, dir = Math.sign(dx);
    if (Math.abs(dx) <= 40 || (dir && !ground(P.x + dir * 9, P.y) && !P.plat)) { if (bot.cool <= 0) jump(); }
    else if (dir > 0) k.right = true; else k.left = true;
  };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  H.HOOK.onStep = (dt) => {
    const P = H.P, L = H.L, b = L.boss;
    bot.cool -= dt; bot.fire -= dt;
    if (b && L.arena && L.arena.locked && b.state !== 'dying') {
      // combat : rester à distance, faire face au boss et lancer des câbles, sauter s'il approche
      const d = b.x - P.x;
      k.right = d > 95; k.left = d < 60 && d > -400;
      if (d < 0) { k.left = false; k.right = false; k.left = true; }
      if (Math.abs(d) < 60 && P.ground && bot.cool <= 0) { H.G.jq = true; k.jump = true; bot.hold = 0.3; bot.cool = 0.6; }
      if (bot.hold > 0) { bot.hold -= dt; k.jump = true; } else k.jump = false;
      if (bot.fire <= 0 && Math.sign(d) === P.dir) { H.G.aq = true; bot.fire = 0.25; }
      if (bot.fire <= 0 && Math.sign(d) !== P.dir) { if (d > 0) k.right = true; else k.left = true; }
      return;
    }
    if (L.vert) return climb(dt);
    k.left = false; k.right = true;
    if (P.x > bot.best + 1) { bot.best = P.x; bot.stuck = 0; } else bot.stuck += dt;
    const tx = Math.floor((P.x + P.w / 2 + 7) / T), r0 = Math.floor((P.y - P.h + 1) / T), r1 = Math.floor((P.y - 1) / T);
    let wall = false; for (let r = r0; r <= r1; r++) if (H.solid(tx, r)) wall = true;
    const below = x => { const c = Math.floor(x / T); for (let r = Math.floor(P.y / T); r < L.h; r++) if (H.solid(c, r) || H.ONEWAY.has(H.tile(c, r))) return true; return false; };
    const pit = !below(P.x + 12) || !below(P.x + 24);
    const foe = L.ents.some(e => !e.dead && e.active && e.x > P.x && e.x - P.x < 34 && Math.abs(e.y - P.y) < 20);
    if (bot.hold > 0) { bot.hold -= dt; k.jump = true; } else k.jump = false;
    if (P.ground && bot.cool <= 0 && (wall || pit || foe || bot.stuck > 0.35)) { H.G.jq = true; k.jump = true; bot.hold = 0.4; bot.cool = 0.15; bot.stuck = 0; }
    if (P.power === 2 && bot.fire <= 0) { H.G.aq = true; bot.fire = 0.5; }
  };
};

// Robot « sauts calculés » (SANS invincibilité contre les chutes) : avant chaque trou, mur ou câble dénudé, il simule
// la physique du jeu (moveBody, nacelles à leur position future) pour des élans et durées d'appui différents, et
// n'exécute qu'un saut qui retombe sur un appui sûr (sol ou nacelle). Sinon il attend le bon moment.
const PLANNER = () => {
  const H = window.__hdq, k = H.keys, T = 16, dt = 1 / 120;
  const st = window.__plan = { mode: 'run', plan: null, i: 0, rides: 0, lastPlat: null, jumps: 0, every: 0, waits: 0 };
  const groundAt = (x, y) => { const c = Math.floor(x / T), r = Math.floor(y / T); return H.solid(c, r) || H.ONEWAY.has(H.tile(c, r)); };
  const hazardAt = (x, y) => H.tile(Math.floor(x / T), Math.floor((y - 1) / T)) === '^';
  function sim(run, hold) {
    const P = H.P, L = H.L, { spd, jv } = H.heroStats();
    const s = { x: P.x, y: P.y, vx: P.vx, vy: P.vy, w: P.w, h: P.h };
    let ground = P.ground, coyote = P.coyote, plat = P.plat, jumpBuf = 0, left = false;
    const plats = L.plats.map(p => ({ p, x: p.x, y: p.y, w: p.w, dx: 0, dy: 0 })), hs = Math.round(hold / dt);
    for (let i = 0; i < 300; i++) {
      const t = L.t + i * dt;
      for (const q of plats) { const [nx, ny] = H.platPos(q.p, t); q.dx = nx - q.x; q.dy = ny - q.y; q.x = nx; q.y = ny; }
      if (i === run + 1) jumpBuf = 0.13;
      const held = i >= run && i < run + hs;
      if (plat) { const q = plats.find(q => q.p === plat); s.x += q.dx; s.y += q.dy; }
      s.vx += (ground ? 900 : 620) * dt * (s.vx < 0 ? 2 : 1); s.vx = Math.min(spd, s.vx);
      coyote = ground ? 0.1 : coyote - dt;
      if (jumpBuf > 0) jumpBuf -= dt;
      if (jumpBuf > 0 && coyote > 0) { s.vy = -jv; ground = false; coyote = 0; jumpBuf = 0; plat = null; left = true; }
      s.vy = Math.min(s.vy + (s.vy < 0 && held ? 820 : 1750) * dt, 480);
      const prevY = s.y, r = H.moveBody(s, dt); ground = r.ground; plat = null;
      if (s.vy >= 0) for (const q of plats) if (Math.abs(s.x - q.x) * 2 < s.w + q.w && prevY <= q.y + 2 && s.y >= q.y) { s.y = q.y; s.vy = 0; ground = true; plat = q.p; }
      if (s.y > L.H) return null;
      if (left && ground && i > run + 2) {
        if (!plat && (hazardAt(s.x, s.y) || !(groundAt(s.x - 4, s.y) && groundAt(s.x + 4, s.y)))) return null;
        if (plat && Math.abs(s.x - plat.x) > plat.w / 2 - 6) return null;
        return s.x > P.x + 6 ? { x: s.x, plat, run, hs } : null;
      }
    }
    return null;
  }
  function choose() {
    let best = null;
    for (const run of [0, 6, 12, 20, 30]) for (const hold of [0.08, 0.15, 0.25, 0.35, 0.5]) {
      const r = sim(run, hold); if (r && (!best || r.x > best.x)) best = r;
    }
    return best;
  }
  H.HOOK.onStep = () => {
    const P = H.P;
    if (P.plat && P.plat !== st.lastPlat) { st.rides++; st.lastPlat = P.plat; } else if (!P.plat && P.ground) st.lastPlat = null;
    if (st.mode === 'exec') {
      const p = st.plan, i = st.i++;
      k.right = true; k.left = false; k.jump = i >= p.run && i < p.run + p.hs;
      if (i === p.run) H.G.jq = true;
      if (i > p.run + 2 && P.ground) { st.mode = 'run'; k.right = false; k.jump = false; }
      return;
    }
    const danger = P.plat || !groundAt(P.x + 10, P.y) || !groundAt(P.x + 20, P.y) || hazardAt(P.x + 12, P.y) || hazardAt(P.x + 22, P.y)
      || [0, 1].some(d => H.solid(Math.floor((P.x + 12) / T), Math.floor((P.y - 1 - d * 14) / T)));
    if (!danger && P.ground) { k.right = true; k.jump = false; return; }
    k.right = false; k.jump = false;
    if (!P.ground || (st.every = (st.every + 1) % 4)) return;
    const p = choose();
    if (p) { st.plan = p; st.i = 0; st.mode = 'exec'; st.jumps++; H.HOOK.onStep(); } else st.waits++;
  };
};

(async () => {
  const [file, out = '.'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const res = [], errors = [], info = [];
  const check = (n, c, d) => { res.push({ ok: !!c, n, d: c ? undefined : d }); };
  const configs = [
    ['iPhone13', { ...devices['iPhone 13'] }, true, 'stagiaire'],
    ['iPhone13paysage', { ...devices['iPhone 13 landscape'] }, true, 'stagiaire'],
    ['Ordinateur', { ...devices['Desktop Chrome'] }, false, 'expert'],
  ];
  const THEMES = ['open space', 'parking', 'entrepôt', 'cafétéria', 'ascenseur', 'salle de réunion', 'toit', 'salle serveur'];
  for (const [tag, dev, touch, diff] of configs.filter(c => !process.env.ONLY || c[0] === process.env.ONLY)) {   // ONLY=Ordinateur : une seule config
    const c = await b.newContext(dev); const p = await c.newPage();
    p.on('pageerror', e => errors.push(tag + ' ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(tag + ' ' + m.text()); });
    await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(600);
    const shot = n => p.screenshot({ path: `${out}/${tag}-${n}.png` });
    const st = () => p.evaluate(() => __hdq.state());
    const waitMode = (m, ms) => p.waitForFunction(m => [].concat(m).includes(__hdq.G.mode), m, { timeout: ms }).then(() => true).catch(() => false);
    const tapEl = async sel => { const r = await p.$eval(sel, e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }); await p.touchscreen.tap(r.x, r.y); };
    const inView = sel => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.width > 0 && r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1; }, sel);
    await shot('01-titre');
    check(tag + ' titre affiché avec version', (await p.textContent('#ovTitle')).includes('version 1.3'));
    check(tag + ' pas de contrôles sur l\'accueil', !(await p.isVisible('#controls')));
    check(tag + ' pas de défilement horizontal', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    check(tag + ' pas de bouton « Continuer » sans sauvegarde', !(await p.isVisible('#bCont')));
    // page Trophées (vide)
    await p.click('#bTro'); await p.waitForTimeout(200);
    check(tag + ' page Trophées : 13 trophées, aucun débloqué', (await p.$$('.tro')).length === 13 && (await p.$$('.tro.on')).length === 0);
    await p.click('#bTroBack');
    await p.click('#bPlay'); await p.waitForTimeout(300);
    check(tag + ' 7 personnages', (await p.$$('.card')).length === 7);
    check(tag + ' 2 modes de difficulté, Stagiaire par défaut', (await p.$$('.diff')).length === 2 && await p.evaluate(() => document.querySelector('.diff.sel').dataset.d) === 'stagiaire');
    await p.click('.card >> nth=' + (tag === 'Ordinateur' ? 4 : tag === 'iPhone13' ? 0 : 2));
    await p.click(diff === 'expert' ? '#dExp' : '#dStag');
    check(tag + ' mode ' + diff + ' choisi', await p.evaluate(() => __hdq.G.diff) === diff);
    await shot('02-choix');
    check(tag + ' bouton « C\'est parti » visible', await p.evaluate(() => { const r = document.getElementById('bGo').getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= 0; }));
    await p.click('#bGo');
    const lives0 = await p.evaluate(() => __hdq.G.lives), heroId = await p.evaluate(() => __hdq.G.hero.id);
    check(`${tag} vies au départ en mode ${diff} (${lives0})`, lives0 === (diff === 'expert' ? 3 : 5) + (heroId === 'vet' ? 1 : 0));
    check(tag + ' ennemis plus lents en Stagiaire', await p.evaluate(() => __hdq.G.esp) === (diff === 'expert' ? 1 : 0.75));
    // intro animée
    check(tag + ' intro animée lancée', await waitMode('cine', 2000));
    check(tag + ' bouton « Passer » visible', await p.isVisible('#bSkip') && (await p.textContent('#bSkip')).includes('Passer'));
    check(tag + ' thème musical de l\'intro', (await st()).theme === 'intro');
    for (const [i, t] of [[1, 1.5], [2, 6.4], [3, 8.4], [4, 12.4], [5, 15.4], [6, 17.4]]) {
      await p.evaluate(t => __hdq.cineAt(t), t); await p.waitForTimeout(140); await shot(`02b-intro${i}`);
    }
    if (tag === 'iPhone13') { const r = await p.$eval('#cv', e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }); await p.touchscreen.tap(r.x, r.y); }
    else if (touch) await tapEl('#bSkip');
    else await p.keyboard.press('Enter');
    check(tag + ' intro passée (' + (tag === 'iPhone13' ? 'tap écran' : touch ? 'bouton Passer' : 'touche Entrée') + ')', await waitMode('intro', 1500));
    check(tag + ' bouton « Passer » caché après l\'intro', !(await p.isVisible('#bSkip')));
    await p.waitForTimeout(400); await shot('03-intro');
    check(tag + ' passe en jeu', await waitMode('play', 4000));
    check(tag + ' contrôles tactiles = ' + touch, await p.isVisible('#controls') === touch);
    check(tag + ' thème musical « open space » au niveau 1', (await st()).theme === 'open space', await st());
    check(tag + ' canvas dans l\'écran', await p.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1 && r.width > 250; }));
    // saut (via le vrai bouton tactile ou la touche Espace)
    let y0 = (await st()).y;
    if (touch) await tapEl('#tJ');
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
    await p.evaluate(() => { __hdq.P.x = 280; __hdq.P.vx = 0; __hdq.press('jump', 350); });
    await p.waitForTimeout(900);
    check(tag + ' objet sorti du ticket', await p.evaluate(() => __hdq.L.items.some(i => i.k === 'cafe' || i.k === 'rj45') || __hdq.P.power > 0));
    await p.evaluate(() => { __hdq.HOOK.onStep = () => { const it = __hdq.L.items.find(i => (i.k === 'cafe' || i.k === 'rj45') && !i.fixed); if (!it) { __hdq.keys.left = __hdq.keys.right = false; return; } __hdq.keys.right = it.x > __hdq.P.x + 2; __hdq.keys.left = it.x < __hdq.P.x - 2; }; });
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
    const livesD = (await st()).lives;
    await p.evaluate(() => { const P = __hdq.P; P.inv = 0; P.x = 45 * 16 + 8; P.y = 220; P.vy = 100; P.plat = null; });
    check(tag + ' chute = mort', await waitMode('dying', 3000));
    await p.waitForTimeout(900); await shot('05-mort');
    check(tag + ' réapparition, une vie en moins', await waitMode('intro', 4000) && (await st()).lives === livesD - 1);
    // ===== armes (v1.1) =====
    await p.evaluate(() => { __hdq.goLevel(0); __hdq.skipIntro(); });
    await waitMode('play', 3000); await p.waitForTimeout(300);
    const prep = () => p.evaluate(() => { const H = __hdq; H.L.ents.forEach(e => { e.gone = true; }); H.L.ents.length = 0; H.L.projs.length = 0; H.L.eprojs.length = 0;
      H.P.x = 64; H.P.y = 208; H.P.vy = 0; H.P.vx = 0; H.P.dir = 1; H.P.inv = 30; H.G.dazzle = 0; for (const k in H.keys) H.keys[k] = false; });
    for (const [k, dx, hold] of [['rj45', 112, 120], ['agraf', 50, 300], ['souris', 55, 120], ['usb', 88, 120], ['mousse', 34, 700]]) {
      await prep(); await p.waitForTimeout(150);
      await p.evaluate(([k, dx]) => { __hdq.setWeapon(k); __hdq.P.dir = 1; window.__foe = __hdq.L.ents[__hdq.spawn('E', dx)]; }, [k, dx]);
      const w0 = await st();
      await p.evaluate(h => __hdq.press('action', h), hold);
      await p.waitForTimeout(hold + 700);
      const ok = await p.evaluate(k => !!window.__foe.dead || (k === 'mousse' && window.__foe.frozen > 0), k);
      check(`${tag} arme ${k} : ramassée (${w0.weapon}, ${w0.arms}) et efficace contre un bug`, w0.weapon === k && ok, await st());
      if (k === 'mousse') {
        await p.waitForTimeout(100); await shot('06a-mousse');
        await p.evaluate(() => { __hdq.P.inv = 0; __hdq.keys.right = true; });
        await p.waitForFunction(() => !!window.__foe.dead, null, { timeout: 2000 }).catch(() => {}); await p.evaluate(() => { __hdq.keys.right = false; });
        check(`${tag} bug gelé repoussé sans dégât`, await p.evaluate(() => !!window.__foe.dead) && (await st()).power === 2, await p.evaluate(() => { const e = window.__foe; return { x: e.x, y: e.y, fr: e.frozen, px: __hdq.P.x }; }));
      }
    }
    await prep(); await p.waitForTimeout(150);
    await p.evaluate(() => { __hdq.setWeapon('maj'); window.__foes = [60, 110, 160].map(dx => __hdq.L.ents[__hdq.spawn('E', dx)]); });
    await p.evaluate(() => __hdq.press('action', 120)); await p.waitForTimeout(150); await shot('06b-maj');
    await p.waitForTimeout(250);
    check(`${tag} Mise à jour générale : écran nettoyé, arme consommée`, await p.evaluate(() => window.__foes.every(e => e.dead)) && (await st()).weapon !== 'maj', await st());
    await prep();
    await p.evaluate(() => { __hdq.setWeapon('agraf'); __hdq.giveWeapon('usb'); });
    let ws = await st();
    check(`${tag} deux armes en réserve (${ws.arms})`, ws.arms.length === 2 && ws.weapon === 'usb', ws);
    await p.waitForTimeout(150); await shot('06c-hud-armes');
    if (touch) { check(tag + ' bouton ⇄ visible avec 2 armes', await p.isVisible('#tW')); await tapEl('#tW'); }
    else await p.keyboard.press('KeyC');
    await p.waitForTimeout(150);
    check(`${tag} changement d'arme (${touch ? 'bouton ⇄' : 'touche C'})`, (await st()).weapon === 'agraf', await st());
    await p.evaluate(() => { __hdq.P.inv = 0; __hdq.spawn('E', 0); });
    await p.waitForTimeout(250);
    ws = await st();
    check(`${tag} coup reçu : arme en main perdue, l'autre gardée`, ws.arms.length === 1 && ws.weapon === 'usb' && ws.power === 2, ws);
    await prep(); await p.evaluate(() => { __hdq.P.inv = 0; __hdq.spawn('E', 0); }); await p.waitForTimeout(250);
    ws = await st();
    check(`${tag} coup reçu avec une seule arme : plus d'arme, toujours grand`, ws.arms.length === 0 && ws.power === 1, ws);
    if (!touch) check(tag + ' pas de bouton ⇄ sur ordinateur', !(await p.isVisible('#tW')));
    // ===== nouveaux ennemis (v1.2) =====
    const stompOn = e => p.evaluate(() => { const e = window.__foe, P = __hdq.P; P.x = e.x; P.y = e.y - e.h - 30; P.vy = 80; P.vx = 0; P.plat = null; P.inv = 30; });
    await prep(); await p.waitForTimeout(100);
    await p.evaluate(() => { window.__foe = __hdq.spawnAt('D', 140, 208, { dir: 0 }); });
    await p.waitForTimeout(150); await stompOn(); await p.waitForTimeout(250);
    let v = await p.evaluate(() => __hdq.L.ents.filter(e => e.type === 'D' && !e.dead).map(e => e.gen));
    check(`${tag} virus écrasé : il se dédouble (${v})`, v.length === 2 && v.every(g => g === 1));
    await p.waitForTimeout(150); await shot('06d-virus');
    await p.evaluate(() => { __hdq.setWeapon('agraf'); __hdq.P.dir = 1; __hdq.P.x = 64; __hdq.P.y = 208; __hdq.L.ents.forEach(e => { if (e.type === 'D') { e.x = 100 + Math.random() * 20; e.y = 208; e.vx = 0; e.dir = 0; } }); });
    await p.waitForTimeout(450); await p.evaluate(() => __hdq.press('action', 500)); await p.waitForTimeout(900);
    check(`${tag} petits virus éliminés à l'agrafeuse`, await p.evaluate(() => __hdq.L.ents.filter(e => e.type === 'D' && !e.dead).length === 0), await p.evaluate(() => __hdq.L.ents.map(e => [e.type, e.gen, e.dead, Math.round(e.x)])));
    await prep();
    const popHidden = await p.evaluate(() => { window.__foe = __hdq.spawnAt('Z', 130, 208, { pt: 0 }); return window.__foe.k; });   // read in the same frame (no race)
    await p.waitForFunction(() => window.__foe.k >= 1, null, { timeout: 2000 }).catch(() => {});
    await p.waitForTimeout(100); await shot('06e-popup');
    check(`${tag} pop-up qui surgit du sol (k ${popHidden} -> ${await p.evaluate(() => window.__foe.k)})`, popHidden === 0 && await p.evaluate(() => window.__foe.k >= 1));
    await stompOn(); await p.waitForTimeout(250);
    check(`${tag} pop-up fermé d'un saut`, await p.evaluate(() => window.__foe.dead === 'stomp'));
    await prep();
    await p.evaluate(() => { window.__foe = __hdq.spawnAt('O', 200, 208); });
    const rx0 = await p.evaluate(() => window.__foe.x); await p.waitForTimeout(500);
    const rx1 = await p.evaluate(() => window.__foe.x);
    check(`${tag} rouleau de câble qui roule vers le joueur (${Math.round(rx0)} -> ${Math.round(rx1)})`, rx1 < rx0 - 15);
    await p.evaluate(() => { window.__foe.x = __hdq.P.x + 30; }); await p.waitForTimeout(30); await stompOn();
    const bounced = await p.waitForFunction(() => __hdq.P.vy < -100, null, { timeout: 1500 }).then(() => true).catch(() => false);
    check(`${tag} rouleau : on rebondit dessus sans l'écraser`, bounced && await p.evaluate(() => !window.__foe.dead));
    await p.evaluate(() => { __hdq.setWeapon('rj45'); __hdq.P.dir = 1; __hdq.P.x = 64; __hdq.P.y = 208; __hdq.P.vy = 0; window.__foe.x = 205; window.__foe.y = 208; }); await p.waitForTimeout(60);
    await p.evaluate(() => __hdq.press('action', 100)); await p.waitForTimeout(700);
    check(`${tag} rouleau détruit au câble RJ45`, await p.evaluate(() => !!window.__foe.dead));
    await prep();
    await p.evaluate(() => { window.__foe = __hdq.spawnAt('T', 120, 208, { cd: 0 }); });
    await p.waitForTimeout(300);
    check(`${tag} machine à café qui déborde (flaque lancée)`, await p.evaluate(() => __hdq.L.eprojs.some(q => q.k === 'coffee')));
    await p.waitForTimeout(250); await shot('06f-cafe');
    await prep();
    await p.evaluate(() => { __hdq.P.star = 0; window.__foe = __hdq.spawnAt('N', 110, 208, { cd: 0 }); });
    await p.waitForFunction(() => __hdq.G.dazzle > 0, null, { timeout: 3000 }).catch(() => {});
    check(`${tag} vidéoprojecteur : le joueur est ébloui`, (await st()).dazzle > 0);
    await p.waitForTimeout(80); await shot('06g-eblouissement');
    await prep();
    await p.evaluate(() => { window.__foe = __hdq.spawnAt('M', 130, 208, { cd: 0 }); });
    await p.waitForTimeout(500);
    check(`${tag} chaise à roulettes qui fonce sur le joueur`, await p.evaluate(() => window.__foe.vx < -80 || window.__foe.x < 64 + 60), await p.evaluate(() => [window.__foe.vx, window.__foe.x, window.__foe.ph]));
    // ===== zone secrète (faux plafond de l'open space) atteinte par un vrai saut =====
    await p.evaluate(() => { __hdq.goLevel(0); __hdq.skipIntro(); }); await waitMode('play', 3000);
    const z = await p.evaluate(() => __hdq.zones()[0]);
    check(tag + ' une zone secrète dans l\'open space, cachée', !!z && !z.found);
    const entry = await p.evaluate(() => { const H = __hdq; for (let x = 0; x < H.L.w; x++) for (let y = 0; y < 15; y++) if (H.tile(x, y) === '%') return [x, y]; return null; });
    await p.evaluate(([x, y]) => { const H = __hdq, P = H.P; H.L.ents.length = 0; P.x = x * 16 + 8; P.y = (y + 3) * 16; P.vx = 0; P.vy = 0; P.plat = null; P.inv = 30; }, entry);
    await p.waitForTimeout(150); await shot('07a-avant-faux-plafond');
    await p.evaluate(() => __hdq.press('jump', 450)); await p.waitForTimeout(500); await p.evaluate(() => __hdq.press('right', 500));
    const found = await p.waitForFunction(() => __hdq.G.secrets > 0, null, { timeout: 3000 }).then(() => true).catch(() => false);
    check(tag + ' zone secrète atteinte en sautant à travers la dalle mal fixée', found, await st());
    check(tag + ' trophée « Fouineur des faux plafonds » débloqué et notifié', await p.evaluate(() => !!__hdq.TRO.fouineur) && await p.isVisible('#toast') && (await p.textContent('#toast')).includes('Fouineur'));
    await p.waitForTimeout(500); await shot('07b-zone-secrete');
    // ===== jetpack de dépannage (v1.3) =====
    const cdp = touch ? await c.newCDPSession(p) : null;
    const holdJump = async ms => {   // vrai bouton SAUT maintenu (doigt posé) sur iPhone, barre Espace maintenue sur ordinateur
      if (touch) {
        const r = await p.$eval('#tJ', e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x, y: r.y }] });
        await p.waitForTimeout(ms); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else { await p.keyboard.down('Space'); await p.waitForTimeout(ms); await p.keyboard.up('Space'); }
    };
    const track = () => p.evaluate(() => { window.__fl = { miny: 1e9, minHead: 1e9, minVy: 0, offTop: 0 }; __hdq.HOOK.onStep = () => { const P = __hdq.P, f = window.__fl; f.miny = Math.min(f.miny, P.y); f.minHead = Math.min(f.minHead, P.y - P.h); f.minVy = Math.min(f.minVy, P.vy); if (__hdq.L.vert && P.y < __hdq.camY) f.offTop++; }; });
    const untrack = () => p.evaluate(() => { __hdq.HOOK.onStep = null; return window.__fl; });
    const spots = await p.evaluate(() => __hdq.jetSpots());
    check(`${tag} jetpack placé dans plusieurs niveaux (${spots})`, spots.filter(n => n > 0).length >= 5, spots);
    await p.evaluate(() => { __hdq.goLevel(0); __hdq.skipIntro(); }); await waitMode('play', 3000);
    // ticket « ? » rare de l'open space (colonne 18, ligne 5) cogné par en dessous
    await p.evaluate(() => { const H = __hdq, P = H.P; H.L.ents.length = 0; P.inv = 30; P.x = 18 * 16 + 8; P.y = 130; P.vy = -380; P.vx = 0; P.plat = null; });
    await p.waitForTimeout(900);
    const jt = await p.evaluate(() => { const it = __hdq.L.items.find(i => i.k === 'jet'); return it ? { x: it.x, y: it.y } : null; });
    check(`${tag} ticket « ? » rare : il libère le jetpack`, !!jt && await p.evaluate(() => __hdq.tile(18, 5)) === 'X', jt);
    await p.evaluate(jt => { const P = __hdq.P; P.x = jt.x; P.y = jt.y; P.vy = 0; P.vx = 0; }, jt);
    await p.waitForTimeout(200);
    let jj = await p.evaluate(() => __hdq.jet());
    check(`${tag} jetpack ramassé, bonbonne pleine (${jj && jj.fuel} s)`, !!jj && jj.fuel === 9, jj);
    // vol : on garde SAUT, on monte vraiment (plus haut qu'un saut normal), la jauge descend
    await p.evaluate(() => { const P = __hdq.P; P.x = 64; P.y = 208; P.vx = P.vy = 0; P.plat = null; P.inv = 30; });
    await p.waitForTimeout(300); await track();
    await holdJump(1400);
    let fl = await untrack(); jj = await p.evaluate(() => __hdq.jet());
    info.push(`${tag} vol jetpack : montée ${Math.round(208 - fl.miny)} px, vitesse ${Math.round(fl.minVy)}, carburant ${jj.fuel.toFixed(2)} s`);
    check(`${tag} jetpack : on monte en gardant SAUT (${Math.round(208 - fl.miny)} px, bien plus qu'un saut)`, 208 - fl.miny > 125 && fl.minVy <= -150, fl);
    check(`${tag} jetpack : la jauge descend en vol (${jj.fuel.toFixed(2)} s)`, jj.fuel < 8.4 && jj.fuel > 7, jj);
    await p.waitForFunction(() => __hdq.P.ground, null, { timeout: 4000 }).catch(() => {});
    await shot('19a-jetpack-sol');
    // long vol stationnaire : plafond sous le HUD, trophée « Vol de reconnaissance »
    await p.evaluate(() => { __hdq.P.inv = 30; __hdq.setSpeed(2); }); await track();
    const hold = holdJump(3300); await p.waitForTimeout(1500); await p.evaluate(() => __hdq.setSpeed(1)); await p.waitForTimeout(150); await shot('19b-jetpack-vol'); await p.evaluate(() => __hdq.setSpeed(2)); await hold;
    fl = await untrack(); await p.evaluate(() => __hdq.setSpeed(1)); jj = await p.evaluate(() => __hdq.jet());
    check(`${tag} jetpack : pas de sortie par le haut (tête à ${Math.round(fl.minHead)} px, HUD à 18)`, fl.minHead >= 33, fl);
    check(`${tag} trophée « Vol de reconnaissance » (5 s de poussée)`, await p.evaluate(() => !!__hdq.TRO.vol), jj);
    await p.waitForFunction(() => __hdq.P.ground, null, { timeout: 6000 }).catch(() => {});
    // recharge lente au sol
    const f0 = (await p.evaluate(() => __hdq.jet())).fuel; await p.waitForTimeout(1500); const f1 = (await p.evaluate(() => __hdq.jet())).fuel;
    check(`${tag} jetpack : recharge lente au sol (${f0.toFixed(2)} -> ${f1.toFixed(2)})`, f1 > f0 + 0.3 && f1 < f0 + 0.8);
    // bonbonne vide : la poussée s'arrête, son de panne, on retombe
    await p.evaluate(() => { __hdq.P.jet.fuel = 0.5; }); await track(); await holdJump(1600); fl = await untrack();
    jj = await p.evaluate(() => __hdq.jet());
    check(`${tag} jetpack : bonbonne vide, plus de poussée`, jj.fuel < 0.3 && jj.empties === 1 && !jj.on, { jj, fl });
    // perdu au premier coup (comme une arme), le technicien garde sa forme
    await p.waitForFunction(() => __hdq.P.ground, null, { timeout: 4000 }).catch(() => {});
    const pw0 = (await st()).power;
    await p.evaluate(() => { __hdq.P.inv = 0; __hdq.spawn('E', 0); }); await p.waitForTimeout(250);
    check(`${tag} jetpack perdu au coup reçu (forme gardée)`, await p.evaluate(() => __hdq.jet()) === null && (await st()).power === pw0 && (await st()).mode === 'play', await st());
    // arène de boss : jetpack coupé
    await p.evaluate(() => { __hdq.goLevel(7); __hdq.skipIntro(); }); await waitMode('play', 3000);
    await p.evaluate(() => { const H = __hdq, P = H.P; H.L.ents.length = 0; P.inv = 60; P.x = H.L.arena.x + 56; P.y = 208; P.vy = 0; P.plat = null; });
    await p.waitForFunction(() => __hdq.state().arena, null, { timeout: 3000 }).catch(() => {});
    await p.evaluate(() => { __hdq.giveJet(); __hdq.P.inv = 60; }); await p.waitForTimeout(150); await track(); await holdJump(1300); fl = await untrack();
    jj = await p.evaluate(() => __hdq.jet());
    check(`${tag} arène : jetpack coupé (saut normal ${Math.round(208 - fl.miny)} px, bonbonne intacte)`, (await st()).arena && jj.blocked && jj.fuel === 9 && 208 - fl.miny < 110, { fl, jj });
    await shot('19c-jetpack-arene');
    // ascenseur vertical : la caméra suit, on reste à l'écran
    await p.evaluate(() => { __hdq.goLevel(4); __hdq.skipIntro(); }); await waitMode('play', 3000);
    await p.evaluate(() => { const P = __hdq.P; __hdq.L.ents.length = 0; P.x = 14 * 16 + 8; __hdq.giveJet(); P.inv = 60; }); await p.waitForTimeout(300);
    const cy0 = await p.evaluate(() => __hdq.camY); await track(); await holdJump(2200); fl = await untrack();
    const lift = await p.evaluate(() => ({ camY: __hdq.camY, y: __hdq.P.y, mode: __hdq.G.mode }));
    check(`${tag} ascenseur : le jetpack fait monter la caméra sans sortir de l'écran (${Math.round(cy0)} -> ${Math.round(lift.camY)})`, lift.camY < cy0 - 80 && fl.offTop === 0 && lift.mode === 'play' && lift.y > lift.camY && lift.y < lift.camY + 240, { lift, fl });
    await shot('19d-jetpack-ascenseur');
    // ===== décor vivant (v1.3) : un détail interactif déclenché dans chacun des 8 niveaux =====
    for (let n = 0; n < 8; n++) {
      await p.evaluate(n => { __hdq.goLevel(n); __hdq.skipIntro(); }, n); await waitMode('play', 3000);
      const ds = await p.evaluate(() => __hdq.decor()), a = ds.find(d => d.act), sc0 = (await st()).score;
      await p.evaluate(a => { const H = __hdq, P = H.P; H.L.ents.length = 0; H.L.eprojs.length = 0; P.x = a.x; P.y = a.gy; P.vx = P.vy = 0; P.plat = null; P.inv = 30; }, a);
      await p.waitForTimeout(500);
      const a2 = (await p.evaluate(() => __hdq.decor()))[a.i];
      check(`${tag} niveau ${n + 1} : ${ds.length} détails de décor, « ${a.k} » interactif déclenché`, ds.length >= 5 && a2.used > 0 && (await st()).score >= sc0, a2);
      if (a.k === 'vend') {
        const bb = await p.evaluate(() => { const it = __hdq.L.items.find(i => i.k === 'bonbon'); return it ? { x: it.x, y: it.y } : null; });
        const s1 = (await st()).score;
        if (bb) { await p.waitForTimeout(600); await p.evaluate(() => { const it = __hdq.L.items.find(i => i.k === 'bonbon'); if (it) { __hdq.P.x = it.x; __hdq.P.y = it.y; } }); await p.waitForTimeout(200); }
        check(`${tag} niveau ${n + 1} : le distributeur lâche un bonbon (+250)`, !!bb && (await st()).score >= s1 + 250, bb);
      }
      await shot(`18-decor-niv${n + 1}`);
    }
    // ===== parking SANS invincibilité : sauts calculés au-dessus des trous et des nacelles mobiles =====
    await p.evaluate(() => { __hdq.goLevel(1); __hdq.skipIntro(); }); await waitMode('play', 3000);
    // héros à vitesse normale (DUB'S, plus rapide, franchit les trous sans nacelle) : on veut tester les nacelles
    await p.evaluate(() => { const H = __hdq; window.__hero = H.G.hero; if (H.G.hero.id === 'dev') H.G.hero = H.HEROES[4]; H.L.ents.length = 0; H.L.items = H.L.items.filter(i => i.k !== 'jet'); H.P.star = 1e9; H.setGod(false); H.G.time = 999; H.G.rescues = 0; });
    await p.evaluate(PLANNER); await p.evaluate(() => __hdq.setSpeed(2));
    await p.waitForFunction(() => __hdq.P.plat, null, { timeout: 60000 }).catch(() => {});
    await p.evaluate(() => __hdq.setSpeed(1)); await p.waitForTimeout(100); await shot('07c-nacelle'); await p.evaluate(() => __hdq.setSpeed(2));
    const parked = await p.waitForFunction(() => ['clear', 'map', 'dying', 'over'].includes(__hdq.G.mode), null, { timeout: 120000 }).then(() => true).catch(() => false);
    const pl = await p.evaluate(() => ({ mode: __hdq.G.mode, x: Math.round(__hdq.P.x), rides: window.__plan.rides, jumps: window.__plan.jumps, waits: window.__plan.waits, rescues: __hdq.G.rescues }));
    info.push(`${tag} parking sans invincibilité : ${JSON.stringify(pl)}`);
    check(`${tag} parking traversé par sauts calculés, sans chute (${pl.jumps} sauts, ${pl.rides} nacelles)`, parked && ['clear', 'map'].includes(pl.mode) && pl.rescues === 0 && pl.rides >= 2, pl);
    await p.evaluate(() => { __hdq.HOOK.onStep = null; for (const k in __hdq.keys) __hdq.keys[k] = false; __hdq.P.star = 0; __hdq.setSpeed(1); __hdq.G.hero = window.__hero; });
    // ===== les 8 niveaux par le robot (invincible) =====
    await prep();
    await p.evaluate(BOT);
    await p.evaluate(() => { __hdq.setGod(true); __hdq.setSpeed(4); });
    for (let n = 0; n < 8; n++) {
      await p.evaluate(n => { __hdq.goLevel(n); __hdq.skipIntro(); }, n);
      await waitMode('play', 3000);
      const th = (await st()).theme;
      check(`${tag} niveau ${n + 1} : thème musical « ${th} »`, th === THEMES[n], th);
      const vert = (await st()).vert;
      if (vert) await p.evaluate(() => __hdq.setSpeed(2));
      await p.waitForFunction(v => v ? __hdq.camY < __hdq.L.H - 240 - 300 : __hdq.P.x > 900, vert, { timeout: 40000 }).catch(() => {});
      await p.evaluate(() => { __hdq.setSpeed(1); }); await p.waitForTimeout(150); await shot(`08-niv${n + 1}`); await p.evaluate(() => { __hdq.setSpeed(4); });
      const bossLvl = await p.evaluate(() => __hdq.L.boss && __hdq.L.boss.kind);
      if (bossLvl) {
        const arena = await p.waitForFunction(() => __hdq.state().arena, null, { timeout: 60000 }).then(() => true).catch(() => false);
        check(`${tag} niveau ${n + 1} : arène fermée atteinte (${bossLvl})`, arena, await st());
        await p.evaluate(() => { __hdq.setSpeed(1); }); await p.waitForTimeout(1500); await shot(`09-boss-${bossLvl}`);
        check(`${tag} niveau ${n + 1} : thème « ${bossLvl === 'bug' ? 'boss' : 'mini-boss'} » dans l'arène`, (await st()).theme === (bossLvl === 'bug' ? 'boss' : 'mini-boss'), await st());
        const hpa = (await st()).boss.hp;
        await p.evaluate(() => { __hdq.setWeapon('maj'); __hdq.press('action', 100); }); await p.waitForTimeout(250);
        const hpb = (await st()).boss.hp;
        check(`${tag} ${bossLvl} : Mise à jour générale plafonnée à 1 PV (${hpa} -> ${hpb})`, Math.abs(hpa - hpb - 1) < 0.01);
        await p.evaluate(() => { __hdq.setWeapon('rj45'); __hdq.setSpeed(3); });
        await p.waitForFunction(() => __hdq.state().boss.hp < __hdq.L.boss.max - 2, null, { timeout: 30000 }).catch(() => {});
        await p.evaluate(() => { __hdq.setSpeed(1); }); await p.waitForTimeout(200); await shot(`09b-combat-${bossLvl}`); await p.evaluate(() => { __hdq.setSpeed(3); });
        const want = bossLvl === 'bug' ? 'win' : 'clear';
        const won = await p.waitForFunction(w => __hdq.G.mode === w, want, { timeout: 90000 }).then(() => true).catch(() => false);
        const s = await st();
        info.push(`${tag} ${bossLvl} : victoire=${won} pv=${s.boss && s.boss.hp.toFixed(2)} sauvetages=${s.rescues}`);
        check(`${tag} ${bossLvl === 'bug' ? 'Bug Originel' : bossLvl === 'printer' ? 'Imprimante Géante' : 'Spam-o-Tron'} battu`, won && s.boss.hp <= 0.01, s);
        if (bossLvl !== 'bug') check(`${tag} trophée du mini-boss ${bossLvl}`, await p.evaluate(k => !!__hdq.TRO[k === 'printer' ? 'imprimante' : 'spam'], bossLvl));
        await p.evaluate(() => { __hdq.setSpeed(1); }); await p.waitForTimeout(1200); await shot(`10-${bossLvl}-battu`);
      } else {
        const done = await p.waitForFunction(n => __hdq.G.mode === 'clear' || (__hdq.G.mode === 'map' && __hdq.G.lvl === n + 1), n, { timeout: 120000 }).then(() => true).catch(() => false);
        const s = await st();
        info.push(`${tag} niveau ${n + 1} : fin=${done} x=${Math.round(s.x)} y=${Math.round(s.y)} temps restant=${Math.round(s.time)} sauvetages=${s.rescues}`);
        check(`${tag} niveau ${n + 1} terminé par le robot (borne Wi-Fi)`, done, s);
        await p.evaluate(() => { __hdq.setSpeed(1); }); await p.waitForTimeout(300);
      }
      if (n === 0) {   // carte de la tournée entre deux niveaux
        await p.evaluate(() => __hdq.setSpeed(4));
        check(tag + ' carte de la tournée après le niveau 1', await waitMode('map', 4000) && await p.isVisible('#ovMap'));
        await p.waitForTimeout(1500);
        const m = await p.evaluate(() => ({ nodes: document.querySelectorAll('#mapSvg circle[r="12"]').length, sub: document.getElementById('mapSub').textContent, prog: JSON.parse(localStorage.getItem('hdq_prog') || 'null') }));
        check(`${tag} carte : 8 sites, étape 2 annoncée, progression sauvegardée`, m.nodes === 8 && m.sub.includes('Étape 2') && m.prog && m.prog.lvl === 1, m);
        check(tag + ' carte : SVG et bouton visibles en entier', await inView('#mapSvg') && await inView('#bMapGo'));
        check(tag + ' thème musical de la carte', (await st()).theme === 'carte');
        await shot('07d-carte');
        if (touch) await tapEl('#bMapGo'); else await p.click('#bMapGo');
        check(tag + ' carte -> niveau 2', await waitMode(['intro', 'play'], 2000) && (await st()).lvl === 1);
        await p.evaluate(() => __hdq.setSpeed(4));
      }
    }
    // générique de fin
    await p.evaluate(() => { __hdq.HOOK.onStep = null; for (const k in __hdq.keys) __hdq.keys[k] = false; __hdq.setGod(false); __hdq.setSpeed(2); });
    check(tag + ' victoire -> générique de fin', await waitMode('credits', 10000));
    check(tag + ' thème musical du générique', (await st()).theme === 'générique');
    for (const [i, t] of [[1, 5], [2, 11], [3, 17], [4, 27], [5, 60]]) { await p.evaluate(t => { __hdq.G.modeT = t; }, t); await p.evaluate(() => __hdq.setSpeed(0.0001)); await p.waitForTimeout(160); await shot(`11-generique${i}`); }
    await p.evaluate(() => __hdq.setSpeed(2));
    if (touch) await tapEl('#bSkip'); else await p.keyboard.press('Enter');
    check(tag + ' générique passé -> saisie du nom', await p.waitForSelector('#ovName.show', { timeout: 6000 }).then(() => true).catch(() => false));
    check(tag + ' score final avec le mode', (await p.textContent('#finalScore')).includes(diff === 'expert' ? 'Expert' : 'Stagiaire'));
    const tro = await p.evaluate(() => Object.keys(__hdq.TRO));
    info.push(`${tag} trophées : ${tro.join(', ')}`);
    check(`${tag} trophées débloqués (${tro.length})`, ['premier', 'fouineur', 'imprimante', 'spam', 'ascenseur', 'bug', 'vol'].every(t => tro.includes(t)) && tro.includes('expert') === (diff === 'expert'), tro);
    await shot('12-nom');
    await p.fill('#nameInput', 'Robot ' + tag.slice(0, 5)); await p.click('#bSave');
    const tsc = await p.textContent('#tScores');
    check(tag + ' classement avec le mode', tsc.includes('Robot ' + tag.slice(0, 5)) && tsc.includes(diff === 'expert' ? 'Expert' : 'Stagiaire'));
    await shot('13-scores');
    await p.click('#bBack');
    check(tag + ' tournée finie : plus de « Continuer »', !(await p.isVisible('#bCont')));
    await p.click('#bTro'); await p.waitForTimeout(200);
    check(tag + ' page Trophées à jour', (await p.$$('.tro.on')).length === tro.length);
    await shot('14-trophees');
    await p.click('#bTroBack');
    // 2e partie : intro jouée en entier, puis partie perdue au niveau 4 -> « Continuer » reprend au niveau 4
    await p.click('#bPlay'); await p.click('#bGo');
    check(tag + ' 2e partie : intro rejouée', await waitMode('cine', 2000));
    await p.evaluate(() => { __hdq.setSpeed(8); });
    check(tag + ' intro jouée jusqu\'au bout (fin naturelle)', await waitMode(['intro', 'play'], 6000));
    await p.evaluate(() => { __hdq.setSpeed(2); __hdq.goLevel(3); });
    await waitMode('play', 4000);
    await p.evaluate(() => { __hdq.G.lives = 1; __hdq.P.inv = 0; __hdq.P.y = 300; });
    check(tag + ' plus de vie -> fin de journée', await waitMode('over', 5000));
    await p.waitForTimeout(500); await shot('15-gameover');
    check(tag + ' fin de journée -> saisie du nom', await p.waitForSelector('#ovName.show', { timeout: 6000 }).then(() => true).catch(() => false));
    await p.click('#bSave'); await p.click('#bBack');
    check(tag + ' bouton « Continuer · niv. 4 » sur l\'écran titre', await p.isVisible('#bCont') && (await p.textContent('#bCont')).includes('niv. 4'));
    await p.reload(); await p.waitForTimeout(600);
    check(tag + ' sauvegarde conservée après rechargement', await p.isVisible('#bCont') && (await p.textContent('#bCont')).includes('niv. 4'));
    await p.click('#bCont');
    check(tag + ' Continuer -> carte à l\'étape 4', await waitMode('map', 2000) && (await p.textContent('#mapSub')).includes('Étape 4'));
    await p.waitForTimeout(1500); await shot('16-carte-continuer');
    await p.click('#bMapGo');
    const sc = await st();
    check(tag + ' reprise au niveau 4 (cafétéria), même mode', await waitMode(['intro', 'play'], 2000) && sc.lvl === 3 && sc.diff === diff, sc);
    await p.waitForTimeout(400); await shot('17-reprise');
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
