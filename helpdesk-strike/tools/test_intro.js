// Intro cinematic test (title -> intro -> hangar): node tools/test_intro.js <file.html> <captures folder>
// On iPhone 13 and iPhone SE: the intro plays (window.__hdsIntro = true), voices are spoken (speechSynthesis spy),
// phones ring, time-lapse to 9h, Martin and Francisco arrive, El Director walks in; screenshots from 7h43 to the hangar and at the hangar, the hangar opens on its own.
// Then: « Passer l'intro » button, tap on the canvas (jump to the transition), Enter key, "Continuer" (start level kept),
// muted sound (no voice), and without __hdsIntro the tests go straight to the hangar.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, outDir = '.'] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const res = [], errors = [], info = {};
  const check = (name, cond, data) => res.push({ ok: !!cond, name, data: cond ? undefined : data });
  const url = 'file://' + path.resolve(file);

  async function open(devName, o = {}) {
    const c = await b.newContext({ ...devices[devName] });
    const p = await c.newPage();
    const tag = devName.replace(/\W+/g, '');
    p.on('pageerror', e => errors.push(tag + ' pageerror: ' + e.message));
    p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/Failed to load resource|ERR_/.test(m.text())) errors.push(tag + ' ' + m.type() + ': ' + m.text()); });
    await p.addInitScript(([intro, snd, unlocked]) => {
      window.__hdsTest = true; window.__hdsScoreApi = '';  /* offline mode: no real server during tests */ window.__hdsFakeNow = '2026-12-05T10:00:00'; window.__said = []; window.__cancel = 0;
      if (intro) window.__hdsIntro = true;
      if (!sessionStorage.getItem('init')) {
        localStorage.clear(); sessionStorage.setItem('init', '1');
        if (snd != null) localStorage.setItem('helpdesk_strike_snd', String(snd));
        if (unlocked) localStorage.setItem('hds_unlocked', String(unlocked));
      }
      if (window.speechSynthesis) {
        const orig = speechSynthesis.speak.bind(speechSynthesis), cancel = speechSynthesis.cancel.bind(speechSynthesis);
        speechSynthesis.speak = u => { if (u.text.trim()) window.__said.push({ t: u.text, pitch: u.pitch, rate: u.rate, lang: u.lang, at: window.__hds ? window.__hds.introT : -1 }); try { orig(u); } catch (_) {} };
        speechSynthesis.cancel = () => { window.__cancel++; try { cancel(); } catch (_) {} };
      }
    }, [o.intro !== false, o.snd, o.unlocked]);
    await p.goto(url);
    await p.waitForTimeout(900);
    await p.fill('#nameInput', 'Testeur');
    return { c, p };
  }
  const st = p => p.evaluate(() => window.__hds.state);
  const firstBtn = p => p.evaluate(() => { const x = document.querySelector('#menuButtons button'); return x ? x.textContent : ''; });
  const btn = (p, label) => p.evaluate(l => { const x = [...document.querySelectorAll('#menuButtons button')].find(y => y.textContent.includes(l)); if (x) x.click(); return !!x; }, label);
  const waitT = (p, t, ms = 30000) => p.waitForFunction(tt => window.__hds.introT >= tt || window.__hds.state !== 'intro', t, { timeout: ms, polling: 30 });
  const waitState = (p, s, ms = 30000) => p.waitForFunction(ss => window.__hds.state === ss, s, { timeout: ms, polling: 50 }).then(() => true, () => false);

  for (const [dev, devName] of [['iphone13', 'iPhone 13'], ['iphoneSE', 'iPhone SE (3rd gen)']]) {
    // --- 1) full intro, played to the end
    const { c, p } = await open(devName);
    await p.click('#menuButtons button');   // « Nouvelle partie » (the tap unlocks audio + voices)
    await p.waitForTimeout(150);
    check(`${dev} : intro lancée`, (await st(p)) === 'intro', await st(p));
    const fb = await firstBtn(p);
    check(`${dev} : 1er bouton = Passer l'intro`, /Passer l.intro/.test(fb), fb);
    const shots = [];
    let rings = 0;
    for (const t of [-3, -1.6, -0.8, 0.5, 1, 2.2, 5, 10, 14.5, 15.4, 17.2, 19, 20.2, 21.6, 24.2, 26, 29.5, 32.5, 33.8]) {
      await waitT(p, t);
      const i = await p.evaluate(() => window.__hds.intro);
      if (i) rings = Math.max(rings, i.rings);
      const f = `${outDir}/${dev}-intro-${String(t).replace('.', '_')}s.png`;
      await p.screenshot({ path: f }); shots.push(f);
    }
    const t0 = Date.now();
    const reached = await waitState(p, 'hangar', 15000);
    check(`${dev} : arrive au hangar tout seul`, reached, await st(p));
    await p.waitForTimeout(250);
    await p.screenshot({ path: `${outDir}/${dev}-intro-hangar-portes.png` });
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${outDir}/${dev}-intro-hangar.png` });
    const fb2 = await firstBtn(p);
    check(`${dev} : hangar prêt (Décoller)`, /Décoller avec/.test(fb2), fb2);
    const said = await p.evaluate(() => window.__said);
    const lines = said.map(x => x.t);
    check(`${dev} : voix (>= 7 répliques)`, said.length >= 7, lines);
    check(`${dev} : voix différentes (hauteurs)`, new Set(said.map(x => x.pitch)).size >= 4, said.map(x => x.pitch));
    check(`${dev} : répliques attendues`, ['Doudou est déjà au poste', 'Salut Doudou', 'Pas en retard', 'Support, bonjour', "éteindre et de le rallumer", "Internet n'est pas rangé", "message d'erreur", 'ouvre un ticket', 'Windows 95', 'El Director', 'que la Fibre soit avec vous', 'Tous au hangar']
      .every(k => lines.some(l => l.includes(k))), lines);
    check(`${dev} : téléphones (>= 10 sonneries)`, rings >= 10, rings);
    const fit = await p.evaluate(() => window.__hds.hangarFit);
    check(`${dev} : hangar sans chevauchement`, fit && fit.contentBottom <= fit.menuTop - 4, fit);
    info[dev] = { rings, spoken: said.length, lines, pitches: said.map(x => x.pitch), shots: shots.length };

    // --- 2) « Passer l'intro » (button)
    await btn(p, 'Retour'); await p.waitForTimeout(200);
    await p.click('#menuButtons button'); await p.waitForTimeout(1500);
    check(`${dev} : 2e intro`, (await st(p)) === 'intro');
    const c0 = await p.evaluate(() => window.__cancel);
    await btn(p, "Passer l'intro");
    await p.waitForTimeout(120);
    check(`${dev} : bouton Passer -> hangar`, (await st(p)) === 'hangar', await st(p));
    check(`${dev} : voix coupées en sortant`, (await p.evaluate(() => window.__cancel)) > c0);
    await p.waitForTimeout(60);
    await p.screenshot({ path: `${outDir}/${dev}-skip-portes.png` });
    await p.waitForTimeout(900);
    check(`${dev} : hangar après Passer`, /Décoller avec/.test(await firstBtn(p)));

    // --- 3) tap on the canvas: jump to the transition, then the hangar
    await btn(p, 'Retour'); await p.waitForTimeout(200);
    await p.click('#menuButtons button'); await p.waitForTimeout(2500);
    const box = await p.locator('#game').boundingBox();
    await p.mouse.click(box.x + box.width / 2, box.y + box.height * 0.4);
    await p.waitForTimeout(150);
    const tj = await p.evaluate(() => window.__hds.introT);
    check(`${dev} : toucher l'écran -> transition`, tj >= 32.9, tj);
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${outDir}/${dev}-tap-carton.png` });
    check(`${dev} : puis le hangar`, await waitState(p, 'hangar', 6000), await st(p));

    // --- 4) Enter key skips
    await btn(p, 'Retour'); await p.waitForTimeout(200);
    await p.click('#menuButtons button'); await p.waitForTimeout(800);
    await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    check(`${dev} : Entrée -> hangar`, (await st(p)) === 'hangar', await st(p));
    await c.close();
  }

  // --- 5) "Continuer": the intro keeps the start level
  {
    const { c, p } = await open('iPhone 13', { unlocked: 3 });
    const ok = await btn(p, 'Continuer');
    await p.waitForTimeout(400);
    check('continuer : intro', ok && (await st(p)) === 'intro', await st(p));
    await btn(p, "Passer l'intro"); await p.waitForTimeout(200);
    await p.click('#menuButtons button'); await p.waitForTimeout(400);   // take off
    const lv = await p.evaluate(() => ({ s: window.__hds.state, i: window.__hds.levelIndex }));
    check('continuer : départ au niveau 3', lv.s === 'play' && lv.i === 2, lv);
    await c.close();
  }
  // --- 6) muted: no voice (but the intro still plays, with subtitles)
  {
    const { c, p } = await open('iPhone SE (3rd gen)', { snd: 2 });
    await p.click('#menuButtons button');
    await waitT(p, 12.5);
    const i = await p.evaluate(() => window.__hds.intro);
    const said = await p.evaluate(() => window.__said.length);
    check('muet : aucune voix', said === 0, said);
    check('muet : sous-titres affichés', i && (i.bubbles.length > 0 || i.caller), i);
    await p.screenshot({ path: `${outDir}/muet-intro-12s.png` });
    await c.close();
  }
  // --- 7) test mode without __hdsIntro: straight to the hangar (existing tests unchanged)
  {
    const { c, p } = await open('iPhone 13', { intro: false });
    await p.click('#menuButtons button'); await p.waitForTimeout(200);
    check('sans __hdsIntro : hangar direct', (await st(p)) === 'hangar', await st(p));
    await c.close();
  }
  check('aucune erreur JS', errors.length === 0, errors);
  const ok = res.every(r => r.ok);
  console.log(JSON.stringify({ ok, failed: res.filter(r => !r.ok), checks: res.length, info, errors }, null, 1));
  await b.close();
  process.exit(ok ? 0 : 1);
})();
