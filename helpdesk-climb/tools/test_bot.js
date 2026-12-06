// Robot de test HELPDESK TOWER : node tools/test_bot.js index.html <dossier captures>
// a. un chemin existe sur chaque étage (robot qui pilote __hdt.keys, invincible aux dangers mais pas aux chutes)
// b. pression : combien de temps survit un joueur immobile / qui monte sans esquiver (sans invincibilité)
// c. équité : pas de danger au départ, bonus suffisant, saut au-dessus d'une cartouche = 100, sauts sur pente / tapis,
//    toutes les échelles attrapables, tapis qui ne pousse pas dans le vide, dangers qui restent dans le décor
// d. mise en page iPhone SE / iPhone 13 (canvas entier, contrôles, écran de choix sans défilement)
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const SPEED = 8; // le temps du jeu va 8 fois plus vite pendant les mesures

// ---- code injecté dans la page : robot qui suit des points de passage (plateforme, x) ----
function installBot() {
  const H = window.__hdt;
  const bot = window.__bot = { targets: [], log: [], out: 0, on: false };
  const K = H.keys;
  const release = () => { K.left = K.right = K.up = K.down = false; };
  // plus court chemin (distance à pied + échelles) jusqu'à la plateforme visée : renvoie la 1re échelle à prendre
  function nextLadder(fromPlat, fromX, toPlat, toX) {
    const S = H.S, dist = new Map(), first = new Map(), q = [[fromPlat, fromX, 0, null]];
    let best = null;
    while (q.length) {
      q.sort((a, b) => a[2] - b[2]);
      const [pl, x, d, f] = q.shift();
      const key = pl + ':' + Math.round(x);
      if (dist.has(key)) continue; dist.set(key, d);
      if (pl === toPlat) { const t = d + Math.abs(toX - x); if (!best || t < best[0]) best = [t, f]; continue; }
      for (const L of S.ladders) {
        if (L.lo !== pl && L.up !== pl) continue;
        const np = L.lo === pl ? L.up : L.lo;
        q.push([np, L.x, d + Math.abs(L.x - x) + Math.abs(L.bottom - L.top) * 1.5, f || L]);
      }
    }
    return best ? best[1] : undefined;
  }
  bot.nextLadder = nextLadder;
  H.hook.tick = () => {
    if (H.G.mode === 'play') for (const z of H.hazards) if (z.x < -2 || z.x > 482) bot.out++;
    if (!bot.on || H.G.mode !== 'play') return;
    const P = H.P, S = H.S;
    const dg = bot.dodge ? bot.dodge(P) : null;
    if (window.__dbg) { const z = H.hazards.filter(z => z.plat === P.plat || z.state === 'air').sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; (bot.ring = bot.ring || []).push(`${P.state[0]} x${Math.round(P.x)} y${Math.round(P.y)} ${dg || '-'} ${z ? z.state[0] + ' dx' + Math.round(z.x - P.x) + ' dy' + Math.round(z.y - P.y) + ' p' + z.plat : ''}`); if (bot.ring.length > 50) bot.ring.shift(); }
    if (dg && P.state === 'ground') { release(); if (dg !== 'stop') K[dg] = true; return; }
    if (P.state === 'ladder') { release(); K[bot.climb] = true; return; }
    if (P.state !== 'ground') { release(); return; }
    while (bot.targets.length && bot.targets[0].done && bot.targets[0].done()) bot.targets.shift();
    const t = bot.targets[0];
    if (!t) { release(); return; }
    let gx = t.x, L = null;
    if (P.plat !== t.plat) {
      L = nextLadder(P.plat, P.x, t.plat, t.x);
      if (!L) { bot.stuck = 'pas de chemin ' + P.plat + '->' + t.plat; release(); return; }
      gx = L.x;
    }
    const dx = gx - P.x;
    release();
    if (L && Math.abs(dx) <= 3) { bot.climb = L.lo === P.plat ? 'up' : 'down'; K[bot.climb] = true; return; }
    if (Math.abs(dx) > 2) K[dx < 0 ? 'left' : 'right'] = true;
    else if (!L && !t.done) bot.targets.shift();
  };
}

(async () => {
  const [file, out = '.'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const url = 'file://' + path.resolve(file);
  const b = await chromium.launch(); const res = [], errors = [], info = [];
  const check = (n, c, d) => res.push({ ok: !!c, n, d: c ? undefined : d });
  const note = s => info.push(s);
  const want = k => !process.env.ONLY || process.env.ONLY.includes(k);

  // ================= Partie jeu (ordinateur) =================
  const c = await b.newContext({ ...devices['Desktop Chrome'] }); const p = await c.newPage();
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto(url); await p.waitForTimeout(300);
  await p.click('#bPlay'); await p.click('.card >> nth=5'); await p.click('#bGo'); // FRANCISCO : pas d'atout de survie
  await p.evaluate(installBot);
  await p.evaluate(s => { __hdt.hook.speed = s; }, SPEED);
  await p.evaluate(() => { window.__hero0 = __hdt.G.hero; });
  // démarre l'étage i (semaine loop), attend le mode jeu, renvoie le temps de jeu au départ
  async function start(i, loop = 0, opts = {}) {
    await p.evaluate(([i, loop, o]) => {
      const H = __hdt; H.G.loop = loop; H.G.lives = 99; H.G.paused = false; __bot.on = false; __bot.dodge = null; __bot.targets = []; __bot.out = 0;
      H.G.hero = o.hero ? { ...window.__hero0, id: o.hero } : window.__hero0; H.hook.speed = o.speed || 8;
      H.goStage(i);
    }, [i, loop, opts]);
    await p.waitForFunction(() => __hdt.G.mode === 'play', null, { timeout: 10000 });
    return p.evaluate(() => __hdt.G.t);
  }
  const gameT = () => p.evaluate(() => __hdt.G.t);
  // attend une condition (en temps de jeu), renvoie le temps de jeu écoulé ou null si dépassé
  async function until(cond, t0, maxT) {
    const h = await p.waitForFunction(([cond, t0, maxT]) => {
      const H = __hdt; if (H.G.t - t0 > maxT) return { to: true };
      return (new Function('H', 'return ' + cond))(H) ? { t: H.G.t - t0 } : false;
    }, [cond, t0, maxT], { timeout: (maxT / SPEED + 15) * 1000, polling: 'raf' });
    const v = await h.jsonValue(); return v.to ? null : v.t;
  }
  const routeFor = i => p.evaluate(i => {
    const S = __hdt.S;
    if (S.kind !== 'plugs') { const g = S.plats[S.d.goal]; return [{ plat: S.d.goal, x: (g.x1 + g.x2) / 2 }]; }
    // câbles : étage par étage, du bas vers le haut, côté le plus proche d'abord
    const ps = __hdt.plugs.map((q, k) => ({ k, x: q.x, plat: S.plats.findIndex(pl => Math.abs(pl.y1 - q.y) < 1 && q.x >= pl.x1 && q.x <= pl.x2) }));
    ps.sort((a, b) => a.plat - b.plat || (a.plat % 2 ? a.x - b.x : b.x - a.x));
    return ps.map(q => ({ plat: q.plat, x: q.x, k: q.k }));
  }, i);
  async function runBot(i, loop, inv, jumper) {
    const t0 = await start(i, loop);
    const route = await routeFor(i);
    await p.evaluate(([route, inv, jumper]) => {
      __bot.targets = route.map(r => ({ ...r, done: r.k !== undefined ? (() => __hdt.plugs[r.k].got) : undefined }));
      if (inv) __bot.dodge = P => { P.inv = 999; };
      // « joueur raisonnable » : s'arrête quand un danger arrive sur sa plateforme et saute au dernier moment,
      // s'écarte d'une étincelle annoncée, attend au pied d'une échelle occupée
      if (jumper) __bot.dodge = P => {
        if (P.state !== 'ground') return null;
        const H = __hdt;
        for (const s of H.sparks) if (Math.abs(s.x - P.x) < 28 && s.y < P.y) return s.x > P.x ? 'left' : 'right';
        let act = null;
        // danger qui descend une échelle vers notre plateforme : on s'écarte du pied de l'échelle
        for (const z of [...H.hazards, ...H.critters]) {
          if (z.state !== 'lad' || !z.lad || z.lad.lo !== P.plat || (z.up === true)) continue;
          if (Math.abs(z.lad.x - P.x) < 40 && z.y > z.lad.top - 1) return z.lad.x > P.x ? 'left' : 'right';
        }
        // danger qui roule / marche sur notre plateforme : vitesse relative (le tapis emporte aussi le joueur)
        const m = Math.min(1.9, 1 + 0.15 * H.G.loop), pl = H.S.plats[P.plat], drift = pl.belt * 42 * Math.min(1.4, m);
        const t0 = __bot.targets[0], goal = t0 ? (P.plat === t0.plat ? t0.x : (__bot.nextLadder(P.plat, P.x, t0.plat, t0.x) || { x: P.x }).x) : P.x;
        for (const z of [...H.hazards.filter(z => z.state === 'roll'), ...H.critters.filter(c => c.state === 'walk' && c.born <= 0)]) {
          if (z.plat !== P.plat) continue;
          const zv = z.spd ? z.spd * z.dir : z.kind === 'toner' ? 100 * m * z.dir : pl.belt ? drift : 60 * z.dir;
          const d = z.x - P.x, vr = zv - drift;
          if (Math.abs(d) > 75) continue;
          const toward = d > 0 ? 'right' : 'left';
          if (Math.abs(vr) < 5) { // obstacle immobile par rapport à nous : on le saute s'il est sur le chemin
            if (Math.sign(goal - P.x) === Math.sign(d) && Math.abs(goal - P.x) > Math.abs(d) - 10) { if (Math.abs(d) <= 28 && Math.abs(d) > 12) { H.jump(); return toward; } act = act || toward; }
            continue;
          }
          if (Math.sign(d) === Math.sign(vr)) { if (Math.abs(d) < 60 && Math.sign(goal - P.x) === Math.sign(d)) act = 'stop'; continue; } // il s'éloigne
          if (Math.abs(d) <= (z.kind === 'box' ? 28 : 34) && Math.abs(d) > 12) { H.jump(); return toward; }
          act = toward;
        }
        if (act) return act;
        // échelle : ne pas monter si un danger la descend ou roule vers son sommet
        const L = __bot.targets[0] && P.plat !== __bot.targets[0].plat ? __bot.nextLadder(P.plat, P.x, __bot.targets[0].plat, __bot.targets[0].x) : null;
        if (L && Math.abs(L.x - P.x) < 6 && L.lo === P.plat && [...H.hazards, ...H.critters].some(z => (z.state === 'lad' && z.lad === L) || ((z.state === 'roll' || z.state === 'walk') && z.plat === L.up && (Math.abs(z.x - L.x) < 40 || (Math.abs(z.x - L.x) < 170 && Math.sign(L.x - z.x) === (z.dir || 1)))))) return 'stop';
        return null;
      };
      __hdt.P.inv = inv ? 999 : 0; __bot.on = true; __bot.stuck = null;
    }, [route, inv, jumper]);
    const t = await until(`H.G.mode === 'clear' || H.G.mode === 'dying'`, t0, 200);
    const r = await p.evaluate(() => ({ cause: (() => { const P = __hdt.P; const z = [...__hdt.hazards, ...__hdt.critters].sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0]; return P.state + (z ? '/' + z.state + (window.__dbg ? ' dx' + Math.round(z.x - P.x) + ' dy' + Math.round(z.y - P.y) + ' vy' + Math.round(P.vy) + ' vx' + Math.round(P.vx) + ' zd' + z.dir + ' b' + __hdt.S.plats[P.plat].belt : '') : ''); })(), mode: __hdt.G.mode, plat: __hdt.P.plat, x: Math.round(__hdt.P.x), msg: __hdt.G.msg, stuck: __bot.stuck, out: __bot.out, bonus: __hdt.G.bonus, plugs: __hdt.plugs.filter(q => q.got).length }));
    await p.evaluate(() => { __bot.on = false; __bot.dodge = null; for (const k in __hdt.keys) __hdt.keys[k] = false; });
    return { t, ...r };
  }

  // ---- a. chemins (invincible aux dangers) ----
  const bonusTime = loop => p.evaluate(l => { const b = Math.min(8000, 5000 + 1000 * l); return b / 100 * 2.0; }, loop);
  if (want('a')) for (const i of [0, 1, 3]) for (const loop of [0, 2]) {
    const r = await runBot(i, loop, true);
    const bt = await bonusTime(loop);
    check(`étage ${i + 1} semaine ${loop + 1} : le robot atteint l'objectif`, r.mode === 'clear', r);
    if (r.mode === 'clear') {
      note(`étage ${i + 1} semaine ${loop + 1} : robot en ${r.t.toFixed(1)} s de jeu (bonus restant ${r.bonus}, durée du bonus ${bt} s)`);
      // un débutant met ~2,5× plus de temps que le robot (hésitations, attentes) : il doit rester du bonus
      check(`étage ${i + 1} semaine ${loop + 1} : bonus suffisant (robot ${r.t.toFixed(0)} s × 2,5 < ${bt} s)`, r.t * 2.5 < bt, r);
    }
    check(`étage ${i + 1} semaine ${loop + 1} : aucun danger sorti du décor`, r.out === 0, r);
  }

  // ---- toutes les échelles s'attrapent (même en pente / sur tapis, à 10 px de l'axe) ----
  if (want('a')) for (const i of [0, 1, 3]) {
    await start(i, 2);
    const bad = await p.evaluate(async () => {
      const H = __hdt, S = H.S, K = H.keys, bad = [];
      for (const L of S.ladders) for (const dir of ['up', 'down']) {
        if (dir === 'down' && L.up === S.d.goal) continue; // poser le joueur sur l'objectif termine l'étage
        const P = H.P; const pl = dir === 'up' ? L.lo : L.up; const p = S.plats[pl];
        const x = Math.max(p.x1 + 2, Math.min(p.x2 - 2, L.x + 10));
        Object.assign(P, { x, y: p.y1 + (p.y2 - p.y1) * (x - p.x1) / (p.x2 - p.x1), plat: pl, state: 'ground', ladder: null, inv: 999, ext: 0 });
        H.hazards.length = 0; H.critters.length = 0;
        K[dir] = true;
        const t0 = H.G.t; while (H.G.t - t0 < 4 && !(P.state === 'ground' && P.plat === (dir === 'up' ? L.up : L.lo))) await new Promise(r => requestAnimationFrame(r));
        K[dir] = false;
        if (!(P.state === 'ground' && P.plat === (dir === 'up' ? L.up : L.lo))) bad.push(`x=${L.x} ${dir} (${P.state} plat ${P.plat})`);
      }
      return bad;
    });
    check(`étage ${i + 1} : toutes les échelles s'attrapent dans les deux sens`, bad.length === 0, bad);
  }

  // ---- b. pression sans invincibilité ----
  if (want('b')) for (const i of [0, 1, 3]) for (const loop of [0, 1, 2]) { if (process.env.ST && +process.env.ST !== i) continue; await p.evaluate(d => { window.__dbg = d; }, !!process.env.DBG);
    const idle = [], climb = [];
    for (let k = 0; k < 3; k++) {
      const t0 = await start(i, loop);
      const t = await until(`H.G.mode !== 'play'`, t0, 60);
      idle.push(t === null ? 60 : +t.toFixed(1));
    }
    let ok = 0; const N = i === 0 && loop === 0 ? 10 : 6;
    const why = {};
    for (let k = 0; k < N; k++) { const r = await runBot(i, loop, false, true); if (r.mode === 'clear') ok++; else { if (process.env.DBG) console.log((await p.evaluate(() => __bot.ring.filter((_, i) => i % 3 === 0).join(' | ')))); const m = (r.t === null ? 'bloqué' : r.msg.split(' ')[0]) + ' ' + r.cause + ' p' + r.plat; why[m] = (why[m] || 0) + 1; } }
    const p3 = 1 - Math.pow(1 - ok / N, 3);
    note(`étage ${i + 1} semaine ${loop + 1} : robot sauteur finit ${ok}/${N} vies → ~${Math.round(p3 * 100)} % de chances de finir avec 3 vies ${JSON.stringify(why)}`);
    if (i === 0 && loop === 0) check(`étage 1 semaine 1 : un joueur qui saute les dangers finit avec 3 vies (≥ 2 chances sur 3)`, p3 >= 0.65, { ok, N });
    for (let k = 0; k < 3; k++) { const r = await runBot(i, loop, false); climb.push(r.mode === 'clear' ? `fini ${r.t.toFixed(0)}s` : `${r.t === null ? '>200' : r.t.toFixed(0)}s plat ${r.plat}${i === 3 ? ' câbles ' + r.plugs : ''}`); }
    note(`pression étage ${i + 1} semaine ${loop + 1} : immobile survit ${idle.join(' / ')} s (max 60) ; monte sans esquiver : ${climb.join(' / ')}`);
    if (loop === 0) check(`étage ${i + 1} semaine 1 : un joueur immobile survit au moins 3 s`, Math.min(...idle) >= 3, idle);
  }

  // ---- c. pas de danger sur le joueur dans les 2 premières secondes ----
  if (want('c')) for (const i of [0, 1, 3]) for (const loop of [0, 3]) {
    let worst = 1e9, died = 0;
    for (let k = 0; k < 4; k++) {
      const t0 = await start(i, loop);
      await p.evaluate(() => { __bot.minD = 1e9; __bot.t0 = __hdt.G.t; const old = __hdt.hook.tick; __bot.prev = old; __hdt.hook.tick = () => { old(); const H = __hdt, P = H.P; if (H.G.t - __bot.t0 > 2) return; for (const z of [...H.hazards, ...H.critters, ...H.sparks.filter(s => s.warn <= 0)]) __bot.minD = Math.min(__bot.minD, Math.hypot(z.x - P.x, z.y - P.y)); }; });
      const t = await until(`H.G.t - ${t0} > 2.05 || H.G.mode !== 'play'`, t0, 3);
      const r = await p.evaluate(() => { __hdt.hook.tick = __bot.prev; return { d: __bot.minD, mode: __hdt.G.mode }; });
      worst = Math.min(worst, r.d); if (r.mode !== 'play') died++;
    }
    check(`étage ${i + 1} semaine ${loop + 1} : aucun danger à moins de 60 px du départ pendant 2 s`, worst >= 60 && !died, { distance: Math.round(worst), morts: died });
  }

  // ---- c. saut au-dessus d'une cartouche = 100 points (à plusieurs distances de déclenchement) ----
  if (want('c')) {
    let okN = 0, tot = 0, pts = [];
    for (const d of [20, 30, 40, 50, 60, 70]) for (const walk of [0, -1]) {
      await start(0, 0, { speed: 1 });
      const r = await p.evaluate(async ([d, walk]) => {
        const H = __hdt, P = H.P, S = H.S, K = H.keys; const p0 = S.plats[0];
        H.hazards.length = 0; H.critters.length = 0; P.inv = 0; P.shield = 0;
        const y = x => p0.y1 + (p0.y2 - p0.y1) * (x - p0.x1) / (p0.x2 - p0.x1);
        Object.assign(P, { x: 300, y: y(300), plat: 0, state: 'ground', ladder: null });
        H.hazards.push({ x: 420, y: y(420), vx: 0, vy: 0, kind: 'toner', state: 'roll', plat: 0, dir: -1, rot: 0, scored: false, ladDone: new Set() });
        const s0 = H.G.score; if (walk) K.right = true;
        let jumped = false; const t0 = H.G.t;
        while (H.G.t - t0 < 4 && H.G.mode === 'play') {
          const z = H.hazards[0];
          if (!jumped && z && z.x - P.x < d) { H.jump(); jumped = true; }
          if (jumped && P.state === 'ground' && (!z || z.x < P.x - 30)) break;
          await new Promise(r => requestAnimationFrame(r));
        }
        K.right = false;
        return { gain: H.G.score - s0, mode: H.G.mode };
      }, [d, walk]);
      tot++; if (r.mode === 'play' && r.gain === 100) okN++; pts.push(`${d}${walk ? 'm' : ''}:${r.mode === 'play' ? r.gain : 'mort'}`);
    }
    note(`saut au-dessus d'une cartouche (distance de déclenchement en px, m = en marchant) : ${pts.join(' ')}`);
    check(`saut au-dessus d'une cartouche : +100 et survie dans au moins 7 cas sur 12 (fenêtre de saut confortable)`, okN >= 7, { réussis: okN, tot });
  }

  // ---- c. sauter sur une pente / un tapis retombe sur la même plateforme sans mourir ----
  if (want('c')) {
    const bad = [];
    for (const [i, loop] of [[0, 0], [0, 3], [1, 0], [1, 3]]) for (const hid of ['fran', 'stag', 'dev']) {
      await start(i, loop, { hero: hid });
      const r = await p.evaluate(async () => {
        const H = __hdt, S = H.S, K = H.keys, bad = [];
        for (let pi = 0; pi < S.plats.length; pi++) {
          const p = S.plats[pi]; if (p.x2 - p.x1 < 200) continue;
          /* marge > portée d un saut (vitesse + tapis) */ for (const x of [p.x1 + 125, (p.x1 + p.x2) / 2, p.x2 - 125]) for (const dir of [null, 'left', 'right']) {
            H.hazards.length = 0; H.critters.length = 0; H.sparks.length = 0;
            const P = H.P; Object.assign(P, { x, y: p.y1 + (p.y2 - p.y1) * (x - p.x1) / (p.x2 - p.x1), plat: pi, state: 'ground', ladder: null, inv: 999, vx: 0, vy: 0, ext: 0 });
            if (dir) K[dir] = true;
            H.jump(); let t0 = H.G.t;
            await new Promise(r => requestAnimationFrame(r));
            while (H.G.t - t0 < 2 && P.state !== 'ground' && H.G.mode === 'play') await new Promise(r => requestAnimationFrame(r));
            if (dir) K[dir] = false;
            if (H.G.mode !== 'play') { bad.push(`plat ${pi} x=${Math.round(x)} ${dir || 'sur place'} : ${H.G.msg}`); return bad; }
            if (P.plat !== pi) bad.push(`plat ${pi} x=${Math.round(x)} ${dir || 'sur place'} : retombé sur ${P.plat}`);
          }
        }
        return bad;
      });
      bad.push(...r.map(s => `étage ${i + 1} s${loop + 1} ${hid} ${s}`));
    }
    check(`sauts sur pente / tapis (3 personnages, semaines 1 et 4) : jamais de mort`, !bad.some(s => s.includes(':') && !s.includes('retombé')), bad.slice(0, 6));
  }

  // ---- c. tapis roulant : un joueur immobile n'est pas poussé dans le vide ----
  if (want('c')) {
    await start(1, 3);
    const r = await p.evaluate(async () => {
      const H = __hdt, S = H.S, res = [];
      for (let pi = 1; pi <= 4; pi++) {
        const p = S.plats[pi]; p.beltT = 99; // sens figé
        const x = p.belt > 0 ? p.x2 - 30 : p.x1 + 30; H.hazards.length = 0;
        const P = H.P; Object.assign(P, { x, y: p.y1, plat: pi, state: 'ground', ladder: null, inv: 999 });
        const t0 = H.G.t; while (H.G.t - t0 < 3 && H.G.mode === 'play') await new Promise(r => requestAnimationFrame(r));
        res.push({ pi, ok: H.G.mode === 'play' && P.plat === pi && P.state === 'ground' });
        if (H.G.mode !== 'play') break;
      }
      return res;
    });
    check(`tapis roulants (semaine 4) : immobile au bout du tapis, on ne tombe pas`, r.length === 4 && r.every(x => x.ok), r);
  }

  // ---- c. chute d'un étage toujours mortelle (règle du jeu conservée) ----
  if (want('c')) {
    await start(0, 0);
    await p.evaluate(() => { const H = __hdt, P = H.P, p = H.S.plats[1]; H.hazards.length = 0; Object.assign(P, { x: 425, y: p.y1 + (p.y2 - p.y1) * 425 / 440, plat: 1, state: 'ground', inv: 0 }); H.keys.right = true; });
    const t0 = await gameT(); await until(`H.G.mode !== 'play'`, t0, 3);
    await p.evaluate(() => { __hdt.keys.right = false; });
    check(`chute d'un étage = vie perdue`, await p.evaluate(() => __hdt.G.mode) === 'dying');
  }
  await c.close();

  // ================= d. mise en page iPhone =================
  if (want('d')) for (const dev of ['iPhone SE', 'iPhone 13']) {
    const tag = dev.replace(/\W+/g, '');
    const c2 = await b.newContext({ ...devices[dev] }); const q = await c2.newPage();
    q.on('pageerror', e => errors.push(tag + ' ' + e.message));
    await q.goto(url); await q.waitForTimeout(400);
    const noScroll = () => q.evaluate(() => { const o = document.querySelector('.ov.show'); return o ? o.scrollHeight <= o.clientHeight + 1 : true; });
    check(`${tag} accueil sans défilement`, await noScroll());
    await q.screenshot({ path: `${out}/bot-${tag}-1-titre.png` });
    await q.click('#bPlay'); await q.waitForTimeout(200);
    check(`${tag} écran de choix sans défilement`, await noScroll(), await q.evaluate(() => { const o = document.querySelector('.ov.show'); return [o.scrollHeight, o.clientHeight]; }));
    check(`${tag} bouton « C'est parti » visible`, await q.evaluate(() => { const r = document.getElementById('bGo').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; }));
    check(`${tag} textes des cartes lisibles (≥ 10 px)`, await q.evaluate(() => [...document.querySelectorAll('.card .t, .card .p')].every(e => parseFloat(getComputedStyle(e).fontSize) >= 10)));
    await q.screenshot({ path: `${out}/bot-${tag}-2-choix.png` });
    await q.tap('#bGo'); await q.waitForTimeout(300); await q.evaluate(() => __hdt.skip && __hdt.skip()); await q.waitForTimeout(3000);
    const lay = await q.evaluate(() => {
      const r = e => document.querySelector(e).getBoundingClientRect(), cvr = r('#cv'), pad = r('#pad'), j = r('#jump'), tb = r('#topbtns');
      const inV = x => x.left >= 0 && x.top >= 0 && x.right <= innerWidth + 0.5 && x.bottom <= innerHeight + 0.5;
      return { canvas: inV(cvr), cw: Math.round(cvr.width), ch: Math.round(cvr.height), pad: inV(pad) && pad.width >= 120, jump: inV(j) && j.width >= 90, top: inV(tb), sep: cvr.bottom <= Math.min(pad.top, j.top) + 0.5, vw: innerWidth, vh: innerHeight };
    });
    check(`${tag} canvas entier visible`, lay.canvas, lay);
    check(`${tag} joystick et bouton SAUT visibles, assez grands, sous le canvas`, lay.pad && lay.jump && lay.top && lay.sep, lay);
    note(`${tag} : canvas ${lay.cw}×${lay.ch} dans ${lay.vw}×${lay.vh}`);
    // joystick : diagonale haut-gauche = gauche + haut (pour attraper une échelle en marchant)
    const pad = await q.evaluate(() => { const r = document.getElementById('pad').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await q.evaluate(({ x, y }) => { const pd = document.getElementById('pad'); const ev = (t, X, Y) => pd.dispatchEvent(new PointerEvent(t, { pointerId: 7, clientX: X, clientY: Y, bubbles: true })); ev('pointerdown', x - 40, y - 40); }, pad);
    const k = await q.evaluate(() => ({ ...__hdt.keys }));
    await q.evaluate(({ x, y }) => { const pd = document.getElementById('pad'); pd.dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, clientX: x, clientY: y, bubbles: true })); }, pad);
    check(`${tag} joystick en diagonale = marcher + monter`, k.up && k.left, k);
    await q.screenshot({ path: `${out}/bot-${tag}-3-jeu.png` });
    await c2.close();
  }
  await b.close();
  info.forEach(s => console.log('INFO ' + s));
  res.forEach(r => console.log((r.ok ? 'OK   ' : 'ÉCHEC ') + r.n + (r.d ? ' ' + JSON.stringify(r.d) : '')));
  console.log(errors.length ? 'ERREURS :\n' + errors.join('\n') : 'Aucune erreur JavaScript');
  process.exit(res.every(r => r.ok) && !errors.length ? 0 : 1);
})();
