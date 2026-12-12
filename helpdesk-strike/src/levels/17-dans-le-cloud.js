/* Niveau 17 — Dans le cloud : la synchro infinie */
/* Attaque originale « CONFLIT DE SYNCHRO » : deux versions du même fichier, qui se séparent en deux en cours de route */
function conflitSynchro(b, api) {
  for (let i = 0; i < 4; i++) {
    const s = api.eShot(b.x + (i - 1.5) * 52, b.y + 50, Math.PI / 2 + (i - 1.5) * 0.12, 120, '📄', 22);
    s.split = 0.75 + i * 0.12;
  }
  api.SFX.mail(); api.bossSay('Conflit : quelle version garder ?');
  return 2.4;
}
/* Attaque originale « ESPACE PLEIN » : une jauge de dossiers tombe en pluie, avec toujours deux couloirs libres */
function pluieDossiers(b, api) {
  const n = 11, c1 = 1 + Math.floor(api.rand(0, 4)), c2 = 6 + Math.floor(api.rand(0, 4));
  for (let i = 0; i < n; i++) {
    if (Math.abs(i - c1) <= 0 || Math.abs(i - c2) <= 0 || i === c1 + 1 || i === c2 + 1) continue;
    api.eShot(24 + i * 43 + api.rand(-4, 4), -10 - (i % 3) * 22, Math.PI / 2, 145, '📁', 22);
  }
  api.SFX.whoosh(); api.bossSay('Espace plein : ' + Math.floor(api.rand(96, 100)) + ' %');
  return 2.0;
}
/* caption painted flat on the room floor (stays sharp under the relief of the furniture), with a light outline */
function floorLabel(h, s, x, y, col, size = 9) {
  const g = h.floorG; g.save(); g.font = '800 ' + size + 'px ' + h.F_UI; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
HDS.registerLevel({
  id: 17,
  name: 'Dans le cloud : la synchro infinie',
  clock: { day: 'VEN', from: 9 * 60, to: 16 * 60 + 45 },
  bossAt: 99,
  panic: {
    lines: ["Mon fichier n'est plus synchronisé !", "J'ai 47 copies de mon tableau !", 'Quelle version est la bonne ?', "Il dit « espace plein » !", "J'ai oublié mon mot de passe !", 'Mes documents sont dans les nuages !'],
    rings: ['bell', 'desk', 'mobile', 'notif', 'vibrate', 'dtmf', 'busy', 'hold'],
  },
  scrollSpeed: 62,
  bg: {
    floorType: 'ciel',   // sol réel (voir FLOORS dans engine.html)
    floor: '#F3F8FF', floorAlt: '#E8F1FC',
    corridor: '#FFFFFF', line: '#9FC1FF',
    plan: [['ile', 'nuage'], ['jauge', 'ile'], ['nuage', 'sync'], ['ile', 'jauge'], ['sync', 'ile'], ['nuage', 'jauge']],
    props: {
      ile(g, x, y, h) {
        g.fillStyle = 'rgba(51,51,51,.08)'; h.rr(x + 4, y + 20, 176, 190, 12); g.fill();
        g.fillStyle = '#fff'; for (const c of [[40, 160, 38], [88, 150, 50], [138, 160, 38], [64, 176, 34], [116, 176, 34]]) { g.beginPath(); g.arc(x + c[0], y + c[1], c[2], 0, h.TAU); g.fill(); }
        g.strokeStyle = '#C6DAF5'; g.lineWidth = 2; g.stroke();
        h.rack(x + 46, y + 54, 40, 92); h.rack(x + 92, y + 54, 40, 92); h.plant(x + 30, y + 150, 0.9); h.chair(x + 146, y + 150, -0.5);
        h.label('ÎLOT DE DONNÉES', x + 88, y + 30, h.C.prune, 10);
      },
      nuage(g, x, y, h) {
        g.fillStyle = '#fff';
        for (const c of [[44, 120, 36], [88, 100, 50], [136, 122, 38], [66, 146, 32], [112, 148, 32]]) { g.beginPath(); g.arc(x + c[0], y + c[1], c[2], 0, h.TAU); g.fill(); }
        g.strokeStyle = '#C6DAF5'; g.lineWidth = 2; g.stroke();
        h.em('☁️', x + 40, y + 52, 34); h.em('☁️', x + 138, y + 70, 26);
        h.em('📁', x + 70, y + 125, 22); h.em('📁', x + 108, y + 132, 22);
        h.label('MON DRIVE (privé)', x + 88, y + 180, h.C.prune, 9);
      },
      jauge(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'ESPACE DE STOCKAGE', col: h.C.prune });
        g.fillStyle = '#F4F4F6'; h.rr(x + 12, y + 50, 152, 80, 4); g.fill();   // whiteboard with the gauges
        h.desk(x + 49, y + 140, false);
        g.fillStyle = '#E8EEF8'; h.rr(x + 18, y + 60, 140, 22, 8); g.fill();
        g.fillStyle = h.C.rose; h.rr(x + 18, y + 60, 138, 22, 8); g.fill();
        h.label('99,9 % utilisé', x + 88, y + 71, '#fff', 10);
        g.fillStyle = '#E8EEF8'; h.rr(x + 18, y + 98, 140, 22, 8); g.fill();
        g.fillStyle = '#FBC303'; h.rr(x + 18, y + 98, 120, 22, 8); g.fill();
        h.label('corbeille : 85 %', x + 88, y + 109, h.C.texte, 10);
        h.em('⚠️', x + 150, y + 150, 22);
        floorLabel(h, '« Espace plein »', x + 88, y + 38, h.C.rose, 11);
      },
      sync(g, x, y, h) {
        h.room(x, y, { floor: 'carpet', name: 'SYNCHRONISATION…', col: h.C.prune, door: x < 200 ? 'r' : 'l' });
        h.table(x + 40, y + 110, 60, 56, 'rect'); h.chair(x + 40, y + 150, 0); h.plant(x + 150, y + 190, 0.9);
        h.em('💻', x + 36, y + 110, 34); h.em('☁️', x + 140, y + 110, 38);
        h.em('🔄', x + 88, y + 80, 24); h.em('🔃', x + 88, y + 130, 24);
        floorLabel(h, '1 fichier sur 14 872', x + 88, y + 176, h.C.texte, 9);
        floorLabel(h, '(copie 47)', x + 88, y + 192, h.C.rose, 9);
      },
    },
    signs: [['SYNCHRO EN COURS…', 130, '#2F6FE0'], ['CONFLIT DE FICHIERS', 540, '#CC3366'], ['ESPACE PLEIN', 960], ['(copie 47)', 1260, '#CC3366']],
  },
  music: {   // ambient planant (composition originale)
    bpm: 70, swing: 0,
    lead: HDS.api.N(`. . . . . . . . A4 . . . . . . .
                     F#4 . . . . . . . . . . . E4 . . .
                     . . . . . . . . . . . . D5 . . .
                     B4 . . . . . . . A4 . . . . . . .
                     . . . . . . . . E5 . . . . . . .
                     D5 . . . . . . . . . . . C#5 . . .
                     . . . . A4 . . . . . . . . . . .
                     . . . . . . . . . . . . . . . .`),
    bass: HDS.api.N(`D2 . . . . . . . . . . . . . . .
                     D2 . . . . . . . . . . . . . . .
                     B1 . . . . . . . . . . . . . . .
                     B1 . . . . . . . . . . . . . . .
                     G1 . . . . . . . . . . . . . . .
                     G1 . . . . . . . . . . . . . . .
                     A1 . . . . . . . . . . . . . . .
                     A1 . . . . . . . . . . . . . . .`),
    arp: HDS.api.N(`. . . . . . . . . . . . . . . . . . . . . . E5 . . . . . . . . . . . . . . . . . . . . . . . . . . F#5 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . B5 . . . . . . . . . . . . . . . . . . . . . . A5 . . . . . . . . . . . . . .`),
    chords: HDS.api.Ch(`D3+A3+E4+F#4 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . B2+F#3+D4+A4 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . G2+D3+A3+B3 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . A2+E3+C#4+E4 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . . . . . . . . . . . . . h .`),
    leadType: 'sine', leadVol: 0.18, bassType: 'sine', bassVol: 0.32, arpType: 'triangle', arpVol: 0.04, padType: 'sine', padVol: 0.012,
  },
  bossMusic: {
    bpm: 184, swing: 0,
    lead: HDS.api.N(`D6 . D6 . A5 . D6 . F6 . E6 . D6 . C6 .   Bb5 . Bb5 . F5 . Bb5 . D6 . C6 . Bb5 . A5 .
             G5 . G5 . D5 . G5 . Bb5 . A5 . G5 . F5 .   A5 . C#6 . E6 . A6 . G6 . E6 . C#6 . . .`),
    bass: HDS.api.riff(['D2', 'Bb1', 'G1', 'A1'], [0, 0, 12, 0, 0, 12, 0, 12]),
    arp: null,
    drums: HDS.api.Dr(`kh . h . sh . hk h kh . h k sh . hk hk`),
    leadType: 'square', leadVol: 0.07, bassType: 'sawtooth', bassVol: 0.14, arpType: 'square', arpVol: 0.03,
  },
  enemies: {
    copie: { name: 'Le fichier en double', em: '📄', hp: 3, size: 44, score: 200, col: '#2F6FE0', atk: 'duplique', cd: [1.8, 2.6], noChair: true, voice: 1.1,
      say: ['(copie 47)', 'Rapport_final_v2_FINAL (copie)', 'Je suis l’original ! Non, moi.', 'Je me suis dupliqué.'],
      kill: ['Doublon supprimé', '(copie 47) → corbeille', 'Une copie de moins'],
      onDeath(e, api) { api.spawn('clone', e.x - 22, e.y, 'down', { vy: 120 }); api.spawn('clone', e.x + 22, e.y, 'down', { vy: 135 }); },
      draw(ctx, e, api) {
        const s = e.d.size;
        ctx.fillStyle = 'rgba(51,51,51,.15)'; ctx.beginPath(); ctx.ellipse(e.x + 10, e.y + 22, s * 0.4, 8, 0, 0, api.TAU); ctx.fill();
        for (let i = 2; i >= 0; i--) {
          const ox = i * 5, oy = -i * 4;
          ctx.fillStyle = i ? '#EAF0FB' : '#fff'; ctx.strokeStyle = e.d.col; ctx.lineWidth = 2;
          api.rr(e.x - s * 0.34 + ox, e.y - s * 0.46 + oy, s * 0.68, s * 0.9, 4); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = e.d.col; ctx.fillRect(e.x - s * 0.24, e.y - s * 0.3, s * 0.4, 3); ctx.fillRect(e.x - s * 0.24, e.y - s * 0.18, s * 0.34, 3);
        api.txt('(copie ' + (2 + Math.floor(e.t * 3) % 98) + ')', e.x, e.y + 8, 8, '#CC3366', { align: 'center' });
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.6)'; api.rr(e.x - s * 0.34, e.y - s * 0.46, s * 0.68, s * 0.9, 4); ctx.fill(); }
      } },
    clone: { name: 'Une copie', em: '📃', hp: 1, size: 30, score: 40, col: '#9FC1FF', atk: null, noChair: true, voice: 1.4, say: ['(copie)'], sayChance: 0.1, kill: ['Doublon supprimé'] },
    conflit: { name: 'Le conflit de synchro', em: '⚔️', hp: 5, size: 44, score: 300, col: '#CC3366', atk: 'conflit', cd: [2, 2.8], voice: 0.8,
      say: ['Conflit : quelle version ?', 'Garder les deux ? (non)', 'Version locale ou distante ?', 'Fichier modifié des deux côtés.'],
      kill: ['Conflit résolu', 'Fusion réussie !', 'Version gardée : la bonne'], prop: '🔃' },
    mdp: { name: 'Le mot de passe oublié', em: '🔑', hp: 2, size: 36, score: 130, col: '#FBC303', atk: 'mdp', cd: [2.2, 3.0], voice: 1.3, spin: 2,
      say: ['Mot de passe oublié ?', 'Au moins 12 caractères.', 'Doit contenir un symbole.', 'Ce mot de passe a déjà servi.'],
      kill: ['Mot de passe réinitialisé', 'Lien envoyé par mail', 'Accès restauré'] },
    quota: { name: 'Le quota', em: '💽', hp: 10, size: 50, score: 550, col: '#973A73', atk: 'quota', cd: [2.2, 3.0], tough: true, noChair: true, voice: 0.7,
      say: ['Quota presque atteint.', 'Espace restant : 0 octet.', 'Pensez à vider la corbeille.', 'Votre stockage est plein à 100 %.'],
      kill: ['Espace libéré ✔', 'Corbeille vidée', '+2 Go (miracle)'],
      draw(ctx, e, api) {
        const s = e.d.size, pr = 0.5 + 0.5 * (1 - e.hp / e.maxHp);
        ctx.fillStyle = 'rgba(51,51,51,.15)'; ctx.beginPath(); ctx.ellipse(e.x + 10, e.y + 22, s * 0.5, 9, 0, 0, api.TAU); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.strokeStyle = e.d.col; ctx.lineWidth = 3; api.rr(e.x - s * 0.5, e.y - s * 0.42, s, s * 0.84, 10); ctx.fill(); ctx.stroke();
        api.emoji('💽', e.x, e.y - 6, s * 0.5);
        ctx.fillStyle = '#E8EEF8'; api.rr(e.x - s * 0.4, e.y + s * 0.2, s * 0.8, 7, 3); ctx.fill();
        ctx.fillStyle = pr > 0.85 ? '#FF3B3B' : e.d.col; api.rr(e.x - s * 0.4, e.y + s * 0.2, s * 0.8 * pr, 7, 3); ctx.fill();
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.6)'; api.rr(e.x - s * 0.5, e.y - s * 0.42, s, s * 0.84, 10); ctx.fill(); }
      } },
    orage: { name: 'Le petit nuage', em: '🌧️', hp: 3, size: 42, score: 170, col: '#6A8FBF', atk: 'goutte', cd: [1.6, 2.4], noChair: true, voice: 0.9,
      say: ['Je pleus des dossiers.', 'Chargement… des nuages.', 'Orage de fichiers prévu.'],
      kill: ['Nuage dissipé', 'Éclaircie !', 'Ciel dégagé'] },
  },
  attacks: {
    duplique(e, api) { api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 2, 0.3, 160, '📄', 20); api.fan(e.x, e.y + 14, Math.PI / 2, 3, 1.0, 130, '📄', 18); api.SFX.mail(); },
    conflit(e, api) {
      const a = api.aim(e.x, e.y);
      for (const d of [-0.3, 0.3]) { const s = api.eShot(e.x, e.y + 12, a + d, 150, '⚔️', 20); s.split = 0.5; }
      api.SFX.ticket();
    },
    mdp(e, api) { api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 140, '🔑', 20, { homing: 1.4 }); api.SFX.usb(); },
    quota(e, api) { for (let i = 0; i < 10; i++) api.eShot(e.x, e.y, i / 10 * api.TAU + e.t, 110, '💾', 18); api.fan(e.x, e.y + 14, api.aim(e.x, e.y), 3, 0.4, 175, '💽', 20); api.SFX.printer(); },
    goutte(e, api) { api.fan(e.x, e.y + 12, Math.PI / 2, 3, 0.5, 150, '📁', 18); api.SFX.whoosh(); },
  },
  killLines: ['Synchronisé ✔', 'Fichier récupéré', 'Corbeille vidée', 'Version la plus récente ✔', 'Sauvegarde OK', 'Espace libéré'],
  onUpdate(dt, api) {
    const bs = api.bullets, n = bs.length;
    for (let i = 0; i < n; i++) {
      const s = bs[i];
      if (s.split && s.t > s.split && !s.dead) {          // conflit : la version se sépare en deux
        s.dead = true;
        const sp = Math.hypot(s.vx, s.vy) || 120, a = Math.atan2(s.vy, s.vx);
        for (const d of [-0.45, 0.45]) { const c = api.eShot(s.x, s.y, 0, 1, '📄', 20); c.vx = Math.cos(a + d) * sp; c.vy = Math.sin(a + d) * sp; }
      }
    }
  },
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('VENDREDI 9H00', 'Niveau 17 — Dans le cloud'));
    at(2.5, () => { stream('mdp', 5, 'L', 90, 0.3, 'swoop'); line('stagiaire', 4, 'down', { vy: 130 }); });
    at(5,   () => { spawn('copie', 120, -40, 'hover', { ty: 150, stay: 6 }); spawn('copie', 360, -40, 'hover', { ty: 180, stay: 6 }); });
    at(8,   () => { stream('orage', 4, 'R', 110, 0.5, 'swoop'); stream('mdp', 4, 'L', 190, 0.35, 'swoop'); });
    at(11,  () => { spawn('conflit', 140, -50, 'hover', { ty: 170, stay: 6 }); spawn('conflit', 340, -50, 'hover', { ty: 150, stay: 6, drop: 'weapon' }); });
    at(14,  () => { stream('urgent', 6, 'T', 0, 0.35, 'kamikaze'); line('mdp', 4, 'sine', { vy: 95 }); });
    at(17,  () => { for (let i = 0; i < 4; i++) spawn('orage', 70 + i * 110, -40 - (i % 2) * 40, 'hover', { ty: 130 + (i % 2) * 50, stay: 6 }); });
    at(19,  () => banner('9H40', '« Mon fichier a disparu du cloud ! »'));
    at(21,  () => { spawn('quota', 240, -60, 'hover', { ty: 160, stay: 8 }); stream('mdp', 5, 'R', 100, 0.3, 'swoop'); });
    at(25,  () => { vform('copie', 5, 'down', { vy: 105 }); stream('stagiaire', 6, 'L', 80, 0.25, 'swoop'); });
    at(29,  () => { spawn('conflit', 100, -50, 'hover', { ty: 160, stay: 6 }); spawn('conflit', 240, -90, 'hover', { ty: 210, stay: 6 }); spawn('conflit', 380, -50, 'hover', { ty: 160, stay: 6 }); });
    at(32,  () => loopWave('mdp', 5, 'L'));
    at(35,  () => { stream('urgent', 8, 'T', 0, 0.3, 'kamikaze'); stream('orage', 3, 'L', 90, 0.6, 'swoop'); });
    at(38,  () => { spawn('quota', 120, -60, 'hover', { ty: 150, stay: 8, drop: 'coffee' }); spawn('quota', 360, -60, 'hover', { ty: 190, stay: 8 }); });
    at(41,  () => banner('11H15', 'Synchronisation : 1 fichier sur 14 872'));
    at(43,  () => { line('copie', 5, 'sine', { vy: 90 }); stream('mdp', 5, 'R', 70, 0.28, 'swoop'); });
    at(47,  () => { for (let i = 0; i < 5; i++) spawn('orage', 50 + i * 95, -40 - (i % 2) * 50, 'hover', { ty: 130 + (i % 2) * 45, stay: 6 }); });
    at(50,  () => { spawn('conflit', 130, -50, 'hover', { ty: 170, stay: 7, drop: 'life' }); spawn('conflit', 350, -50, 'hover', { ty: 170, stay: 7 }); stream('stagiaire', 6, 'R', 90, 0.25, 'swoop'); });
    at(54,  () => { loopWave('mdp', 5, 'R'); loopWave('mdp', 5, 'L'); });
    at(57,  () => { spawn('quota', 240, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }); stream('copie', 3, 'L', 200, 0.7, 'swoop'); });
    at(61,  () => { stream('urgent', 8, 'T', 0, 0.3, 'kamikaze'); vform('mdp', 7, 'down', { vy: 115 }); });
    at(64,  () => banner('14H00', 'Le cloud est « temporairement indisponible »'));
    at(66,  () => { for (let i = 0; i < 4; i++) spawn('copie', 70 + i * 110, -40 - (i % 2) * 40, 'hover', { ty: 140 + (i % 2) * 50, stay: 6 }); });
    at(70,  () => { spawn('quota', 110, -60, 'hover', { ty: 150, stay: 8 }); spawn('quota', 370, -60, 'hover', { ty: 190, stay: 8, drop: 'bomb' }); stream('mdp', 5, 'L', 90, 0.28, 'swoop'); });
    at(74,  () => { for (let i = 0; i < 5; i++) spawn('conflit', 60 + i * 90, -40 - (i % 2) * 50, 'hover', { ty: 140 + (i % 2) * 45, stay: 6 }); });
    at(78,  () => { stream('orage', 4, 'R', 100, 0.45, 'swoop'); stream('orage', 4, 'L', 180, 0.45, 'swoop'); });
    at(81,  () => { stream('urgent', 8, 'T', 0, 0.28, 'kamikaze'); line('copie', 5, 'sine', { vy: 95 }); });
    at(84,  () => banner('16H30', 'Dernière synchro avant le week-end'));
    at(86,  () => { spawn('quota', 240, -60, 'hover', { ty: 160, stay: 7 }); loopWave('mdp', 5, 'L'); loopWave('mdp', 5, 'R'); });
    at(90,  () => { spawn('conflit', 100, -50, 'hover', { ty: 160, stay: 6 }); spawn('conflit', 380, -50, 'hover', { ty: 160, stay: 6 }); stream('stagiaire', 7, 'R', 90, 0.22, 'swoop'); });
    at(94,  () => { stream('mdp', 6, 'L', 100, 0.25, 'swoop'); stream('orage', 4, 'R', 170, 0.4, 'swoop'); });
    at(97,  () => line('stagiaire', 5, 'down', { vy: 140 }));
    // renforts de densité
    at(4,   () => stream('urgent', 4, 'T', 0, 0.45, 'kamikaze'));
    at(9.5, () => line('stagiaire', 5, 'down', { vy: 135 }));
    at(15.5, () => stream('mdp', 4, 'R', 140, 0.35, 'swoop'));
    at(23,  () => stream('urgent', 5, 'T', 0, 0.4, 'kamikaze'));
    at(27,  () => line('mdp', 5, 'sine', { vy: 100 }));
    at(33.5, () => stream('stagiaire', 6, 'R', 70, 0.25, 'swoop'));
    at(40,  () => line('stagiaire', 6, 'down', { vy: 140 }));
    at(45,  () => stream('urgent', 6, 'T', 0, 0.35, 'kamikaze'));
    at(52,  () => line('mdp', 5, 'sine', { vy: 95 }));
    at(59,  () => stream('stagiaire', 7, 'L', 80, 0.22, 'swoop'));
    at(67.5, () => stream('mdp', 5, 'R', 120, 0.3, 'swoop'));
    at(72.5, () => line('stagiaire', 6, 'down', { vy: 145 }));
    at(76,  () => stream('urgent', 6, 'T', 0, 0.35, 'kamikaze'));
    at(83,  () => stream('stagiaire', 7, 'L', 100, 0.22, 'swoop'));
    at(88,  () => line('mdp', 5, 'sine', { vy: 100 }));
    at(92,  () => stream('urgent', 6, 'T', 0, 0.3, 'kamikaze'));
    at(98,  () => stream('stagiaire', 5, 'R', 90, 0.25, 'swoop'));
  },
  warning: ['⚠ ORAGE DE DONNÉES ⚠', 'Un énorme nuage sombre ne veut plus synchroniser'],
  boss: {
    name: 'LE NUAGE',
    quote: '« Je ne synchronise pas. »',
    intro: ['LE NUAGE', 'Statut : synchronisation en attente (depuis 2019)'],
    firstSay: 'Synchronisation… en attente.',
    hp: 740,
    y: 165,
    hit: { w: 92, top: 56, bottom: 58 },   // compact : il circule dans tout l'écran
    turrets: [[-78, 36], [78, 36]],
    mouthY: 30,
    sway: 0.9,
    draw(ctx, b, api) {   // le nuage : gros cumulus endormi, flèches de synchro qui tournent dans le vide, pluie de fichiers, orage
      const C = api.C, T = api.TAU, ph = b.phase, dying = b.dying > 0, t = b.t, rr = api.rr;
      ctx.fillStyle = 'rgba(40,40,40,.18)'; ctx.beginPath(); ctx.ellipse(10, 82, 88, 12, 0, 0, T); ctx.fill();
      if (ph >= 2 && !dying) for (let i = 0; i < 6; i++) {   // pluie de fichiers (phase 2) / grêle (phase 3)
        const k = (t * (0.7 + ph * 0.3) + i / 6) % 1;
        ctx.globalAlpha = 1 - k; api.emoji(ph === 3 ? '📁' : '📄', -60 + i * 24, 40 + k * 40, 12); ctx.globalAlpha = 1;
      }
      const col = dying ? '#E8F4FF' : ph === 3 ? '#7E8796' : ph === 2 ? '#C9D3E0' : '#F4F8FC';
      const puff = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y + Math.sin(t * 1.5 + x) * 1.5, r, 0, T); ctx.fill(); };
      ctx.fillStyle = 'rgba(0,0,0,.08)'; for (const [x, y, r] of [[-56, 14, 30], [-20, -14, 40], [24, -10, 38], [60, 14, 30], [0, 22, 34]]) puff(x + 3, y + 5, r);
      ctx.fillStyle = col; for (const [x, y, r] of [[-56, 14, 30], [-20, -14, 40], [24, -10, 38], [60, 14, 30], [0, 22, 34]]) puff(x, y, r);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; puff(-26, -26, 16);
      for (const sd of [-1, 1]) { ctx.fillStyle = col; puff(sd * 78, 36, 14); ctx.strokeStyle = 'rgba(80,90,110,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sd * 78, 36, 14, 0, T); ctx.stroke(); }   // petits nuages-tourelles
      const eyeY = 2;   // visage
      ctx.strokeStyle = '#3B4252'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      if (dying) { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 18, eyeY, 6, 0.2, Math.PI - 0.2); ctx.stroke(); } }
      else if (ph === 1) { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 18 - 7, eyeY); ctx.lineTo(sd * 18 + 7, eyeY); ctx.stroke(); } }   // yeux mi-clos
      else { ctx.fillStyle = '#3B4252'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 18, eyeY, 4, 0, T); ctx.fill(); ctx.beginPath(); ctx.moveTo(sd * 18 - 8, eyeY - 9 + (ph === 3 ? sd * 3 : 0)); ctx.lineTo(sd * 18 + 8, eyeY - 9 - (ph === 3 ? sd * 3 : 0)); ctx.stroke(); } }
      ctx.beginPath(); ph === 3 && !dying ? ctx.arc(0, 22, 8, Math.PI + 0.3, -0.3) : ctx.arc(0, 16, 7, 0.3, Math.PI - 0.3); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.save(); ctx.translate(46, -38); ctx.rotate(dying ? 0 : t * (1 + ph));   // les flèches de synchro
      ctx.strokeStyle = dying ? '#3DDC84' : C.prune; ctx.lineWidth = 4;
      for (const a0 of [0, Math.PI]) { ctx.beginPath(); ctx.arc(0, 0, 12, a0 + 0.3, a0 + 2.6); ctx.stroke(); const ax = Math.cos(a0 + 2.6) * 12, ay = Math.sin(a0 + 2.6) * 12; ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(ax, ay, 3.5, 0, T); ctx.fill(); }
      ctx.restore();
      api.txt(dying ? 'SYNCHRONISÉ ✔' : 'en attente…', 0, 46, 8, dying ? '#2E7D4F' : '#5A6170', { stroke: false });
      if (ph === 3 && !dying && Math.floor(t * 6) % 4 === 0) api.emoji('⚡', -40 + (Math.floor(t * 3) % 3) * 40, 52, 22);
    },
    says: ['Synchronisation en attente…', 'Je garde vos fichiers. Tous. Pour toujours.', "Connexion expirée. Reconnectez-vous.", 'Votre espace est plein. Achetez-en plus.',
      'Quelle version ? Je ne sais plus non plus.', 'Je suis le cloud. Je suis partout. Sauf ici.', 'Dernière synchro : jamais.', 'Mot de passe incorrect. Essayez le précédent.'],
    phaseLines: [null, ['PHASE 2', 'Le ciel se couvre. Gros conflit de versions.', 'Version locale ou distante ?'],
      ['PHASE 3', 'Espace plein : 100 %', 'Orage de dossiers sur le serveur !']],
    phases: [
      [{ type: 'custom', fn: pluieDossiers, cd: 1.6 },
       { type: 'fan', em: '☁️', n: 5, spread: 1.0, speed: 175, size: 24, aimed: true, cd: 1.3 },
       { type: 'custom', fn: conflitSynchro, cd: 1.8 },
       { type: 'ring', em: '📄', n: 14, speed: 115, cd: 1.5 }],
      [{ type: 'custom', fn: conflitSynchro, cd: 1.5 },
       { type: 'spiral', em: '🔄', dur: 1.6, rate: 0.075, arms: 2, speed: 150, cd: 1.7 },
       { type: 'custom', fn: pluieDossiers, cd: 1.4 },
       { type: 'fan', em: '🔑', n: 7, spread: 1.3, speed: 180, aimed: true, cd: 1.2 },
       { type: 'summon', enemy: 'mdp', pattern: 'kamikaze', offsets: [-100, 100], cd: 1.4 },
       { type: 'ring', em: '💾', n: 16, speed: 130, from: 'turrets', cd: 1.3 }],
      [{ type: 'beam', label: 'ESPACE PLEIN : 100 %', em: '⚡', say: 'ESPACE PLEIN. SYNCHRO IMPOSSIBLE.', cd: 1.0 },
       { type: 'custom', fn: pluieDossiers, cd: 1.3 },
       { type: 'custom', fn: conflitSynchro, cd: 1.3 },
       { type: 'spiral', em: '🔄', dur: 2, rate: 0.06, arms: 3, speed: 160, cd: 1.6 },
       { type: 'fan', em: '📁', n: 11, spread: 1.7, speed: 190, size: 20, aimed: true, cd: 1.1 },
       { type: 'ring', em: '💽', n: 20, speed: 140, cd: 1.2 }],
    ],
    summon: { type: 'copie', from: 2, every: [8, 5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Synchronisation… terminée ? Enfin…',
    clear: ['SYNCHRO TERMINÉE ✔', 'Tous les fichiers sont sur la dernière version. Presque.'],
    bonus: 35000,
  },
  report: {
    headline: 'Vendredi 17h : tout est synchronisé ! ☁️',
    rows: [['Fichiers synchronisés', '14 872 sur 14 872'], ['Copies supprimées', '(copie 47) comprise'], ['Mots de passe oubliés', '12 (réinitialisés)']],
    stars: 4,
    quote: '« Le cloud, c’est juste l’ordinateur de quelqu’un d’autre. »',
  },
});
