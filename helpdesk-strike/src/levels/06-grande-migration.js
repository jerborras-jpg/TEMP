/* Niveau 6 — Jeudi 8h : la grande migration (nouvel OS + nouvelle messagerie) */
HDS.registerLevel({
  id: 6,
  name: 'Jeudi 8h : la grande migration',
  clock: { day: 'JEU', from: 8 * 60, to: 12 * 60 },
  bossAt: 90,
  // panic before the boss: phones and shouting users (voices)
  panic: {
    lines: ["Où sont passés mes fichiers ?!", "Mon raccourci a disparu !", "C'était mieux avant !", "Le serveur ne répond plus !", "On migre aujourd'hui ? Personne m'a prévenu !", "Mon dossier « Divers 2 » a disparu !"],
    rings: ["desk", "bell", "notif", "fax", "busy"],
  },
  scrollSpeed: 52,
  bg: {
    floor: '#FAF5F7', floorAlt: '#F3E5EE',
    plan: [['bureau', '_'], ['i', 'cartons'], ['checklist', 'i'], ['_', 'baie'], ['bureau', 'disquettes'], ['c', 'checklist']],
    signs: [['MIGRATION EN COURS', 110], ['NE PAS ÉTEINDRE', 560, '#CC3366'], ['VERSION 2.0 →', 1010], ['« ÇA VA ALLER »', 1270, '#CC3366']],
    props: {
      // Le poste de test : grand écran mural avec le nouveau bureau… sans icônes ni bouton Démarrer
      bureau(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'carpet', name: 'POSTE DE TEST', col: h.C.prune });
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 18, y + 24, 144, 116);
        g.fillStyle = '#2B2F36'; h.rr(x + 12, y + 18, 152, 120, 6); g.fill();                              // écran mural
        g.fillStyle = '#DCEBFA'; g.fillRect(x + 18, y + 24, 140, 96);
        g.strokeStyle = '#9DB7D6'; g.lineWidth = 1.5; g.setLineDash([4, 3]);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { h.rr(x + 28 + c * 32, y + 30 + r * 30, 20, 20, 4); g.stroke(); }
        g.setLineDash([]);
        h.label('?', x + 38, y + 40, '#9DB7D6', 12); h.label('?', x + 134, y + 100, '#9DB7D6', 12);
        g.fillStyle = '#B9CBE0'; g.fillRect(x + 18, y + 120, 140, 12);
        h.label('(où est Démarrer ?)', x + 88, y + 126, '#973A73', 9);
        h.desk(x + 49, y + 148, false);
        h.label('DÉPART VERS LE NOUVEL OS', x + 88, y + 228, h.C.prune, 9);
      },
      // Les cartons de l'ancien matériel, sur palette, avec le transpalette
      cartons(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'vinyl');
        const plate = (t, px, py, col = '#3B3F48', sz = 10) => { g.font = `800 ${sz}px ${h.F_UI}`; const tw = g.measureText(t).width + 14; g.fillStyle = col; h.rr(px - tw / 2, py - sz * 0.8, tw, sz * 1.6, 3); g.fill(); h.label(t, px, py, '#fff', sz); };
        plate('CARTONS : ANCIEN MATOS', x + 88, y + 24, h.C.prune, 9);
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 11, y + 87, 166, 112);
        g.fillStyle = '#B48A5A'; g.fillRect(x + 8, y + 84, 166, 112); g.fillStyle = '#8E6A42'; for (let k = 0; k < 6; k++) g.fillRect(x + 8, y + 86 + k * 21, 166, 2);   // palette
        for (let i = 0; i < 6; i++) {
          const cx = x + 14 + (i % 3) * 54, cy = y + 90 + Math.floor(i / 3) * 52 + (i === 4 ? -2 : 0);
          g.fillStyle = 'rgba(0,0,0,.18)'; h.rr(cx + 3, cy + 4, 50, 48, 3); g.fill();
          g.fillStyle = '#E8C98F'; g.strokeStyle = '#B88A44'; g.lineWidth = 2.5; h.rr(cx, cy, 50, 48, 3); g.fill(); g.stroke();
          g.fillStyle = 'rgba(251,195,3,.7)'; g.fillRect(cx + 19, cy, 12, 48);
          h.label('FRAGILE', cx + 25, cy + 32, '#CC3366', 7);
        }
        g.fillStyle = '#E0402E'; g.fillRect(x + 64, y + 48, 54, 8); g.fillRect(x + 70, y + 56, 6, 26); g.fillRect(x + 106, y + 56, 6, 26);   // transpalette
        g.fillStyle = '#2B2F36'; g.beginPath(); g.arc(x + 91, y + 44, 7, 0, h.TAU); g.fill();
        h.em('📦', x + 150, y + 50, 26);
      },
      // Le tableau blanc à roulettes de la check-list, devant une petite table de réunion
      checklist(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.roomFloor(x + 2, y + 10, 172, 204, 'carpet');
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 12, y + 20, 160, 160);
        g.fillStyle = '#fff'; g.strokeStyle = '#8A8F99'; g.lineWidth = 4; h.rr(x + 8, y + 16, 160, 160, 4); g.fill(); g.stroke();   // tableau blanc
        h.label('CHECK-LIST MIGRATION', x + 88, y + 32, h.C.prune, 10);
        const items = [['Sauvegarde', 1], ['Nouvel OS', 1], ['Messagerie', 0], ['Fond d’écran', 0], ['Favoris', 0]];
        items.forEach(([t, ok], i) => {
          const yy = y + 56 + i * 24;
          g.strokeStyle = '#973A73'; g.lineWidth = 2; g.strokeRect(x + 20, yy - 7, 14, 14);
          if (ok) { g.strokeStyle = '#2E9E5B'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 22, yy); g.lineTo(x + 27, yy + 5); g.lineTo(x + 33, yy - 8); g.stroke(); }
          g.font = '800 11px ' + h.F_UI; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#333'; g.fillText(t, x + 42, yy);
        });
        g.fillStyle = '#5A5F6A'; g.fillRect(x + 10, y + 176, 156, 4);                                       // rebord à feutres
        h.em('🖊️', x + 150, y + 162, 16);
        h.chair(x + 50, y + 204, 0); h.chair(x + 88, y + 206, 0); h.chair(x + 126, y + 204, 0);
      },
      // Le local de l'ancien serveur (beige, comme en 2003)
      baie(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'tech', name: 'ANCIEN SERVEUR', col: '#3B3F48', windows: false, w: 132, dx: 22 });
        g.fillStyle = 'rgba(0,0,0,.22)'; h.rr(x + 44, y + 30, 92, 150, 6); g.fill();
        g.fillStyle = '#E9E1CF'; g.strokeStyle = '#A89A7C'; g.lineWidth = 3; h.rr(x + 40, y + 26, 92, 150, 6); g.fill(); g.stroke();
        for (let i = 0; i < 6; i++) {
          g.fillStyle = '#F7F2E6'; h.rr(x + 48, y + 34 + i * 23, 76, 17, 3); g.fill();
          g.fillStyle = i % 3 === 1 ? '#CC3366' : '#BBB'; g.beginPath(); g.arc(x + 58, y + 42 + i * 23, 3, 0, h.TAU); g.fill();
        }
        h.em('🪦', x + 108, y + 192, 22);
        h.label('« il tournait bien »', x + 88, y + 230, '#973A73', 9);
      },
      // Les archives : étagères en bois pleines de disquettes
      disquettes(g, x, y, h) {
        g.fillStyle = '#000'; g.globalAlpha = 1;   // état propre (les emoji prennent l'opacité du remplissage courant)
        h.room(x, y, { floor: 'vinyl', name: 'ARCHIVES 1998', col: '#8C6D3E', windows: false });
        for (let r = 0; r < 3; r++) {
          const sy = y + 30 + r * 52;
          g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 15, sy + 3, 150, 40);
          g.fillStyle = '#B48A5A'; g.fillRect(x + 12, sy, 150, 40); g.fillStyle = '#8C6D3E'; g.fillRect(x + 12, sy, 150, 4);   // étagère
          for (let c = 0; c < 4; c++) h.em('💾', x + 34 + c * 36, sy + 22, 22);
        }
        h.label('(ne pas jeter)', x + 88, y + 196, '#973A73', 10);
      },
    },
  },
  music: {   // synthwave en la mineur : nappes en dents de scie, arpèges, caisse claire « clap » réverbérée
    lead: HDS.api.N(`E5 . . . . . . . D5 . . . C5 . . . C5 . . . . . . . A4 . . . . . . .
                     G4 . . . C5 . . . E5 . . . . . . . D5 . . . . . . . . . . . B4 . . .
                     A5 . . . . . . . G5 . . . E5 . . . F5 . . . . . . . E5 . . . C5 . . .
                     E5 . . . G5 . . . C6 . . . . . . . B5 . . . . . . . G5 . . . . . . .`),
    bass: HDS.api.N(`A1 . A1 . A1 . A1 . A1 . A1 . A1 . A1 . F1 . F1 . F1 . F1 . F1 . F1 . F1 . F1 .
                     C2 . C2 . C2 . C2 . C2 . C2 . C2 . C2 . G1 . G1 . G1 . G1 . G1 . G1 . G1 . G1 .
                     A1 . A1 . A1 . A1 . A1 . A1 . A1 . A1 . F1 . F1 . F1 . F1 . F1 . F1 . F1 . F1 .
                     C2 . C2 . C2 . C2 . C2 . C2 . C2 . C2 . G1 . G1 . G1 . G1 . G1 . G1 . G1 . G1 .`),
    arp: HDS.api.N(`A3 E4 A4 C5 A4 E4 A3 E4 A3 E4 A4 C5 A4 E4 A4 E5 F3 C4 F4 G#4 F4 C4 F3 C4 F3 C4 F4 G#4 F4 C4 F4 C5
                     C4 G4 C5 Eb5 C5 G4 C4 G4 C4 G4 C5 Eb5 C5 G4 C5 G5 G3 D4 G4 Bb4 G4 D4 G3 D4 G3 D4 G4 Bb4 G4 D4 G4 D5
                     A3 E4 A4 C5 A4 E4 A3 E4 A3 E4 A4 C5 A4 E4 A4 E5 F3 C4 F4 G#4 F4 C4 F3 C4 F3 C4 F4 G#4 F4 C4 F4 C5
                     C4 G4 C5 Eb5 C5 G4 C4 G4 C4 G4 C5 Eb5 C5 G4 C5 G5 G3 D4 G4 Bb4 G4 D4 G3 D4 G3 D4 G4 Bb4 G4 D4 G4 D5`),
    chords: HDS.api.Ch(`A3+C4+E4 . . . . . . . . . . . . . . .
                      F3+A3+C4 . . . . . . . . . . . . . . .
                      C4+E4+G4 . . . . . . . . . . . . . . .
                      G3+B3+D4 . . . . . . . . . . . . . . .
                      A3+C4+E4 . . . . . . . . . . . . . . .
                      F3+A3+C4 . . . . . . . . . . . . . . .
                      C4+E4+G4 . . . . . . . . . . . . . . .
                      G3+B3+D4 . . . . . . . . . . . . . . .`),
    drums: HDS.api.Dr(`k . h . sc . h . k . h . sc . o .`),
    bpm: 104, swing: 0, leadType: 'sawtooth', leadVol: 0.048, bassType: 'sawtooth', bassVol: 0.09, bassGate: 0.55, arpType: 'square', arpVol: 0.0264, padType: 'sawtooth', padVol: 0.0144,
  },
  bossMusic: {
    bpm: 172, swing: 0,
    lead: HDS.api.N(`A4 . C5 . E5 . Eb5 . E5 . C5 . A4 . . .   A4 . C5 . E5 . A5 . G#5 . E5 . C5 . . .
                     F4 . A4 . C5 . F5 . E5 . C5 . A4 . . .   E4 . G#4 . B4 . E5 . F5 . E5 . D5 . B4 .`),
    bass: HDS.api.riff(['A1', 'A1', 'F1', 'E1'], [0, 0, 12, 0, 0, 12, 0, 12]),
    arp: null,
    drums: HDS.api.Dr(`k . h k s . h k k . h k s . s s`),
    leadType: 'sawtooth', leadVol: 0.05, bassType: 'square', bassVol: 0.09, arpType: 'square', arpVol: 0,
  },
  enemies: {
    icone: { name: "L'Icône égarée", em: '📁', hp: 2, size: 40, score: 150, col: '#FBC303', atk: 'dossiers', cd: [2, 3], spin: 1.2,
      say: ['« On me cherche ? »', '« Je suis sûrement dans Documents »', '« Je suis passée où ? »', '« Cherchez sur le Bureau ! »', '« J’étais là hier ! »'],
      kill: ['Retrouvée dans la corbeille', 'Raccourci cassé'], voice: 1.3 },
    postit: { name: 'Le Post-it du mot de passe', em: '🗒️', hp: 14, size: 52, score: 750, col: '#FFE66B', atk: 'motdepasse', cd: [2.2, 3], tough: true, prop: '🔑',
      say: ['« Ne le dites à personne ! »', '« Il est sous le clavier, aussi »', '« C’est le nom du chat + 1 »', '« Je suis collé là depuis 2009 »', '« Confidentiel (écrit en gros) »', '« Je suis dans un tiroir fermé… à clé 🔑 »'],
      kill: ['Mot de passe changé', 'Post-it décollé'], voice: 0.8 },
    macro: { name: 'La Macro de 2007', em: '📊', hp: 3, size: 42, score: 200, col: '#CC3366', atk: 'macro', cd: [2.4, 3.4], spin: 2,
      say: ['« Je fais tout toute seule ! »', '« Ne me touchez pas, je marche »', '« Personne ne sait ce que je fais »', '« Ligne 4 212 : Do While True »', '« Je ne suis pas compatible… »'],
      kill: ['Macros désactivées', 'Erreur #REF!'], voice: 1.4 },
    habitue: { name: "L'Habitué", em: '🧐', hp: 6, size: 46, score: 350, col: '#973A73', atk: 'avant', cd: [1.8, 2.6], prop: '💬',
      say: ['« C’était mieux avant ! »', '« Avant, le bouton était LÀ »', '« Moi, je ne change pas mes habitudes »', '« Il est où, l’ancien menu ? »', '« Je veux la version d’avant ! »', '« Mais pourquoi ils ont bougé tout ? »'],
      kill: ['Il a fini par aimer le nouveau', 'Raccourci appris ✔'], voice: 0.9 },
    boite: { name: 'La Boîte pleine', em: '📬', hp: 16, size: 54, score: 850, col: '#2F6FE0', atk: 'pluie', cd: [2.4, 3.2], tough: true,
      say: ['« 2 Go de pièces jointes ! »', '« Boîte pleine à 100 % »', '« Je ne peux plus rien recevoir »', '« Plus de 40 000 messages non lus »', '« Archive-moi, si tu l’oses »', '« Je déborde ! »'],
      kill: ['Boîte vidée ✔', 'Archivage terminé'], voice: 0.7 },
  },
  attacks: {
    dossiers(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.5, 150, '🗂️', 22, { spin: 3 }); api.SFX.ticket(); },
    motdepasse(e, api) {
      api.fan(e.x, e.y + 14, Math.PI / 2, 5, 1.0, 135, '🔑', 22, { spin: 4 });
      api.eShot(e.x, e.y + 14, api.aim(e.x, e.y), 200, '🔑', 22, { spin: 4 });
      api.SFX.usb();
    },
    macro(e, api) { api.eShot(e.x, e.y + 12, api.aim(e.x, e.y), 135, '📊', 22, { homing: 1.8, spin: 4 }); api.SFX.usb(); },
    avant(e, api) { api.fan(e.x, e.y + 12, api.aim(e.x, e.y), 3, 0.7, 155, '💬', 22); api.SFX.mail(); },
    pluie(e, api) {
      for (let i = 0; i < 6; i++) api.eShot(e.x + api.rand(-34, 34), e.y + 14, Math.PI / 2 + api.rand(-0.45, 0.45), api.rand(105, 170), '📧', 20);
      api.SFX.mail();
    },
  },
  killLines: ['Migré avec succès ✔', 'Profil recréé', 'Données… perdues ? Non, retrouvées !', 'Redémarrage requis', 'Mise à jour 3/3'],
  script(api) {
    const { at, banner, line, vform, stream, loopWave, spawn, W } = api;
    at(0.3, () => banner('JEUDI 8H00', 'Niveau 6 — La grande migration'));
    at(3,  () => line('icone', 5, 'down', { vy: 110 }));
    at(6,  () => stream('icone', 6, 'L', 90, 0.3, 'swoop'));
    at(9,  () => stream('icone', 6, 'R', 150, 0.3, 'swoop'));
    at(12, () => { spawn('habitue', 130, -40, 'hover', { ty: 150, stay: 7 }); spawn('habitue', 350, -40, 'hover', { ty: 190, stay: 7 }); });
    at(16, () => stream('urgent', 5, 'T', 0, 0.45, 'kamikaze'));
    at(20, () => banner('8H20', '« Mes icônes ont disparu ! » (bureau vide)'));
    at(22, () => spawn('postit', W / 2, -60, 'hover', { ty: 150, stay: 9, drop: 'weapon' }));
    at(25, () => stream('macro', 5, 'L', 70, 0.45, 'swoop'));
    at(28, () => vform('icone', 7, 'down', { vy: 105 }));
    at(31, () => stream('macro', 5, 'R', 120, 0.45, 'swoop'));
    at(34, () => { spawn('habitue', 90, -40, 'dive', { ty: 170 }); spawn('habitue', 240, -90, 'dive', { ty: 210 }); spawn('habitue', 390, -40, 'dive', { ty: 170 }); });
    at(38, () => stream('urgent', 6, 'T', 0, 0.4, 'kamikaze'));
    at(42, () => spawn('boite', W / 2, -60, 'hover', { ty: 140, stay: 9, drop: 'coffee' }));
    at(46, () => banner('9H40', '« Où est mon bouton Démarrer ? »'));
    at(48, () => loopWave('icone', 4, 'L'));
    at(51, () => loopWave('macro', 4, 'R'));
    at(54, () => { spawn('postit', 120, -60, 'hover', { ty: 140, stay: 8, drop: 'battery' }); spawn('habitue', 360, -50, 'hover', { ty: 190, stay: 8 }); });
    at(58, () => { stream('icone', 8, 'L', 80, 0.25, 'swoop'); stream('icone', 8, 'R', 170, 0.25, 'swoop'); });
    at(62, () => line('macro', 5, 'sine', { vy: 85 }));
    at(66, () => { spawn('boite', 130, -60, 'hover', { ty: 140, stay: 8, drop: 'bomb' }); spawn('boite', 350, -60, 'hover', { ty: 170, stay: 8 }); });
    at(70, () => banner('11H00', '« Mon raccourci du raccourci ? »'));
    at(72, () => stream('urgent', 8, 'T', 0, 0.35, 'kamikaze'));
    at(74, () => vform('habitue', 5, 'down', { vy: 80 }));
    at(78, () => { spawn('postit', W / 2, -60, 'hover', { ty: 160, stay: 8, drop: 'life' }); line('icone', 6, 'down', { vy: 150 }); });
    at(82, () => { for (let i = 0; i < 5; i++) spawn('macro', 60 + i * 90, -40 - (i % 2) * 50, 'dive', { ty: 150 + (i % 2) * 40 }); });
    at(85, () => { spawn('postit', 140, -50, 'hover', { ty: 150, stay: 6, drop: 'weapon' }); spawn('boite', 350, -50, 'hover', { ty: 170, stay: 6 }); });
  },
  onUpdate(dt, api) {
    // « MODE COMPATIBILITÉ » : projectiles qui ralentissent, flottent, puis repartent visés sur le joueur
    for (const b of api.bullets) {
      if (!b.compat) continue;
      const t = b.t;
      let f = 1;
      if (t >= 0.3 && t < 0.8) f = 1 - 0.9 * (t - 0.3) / 0.5;
      else if (t >= 0.8 && t < 1.5) f = 0.1;
      else if (t >= 1.5) {
        if (!b.re) { b.re = 1; const a = api.aim(b.x, b.y), s = Math.hypot(b.bvx, b.bvy); b.bvx = Math.cos(a) * s; b.bvy = Math.sin(a) * s; }
        f = Math.min(1.9, 0.1 + 1.8 * (t - 1.5) / 0.7);
      }
      b.vx = b.bvx * f; b.vy = b.bvy * f;
    }
  },
  warning: ['⚠ ALERTE COMPATIBILITÉ ⚠', 'Un logiciel de 1998 refuse de migrer'],
  boss: {
    name: 'LE LOGICIEL HISTORIQUE',
    quote: 'COMPATIBLE INTERNET EXPLORER 6',
    intro: ['LE LOGICIEL HISTORIQUE', '« Ne tourne que sur l’ancien système. »'],
    firstSay: 'Bonjour. Je suis indispensable. Et je ne migre pas.',
    hp: 460,
    y: 150,
    hit: { w: 140, top: 64, bottom: 78 },
    turrets: [[-110, 72], [110, 72]],
    mouthY: 45,
    move(b, dt) {
      b.mt += dt;
      const tx = 240 + Math.sin(b.mt * 0.55) * (b.phase === 3 ? 100 : 85);
      b.x += (tx - b.x) * Math.min(1, dt * 3);
      b.y = b.ty + Math.sin(b.t * 1.3) * 12;
    },
    draw(ctx, b, api) {
      const ph = b.phase - 1, dying = b.dying > 0, t = b.t;
      const F = api.F_UI;
      ctx.translate(api.clamp(b.x, 142, 338) - b.x, 0);   // reste dans l'écran quand le rayon l'aligne sur le joueur
      // ombre
      ctx.fillStyle = 'rgba(51,51,51,.18)';
      ctx.beginPath(); ctx.ellipse(14, 92, 140, 18, 0, 0, api.TAU); ctx.fill();
      // fenêtre grise « années 90 »
      ctx.fillStyle = '#C0C0C0'; ctx.fillRect(-140, -64, 280, 142);
      ctx.fillStyle = '#fff'; ctx.fillRect(-140, -64, 280, 2); ctx.fillRect(-140, -64, 2, 142);
      ctx.fillStyle = '#808080'; ctx.fillRect(-140, 76, 280, 2); ctx.fillRect(138, -64, 2, 142);
      ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.strokeRect(-141.5, -65.5, 283, 145);
      // barre de titre
      const flick = ph === 1 && Math.floor(t * 6) % 7 === 0;
      const g = ctx.createLinearGradient(-136, 0, 136, 0);
      if (ph === 2 || dying) { g.addColorStop(0, '#7A0A2E'); g.addColorStop(1, '#CC3366'); }
      else { g.addColorStop(0, flick ? '#CC3366' : '#000080'); g.addColorStop(1, '#1084D0'); }
      ctx.fillStyle = g; ctx.fillRect(-136, -60, 272, 20);
      ctx.fillStyle = '#fff'; ctx.font = `800 9px ${F}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(dying ? 'MIGRATION.EXE — terminé' : ph === 2 ? 'ERREUR FATALE — COMPTA98.EXE' : 'COMPTA98.EXE — Ne répond pas', -130, -50);
      for (let i = 0; i < 3; i++) {
        const bx = 82 + i * 18;
        ctx.fillStyle = '#C0C0C0'; ctx.fillRect(bx, -57, 16, 14);
        ctx.fillStyle = '#fff'; ctx.fillRect(bx, -57, 16, 1); ctx.fillRect(bx, -57, 1, 14);
        ctx.fillStyle = '#555'; ctx.fillRect(bx, -44, 16, 1); ctx.fillRect(bx + 15, -57, 1, 14);
        ctx.fillStyle = '#222'; ctx.textAlign = 'center'; ctx.font = `800 10px ${F}`;
        ctx.fillText(['_', '▫', '×'][i], bx + 8, -50);
      }
      // zone de contenu
      ctx.fillStyle = '#E4E4E4'; ctx.fillRect(-132, -36, 264, 56);
      ctx.fillStyle = '#808080'; ctx.fillRect(-132, -36, 264, 1); ctx.fillRect(-132, -36, 1, 56);
      const icon = dying ? '💾' : ph === 0 ? '⌛' : ph === 1 ? '⚠️' : '💥';
      api.emoji(icon, -106, -12, 40, ph === 0 && !dying ? Math.sin(t * 3) * 0.3 : 0);
      ctx.fillStyle = '#222'; ctx.textAlign = 'left'; ctx.font = `800 11px ${F}`;
      const l1 = dying ? 'Migration réussie ✔' : ph === 0 ? 'Chargement…' : ph === 1 ? 'Erreur 0x0000042' : 'ERREUR FATALE';
      const l2 = dying ? 'dans une VM, en placard' : ph === 0 ? 'Compatible IE 6 uniquement' : ph === 1 ? 'Mode compatibilité…' : 'Appuyez sur une touche';
      ctx.fillText(l1, -76, -24);
      ctx.font = `600 9px ${F}`; ctx.fillStyle = '#444'; ctx.fillText(l2, -76, -10);
      // barre de progression
      ctx.fillStyle = '#fff'; ctx.fillRect(-76, 2, 150, 12);
      ctx.strokeStyle = '#808080'; ctx.lineWidth = 1; ctx.strokeRect(-76.5, 1.5, 151, 12);
      const n = dying ? 14 : ph === 2 ? 14 : Math.floor(((t * (ph === 0 ? 1.4 : 3)) % 15));
      ctx.fillStyle = ph === 2 ? '#CC3366' : '#000080';
      for (let i = 0; i < n; i++) ctx.fillRect(-74 + i * 10.6, 4, 8, 8);
      // pastille « Compatible IE 6 »
      ctx.save(); ctx.translate(100, 2); ctx.rotate(-0.12);
      ctx.fillStyle = '#FBC303'; ctx.strokeStyle = '#973A73'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.rect(-26, -14, 52, 28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#333'; ctx.textAlign = 'center'; ctx.font = `800 8px ${F}`;
      ctx.fillText('Compatible', 0, -5); ctx.fillText('IE 6 ✔', 0, 6);
      ctx.restore();
      // boutons OK / Annuler
      const pulse = Math.floor(t * 2) % 2 === 0;
      for (const [bx, bw, lab] of [[-78, 56, 'OK'], [-14, 74, 'Annuler']]) {
        ctx.fillStyle = '#C0C0C0'; ctx.fillRect(bx, 34 + 6, bw, 22);
        ctx.fillStyle = '#fff'; ctx.fillRect(bx, 40, bw, 1); ctx.fillRect(bx, 40, 1, 22);
        ctx.fillStyle = '#555'; ctx.fillRect(bx, 61, bw, 1); ctx.fillRect(bx + bw - 1, 40, 1, 22);
        ctx.strokeStyle = lab === 'OK' && pulse ? '#CC3366' : '#222'; ctx.lineWidth = 1; ctx.strokeRect(bx - 0.5, 39.5, bw + 1, 23);
        ctx.fillStyle = '#222'; ctx.textAlign = 'center'; ctx.font = `700 10px ${F}`; ctx.fillText(lab, bx + bw / 2, 51);
      }
      // disquettes = tourelles
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#973A73'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sd * 110, 72, 20, 0, api.TAU); ctx.fill(); ctx.stroke();
        api.emoji('💾', sd * 110, 72, 28);
      }
      // poignées de redimensionnement
      ctx.fillStyle = '#808080'; for (let i = 0; i < 3; i++) ctx.fillRect(122 + i * 4, 70 - i * 4 + 2, 2, 2);
    },
    says: ['Je tourne sur l’ancien système, pas le nouveau.', 'Compatible Internet Explorer 6 uniquement.',
      'Personne ne sait comment je fonctionne. Moi non plus.', 'Insérez la disquette 3 sur 14.', 'Je suis critique pour la compta. Depuis 1998.',
      'Le fournisseur ? Il a fermé en 2004.', 'Mon manuel est dans le tiroir. Le tiroir est fermé.', 'Vous voulez me migrer ? Cliquez sur « Annuler ».'],
    phaseLines: [null, ['PHASE 2', '« MODE COMPATIBILITÉ ACTIVÉ »', 'Chargement… (ça peut durer 20 min)'],
      ['PHASE 3', '« ERREUR 0x0000042 »', "Ce programme a cessé de fonctionner. Moi pas !"]],
    phases: [
      [{ type: 'fan', em: '💾', n: 5, spread: 0.9, speed: 165, spin: 3, cd: 1.6, sfx: 'ticket' },
       { type: 'ring', em: '⚠️', n: 12, speed: 115, cd: 2, sfx: 'alarm' },
       { type: 'burst', em: '💾', n: 4, speed: 250, cd: 1.7 }],
      [{ type: 'custom', fn(b, api) { return compat(b, api); } },
       { type: 'fan', em: '💾', n: 9, spread: 1.4, speed: 160, spin: 4, cd: 1.5, sfx: 'ticket' },
       { type: 'ring', from: 'turrets', em: '⚠️', n: 9, speed: 120, cd: 1.8, sfx: 'alarm' },
       { type: 'spiral', em: '💾', dur: 1.5, rate: 0.08, cd: 2.2 }],
      [{ type: 'beam', label: 'ERREUR 0x0000042', em: '⚠️', say: 'ERREUR 0x0000042 !!!', cd: 1 },
       { type: 'custom', fn(b, api) { return compat(b, api); } },
       { type: 'spiral', em: '⚠️', dur: 2, rate: 0.055, cd: 2.2 },
       { type: 'fan', em: '💾', n: 11, spread: 1.6, speed: 195, size: 20, cd: 1.3 },
       { type: 'ring', em: '⚠️', n: 18, speed: 140, cd: 1.5 }],
    ],
    summon: { type: 'macro', from: 2, every: [8, 5.5], pattern: ['down', 'kamikaze'], offsets: [-110, 110] },
    deathSay: 'Je… me sens… virtualisé…',
    clear: ['MIGRATION RÉUSSIE ✔', 'Le logiciel tourne… dans une machine virtuelle, dans un placard.'],
    bonus: 20000,
  },
  report: {
    headline: 'Midi : le nouvel OS tient debout 🪟',
    rows: [['Cause racine', 'Habitudes de 12 ans'], ['Solution appliquée', 'Machine virtuelle dans un placard'], ['Temps de résolution', '4h00 (+ 3 raccourcis)']],
    stars: 4,
    quote: '« Ah, finalement il est mieux, ce menu ! »',
  },
});

/* « MODE COMPATIBILITÉ » : anneau de disquettes qui ralentit, flotte, puis fonce vers le joueur */
function compat(b, api) {
  const n = b.phase === 3 ? 16 : 12, y = b.y + 45;
  for (let k = 0; k < n; k++) {
    const s = api.eShot(b.x, y, k / n * api.TAU + b.t, 165, '💾', 22, { spin: 3 });
    s.compat = 1; s.bvx = s.vx; s.bvy = s.vy;
  }
  api.floater(b.x, b.y + 100, 'MODE COMPATIBILITÉ', api.C.rose, 16);
  api.bossSay('MODE COMPATIBILITÉ !');
  api.SFX.whoosh();
  return b.phase === 3 ? 2.4 : 2.8;
}
