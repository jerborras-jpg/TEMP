// Plane choice test (hangar): node tools/test_planes.js <file.html> <captures folder>
// For each device (iPhone 13, iPhone SE) and each of the 8 planes: browse with the hangar arrows, take off,
// check the specs applied in game (speed measured over 0.5 s, hitbox, size, hearts, touch follow),
// screenshot the hangar and the game. Also: default plane, memory (localStorage hds_plane), "Retour", keyboard,
// swipe, "Continuer", plane in the score email and in the level data sent to the server.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, outDir = '.'] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const res = [], errors = [], measures = [];
  const check = (name, cond, info) => res.push({ ok: !!cond, name, info: cond ? undefined : info });
  const API = 'https://script.test/macros/s/X/exec';

  for (const [dev, devName, unlocked] of [['iphone13', 'iPhone 13', 1], ['iphoneSE', 'iPhone SE (3rd gen)', 3]]) {
    const c = await b.newContext({ ...devices[devName] });
    const posted = [];
    await c.route('https://script.test/**', route => {
      const req = route.request();
      let body = {};
      try { body = JSON.parse(req.postData() || '{}'); } catch (_) {}
      if (req.method() === 'POST') posted.push(body);
      const out = body.action === 'start' ? { ok: true, run: 'r1', key: 'k-123456789012345678901234', top: [] }
        : body.action === 'level' ? { ok: true, official: body.levelScore, rank: 1, best: body.levelScore, top: [] } : { ok: true, top: [] };
      route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(out) });
    });
    const p = await c.newPage();
    p.on('pageerror', e => errors.push(dev + ' pageerror: ' + e.message));
    p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/Failed to load resource|ERR_/.test(m.text())) errors.push(dev + ' ' + m.type() + ': ' + m.text()); });
    await p.addInitScript(([api, un]) => {
      window.__hdsTest = true; window.__hdsFakeNow = '2026-12-05T10:00:00'; window.__hdsScoreApi = api;
      if (!sessionStorage.getItem('init')) { localStorage.clear(); localStorage.setItem('hds_unlocked', String(un)); sessionStorage.setItem('init', '1'); }
    }, [API, unlocked]);
    await p.goto('file://' + path.resolve(file));
    await p.waitForTimeout(1000);
    const st = () => p.evaluate(() => window.__hds.state);
    const planes = await p.evaluate(() => window.__hds.planes);
    check(`${dev} : 8 avions`, planes.length === 8, planes.map(x => x.id));
    const btn = label => p.evaluate(l => { const all = [...document.querySelectorAll('#menuButtons button')]; const b = all.find(x => x.textContent.trim() === l) || all.find(x => x.textContent.includes(l)); if (b) b.click(); return !!b; }, label);

    // title -> hangar (default Martino for a first game)
    await p.fill('#nameInput', 'Testeur');
    await p.click('#menuButtons button'); await p.waitForTimeout(500);
    check(`${dev} : écran hangar`, (await st()) === 'hangar', await st());
    check(`${dev} : Martino par défaut`, (await p.evaluate(() => window.__hds.plane)) === 'martino');
    const first = await p.evaluate(() => document.querySelector('#menuButtons button').textContent);
    check(`${dev} : 1er bouton = décoller`, /Décoller avec Martino/.test(first), first);
    // "Retour" -> title, then back to the hangar
    await btn('Retour'); await p.waitForTimeout(300);
    check(`${dev} : Retour au titre`, (await st()) === 'title');
    await p.click('#menuButtons button'); await p.waitForTimeout(400);
    // keyboard + swipe
    await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250);
    const kb = await p.evaluate(() => window.__hds.plane);
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250);
    check(`${dev} : flèches clavier`, kb === 'francisco' && (await p.evaluate(() => window.__hds.plane)) === 'martino', kb);
    const box = await p.locator('#game').boundingBox();
    const sy = box.y + box.height * 0.25;
    await p.mouse.move(box.x + box.width * 0.7, sy); await p.mouse.down();
    await p.mouse.move(box.x + box.width * 0.45, sy, { steps: 4 }); await p.mouse.move(box.x + box.width * 0.3, sy, { steps: 4 }); await p.mouse.up();
    await p.waitForTimeout(300);
    const sw = await p.evaluate(() => window.__hds.plane);
    check(`${dev} : glisser vers la gauche = avion suivant`, sw === 'rogerkool', sw);

    for (let i = 0; i < planes.length; i++) {
      const pl = planes[i];
      // browse with the HTML arrow buttons
      for (let k = 0; k < 8 && (await p.evaluate(() => window.__hds.plane)) !== pl.id; k++) { await btn('▶'); await p.waitForTimeout(120); }
      await p.waitForTimeout(500);
      const fit = await p.evaluate(() => window.__hds.hangarFit);
      check(`${dev} : ${pl.name} sélectionné`, (await p.evaluate(() => window.__hds.plane)) === pl.id);
      check(`${dev} : ${pl.name} hangar sans chevauchement du menu`, fit && fit.contentBottom <= fit.menuTop - 4, fit);
      const lbl = await p.evaluate(() => document.querySelector('#menuButtons button').textContent);
      check(`${dev} : bouton « Décoller avec ${pl.name} »`, lbl.includes('Décoller avec ' + pl.name), lbl);
      await p.screenshot({ path: `${outDir}/${dev}-hangar-${i + 1}-${pl.id}.png` });
      // take off
      await p.click('#menuButtons button'); await p.waitForTimeout(400);
      const g = await p.evaluate(() => { const q = window.__hds.player; return { s: window.__hds.state, plane: q.plane, r: q.r, scale: q.scale, lives: q.lives }; });
      check(`${dev} : ${pl.name} en jeu`, g.s === 'play' && g.plane === pl.id, g);
      check(`${dev} : ${pl.name} hitbox/taille/patience`, g.r === pl.specs.r && g.scale === pl.specs.scale && g.lives === pl.specs.lives, { g, specs: pl.specs });
      await p.evaluate(() => { window.__hds.god(true); });
      // speed: fly right (keyboard), 0.4 s to reach full speed, then measure 0.5 s
      await p.evaluate(() => { const q = window.__hds.player; q.x = 40; q.y = 560; q.vx = 0; q.vy = 0; });
      await p.keyboard.down('ArrowRight');
      await p.waitForTimeout(150);
      const r0 = await p.evaluate(() => ({ x: window.__hds.player.x, t: window.__hds.time }));
      await p.waitForTimeout(250);
      const a = await p.evaluate(() => ({ x: window.__hds.player.x, t: window.__hds.time }));
      await p.waitForTimeout(500);
      const z = await p.evaluate(() => ({ x: window.__hds.player.x, t: window.__hds.time }));
      await p.keyboard.up('ArrowRight');
      const speed = (z.x - a.x) / (z.t - a.t), early = (a.x - r0.x) / (a.t - r0.t);
      check(`${dev} : ${pl.name} vitesse ≈ ${pl.specs.speed} px/s`, Math.abs(speed - pl.specs.speed) / pl.specs.speed < 0.1, { speed, specs: pl.specs.speed });
      // touch: drag the finger far to the left, the plane follows (capped speed, then reaches the target)
      await p.waitForTimeout(300);
      await p.evaluate(() => { const q = window.__hds.player; q.x = 360; q.y = 560; });
      const pos = await p.evaluate(() => ({ x: window.__hds.player.x, y: window.__hds.player.y }));
      const k2 = box.width / 480;
      await p.mouse.move(box.x + pos.x * k2, box.y + pos.y * k2); await p.mouse.down();
      await p.mouse.move(box.x + (pos.x - 200) * k2, box.y + pos.y * k2, { steps: 2 });
      const t0 = await p.evaluate(() => window.__hds.time);
      await p.waitForTimeout(150);
      const mid = await p.evaluate(() => ({ x: window.__hds.player.x, t: window.__hds.time }));
      await p.waitForTimeout(700);
      const end = await p.evaluate(() => window.__hds.player.x);
      await p.mouse.up();
      const tgt = Math.max(24, pos.x - 200 * 1.35);
      check(`${dev} : ${pl.name} suit le doigt`, Math.abs(end - tgt) < 4, { end, tgt });
      measures.push({ dev, plane: pl.id, speed: Math.round(speed), accelEarly: Math.round(early), touchFollow150ms: Math.round(pos.x - mid.x), touchDt: Math.round((mid.t - t0) * 1000) });
      // in-game screenshot with weapon level 4 (fire spread visible)
      await p.evaluate(() => { const q = window.__hds.player; q.weapon = 4; q.x = 240; q.y = 600; });
      await p.waitForTimeout(1300);
      await p.evaluate(() => { window.__hds.player.inv = 0; });   // no blinking on the capture
      await p.waitForTimeout(60);
      await p.screenshot({ path: `${outDir}/${dev}-jeu-${i + 1}-${pl.id}.png` });
      await p.evaluate(() => { window.__hds.god(true); });
      // back to the title (pause > Abandonner), then hangar again: the plane is remembered
      await p.keyboard.press('p'); await p.waitForTimeout(300);
      await btn('Abandonner'); await p.waitForTimeout(300);
      await p.click('#menuButtons button'); await p.waitForTimeout(300);
      check(`${dev} : ${pl.name} mémorisé`, (await p.evaluate(() => [window.__hds.plane, localStorage.getItem('hds_plane'), window.__hds.state])).join() === `${pl.id},"${pl.id}",hangar`);
    }
    if (unlocked > 1) {
      // "Continuer : niveau N" also goes through the hangar
      await btn('Retour'); await p.waitForTimeout(300);
      const ok = await btn('Continuer'); await p.waitForTimeout(400);
      check(`${dev} : Continuer -> hangar`, ok && (await st()) === 'hangar');
      await p.screenshot({ path: `${outDir}/${dev}-hangar-continuer.png` });
      await p.keyboard.press('Enter'); await p.waitForTimeout(400);
      const g = await p.evaluate(() => ({ s: window.__hds.state, i: window.__hds.levelIndex, plane: window.__hds.player.plane }));
      check(`${dev} : Entrée = décoller (niveau ${unlocked})`, g.s === 'play' && g.i === unlocked - 1 && g.plane === 'director', g);
    } else {
      // the current plane goes in the level data sent to the server and in the score email
      await p.keyboard.press('Enter'); await p.waitForTimeout(400);
      await p.evaluate(() => { window.__hds.god(true); });
      await p.waitForTimeout(800);
      await p.evaluate(() => window.__hds.clear()); await p.waitForTimeout(1600);
      const lv = posted.find(x => x.action === 'level');
      check(`${dev} : avion envoyé au serveur (srvLevel)`, lv && lv.plane === 'director', posted);
      await p.screenshot({ path: `${outDir}/${dev}-fin-niveau.png` });
      await p.evaluate(() => window.__hds.send()); await p.waitForTimeout(200);
      const body = decodeURIComponent((await p.evaluate(() => window.__hds.lastMail)).split('&body=')[1] || '');
      check(`${dev} : avion dans l'e-mail de score`, /Avion : El Director/.test(body), body.split('\n').slice(0, 4));
      // test hook: startLevel uses the chosen plane
      await p.evaluate(() => { window.__hds.choosePlane('rooky'); window.__hds.startLevel(0); });
      check(`${dev} : startLevel avec l'avion choisi`, (await p.evaluate(() => window.__hds.player.plane)) === 'rooky');
    }
    await c.close();
  }
  check('aucune erreur JavaScript', errors.length === 0, errors);
  const ok = res.every(x => x.ok);
  console.log(JSON.stringify({ ok, passed: res.filter(x => x.ok).length, total: res.length, failed: res.filter(x => !x.ok), measures, errors: errors.slice(0, 20) }, null, 1));
  await b.close();
  process.exit(ok ? 0 : 1);
})();
