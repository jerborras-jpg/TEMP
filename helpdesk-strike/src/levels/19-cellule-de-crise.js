/* Niveau 19 — La cellule de crise : rançongiciel */
let svShown = 0;
/* Projectile « cadenas » : il file, se verrouille sur place (🔒), puis part vers le technicien */
function cadenasShot(api, x, y, a, sp, lock, size) {
  const s = api.eShot(x, y, a, sp, '🔓', size || 22);
  s.lock = lock; s.sp = Math.hypot(s.vx, s.vy); return s;
}
/* Attaque originale « CHIFFREMENT » : une grille de cadenas qui se ferment puis se déchaînent */
function chiffrement(b, api) {
  const n = 7;
  for (let i = 0; i < n; i++) {
    const x = 40 + i * (api.W - 80) / (n - 1);
    cadenasShot(api, x, b.y + 50 + (i % 2) * 24, Math.PI / 2 + (x - b.x) * 0.0012, 130, 0.55 + (i % 4) * 0.12, 24);
  }
  api.SFX.alarm(); api.bossSay('TOUT EST CHIFFRÉ !');
  return 3.0;
}
/* Attaque originale « COMPTE À REBOURS » : un anneau qui s'égrène 3… 2… 1… */
function compteARebours(b, api) {
  const n = 12;
  for (let i = 0; i < n; i++) {
    const s = api.eShot(b.x, b.y + 40, i / n * api.TAU, 95, i % 3 === 0 ? '⏳' : '⏱️', 22, { spin: 3 });
    s.speedup = 0.8 + (i % 3) * 0.25; s.sp = Math.hypot(s.vx, s.vy);
  }
  api.SFX.ring(); api.bossSay('Il vous reste… très peu de temps.');
  return 2.6;
}
/* Attaque « SAUVEGARDE RESTAURÉE » : le technicien reprend la main, un bonus tombe */
function sauvegarde(b, api) {
  api.dropPickup(api.rand(120, 360), 40, Math.random() < 0.5 ? 'coffee' : 'battery');
  api.floater(b.x, b.y + 110, 'Sauvegarde restaurée ✔', '#3DDC84', 15);
  api.bossSay('Quoi ?! Une sauvegarde ?!');
  api.SFX.coin();
  return 1.8;
}
/* caption painted flat on the room floor (stays sharp under the relief of the furniture), with a light outline */
function floorLabel(h, s, x, y, col, size = 9) {
  const g = h.floorG; g.save(); g.font = '800 ' + size + 'px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
HDS.registerLevel({
  id: 19,
  name: 'La cellule de crise : rançongiciel',
  clock: { day: 'SAM', from: 2 * 60 + 10, to: 5 * 60 + 55 },
  bossAt: 100,
  panic: {
    lines: ['Mes fichiers ont une extension bizarre !', "Tout s'est verrouillé !", 'Il y a une page rouge partout !', 'Ne payez rien, appelez le support !', "J'ai débranché le câble, c'est bien ?", 'On a des sauvegardes, hein ?'],
    rings: ['bell', 'desk', 'vibrate', 'notif', 'mobile', 'dtmf', 'hold'],
    people: ['👩‍💼', '🧑‍💼', '🧑‍💻', '👩‍💻'],
    lead: 15,
  },
  scrollSpeed: 56,
  bg: {
    floor: '#F6F3F8', floorAlt: '#ECE6F1',
    corridor: '#FFEFD0', line: '#CC3366',
    plan: [['ecrans', 'frise'], ['sauve', 'cafe'], ['frise', 'ecrans'], ['cafe', 'sauve'], ['ecrans', 'cadenas'], ['sauve', 'frise']],
    props: {
      ecrans(g, x, y, h) {
        h.room(x, y, { floor: 'dark', name: 'ÉCRANS D’ALERTE', col: h.C.rose, windows: false });
        g.fillStyle = '#2B2530'; h.rr(x + 8, y + 32, 160, 142, 4); g.fill();   // the wall of screens
        h.table(x + 88, y + 194, 130, 16, 'rect'); for (let i = 0; i < 3; i++) h.chair(x + 48 + i * 40, y + 182, Math.PI, '#2A2D33');
        
        for (let i = 0; i < 4; i++) {
          const bx = x + 12 + (i % 2) * 80, by = y + 38 + Math.floor(i / 2) * 68;
          g.fillStyle = i === 3 ? '#1F6B3F' : '#8F1D3A'; h.rr(bx, by, 72, 60, 5); g.fill();
          g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke();
          h.em(i === 3 ? '✅' : '🔒', bx + 36, by + 26, 22);
          h.label(i === 3 ? 'RESTAURÉ' : 'ALERTE', bx + 36, by + 50, '#fff', 8);
        }
      },
      frise(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'FRISE DE L’INCIDENT', col: h.C.prune });
        g.fillStyle = '#F4F4F6'; h.rr(x + 10, y + 50, 156, 110, 4); g.fill();   // the whiteboard
        h.chair(x + 40, y + 176, Math.PI); h.chair(x + 80, y + 180, Math.PI + 0.3);
        g.strokeStyle = h.C.texte; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 16, y + 110); g.lineTo(x + 160, y + 110); g.stroke();
        const ev = [['01h58', 'Alerte', '#CC3366'], ['02h10', 'Isolement', '#FBC303'], ['02h40', 'Analyse', '#2F6FE0'], ['03h30', 'Restau.', '#3DDC84']];
        ev.forEach((e, i) => {
          const px = x + 28 + i * 40;
          g.fillStyle = e[2]; g.beginPath(); g.arc(px, y + 110, 6, 0, h.TAU); g.fill();
          g.fillStyle = '#FFF4CF'; g.fillRect(px - 17, y + (i % 2 ? 122 : 66), 34, 26);
          h.label(e[0], px, y + (i % 2 ? 130 : 74), h.C.prune, 7); h.label(e[1], px, y + (i % 2 ? 142 : 86), h.C.texte, 7);
        });
        h.em('📌', x + 150, y + 190, 16);
        floorLabel(h, '(le feutre est sec)', x + 78, y + 192, h.C.rose, 8);
      },
      sauve(g, x, y, h) {
        h.room(x, y, { floor: 'tech', name: 'SAUVEGARDES', col: '#1F6B3F', windows: false });
        h.rack(x + 14, y + 30, 34, 80); h.rack(x + 128, y + 30, 34, 80);
        
        h.em('🗄️', x + 88, y + 82, 40);
        g.fillStyle = '#F4F4F6'; h.rr(x + 24, y + 120, 128, 16, 6); g.fill();
        g.fillStyle = '#3DDC84'; h.rr(x + 24, y + 120, 128 * 0.78, 16, 6); g.fill();
        h.label('restauration 78 %', x + 88, y + 128, '#1F6B3F', 8);
        h.em('💾', x + 40, y + 164, 22); h.em('💾', x + 88, y + 164, 22); h.em('💾', x + 136, y + 164, 22);
        floorLabel(h, '« les sauvegardes, c\'est la vie »', x + 88, y + 196, h.C.prune, 8);
      },
      cafe(g, x, y, h) {
        h.room(x, y, { floor: 'tile', name: 'COIN CAFÉ — 3H12', col: h.C.prune });
        h.table(x + 88, y + 98, 140, 30, 'rect', '#D7D2C8'); h.chair(x + 50, y + 124, 0); h.chair(x + 126, y + 124, 0); h.plant(x + 150, y + 190, 0.9);
        h.em('☕', x + 50, y + 96, 24); h.em('☕', x + 96, y + 98, 22); h.em('🍩', x + 132, y + 98, 18);
        h.em('🌙', x + 140, y + 50, 24); h.em('🧠', x + 40, y + 160, 22);
        floorLabel(h, '(le café est froid depuis minuit)', x + 88, y + 154, h.C.rose, 8);
        floorLabel(h, 'Mais il est toujours bu.', x + 88, y + 190, h.C.texte, 8);
      },
      cadenas(g, x, y, h) {
        h.room(x, y, { floor: 'dark', name: 'POSTE VERROUILLÉ', col: h.C.rose });
        h.desk(x + 49, y + 150, false);
        
        g.fillStyle = '#8F1D3A'; h.rr(x + 14, y + 26, 148, 120, 6); g.fill();   // the big wall screen
        h.em('🔐', x + 88, y + 66, 36);
        h.label('VOS FICHIERS SONT', x + 88, y + 100, '#fff', 10);
        h.label('(TRÈS) OCCUPÉS', x + 88, y + 114, '#FFD6E2', 10);
        h.label('02:00:00 restantes', x + 88, y + 134, '#FBC303', 11);
        floorLabel(h, '(on ne paiera pas)', x + 88, y + 160, h.C.rose, 8);
      },
    },
    signs: [['SALLE DE CRISE', 110], ['ISOLER ✔', 400, '#CC3366'], ['SAUVEGARDES →', 720], ['PAS DE PANIQUE', 1000, '#CC3366'], ['02:00:00', 1280]],
  },
  music: {   // thriller à suspense (composition originale)
    bpm: 120, swing: 0,
    lead: HDS.api.N(`C5 . . . . . . . . . . . . . . .
                     Eb5 . . . . . . . . . . . . . . .
                     F5 . . . . . . . . . . . Eb5 . . .
                     G5 . . . F#5 . . . G5 . . . Ab5 . . .
                     C5 . . . D5 . . . Eb5 . . . . . . .
                     F5 . . . Eb5 . . . F5 . . . G5 . . .
                     Ab5 . . . G5 . . . F5 . . . Eb5 . . .
                     D5 . . . Eb5 . . . F5 . F#5 . G5 . . .`),
    bass: HDS.api.N(`C2 . C2 . C2 . C2 . C2 . C2 . C2 . C2 .
                     C2 . C2 . C2 . C2 . C2 . C2 . C2 . C2 .
                     Ab1 . Ab1 . Ab1 . Ab1 . Ab1 . Ab1 . Ab1 . Ab1 .
                     G1 . G1 . G1 . G1 . G1 . G1 . G1 . G1 .
                     C2 . C2 . C2 . C2 . C2 . C2 . C2 . C2 .
                     F1 . F1 . F1 . F1 . F1 . F1 . F1 . F1 .
                     Ab1 . Ab1 . Ab1 . Ab1 . Ab1 . Ab1 . Ab1 . Ab1 .
                     G1 . G1 . G1 . G1 . G1 . G1 . G1 . G1 .`),
    arp: HDS.api.riff(['C4', 'C4', 'Ab3', 'G3', 'C4', 'C4', 'Ab3', 'G3'], [0,7,3,7]),
    chords: HDS.api.Ch(`C3+Eb3+G3 . . . . . . . . . . . . . . . C3+Eb3+G3 . . . . . . . . . . . . . . . Ab2+C3+Eb3 . . . . . . . . . . . . . . . G2+B2+D3 . . . . . . . . . . . . . . . C3+Eb3+G3 . . . . . . . . . . . . . . . F2+Ab2+C3 . . . . . . . . . . . . . . . Ab2+C3+Eb3 . . . . . . . . . . . . . . . G2+B2+D3 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`kt . . k . . t . kt . . k . . s . kt . . k . . t . kt . t k t . s t`),
    leadType: 'sawtooth', leadVol: 0.04, bassType: 'triangle', bassVol: 0.22, bassGate: 0.45, arpType: 'square', arpVol: 0.03, padType: 'triangle', padVol: 0.012,
  },
  bossMusic: {
    bpm: 184, swing: 0,
    lead: HDS.api.N(`B5 . B5 . F#6 . B5 . D6 . C#6 . B5 . A5 .   G5 . G5 . D6 . G5 . B5 . A5 . G5 . F#5 .
             B5 . B5 . F#6 . E6 . D6 . E6 . F#6 . A6 .   G6 . F#6 . E6 . D6 . C#6 . . B5 . . . .`),
    bass: HDS.api.riff(['B1', 'G1', 'D2', 'A1'], [0, 0, 12, 0, 0, 12, 0, 7]),
    arp: null,
    drums: HDS.api.Dr(`kh . h k sh . h k kh . hk . sh . hk h`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.14, arpType: 'square', arpVol: 0.03,
  },
  enemies: {
    fichier: { name: 'Fichier chiffré', em: '🔒', hp: 8, size: 46, score: 450, col: '#8F1D3A', atk: 'verrou', cd: [2.2, 3.2], tough: true, noChair: true, spin: 0,
      say: ['rapport_final.xls.verrouillé', 'Je suis très sécurisé, là.', 'Clé de déchiffrement : introuvable', 'Restaurez-moi depuis la sauvegarde !'],
      kill: ['Restauré ✔', 'Sauvegarde du mardi : OK', 'Fichier récupéré'], voice: 0.7,
      draw(ctx, e, api) {
        const s = e.d.size;
        ctx.fillStyle = 'rgba(51,51,51,.15)'; ctx.beginPath(); ctx.ellipse(e.x + 10, e.y + 18, s * 0.5, s * 0.25, 0, 0, api.TAU); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.strokeStyle = e.d.col; ctx.lineWidth = 3;
        api.rr(e.x - s * 0.42, e.y - s * 0.5, s * 0.84, s, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#E9E3F2'; ctx.fillRect(e.x - s * 0.3, e.y - s * 0.38, s * 0.6, 3); ctx.fillRect(e.x - s * 0.3, e.y - s * 0.28, s * 0.45, 3);
        api.emoji('🔒', e.x + s * 0.1, e.y + s * 0.1, s * 0.62);
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.6)'; api.rr(e.x - s * 0.42, e.y - s * 0.5, s * 0.84, s, 6); ctx.fill(); }
      } },
    macro: { name: 'Macro malveillante', em: '📜', hp: 4, size: 40, score: 260, col: '#CC6633', atk: 'macro', cd: [1.8, 2.6],
      say: ['Activer les macros ? Non.', 'Cliquez sur « Activer le contenu »', 'Facture_urgente.xlsm', 'Je suis tout à fait légitime.'],
      kill: ['Macro désactivée ✔', 'Bloquée par la politique', 'Fichier mis en quarantaine'], voice: 1.0, prop: '⚙️' },
    brute: { name: 'Tentative de force brute', em: '🔢', hp: 2, size: 34, score: 120, col: '#2F6FE0', atk: 'essai', cd: [1.4, 2.2], noChair: true, spin: 0,
      say: ['0000… 0001… 0002…', 'mot_de_passe1 ?', 'azerty123 ?', 'Essai n°48 213 !'],
      kill: ['Compte verrouillé ✔', 'Trop de tentatives', 'Blocage après 5 essais'], voice: 1.4 },
    popup: { name: 'Faux « support »', em: '🪟', hp: 5, size: 44, score: 320, col: '#E85D8E', atk: 'fenetre', cd: [2, 3], noChair: true,
      say: ['VOTRE PC EST INFECTÉ ! APPELEZ !', 'Cliquez ici pour nettoyer', 'Fenêtre : [OK] [OK] [OK]', 'Support officiel (non)'],
      kill: ['Fenêtre fermée ✔', 'Pop-up bloqué', 'Croix rouge : atteinte'], voice: 1.1 },
  },
  attacks: {
    verrou(e, api) { for (let i = -1; i <= 1; i++) cadenasShot(api, e.x + i * 10, e.y + 16, Math.PI / 2 + i * 0.35, 125, 0.6 + i * 0.12 + 0.12, 22); api.SFX.usb(); },
    macro(e, api) {
      api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.45, 165, '📜', 22, { spin: 4 });
      api.SFX.mail();
    },
    essai(e, api) {   // trois essais d'affilée, un peu décalés
      const a = api.aim(e.x, e.y);
      for (let k = 0; k < 3; k++) api.after(k * 0.2, () => { if (!e.dead) api.eShot(e.x, e.y + 12, a + (k - 1) * 0.08, 190, '🔢', 18); });
      api.SFX.ticket();
    },
    fenetre(e, api) {
      const a = api.aim(e.x, e.y);
      api.eShot(e.x, e.y + 14, a, 120, '🪟', 28, { homing: 0.6 });
      api.fan(e.x, e.y + 14, a, 2, 0.8, 150, '❌', 18);
      api.SFX.ring();
    },
  },
  patterns: {
    rafale(e, dt, api) {   // force brute : zigzag rapide qui s'arrête pour « essayer »
      if (e.y < (e.ty || 120)) { e.y += 200 * dt; return; }
      e.x += Math.sin(e.t * 4 + (e.ph || 0)) * 120 * dt;
      e.y += 20 * dt;
      if (e.t > (e.stay || 5) + 1) e.y += 200 * dt;
    },
  },
  killLines: ['Restauré depuis la sauvegarde ✔', 'Aucune rançon versée', 'Isolé et nettoyé', 'Journal d’incident : +1', 'Café froid : +1', 'Sauvegarde du mardi, merci !'],
  onUpdate(dt, api) {
    const bs = api.bullets, p = api.player;
    for (let i = 0; i < bs.length; i++) {
      const s = bs[i];
      if (s.lock && s.t > s.lock) {     // le cadenas se ferme : arrêt net, puis tir vers le technicien
        s.lock = null; s.frz = s.t + 0.75; s.vx = 0; s.vy = 0; s.em = '🔒'; s.spin = 0;
      }
      if (s.frz && s.t > s.frz) {
        s.frz = null; s.em = '🔐';
        const a = Math.atan2(p.y - s.y, p.x - s.x), sp = (s.sp || 160) * 1.25;
        s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp;
      }
      if (s.speedup && s.t > s.speedup) {   // compte à rebours : le temps s'accélère
        s.speedup = null; const f = 1.55; s.vx *= f; s.vy *= f;
      }
    }
    // « les sauvegardes, c'est la vie » : message positif à l'entrée en phase 3
    if (api.boss && api.boss.phase === 3 && !svShown) { svShown = 1; api.floater(240, 330, 'Les sauvegardes, c\'est la vie !', '#3DDC84', 17); }
    if (!api.boss) svShown = 0;
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    const brutes = (n, y0) => { for (let i = 0; i < n; i++) spawn('brute', 50 + i * (W - 100) / Math.max(1, n - 1), y0 - (i % 2) * 30, 'rafale', { ty: 110 + (i % 3) * 40, stay: 4, ph: i }); };
    const pair = (t, a, b, o) => { spawn(t, 120, -40, 'hover', Object.assign({ ty: a, stay: 7 }, o)); spawn(t, 360, -60, 'hover', { ty: b, stay: 7 }); };
    at(0.3, () => banner('SAMEDI 2H10', 'Cellule de crise : rançongiciel'));
    at(3, () => stream('brute', 6, 'L', 90, 0.28, 'swoop'));
    at(5.5, () => spawn('macro', 120, -40, 'hover', { ty: 160, stay: 6 }) && spawn('macro', 360, -40, 'hover', { ty: 190, stay: 6 }));
    at(8, () => line('stagiaire', 5, 'down', { vy: 130 }));
    at(10.5, () => spawn('fichier', 240, -50, 'hover', { ty: 150, stay: 8 }));
    at(13, () => brutes(5, -40));
    at(15.5, () => stream('urgent', 5, 'T', 0, 0.35, 'kamikaze'));
    at(18, () => { spawn('popup', 110, -40, 'hover', { ty: 160, stay: 7 }); spawn('popup', 370, -40, 'hover', { ty: 200, stay: 7, drop: 'weapon' }); });
    at(21, () => banner('2H40', 'Isoler le réseau. Garder son calme.'));
    at(23, () => { pair('macro', 150, 190); stream('brute', 6, 'R', 80, 0.25, 'swoop'); });
    at(26, () => { spawn('fichier', 120, -50, 'hover', { ty: 150, stay: 8 }); spawn('fichier', 360, -50, 'hover', { ty: 190, stay: 8 }); });
    at(29, () => vform('compta', 5, 'down', { vy: 120 }));
    at(32, () => brutes(6, -40));
    at(34.5, () => stream('commercial', 4, 'L', 110, 0.4, 'swoop'));
    at(37, () => { spawn('popup', 240, -40, 'hover', { ty: 150, stay: 7 }); stream('urgent', 5, 'T', 0, 0.3, 'kamikaze'); });
    at(40, () => { spawn('macro', 90, -40, 'hover', { ty: 160, stay: 6 }); spawn('macro', 240, -80, 'hover', { ty: 210, stay: 6, drop: 'battery' }); spawn('macro', 390, -40, 'hover', { ty: 160, stay: 6 }); });
    at(43, () => banner('3H12', 'Le café est froid. On le boit quand même.'));
    at(45, () => stream('brute', 8, 'L', 100, 0.22, 'swoop'));
    at(48, () => { spawn('fichier', 240, -50, 'hover', { ty: 150, stay: 9, drop: 'life' }); stream('stagiaire', 6, 'R', 90, 0.25, 'swoop'); });
    at(51, () => loopWave('compta', 4, 'L'));
    at(53, () => { spawn('popup', 100, -40, 'hover', { ty: 150, stay: 7 }); spawn('popup', 380, -40, 'hover', { ty: 190, stay: 7 }); brutes(4, -80); });
    at(56, () => spawn('manager', 240, -50, 'hover', { ty: 160, stay: 7, drop: 'weapon' }));
    at(58, () => stream('urgent', 7, 'T', 0, 0.28, 'kamikaze'));
    at(61, () => { spawn('fichier', 110, -50, 'hover', { ty: 150, stay: 8 }); spawn('fichier', 370, -50, 'hover', { ty: 190, stay: 8 }); stream('brute', 6, 'L', 70, 0.25, 'swoop'); });
    at(64, () => { pair('macro', 160, 200); line('stagiaire', 6, 'sine', { vy: 100 }); });
    at(67, () => banner('4H05', 'Restauration depuis la sauvegarde : en cours'));
    at(69, () => brutes(7, -40));
    at(72, () => { spawn('popup', 240, -40, 'hover', { ty: 150, stay: 7 }); spawn('popup', 110, -60, 'hover', { ty: 200, stay: 7 }); spawn('popup', 370, -60, 'hover', { ty: 200, stay: 7 }); });
    at(75, () => stream('commercial', 5, 'R', 90, 0.35, 'swoop'));
    at(78, () => { spawn('fichier', 240, -50, 'hover', { ty: 150, stay: 9, drop: 'bomb' }); stream('brute', 7, 'L', 120, 0.22, 'swoop'); });
    at(81, () => { loopWave('compta', 4, 'R'); stream('urgent', 6, 'T', 0, 0.3, 'kamikaze'); });
    at(84, () => { spawn('macro', 90, -40, 'hover', { ty: 150, stay: 6 }); spawn('macro', 390, -40, 'hover', { ty: 150, stay: 6 }); spawn('popup', 240, -60, 'hover', { ty: 200, stay: 6 }); });
    at(87, () => banner('5H30', 'Plus que quelques fichiers à restaurer'));
    at(88.5, () => { spawn('fichier', 120, -50, 'hover', { ty: 150, stay: 7 }); spawn('fichier', 360, -50, 'hover', { ty: 190, stay: 7 }); brutes(5, -40); });
    at(92, () => { pair('popup', 150, 190); stream('brute', 8, 'R', 90, 0.2, 'swoop'); });
    at(95, () => { spawn('macro', 130, -40, 'hover', { ty: 170, stay: 5 }); spawn('macro', 350, -40, 'hover', { ty: 170, stay: 5 }); stream('urgent', 6, 'T', 0, 0.3, 'kamikaze'); });
    at(97.5, () => line('stagiaire', 5, 'down', { vy: 140 }));
    // renforts de densité
    at(4.5, () => stream('urgent', 3, 'T', 0, 0.5, 'kamikaze'));
    at(16.5, () => stream('stagiaire', 5, 'R', 70, 0.3, 'swoop'));
    at(27.5, () => line('compta', 3, 'sine', { vy: 100 }));
    at(35.5, () => stream('stagiaire', 6, 'L', 70, 0.25, 'swoop'));
    at(46.5, () => stream('brute', 5, 'R', 60, 0.3, 'swoop'));
    at(55, () => stream('stagiaire', 5, 'L', 90, 0.28, 'swoop'));
    at(65.5, () => stream('brute', 6, 'L', 140, 0.25, 'swoop'));
    at(73.5, () => stream('stagiaire', 6, 'R', 80, 0.25, 'swoop'));
    at(82.5, () => line('compta', 4, 'sine', { vy: 95 }));
    at(90, () => stream('stagiaire', 6, 'L', 60, 0.25, 'swoop'));
    at(99, () => stream('brute', 5, 'R', 100, 0.3, 'swoop'));
  },
  warning: ['⚠ DEMANDE DE RANÇON : 02:00:00 ⚠', 'Le Cadenas verrouille tout'],
  boss: {
    name: 'LE CADENAS',
    quote: '« Payez, ou rien ne s\'ouvrira ! »',
    intro: ['LE CADENAS', 'Rançongiciel · compte à rebours : 02:00:00'],
    firstSay: 'Vos fichiers sont à moi. Bonjour.',
    hp: 740,
    y: 175,
    hit: { w: 88, top: 84, bottom: 74 },   // compact : il circule dans tout l'écran
    turrets: [[-76, 42], [76, 42]],
    mouthY: 10,
    draw(ctx, b, api) {   // le cadenas du rançongiciel : anse, corps doré, serrure-œil, chaînes, compte à rebours qui accélère
      const C = api.C, T = api.TAU, ph = b.phase, dying = b.dying > 0, t = b.t, rr = api.rr;
      ctx.fillStyle = 'rgba(40,40,40,.22)'; ctx.beginPath(); ctx.ellipse(10, 82, 80, 12, 0, 0, T); ctx.fill();
      for (const sd of [-1, 1]) {   // chaînes jusqu'aux maillons-tourelles
        for (let i = 0; i < 3; i++) { ctx.strokeStyle = '#8A8F99'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(sd * (50 + i * 9), 40 + Math.sin(t * 3 + i) * 2, 6, 4, i % 2 ? 0 : 1.2, 0, T); ctx.stroke(); }
        ctx.fillStyle = '#5A606B'; ctx.beginPath(); ctx.arc(sd * 76, 42, 13, 0, T); ctx.fill(); ctx.strokeStyle = '#C9CCD2'; ctx.lineWidth = 3; ctx.stroke();
      }
      const open = dying ? 18 : 0;   // l'anse (s'ouvre à la fin)
      ctx.strokeStyle = '#9AA0A8'; ctx.lineWidth = 13; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-32, -20); ctx.lineTo(-32, -50 - open); ctx.arc(0, -50 - open, 32, Math.PI, 0); ctx.lineTo(32, -20 - (dying ? 30 : 0)); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -50 - open, 34, Math.PI + 0.3, -0.6); ctx.stroke(); ctx.lineCap = 'butt';
      const gold = ph === 3 && !dying ? '#E0A030' : '#F2C230';
      ctx.fillStyle = gold; ctx.strokeStyle = '#A07A10'; ctx.lineWidth = 4; rr(-52, -24, 104, 96, 14); ctx.fill(); ctx.stroke();   // corps
      ctx.fillStyle = 'rgba(255,255,255,.3)'; rr(-46, -18, 12, 82, 6); ctx.fill();
      ctx.fillStyle = dying ? '#3B3B3B' : '#1C1F26'; ctx.beginPath(); ctx.arc(0, 10, 14, 0, T); ctx.fill(); ctx.fillRect(-5, 14, 10, 22);   // serrure
      if (!dying) { const lx = Math.sin(t * 2) * 4; ctx.fillStyle = ph === 3 ? '#FF3B3B' : '#FF8A3B'; ctx.beginPath(); ctx.arc(lx, 8, 4.5, 0, T); ctx.fill(); }   // l'œil dans la serrure
      const left = Math.max(0, 7200 - Math.floor(t * (ph === 1 ? 60 : ph === 2 ? 240 : 900)) % 7200), hh = String(Math.floor(left / 3600)).padStart(2, '0'), mm = String(Math.floor(left / 60) % 60).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
      ctx.fillStyle = '#1B1B1B'; rr(-40, 44, 80, 20, 4); ctx.fill();
      api.txt(dying ? 'DÉCHIFFRÉ ✔' : `${hh}:${mm}:${ss}`, 0, 54, 11, dying ? '#3DDC84' : Math.floor(t * 4) % 2 && ph === 3 ? '#FFD23F' : '#FF5A5A', { stroke: false });
      api.txt('RANÇON', 0, -12, 8, '#7A5A00', { stroke: false });
      if (ph >= 2 && !dying) for (let i = 0; i < 2; i++) api.emoji('💰', -60 + i * 120, -40 + Math.sin(t * 4 + i) * 4, 14);
      if (dying) api.emoji('💾', 0, -50, 22);
    },
    says: ['Vos fichiers sont verrouillés. Cordialement.', 'Payez avant la fin du compte à rebours !', "J'ai une extension à moi, regardez.", 'Je suis très, très méchant. Très.', 'Vous avez des sauvegardes ? Non ? …Si ?', 'Allô ? Mon compte à rebours est trop lent.', 'Même le café est chiffré ici.', 'Mes pirates sont en pause. Tant pis.'],
    phaseLines: [null, ['PHASE 2', 'Le Cadenas accélère le compte à rebours', 'Il reste PEU de temps !'], ['PHASE 3', 'Restauration en cours : 90 %', 'Ça va mal… pour moi ?!']],
    phases: [
      [{ type: 'custom', fn: chiffrement, cd: 2.4 },
       { type: 'fan', em: '🔒', n: 5, spread: 0.9, speed: 165, size: 22, aimed: true, cd: 1.5 },
       { type: 'custom', fn: compteARebours, cd: 2.4 }],
      [{ type: 'custom', fn: chiffrement, cd: 2.0 },
       { type: 'custom', fn: compteARebours, cd: 2.0 },
       { type: 'fan', em: '📜', n: 7, spread: 1.2, speed: 175, aimed: true, cd: 1.3 },
       { type: 'summon', enemy: 'brute', pattern: 'kamikaze', offsets: [-100, 100], cd: 1.5 },
       { type: 'rain', em: '🔢', n: 9, speed: 155, cd: 1.7 }],
      [{ type: 'beam', label: 'CHIFFREMENT EN COURS', em: '🔒', say: 'CHIFFREMENT EN COURS… 99 %', cd: 1.2 },
       { type: 'custom', fn: chiffrement, cd: 1.7 },
       { type: 'custom', fn: sauvegarde, cd: 1.0 },
       { type: 'custom', fn: compteARebours, cd: 1.8 },
       { type: 'spiral', em: '🔢', dur: 1.8, rate: 0.07, arms: 3, speed: 150, cd: 1.8 },
       { type: 'fan', em: '🔥', n: 9, spread: 1.5, speed: 185, aimed: true, cd: 1.2 }],
    ],
    summon: { type: 'macro', from: 2, every: [9, 6], pattern: ['down', 'sine'], offsets: [-110, 110] },
    deathSay: 'Mes fichiers… restaurés ?! Mais… la sauvegarde ?!',
    clear: ['SYSTÈME RESTAURÉ ✔', 'Les sauvegardes, c’est la vie. Café chaud : 6h02.'],
    bonus: 40000,
  },
  report: {
    headline: 'Samedi 6h02 : tout est restauré ! 💾',
    rows: [['Rançon versée', '0 €'], ['Fichiers restaurés', 'Tous (merci les sauvegardes)'], ['Café de la nuit', 'Froid, mais bu']],
    stars: 5,
    quote: '« Les sauvegardes, c’est la vie. »',
  },
});
