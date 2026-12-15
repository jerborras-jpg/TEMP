/* game.js — « Fabrice — Le commercial augmenté », version 0.1 Arcade Edition
   Course à trottinette : 3 missions, 4 contrats par mission, obstacles, vies, XP, générique bionique, cinématique finale.
   Réutilise G (base), G.Sprites / G.Font (planche de Fabrice) et G.Audio de FABRICE, LA VENTE. */
(function () {
  'use strict';
  var G = window.G, W = 416, H = 224, GROUND = 196;
  var I = function () { return G.Input; };
  var A = {
    sfx: function (n, o) { try { G.Audio && G.Audio.sfx(n, o); } catch (e) {} },
    music: function (n) { try { G.Audio && G.Audio.playMusic(n); } catch (e) {} },
    stop: function () { try { G.Audio && G.Audio.stopMusic(); } catch (e) {} },
    speak: function (t, o) { try { if (G.Audio && G.Audio.speak) return G.Audio.speak(t, o); } catch (e) {} if (o && o.onend) setTimeout(o.onend, 60 * t.length); },
    hush: function () { try { G.Audio && G.Audio.stopSpeak && G.Audio.stopSpeak(); } catch (e) {} },
    phrase: function () { try { if (G.Audio && G.Audio.catchphrase) return G.Audio.catchphrase(); } catch (e) {} return 'Ça, c\'est bien.'; }
  };
  function txt(ctx, s, x, y, o) {
    o = o || {}; if (o.shadow === undefined) o.shadow = '#000';
    if (G.Font) return G.Font.draw(ctx, s, x, y, o);
    ctx.fillStyle = o.color || '#fff'; ctx.font = (7 * (o.scale || 1)) + 'px monospace'; ctx.textAlign = o.align || 'left'; ctx.fillText(s, x, y + 7 * (o.scale || 1));
  }
  function wrap(s, w, sc) { return G.Font ? G.Font.wrap(s, w, sc || 1) : [s]; }
  function box(ctx, x, y, w, h, c1, c2) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x + 3, y + 3, w, h);
    ctx.fillStyle = c1 || '#0c1a3a'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = c2 || '#3ff'; ctx.lineWidth = 1; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  }
  function fx(ctx, k, x, y, t) { try { G.Sprites.drawFX(ctx, k, x, y, { t: t, frame: Math.floor(t * 8) }); } catch (e) {} }

  /* ------------------------------------------------------------------ données */
  var MISSIONS = [
    { name: 'Mission 1 — Le Quartier d\'affaires', short: 'Quartier d\'affaires', client: 'M. Bertrand Ledoux, Assurances Ledoux',
      product: 'Messagerie bionique', brief: 'Signer la messagerie de M. Ledoux avant sa pause déjeuner.', portrait: 'client1',
      sky: ['#5aa0e8', '#bfe3ff'], far: '#8fb3d6', mid: '#5b6f8c', win: '#e8f4ff', winOff: '#3d4d66', road: '#3a3d45', side: '#9a9a9a', line: '#f0e6a0',
      speed: 120, spawn: [1.15, 1.8], flyers: 0.15, kinds: ['cone', 'bin', 'pothole', 'barrier'], length: 6200, music: 'level1', night: false },
    { name: 'Mission 2 — La Zone industrielle', short: 'Zone industrielle', client: 'Mme Josiane Ferrand, Ferrand Logistique',
      product: 'Hébergement en béton armé', brief: 'Héberger les serveurs de Ferrand Logistique. Attention aux camions.', portrait: 'client3',
      sky: ['#e8774a', '#ffd38a'], far: '#b97a6a', mid: '#6d4a52', win: '#ffd98a', winOff: '#4a3238', road: '#35322f', side: '#8a7f70', line: '#ffffff',
      speed: 140, spawn: [0.95, 1.55], flyers: 0.3, kinds: ['cone', 'bin', 'pothole', 'barrier', 'door', 'pallet'], length: 7200, music: 'level3', night: false },
    { name: 'Mission 3 — Le Centre-ville de nuit', short: 'Centre-ville de nuit', client: 'Sir Edmond Pognon, Pognon Holding',
      product: 'Le SaaS à trois milliards', brief: 'Le contrat à trois milliards. Rendez-vous au dernier étage de la tour Pognon.', portrait: 'client5',
      sky: ['#0a0b2a', '#352a6a'], far: '#2a2656', mid: '#181838', win: '#ffe66a', winOff: '#24244a', road: '#24242c', side: '#4a4a5a', line: '#ff4fd8',
      speed: 160, spawn: [0.8, 1.35], flyers: 0.45, kinds: ['cone', 'bin', 'pothole', 'barrier', 'door', 'pallet'], length: 8200, music: 'level2', night: true }
  ];
  var OB = { // obstacles : largeur, hauteur, volant ?
    cone: { w: 10, h: 14 }, bin: { w: 14, h: 20 }, pothole: { w: 26, h: 4 }, barrier: { w: 26, h: 18 },
    door: { w: 10, h: 26 }, pallet: { w: 22, h: 12 }, bug: { w: 14, h: 12, fly: 1 }, popup: { w: 16, h: 14, fly: 1 }
  };
  var BEST_KEY = 'fabrice_augmente_best';

  /* ------------------------------------------------------------------ décor urbain (parallaxe) */
  var bgCache = {};
  function buildLayer(m, idx, which) {
    var key = idx + which; if (bgCache[key]) return bgCache[key];
    var c = document.createElement('canvas'); c.width = 640; c.height = H; var x = c.getContext('2d');
    var r = G.rng(1000 + idx * 17 + (which === 'far' ? 1 : 2));
    var px = 0;
    while (px < 640) {
      var bw = which === 'far' ? 24 + Math.floor(r() * 40) : 30 + Math.floor(r() * 46);
      var bh = which === 'far' ? 50 + Math.floor(r() * 90) : 40 + Math.floor(r() * 70);
      if (px + bw > 640) bw = 640 - px;
      var top = (which === 'far' ? GROUND - 30 : GROUND - 14) - bh;
      x.fillStyle = which === 'far' ? m.far : m.mid; x.fillRect(px, top, bw, H - top);
      if (which === 'far' && r() < 0.3) { x.fillRect(px + (bw >> 1) - 1, top - 14, 2, 14); } // antenne
      if (which === 'mid') { // fenêtres
        for (var wy = top + 5; wy < GROUND - 18; wy += 8) for (var wx = px + 4; wx < px + bw - 4; wx += 7) {
          x.fillStyle = r() < (m.night ? 0.45 : 0.25) ? m.win : m.winOff; x.fillRect(wx, wy, 3, 4);
        }
        x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(px + bw - 2, top, 2, H - top);
        if (r() < 0.25) { x.fillStyle = m.night ? '#ff4fd8' : '#d33'; x.fillRect(px + 4, top + 6, Math.min(bw - 8, 22), 5); } // enseigne
      } else {
        for (var fy = top + 6; fy < GROUND - 34; fy += 10) for (var fx2 = px + 3; fx2 < px + bw - 3; fx2 += 6)
          if (r() < (m.night ? 0.3 : 0.12)) { x.fillStyle = m.night ? 'rgba(255,230,120,.5)' : 'rgba(255,255,255,.35)'; x.fillRect(fx2, fy, 2, 3); }
      }
      px += bw + (which === 'far' ? 0 : Math.floor(r() * 6));
    }
    bgCache[key] = c; return c;
  }
  function drawCity(ctx, m, idx, camX, t) {
    var g = ctx.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, m.sky[0]); g.addColorStop(1, m.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (m.night) { // étoiles + lune
      var rr = G.rng(9); ctx.fillStyle = '#fff';
      for (var i = 0; i < 40; i++) { var sx = Math.floor(rr() * W), sy = Math.floor(rr() * 110); if ((i + Math.floor(t * 2)) % 7) ctx.fillRect(sx, sy, 1, 1); }
      ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(340, 40, 12, 0, 7); ctx.fill(); ctx.fillStyle = m.sky[0]; ctx.beginPath(); ctx.arc(346, 36, 11, 0, 7); ctx.fill();
    } else { // soleil + nuages
      ctx.fillStyle = idx === 1 ? '#fff0a0' : '#fffbe0'; ctx.beginPath(); ctx.arc(idx === 1 ? 300 : 360, idx === 1 ? 70 : 34, 14, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      for (var k = 0; k < 4; k++) { var cx = ((k * 150 - camX * 0.05) % 600 + 600) % 600 - 60; ctx.fillRect(cx, 20 + k * 13, 44, 6); ctx.fillRect(cx + 8, 15 + k * 13, 24, 6); }
    }
    var far = buildLayer(m, idx, 'far'), mid = buildLayer(m, idx, 'mid');
    var o1 = -Math.floor(camX * 0.2) % 640, o2 = -Math.floor(camX * 0.5) % 640;
    ctx.drawImage(far, o1, 0); ctx.drawImage(far, o1 + 640, 0);
    ctx.drawImage(mid, o2, 0); ctx.drawImage(mid, o2 + 640, 0);
    // trottoir + route
    ctx.fillStyle = m.side; ctx.fillRect(0, GROUND - 14, W, 14);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; for (var sxx = -(Math.floor(camX) % 24); sxx < W; sxx += 24) ctx.fillRect(sxx, GROUND - 14, 1, 14);
    // lampadaires (plan 1)
    for (var lx = -(Math.floor(camX) % 180) + 40; lx < W + 20; lx += 180) {
      ctx.fillStyle = '#2a2a33'; ctx.fillRect(lx, GROUND - 74, 3, 62); ctx.fillRect(lx, GROUND - 74, 14, 3);
      ctx.fillStyle = m.night ? '#ffeaa0' : '#ddd'; ctx.fillRect(lx + 10, GROUND - 71, 5, 2);
      if (m.night) { ctx.fillStyle = 'rgba(255,230,140,.12)'; ctx.beginPath(); ctx.moveTo(lx + 12, GROUND - 70); ctx.lineTo(lx - 8, GROUND); ctx.lineTo(lx + 32, GROUND); ctx.fill(); }
    }
    ctx.fillStyle = m.road; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = '#111'; ctx.fillRect(0, GROUND, W, 1);
    ctx.fillStyle = m.line; for (var dx = -(Math.floor(camX) % 40); dx < W; dx += 40) ctx.fillRect(dx, GROUND + 15, 20, 2);
  }

  /* ------------------------------------------------------------------ obstacles dessinés */
  function drawOb(ctx, o, x, y, t) {
    var k = o.kind; x = Math.round(x); y = Math.round(y);
    if (k === 'bug' || k === 'popup') { try { G.Sprites.drawEnemy(ctx, k, x, y, { frame: Math.floor(t * 8), facing: -1, state: 'walk' }); return; } catch (e) {} }
    if (k === 'cone') {
      ctx.fillStyle = '#222'; ctx.fillRect(x - 6, y - 2, 12, 2);
      ctx.fillStyle = '#ff7a1a'; ctx.fillRect(x - 4, y - 7, 8, 5); ctx.fillRect(x - 3, y - 11, 6, 4); ctx.fillRect(x - 1, y - 14, 2, 3);
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 3, y - 9, 6, 2);
    } else if (k === 'bin') {
      ctx.fillStyle = '#1d5a2a'; ctx.fillRect(x - 7, y - 18, 14, 18); ctx.fillStyle = '#2f8a3e'; ctx.fillRect(x - 8, y - 20, 16, 3);
      ctx.fillStyle = '#123'; ctx.fillRect(x - 4, y - 14, 1, 10); ctx.fillRect(x, y - 14, 1, 10); ctx.fillRect(x + 3, y - 14, 1, 10);
      ctx.fillStyle = '#ddd'; ctx.fillRect(x - 3, y - 23, 5, 3); // papier qui dépasse
    } else if (k === 'pothole') {
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y + 2, 13, 3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#555'; ctx.fillRect(x - 14, y, 2, 1); ctx.fillRect(x + 12, y, 2, 1);
      txt(ctx, '!', x, y - 14, { color: '#ffcc00', align: 'center' });
    } else if (k === 'barrier') {
      ctx.fillStyle = '#ddd'; ctx.fillRect(x - 12, y - 10, 2, 10); ctx.fillRect(x + 10, y - 10, 2, 10);
      for (var i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#e22'; ctx.fillRect(x - 13 + i * 4.4, y - 18, 4.4, 6); }
      ctx.fillStyle = '#ffcc00'; ctx.fillRect(x - 1, y - 21, 3, 3);
    } else if (k === 'door') { // portière de voiture qui s'ouvre
      ctx.fillStyle = '#8a1c1c'; ctx.fillRect(x - 40, y - 22, 36, 16); ctx.fillStyle = '#b52a2a'; ctx.fillRect(x - 38, y - 30, 30, 9);
      ctx.fillStyle = '#9cd'; ctx.fillRect(x - 35, y - 28, 10, 6); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x - 34, y - 5, 5, 0, 7); ctx.arc(x - 12, y - 5, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#c63232'; ctx.fillRect(x - 4, y - 26, 8, 20); ctx.fillStyle = '#9cd'; ctx.fillRect(x - 3, y - 25, 6, 7);
    } else if (k === 'pallet') {
      ctx.fillStyle = '#a07040'; ctx.fillRect(x - 11, y - 3, 22, 3); ctx.fillRect(x - 11, y - 12, 22, 2);
      ctx.fillStyle = '#c8a070'; ctx.fillRect(x - 10, y - 10, 20, 7); ctx.fillStyle = '#7a5530'; ctx.fillRect(x - 10, y - 7, 20, 1);
      txt(ctx, 'FRAGILE', x, y - 10, { color: '#c22', align: 'center', shadow: null });
    }
  }
  function drawPick(ctx, p, x, y, t) {
    var bob = Math.round(Math.sin(t * 5 + p.x) * 2);
    if (p.kind === 'contract') { // halo bionique
      ctx.fillStyle = 'rgba(80,255,255,' + (0.25 + 0.15 * Math.sin(t * 8)) + ')'; ctx.fillRect(x - 9, y - 18 + bob, 18, 18);
    }
    try { G.Sprites.drawItem(ctx, p.kind, x, y + bob, { frame: Math.floor(t * 8) }); }
    catch (e) { ctx.fillStyle = '#ff0'; ctx.fillRect(x - 5, y - 10 + bob, 10, 10); }
  }
  function drawBuilding(ctx, x, m, label) { // immeuble du client
    x = Math.round(x);
    ctx.fillStyle = m.night ? '#2a2a52' : '#c9d6e6'; ctx.fillRect(x, 20, 120, GROUND - 20);
    ctx.fillStyle = m.night ? '#ffe66a' : '#7fa7d0';
    for (var yy = 30; yy < GROUND - 40; yy += 12) for (var xx = x + 8; xx < x + 112; xx += 14) ctx.fillRect(xx, yy, 8, 7);
    ctx.fillStyle = '#222'; ctx.fillRect(x + 40, GROUND - 38, 40, 38); ctx.fillStyle = '#6cf'; ctx.fillRect(x + 43, GROUND - 35, 16, 35); ctx.fillRect(x + 61, GROUND - 35, 16, 35);
    box(ctx, x + 10, GROUND - 56, 100, 14, '#102040', '#ffd24a');
    txt(ctx, label, x + 60, GROUND - 53, { color: '#ffd24a', align: 'center', shadow: null });
  }

  /* ------------------------------------------------------------------ état de partie */
  var S = { mission: 0, xp: 0, lives: 3, contracts: 0, totalContracts: 0, best: 0, missionsXP: [] };
  try { S.best = +localStorage.getItem(BEST_KEY) || 0; } catch (e) {}
  function bioLevel(xp) { return 1 + Math.floor(xp / 600); }

  /* ------------------------------------------------------------------ scènes */
  var scene = null, sceneName = '', fade = 0, nextScene = null;
  function go(name, p) { nextScene = { name: name, p: p }; fade = fade > 0 ? fade : 0.001; }
  var Scenes = {};

  /* ---- titre ---- */
  Scenes.title = {
    enter: function () { G.Input.setMode('menu'); A.music('title'); this.t = 0; this.sel = 0; },
    items: ['Jouer', 'Générique', 'Son'],
    update: function (dt) {
      this.t += dt;
      if (G.Input.pressed('up') || G.Input.pressed('left')) { this.sel = (this.sel + 2) % 3; A.sfx('select'); }
      if (G.Input.pressed('down') || G.Input.pressed('right')) { this.sel = (this.sel + 1) % 3; A.sfx('select'); }
      if (G.Input.pressed('start') || G.Input.pressed('jump')) {
        A.sfx('confirm');
        if (this.sel === 0) { S.mission = 0; S.xp = 0; S.lives = 3; S.totalContracts = 0; S.missionsXP = []; go('intro', { thenPlay: true }); }
        else if (this.sel === 1) go('intro', {});
        else { G.emit('mute'); }
      }
    },
    render: function (ctx) {
      drawCity(ctx, MISSIONS[2], 2, this.t * 60, this.t);
      ctx.fillStyle = 'rgba(5,8,30,.55)'; ctx.fillRect(0, 0, W, H);
      // titre chromé bionique
      var y0 = 18;
      txt(ctx, 'FABRICE', W / 2, y0, { scale: 4, color: '#e8f6ff', align: 'center', shadow: '#0a3a6a' });
      txt(ctx, '— LE COMMERCIAL AUGMENTÉ —', W / 2, y0 + 34, { scale: 2, color: '#4ff', align: 'center', shadow: '#022' });
      var sweep = ((this.t * 140) % 600) - 100; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(sweep, y0, 14, 30);
      txt(ctx, 'L\'homme qui valait trois milliards de contrats.', W / 2, y0 + 56, { color: '#ffd24a', align: 'center' });
      // Fabrice qui roule
      var fxp = 60 + ((this.t * 50) % 360);
      try { G.Sprites.drawPlayer(ctx, Math.round(fxp), GROUND, { anim: 'ride', frame: Math.floor(this.t * 10), facing: 1, suit: 'navy' }); } catch (e) {}
      ctx.fillStyle = 'rgba(80,255,255,.5)'; ctx.fillRect(Math.round(fxp) - 30, GROUND - 22, 14, 1); ctx.fillRect(Math.round(fxp) - 36, GROUND - 16, 18, 1);
      box(ctx, W / 2 - 70, 104, 140, 52);
      for (var i = 0; i < 3; i++) {
        var lab = this.items[i] + (i === 2 ? ' : ' + (G.Audio && G.Audio.muted ? 'non' : 'oui') : '');
        if (i === this.sel) { ctx.fillStyle = '#1a5a8a'; ctx.fillRect(W / 2 - 64, 110 + i * 14, 128, 12); }
        txt(ctx, (i === this.sel ? '> ' : '  ') + lab, W / 2 - 58, 112 + i * 14, { color: i === this.sel ? '#fff' : '#9cd' });
      }
      txt(ctx, 'Version 0.1 — Arcade Edition · 2D · Pixel art · Style années 90', W / 2, 162, { color: '#8ab', align: 'center' });
      if (S.best) txt(ctx, 'Record : ' + S.best + ' XP', W / 2, 172, { color: '#ffd24a', align: 'center' });
      txt(ctx, G.isTouch ? 'Flèches : choisir · OK : valider' : 'Flèches : choisir · Entrée : valider · M : son', W / 2, 214, { color: '#cde', align: 'center' });
    }
  };

  /* ---- générique bionique ---- */
  var INTRO = [
    { d: 5.5, say: 'Fabrice. Cinquante-huit ans. Un mètre quatre-vingt-dix. Commercial. Une légende de la trottinette.', draw: 'man' },
    { d: 5.5, say: 'Puis vint le quatre cent quatre-vingt-onzième ticket Jira. Le crash total.', draw: 'crash' },
    { d: 5, say: 'La direction a débloqué le budget. Nous avons la technologie. Nous allons l\'augmenter.', draw: 'lab' },
    { d: 4.5, say: 'Œil bionique : il repère un budget à deux kilomètres.', draw: 'eye' },
    { d: 4.5, say: 'Bras bionique : quarante signatures à la minute.', draw: 'arm' },
    { d: 4.5, say: 'Jambes bioniques : trottinette électrique, quarante-cinq kilomètres heure.', draw: 'legs' },
    { d: 4.5, say: 'Oreille bionique : il entend un oui à travers une cloison.', draw: 'ear' },
    { d: 5.5, say: 'Fabrice. Le commercial augmenté.', draw: 'title' }
  ];
  Scenes.intro = {
    enter: function (p) { G.Input.setMode('menu'); A.music('intro'); this.p = p || {}; this.i = -1; this.t = 0; this.done = false; this.next(); },
    next: function () {
      this.i++; this.t = 0; this.spoken = false;
      if (this.i >= INTRO.length) { this.finish(); return; }
      var self = this, idx = this.i;
      if (INTRO[idx].draw === 'crash') A.sfx('explosion');
      else if (INTRO[idx].draw === 'title') A.sfx('powerup');
      else if (idx >= 3) A.sfx('zap');
      A.speak(INTRO[idx].say, { onend: function () { if (self.i === idx) self.spoken = true; } });
    },
    finish: function () { if (this.done) return; this.done = true; A.hush(); go(this.p.thenPlay ? 'card' : 'title'); },
    update: function (dt) {
      this.t += dt;
      if (this.i >= INTRO.length) return;
      if ((G.Input.pressed('start') || G.Input.pressed('jump')) && (this.i > 0 || this.t > 1)) { A.sfx('confirm'); this.finish(); return; }
      var st = INTRO[this.i];
      if (this.t > st.d && (this.spoken || this.t > st.d + 4)) this.next();
    },
    render: function (ctx) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      if (this.i < 0 || this.i >= INTRO.length) return;
      var st = INTRO[this.i], t = this.t, cx = 120, cy = 112;
      // grille de labo
      ctx.strokeStyle = 'rgba(0,255,255,.10)'; ctx.lineWidth = 1;
      for (var gx = 0; gx < W; gx += 16) { ctx.beginPath(); ctx.moveTo(gx + .5, 0); ctx.lineTo(gx + .5, H); ctx.stroke(); }
      for (var gy = 0; gy < H; gy += 16) { ctx.beginPath(); ctx.moveTo(0, gy + .5); ctx.lineTo(W, gy + .5); ctx.stroke(); }
      var por = null; try { por = G.Sprites.portrait(st.draw === 'crash' ? 'fabrice_tired' : 'fabrice'); } catch (e) {}
      if (st.draw === 'man' || st.draw === 'crash') {
        if (st.draw === 'crash' && t < 0.4) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
        try { G.Sprites.drawPlayer(ctx, cx, 170, { anim: st.draw === 'crash' && t > 1 ? 'dead' : 'idle', frame: Math.floor(t * 8), facing: 1, suit: 'navy' }); } catch (e) {}
        if (st.draw === 'crash') {
          box(ctx, 200, 50, 190, 60, '#2a0a0a', '#f44');
          txt(ctx, 'JIRA — Ticket n° ' + Math.min(491, Math.floor(400 + t * 60)), 210, 60, { color: '#f88' });
          txt(ctx, 'ERREUR FATALE : commercial épuisé', 210, 76, { color: '#fff' });
          txt(ctx, 'Signes vitaux : ' + (t > 2 ? '— — — — —' : '/\\_/\\__'), 210, 92, { color: '#4f4' });
        }
      } else if (st.draw === 'lab' || st.draw === 'title') {
        if (por) { ctx.save(); ctx.globalAlpha = 0.9; ctx.drawImage(por, cx - 48, cy - 70, 96, 96); ctx.restore(); }
        ctx.strokeStyle = '#4ff'; ctx.strokeRect(cx - 50.5, cy - 72.5, 100, 100);
        var scan = cy - 70 + ((t * 60) % 96); ctx.fillStyle = 'rgba(80,255,255,.35)'; ctx.fillRect(cx - 48, scan, 96, 2);
        if (st.draw === 'lab') { txt(ctx, 'PROGRAMME « COMMERCIAL AUGMENTÉ »', 300, 70, { color: '#4ff', align: 'center' }); txt(ctx, 'Budget : 3 000 000 000 F', 300, 86, { color: '#ffd24a', align: 'center' }); txt(ctx, 'Statut : reconstruction ' + Math.min(100, Math.floor(t * 25)) + ' %', 300, 102, { color: '#fff', align: 'center' }); }
        else {
          txt(ctx, 'FABRICE', 290, 70, { scale: 3, color: '#e8f6ff', align: 'center', shadow: '#0a3a6a' });
          txt(ctx, 'LE COMMERCIAL AUGMENTÉ', 290, 98, { scale: 1, color: '#4ff', align: 'center' });
          txt(ctx, 'L\'homme qui valait', 290, 120, { color: '#ffd24a', align: 'center' });
          txt(ctx, 'trois milliards de contrats.', 290, 130, { color: '#ffd24a', align: 'center' });
        }
      } else { // schéma bionique
        if (por) { ctx.save(); ctx.globalAlpha = 0.85; ctx.drawImage(por, cx - 48, cy - 70, 96, 96); ctx.restore(); }
        ctx.fillStyle = 'rgba(0,80,120,.35)'; ctx.fillRect(cx - 48, cy - 70, 96, 96);
        var T = { eye: [cx + 14, cy - 34, 'ŒIL BIONIQUE', 'Repère un budget à 2 km', 'Zoom x40 sur les signatures'],
                  arm: [cx + 30, cy + 20, 'BRAS BIONIQUE', '40 signatures / minute', 'Poignée de main certifiée ISO'],
                  legs: [cx, cy + 60, 'JAMBES BIONIQUES', 'Trottinette à 45 km/h', 'Freinage assisté par l\'IA'],
                  ear: [cx + 38, cy - 22, 'OREILLE BIONIQUE', 'Entend « oui » à travers', 'une cloison de 30 cm'] }[st.draw];
        if (st.draw === 'legs') { try { G.Sprites.drawPlayer(ctx, cx, 200, { anim: 'ride', frame: Math.floor(t * 10), facing: 1, suit: 'navy' }); } catch (e) {} T[1] = 180; }
        var bl = Math.sin(t * 10) > 0;
        ctx.strokeStyle = '#4ff'; ctx.beginPath(); ctx.arc(T[0], T[1], 6 + (bl ? 1 : 0), 0, 7); ctx.stroke();
        var k = Math.min(1, t / 0.6); ctx.beginPath(); ctx.moveTo(T[0] + 6, T[1]); ctx.lineTo(T[0] + 6 + (236 - T[0]) * k, T[1] + (70 - T[1]) * k); ctx.stroke();
        if (t > 0.6) {
          box(ctx, 236, 54, 168, 54, '#04202a', '#4ff');
          txt(ctx, T[2], 244, 62, { color: '#4ff' }); txt(ctx, T[3], 244, 78, { color: '#fff' }); txt(ctx, T[4], 244, 90, { color: '#9cd' });
        }
      }
      // sous-titre
      var lines = wrap(st.say, 380, 1);
      ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 196, W, 28);
      for (var l = 0; l < lines.length && l < 2; l++) txt(ctx, lines[l], W / 2, 200 + l * 10, { color: '#ffe', align: 'center' });
      txt(ctx, 'OK : passer', W - 4, 4, { color: '#678', align: 'right' });
    }
  };

  /* ---- carte de mission ---- */
  Scenes.card = {
    enter: function () { G.Input.setMode('menu'); A.music('client'); this.t = 0; S.xpStart = S.xp; S.tcStart = S.totalContracts; },
    update: function (dt) { this.t += dt; if (this.t > 0.6 && (G.Input.pressed('start') || G.Input.pressed('jump'))) { A.sfx('confirm'); go('play'); } },
    render: function (ctx) {
      var m = MISSIONS[S.mission]; drawCity(ctx, m, S.mission, this.t * 30, this.t);
      ctx.fillStyle = 'rgba(0,0,20,.6)'; ctx.fillRect(0, 0, W, H);
      txt(ctx, 'MISSION ' + (S.mission + 1) + ' / 3', W / 2, 20, { color: '#4ff', align: 'center' });
      txt(ctx, m.short.toUpperCase(), W / 2, 34, { scale: 2, color: '#fff', align: 'center' });
      box(ctx, 40, 62, 336, 110);
      var por = null; try { por = G.Sprites.portrait(m.portrait); } catch (e) {}
      if (por) ctx.drawImage(por, 52, 74);
      txt(ctx, 'Client : ' + m.client, 110, 74, { color: '#ffd24a', maxWidth: 256 });
      txt(ctx, 'Produit : ' + m.product, 110, 96, { color: '#fff' });
      var ls = wrap(m.brief, 256, 1); for (var i = 0; i < ls.length; i++) txt(ctx, ls[i], 110, 112 + i * 10, { color: '#cde' });
      txt(ctx, 'Objectif : 4 contrats, puis le rendez-vous client.', W / 2, 150, { color: '#4ff', align: 'center' });
      if (Math.floor(this.t * 2) % 2) txt(ctx, 'OK : c\'est parti !', W / 2, 190, { color: '#fff', align: 'center' });
    }
  };

  /* ---- jeu ---- */
  var P = { MIN: 55, ACC: 260, BRAKE: 420, GRAV: 1150, JUMP: 405, CUT: 2.4 };
  Scenes.play = {
    enter: function () {
      var m = this.m = MISSIONS[S.mission];
      G.Input.setMode('game'); A.music(m.music); try { G.Audio.setAmbience(null); } catch (e) {}
      this.t = 0; this.dist = 0; this.v = m.speed; this.camX = 0;
      this.p = { x: 168, y: GROUND, vy: 0, ground: true, inv: 0, hurt: 0, frame: 0, coyote: 0, buf: 0 };
      this.obs = []; this.picks = []; this.fxs = []; this.floats = [];
      this.nextOb = 380; this.nextContract = 700; this.nextCoin = 300; this.contracts = 0; this.missionXP = 0;
      this.building = null; this.paused = false; this.ending = 0; this.bioLv = bioLevel(S.xp); this.rng = G.rng(77 + S.mission * 31 + Math.floor(Math.random() * 1000));
      this.dead = 0;
      var self = this;
      if (!this._bound) { this._bound = true; G.on('pause', function () { if (sceneName === 'play' && !self.ending && !self.dead) { self.paused = !self.paused; G.Input.setMode(self.paused ? 'menu' : 'game'); } }); }
    },
    float: function (s, x, y, c) { var n = this.floats.filter(function (f) { return f.t < 0.6; }).length; this.floats.push({ s: s, x: x, y: y - n * 10, c: c || '#fff', t: 0 }); },
    gainXP: function (n, x, y) {
      S.xp += n; this.missionXP += n; this.float('+' + n + ' XP', x, y, '#4ff');
      var lv = bioLevel(S.xp); if (lv > this.bioLv) { this.bioLv = lv; A.sfx('powerup'); this.float('BIONIQUE NIVEAU ' + lv + ' !', this.p.x, GROUND - 70, '#ffd24a'); }
    },
    spawn: function () {
      var m = this.m, r = this.rng, ahead = this.camX + W + 40;
      // obstacles
      if (this.camX + W + 40 > this.nextOb && !this.building) {
        var x = this.nextOb, kind;
        var lastOb = this.obs.length ? this.obs[this.obs.length - 1] : null;
        if (r() < m.flyers && (!lastOb || x - lastOb.x > 230)) kind = r() < 0.5 ? 'bug' : 'popup'; else kind = m.kinds[Math.floor(r() * m.kinds.length)];
        var d = OB[kind], o = { kind: kind, x: x, w: d.w, h: d.h, y: GROUND, fly: !!d.fly, ph: r() * 6, cleared: false };
        if (o.fly) o.y = GROUND - 44 - Math.floor(r() * 10); // à hauteur de tête : ne pas sauter dedans
        this.obs.push(o);
        if (kind === 'door') A.sfx('door_slam', { vol: 0.3 });
        var gapSec = m.spawn[0] + r() * (m.spawn[1] - m.spawn[0]);
        this.nextOb = x + Math.max(o.fly ? 260 : 190, gapSec * this.v * 1.1);
      }
      // contrats (toujours atteignables : au sol ou à hauteur de saut, jamais sur un obstacle)
      if (ahead > this.nextContract && this.contracts + this.pendingContracts() < 4 && !this.building) {
        var cx = this.nextContract, clash = this.obs.some(function (o) { return Math.abs(o.x - cx) < 50; });
        if (clash) this.nextContract += 60;
        else { this.picks.push({ kind: 'contract', x: cx, y: GROUND - (r() < 0.5 ? 10 : 46) }); this.nextContract = cx + 1400 + r() * 800; }
      }
      // pièces / billets et cafés
      if (ahead > this.nextCoin && !this.building) {
        var n = 3 + Math.floor(r() * 3), hy = r() < 0.5 ? 10 : 40, kind2 = r() < 0.08 ? 'coffee' : 'franc';
        for (var i = 0; i < (kind2 === 'coffee' ? 1 : n); i++) this.picks.push({ kind: kind2, x: this.nextCoin + i * 18, y: GROUND - hy - (hy > 20 ? Math.round(Math.sin(i / (n - 1 || 1) * Math.PI) * 12) : 0) });
        this.nextCoin += 260 + r() * 260;
      }
      // l'immeuble du client apparaît après le 4e contrat
      if (this.contracts >= 4 && !this.building) { this.building = { x: Math.max(this.camX + W + 60, this.nextOb + 120) }; A.sfx('phone'); this.float('RENDEZ-VOUS CLIENT : DROIT DEVANT !', this.p.x + 40, 60, '#ffd24a'); }
    },
    pendingContracts: function () { return this.picks.filter(function (p) { return p.kind === 'contract'; }).length; },
    hit: function (o) {
      var p = this.p; if (p.inv > 0 || this.ending) return;
      S.lives--; p.inv = 1.6; p.hurt = 0.5; this.v = Math.max(P.MIN, this.v * 0.5); A.sfx('hurt');
      this.fxs.push({ k: 'stars', x: p.x, y: p.y - 34, t: 0 }); this.float(['Aïe !', 'Mon brushing !', 'La mallette !', 'Pas le costard !'][Math.floor(Math.random() * 4)], p.x, p.y - 50, '#f88');
      if (G.Scenes && G.Scenes.shake) G.Scenes.shake(4);
      this.shake = 0.25;
      if (S.lives <= 0) { this.dead = 0.001; A.sfx('death'); A.stop(); }
    },
    update: function (dt) {
      if (this.paused) { if (G.Input.pressed('start') || G.Input.pressed('jump')) { this.paused = false; G.Input.setMode('game'); } return; }
      var p = this.p, m = this.m; this.t += dt; p.frame += dt * 10;
      if (this.dead) { this.dead += dt; p.vy += P.GRAV * dt; p.y = Math.min(GROUND, p.y + p.vy * dt); if (this.dead > 2.2) go('gameover'); return; }
      if (this.ending) { // entrée dans l'immeuble
        this.ending += dt; this.v = Math.max(0, this.v - 200 * dt); p.x += 60 * dt;
        if (this.ending > 1.6) go('meeting', { xp: this.missionXP });
        return;
      }
      // vitesse : → accélère, ← freine
      var vmax = m.speed + 90 + (this.bioLv - 1) * 6;
      if (G.Input.down('right')) { this.v += P.ACC * dt; if (Math.random() < dt * 0.8) A.sfx('scooter', { vol: 0.25 }); }
      else if (G.Input.down('left')) this.v -= P.BRAKE * dt;
      else this.v += (m.speed - this.v) * Math.min(1, dt * 1.2);
      this.v = G.clamp(this.v, P.MIN, vmax);
      this.dist += this.v * dt; this.camX = this.dist;
      // saut (hauteur variable, coyote, mémoire)
      if (G.Input.pressed('jump')) p.buf = 0.12; else p.buf -= dt;
      p.coyote = p.ground ? 0.1 : p.coyote - dt;
      if (p.buf > 0 && p.coyote > 0) { p.vy = -P.JUMP; p.ground = false; p.coyote = 0; p.buf = 0; A.sfx('jump'); this.fxs.push({ k: 'dust', x: p.x, y: GROUND, t: 0 }); }
      if (p.vy < -300 && !G.Input.down('jump')) p.vy = -300; // saut minimum (tap bref) : ~2,5 tuiles, de quoi franchir tout obstacle au sol
      var g = P.GRAV;
      p.vy += g * dt; p.y += p.vy * dt;
      if (p.y >= GROUND) { if (!p.ground && p.vy > 150) A.sfx('land', { vol: 0.5 }); p.y = GROUND; p.vy = 0; p.ground = true; }
      if (p.inv > 0) p.inv -= dt; if (p.hurt > 0) p.hurt -= dt;
      if (this.shake > 0) this.shake -= dt;
      this.spawn();
      // collisions (en coordonnées monde : héros à camX + p.x)
      var hx = this.camX + p.x, hb = { x: hx - 6, y: p.y - 30, w: 12, h: 30 };
      for (var i = this.obs.length - 1; i >= 0; i--) {
        var o = this.obs[i];
        if (o.fly) { o.x -= (o.kind === 'popup' ? 35 : 20) * dt; o.y += Math.sin(this.t * 3 + o.ph) * 10 * dt; }
        var ob = o.kind === 'pothole' ? { x: o.x - 10, y: GROUND - 2, w: 20, h: 6 } : { x: o.x - o.w / 2 + 2, y: o.y - o.h + 2, w: o.w - 4, h: o.h - 2 };
        if (G.aabb(hb, ob)) this.hit(o);
        else if (!o.cleared && o.x + o.w / 2 < hb.x) { o.cleared = true; if (!p.ground && !o.fly) this.gainXP(5, o.x, o.y - o.h - 10); }
        if (o.x < this.camX - 80) this.obs.splice(i, 1);
      }
      for (var j = this.picks.length - 1; j >= 0; j--) {
        var k = this.picks[j], pb = { x: k.x - 7, y: k.y - 14, w: 14, h: 14 };
        if (G.aabb(hb, pb)) {
          this.picks.splice(j, 1);
          if (k.kind === 'contract') {
            this.contracts++; S.totalContracts++; A.sfx('contract'); this.gainXP(250, k.x, k.y - 20);
            this.fxs.push({ k: 'confetti', x: p.x, y: p.y - 40, t: 0 });
            this.float('CONTRAT ' + this.contracts + '/4', p.x, p.y - 62, '#ffd24a');
            if (this.contracts === 2 || this.contracts === 4) this.float(A.phrase(), p.x, p.y - 74, '#fff');
          } else if (k.kind === 'coffee') { A.sfx('coffee'); if (S.lives < 5) { S.lives++; this.float('+1 VIE', k.x, k.y - 20, '#8f8'); } else this.gainXP(50, k.x, k.y - 20); }
          else { A.sfx('franc', { vol: 0.5 }); this.gainXP(10, k.x, k.y - 16); }
          continue;
        }
        if (k.x < this.camX - 40) { this.picks.splice(j, 1); if (k.kind === 'contract') this.nextContract = Math.min(this.nextContract, this.camX + W + 300); }
      }
      if (this.building && hx > this.building.x + 50) { this.ending = 0.001; A.sfx('cash'); this.float('RENDEZ-VOUS !', p.x, p.y - 60, '#ffd24a'); }
      for (var f = this.fxs.length - 1; f >= 0; f--) { this.fxs[f].t += dt * 1.6; if (this.fxs[f].t >= 1) this.fxs.splice(f, 1); }
      for (var q = this.floats.length - 1; q >= 0; q--) { var fl = this.floats[q]; fl.t += dt; fl.y -= 18 * dt; if (fl.t > 1.4) this.floats.splice(q, 1); }
    },
    render: function (ctx) {
      var m = this.m, p = this.p, t = this.t, cam = this.camX;
      ctx.save();
      if (this.shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * 6), Math.round((Math.random() - 0.5) * 4));
      drawCity(ctx, m, S.mission, cam, t);
      if (this.building) drawBuilding(ctx, this.building.x - cam, m, m.client.split(',')[1] ? m.client.split(',')[1].trim() : 'CLIENT');
      for (var i = 0; i < this.obs.length; i++) drawOb(ctx, this.obs[i], this.obs[i].x - cam, this.obs[i].y, t);
      for (var j = 0; j < this.picks.length; j++) drawPick(ctx, this.picks[j], Math.round(this.picks[j].x - cam), this.picks[j].y, t);
      // traînée bionique selon la vitesse
      var spd = (this.v - P.MIN) / 200;
      if (spd > 0.35 && !this.dead) { ctx.fillStyle = 'rgba(80,255,255,' + Math.min(0.6, spd * 0.6) + ')'; for (var s = 0; s < 3; s++) ctx.fillRect(Math.round(p.x) - 28 - s * 9 - (t * 300 % 9), Math.round(p.y) - 26 + s * 7, 12 + s * 3, 1); }
      if (!(p.inv > 0 && Math.floor(t * 16) % 2)) {
        var anim = this.dead ? 'dead' : p.hurt > 0 ? 'hurt' : !p.ground ? (p.vy < 0 ? 'jump' : 'fall') : this.ending > 1.1 ? 'win' : 'ride';
        try { G.Sprites.drawPlayer(ctx, Math.round(p.x), Math.round(p.y), { anim: anim, frame: Math.floor(p.frame), facing: 1, suit: 'navy', blink: Math.floor(t * 0.7) % 5 === 0 }); }
        catch (e) { ctx.fillStyle = '#239'; ctx.fillRect(p.x - 6, p.y - 30, 12, 30); }
        // œil bionique qui scintille
        if (!this.dead && Math.floor(t * 3) % 4 === 0) { ctx.fillStyle = '#7ff'; ctx.fillRect(Math.round(p.x) + 3, Math.round(p.y) - 36, 2, 1); }
      }
      for (var f = 0; f < this.fxs.length; f++) fx(ctx, this.fxs[f].k, this.fxs[f].x, this.fxs[f].y, this.fxs[f].t);
      for (var q = 0; q < this.floats.length; q++) { var fl = this.floats[q]; txt(ctx, fl.s, Math.round(fl.x), Math.round(fl.y), { color: fl.c, align: 'center' }); }
      ctx.restore();
      // HUD
      ctx.fillStyle = 'rgba(4,10,30,.72)'; ctx.fillRect(0, 0, W, 22); ctx.fillStyle = '#4ff'; ctx.fillRect(0, 22, W, 1);
      for (var l = 0; l < Math.max(3, S.lives); l++) { try { G.Sprites.drawIcon(ctx, l < S.lives ? 'heart' : 'heart_empty', 6 + l * 10, 4); } catch (e) {} }
      try { G.Sprites.drawIcon(ctx, 'contract', 66, 4); } catch (e) {}
      txt(ctx, this.contracts + '/4', 78, 4, { color: this.contracts >= 4 ? '#8f8' : '#fff' });
      txt(ctx, S.xp + ' XP', 106, 4, { color: '#4ff' });
      txt(ctx, 'BIO Nv' + this.bioLv, 106, 13, { color: '#ffd24a' });
      txt(ctx, m.short, W / 2 + 20, 4, { color: '#cde', align: 'center' });
      var kmh = Math.round(this.v / 4.6); txt(ctx, kmh + ' km/h', W - 6, 4, { color: kmh > 40 ? '#f84' : '#fff', align: 'right' });
      // jauge de mission
      var prog = this.building ? 1 : Math.min(0.95, this.contracts / 4 + 0.0);
      ctx.fillStyle = '#123'; ctx.fillRect(W / 2 - 40, 14, 120, 4); ctx.fillStyle = '#4ff'; ctx.fillRect(W / 2 - 40, 14, Math.round(120 * prog), 4);
      if (this.paused) {
        ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, W, H); box(ctx, W / 2 - 80, 80, 160, 50);
        txt(ctx, 'PAUSE CAFÉ', W / 2, 90, { scale: 2, color: '#fff', align: 'center' }); txt(ctx, 'OK : reprendre', W / 2, 114, { color: '#cde', align: 'center' });
      }
      if (this.t < 2.5) { txt(ctx, 'Récupère 4 contrats !', W / 2, 60, { scale: 2, color: '#ffd24a', align: 'center' }); if (G.isTouch) txt(ctx, 'GAZ : accélérer · FREIN : freiner · SAUT', W / 2, 82, { color: '#fff', align: 'center' }); else txt(ctx, 'Droite : accélérer · Gauche : freiner · Espace : sauter', W / 2, 82, { color: '#fff', align: 'center' }); }
    }
  };

  /* ---- rendez-vous client ---- */
  var MEET = [
    ['Monsieur Ledoux, quatre contrats et un PC portable : la messagerie est déjà installée sur votre fax.', 'Mon fax ? Il reçoit des e-mails, maintenant ? Signez-moi ça.'],
    ['Madame Ferrand, vos serveurs seront hébergés dans un bunker climatisé à dix-huit degrés.', 'Comme mes entrepôts. C\'est d\'accord, Fabrice.'],
    ['Sir Pognon, voici le SaaS à trois milliards. Abonnement mensuel, résiliation impossible.', 'Impossible ? Voilà enfin un contrat sérieux. Où dois-je signer ?']
  ];
  Scenes.meeting = {
    enter: function (pp) { G.Input.setMode('menu'); A.music('summary'); this.t = 0; this.xp = (pp && pp.xp) || 0; this.step = 0; S.missionsXP[S.mission] = this.xp; A.sfx('stamp'); },
    update: function (dt) {
      this.t += dt;
      if (this.t > 0.8 && (G.Input.pressed('start') || G.Input.pressed('jump'))) {
        A.sfx('confirm'); this.step++; this.t = 0;
        if (this.step === 2) A.phrase();
        if (this.step >= 3) { S.xp += 500; if (S.mission < 2) { S.mission++; go('card'); } else go('ending'); }
      }
    },
    render: function (ctx) {
      var m = MISSIONS[S.mission];
      ctx.fillStyle = '#0a1440'; ctx.fillRect(0, 0, W, H);
      var rr = G.rng(5); ctx.fillStyle = '#fff'; for (var i = 0; i < 50; i++) ctx.fillRect(Math.floor(rr() * W), Math.floor(rr() * H), 1, 1);
      txt(ctx, 'RENDEZ-VOUS CLIENT', W / 2, 10, { scale: 2, color: '#ffd24a', align: 'center' });
      txt(ctx, m.client, W / 2, 30, { color: '#cde', align: 'center' });
      var pf = null, pc = null; try { pf = G.Sprites.portrait('fabrice_happy'); pc = G.Sprites.portrait(m.portrait); } catch (e) {}
      box(ctx, 16, 46, 384, 50); if (pf) ctx.drawImage(pf, 22, 47);
      var s1 = wrap(MEET[S.mission][0], 320, 1); for (var a = 0; a < s1.length; a++) txt(ctx, s1[a], 76, 54 + a * 10, { color: '#fff' });
      if (this.step >= 1) { box(ctx, 16, 102, 384, 50, '#2a1a0a', '#ffd24a'); if (pc) ctx.drawImage(pc, 346, 103); var s2 = wrap(MEET[S.mission][1], 320, 1); for (var b = 0; b < s2.length; b++) txt(ctx, s2[b], 22, 110 + b * 10, { color: '#ffe' }); }
      if (this.step >= 2) {
        txt(ctx, 'SIGNÉ !', W / 2, 160, { scale: 3, color: '#4f8', align: 'center', shadow: '#030' });
        txt(ctx, 'Fabrice : « Ça, c\'est plutôt bon. »', W / 2, 186, { color: '#fff', align: 'center' });
        txt(ctx, 'XP de la mission : ' + this.xp + '  +500 bonus rendez-vous', W / 2, 198, { color: '#4ff', align: 'center' });
      }
      if (Math.floor(this.t * 2) % 2) txt(ctx, 'OK', W - 8, 212, { color: '#fff', align: 'right' });
    }
  };

  /* ---- cinématique finale ---- */
  var END = [
    { d: 4.5, say: 'Trois missions. Douze contrats. Trois milliards de francs.', k: 'ride' },
    { d: 5, say: 'Au siège, le conseil d\'administration se lève et applaudit Fabrice.', k: 'board' },
    { d: 4.5, say: 'Ça, c\'est bien.', k: 'fab', fab: true },
    { d: 5.5, say: 'Soudain, un message s\'affiche dans son œil bionique : batterie faible, un pour cent.', k: 'battery' },
    { d: 5, say: 'La trottinette s\'arrête. Fabrice rentre à pied. Ça, c\'est plutôt bon pour le cardio.', k: 'walk' },
    { d: 99, say: '', k: 'score' }
  ];
  Scenes.ending = {
    enter: function () {
      G.Input.setMode('menu'); A.music('victory'); this.i = -1; this.t = 0;
      if (S.xp > S.best) { S.best = S.xp; this.record = true; try { localStorage.setItem(BEST_KEY, S.best); } catch (e) {} }
      this.next();
    },
    next: function () {
      this.i++; this.t = 0; this.spoken = false; var self = this, idx = this.i, st = END[idx]; if (!st) return;
      if (st.k === 'battery') A.sfx('zap'); if (st.k === 'board') A.sfx('crowd_laugh');
      if (st.say) { if (st.fab) { A.phrase(); setTimeout(function () { if (self.i === idx) self.spoken = true; }, 1500); } else A.speak(st.say, { onend: function () { if (self.i === idx) self.spoken = true; } }); }
    },
    update: function (dt) {
      this.t += dt; var st = END[this.i];
      if (st.k === 'score') { if (this.t > 1 && (G.Input.pressed('start') || G.Input.pressed('jump'))) { A.sfx('confirm'); go('title'); } return; }
      if ((G.Input.pressed('start') || G.Input.pressed('jump')) && this.t > 0.5) { A.hush(); this.next(); return; }
      if (this.t > st.d && (this.spoken || this.t > st.d + 4)) this.next();
    },
    render: function (ctx) {
      var st = END[this.i], t = this.t, m = MISSIONS[2];
      if (st.k === 'ride' || st.k === 'walk' || st.k === 'battery') {
        drawCity(ctx, m, 2, (st.k === 'walk' ? 20 : 120) * (t + this.i * 5), t);
        var anim = st.k === 'walk' ? 'idle' : st.k === 'battery' && t > 2.5 ? 'hurt' : 'ride';
        try { G.Sprites.drawPlayer(ctx, 170, GROUND, { anim: anim, frame: Math.floor(t * (st.k === 'walk' ? 3 : 10)), facing: 1, suit: 'navy' }); } catch (e) {}
        if (st.k === 'battery') {
          box(ctx, 230, 50, 160, 50, '#2a0a0a', '#f44');
          txt(ctx, 'ŒIL BIONIQUE v1.0', 240, 58, { color: '#f88' });
          txt(ctx, 'BATTERIE FAIBLE : ' + Math.max(1, 12 - Math.floor(t * 4)) + ' %', 240, 72, { color: Math.floor(t * 4) % 2 ? '#fff' : '#f44' });
          txt(ctx, 'Brancher sur secteur 220 V', 240, 86, { color: '#cde' });
        }
        if (st.k === 'walk') txt(ctx, '(la trottinette, elle, est rechargée par un stagiaire)', W / 2, 40, { color: '#cde', align: 'center' });
      } else if (st.k === 'board' || st.k === 'fab') {
        ctx.fillStyle = '#3a1418'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#5a2a20'; ctx.fillRect(0, 150, W, 74);
        ctx.fillStyle = '#6b3b1e'; ctx.fillRect(60, 140, 296, 16);
        var kinds = ['director', 'client5', 'colleague', 'client2', 'client3'];
        for (var i = 0; i < kinds.length; i++) { try { G.Sprites.drawNPC(ctx, kinds[i], 90 + i * 60, 140, { frame: Math.floor(t * 6), facing: 1, state: 'happy' }); } catch (e) {} }
        if (st.k === 'fab') {
          var pf = null; try { pf = G.Sprites.portrait('fabrice_happy'); } catch (e) {}
          box(ctx, 90, 40, 236, 60); if (pf) ctx.drawImage(pf, 96, 46);
          txt(ctx, 'Fabrice :', 152, 52, { color: '#ffd24a' }); txt(ctx, '« Ça, c\'est bien. »', 152, 68, { scale: 2, color: '#fff' });
        } else { fx(ctx, 'confetti', 208, 80, (t % 1)); txt(ctx, 'CLAP  CLAP  CLAP', W / 2, 40, { scale: 2, color: '#ffd24a', align: 'center' }); }
      } else { // tableau final
        ctx.fillStyle = '#0a1440'; ctx.fillRect(0, 0, W, H);
        txt(ctx, 'MISSION ACCOMPLIE', W / 2, 14, { scale: 2, color: '#ffd24a', align: 'center' });
        var pf2 = null; try { pf2 = G.Sprites.portrait('fabrice'); } catch (e) {}
        if (pf2) ctx.drawImage(pf2, 40, 50);
        txt(ctx, 'Contrats signés : ' + S.totalContracts, 110, 52, { color: '#fff' });
        for (var k = 0; k < 3; k++) txt(ctx, MISSIONS[k].short + ' : ' + (S.missionsXP[k] || 0) + ' XP', 110, 66 + k * 10, { color: '#cde' });
        txt(ctx, 'TOTAL : ' + S.xp + ' XP — BIONIQUE NIVEAU ' + bioLevel(S.xp), 110, 102, { color: '#4ff' });
        txt(ctx, this.record ? 'NOUVEAU RECORD !' : 'Record : ' + S.best + ' XP', 110, 116, { color: '#ffd24a' });
        txt(ctx, 'À suivre dans la version 0.2 :', W / 2, 146, { color: '#fff', align: 'center' });
        txt(ctx, 'nouveaux environnements, négociations, pouvoirs bioniques.', W / 2, 158, { color: '#9cd', align: 'center' });
        if (Math.floor(t * 2) % 2) txt(ctx, 'OK : retour au titre', W / 2, 200, { color: '#fff', align: 'center' });
      }
      if (st.say) { var ls = wrap(st.say, 380, 1); ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 196, W, 28); for (var l = 0; l < ls.length && l < 2; l++) txt(ctx, ls[l], W / 2, 200 + l * 10, { color: '#ffe', align: 'center' }); }
    }
  };

  /* ---- fin de partie ---- */
  Scenes.gameover = {
    enter: function () { G.Input.setMode('menu'); A.music('gameover'); this.t = 0; this.sel = 0; if (S.xp > S.best) { S.best = S.xp; try { localStorage.setItem(BEST_KEY, S.best); } catch (e) {} } },
    update: function (dt) {
      this.t += dt;
      if (G.Input.pressed('up') || G.Input.pressed('down') || G.Input.pressed('left') || G.Input.pressed('right')) { this.sel = 1 - this.sel; A.sfx('select'); }
      if (this.t > 1 && (G.Input.pressed('start') || G.Input.pressed('jump'))) { A.sfx('confirm'); if (this.sel === 0) { S.lives = 3; S.xp = S.xpStart || 0; S.totalContracts = S.tcStart || 0; go('card'); } else go('title'); }
    },
    render: function (ctx) {
      ctx.fillStyle = '#1a0006'; ctx.fillRect(0, 0, W, H);
      txt(ctx, 'SYSTÈMES BIONIQUES HORS SERVICE', W / 2, 30, { scale: 2, color: '#f44', align: 'center', maxWidth: 400 });
      try { G.Sprites.drawPlayer(ctx, W / 2, 130, { anim: 'dead', frame: Math.floor(this.t * 6), facing: 1, suit: 'navy' }); } catch (e) {}
      txt(ctx, 'Fabrice a besoin d\'un redémarrage... et d\'un café.', W / 2, 146, { color: '#fff', align: 'center' });
      txt(ctx, 'XP : ' + S.xp, W / 2, 160, { color: '#4ff', align: 'center' });
      var it = ['Réessayer la mission', 'Retour au titre'];
      for (var i = 0; i < 2; i++) txt(ctx, (i === this.sel ? '> ' : '  ') + it[i], W / 2, 180 + i * 12, { color: i === this.sel ? '#ffd24a' : '#aaa', align: 'center' });
    }
  };

  /* ------------------------------------------------------------------ gestionnaire de scènes + boucle */
  G.Scenes = {
    get current() { return sceneName; },
    go: function (n, p) { go(n, p); },
    update: function (dt) {
      if (nextScene) {
        fade += dt * 4;
        if (fade >= 1 && nextScene) { var ns = nextScene; nextScene = null; sceneName = ns.name; scene = Scenes[ns.name]; scene.enter(ns.p); fade = 1; }
        if (!nextScene && scene) scene.update(dt);
        return;
      }
      if (fade > 0) fade = Math.max(0, fade - dt * 4);
      if (scene) scene.update(dt);
    },
    render: function (ctx) {
      if (scene) scene.render(ctx); else { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
      if (fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, fade) + ')'; ctx.fillRect(0, 0, W, H); }
    },
    _S: S, _scenes: Scenes
  };

  function fit() {
    var c = G.canvas, s = Math.min(window.innerWidth / W, window.innerHeight / H);
    if (s >= 2 && !G.isTouch) s = Math.floor(s);
    c.style.width = Math.round(W * s) + 'px'; c.style.height = Math.round(H * s) + 'px';
  }
  function boot() {
    G.canvas = document.getElementById('c'); G.ctx = G.canvas.getContext('2d'); G.ctx.imageSmoothingEnabled = false;
    if (G.isTouch) document.documentElement.classList.add('touch');
    G.load(); G.bindTouch(); fit();
    window.addEventListener('resize', fit); window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });
    try { G.Sprites.init(); } catch (e) { console.error(e); }
    try { G.Audio.setMuted(!!G.store.muted); } catch (e) {}
    G.on('mute', function () { if (G.Audio) { G.Audio.setMuted(!G.Audio.muted); G.store.muted = G.Audio.muted; G.save(); } });
    document.addEventListener('visibilitychange', function () { if (document.hidden && sceneName === 'play' && !Scenes.play.paused) G.emit('pause'); });
    go('title');
    var STEP = 1 / 60, acc = 0, last = performance.now();
    function frame(now) {
      var d = Math.min(0.25, (now - last) / 1000); last = now; acc += d; var n = 0;
      while (acc >= STEP && n < 5) { try { G.Scenes.update(STEP); } catch (e) { console.error(e); } G.Input.endFrame(); acc -= STEP; n++; }
      if (n === 5) acc = 0;
      try { G.ctx.imageSmoothingEnabled = false; G.Scenes.render(G.ctx); } catch (e) { console.error(e); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
